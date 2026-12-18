import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addFractions,
  analyzeFraction,
  checkStudentEquationAnswer,
  computeStats,
  gcd,
  lcm,
  primeFactorize,
  solveLinearEquation,
} from './mathEngine';

test('gcd and lcm work for standard Class 8 values', () => {
  assert.equal(gcd(24, 36), 12);
  assert.equal(lcm(12, 18), 36);
});

test('analyzeFraction simplifies and converts properly', () => {
  const res = analyzeFraction(6, 8);
  assert.equal(res.simplifiedNum, 3);
  assert.equal(res.simplifiedDen, 4);
  assert.equal(res.decimal, 0.75);
  assert.equal(res.percentage, 75);
});

test('addFractions computes simplified sum', () => {
  const sum = addFractions(1, 4, 1, 2);
  assert.equal(sum.simplifiedNum, 3);
  assert.equal(sum.simplifiedDen, 4);
});

test('solveLinearEquation solves ax + b = cx + d accurately', () => {
  const sol = solveLinearEquation(5, -3, 3, 7);
  assert.equal(sol.status, 'unique');
  assert.equal(sol.solutionX, 5);

  const inf = solveLinearEquation(2, 4, 2, 4);
  assert.equal(inf.status, 'infinite');

  const none = solveLinearEquation(2, 3, 2, 5);
  assert.equal(none.status, 'none');
});

test('checkStudentEquationAnswer validates student input', () => {
  const right = checkStudentEquationAnswer(4, -7, 2, 5, 6);
  assert.equal(right.isCorrect, true);
  const wrong = checkStudentEquationAnswer(4, -7, 2, 5, 4);
  assert.equal(wrong.isCorrect, false);
  assert.equal(wrong.expectedX, 6);
});

test('primeFactorize and computeStats return exact results', () => {
  assert.deepEqual(primeFactorize(72), [
    { prime: 2, power: 3 },
    { prime: 3, power: 2 },
  ]);
  const stats = computeStats([10, 20, 20, 30, 40]);
  assert.equal(stats.mean, 24);
  assert.equal(stats.median, 20);
  assert.deepEqual(stats.mode, [20]);
  assert.equal(stats.range, 30);
});
