import React, { useMemo, useState } from 'react';
import heroImage from '../assets/images/hero_classroom_hub_1797529071853.jpg';
import studentAvatar from '../assets/images/avatar_student_default_1797529073562.jpg';
import { Award, BookOpen, CheckCircle2, Clock, Flame, TrendingUp, Users } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type { AppNavSection, ChapterContent, Language } from '../types/learning';
import type { PersistedLearningState } from '../utils/storage';
import { computeChapterAnalytics } from '../utils/quizEngine';
import { computeDashboardMetrics } from '../utils/progressEngine';

interface StudentDashboardProps {
  language: Language;
  state: PersistedLearningState;
  effectiveChapters: ChapterContent[];
  onNavigate: (section: AppNavSection['id']) => void;
  onOpenChapter: (chapterId: string) => void;
  onUpdateProfile: (name: string, classSection: string) => void;
  onSwitchStudent: (studentId: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  language,
  state,
  effectiveChapters,
  onNavigate,
  onOpenChapter,
  onUpdateProfile,
  onSwitchStudent,
}) => {
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(state.studentName);
  const [draftSection, setDraftSection] = useState(state.classSection);

  const analytics = useMemo(() => computeChapterAnalytics(state.quizAttempts), [state.quizAttempts]);

  const metrics = useMemo(
    () =>
      computeDashboardMetrics(
        effectiveChapters,
        SUBJECTS,
        state.completedChapterIds,
        state.chapterProgress || {},
        state.quizAttempts
      ),
    [effectiveChapters, state.completedChapterIds, state.chapterProgress, state.quizAttempts]
  );

  const chartAttempts = useMemo(() => state.quizAttempts.slice(0, 8).reverse(), [state.quizAttempts]);

  const polylinePoints = useMemo(() => {
    if (chartAttempts.length < 2) return '';
    return chartAttempts
      .map((a, idx) => {
        const x = 40 + idx * (340 / Math.max(1, chartAttempts.length - 1));
        const y = 90 - (a.percentage / 100) * 70;
        return `${x},${y}`;
      })
      .join(' ');
  }, [chartAttempts]);

  return (
    <div className="space-y-6">
      {/* Hero Banner Split */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                SCIENCE CENTRE LEARNING HUB · GUIDED BY VISHWENDRA SIR
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {language === 'hi'
                  ? `नमस्ते ${state.studentName}, कक्षा 8 की डिजिटल कक्षा में आपका स्वागत है`
                  : `Welcome back, ${state.studentName} — Class 8 Digital Classroom`}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl">
                {language === 'hi'
                  ? 'NCERT पाठ्यक्रम पढ़ें, गणित व विज्ञान प्रयोगशाला में अभ्यास करें, और दैनिक परीक्षाओं से अपनी तैयारी जाँचें।'
                  : 'Study NCERT Class 8 chapters, run interactive Math & Science experiments, practise 30+ MCQs per chapter, and track real progress.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('curriculum')}
                className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                {language === 'hi' ? 'अध्याय पढ़ना शुरू करें' : 'Open NCERT Chapters'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('math_lab')}
                className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Mathematics Lab
              </button>
              <button
                type="button"
                onClick={() => onNavigate('science_lab')}
                className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Science Lab
              </button>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="px-4 py-2.5 rounded-lg border border-violet-200 dark:border-violet-800 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/30 cursor-pointer"
              >
                Daily 20 Quiz
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] bg-slate-100 dark:bg-slate-800">
            <img
              src={heroImage}
              alt="Class 8 Science and Mathematics study desk with prism, compass, molecular model, and tablet"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Student Profile & 4-Column KPI Strip */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center gap-3">
          <img
            src={studentAvatar}
            alt={state.studentName}
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            {editingProfile ? (
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  aria-label="Student Name"
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                />
                <input
                  type="text"
                  value={draftSection}
                  onChange={(e) => setDraftSection(e.target.value)}
                  aria-label="Class and Section"
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (draftName.trim()) {
                      onUpdateProfile(draftName.trim(), draftSection.trim() || 'Class 8');
                      setEditingProfile(false);
                    }
                  }}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Save
                </button>
              </div>
            ) : (
              <>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{state.studentName}</div>
                <div className="text-xs text-slate-500 truncate">{state.classSection}</div>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(state.studentName);
                      setDraftSection(state.classSection);
                      setEditingProfile(true);
                    }}
                    className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Edit Profile
                  </button>
                </div>
                {state.students.length > 1 && (
                  <label className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500">
                    <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <select
                      aria-label="Switch active student profile"
                      value={state.activeStudentId}
                      onChange={(e) => onSwitchStudent(e.target.value)}
                      className="w-full rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-1.5 py-0.5 text-[11px] text-slate-700 dark:text-slate-200"
                    >
                      {state.students.map((stu) => (
                        <option key={stu.id} value={stu.id}>
                          {stu.rollNo}. {stu.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            <span>Chapters Completed</span>
          </div>
          <div
            data-testid="kpi-chapters-completed"
            className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1.5"
          >
            {metrics.completedCount}/{metrics.totalChapters}
          </div>
          <div className="text-[11px] text-slate-500">
            {metrics.startedCount} started · {metrics.overallCompletionPercent}% topic mastery
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <TrendingUp className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>Average Test Score</span>
          </div>
          <div
            data-testid="kpi-average-score"
            className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1.5"
          >
            {metrics.totalTestsTaken > 0 ? `${metrics.averageTestScore}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500">
            {metrics.totalTestsTaken} {metrics.totalTestsTaken === 1 ? 'test' : 'tests'} · {metrics.totalCorrectAnswers} ✓ / {metrics.totalWrongAnswers} ✗
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="w-3.5 h-3.5 text-violet-600" aria-hidden="true" />
            <span>Learning Time</span>
          </div>
          <div
            data-testid="kpi-learning-time"
            className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1.5"
          >
            {state.learningMinutes} min
          </div>
          <div className="text-[11px] text-slate-500">Active recorded study</div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Flame className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span>Daily Streak & Points</span>
          </div>
          <div
            data-testid="kpi-streak-points"
            className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1.5"
          >
            {state.streakDays}d · {state.gameStats.points}p
          </div>
          <div className="text-[11px] text-slate-500">{state.gameStats.stars} stars earned</div>
        </div>
      </section>

      {/* Main Analytics Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Subject-wise Progress + SVG Score Chart */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Subject-wise Chapter Progress</h2>
            <span className="text-xs font-mono text-slate-500">
              {metrics.completedCount}/{metrics.totalChapters} Chapters
            </span>
          </div>
          <div className="space-y-3">
            {metrics.subjectBreakdown.map(({ subject, started, completed, total, avgTopicPercent, completedPct }) => (
              <div key={subject.id} className="space-y-1">
                <div className="flex justify-between text-xs gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{subject.name[language]}</span>
                  <span className="font-mono tabular-nums text-slate-500 shrink-0">
                    {completed}/{total} done ({completedPct}%) · {started} started · {avgTopicPercent}% topic
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(completedPct, avgTopicPercent > 0 ? Math.min(100, avgTopicPercent) : 0)}%`,
                      backgroundColor: subject.accentColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Test Score Trend</h3>
            {chartAttempts.length === 0 ? (
              <p className="text-xs text-slate-500">
                Complete a chapter test or Daily 20 Quiz to plot your real performance chart here.
              </p>
            ) : (
              <svg viewBox="0 0 420 115" className="w-full h-28" role="img" aria-label="Test Performance Trend">
                <line x1="25" y1="90" x2="400" y2="90" stroke="#CBD5E1" strokeWidth="1.5" />
                {polylinePoints && (
                  <polyline
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />
                )}
                {chartAttempts.map((a, idx, arr) => {
                  const x = 40 + idx * (340 / Math.max(1, arr.length - 1 || 1));
                  const y = 90 - (a.percentage / 100) * 70;
                  return (
                    <g key={a.id}>
                      <circle cx={x} cy={y} r="5" fill="#2563EB" />
                      <text
                        x={x}
                        y={y - 8}
                        textAnchor="middle"
                        className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono"
                      >
                        {a.percentage}%
                      </text>
                      <text
                        x={x}
                        y={106}
                        textAnchor="middle"
                        className="fill-slate-400 text-[9px] font-mono"
                      >
                        T{idx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </section>

        {/* Recommendations & Announcements */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recommended Next Lessons</h2>
            <div className="space-y-2">
              {metrics.recommendedChapters.map((ch) => {
                const prog = state.chapterProgress?.[ch.id];
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onOpenChapter(ch.id)}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold truncate">
                        {ch.bookRef} {prog?.started ? '· In Progress' : ''}
                      </div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{ch.title[language]}</div>
                    </div>
                    <BookOpen className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <div className="font-bold text-emerald-700 dark:text-emerald-400">Strong Chapters</div>
                <div className="text-slate-600 dark:text-slate-400 mt-1">
                  {analytics.strongChapters.length > 0
                    ? analytics.strongChapters
                        .map((id) => effectiveChapters.find((c) => c.id === id)?.title[language] || id)
                        .join(', ')
                    : 'Take quizzes to identify'}
                </div>
              </div>
              <div>
                <div className="font-bold text-amber-700 dark:text-amber-400">Needs Focus</div>
                <div className="text-slate-600 dark:text-slate-400 mt-1">
                  {analytics.weakChapters.length > 0
                    ? analytics.weakChapters
                        .map((id) => effectiveChapters.find((c) => c.id === id)?.title[language] || id)
                        .join(', ')
                    : 'None flagged yet'}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Announcements & Badges</h2>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-violet-600 dark:text-violet-400">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                {state.gameStats.badges.length} Badges
              </span>
            </div>
            <div className="space-y-2.5">
              {state.announcements
                .filter((a) => a.published !== false)
                .slice(0, 3)
                .map((ann) => (
                  <div key={ann.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">{ann.title}</div>
                    <p className="text-slate-600 dark:text-slate-400 mt-0.5">{ann.body}</p>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {ann.author} · {ann.date}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
