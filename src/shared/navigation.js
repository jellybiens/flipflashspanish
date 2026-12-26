// Which screen is shown. A feature says what to do when one of its screens opens; the app hears of every move.

import { el } from './dom.js';

const SETUP_STEPS = [
  el.stepHome,
  el.stepChMap,
  el.stepChShop,
  el.stepLearn,
  el.stepLearnPage,
  el.stepCategory,
  el.stepVerbs,
  el.stepVocab,
  el.stepLanguage,
  el.stepOptions,
  el.stepCustomise,
];

const opening = new Map();

export const whenShown = (step, open) => opening.set(step, open);

let onMove = () => {};

export const whenMoved = (fn) => (onMove = fn);

export const moved = () => onMove();

// Shows exactly one setup step, hiding the rest, focuses its first
// option, and shows/hides the back button (nothing to go back to from
// the very first step). Every setup-step transition - forward or via
// the back button - goes through this one place.
export function showSetupStep(stepEl) {
  SETUP_STEPS.forEach((step) => {
    step.hidden = step !== stepEl;
  });
  el.setupBackButton.hidden = stepEl === el.stepHome;
  if (opening.has(stepEl)) opening.get(stepEl)();
  const firstOption =
    stepEl.querySelector('.option-card.is-selected') ||
    stepEl.querySelector('.option-card') ||
    stepEl.querySelector('.mode-card') ||
    stepEl.querySelector('.cv-sort');
  if (firstOption && stepEl !== el.stepCustomise) firstOption.focus();
  moved();
}

export function showScreen(name) {
  el.setupScreen.hidden = name !== 'setup';
  el.sessionScreen.hidden = name !== 'session';
  el.completeScreen.hidden = name !== 'complete';
  el.challengeScreen.hidden = name !== 'challenge';
  moved();
}
