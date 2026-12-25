// The words in use: the built-in ones until saved ones take their place (services/words.js).
// Everything refers to these lists, so they are changed in place and never replaced.

import { DEFAULT_ADJECTIVE_CATEGORIES } from '../data/adjectives.js';
import { DEFAULT_GRAMMAR_CATEGORIES } from '../data/grammar.js';
import { DEFAULT_NOUN_CATEGORIES } from '../data/nouns.js';
import { DEFAULT_VERB_TENSES } from '../data/verb-tenses.js';
import { DEFAULT_VERBS } from '../data/verbs.js';

export const verbs = [...DEFAULT_VERBS];

export const verbTenses = { ...DEFAULT_VERB_TENSES };

export const nounCategories = [...DEFAULT_NOUN_CATEGORIES];

export const adjectiveCategories = [...DEFAULT_ADJECTIVE_CATEGORIES];

export const grammarCategories = DEFAULT_GRAMMAR_CATEGORIES;

export function useWords(data) {
  verbs.splice(0, verbs.length, ...data.verbs);
  Object.keys(verbTenses).forEach((verb) => delete verbTenses[verb]);
  Object.assign(verbTenses, data.verbTenses);
  nounCategories.splice(0, nounCategories.length, ...data.nounCategories);
  adjectiveCategories.splice(0, adjectiveCategories.length, ...data.adjectiveCategories);
}

const isPair = (w) => Array.isArray(w) && w.length === 2 && w.every((s) => typeof s === 'string');
const isCategoryList = (list, field) =>
  Array.isArray(list) &&
  list.length > 0 &&
  list.every(
    (c) =>
      c &&
      typeof c.key === 'string' &&
      typeof c.title === 'string' &&
      typeof c.emoji === 'string' &&
      Array.isArray(c[field]) &&
      c[field].every(isPair),
  );

// Is this saved object complete enough to run the app on?
export function wordDataIsValid(data) {
  if (!data || typeof data !== 'object') return false;
  const { verbs: v, verbTenses: vt, nounCategories: nc, adjectiveCategories: ac } = data;
  return (
    Array.isArray(v) &&
    v.length > 0 &&
    v.every((r) => Array.isArray(r) && r.length === 10 && r.every((s) => typeof s === 'string')) &&
    vt &&
    typeof vt === 'object' &&
    isCategoryList(nc, 'nouns') &&
    isCategoryList(ac, 'adjectives')
  );
}
