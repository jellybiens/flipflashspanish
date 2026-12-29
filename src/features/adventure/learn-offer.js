// Where Adventure points to Learn: before something new, on the way into a world, and after losing twice. It only ever
// offers; nothing here is needed to go on. What there is to learn is told by src/app/learn-and-adventure.js.

import { escapeHtml } from '../../shared/dom.js';
import { chs } from '../../shared/language/text.js';
import { chData, chDev } from './save.js';

let learn = { before: () => null, guide: () => null, open: () => {} };
// before(lesson), guide(world): { id, title, done } or null;  open(id, back)
export const chTieLearn = (tie) => (learn = tie);
export const chOpenLearn = (id, back) => learn.open(id, back);

const button = (a, cls, key) => `<button type="button" class="${cls}" data-learn="${escapeHtml(a.id)}">${escapeHtml(chs(key, a.title))}</button>`;

// Under what a lesson is about, as long as neither that lesson nor its explanation is done.
export function chLearnFirst(lesson, complete) {
  const a = complete ? null : learn.before(lesson);
  return a && !a.done ? `<p class="ch-learn">${button(a, 'link-button', 'learnFirst')}</p>` : '';
}

// The first time in a world: what the panel says, or ''. Never in Developer Mode, which has been everywhere.
export const chWelcomeId = (world) => `learn:${world}`;
export function chWelcome(world, untouched) {
  const a = learn.guide(world);
  if (!a || a.done || !untouched || chDev() || chData.tips[chWelcomeId(world)]) return '';
  return `<h3>${escapeHtml(chs('learnNew'))}</h3><p class="ch-panel-obj">${escapeHtml(chs('learnNewWhy'))}</p><div class="ch-exit">${button(a, 'primary-button', 'learnStart')}<button type="button" class="secondary-button" data-sheet-close>${escapeHtml(chs('exitStay'))}</button></div>`;
}

// After losing the same thing twice in a row: once in a world until the app is closed, so that it never nags.
const lost = new Map(), offered = new Set();
export function chAfterLosing(place, world, won) {
  lost.set(place, won ? 0 : (lost.get(place) || 0) + 1);
  const a = lost.get(place) > 1 && !offered.has(world) && learn.guide(world);
  if (!a) return '';
  offered.add(world);
  return `<div class="ch-learn-now"><p class="ch-note">${escapeHtml(chs('learnCalm'))}</p>${button(a, 'secondary-button', 'learnOpen')}</div>`;
}
