// Time Attack in the arcade lessons: a bar on the sign for every question. Whoever is too slow gets shot at, and that costs a heart;
// the question comes back later. The bar stands still while something is going on or a window is open.

import { chEl, chState } from './state.js';

const FOR_ALL = 3.5, FOR_WORD = 1.5; // seconds, the same as in the boss fights
const EVERY = 100, LATE = 0.25; // ms between two looks; from this part on the bar is red
const chBar = document.getElementById('ch-hurry');
const chHurry = { all: 0, left: 0, saved: 0, tick: null, at: 0 };

export const chHurryFor = (words) => FOR_ALL + FOR_WORD * words;
export const chHurrySaved = () => Math.round(chHurry.saved); // what was left of all right answers, in seconds
function chShowHurry() {
  const part = chHurry.all ? chHurry.left / chHurry.all : 1;
  chBar.style.setProperty('--left', part.toFixed(3));
  chBar.classList.toggle('is-late', part < LATE);
}
// late(): the time of a question is up
export function chHurryStart(late) {
  Object.assign(chHurry, { all: 0, left: 0, saved: 0, at: performance.now() });
  chBar.hidden = false;
  chHurry.tick = setInterval(() => {
    const now = performance.now(), gone = Math.min(now - chHurry.at, EVERY * 3) / 1000, s = chState.session; // a page that was away has not gone on
    chHurry.at = now;
    if (!s || s.status !== 'playing' || chState.locked || chState.hearing || !chEl.tip.hidden || document.hidden || !chHurry.left) return;
    chHurry.left = Math.max(0, chHurry.left - gone);
    chShowHurry();
    if (!chHurry.left) late();
  }, EVERY);
}
export function chHurryStop() {
  clearInterval(chHurry.tick);
  chBar.hidden = true;
}
export function chHurryNext(q) {
  chHurry.all = chHurry.left = chHurryFor(q.accepted[0].length);
  chShowHurry();
}
export const chHurryKeep = () => (chHurry.saved += chHurry.left);
// The time extension: the bar is full again.
export function chHurryRefill() {
  if (chHurry.left >= chHurry.all) return false;
  chHurry.left = chHurry.all;
  chShowHurry();
  return true;
}
