import { DEFAULT_LETTER_GAP_MS } from './keyer.js';

// Saved settings and lesson progress. Storage can be unavailable (private
// windows, blocked site data), so the app must work without it.

const STORAGE_KEY = 'morse-trainer';

export const DEFAULTS = Object.freeze({
  wpm: 12,
  // Farnsworth overall speed; null follows the character speed.
  effectiveWpm: null,
  sound: true,
  letterGapMs: DEFAULT_LETTER_GAP_MS,
  completedLessons: [],
  // Mastery score (0–1) per item, keyed by itemKey().
  scores: {},
  // Koch order in Read practice, and how many characters it has unlocked
  // (null until first used; checked by unlockedCount()).
  koch: false,
  kochCount: null,
});

export const MIN_WPM = 5;

// Only a speed below the character speed stretches gaps; anything else
// (including bad stored values) means "same as the character speed".
export function normalizeEffectiveWpm(effectiveWpm, wpm) {
  const valid = Number.isInteger(effectiveWpm) && effectiveWpm >= MIN_WPM && effectiveWpm < wpm;
  return valid ? effectiveWpm : null;
}

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    // Ignore anything that isn't a plain object (null, array, number, string).
    if (saved === null || typeof saved !== 'object' || Array.isArray(saved)) {
      return { ...DEFAULTS };
    }
    const state = { ...DEFAULTS, ...saved };
    state.effectiveWpm = normalizeEffectiveWpm(state.effectiveWpm, state.wpm);
    return state;
  } catch (error) {
    console.warn('Could not load saved state', error);
    return { ...DEFAULTS };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Could not save state', error);
  }
}
