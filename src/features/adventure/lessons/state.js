// The session on the screen, and the parts of the page it uses.

import { chArcade } from '../save.js';

// ---- Challenge screen ----
export const chEl = {
  screen: document.getElementById('challenge-screen'),
  back: document.getElementById('ch-back'),
  lives: document.getElementById('ch-lives'),
  streak: document.getElementById('ch-streak'),
  coins: document.getElementById('ch-coins'),
  timer: document.getElementById('ch-timer'),
  items: document.getElementById('ch-items'),
  tip: document.getElementById('ch-tip'),
  fill: document.getElementById('ch-bar-fill'),
  bar: document.getElementById('ch-bar'),
  count: document.getElementById('ch-count'),
  question: document.getElementById('ch-question'),
  dir: document.getElementById('ch-dir'),
  hear: document.getElementById('ch-hear'),
  prompt: document.getElementById('ch-prompt'),
  marks: document.getElementById('ch-marks'),
  markTip: document.getElementById('ch-mark-tip'),
  badge: document.getElementById('ch-badge'),
  instruction: document.getElementById('ch-instruction'),
  built: document.getElementById('ch-built'),
  tiles: document.getElementById('ch-tiles'),
  check: document.getElementById('ch-check'),
  feedback: document.getElementById('ch-feedback'),
  scene: document.getElementById('ch-scene'), ground: document.getElementById('ch-ground'), act: document.getElementById('ch-act'),
  play: document.getElementById('ch-play'),
  end: document.getElementById('ch-end'),
};
export const chState = { session: null, meta: null, token: 0, timer: null, tick: null, deadline: 0, startedAt: 0, locked: true, ended: null, press: null, coming: null, hearing: false }; // hearing: something is being said, and no clock runs. ended: how the session ended, once it is written down. press: what the button does instead of checking
export const chBoss = () => !!(chState.meta && chState.meta.mode === 'boss');
// One clock for all of it: the bosses, and a Time Attack on the plain screen.
export const chTimed = () => !!(chState.meta && (chState.meta.mode === 'boss' || (chState.meta.mode === 'time' && !chArcade())));
// A Time Attack as an arcade lesson: time for each question (hurry.js), and hearts.
export const chHurried = () => !!(chState.meta && chState.meta.mode === 'time' && chArcade());
// Bosses keep the plain screen.
export const chIsArcade = () => chArcade() && !!chState.meta && !chTimed();
export const chClock = (ms) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
