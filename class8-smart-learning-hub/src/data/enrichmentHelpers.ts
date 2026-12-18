import type { BilingualText, ChapterContent, DifficultyLevel, QuestionItem, SubjectId } from '../types/learning';

export type McqTuple = [
  DifficultyLevel,
  string, // question en
  string, // question hi
  [string, string, string, string], // options en
  [string, string, string, string], // options hi
  0 | 1 | 2 | 3, // correctIndex
  string, // explanation en
  string  // explanation hi
];

export interface ChapterEnrichmentPack {
  chapterId: string;
  subjectId: SubjectId;
  ncert2026Ref: string;
  illustrationCaption: BilingualText;
  realLifeApplications: { en: string[]; hi: string[] };
  importantQnA: Array<{ question: BilingualText; answer: BilingualText }>;
  mcqs: McqTuple[];
  extraQuestions: QuestionItem[]; // Short, Long, HOTS, Competency
}

export function buildMcqItems(
  subjectId: SubjectId,
  chapterId: string,
  tuples: McqTuple[],
  prefix: string = 'up-mcq'
): QuestionItem[] {
  return tuples.map((t, idx) => {
    const [difficulty, qEn, qHi, optsEn, optsHi, correctIdx, expEn, expHi] = t;
    return {
      id: `${chapterId}-${prefix}-${idx + 1}`,
      subjectId,
      chapterId,
      type: 'mcq',
      difficulty,
      question: { en: qEn, hi: qHi },
      options: { en: [...optsEn], hi: [...optsHi] },
      correctIndex: correctIdx,
      answer: { en: optsEn[correctIdx], hi: optsHi[correctIdx] },
      explanation: { en: expEn, hi: expHi },
      marks: 1,
      published: true,
    };
  });
}

export function makeSubjectiveQuestion(
  subjectId: SubjectId,
  chapterId: string,
  idSuffix: string,
  type: 'short' | 'long' | 'hots' | 'competency',
  difficulty: DifficultyLevel,
  qEn: string,
  qHi: string,
  ansEn: string,
  ansHi: string,
  expEn: string,
  expHi: string,
  marks: number
): QuestionItem {
  return {
    id: `${chapterId}-${idSuffix}`,
    subjectId,
    chapterId,
    type,
    difficulty,
    question: { en: qEn, hi: qHi },
    answer: { en: ansEn, hi: ansHi },
    explanation: { en: expEn, hi: expHi },
    marks,
    published: true,
  };
}

export function ensureUnique4Options(correct: string, candidates: string[]): [string, string, string, string] {
  const seen = new Set<string>([correct]);
  const distractors: string[] = [];
  for (const c of candidates) {
    if (!seen.has(c) && distractors.length < 3) {
      seen.add(c);
      distractors.push(c);
    }
  }
  let bump = 1;
  while (distractors.length < 3) {
    const alt = `${correct} (${bump++})`;
    if (!seen.has(alt)) {
      seen.add(alt);
      distractors.push(alt);
    }
  }
  return [correct, distractors[0], distractors[1], distractors[2]];
}

export function rotateOptions(
  correct: string,
  d1: string,
  d2: string,
  d3: string,
  targetIdx: 0 | 1 | 2 | 3
): [string, string, string, string] {
  const base = ensureUnique4Options(correct, [d1, d2, d3]);
  const arr: [string, string, string, string] = [base[1], base[2], base[3], base[0]];
  // Place `base[0]` (correct) at targetIdx
  const res: [string, string, string, string] = ['', '', '', ''];
  const others = [base[1], base[2], base[3]];
  let oi = 0;
  for (let i = 0; i < 4; i++) {
    if (i === targetIdx) {
      res[i] = base[0];
    } else {
      res[i] = others[oi++];
    }
  }
  return res ?? arr;
}

export function mergeChapterWithPack(
  base: ChapterContent,
  pack: ChapterEnrichmentPack | undefined
): ChapterContent {
  if (!pack) {
    return {
      ...base,
      realLifeApplications: base.realLifeApplications ?? { en: [], hi: [] },
      importantQnA: base.importantQnA ?? [],
      published: base.published ?? true,
    };
  }
  const existingQTexts = new Set(base.questions.map((q) => q.question.en.trim().toLowerCase()));
  const newMcqs = buildMcqItems(base.subjectId, base.id, pack.mcqs).filter(
    (q) => !existingQTexts.has(q.question.en.trim().toLowerCase())
  );
  const newExtras = pack.extraQuestions.filter(
    (q) => !existingQTexts.has(q.question.en.trim().toLowerCase())
  );
  return {
    ...base,
    ncert2026Ref: pack.ncert2026Ref,
    illustrationCaption: pack.illustrationCaption,
    realLifeApplications: pack.realLifeApplications,
    importantQnA: pack.importantQnA,
    questions: [...base.questions, ...newMcqs, ...newExtras],
    published: base.published ?? true,
  };
}
