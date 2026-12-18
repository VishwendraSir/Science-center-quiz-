import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPLETION_QUIZ_THRESHOLD,
  computeDashboardMetrics,
  createDefaultChapterProgress,
  deduplicateQuizAttempts,
  deriveRevisionStatus,
  evaluateChapterCompletion,
  mergeChapterProgressMap,
} from './progressEngine';
import { ALL_CHAPTERS } from '../data/curriculumIndex';
import { SUBJECTS } from '../data/subjects';
import type { QuizAttempt } from '../types/learning';

function makeAttempt(id: string, chapterId: string, pct: number, ts: number): QuizAttempt {
  return {
    id,
    title: `Test ${chapterId}`,
    mode: 'chapter',
    subjectId: 'mathematics',
    chapterId,
    score: Math.round((pct / 100) * 10),
    maxScore: 10,
    percentage: pct,
    correctCount: Math.round((pct / 100) * 10),
    wrongCount: 10 - Math.round((pct / 100) * 10),
    unansweredCount: 0,
    durationSec: 120,
    timestamp: ts,
    chapterBreakdown: { [chapterId]: { correct: Math.round((pct / 100) * 10), total: 10 } },
  };
}

test('Chapter completion criteria requires notesRead + conceptsReviewed + quiz >= 60%', () => {
  const base = createDefaultChapterProgress('math-ch1');

  const res0 = evaluateChapterCompletion(base, []);
  assert.equal(res0.completed, false);
  assert.equal(res0.started, false);
  assert.equal(res0.missingSteps.length, 3);

  const onlyNotes = { ...base, started: true, notesRead: true };
  const res1 = evaluateChapterCompletion(onlyNotes, [makeAttempt('q1', 'math-ch1', 50, 100)]);
  assert.equal(res1.completed, false);
  assert.equal(res1.quizPassed, false);

  const ready = { ...onlyNotes, conceptsReviewed: true, formulasReviewed: true };
  const resPass = evaluateChapterCompletion(ready, [
    makeAttempt('q2', 'math-ch1', COMPLETION_QUIZ_THRESHOLD, 200),
  ]);
  assert.equal(resPass.eligibleForCompletion, true);
  assert.equal(resPass.completed, true);
  assert.equal(resPass.topicCompletionPercent, 100);
});

test('Legacy completed chapter IDs are preserved non-destructively', () => {
  const resLegacy = evaluateChapterCompletion(undefined, [], true);
  assert.equal(resLegacy.completed, true);
  assert.equal(resLegacy.topicCompletionPercent, 100);
});

test('Quiz attempt deduplication prevents duplicate records while keeping latest timestamp', () => {
  const dupes = [
    makeAttempt('a1', 'math-ch1', 60, 100),
    makeAttempt('a1', 'math-ch1', 80, 200),
    makeAttempt('a2', 'sci-ch1', 90, 150),
  ];
  const deduped = deduplicateQuizAttempts(dupes);
  assert.equal(deduped.length, 2);
  assert.equal(deduped[0].id, 'a1');
  assert.equal(deduped[0].percentage, 80);
});

test('Non-destructive mergeChapterProgressMap preserves highest scores, times, and completion flags', () => {
  const local = {
    'math-ch1': {
      ...createDefaultChapterProgress('math-ch1'),
      started: true,
      notesRead: true,
      bestQuizScore: 70,
      timeSpentSec: 180,
    },
  };
  const remote = {
    'math-ch1': {
      ...createDefaultChapterProgress('math-ch1'),
      started: true,
      conceptsReviewed: true,
      bestQuizScore: 55,
      timeSpentSec: 90,
    },
  };
  const merged = mergeChapterProgressMap(local, remote);
  assert.equal(merged['math-ch1'].notesRead, true);
  assert.equal(merged['math-ch1'].conceptsReviewed, true);
  assert.equal(merged['math-ch1'].bestQuizScore, 70);
  assert.equal(merged['math-ch1'].timeSpentSec, 180);
});

test('Dashboard metrics calculate real X/38 completion, averages, and recommendations', () => {
  const prog = {
    'math-ch1': {
      ...createDefaultChapterProgress('math-ch1'),
      started: true,
      notesRead: true,
      conceptsReviewed: true,
      examplesReviewed: true,
      completed: true,
      bestQuizScore: 90,
    },
    'sci-ch1': {
      ...createDefaultChapterProgress('sci-ch1'),
      started: true,
      notesRead: true,
    },
  };
  const attempts = [makeAttempt('q-m1', 'math-ch1', 90, 500)];
  const summary = computeDashboardMetrics(ALL_CHAPTERS, SUBJECTS, ['math-ch1'], prog, attempts);

  assert.equal(summary.totalChapters, 38);
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.startedCount, 2);
  assert.equal(summary.averageTestScore, 90);
  assert.equal(summary.recommendedChapters[0].id, 'sci-ch1'); // started incomplete chapter comes first
  assert.equal(deriveRevisionStatus(true, 90, 1, true), 'mastered');
});
