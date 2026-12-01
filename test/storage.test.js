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
