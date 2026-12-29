// Wires the views, settings and audio together and handles tab navigation.
import { Tone } from './audio.js';
import { unitMsForWpm } from './keyer.js';
import { loadState, saveState, normalizeEffectiveWpm } from './storage.js';
import { createCheatsheet } from './ui/cheatsheet.js';
import { createLearn } from './ui/learn.js';
import { createPractice } from './ui/practiceView.js';
import { itemKey, updateScore } from './mastery.js';

const VIEWS = ['learn', 'practice', 'cheatsheet'];
const DEFAULT_VIEW = 'practice';

const state = loadState();
const tone = new Tone();
let activeView = null;

const getUnitMs = () => unitMsForWpm(state.wpm);
const isSoundOn = () => state.sound;

// All listening playback goes through here so it uses both speed settings.
function playCode(code) {
  if (isSoundOn()) tone.play(code, state.wpm, state.effectiveWpm);
}

const play = (item) => playCode(item.code);

// Plays items one after another with a word gap between them.
function playSequence(items) {
  playCode(items.map((item) => item.code).join(' / '));
}

const getScore = (item) => state.scores[itemKey(item)];

function recordResult(item, correct) {
  const key = itemKey(item);
  state.scores = { ...state.scores, [key]: updateScore(state.scores[key], correct) };
  saveState(state);
  for (const sheet of cheatsheets) sheet.refresh();
}

const cheatsheets = [
  createCheatsheet({ onPlay: play, getScore, compact: true }),
  createCheatsheet({ onPlay: play, getScore }),
];

function markLessonComplete(index) {
  if (state.completedLessons.includes(index)) return;
  state.completedLessons = [...state.completedLessons, index];
  saveState(state);
  learn.refresh();
}

const practice = createPractice({
  tone,
  getUnitMs,
  playCode,
  getLetterGapMs: () => state.letterGapMs,
  setLetterGapMs: (ms) => {
    state.letterGapMs = ms;
    saveState(state);
  },
  isSoundOn,
  isKochOn: () => state.koch === true,
  setKochOn: (on) => {
    state.koch = on;
    saveState(state);
  },
  getKochCount: () => state.kochCount,
  setKochCount: (count) => {
    state.kochCount = count;
    saveState(state);
  },
  getScore,
  recordResult,
  isActive: () => activeView === 'practice',
  onLessonComplete: markLessonComplete,
  cheatsheet: cheatsheets[0].root,
});

const learn = createLearn({
  getCompleted: () => state.completedLessons,
  onPlay: play,
  onPlaySequence: playSequence,
  onPractice: (index, includeEarlier) => {
    practice.startLesson(index, includeEarlier);
    location.hash = 'practice';
  },
});

document.getElementById('view-learn').append(learn.root);
document.getElementById('view-practice').append(practice.root);
document.getElementById('view-cheatsheet').append(cheatsheets[1].root);

function showView(name) {
  const view = VIEWS.includes(name) ? name : DEFAULT_VIEW;
  activeView = view;
  for (const v of VIEWS) {
    document.getElementById(`view-${v}`).hidden = v !== view;
    document
      .querySelector(`[data-view="${v}"]`)
      .setAttribute('aria-current', v === view ? 'page' : 'false');
  }
  tone.stop();
  if (view === 'practice') practice.onShow();
}

window.addEventListener('hashchange', () => showView(location.hash.slice(1)));
showView(location.hash.slice(1));

// ---- settings -----------------------------------------------------------
const wpmInput = document.getElementById('wpm');
const wpmValue = document.getElementById('wpm-value');
const effectiveInput = document.getElementById('effective-wpm');
const effectiveValue = document.getElementById('effective-wpm-value');
const soundInput = document.getElementById('sound');

// The effective slider ends at the character speed, so it can't exceed it.
function showEffectiveWpm() {
  const effective = state.effectiveWpm ?? state.wpm;
  effectiveInput.max = state.wpm;
  effectiveInput.value = effective;
  effectiveValue.textContent = effective;
}

wpmInput.value = state.wpm;
wpmValue.textContent = state.wpm;
showEffectiveWpm();
soundInput.checked = state.sound;

wpmInput.addEventListener('input', () => {
  state.wpm = Number(wpmInput.value);
  wpmValue.textContent = state.wpm;
  state.effectiveWpm = normalizeEffectiveWpm(state.effectiveWpm, state.wpm);
  showEffectiveWpm();
  saveState(state);
});
effectiveInput.addEventListener('input', () => {
  state.effectiveWpm = normalizeEffectiveWpm(Number(effectiveInput.value), state.wpm);
  showEffectiveWpm();
  saveState(state);
});
soundInput.addEventListener('change', () => {
  state.sound = soundInput.checked;
  if (!state.sound) tone.stop();
  saveState(state);
});
