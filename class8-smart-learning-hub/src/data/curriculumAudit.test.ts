import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CHAPTERS, buildEffectiveChapters } from './curriculumIndex';
import { SUBJECTS } from './subjects';

test('Exactly 38 configured Class 8 NCERT/CBSE chapters with verified subject breakdown', () => {
  assert.equal(ALL_CHAPTERS.length, 38);

  const counts = new Map<string, number>();
  for (const ch of ALL_CHAPTERS) {
    counts.set(ch.subjectId, (counts.get(ch.subjectId) || 0) + 1);
  }

  assert.equal(counts.get('mathematics'), 13);
  assert.equal(counts.get('science'), 13);
  assert.equal(counts.get('social_science'), 4);
  assert.equal(counts.get('english'), 2);
  assert.equal(counts.get('hindi'), 2);
  assert.equal(counts.get('sanskrit'), 1);
  assert.equal(counts.get('computer_science'), 1);
  assert.equal(counts.get('gk'), 1);
  assert.equal(counts.get('mental_ability'), 1);
  assert.equal(SUBJECTS.length, 9);
});

test('Zero duplicate chapter IDs, zero duplicate chapter titles, and zero duplicate question IDs', () => {
  const chapterIds = new Set<string>();
  const chapterTitles = new Set<string>();
  const questionIds = new Set<string>();

  for (const ch of ALL_CHAPTERS) {
    assert.equal(chapterIds.has(ch.id), false, `Duplicate chapter id: ${ch.id}`);
    chapterIds.add(ch.id);

    const titleKey = ch.title.en.trim().toLowerCase();
    assert.equal(chapterTitles.has(titleKey), false, `Duplicate chapter title: ${ch.title.en}`);
    chapterTitles.add(titleKey);

    const chapterQuestionStems = new Set<string>();
    for (const q of ch.questions) {
      assert.equal(questionIds.has(q.id), false, `Duplicate question id: ${q.id}`);
      questionIds.add(q.id);

      const qStem = q.question.en.trim().toLowerCase();
      assert.equal(
        chapterQuestionStems.has(qStem),
        false,
        `Duplicate question stem in ${ch.id}: ${q.question.en}`
      );
      chapterQuestionStems.add(qStem);
    }
  }
});


function normalizeQuestionStem(value: string): string {
  return value
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[“”‘’"'\`]/g, '')
    .replace(/[^\\p{L}\\p{N}]+/gu, ' ')
    .trim();
}

test('No repeated question stems across all chapters in English or Hindi', () => {
  const seenEnglish = new Map<string, string>();
  const seenHindi = new Map<string, string>();

  for (const chapter of ALL_CHAPTERS) {
    for (const question of chapter.questions) {
      const englishStem = normalizeQuestionStem(question.question.en);
      const hindiStem = normalizeQuestionStem(question.question.hi);

      assert.ok(englishStem.length > 0, `Empty English question in ${chapter.id} (${question.id})`);
      assert.ok(hindiStem.length > 0, `Empty Hindi question in ${chapter.id} (${question.id})`);

      const previousEnglishChapter = seenEnglish.get(englishStem);
      assert.equal(
        previousEnglishChapter,
        undefined,
        `Repeated English question in ${chapter.id}; first seen in ${previousEnglishChapter}: ${question.question.en}`
      );
      seenEnglish.set(englishStem, chapter.id);

      const previousHindiChapter = seenHindi.get(hindiStem);
      assert.equal(
        previousHindiChapter,
        undefined,
        `Repeated Hindi question in ${chapter.id}; first seen in ${previousHindiChapter}: ${question.question.hi}`
      );
      seenHindi.set(hindiStem, chapter.id);
    }
  }
});

test('All 38 chapters have all 17 content sections & >= 30 valid distinct bilingual MCQs + answer keys', () => {
  for (const ch of ALL_CHAPTERS) {
    assert.ok(ch.introduction.en.trim().length > 10, `${ch.id} missing introduction.en`);
    assert.ok(ch.introduction.hi.trim().length > 5, `${ch.id} missing introduction.hi`);
    assert.ok(ch.objectives.en.length >= 1, `${ch.id} missing objectives`);
    assert.ok(ch.detailedNotes.en.length >= 1, `${ch.id} missing detailedNotes`);
    assert.ok(ch.definitions.length >= 1, `${ch.id} missing definitions`);
    assert.ok(ch.concepts.length >= 1, `${ch.id} missing concepts`);
    assert.ok(ch.formulas.length >= 1, `${ch.id} missing formulas`);
    assert.ok(ch.solvedExamples.length >= 1, `${ch.id} missing solvedExamples`);
    assert.ok(ch.realLifeApplications && ch.realLifeApplications.en.length >= 1, `${ch.id} missing realLifeApplications`);
    assert.ok(ch.diagramType.trim().length > 0, `${ch.id} missing diagramType`);
    assert.ok(ch.illustrationCaption?.en.trim().length, `${ch.id} missing illustrationCaption`);
    assert.ok(ch.importantFacts.en.length >= 1, `${ch.id} missing importantFacts`);
    assert.ok(ch.revisionSummary.en.length >= 1, `${ch.id} missing revisionSummary`);
    assert.ok(ch.importantQnA && ch.importantQnA.length >= 1, `${ch.id} missing importantQnA`);
    assert.ok(ch.ncert2026Ref && ch.ncert2026Ref.trim().length > 0, `${ch.id} missing ncert2026Ref`);

    const mcqs = ch.questions.filter((q) => q.type === 'mcq' && q.options && q.correctIndex !== undefined);
    assert.ok(mcqs.length >= 30, `${ch.id} only has ${mcqs.length} MCQs (expected >= 30)`);

    for (const q of mcqs) {
      assert.equal(q.options!.en.length, 4, `${q.id} does not have 4 EN options`);
      assert.equal(q.options!.hi.length, 4, `${q.id} does not have 4 HI options`);
      assert.ok(
        q.correctIndex !== undefined && q.correctIndex >= 0 && q.correctIndex < 4,
        `${q.id} has invalid correctIndex: ${q.correctIndex}`
      );
      const uniqueEn = new Set(q.options!.en.map((o) => o.trim().toLowerCase()));
      const uniqueHi = new Set(q.options!.hi.map((o) => o.trim().toLowerCase()));
      assert.equal(uniqueEn.size, 4, `${q.id} has duplicate EN options: ${JSON.stringify(q.options!.en)}`);
      assert.equal(uniqueHi.size, 4, `${q.id} has duplicate HI options: ${JSON.stringify(q.options!.hi)}`);
      assert.ok(q.answer.en.trim().length > 0, `${q.id} missing answer key`);
      assert.ok(q.explanation.en.trim().length > 0, `${q.id} missing explanation`);
    }

    const hasSubjective = ch.questions.some(
      (q) => q.type === 'short' || q.type === 'long' || q.type === 'hots' || q.type === 'competency'
    );
    assert.ok(hasSubjective, `${ch.id} missing subjective (short/long/hots) questions`);
  }
});

test('buildEffectiveChapters supports admin overrides, unpublishing, and additions cleanly', () => {
  const unpublishedOverride = { ...ALL_CHAPTERS[0], published: false };
  const addedChapter = {
    ...ALL_CHAPTERS[0],
    id: 'custom-math-extra',
    chapterNumber: 14,
    title: { en: 'Vedic Math Mental Shortcuts', hi: 'वैदिक गणित' },
    published: true,
    isCustom: true,
  };

  const studentView = buildEffectiveChapters([unpublishedOverride, addedChapter], ['sci-ch13'], false);
  assert.equal(studentView.some((c) => c.id === ALL_CHAPTERS[0].id), false);
  assert.equal(studentView.some((c) => c.id === 'sci-ch13'), false);
  assert.equal(studentView.some((c) => c.id === 'custom-math-extra'), true);

  const adminView = buildEffectiveChapters([unpublishedOverride, addedChapter], ['sci-ch13'], true);
  assert.equal(adminView.some((c) => c.id === ALL_CHAPTERS[0].id), true);
});
