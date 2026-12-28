// Nouns, adjectives and grammar words as decks of cards.

import { regionExample } from '../../core/region.js';
import { chCardWords, grammarHere } from '../../core/word-items.js';
import { adjectiveCategories, nounCategories } from '../../core/words.js';

// ---- Nouns / adjectives ---------------------------------------------------
export const VOCAB_KINDS = {
  nouns: {
    categories: () => nounCategories,
    items: (category) => category.nouns,
    idPrefix: 'noun:',
    deckPrefix: 'spanish-nouns',
    type: 'noun',
    label: 'Nouns',
  },
  adjectives: {
    categories: () => adjectiveCategories,
    items: (category) => category.adjectives,
    idPrefix: 'adjective:',
    deckPrefix: 'spanish-adjectives',
    type: 'adjective',
    label: 'Adjectives',
  },
  grammar: {
    categories: () => grammarHere(),
    items: (category) => category.words,
    idPrefix: 'grammar:',
    deckPrefix: 'spanish-grammar',
    type: 'grammar',
    label: 'Grammar',
  },
};
export function isVocabKind(kind) {
  return Boolean(VOCAB_KINDS[kind]);
}

export function vocabDeckId(kind, category) {
  return `${VOCAB_KINDS[kind].deckPrefix}:${category.key}`;
}

export function vocabCardId(kind, entry) {
  return `${VOCAB_KINDS[kind].idPrefix}${entry[0]}|${entry[1]}`;
}

// Cards for the chosen categories (keys === null means every category).
// A word that sits in several chosen categories appears once, but is
// remembered against each of them (deckIds).
export function vocabCards(kind, keys) {
  const cfg = VOCAB_KINDS[kind];
  const byId = new Map();
  cfg.categories().forEach((category) => {
    if (keys && !keys.includes(category.key)) return;
    cfg.items(category).forEach((entry) => {
      const id = vocabCardId(kind, entry);
      const deckId = vocabDeckId(kind, category);
      const [english, spanish] = chCardWords(cfg.type, entry);
      if (byId.has(id)) {
        byId.get(id).deckIds.push(deckId);
        byId.get(id).titles.push(category.title);
      }
      else
        byId.set(id, {
          type: cfg.type,
          id,
          english,
          spanish,
          exampleEs: regionExample(entry[2]),
          exampleEn: entry[3],
          categoryKey: category.key,
          kindLabel: cfg.label,
          titles: [category.title],
          deckIds: [deckId],
        });
    });
  });
  return Array.from(byId.values());
}
