import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Flag, RotateCcw, XCircle } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type {
  ChapterContent,
  DifficultyLevel,
  Language,
  QuestionItem,
  QuizAttempt,
  SubjectId,
} from '../types/learning';
import { evaluateQuizAnswers, formatQuizDuration } from '../utils/quizEngine';
import { speechController } from '../utils/speechController';

interface QuizExamViewProps {
  language: Language;
  effectiveChapters: ChapterContent[];
  effectiveQuestions: QuestionItem[];
  quizAttempts: QuizAttempt[];
  preselectedChapterId?: string | null;
  onClearPreselect?: () => void;
  onSaveAttempt: (attempt: QuizAttempt) => void;
}

type QuizMode = 'daily20' | 'chapter' | 'subject' | 'full' | 'speed' | 'mock' | 'random';

export const QuizExamView: React.FC<QuizExamViewProps> = ({
  language,
  effectiveChapters,
  effectiveQuestions,
  quizAttempts,
  preselectedChapterId,
  onClearPreselect,
  onSaveAttempt,
}) => {
  const allMcqs = useMemo(
    () => effectiveQuestions.filter((q) => q.options && q.correctIndex !== undefined),
    [effectiveQuestions]
  );

  const [mode, setMode] = useState<QuizMode>(preselectedChapterId ? 'chapter' : 'daily20');
  const [subjectId, setSubjectId] = useState<SubjectId>('mathematics');
  const [chapterId, setChapterId] = useState<string>(preselectedChapterId || effectiveChapters[0]?.id || 'math-ch1');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'All'>('All');
  const [chapterQuestionLimit, setChapterQuestionLimit] = useState<'all' | 10 | 20>('all');
  const [negativeMark, setNegativeMark] = useState<number>(0);

  const [activeQuestions, setActiveQuestions] = useState<QuestionItem[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | undefined>>({});
  const [markedReview, setMarkedReview] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [submittedResult, setSubmittedResult] = useState<QuizAttempt | null>(null);

  const startQuiz = (chosenMode: QuizMode, overrideChapterId?: string) => {
    const basePool =
      difficultyFilter === 'All'
        ? allMcqs
        : allMcqs.filter((q) => q.difficulty === difficultyFilter);
    let pool = basePool.length > 0 ? [...basePool] : [...allMcqs];
    const targetChapter = overrideChapterId || chapterId;

    if (chosenMode === 'chapter') {
      const chPool = pool.filter((q) => q.chapterId === targetChapter);
      const fallbackPool = allMcqs.filter((q) => q.chapterId === targetChapter);
      pool = chPool.length > 0 ? chPool : fallbackPool.length > 0 ? fallbackPool : pool.slice(0, 10);
      if (chapterQuestionLimit !== 'all') {
        pool = pool.slice(0, chapterQuestionLimit);
      }
    } else if (chosenMode === 'subject') {
      const subPool = pool.filter((q) => q.subjectId === subjectId);
      pool = subPool.length > 0 ? subPool.slice(0, 30) : pool.slice(0, 15);
    } else if (chosenMode === 'random') {
      const seed = Date.now();
      const rotated = [...pool];
      for (let i = rotated.length - 1; i > 0; i--) {
        const j = (seed + i * 31) % (i + 1);
        [rotated[i], rotated[j]] = [rotated[j], rotated[i]];
      }
      pool = rotated.slice(0, 15);
    } else if (chosenMode === 'daily20') {
      pool = pool.slice(0, 20);
    } else if (chosenMode === 'speed') {
      pool = pool.slice(0, 10);
    } else if (chosenMode === 'full' || chosenMode === 'mock') {
      pool = pool.slice(0, 40);
    }

    const dur = chosenMode === 'speed' ? 180 : Math.max(120, pool.length * 60);
    setActiveQuestions(pool);
    setCurrentIdx(0);
    setAnswers({});
    setMarkedReview({});
    setSubmittedResult(null);
    setTotalDuration(dur);
    setSecondsLeft(dur);
  };

  useEffect(() => {
    if (preselectedChapterId) {
      setMode('chapter');
      setChapterId(preselectedChapterId);
      startQuiz('chapter', preselectedChapterId);
      onClearPreselect?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedChapterId]);

  const handleSubmitQuiz = () => {
    if (!activeQuestions || submittedResult) return;
    const evalRes = evaluateQuizAnswers(activeQuestions, answers, negativeMark);
    const now = Date.now();
    const attempt: QuizAttempt = {
      id: `quiz-${now}-${mode}`,
      title:
        mode === 'chapter'
          ? `Chapter Test · ${effectiveChapters.find((c) => c.id === chapterId)?.title.en || chapterId}`
          : mode === 'subject'
          ? `Subject Test · ${SUBJECTS.find((s) => s.id === subjectId)?.name.en}`
          : `${mode.toUpperCase()} Challenge`,
      mode,
      subjectId: mode === 'subject' ? subjectId : mode === 'chapter' ? (effectiveChapters.find((c) => c.id === chapterId)?.subjectId || 'all') : 'all',
      chapterId: mode === 'chapter' ? chapterId : undefined,
      score: evalRes.score,
      maxScore: evalRes.maxScore,
      percentage: evalRes.percentage,
      correctCount: evalRes.correctCount,
      wrongCount: evalRes.wrongCount,
      unansweredCount: evalRes.unansweredCount,
      durationSec: Math.max(1, totalDuration - secondsLeft),
      timestamp: now,
      chapterBreakdown: evalRes.chapterBreakdown,
    };
    setSubmittedResult(attempt);
    onSaveAttempt(attempt);
  };

  useEffect(() => {
    if (!activeQuestions || submittedResult) return;
    if (secondsLeft <= 0) {
      handleSubmitQuiz();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestions, submittedResult, secondsLeft]);

  if (submittedResult && activeQuestions) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">INSTANT RESULT & ANALYSIS</div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{submittedResult.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveQuestions(null);
                setSubmittedResult(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              New Test
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center font-mono">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-xs text-slate-500">Score</div>
              <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {submittedResult.score}/{submittedResult.maxScore}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-xs text-slate-500">Percentage</div>
              <div className="text-xl font-bold text-violet-600 dark:text-violet-400">{submittedResult.percentage}%</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-xs text-slate-500">Correct</div>
              <div className="text-xl font-bold text-emerald-600">{submittedResult.correctCount}</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-xs text-slate-500">Wrong</div>
              <div className="text-xl font-bold text-red-600">{submittedResult.wrongCount}</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-xs text-slate-500">Time Used</div>
              <div className="text-xl font-bold text-slate-800 dark:text-slate-200">
                {formatQuizDuration(submittedResult.durationSec, language)}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {activeQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-500">Q{idx + 1} · {q.difficulty}</span>
                  <span className={`inline-flex items-center gap-1 font-bold ${isCorrect ? 'text-emerald-600' : 'text-red-600'}`}>
                    {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {chosen === undefined ? 'Unanswered' : isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{q.question[language]}</div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Your Answer:{' '}
                  <strong>{chosen !== undefined && q.options ? q.options[language][chosen] : 'None'}</strong> · Correct Answer:{' '}
                  <strong className="text-emerald-700 dark:text-emerald-300">
                    {q.options && q.correctIndex !== undefined ? q.options[language][q.correctIndex] : q.answer[language]}
                  </strong>
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg">
                  <strong>Explanation:</strong> {q.explanation[language]}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeQuestions) {
    const q = activeQuestions[currentIdx];
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return (
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 font-mono">
              Question {currentIdx + 1} of {activeQuestions.length} · Marks: {q.marks} {negativeMark > 0 ? `(-${negativeMark})` : ''} · {q.difficulty}
            </span>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center gap-1.5 text-sm font-mono font-bold ${secondsLeft < 60 ? 'text-red-600' : 'text-blue-600 dark:text-blue-400'}`}>
                <Clock className="w-4 h-4" aria-hidden="true" />
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
              >
                Submit Exam
              </button>
            </div>
          </div>

          {q.casePassage && (
            <p className="text-xs italic text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg">
              {q.casePassage[language]}
            </p>
          )}

          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
              {q.question[language]}
            </h3>
            <button
              type="button"
              onClick={() => speechController.speak(`Question ${currentIdx + 1}`, q.question.en, q.question.hi)}
              className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-xs font-semibold shrink-0 cursor-pointer"
            >
              Read
            </button>
          </div>

          <div className="space-y-2.5">
            {q.options?.[language].map((opt, oi) => {
              const selected = answers[q.id] === oi;
              return (
                <button
                  key={oi}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-900 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span className="font-mono font-bold mr-2">{String.fromCharCode(65 + oi)}.</span>
                  {opt}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setMarkedReview((p) => ({ ...p, [q.id]: !p[q.id] }))}
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  markedReview[q.id]
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-400 text-amber-800 dark:text-amber-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                {markedReview[q.id] ? 'Marked for Review' : 'Mark for Review'}
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                currentIdx < activeQuestions.length - 1
                  ? setCurrentIdx((i) => i + 1)
                  : handleSubmitQuiz()
              }
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
            >
              {currentIdx < activeQuestions.length - 1 ? 'Next Question' : 'Finish & Submit'}
            </button>
          </div>
        </section>

        {/* Question Palette */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Question Palette</h4>
          <div className="grid grid-cols-5 gap-2 max-h-80 overflow-y-auto pr-1">
            {activeQuestions.map((item, idx) => {
              const isCurrent = idx === currentIdx;
              const isAns = answers[item.id] !== undefined;
              const isRev = markedReview[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                    isCurrent
                      ? 'ring-2 ring-blue-500 border-blue-600 bg-blue-600 text-white'
                      : isRev
                      ? 'bg-amber-100 dark:bg-amber-950/50 border-amber-400 text-amber-900 dark:text-amber-200'
                      : isAns
                      ? 'bg-emerald-100 dark:bg-emerald-950/50 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>Answered: {Object.values(answers).filter((v) => v !== undefined).length} / {activeQuestions.length}</div>
            <div>Marked for Review: {Object.values(markedReview).filter(Boolean).length}</div>
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {language === 'hi' ? 'स्मार्ट क्विज़ एवं परीक्षा प्रणाली' : 'Smart Quiz & Exam System'}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {language === 'hi'
            ? `कुल ${allMcqs.length}+ NCERT MCQs · दैनिक 20 चैलेंज, 30-प्रश्न अध्याय परीक्षण, स्पीड टेस्ट और कठिनाई स्तर चुनें।`
            : `${allMcqs.length}+ verified NCERT MCQs · Practice Chapter Tests (30+ MCQs), Subject Tests, Speed Tests & Difficulty Levels.`}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              { id: 'daily20', label: 'Daily 20 Challenge' },
              { id: 'chapter', label: 'Chapter-wise MCQ Test (30+)' },
              { id: 'subject', label: 'Subject-wise Test' },
              { id: 'full', label: 'Full Syllabus Test' },
              { id: 'speed', label: 'Speed Test (3 min)' },
              { id: 'mock', label: 'Mock Examination' },
              { id: 'random', label: 'Random Generator' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-4 py-3 rounded-lg border text-left text-xs font-bold transition-colors cursor-pointer ${
                mode === m.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          {mode === 'subject' && (
            <label className="text-xs font-semibold">
              Select Subject:
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value as SubjectId)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.name[language]}</option>
                ))}
              </select>
            </label>
          )}
          {mode === 'chapter' && (
            <>
              <label className="text-xs font-semibold">
                Select Chapter:
                <select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
                  {effectiveChapters.map((c) => (
                    <option key={c.id} value={c.id}>{c.bookRef} — {c.title[language]}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold">
                Questions Count:
                <select
                  value={chapterQuestionLimit}
                  onChange={(e) =>
                    setChapterQuestionLimit(e.target.value === 'all' ? 'all' : (Number(e.target.value) as 10 | 20))
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                >
                  <option value="all">All Chapter MCQs (30+)</option>
                  <option value={20}>20 MCQs Practice</option>
                  <option value={10}>10 MCQs Quick Test</option>
                </select>
              </label>
            </>
          )}
          <label className="text-xs font-semibold">
            Difficulty Level:
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'All')}
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
            >
              <option value="All">All Levels (Mixed)</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Advanced / Hard</option>
            </select>
          </label>
          <label className="text-xs font-semibold">
            Negative Marking:
            <select value={negativeMark} onChange={(e) => setNegativeMark(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
              <option value={0}>No Negative Marking (0)</option>
              <option value={0.25}>-0.25 per wrong answer</option>
              <option value={0.5}>-0.50 per wrong answer</option>
              <option value={1}>-1.00 per wrong answer</option>
            </select>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => startQuiz(mode)}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
            >
              Start Test Now
            </button>
          </div>
        </div>
      </div>

      {/* Previous Practice Tests */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Previous Practice Tests</h3>
        {quizAttempts.length === 0 ? (
          <p className="text-sm text-slate-500">No tests completed yet. Start any test above to track your real performance.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-4">Test Name</th>
                  <th className="py-2 pr-4 text-right">Score</th>
                  <th className="py-2 pr-4 text-right">Accuracy</th>
                  <th className="py-2 text-right">Duration</th>
                </tr>
              </thead>
              <tbody>
                {quizAttempts.slice(0, 10).map((a) => (
                  <tr key={a.id} className="border-b border-slate-100 dark:border-slate-800/70 font-mono">
                    <td className="py-2.5 pr-4 font-sans font-semibold text-slate-800 dark:text-slate-200">{a.title}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">{a.score}/{a.maxScore}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums font-bold text-blue-600 dark:text-blue-400">{a.percentage}%</td>
                    <td className="py-2.5 text-right tabular-nums">{formatQuizDuration(a.durationSec, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
