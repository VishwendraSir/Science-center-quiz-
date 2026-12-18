import test from 'node:test';
import assert from 'node:assert/strict';
import { generateLocalTutorResponse } from './tutorEngine';
import { ALL_CHAPTERS } from '../data/curriculumIndex';

test('tutorEngine solves linear equations step by step', () => {
  const res = generateLocalTutorResponse('3x + 5 = 2x + 12', 'Intermediate', 'en', ALL_CHAPTERS);
  assert.equal(res.source, 'local');
  assert.ok(res.steps && res.steps.some((s) => s.includes('x = 7')));
});

test('tutorEngine retrieves relevant NCERT chapter in Hindi', () => {
  const res = generateLocalTutorResponse('Pressure Force', 'Basic', 'hi', ALL_CHAPTERS);
  assert.ok(res.title.includes('बल तथा दाब'));
  assert.ok(res.dailyLifeExample.length > 0);
  assert.ok(res.hint.length > 0);
});
