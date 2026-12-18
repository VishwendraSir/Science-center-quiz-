import type { DifficultyLevel, Language, QuestionItem, QuestionType, QuizAttempt, SubjectId } from '../types/learning';

export interface QuizEvaluation {
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  chapterBreakdown: Record<string, { correct: number; total: number }>;
}

export function evaluateQuizAnswers(
  questions: QuestionItem[],
  answers: Record<string, number | undefined>,
  negativeMark: number = 0
): QuizEvaluation {
  let score = 0;
  let maxScore = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  const chapterBreakdown: Record<string, { correct: number; total: number }> = {};

  for (const q of questions) {
    const marks = q.marks || 1;
    maxScore += marks;
    if (!chapterBreakdown[q.chapterId]) {
      chapterBreakdown[q.chapterId] = { correct: 0, total: 0 };
    }
    chapterBreakdown[q.chapterId].total += 1;

    const chosen = answers[q.id];
    if (chosen === undefined || chosen === null) {
      unansweredCount += 1;
    } else if (chosen === q.correctIndex) {
      correctCount += 1;
      score += marks;
      chapterBreakdown[q.chapterId].correct += 1;
    } else {
      wrongCount += 1;
      score -= Math.abs(negativeMark);
    }
  }

  const boundedScore = Math.max(0, Number(score.toFixed(2)));
  const percentage = maxScore > 0 ? Math.round((boundedScore / maxScore) * 100) : 0;

  return {
    score: boundedScore,
    maxScore,
    percentage,
    correctCount,
    wrongCount,
    unansweredCount,
    chapterBreakdown,
  };
}

export interface ChapterAnalytics {
  weakChapters: string[];
  strongChapters: string[];
  averagePercentage: number;
}

export function computeChapterAnalytics(attempts: QuizAttempt[]): ChapterAnalytics {
  if (attempts.length === 0) {
    return { weakChapters: [], strongChapters: [], averagePercentage: 0 };
  }

  const totals: Record<string, { correct: number; total: number }> = {};
  let sumPct = 0;

  for (const attempt of attempts) {
    sumPct += attempt.percentage;
    for (const [chId, stat] of Object.entries(attempt.chapterBreakdown)) {
      if (!totals[chId]) totals[chId] = { correct: 0, total: 0 };
      totals[chId].correct += stat.correct;
      totals[chId].total += stat.total;
    }
  }

  const weakChapters: string[] = [];
  const strongChapters: string[] = [];

  for (const [chId, stat] of Object.entries(totals)) {
    if (stat.total === 0) continue;
    const accuracy = (stat.correct / stat.total) * 100;
    if (accuracy < 60) weakChapters.push(chId);
    else if (accuracy >= 80) strongChapters.push(chId);
  }

  return {
    weakChapters,
    strongChapters,
    averagePercentage: Math.round(sumPct / attempts.length),
  };
}

export interface PaperConfig {
  paperType:
    | 'Class Test'
    | 'Weekly Test'
    | 'Monthly Test'
    | 'Half-Yearly Paper'
    | 'Annual Examination'
    | 'Practice Worksheet'
    | 'Competency-Based Assessment';
  subjectId: SubjectId;
  chapterIds: string[];
  difficulty: DifficultyLevel | 'Mixed';
  questionCount: number;
  totalMarks: number;
  durationMinutes: number;
  questionTypes: QuestionType[];
  languageMode: 'en' | 'hi' | 'bilingual';
}

export interface GeneratedPaper {
  title: string;
  subtitle: string;
  paperType: string;
  totalMarks: number;
  durationMinutes: number;
  languageMode: 'en' | 'hi' | 'bilingual';
  instructions: string[];
  sections: Array<{
    sectionName: string;
    marksPerQuestion: number;
    questions: QuestionItem[];
  }>;
  answerKey: Array<{
    qNumber: number;
    id: string;
    correctAnswer: string;
    markingScheme: string;
  }>;
}

export function generateQuestionPaper(
  pool: QuestionItem[],
  config: PaperConfig,
  subjectTitle: string
): GeneratedPaper {
  let filtered = pool.filter((q) => q.subjectId === config.subjectId);
  if (config.chapterIds.length > 0) {
    filtered = filtered.filter((q) => config.chapterIds.includes(q.chapterId));
  }
  if (config.difficulty !== 'Mixed') {
    const diffMatches = filtered.filter((q) => q.difficulty === config.difficulty);
    if (diffMatches.length > 0) filtered = diffMatches;
  }
  if (config.questionTypes.length > 0) {
    const typeMatches = filtered.filter((q) => config.questionTypes.includes(q.type));
    if (typeMatches.length > 0) filtered = typeMatches;
  }

  // Deterministic balanced selection without modifying original question meaning/answers
  const selected = filtered.slice(0, Math.max(1, config.questionCount));

  const sectionMap = new Map<string, { marksPerQuestion: number; questions: QuestionItem[] }>();
  const labelForType = (t: QuestionType) => {
    switch (t) {
      case 'mcq':
        return 'Section A — Multiple Choice Questions';
      case 'assertion_reason':
        return 'Section B — Assertion & Reason';
      case 'competency':
      case 'case_based':
        return 'Section C — Competency & Case-Based Questions';
      case 'short':
        return 'Section D — Short Answer Questions';
      case 'long':
      case 'hots':
        return 'Section E — Long Answer & HOTS Questions';
    }
  };

  for (const q of selected) {
    const name = labelForType(q.type);
    if (!sectionMap.has(name)) {
      sectionMap.set(name, { marksPerQuestion: q.marks || 1, questions: [] });
    }
    sectionMap.get(name)!.questions.push(q);
  }

  const sections = [...sectionMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([sectionName, info]) => ({
      sectionName,
      marksPerQuestion: info.marksPerQuestion,
      questions: info.questions,
    }));

  const answerKey: GeneratedPaper['answerKey'] = [];
  let qNum = 1;
  for (const sec of sections) {
    for (const q of sec.questions) {
      const correctAns =
        q.type === 'mcq' || q.type === 'assertion_reason'
          ? q.options
            ? `Option ${String.fromCharCode(65 + (q.correctIndex ?? 0))}: ${
                config.languageMode === 'hi'
                  ? q.options.hi[q.correctIndex ?? 0]
                  : q.options.en[q.correctIndex ?? 0]
              }`
            : q.answer.en
          : config.languageMode === 'hi'
          ? q.answer.hi
          : config.languageMode === 'bilingual'
          ? `${q.answer.en} | ${q.answer.hi}`
          : q.answer.en;

      answerKey.push({
        qNumber: qNum++,
        id: q.id,
        correctAnswer: correctAns,
        markingScheme: `${q.marks} Mark(s) — Award full marks for key NCERT concept & steps: ${q.explanation.en}`,
      });
    }
  }

  const computedTotalMarks = selected.reduce((sum, q) => sum + (q.marks || 1), 0);

  return {
    title: 'SCIENCE CENTRE LEARNING HUB',
    subtitle: `GUIDED BY VISHWENDRA SIR · Class 8 CBSE/NCERT · ${subjectTitle} — ${config.paperType}`,
    paperType: config.paperType,
    totalMarks: config.totalMarks || computedTotalMarks,
    durationMinutes: config.durationMinutes,
    languageMode: config.languageMode,
    instructions: [
      'All questions are compulsory unless internal choice is indicated.',
      'Read each question carefully before writing the answer.',
      `Total Paper Marks: ${config.totalMarks || computedTotalMarks} | Selected Question Sum: ${computedTotalMarks} | Time Allowed: ${config.durationMinutes} Minutes.`,
      'Show neat step-by-step working for Mathematics & numerical Science questions.',
    ],
    sections,
    answerKey,
  };
}

export function formatQuizDuration(sec: number, lang: Language): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return lang === 'hi' ? `${m} मि ${s} से` : `${m}m ${s}s`;
}
