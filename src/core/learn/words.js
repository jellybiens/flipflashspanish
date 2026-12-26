// The words that Learn teaches, by the ids that Flashcards and Adventure use for them too.

import { LEARN_WORDS } from '../../data/learn/words.js';
import { DEFAULT_VERBS } from '../../data/verbs.js';
import { chAdjForms } from '../word-items.js';
import { adjectiveCategories, grammarCategories, nounCategories, verbs } from '../words.js';

export const learnWordId = (entry) => `learn:${entry[0]}|${entry[1]}`;

const LISTS = {
  noun: () => nounCategories.flatMap((c) => c.nouns),
  adjective: () => adjectiveCategories.flatMap((c) => c.adjectives),
  grammar: () => grammarCategories.flatMap((c) => c.words),
  learn: () => LEARN_WORDS,
};

// The row of a verb. People can take a verb out of their list; its lesson still works then.
export const verbRow = (inf) => verbs.find((r) => r[0] === inf) || DEFAULT_VERBS.find((r) => r[0] === inf);

// { id, kind, en, es }, or null when there is no such word
export function learnWord(id) {
  const [, kind, key] = /^(\w+):(.*)$/.exec(id);
  if (kind === 'inf') {
    const row = verbRow(key);
    return row ? { id, kind, en: row[1], es: row[0] } : null;
  }
  const entry = LISTS[kind]().find((e) => `${e[0]}|${e[1]}` === key);
  return entry ? { id, kind, en: entry[0], es: entry[1] } : null;
}

// How an adjective goes with a noun ("la casa"), one or many of them.
export const adjectiveFor = (adj, noun, many) => chAdjForms(adj)[(/^la /.test(noun) ? 1 : 0) + (many ? 2 : 0)];
