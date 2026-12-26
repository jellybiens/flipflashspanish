// Words from Learn as a deck. They are the same cards as in the other decks, so what is known of them is shared; only
// words that no other deck has keep their results under a name of their own.

import { learnWord, learnWordId } from '../../core/learn/words.js';
import { LEARN_WORDS } from '../../data/learn/words.js';

export const LEARN_DECK_ID = 'spanish-learn:words';
export const learnDeckIds = () => LEARN_WORDS.map(learnWordId);

let learned = () => [];

// The app says where the finished words come from: a function that gives [{ id, title, words: [word ids] }].
export const offerLearned = (fn) => (learned = fn);

// The word ids of one finished lesson or topic, or of all of them. Each word once.
export const learnedIds = (from) => [...new Set(learned().filter((l) => !from || l.id === from).flatMap((l) => l.words))];

/** @returns {any} */
export function ownCard(id) {
  const word = learnWord(id);
  return word && { type: 'noun', id, english: word.en, spanish: word.es, categoryKey: 'learn', kindLabel: 'Learn', titles: ['Learn'], deckIds: [LEARN_DECK_ID] };
}
