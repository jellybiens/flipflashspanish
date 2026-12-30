// The saved journey: loading it, bringing older saves up to date, and keeping it. It is changed here and in rules/.

import { backUp, KEYS, readSaved, readText, removeSaved, writeSaved, writeText } from '../../services/storage.js';

const CH_VERSION = 9;
// Whether anything was ever answered in a save, however broken it may be.
const chPlayed = (data) => [data.lessons, data.bosses].some((x) => Object.keys(x || {}).length > 0) || Object.values(data.decks || {}).some((d) => d && d.done && Object.values(d.done).some((l) => Array.isArray(l) && l.length > 0));
function chLoad() {
  const raw = readText(KEYS.adventure);
  let data = readSaved(KEYS.adventure);
  if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};
  // Up to version 8 there were eight worlds with other lessons, words and verbs in them, and nothing of that road fits
  // the ten worlds. The journey begins again; coins and items stay, and the old save is kept as it was.
  if (raw && !(data.version >= CH_VERSION)) {
    backUp(KEYS.adventureBackup8, raw);
    data = { coins: data.coins, inv: data.inv, tips: data.tips, firstDone: typeof data.firstDone === 'boolean' ? data.firstDone : chPlayed(data), greet: true };
  }
  const obj = (k) => {
    if (!data[k] || typeof data[k] !== 'object' || Array.isArray(data[k])) data[k] = {};
  };
  ['decks', 'best', 'keys', 'xp', 'inv', 'bosses', 'mastered', 'tips', 'lessons', 'opened', 'cuts', 'chests', 'skipped', 'heard'].forEach(obj); // heard: what the ear knows (rules/listening.js)
  // A shortcut left after a mistake, or cut off by closing the app, counts as a failed try.
  Object.values(data.cuts).forEach((c) => c && c.risk && ((c.fails = (c.fails | 0) + 1), delete c.risk));
  Object.keys(data.decks).forEach((k) => (!data.decks[k] || typeof data.decks[k] !== 'object') && delete data.decks[k]);
  // What to do with the words is written on the screen until the first session has been finished (chRecord).
  if (typeof data.firstDone !== 'boolean') data.firstDone = chPlayed(data);
  if (typeof data.coins !== 'number' || !isFinite(data.coins) || data.coins < 0) data.coins = 0;
  data.version = CH_VERSION;
  return data;
}
export let chData = chLoad();
let chReal = null;
export const chDev = () => chReal !== null;

// Developer Mode plays with a copy, so that the real journey is untouched and comes back afterwards.
export function chPlayCopy(on) {
  if (on === chDev()) return false;
  if (on) {
    chReal = chData;
    chData = JSON.parse(JSON.stringify(chData));
  } else {
    chData = chReal;
    chReal = null;
  }
  chKnownCache = null;
  return true;
}

// '1': Developer Mode. '2': with the arcade lessons on trial as well.
export const chWasDev = () => ['1', '2'].includes(readText(KEYS.developerMode));
let chArcadeOn = readText(KEYS.developerMode) === '2';
export const chRememberDev = (on) => (on ? writeText(KEYS.developerMode, chArcadeOn ? '2' : '1') : removeSaved(KEYS.developerMode));
// Lessons as an arcade game (arcade/scene.js): on trial, so only in Developer Mode and only when it is asked for.
export const chArcade = () => chDev() && chArcadeOn;
export function chKeepArcade(on) {
  chArcadeOn = on;
  chRememberDev(chDev());
}
export function chSave() {
  if (chDev()) return; // Developer Mode never saves
  writeSaved(KEYS.adventure, chData);
}
export function chDoneSet(deck, key) {
  const d = chData.decks[deck] || (chData.decks[deck] = {});
  if (!d.done || typeof d.done !== 'object') d.done = {};
  if (!Array.isArray(d.done[key])) d.done[key] = [];
  return d.done[key];
}
// Every verb form answered correctly at least once, in any lesson. Words are counted per category.
let chKnownCache = null;
export function chKnown() {
  if (!chKnownCache) {
    const done = (chData.decks.verbs && chData.decks.verbs.done) || {};
    chKnownCache = new Set();
    Object.keys(done).forEach((k) => Array.isArray(done[k]) && done[k].forEach((id) => chKnownCache.add(id)));
  }
  return chKnownCache;
}

export const chItemKnown = (i) => (i.cat ? (i.cats || [i.cat]).every((c) => chDoneSet(c[0], c[1]).includes(i.id)) : i.kind === 'sentence' ? chDoneSet('sentences', i.mix).includes(i.id) : chKnown().has(i.id));

// Small things the journey remembers.
export function chTipSeen(id) {
  chData.tips[id] = true;
  chSave();
}

export function chFirstSessionDone() {
  chData.firstDone = true;
  chSave();
}

export function chGreeted() {
  delete chData.greet;
  chSave();
}

// ---- Bosses. Two kinds; none gives keys. Only the world boss opens something: the way into the next world. ----
export const chBossDone = (id) => !!(chData.bosses[id] && chData.bosses[id].defeated);
