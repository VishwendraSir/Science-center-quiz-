import test from 'node:test';
import assert from 'node:assert/strict';
import { computeChapterAnalytics, evaluateQuizAnswers, generateQuestionPaper } from './quizEngine';
import { ALL_BUILTIN_QUESTIONS } from '../data/curriculumIndex';

test('evaluateQuizAnswers handles positive, negative marking, and unanswered', () => {
  const sample = ALL_BUILTIN_QUESTIONS.slice(0, 3);
  const answers: Record<string, number | undefined> = {
    [sample[0].id]: sample[0].correctIndex,
    [sample[1].id]: ((sample[1].correctIndex ?? 0) + 1) % 4,
  };
  const result = evaluateQuizAnswers(sample, answers, 0.25);
  assert.equal(result.correctCount, 1);
  assert.equal(result.wrongCount, 1);
  assert.equal(result.unansweredCount, 1);
  assert.equal(result.score, Math.max(0, (sample[0].marks || 1) - 0.25));
});

test('computeChapterAnalytics separates weak and strong chapters', () => {
  const analytics = computeChapterAnalytics([
    {
      id: 'a1',
      title: 'Test 1',
      mode: 'Chapter',
      subjectId: 'mathematics',
      score: 4,
      maxScore: 5,
      percentage: 80,
      correctCount: 4,
      wrongCount: 1,
      unansweredCount: 0,
      durationSec: 120,
      timestamp: Date.now(),
      chapterBreakdown: {
        'math-ch1': { correct: 4, total: 4 },
        'math-ch2': { correct: 0, total: 2 },
      },
    },
  ]);
  assert.deepEqual(analytics.strongChapters, ['math-ch1']);
  assert.deepEqual(analytics.weakChapters, ['math-ch2']);
  assert.equal(analytics.averagePercentage, 80);
});

test('generateQuestionPaper produces valid sections and answer key', () => {
  const paper = generateQuestionPaper(
    ALL_BUILTIN_QUESTIONS,
    {
      paperType: 'Class Test',
      subjectId: 'mathematics',
      chapterIds: [],
      difficulty: 'Mixed',
      questionCount: 5,
      totalMarks: 10,
      durationMinutes: 30,
      questionTypes: ['mcq', 'short', 'competency'],
      languageMode: 'bilingual',
    },
    'Mathematics'
  );
  assert.equal(paper.title, 'SCIENCE CENTRE LEARNING HUB');
  assert.ok(paper.sections.length >= 1);
  assert.ok(paper.answerKey.length >= 1);
});
