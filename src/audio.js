// Sidetone and playback through one always-running oscillator whose gain is
// switched on and off, which avoids clicks and start-up lag.
import { unitMsForWpm } from './keyer.js';

const TONE_HZ = 600;
const VOLUME = 0.25;
const RAMP_S = 0.005;
const START_DELAY_S = 0.05;
// Gap lengths in spacing units.
const CHAR_GAP_UNITS = 3;
const WORD_GAP_UNITS = 7;

// Farnsworth spacing (ARRL): characters are sent at `wpm`, and the gaps between
// characters and words stretch until the overall speed is `effectiveWpm`.
// The 50-unit word PARIS has 19 units of such gaps.
export function spacingUnitMs(wpm, effectiveWpm) {
  if (!effectiveWpm || effectiveWpm >= wpm) return unitMsForWpm(wpm);
  const delayS = (60 * wpm - 37.2 * effectiveWpm) / (wpm * effectiveWpm);
  return (delayS * 1000) / 19;
}

// When each dot and dash of a code ("." "-" " " "/") sounds, in milliseconds.
export function toneSchedule(code, wpm, effectiveWpm) {
  const unit = unitMsForWpm(wpm);
  const spacing = spacingUnitMs(wpm, effectiveWpm);
  const tones = [];
  let t = 0;
  let gapUnits = 0;
  for (const symbol of code) {
    if (symbol === '.' || symbol === '-') {
      // The 1-unit gap after the previous symbol is already counted in t.
      if (gapUnits) t += gapUnits * spacing - unit;
      gapUnits = 0;
      const length = symbol === '.' ? unit : 3 * unit;
      tones.push({ start: t, length });
      t += length + unit;
    } else if (symbol === '/') {
      gapUnits = WORD_GAP_UNITS;
    } else if (symbol === ' ') {
      gapUnits = Math.max(gapUnits, CHAR_GAP_UNITS);
    }
  }
  return { tones, lengthMs: t };
}

export class Tone {
  #ctx = null;
  #gain = null;

  #ensureStarted() {
    if (!this.#ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.#ctx = new AudioCtx();
      this.#gain = this.#ctx.createGain();
      this.#gain.gain.value = 0;
      this.#gain.connect(this.#ctx.destination);
      const osc = this.#ctx.createOscillator();
      osc.frequency.value = TONE_HZ;
      osc.connect(this.#gain);
      osc.start();
    }
    if (this.#ctx.state === 'suspended') this.#ctx.resume();
    return this.#ctx.currentTime;
  }

  #setLevel(level) {
    const now = this.#ensureStarted();
    const gain = this.#gain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(level, now + RAMP_S);
  }

  on() {
    this.#setLevel(VOLUME);
  }

  off() {
    this.#setLevel(0);
  }

  // Plays a code and returns its length in milliseconds.
  play(code, wpm, effectiveWpm) {
    const now = this.#ensureStarted();
    const gain = this.#gain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(0, now);
    const begin = now + START_DELAY_S;
    const { tones, lengthMs } = toneSchedule(code, wpm, effectiveWpm);
    for (const { start, length } of tones) {
      const t = begin + start / 1000;
      const end = t + length / 1000;
      gain.setValueAtTime(0, t);
      gain.linearRampToValueAtTime(VOLUME, t + RAMP_S);
      gain.setValueAtTime(VOLUME, end - RAMP_S);
      gain.linearRampToValueAtTime(0, end);
    }
    return START_DELAY_S * 1000 + lengthMs;
  }

  stop() {
    if (this.#ctx) this.off();
  }
}
