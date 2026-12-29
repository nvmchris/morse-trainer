// Koch order: Read practice starts with two characters and adds the next one
// once every active character is known.
import { itemForChar } from './items.js';
import { isKnown } from './mastery.js';

export const KOCH_ORDER = 'KMRSUAPTLOWI.NJEF0Y,VG5/Q9ZH38B?4271C6DX';
export const KOCH_START = 2;
// Scores earned before Koch order was first switched on: the learner starts
// with the longest run of the order in which at least this share is known, so
// one weak early character does not send them back to the beginning.
export const KOCH_SEED_SHARE = 0.8;

const ITEMS = [...KOCH_ORDER].map(itemForChar);

export const kochItems = (count) => ITEMS.slice(0, count);

const isValidCount = (count) =>
  Number.isInteger(count) && count >= KOCH_START && count <= ITEMS.length;

function seedCount(known) {
  let right = 0;
  return known.reduce((best, isRight, i) => {
    if (isRight) right += 1;
    return right / (i + 1) >= KOCH_SEED_SHARE ? Math.max(best, i + 1) : best;
  }, KOCH_START);
}

// How many characters are unlocked, given the saved count (invalid or missing
// before the first use) and the mastery scores. It never goes below a saved
// count, so a character never leaves once unlocked.
export function unlockedCount(saved, scoreOf) {
  const known = ITEMS.map((item) => isKnown(scoreOf(item)));
  let count = isValidCount(saved) ? saved : seedCount(known);
  while (count < ITEMS.length && known.slice(0, count).every(Boolean)) count += 1;
  return count;
}
