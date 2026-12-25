// The saved word lists: loading them, bringing older ones up to date, adding and removing verbs.

import { adjectiveCategories, nounCategories, useWords, verbs, verbTenses, wordDataIsValid } from '../core/words.js';
import { DEFAULT_ADJECTIVE_CATEGORIES } from '../data/adjectives.js';
import { DEFAULT_NOUN_CATEGORIES } from '../data/nouns.js';
import { DEFAULT_VERB_TENSES } from '../data/verb-tenses.js';
import { DEFAULT_VERBS } from '../data/verbs.js';
import { KEYS, readSaved, writeSaved } from './storage.js';

const NOUN_DATA_VERSION = 3; // bump when DEFAULT_NOUN_CATEGORIES is reorganised
const ADJECTIVE_DATA_VERSION = 2; // same for DEFAULT_ADJECTIVE_CATEGORIES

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
    if (Object.keys(stale).length) writeSaved(KEYS.words, saved);
    return { data: saved, source: 'storage', ...stale };
  }
  // nothing saved, unreadable or blocked: the built-in words
  const data = {
    version: 1,
    nounVersion: NOUN_DATA_VERSION,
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
