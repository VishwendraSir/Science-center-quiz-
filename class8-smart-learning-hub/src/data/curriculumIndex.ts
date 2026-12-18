import type { ChapterContent, QuestionItem, SubjectId } from '../types/learning';
import { MATH_CHAPTERS } from './curriculumMath';
import { SCIENCE_CHAPTERS } from './curriculumScience';
import { SOCIAL_CHAPTERS } from './curriculumSocial';
import { EXTRA_CURRICULUM_CHAPTERS } from './curriculumLanguagesAndTech';
import { SUBJECTS } from './subjects';
import { mergeChapterWithPack, type ChapterEnrichmentPack } from './enrichmentHelpers';
import { MATH_BANK_PART1 } from './bankMath1';
import { MATH_BANK_PART2 } from './bankMath2';
import { SCIENCE_BANK_PART1 } from './bankScience1';
import { SCIENCE_BANK_PART2 } from './bankScience2';
import { SOCIAL_AND_EXTRA_BANK } from './bankSocialAndExtra';

const ENRICHMENT_PACK_MAP: Record<string, ChapterEnrichmentPack> = {
  ...Object.fromEntries(MATH_BANK_PART1.map((p) => [p.chapterId, p])),
  ...Object.fromEntries(MATH_BANK_PART2.map((p) => [p.chapterId, p])),
  ...Object.fromEntries(SCIENCE_BANK_PART1.map((p) => [p.chapterId, p])),
  ...SCIENCE_BANK_PART2,
  ...SOCIAL_AND_EXTRA_BANK,
};

const RAW_BASE_CHAPTERS: ChapterContent[] = [
  ...MATH_CHAPTERS,
  ...SCIENCE_CHAPTERS,
  ...SOCIAL_CHAPTERS,
  ...EXTRA_CURRICULUM_CHAPTERS,
];

export const ALL_CHAPTERS: ChapterContent[] = RAW_BASE_CHAPTERS.map((ch) =>
  mergeChapterWithPack(ch, ENRICHMENT_PACK_MAP[ch.id])
);

export const ALL_BUILTIN_QUESTIONS: QuestionItem[] = ALL_CHAPTERS.flatMap((ch) => ch.questions);

export function buildEffectiveChapters(
  customChapters: ChapterContent[] = [],
  deletedChapterIds: string[] = [],
  includeUnpublished: boolean = false
): ChapterContent[] {
  const deletedSet = new Set(deletedChapterIds);
  const byId = new Map<string, ChapterContent>();

  for (const ch of ALL_CHAPTERS) {
    if (!deletedSet.has(ch.id)) {
      byId.set(ch.id, ch);
    }
  }

  for (const custom of customChapters) {
    if (deletedSet.has(custom.id)) continue;
    const existing = byId.get(custom.id);
    if (existing) {
      byId.set(custom.id, {
        ...existing,
        ...custom,
        questions: custom.questions && custom.questions.length > 0 ? custom.questions : existing.questions,
      });
    } else {
      byId.set(custom.id, custom);
    }
  }

  const combined = [...byId.values()];
  return includeUnpublished ? combined : combined.filter((c) => c.published !== false);
}

export function getEffectiveQuestions(
  chapters: ChapterContent[],
  customQuestions: QuestionItem[] = [],
  includeUnpublished: boolean = false
): QuestionItem[] {
  const byId = new Map<string, QuestionItem>();
  for (const ch of chapters) {
    for (const q of ch.questions) {
      if (includeUnpublished || q.published !== false) {
        byId.set(q.id, q);
      }
    }
  }
  for (const cq of customQuestions) {
    if (includeUnpublished || cq.published !== false) {
      byId.set(cq.id, cq);
    }
  }
  return [...byId.values()];
}

export function getChaptersBySubject(
  subjectId: SubjectId,
  chapters: ChapterContent[] = ALL_CHAPTERS
): ChapterContent[] {
  return chapters.filter((c) => c.subjectId === subjectId);
}

export function getChapterById(
  chapterId: string,
  chapters: ChapterContent[] = ALL_CHAPTERS
): ChapterContent | undefined {
  return chapters.find((c) => c.id === chapterId);
}

export function getSubjectMeta(subjectId: SubjectId) {
  return SUBJECTS.find((s) => s.id === subjectId) || SUBJECTS[0];
}
