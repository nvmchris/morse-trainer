import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KOCH_ORDER, kochItems, unlockedCount } from '../src/koch.js';
import { MASTERY_THRESHOLD } from '../src/mastery.js';

// scoreOf where the listed characters are known and all others are not.
const knowing =
  (chars, score = MASTERY_THRESHOLD) =>
  (item) =>
    chars.includes(item.text) ? score : undefined;

test('the order has 40 different characters the app knows', () => {
  assert.equal(new Set(KOCH_ORDER).size, 40);
  assert.equal(kochItems(40).length, 40);
  assert.deepEqual(
    kochItems(2).map((item) => item.text),
    ['K', 'M'],
  );
});

test('a new learner starts with K and M', () => {
  assert.equal(unlockedCount(null, knowing('')), 2);
  assert.equal(unlockedCount(null, knowing('K')), 2);
});

test('the next character joins when every active one is at 90%', () => {
  assert.equal(unlockedCount(2, knowing('KM', 0.89)), 2);
  assert.equal(unlockedCount(2, knowing('K')), 2);
  assert.equal(unlockedCount(2, knowing('KM')), 3);
  assert.equal(unlockedCount(2, knowing('KMR')), 4);
});

test('unlocked characters stay when scores drop', () => {
  assert.equal(unlockedCount(7, knowing('')), 7);
});

test('existing scores seed the first set despite a few weak characters', () => {
  assert.equal(unlockedCount(null, knowing(KOCH_ORDER)), 40);
  assert.equal(unlockedCount(null, knowing(KOCH_ORDER.replace('K', ''))), 40);
  // 4 of the first 5 are 80%, so the weak one is included but blocks the next.
  assert.equal(unlockedCount(null, knowing('MRSU')), 5);
  // Knowing a few late characters is not enough to skip ahead.
  assert.equal(unlockedCount(null, knowing('ET')), 2);
});

test('invalid saved counts are treated as not started', () => {
  for (const saved of [undefined, 0, 1, 41, 2.5, '7', NaN, {}]) {
    assert.equal(unlockedCount(saved, knowing('')), 2, String(saved));
  }
});
