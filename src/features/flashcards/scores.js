// What is known in each deck, and what still needs practice.

import { verbs, verbTenses } from '../../core/words.js';
import { LEARN_DECK_ID, learnDeckIds } from './learned.js';
import { loadProgress, saveProgress, VERB_DECK_IDS } from './progress.js';
import { state } from './state.js';
import { VOCAB_KINDS, vocabCardId, vocabDeckId } from './word-decks.js';

// Which word ids belong to a deck (used to seed it and to measure progress).
function deckValidIds(deckId) {
  if (deckId.startsWith('spanish-verbs')) {
    const imperative = deckId === VERB_DECK_IDS.imperativo;
    return Array.from(
      new Set(
        verbs
          .filter((entry) => !imperative || (verbTenses[entry[0]] && verbTenses[entry[0]].imperativo))
          .map((entry) => entry[0]),
      ),
    );
  }
  if (deckId === LEARN_DECK_ID) return learnDeckIds();
  const match = /^spanish-(nouns|adjectives|grammar):(.+)$/.exec(deckId);
  if (!match) return [];
  const kind = match[1];
  const category = VOCAB_KINDS[kind].categories().find((c) => c.key === match[2]);
  if (!category) return [];
  return Array.from(new Set(VOCAB_KINDS[kind].items(category).map((e) => vocabCardId(kind, e))));
}

// A word counts as "needs practice" until it has been swiped right: one
// that has never been swiped (or was added to the data later) is in the
// practice list too. Progress is measured against every word in the deck.
export function deckStats(deckId, progress = loadProgress()) {
  const valid = deckValidIds(deckId);
  const deck = progress.decks[deckId];
  const sure = new Set(deck && Array.isArray(deck.confident) ? deck.confident : []);
  const confident = valid.filter((id) => sure.has(id)).length;
  return {
    total: valid.length,
    confident,
    needs: valid.length - confident,
    practised: Boolean(deck), // false until the first swipe in this deck
  };
}

// Words swiped right (correct) the last time they came up.
function deckKnownIds(deckId, progress = loadProgress()) {
  const deck = progress.decks[deckId];
  const sure = new Set(deck && Array.isArray(deck.confident) ? deck.confident : []);
  return new Set(deckValidIds(deckId).filter((id) => sure.has(id)));
}

function deckNeedsIds(deckId, progress = loadProgress()) {
  const deck = progress.decks[deckId];
  const sure = new Set(deck && Array.isArray(deck.confident) ? deck.confident : []);
  return new Set(deckValidIds(deckId).filter((id) => !sure.has(id)));
}

// A verb is irregular in a deck if any of that deck's forms carry the
// irregular "*" marker: for "Everything" any form in any tense, for a single
// tense just that tense's forms.
const isStarred = (form) => typeof form === 'string' && form.startsWith('*');
function verbIsIrregular(infinitive, tense) {
  const tenses = verbTenses[infinitive];
  const inTense = (key) => {
    const data = tenses && tenses[key];
    if (!data) return false;
    return key === 'imperativo'
      ? data.afirmativo.some(isStarred) || data.negativo.some(isStarred)
      : data.some(isStarred);
  };
  const inPresent = verbs.some((row) => row[0] === infinitive && row.slice(2).some(isStarred));
  if (tense === 'presente') return inPresent;
  if (tense !== 'all') return inTense(tense);
  return inPresent || ['preterito', 'futuro', 'imperfecto', 'condicional', 'imperativo'].some(inTense);
}

// Does a verb pass the Regular / Both / Irregular choice?
export function verbMatchesRegularity(infinitive, tense, regularity) {
  if (regularity === 'both') return true;
  return verbIsIrregular(infinitive, tense) === (regularity === 'irregular');
}

// Swipe right marks a word confident (it leaves the practice list), swipe
// left puts it back. The first swipe in a deck seeds needsPractice with
// every word in the deck, so words not yet swiped are in it from the start;
// it is rebuilt on every swipe, so words added to the data later join it.
export function recordResult(card, confident) {
  const deckIds = card.deckIds || (card.deckId ? [card.deckId] : []);
  if (!deckIds.length) return;
  const data = loadProgress();
  // A word that lives in several selected categories is saved to each.
  new Set(deckIds).forEach((deckId) => {
    const deck = data.decks[deckId] || (data.decks[deckId] = {});
    const valid = deckValidIds(deckId);
    const sure = new Set(Array.isArray(deck.confident) ? deck.confident : []);
    if (confident) sure.add(card.id);
    else sure.delete(card.id);
    deck.confident = valid.filter((id) => sure.has(id));
    deck.needsPractice = valid.filter((id) => !sure.has(id));
    deck.updatedAt = new Date().toISOString();
  });
  saveProgress(data);
}

function getVerbPracticeIds(deckId) {
  return Array.from(deckNeedsIds(deckId));
}

// "Improve (N)": N is how many verbs are saved for the chosen tense, so
// the label follows the tense selection. Disabled while there are none.
// mode: 'all' | 'practice' (not yet known) | 'known'.
export function verbIdsInScope(mode) {
  const deckId = VERB_DECK_IDS[state.tense];
  const ids =
    mode === 'practice'
      ? getVerbPracticeIds(deckId)
      : mode === 'known'
        ? Array.from(deckKnownIds(deckId))
        : deckValidIds(deckId);
  return ids.filter((id) => verbMatchesRegularity(id, state.tense, state.regularity));
}

export function vocabCategoryStats(kind, category, progress) {
  return deckStats(vocabDeckId(kind, category), progress);
}

// Words (by id) that need practice in any of the chosen categories - every
// word not yet confident, including ones never swiped.
export function vocabPracticeIds(kind, keys) {
  const progress = loadProgress();
  const wanted = new Set();
  VOCAB_KINDS[kind].categories().forEach((category) => {
    if (!keys.includes(category.key)) return;
    deckNeedsIds(vocabDeckId(kind, category), progress).forEach((id) => wanted.add(id));
  });
  return wanted;
}

export function vocabKnownIds(kind, keys) {
  const progress = loadProgress();
  const wanted = new Set();
  VOCAB_KINDS[kind].categories().forEach((category) => {
    if (!keys.includes(category.key)) return;
    deckKnownIds(vocabDeckId(kind, category), progress).forEach((id) => wanted.add(id));
  });
  return wanted;
}
