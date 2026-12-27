// The saved journey: loading it, bringing older saves up to date, and keeping it. It is changed here and in rules/.

import { backUp, KEYS, readSaved, readText, removeSaved, writeSaved, writeText } from '../../services/storage.js';

const CH_VERSION = 7;
function chLoad() {
  const raw = readText(KEYS.adventure);
  let data = readSaved(KEYS.adventure);
  if (!data || typeof data !== 'object' || Array.isArray(data)) data = {};
  const obj = (k) => {
    if (!data[k] || typeof data[k] !== 'object' || Array.isArray(data[k])) data[k] = {};
  };
  ['decks', 'best', 'keys', 'xp', 'inv', 'bosses', 'mastered', 'tips', 'lessons', 'opened', 'cuts', 'chests', 'skipped'].forEach(obj);
  // A shortcut left after a mistake, or cut off by closing the app, counts as a failed try.
  Object.values(data.cuts).forEach((c) => c && c.risk && ((c.fails = (c.fails | 0) + 1), delete c.risk));
  Object.keys(data.decks).forEach((k) => (!data.decks[k] || typeof data.decks[k] !== 'object') && delete data.decks[k]);
  // What to do with the words is written on the screen until the first session has been finished (chRecord).
  if (typeof data.firstDone !== 'boolean') data.firstDone = [data.lessons, data.bosses].some((x) => Object.keys(x).length > 0) || Object.values(data.decks).some((d) => d && d.done && Object.values(d.done).some((l) => Array.isArray(l) && l.length > 0));
  if (typeof data.coins !== 'number' || !isFinite(data.coins) || data.coins < 0) data.coins = 0;
  // 1 -> 2: stars are gone, the gerund branch is "progresivo".
  if (!(data.version >= 2)) {
    const v = data.decks.verbs;
    if (v && v.done && typeof v.done === 'object')
      Object.keys(v.done).forEach((k) => {
        if (/^gerundio:/.test(k)) {
          v.done[k.replace('gerundio:', 'progresivo:')] = v.done[k];
          delete v.done[k];
        }
      });
  }
  // 2 -> 3: the group-by-tense grid became a curriculum of lessons. Infinitive and Present
  // groups keep their ids, so they carry over as they are. Answers in other tenses stay stored
  // per verb and person and count as known forms. The old data is kept in a backup key.
  if (!(data.version >= 3)) {
    const done = (data.decks.verbs && data.decks.verbs.done) || {};
    const len = (k) => (Array.isArray(done[k]) ? done[k].length : 0);
    if (raw && (Object.keys(done).length || data.coins > 0)) backUp(KEYS.adventureBackup2, raw);
    // Verb groups that were open before stay reachable: open every world up to that group.
    let reach = 1;
    if (len('inf:1') >= 5 && len('presente:1') >= 30) {
      reach = 5;
      while (reach < 30 && len(`inf:${reach}`) >= 5) reach++;
    }
    data.openToGroup = reach;
    const old = Object.keys(done).filter((k) => len(k) >= (/^inf:/.test(k) ? 5 : 25)).length;
    const mins = [0, 5, 20, 60, 150, 300];
    data.titleFloor = mins.filter((m) => old >= m).length - 1;
  }
  Object.keys(data.decks).forEach((d) => {
    if (data.decks[d] && typeof data.decks[d] === 'object') delete data.decks[d].stars;
  });
  // 3 -> 4: a world now opens when the boss before it is beaten, not when the lessons are done.
  // Worlds that were already open stay open (worked out in chCarryOver, once lessons exist).
  if (!(data.version >= 4)) data.keepOpen = true;
  // 4 -> 5: verbs, words and grammar became one road that divides. See chCarryOver.
  if (!(data.version >= 5) && raw) {
    data.carryOver = true;
    backUp(KEYS.adventureBackup4, raw);
  }
  // 5 -> 6: the verbs stand in a new order, and long lessons are done in sessions of ten. See chReorder.
  if (!(data.version >= 6) && raw) {
    data.reorder = true;
    backUp(KEYS.adventureBackup5, raw);
  }
  // 6 -> 7: the second world has its lessons in another order. See chReroute.
  if (!(data.version >= 7) && raw) {
    data.reroute = true;
    backUp(KEYS.adventureBackup6, raw);
  }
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

// ---- Bosses. Four kinds; none gives keys. Only the world boss opens something: the way into the next world. ----
export const chBossDone = (id) => !!(chData.bosses[id] && chData.bosses[id].defeated);
