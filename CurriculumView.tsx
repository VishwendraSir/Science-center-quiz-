import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Highlighter,
  Key,
  Paperclip,
  PlayCircle,
  Printer,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { getChaptersBySubject } from '../data/curriculumIndex';
import type {
  ChapterAttachment,
  ChapterContent,
  ChapterProgressRecord,
  Language,
  QuestionItem,
  QuestionType,
  QuizAttempt,
  SubjectId,
} from '../types/learning';
import { ChapterDiagram } from './ChapterDiagram';
import { speechController } from '../utils/speechController';
import { COMPLETION_QUIZ_THRESHOLD, evaluateChapterCompletion } from '../utils/progressEngine';
import { getAttachmentFileLocal } from '../utils/storage';

interface CurriculumViewProps {
  language: Language;
  effectiveChapters: ChapterContent[];
  customQuestions: QuestionItem[];
  chapterProgress: Record<string, ChapterProgressRecord>;
  quizAttempts: QuizAttempt[];
  attachments: ChapterAttachment[];
  initialChapterId?: string | null;
  onClearInitialChapter?: () => void;
  onToggleLanguage: () => void;
  completedIds: string[];
  bookmarkedIds: string[];
  offlineIds: string[];
  personalNotes: Record<string, string>;
  highlightedPoints: Record<string, string[]>;
  onVisitChapter: (chapterId: string) => void;
  onMarkSectionRead: (
    chapterId: string,
    field: 'notesRead' | 'conceptsReviewed' | 'examplesReviewed' | 'formulasReviewed'
  ) => void;
  onToggleComplete: (chapterId: string) => boolean;
  onToggleBookmark: (chapterId: string) => void;
  onToggleOffline: (chapter: ChapterContent) => void;
  onSavePersonalNote: (chapterId: string, note: string) => void;
  onToggleHighlight: (chapterId: string, point: string) => void;
  onStartChapterQuiz: (chapterId: string) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  language,
  effectiveChapters,
  customQuestions,
  chapterProgress,
  quizAttempts,
  attachments,
  initialChapterId,
  onClearInitialChapter,
  onToggleLanguage,
  completedIds,
  bookmarkedIds,
  offlineIds,
  personalNotes,
  highlightedPoints,
  onVisitChapter,
  onMarkSectionRead,
  onToggleComplete,
  onToggleBookmark,
  onToggleOffline,
  onSavePersonalNote,
  onToggleHighlight,
  onStartChapterQuiz,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('mathematics');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialChapterId || 'math-ch1');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'notes' | 'examples' | 'questions' | 'revision' | 'formulas'>('notes');
  const [questionFilter, setQuestionFilter] = useState<QuestionType | 'all'>('all');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [showAllAnswerKeys, setShowAllAnswerKeys] = useState(false);
  const [showFormulaNotebook, setShowFormulaNotebook] = useState(false);
  const [criteriaHint, setCriteriaHint] = useState('');

  useEffect(() => {
    if (initialChapterId) {
      const target = effectiveChapters.find((c) => c.id === initialChapterId);
      if (target) {
        setSelectedSubject(target.subjectId);
        setSelectedChapterId(target.id);
      }
      onClearInitialChapter?.();
    }
  }, [initialChapterId, effectiveChapters, onClearInitialChapter]);

  const subjectChapters = useMemo(() => {
    const base = getChaptersBySubject(selectedSubject, effectiveChapters);
    if (!searchQuery.trim()) return base;
    const q = searchQuery.toLowerCase();
    return effectiveChapters.filter(
      (c) =>
        c.title.en.toLowerCase().includes(q) ||
        c.title.hi.toLowerCase().includes(q) ||
        c.detailedNotes.en.some((n) => n.toLowerCase().includes(q)) ||
        c.detailedNotes.hi.some((n) => n.toLowerCase().includes(q))
    );
  }, [selectedSubject, searchQuery, effectiveChapters]);

  const activeChapter = useMemo(() => {
    return (
      effectiveChapters.find((c) => c.id === selectedChapterId) ||
      subjectChapters[0] ||
      effectiveChapters[0]
    );
  }, [selectedChapterId, subjectChapters, effectiveChapters]);

  useEffect(() => {
    if (activeChapter?.id) {
      onVisitChapter(activeChapter.id);
      setCriteriaHint('');
    }
  }, [activeChapter?.id, onVisitChapter]);

  const handleSubjectSelect = (id: SubjectId) => {
    setSelectedSubject(id);
    setSearchQuery('');
    const list = getChaptersBySubject(id, effectiveChapters);
    if (list[0]) setSelectedChapterId(list[0].id);
  };

  const chapterQuestions = useMemo(() => {
    if (!activeChapter) return [];
    const customForCh = customQuestions.filter(
      (q) => q.chapterId === activeChapter.id && q.published !== false
    );
    const seen = new Set(activeChapter.questions.map((q) => q.id));
    return [...activeChapter.questions, ...customForCh.filter((q) => !seen.has(q.id))];
  }, [activeChapter, customQuestions]);

  const chapterAttachments = useMemo(
    () =>
      attachments.filter((att) => att.chapterId === activeChapter?.id && att.published !== false),
    [attachments, activeChapter?.id]
  );

  const chapterAttempts = useMemo(
    () =>
      quizAttempts.filter(
        (a) =>
          a.chapterId === activeChapter?.id ||
          (a.chapterBreakdown && activeChapter && a.chapterBreakdown[activeChapter.id])
      ),
    [quizAttempts, activeChapter]
  );

  const currentProgress = activeChapter ? chapterProgress[activeChapter.id] : undefined;
  const completionEval = useMemo(
    () =>
      activeChapter
        ? evaluateChapterCompletion(
            currentProgress,
            chapterAttempts,
            completedIds.includes(activeChapter.id)
          )
        : null,
    [activeChapter, currentProgress, chapterAttempts, completedIds]
  );

  if (!activeChapter || !completionEval) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-500">
        No published chapters are currently visible.
      </div>
    );
  }

  const isCompleted = completionEval.completed;
  const isBookmarked = bookmarkedIds.includes(activeChapter.id);
  const isOfflineSaved = offlineIds.includes(activeChapter.id);
  const noteValue = personalNotes[activeChapter.id] || '';
  const chapterHighlights = highlightedPoints[activeChapter.id] || [];

  const handleReadChapter = () => {
    const textEn = `${activeChapter.title.en}. ${activeChapter.introduction.en}. Key notes: ${activeChapter.detailedNotes.en.join(' ')}`;
    const textHi = `${activeChapter.title.hi}. ${activeChapter.introduction.hi}. मुख्य बिंदु: ${activeChapter.detailedNotes.hi.join(' ')}`;
    speechController.speak(activeChapter.title[language], textEn, textHi);
  };

  const handleDownloadRevisionSheet = () => {
    const content = [
      'SCIENCE CENTRE LEARNING HUB — GUIDED BY VISHWENDRA SIR',
      `${activeChapter.bookRef} | ${activeChapter.title.en} (${activeChapter.title.hi})`,
      activeChapter.ncert2026Ref ? `2026-27 Curriculum Ref: ${activeChapter.ncert2026Ref}` : '',
      '',
      '1. INTRODUCTION:',
      activeChapter.introduction[language],
      '',
      '2. KEY NOTES:',
      ...activeChapter.detailedNotes[language].map((n, i) => `${i + 1}. ${n}`),
      '',
      '3. REAL-LIFE APPLICATIONS:',
      ...(activeChapter.realLifeApplications?.[language] || []).map((a) => `• ${a}`),
      '',
      '4. FORMULAS / KEY RULES:',
      ...activeChapter.formulas.map((f) => `- ${f.label[language]}: ${f.expression}`),
      '',
      '5. IMPORTANT Q&A:',
      ...(activeChapter.importantQnA || []).map((qa, i) => `Q${i + 1}: ${qa.question[language]}\nAns: ${qa.answer[language]}`),
      '',
      '6. REVISION SUMMARY:',
      ...activeChapter.revisionSummary[language].map((r) => `• ${r}`),
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeChapter.id}-revision-sheet.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAttachment = async (att: ChapterAttachment) => {
    const storedUrl = att.dataUrl || (await getAttachmentFileLocal(att.id));
    if (storedUrl) {
      const a = document.createElement('a');
      a.href = storedUrl;
      a.download = att.fileName;
      a.click();
      return;
    }
    const textFallback = `${att.fileName}\nChapter: ${activeChapter.title.en}\n\n${att.summaryNote || 'Offline teacher summary note.'}`;
    const blob = new Blob([textFallback], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = att.fileName.endsWith('.txt') ? att.fileName : `${att.fileName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredQuestions = chapterQuestions.filter((q) =>
    questionFilter === 'all' ? true : q.type === questionFilter
  );

  const handleAttemptComplete = () => {
    const toggled = onToggleComplete(activeChapter.id);
    if (!toggled && !isCompleted) {
      setCriteriaHint(
        language === 'hi'
          ? `अध्याय पूर्ण मानने से पहले: (1) नोट्स पढ़ें, (2) अवधारणाएँ समीक्षा करें, और (3) अध्याय परीक्षण में कम से कम ${COMPLETION_QUIZ_THRESHOLD}% अंक प्राप्त करें।`
          : `Completion requires: (1) Mark Notes Read, (2) Mark Concepts Reviewed, and (3) Score >= ${COMPLETION_QUIZ_THRESHOLD}% on the Chapter Test.`
      );
    } else {
      setCriteriaHint('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {language === 'hi' ? 'NCERT पाठ्यक्रम एवं स्मार्ट नोट्स' : 'NCERT Curriculum & Smart Notes'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {language === 'hi'
              ? `कक्षा 8 के सभी ${effectiveChapters.length} अध्याय · 17 पूर्ण अनुभाग, 30+ MCQs एवं ऑफ़लाइन अध्ययन`
              : `All ${effectiveChapters.length} Class 8 Chapters · 17 learning sections, 30+ MCQs & Answer Keys per chapter`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'hi' ? 'अध्याय या नोट्स खोजें...' : 'Search chapters or notes...'}
              aria-label="Search chapters or notes"
              className="pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-56 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFormulaNotebook((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-violet-600" aria-hidden="true" />
            {language === 'hi' ? 'सूत्र पुस्तिका' : 'Formula Notebook'}
          </button>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap cursor-pointer"
          >
            {language === 'en' ? 'Switch to हिन्दी' : 'Switch to English'}
          </button>
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-print" role="tablist" aria-label="Subjects">
        {SUBJECTS.map((sub) => {
          const active = selectedSubject === sub.id && !searchQuery;
          const subCount = getChaptersBySubject(sub.id, effectiveChapters).length;
          return (
            <button
              key={sub.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSubjectSelect(sub.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {sub.name[language]} ({subCount})
            </button>
          );
        })}
      </div>

      {/* Formula Notebook Drawer */}
      {showFormulaNotebook && (
        <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/20 p-5 no-print">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {language === 'hi' ? 'कक्षा 8 सूत्र एवं नियम पुस्तिका' : 'Class 8 Master Formula & Key Rules Notebook'}
            </h3>
            <button
              type="button"
              onClick={() => setShowFormulaNotebook(false)}
              className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline cursor-pointer"
            >
              {language === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1">
            {effectiveChapters.flatMap((ch) =>
              ch.formulas.map((f, idx) => (
                <div
                  key={`${ch.id}-f-${idx}`}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3"
                >
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {ch.title[language]}
                  </div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {f.label[language]}
                  </div>
                  <div className="text-xs font-mono text-blue-700 dark:text-blue-300 mt-1">
                    {f.expression}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Main Split: Chapter List + Digital Book Reader */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Chapter List */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 no-print">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1 pb-2 border-b border-slate-100 dark:border-slate-800">
            {searchQuery
              ? `${subjectChapters.length} Search Results`
              : `${SUBJECTS.find((s) => s.id === selectedSubject)?.name[language]} · ${subjectChapters.length} Chapters`}
          </div>
          {subjectChapters.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No matching chapters found. Try another keyword.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[640px] overflow-y-auto pr-1">
              {subjectChapters.map((ch) => {
                const isActive = ch.id === activeChapter.id;
                const done = completedIds.includes(ch.id) || Boolean(chapterProgress[ch.id]?.completed);
                const started = Boolean(chapterProgress[ch.id]?.started);
                const saved = offlineIds.includes(ch.id);
                const marked = bookmarkedIds.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapterId(ch.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-slate-900 dark:text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        Ch {ch.chapterNumber} {ch.subDiscipline ? `· ${ch.subDiscipline}` : ''}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {done ? 'Done' : started ? 'In Progress' : ''} {marked ? '· Saved' : ''}{' '}
                        {saved ? '· Offline' : ''}
                      </span>
                    </div>
                    <div className="text-sm font-semibold mt-0.5 leading-snug">
                      {ch.title[language]}
                    </div>
                    {ch.published === false && (
                      <div className="text-[10px] font-semibold text-amber-600 mt-0.5">Unpublished Draft</div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Digital Chapter Reader */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6 print-sheet">
          {/* Chapter Title & Action Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {activeChapter.bookRef}
              </div>
              {activeChapter.ncert2026Ref && (
                <div className="text-[11px] font-medium text-blue-700 dark:text-blue-300">
                  2026–27 Alignment: {activeChapter.ncert2026Ref}
                </div>
              )}
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {activeChapter.title[language]}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={handleReadChapter}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 whitespace-nowrap cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                {language === 'hi' ? 'सुनें' : 'Read Aloud'}
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark(activeChapter.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  isBookmarked
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button
                type="button"
                onClick={() => onToggleOffline(activeChapter)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  isOfflineSaved
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {isOfflineSaved ? 'Saved Offline' : 'Save Offline'}
              </button>
              <button
                type="button"
                onClick={handleAttemptComplete}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {isCompleted ? 'Completed' : 'Verify Completion'}
              </button>
            </div>
          </div>

          {/* Gated Chapter Progress & Completion Checklist */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-2.5 no-print">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Topic Mastery: <span className="font-mono text-blue-600 dark:text-blue-400">{completionEval.topicCompletionPercent}%</span>
                {' · '}Best Test Score: <span className="font-mono">{completionEval.bestQuizScore}%</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Status: {currentProgress?.revisionStatus === 'mastered'
                  ? 'Mastered'
                  : currentProgress?.revisionStatus === 'needs_revision'
                  ? 'Needs Revision'
                  : completionEval.started
                  ? 'In Progress'
                  : 'Not Started'}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${completionEval.topicCompletionPercent}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => onMarkSectionRead(activeChapter.id, 'notesRead')}
                className={`px-2.5 py-1 rounded border font-semibold cursor-pointer ${
                  completionEval.notesRead
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {completionEval.notesRead ? '✓ Notes Read' : 'Mark Notes Read'}
              </button>
              <button
                type="button"
                onClick={() => onMarkSectionRead(activeChapter.id, 'conceptsReviewed')}
                className={`px-2.5 py-1 rounded border font-semibold cursor-pointer ${
                  completionEval.conceptsReviewed
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {completionEval.conceptsReviewed ? '✓ Concepts Reviewed' : 'Mark Concepts Reviewed'}
              </button>
              <span
                className={`px-2.5 py-1 rounded border font-semibold ${
                  completionEval.quizPassed
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                {completionEval.quizPassed ? '✓ Quiz >= 60%' : `Quiz >= ${COMPLETION_QUIZ_THRESHOLD}% Required`}
              </span>
            </div>
            {criteriaHint && (
              <div className="text-xs font-medium text-amber-700 dark:text-amber-300 pt-0.5">
                {criteriaHint}
              </div>
            )}
          </div>

          {/* Sub-section Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3 no-print">
            {(
              [
                { id: 'notes', label: language === 'hi' ? 'अध्याय नोट्स' : 'Notes & Concepts' },
                { id: 'examples', label: language === 'hi' ? `हल उदाहरण (${activeChapter.solvedExamples.length})` : `Solved Examples (${activeChapter.solvedExamples.length})` },
                { id: 'questions', label: language === 'hi' ? `प्रश्न एवं उत्तर कुंजी (${chapterQuestions.length})` : `MCQs & Q-Bank (${chapterQuestions.length})` },
                { id: 'formulas', label: language === 'hi' ? 'सूत्र' : 'Formulas' },
                { id: 'revision', label: language === 'hi' ? 'सारांश व नोट्स' : 'Summary & Notes' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  if (t.id === 'examples') onMarkSectionRead(activeChapter.id, 'examplesReviewed');
                  if (t.id === 'formulas') onMarkSectionRead(activeChapter.id, 'formulasReviewed');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print
              </button>
              <button
                type="button"
                onClick={handleDownloadRevisionSheet}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                Sheet
              </button>
              <button
                type="button"
                onClick={() => onStartChapterQuiz(activeChapter.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Launch Chapter Test
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                  {language === 'hi' ? '1. अध्याय परिचय' : '1. Chapter Introduction'}
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeChapter.introduction[language]}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                  {language === 'hi' ? '2. अधिगम उद्देश्य' : '2. Learning Objectives'}
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                  {activeChapter.objectives[language].map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <ChapterDiagram type={activeChapter.diagramType} title={activeChapter.title[language]} />
                {activeChapter.illustrationCaption && (
                  <p className="text-xs italic text-slate-500 dark:text-slate-400">
                    {activeChapter.illustrationCaption[language]}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {language === 'hi' ? 'विस्तृत अवधारणा स्पष्टीकरण' : 'Detailed Concept Explanations'}
                  </h4>
                  <button
                    type="button"
                    onClick={() => onMarkSectionRead(activeChapter.id, 'conceptsReviewed')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer no-print"
                  >
                    {completionEval.conceptsReviewed ? 'Reviewed ✓' : 'Mark Concepts Reviewed'}
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {activeChapter.concepts.map((c, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-950/40"
                    >
                      <h5 className="text-sm font-bold text-blue-700 dark:text-blue-400">{c.title[language]}</h5>
                      <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {c.detail[language]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {language === 'hi'
                      ? 'NCERT आधारित विस्तृत नोट्स (हाइलाइट करने के लिए क्लिक करें)'
                      : 'Complete NCERT-Based Notes (Click highlight icon to mark)'}
                  </h4>
                  <button
                    type="button"
                    onClick={() => onMarkSectionRead(activeChapter.id, 'notesRead')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer no-print"
                  >
                    {completionEval.notesRead ? 'Notes Read ✓' : 'Mark Notes Read'}
                  </button>
                </div>
                <div className="space-y-2">
                  {activeChapter.detailedNotes[language].map((note, idx) => {
                    const isHighlighted = chapterHighlights.includes(note);
                    return (
                      <div
                        key={idx}
                        className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors ${
                          isHighlighted
                            ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 text-slate-900 dark:text-amber-100'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="leading-relaxed">{note}</span>
                        <button
                          type="button"
                          onClick={() => onToggleHighlight(activeChapter.id, note)}
                          aria-label={`Highlight point ${idx + 1}`}
                          className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800 shrink-0 cursor-pointer no-print"
                        >
                          <Highlighter className={`w-3.5 h-3.5 ${isHighlighted ? 'text-amber-600' : 'text-slate-400'}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                    {language === 'hi' ? 'महत्वपूर्ण परिभाषाएँ' : 'Important Definitions'}
                  </h4>
                  <dl className="space-y-2">
                    {activeChapter.definitions.map((d, idx) => (
                      <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                        <dt className="text-xs font-bold text-violet-700 dark:text-violet-400">{d.term[language]}</dt>
                        <dd className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">{d.meaning[language]}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                    {language === 'hi' ? 'महत्वपूर्ण तथ्य' : 'Important Facts'}
                  </h4>
                  <ul className="space-y-2">
                    {activeChapter.importantFacts[language].map((fact, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-sm text-slate-700 dark:text-slate-300"
                      >
                        {fact}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Real-Life Applications */}
              {activeChapter.realLifeApplications && activeChapter.realLifeApplications[language].length > 0 && (
                <div>
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white mb-2">
                    <Sparkles className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    {language === 'hi' ? 'दैनिक जीवन में उपयोग (Real-Life Applications)' : 'Real-Life Applications'}
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {activeChapter.realLifeApplications[language].map((appText, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-blue-100 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20 p-3 text-sm text-slate-700 dark:text-slate-300"
                      >
                        {appText}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Teacher Uploaded Notes & PDFs */}
              {chapterAttachments.length > 0 && (
                <div className="space-y-2">
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    <Paperclip className="w-4 h-4 text-violet-600" aria-hidden="true" />
                    {language === 'hi' ? 'शिक्षक द्वारा अपलोड किए गए नोट्स एवं PDF' : 'Teacher Notes & PDF Handouts'}
                  </h4>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {chapterAttachments.map((att) => (
                      <div
                        key={att.id}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white truncate">{att.fileName}</div>
                          {att.summaryNote && (
                            <p className="text-slate-600 dark:text-slate-400 truncate mt-0.5">{att.summaryNote}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownloadAttachment(att)}
                          className="px-2.5 py-1.5 rounded bg-blue-600 text-white font-semibold shrink-0 cursor-pointer"
                        >
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'examples' && (
            <div className="space-y-4">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {language === 'hi' ? 'हल किए गए उदाहरण' : 'Solved Examples'}
              </h4>
              {activeChapter.solvedExamples.map((ex, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    Example {idx + 1}: {ex.problem[language]}
                  </div>
                  <div className="text-sm text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <strong>{language === 'hi' ? 'हल:' : 'Solution:'}</strong> {ex.solution[language]}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'formulas' && (
            <div className="space-y-3">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {language === 'hi' ? 'अध्याय सूत्र एवं नियम शीट' : 'Chapter Formula & Rule Sheet'}
              </h4>
              <div className="grid sm:grid-cols-2 gap-3">
                {activeChapter.formulas.map((f, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{f.label[language]}</div>
                    <div className="text-sm font-mono font-bold text-blue-700 dark:text-blue-400 mt-1">
                      {f.expression}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="space-y-5">
              {/* Important Q&A quick section */}
              {activeChapter.importantQnA && activeChapter.importantQnA.length > 0 && (
                <div className="space-y-2.5 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {language === 'hi' ? 'महत्वपूर्ण प्रश्न एवं उत्तर (Important Q&A)' : 'Important Questions & Answers'}
                  </h4>
                  <div className="space-y-2">
                    {activeChapter.importantQnA.map((qa, idx) => (
                      <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                        <div className="font-bold text-slate-900 dark:text-white">Q{idx + 1}: {qa.question[language]}</div>
                        <div className="text-slate-700 dark:text-slate-300">{qa.answer[language]}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 no-print">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      'all',
                      'mcq',
                      'short',
                      'long',
                      'competency',
                      'assertion_reason',
                      'case_based',
                      'hots',
                    ] as const
                  ).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setQuestionFilter(t)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                        questionFilter === t
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {t.replace('_', ' ')}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllAnswerKeys((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
                >
                  <Key className="w-3.5 h-3.5" aria-hidden="true" />
                  {showAllAnswerKeys ? 'Hide Chapter Answer Key' : 'Show Full Answer Key'}
                </button>
              </div>

              {filteredQuestions.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  No questions match this specific filter in this chapter yet. Switch to &ldquo;All&rdquo; or try Quiz & Exam Mode.
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredQuestions.map((q, idx) => {
                    const shown = showAllAnswerKeys || Boolean(revealedAnswers[q.id]);
                    return (
                      <div key={q.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Q{idx + 1} · {q.type.toUpperCase()} · {q.difficulty} · {q.marks} Mark(s)
                        </div>
                        {q.casePassage && (
                          <p className="text-xs italic text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-2.5 rounded">
                            {q.casePassage[language]}
                          </p>
                        )}
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {q.question[language]}
                        </div>
                        {q.options && (
                          <ul className="grid sm:grid-cols-2 gap-1.5 text-xs text-slate-700 dark:text-slate-300 pt-1">
                            {q.options[language].map((opt, oi) => (
                              <li
                                key={oi}
                                className={`px-2.5 py-1.5 rounded border ${
                                  shown && q.correctIndex === oi
                                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 text-emerald-900 dark:text-emerald-200 font-semibold'
                                    : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800'
                                }`}
                              >
                                {String.fromCharCode(65 + oi)}. {opt}
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="pt-1 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setRevealedAnswers((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            {shown ? 'Hide Answer' : 'Show Answer & Explanation'}
                          </button>
                          <button
                            type="button"
                            onClick={() => speechController.speak(`Question ${idx + 1}`, q.question.en, q.question.hi)}
                            className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                          >
                            Listen
                          </button>
                        </div>
                        {shown && (
                          <div className="text-xs text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded p-2.5 space-y-1">
                            <div><strong>Answer:</strong> {q.answer[language]}</div>
                            <div><strong>Explanation:</strong> {q.explanation[language]}</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'revision' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {language === 'hi' ? 'अध्याय सारांश' : 'Chapter Summary & Quick Revision'}
                </h4>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {activeChapter.revisionSummary[language].map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <label htmlFor="personal-note-input" className="block text-sm font-bold text-slate-900 dark:text-white mb-2">
                  {language === 'hi' ? 'मेरे व्यक्तिगत नोट्स (स्वतः सुरक्षित)' : 'Personal Study Notes (Auto-saved offline)'}
                </label>
                <textarea
                  id="personal-note-input"
                  rows={4}
                  value={noteValue}
                  onChange={(e) => onSavePersonalNote(activeChapter.id, e.target.value)}
                  placeholder={
                    language === 'hi'
                      ? 'यहाँ अपने महत्वपूर्ण बिंदु, सूत्र या प्रश्न लिखें...'
                      : 'Write your personal summary, doubts, or memory tricks for this chapter...'
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
