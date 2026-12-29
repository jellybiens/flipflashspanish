// The buttons that choose the person in the big verb table.

import { isLatin, whenRegionChanges } from '../../core/region.js';
import { el } from '../../shared/dom.js';
import { THIRD_ROW_PRONOUNS } from './card-faces.js';
import { isSessionActive, refreshVerbTables } from './cards.js';
import { activeSlot, showPerson, state } from './state.js';

// The pronoun buttons. Yo, Tú, Nosotros and Vosotros are plain buttons. The
// two grouped buttons (él / ella / usted, and ellos / ellas / ustedes) fade
// between their three pronouns all the time, chosen or not. Tapping one
// picks the pronoun showing at that moment; if that is already the pronoun
// on the card nothing changes. A button is highlighted while the chosen
// pronoun is any of its three.
const PRONOUN_CYCLE_MS = 2000;
const pronounCycle = new Map(); // button -> { index, paused }
let pronounPhase = 0; // 0, 1, 2: él / ella / usted, and ellos / ellas / ustedes, move in step
const pronounHeld = new Set(); // buttons the pointer / keyboard is on

function buttonPronouns(btn) {
  return btn.dataset.pronouns.split(' ');
}

function showPronounLabel(btn, index) {
  btn.querySelectorAll('.pl').forEach((label, i) => label.classList.toggle('is-current', i === index));
  const cycle = pronounCycle.get(btn);
  if (cycle) cycle.index = index;
  const list = buttonPronouns(btn);
  if (list.length > 1)
    btn.setAttribute('aria-label', `${list.join(' / ')}. Tap to choose ${list[index]}.`);
}

export function syncPronounButtons() {
  el.pronounButtons.forEach((btn) =>
    btn.setAttribute('aria-pressed', String(buttonPronouns(btn).includes(state.pronoun))),
  );
}

function onPronounButton(btn) {
  const list = buttonPronouns(btn);
  const cycle = pronounCycle.get(btn);
  setPronoun(list[Math.min(cycle ? cycle.index : 0, list.length - 1)]); // no-op if already chosen
}

function startPronounCycle() {
  el.pronounButtons.forEach((btn) => pronounCycle.set(btn, { index: 0, paused: false }));
  setInterval(() => {
    if (el.pronounGroup.hidden || document.hidden || pronounHeld.size > 0) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pronounPhase = (pronounPhase + 1) % 3;
    el.pronounButtons.forEach((btn) => {
      const list = buttonPronouns(btn);
      if (list.length < 2) return;
      showPronounLabel(btn, pronounPhase % list.length);
    });
  }, PRONOUN_CYCLE_MS);
}

function setPronoun(pronoun) {
  // Single choice, and the active button can't be switched off: choosing
  // it again does nothing, so one pronoun is always selected.
  if (pronoun === state.pronoun) return;
  // yo / tú / nosotros leave the third-person row as it was. The
  // Imperativo row has no "yo", so yo shows the tú forms.
  showPerson(pronoun, THIRD_ROW_PRONOUNS[pronoun] || state.thirdPair, pronoun === 'yo' ? 'tú' : pronoun);
  syncPronounButtons();
  refreshVerbTables();
}

// The button beside "Tú": "Vosotros" in Spain, "Vos" in Latin America.
const besideTu = [...el.pronounButtons].find((btn) => btn.dataset.pronouns === 'vosotros');
function fitRegion() {
  besideTu.dataset.pronouns = isLatin() ? 'vos' : 'vosotros';
  besideTu.querySelector('.pl').textContent = isLatin() ? 'Vos' : 'Vosotros';
  if (isLatin() && state.pronoun === 'vosotros') setPronoun('ustedes');
  if (!isLatin() && state.pronoun === 'vos') setPronoun('tú');
  syncPronounButtons();
}
whenRegionChanges(fitRegion);
fitRegion();
startPronounCycle();
el.pronounButtons.forEach((btn) => {
  // Hold the labels still while the pointer or keyboard is on a button, so
  // what you tap is what you see.
  const hold = (on) => () => {
    // Freeze all the paired buttons together so they never fall out of step.
    if (on) pronounHeld.add(btn);
    else pronounHeld.delete(btn);
  };
  btn.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') hold(true)();
  });
  btn.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') hold(false)();
  });
  btn.addEventListener('focus', () => {
    if (btn.matches(':focus-visible')) hold(true)();
  });
  btn.addEventListener('blur', hold(false));
  btn.addEventListener('click', (event) => {
    onPronounButton(btn);
    // Mouse/touch users go straight back to swiping; keyboard users
    // (click detail 0) keep their place in the toggle group.
    if (event.detail !== 0 && isSessionActive()) activeSlot().root.focus();
  });
  btn.addEventListener('keydown', (event) => {
    if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') return;
    event.preventDefault();
    // Left / right follow what is on screen (the one-row layout reorders the buttons).
    const pos = (b) => {
      const r = b.getBoundingClientRect();
      return Math.round(r.top / 10) * 100000 + r.left;
    };
    const buttons = Array.from(el.pronounButtons).filter((b) => !b.hidden).sort((x, y) => pos(x) - pos(y));
    const step = event.code === 'ArrowRight' ? 1 : -1;
    const next = buttons[(buttons.indexOf(btn) + step + buttons.length) % buttons.length];
    next.focus();
  });
});
