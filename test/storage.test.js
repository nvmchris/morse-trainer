import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS, loadState } from '../src/storage.js';

function withStored(raw, fn) {
  globalThis.localStorage = { getItem: () => raw };
  try {
    return fn();
  } finally {
    delete globalThis.localStorage;
  }
}

test('loadState merges a stored object over the defaults', () => {
  assert.deepEqual(withStored('{"wpm":20}', loadState), { ...DEFAULTS, wpm: 20 });
});

test('loadState ignores stored JSON that is not a plain object', () => {
  for (const raw of ['null', '[1,2]', '5', '"x"', 'true', '{bad']) {
    assert.deepEqual(withStored(raw, loadState), { ...DEFAULTS }, raw);
  }
});

test('loadState keeps a valid effective speed', () => {
  assert.equal(withStored('{"wpm":18,"effectiveWpm":5}', loadState).effectiveWpm, 5);
});

test('effective speed defaults to following the character speed', () => {
  assert.equal(withStored('{"wpm":20}', loadState).effectiveWpm, null);
  for (const value of ['"8"', '0', '4', '7.5', '12', '30', '-3', '{}', 'true']) {
    const raw = `{"wpm":12,"effectiveWpm":${value}}`;
    assert.equal(withStored(raw, loadState).effectiveWpm, null, value);
  }
});
