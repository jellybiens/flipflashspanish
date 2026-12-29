// The saved word lists: loading them, bringing older ones up to date, adding and removing verbs.

import { conjugateVerb } from '../core/conjugator.js';
import { adjectiveCategories, nounCategories, useWords, verbs, verbTenses, wordDataIsValid } from '../core/words.js';
import { DEFAULT_ADJECTIVE_CATEGORIES } from '../data/adjectives.js';
import { WRONG_VERB_MEANINGS } from '../data/english-verbs.js';
import { DEFAULT_NOUN_CATEGORIES } from '../data/nouns.js';
import { NEW_VERBS } from '../data/verb-order.js';
import { DEFAULT_VERB_TENSES } from '../data/verb-tenses.js';
import { DEFAULT_VERBS } from '../data/verbs.js';
import { KEYS, readSaved, writeSaved } from './storage.js';

const NOUN_DATA_VERSION = 4; // bump when DEFAULT_NOUN_CATEGORIES is reorganised
const ADJECTIVE_DATA_VERSION = 3; // same for DEFAULT_ADJECTIVE_CATEGORIES
const VERB_DATA_VERSION = 2; // bump when verbs are added, and name them in NEW_VERBS (data/verb-order.js)

// Verbs that people added keep the forms that were worked out on that day. Those that came out wrong ("desscrito") are
// written again; their English, their place in the list and everything that is known about them stay as they are.
// Gives true when something was corrected.
function correctVerbs(data) {
  let any = false;
  const builtIn = new Set(DEFAULT_VERBS.map((row) => row[0])), word = (form) => form.replace(/[*-]/g, '');
  const words = (row, tenses) => JSON.stringify([row.slice(2).map(word), tenses], (key, value) => (typeof value === 'string' ? word(value) : value));
  const correct = (row, tenses) => {
    const now = builtIn.has(row[0]) ? null : conjugateVerb(row[0], row[1]);
    if (!now || words(row, tenses) === words(now.row, now.tenses)) return null;
    any = true;
    return now;
  };
  data.verbs.forEach((row, i) => {
    const now = correct(row, data.verbTenses[row[0]]);
    if (now) (data.verbs[i] = now.row), (data.verbTenses[row[0]] = now.tenses);
  });
  if (Array.isArray(data.removedVerbs)) data.removedVerbs.forEach((r) => {
    const now = r && Array.isArray(r.row) && correct(r.row, r.tenses);
    if (now) (r.row = now.row), (r.tenses = now.tenses);
  });
  return any;
}

// Gives the built-in verbs that came with a wrong meaning the right one, unless somebody has worded it differently.
function correctMeanings(data) {
  const right = new Map(DEFAULT_VERBS.map((row) => [row[0], row[1]]));
  const rows = data.verbs.concat((Array.isArray(data.removedVerbs) ? data.removedVerbs : []).map((r) => (r && r.row) || []));
  const wrong = rows.filter((row) => Object.hasOwn(WRONG_VERB_MEANINGS, row[0]) && WRONG_VERB_MEANINGS[row[0]] === row[1]);
  wrong.forEach((row) => (row[1] = right.get(row[0])));
  return wrong.length > 0;
}

// Lists saved before some built-in verbs existed get those as well. A verb somebody took out stays out, and one they
// had added themselves stays as it is.
function addNewVerbs(data) {
  if ((data.verbVersion || 1) >= VERB_DATA_VERSION) return false;
  const known = new Set(data.verbs.concat((Array.isArray(data.removedVerbs) ? data.removedVerbs : []).map((r) => (r && r.row) || [])).map((row) => row[0]));
  DEFAULT_VERBS.filter((row) => NEW_VERBS.includes(row[0]) && !known.has(row[0])).forEach((row) => {
    data.verbs.push(row);
    data.verbTenses[row[0]] = DEFAULT_VERB_TENSES[row[0]];
  });
  data.verbVersion = VERB_DATA_VERSION;
  return true;
}

// previousNouns, previousAdjectives: the older lists, when newer ones have just taken their place
/** @returns {{ data: any, source: string, previousNouns?: any, previousAdjectives?: any }} */
function loadWordData() {
  const saved = readSaved(KEYS.words);
  if (wordDataIsValid(saved)) {
    // Newer built-in noun / adjective categories replace the saved copy (they can't be edited in the app yet).
    const stale = {};
    if ((saved.nounVersion || 1) < NOUN_DATA_VERSION) {
      stale.previousNouns = saved.nounCategories;
      saved.nounCategories = DEFAULT_NOUN_CATEGORIES;
      saved.nounVersion = NOUN_DATA_VERSION;
    }
    if ((saved.adjectiveVersion || 1) < ADJECTIVE_DATA_VERSION) {
      stale.previousAdjectives = saved.adjectiveCategories;
      saved.adjectiveCategories = DEFAULT_ADJECTIVE_CATEGORIES;
      saved.adjectiveVersion = ADJECTIVE_DATA_VERSION;
    }
    const corrected = [correctVerbs(saved), correctMeanings(saved), addNewVerbs(saved)].some(Boolean);
    if (corrected || Object.keys(stale).length) writeSaved(KEYS.words, saved);
    return { data: saved, source: 'storage', ...stale };
  }
  // nothing saved, unreadable or blocked: the built-in words
  const data = {
    version: 1,
    nounVersion: NOUN_DATA_VERSION,
    verbVersion: VERB_DATA_VERSION,
    adjectiveVersion: ADJECTIVE_DATA_VERSION,
    verbs: DEFAULT_VERBS,
    verbTenses: DEFAULT_VERB_TENSES,
    nounCategories: DEFAULT_NOUN_CATEGORIES,
    adjectiveCategories: DEFAULT_ADJECTIVE_CATEGORIES,
  };
  writeSaved(KEYS.words, data);
  return { data, source: 'built-in' };
}

export const WORDS = loadWordData();
if (!Array.isArray(WORDS.data.removedVerbs)) WORDS.data.removedVerbs = [];

// From here on the lists in core/words.js are the ones that are saved.
useWords(WORDS.data);

Object.assign(WORDS.data, { verbs, verbTenses, nounCategories, adjectiveCategories });

function persistWords() {
  writeSaved(KEYS.words, WORDS.data);
}

// Takes a verb out of the app (its row and all its conjugations are kept in
// removedVerbs so it can be added back later).
export function removeVerb(infinitive) {
  const rows = verbs.filter((row) => row[0] === infinitive);
  if (!rows.length) return;
  const removed = WORDS.data.removedVerbs.filter((r) => r.row[0] !== infinitive);
  removed.push({ row: rows[0], tenses: verbTenses[infinitive] || null });
  WORDS.data.removedVerbs = removed;
  for (let i = verbs.length - 1; i >= 0; i--) if (verbs[i][0] === infinitive) verbs.splice(i, 1);
  delete verbTenses[infinitive];
  persistWords();
}

// Adds a verb with everything that goes with it: the ten present-tense /
// participle values and the full set of tenses and imperatives. This is the
// one place new verbs enter the app - a lookup service can call it later.
export function addVerb(row, tenses) {
  if (!Array.isArray(row) || row.length !== 10) return false;
  for (let i = verbs.length - 1; i >= 0; i--) if (verbs[i][0] === row[0]) verbs.splice(i, 1);
  verbs.push(row);
  if (tenses) verbTenses[row[0]] = tenses;
  WORDS.data.removedVerbs = WORDS.data.removedVerbs.filter((r) => r.row[0] !== row[0]);
  persistWords();
  return true;
}
