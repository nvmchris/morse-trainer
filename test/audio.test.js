import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spacingUnitMs, toneSchedule } from '../src/audio.js';

const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 0.01, `${actual} != ${expected}`);

// Silence before each tone after the first.
const gaps = ({ tones }) =>
  tones.slice(1).map((tone, i) => tone.start - tones[i].start - tones[i].length);

test('effective speed equal to character speed keeps the standard timing', () => {
  for (let wpm = 5; wpm <= 35; wpm += 1) {
    assert.equal(spacingUnitMs(wpm, wpm), 1200 / wpm);
    assert.equal(spacingUnitMs(wpm, null), 1200 / wpm);
  }
  const schedule = toneSchedule('.- . / -', 12);
  assert.deepEqual(
    schedule.tones.map((tone) => tone.length),
    [100, 300, 100, 300],
  );
  assert.deepEqual(gaps(schedule), [100, 300, 700]);
  assert.equal(schedule.lengthMs, 2000);
});

test('effective speed never exceeds character speed', () => {
  assert.equal(spacingUnitMs(10, 20), 120);
});

test('ARRL Farnsworth gaps at 18/5 WPM', () => {
  near(3 * spacingUnitMs(18, 5), 1568.42);
  near(7 * spacingUnitMs(18, 5), 3659.65);
});

test('only gaps between characters and words stretch', () => {
  const schedule = toneSchedule('.- . / -', 18, 5);
  const unit = 1200 / 18;
  const [inside, between, words] = gaps(schedule);
  near(schedule.tones[0].length, unit);
  near(schedule.tones[1].length, 3 * unit);
  near(inside, unit);
  near(between, 1568.42);
  near(words, 3659.65);
});

test('PARIS words take as long as the effective speed says', () => {
  const paris = '.--. .- .-. .. ...';
  const { tones } = toneSchedule(`${paris} / ${paris}`, 18, 5);
  near(tones[tones.length / 2].start - tones[0].start, 60000 / 5);
});
