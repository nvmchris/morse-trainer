# morse-trainer

A browser-based Morse code trainer. Learn the alphabet, numbers and signs
step by step, then practise them, or whole words, by keying Morse with the
space bar or by typing `.` and `-`. A built-in cheatsheet shows every code
and plays it on click.

**Try it:** https://nvmchris.github.io/morse-trainer/

## Features

- **Learn**: timing rules plus 11 lessons that introduce a few characters at
  a time (letters, numbers, signs, prosigns). Each lesson has listenable cards
  and a "practise this lesson" button; a lesson is ticked off after 10 right
  answers in a row.
- **Practice** with letters, numbers, signs, prosigns and whole words, in two
  directions:
  - _Send_: see text, answer in Morse, either by typing `.` and `-` (space
    between letters) or by keying with the **space bar** (tap = dot, hold =
    dash, pause = next letter). A slider sets how long a pause ends a
    letter, and a bar fills up while you pause. Works with touch on the on-screen key too.
  - _Read_: see or only hear Morse, type the text.
- **Koch order** (optional, _Read_ only, off by default): start with K and M;
  the next character joins once every active one is at least 90% known, and
  stays. It replaces the category chips. When first switched on, existing
  scores count: you start with the longest run of the order in which at least
  80% of the characters are known.
- **Mastery scores**: every item has a 0–100% "known" score. A right answer
  moves it 15% of the way to 100%, a wrong or hinted one 35% of the way to 0%,
  so one mistake on a known item takes about 9 right answers in a row to
  recover. Items under 90% come up 3–10× as often as known ones (the weaker,
  the more often). Scores show after each answer and in the cheatsheet.
- **Cheatsheet**: every code, searchable, click to hear. Also available as a
  side panel while practising.
- Adjustable speed (5–35 WPM) and sound on/off, saved in the browser.
- **Farnsworth spacing**: set the effective speed below the character speed to
  hear characters at full speed with longer gaps between them and between
  words (ARRL formula). It only affects playback, not keying.

No build step and no runtime dependencies: plain HTML, CSS and ES modules.

## Install

Requires Node.js 20 or newer.

```bash
npm install
```

## Run

```bash
npm start
```

Then open http://localhost:8000. Set `PORT` to use another port, e.g.
`PORT=8123 npm start`. It listens on `HOST` (default `127.0.0.1`).

## Test

```bash
npm test
npm run lint
```

Owner: nvmchris
