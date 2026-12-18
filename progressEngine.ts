import type {
  ChapterContent,
  ChapterProgressRecord,
  QuizAttempt,
  RevisionStatus,
  SubjectId,
  SubjectMeta,
} from '../types/learning';

export interface CompletionCriteriaResult {
  started: boolean;
  notesRead: boolean;
  conceptsReviewed: boolean;
  quizPassed: boolean;
  bestQuizScore: number;
  topicCompletionPercent: number;
  eligibleForCompletion: boolean;
  completed: boolean;
  missingSteps: string[];
}

export const COMPLETION_QUIZ_THRESHOLD = 60;

export function createDefaultChapterProgress(chapterId: string): ChapterProgressRecord {
  return {
    chapterId,
    started: false,
    completed: false,
    notesRead: false,
    conceptsReviewed: false,
    examplesReviewed: false,
    formulasReviewed: false,
    bestQuizScore: 0,
    quizAttemptsCount: 0,
    timeSpentSec: 0,
    revisionStatus: 'not_started',
    lastVisitedAt: 0,
  };
}

export function evaluateChapterCompletion(
  progress: ChapterProgressRecord | undefined,
  chapterQuizAttempts: QuizAttempt[],
  alreadyCompletedLegacy: boolean = false
): CompletionCriteriaResult {
  const p = progress ?? createDefaultChapterProgress('');
  const attemptScores = chapterQuizAttempts.map((a) => a.percentage);
  const bestQuizScore = Math.max(p.bestQuizScore || 0, ...(attemptScores.length ? attemptScores : [0]));
  const quizPassed = bestQuizScore >= COMPLETION_QUIZ_THRESHOLD || alreadyCompletedLegacy;
  const notesRead = p.notesRead || alreadyCompletedLegacy;
  const conceptsReviewed = p.conceptsReviewed || alreadyCompletedLegacy;
  const started = p.started || notesRead || conceptsReviewed || chapterQuizAttempts.length > 0 || alreadyCompletedLegacy;

  // 4 measurable milestones: Notes Read (25%), Concepts Reviewed (25%), Examples/Formulas Reviewed (20%), Chapter Quiz >= 60% (30%)
  let pct = 0;
  if (notesRead) pct += 25;
  if (conceptsReviewed) pct += 25;
  if (p.examplesReviewed || p.formulasReviewed || alreadyCompletedLegacy) pct += 20;
  if (bestQuizScore >= COMPLETION_QUIZ_THRESHOLD || alreadyCompletedLegacy) {
    pct += 30;
  } else if (bestQuizScore > 0) {
    pct += Math.round((bestQuizScore / COMPLETION_QUIZ_THRESHOLD) * 20);
  }
  const topicCompletionPercent = Math.min(100, pct);

  const missingSteps: string[] = [];
  if (!notesRead) missingSteps.push('Mark NCERT Notes as read');
  if (!conceptsReviewed) missingSteps.push('Review Key Concepts & Definitions');
  if (!quizPassed) missingSteps.push(`Score >= ${COMPLETION_QUIZ_THRESHOLD}% on Chapter Test (Best: ${bestQuizScore}%)`);

  const eligibleForCompletion = notesRead && conceptsReviewed && quizPassed;
  const completed = Boolean(alreadyCompletedLegacy || p.completed || eligibleForCompletion);

  return {
    started,
    notesRead,
    conceptsReviewed,
    quizPassed,
    bestQuizScore,
    topicCompletionPercent,
    eligibleForCompletion,
    completed,
    missingSteps,
  };
}

export function deriveRevisionStatus(
  completed: boolean,
  bestScore: number,
  attemptsCount: number,
  notesRead: boolean
): RevisionStatus {
  if (completed && bestScore >= 80) return 'mastered';
  if (attemptsCount > 0 && bestScore < 60) return 'needs_revision';
  if (notesRead || attemptsCount > 0 || completed) return 'in_progress';
  return 'not_started';
}

export function deduplicateQuizAttempts(attempts: QuizAttempt[]): QuizAttempt[] {
  const map = new Map<string, QuizAttempt>();
  for (const item of attempts) {
    if (!item || !item.id) continue;
    const existing = map.get(item.id);
    if (!existing || item.timestamp >= existing.timestamp) {
      map.set(item.id, item);
    }
  }
  return [...map.values()].sort((a, b) => b.timestamp - a.timestamp);
}

export function mergeChapterProgressMap(
  localMap: Record<string, ChapterProgressRecord>,
  remoteMap: Record<string, ChapterProgressRecord>
): Record<string, ChapterProgressRecord> {
  const merged: Record<string, ChapterProgressRecord> = { ...localMap };
  for (const [chId, r] of Object.entries(remoteMap)) {
    const l = merged[chId];
    if (!l) {
      merged[chId] = r;
      continue;
    }
    merged[chId] = {
      chapterId: chId,
      started: l.started || r.started,
      completed: l.completed || r.completed,
      notesRead: l.notesRead || r.notesRead,
      conceptsReviewed: l.conceptsReviewed || r.conceptsReviewed,
      examplesReviewed: l.examplesReviewed || r.examplesReviewed,
      formulasReviewed: l.formulasReviewed || r.formulasReviewed,
      bestQuizScore: Math.max(l.bestQuizScore || 0, r.bestQuizScore || 0),
      quizAttemptsCount: Math.max(l.quizAttemptsCount || 0, r.quizAttemptsCount || 0),
      timeSpentSec: Math.max(l.timeSpentSec || 0, r.timeSpentSec || 0),
      revisionStatus:
        l.revisionStatus === 'mastered' || r.revisionStatus === 'mastered'
          ? 'mastered'
          : r.lastVisitedAt >= l.lastVisitedAt
          ? r.revisionStatus
          : l.revisionStatus,
      lastVisitedAt: Math.max(l.lastVisitedAt || 0, r.lastVisitedAt || 0),
      completedAt: l.completedAt ?? r.completedAt,
    };
  }
  return merged;
}

export interface DashboardMetricsSummary {
  totalChapters: number;
  startedCount: number;
  completedCount: number;
  overallCompletionPercent: number;
  averageTestScore: number;
  totalTestsTaken: number;
  totalCorrectAnswers: number;
  totalWrongAnswers: number;
  subjectBreakdown: Array<{
    subject: SubjectMeta;
    started: number;
    completed: number;
    total: number;
    avgTopicPercent: number;
    completedPct: number;
  }>;
  recommendedChapters: ChapterContent[];
}

export function computeDashboardMetrics(
  chapters: ChapterContent[],
  subjects: SubjectMeta[],
  completedChapterIds: string[],
  chapterProgress: Record<string, ChapterProgressRecord>,
  quizAttempts: QuizAttempt[]
): DashboardMetricsSummary {
  const publishedChapters = chapters.filter((c) => c.published !== false);
  const completedSet = new Set(completedChapterIds);

  let startedCount = 0;
  let completedCount = 0;
  let sumTopicPct = 0;

  const evalByChapter = new Map<string, CompletionCriteriaResult>();

  for (const ch of publishedChapters) {
    const chAttempts = quizAttempts.filter(
      (a) => a.chapterId === ch.id || (a.chapterBreakdown && a.chapterBreakdown[ch.id])
    );
    const res = evaluateChapterCompletion(chapterProgress[ch.id], chAttempts, completedSet.has(ch.id));
    evalByChapter.set(ch.id, res);
    if (res.started) startedCount += 1;
    if (res.completed) completedCount += 1;
    sumTopicPct += res.topicCompletionPercent;
  }

  const totalTestsTaken = quizAttempts.length;
  const averageTestScore =
    totalTestsTaken > 0
      ? Math.round(quizAttempts.reduce((sum, a) => sum + a.percentage, 0) / totalTestsTaken)
      : 0;
  const totalCorrectAnswers = quizAttempts.reduce((sum, a) => sum + (a.correctCount || 0), 0);
  const totalWrongAnswers = quizAttempts.reduce((sum, a) => sum + (a.wrongCount || 0), 0);

  const subjectBreakdown = subjects.map((subject) => {
    const chs = publishedChapters.filter((c) => c.subjectId === subject.id);
    let subStarted = 0;
    let subCompleted = 0;
    let subTopicSum = 0;
    for (const c of chs) {
      const ev = evalByChapter.get(c.id);
      if (ev?.started) subStarted += 1;
      if (ev?.completed) subCompleted += 1;
      subTopicSum += ev?.topicCompletionPercent ?? 0;
    }
    const total = chs.length;
    return {
      subject,
      started: subStarted,
      completed: subCompleted,
      total,
      avgTopicPercent: total > 0 ? Math.round(subTopicSum / total) : 0,
      completedPct: total > 0 ? Math.round((subCompleted / total) * 100) : 0,
    };
  });

  // Prioritize started-but-incomplete chapters first, then next unstarted chapters
  const incomplete = publishedChapters.filter((c) => !evalByChapter.get(c.id)?.completed);
  incomplete.sort((a, b) => {
    const aStarted = evalByChapter.get(a.id)?.started ? 1 : 0;
    const bStarted = evalByChapter.get(b.id)?.started ? 1 : 0;
    return bStarted - aStarted;
  });

  return {
    totalChapters: publishedChapters.length,
    startedCount,
    completedCount,
    overallCompletionPercent: publishedChapters.length > 0 ? Math.round(sumTopicPct / publishedChapters.length) : 0,
    averageTestScore,
    totalTestsTaken,
    totalCorrectAnswers,
    totalWrongAnswers,
    subjectBreakdown,
    recommendedChapters: incomplete.slice(0, 4),
  };
}
