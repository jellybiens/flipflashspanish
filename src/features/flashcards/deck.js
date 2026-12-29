// From what was chosen to a shuffled deck.

import { chPick } from '../../core/text.js';
import { verbs, verbTenses } from '../../core/words.js';
import { learnedIds, ownCard } from './learned.js';
import { VERB_DECK_IDS } from './progress.js';
import { state } from './state.js';
import { vocabCards } from './word-decks.js';

// 0 yo, 1 tú, 2 él/ella/usted, 3 nosotros, 4 vosotros, 5 ellos/ellas/ustedes
// - the order of every six-form list in verbTenses.
export const PERSON_OF = {
  yo: 0,
  'tú': 1,
  vos: 1, // its own forms come from core/voseo.js
  'él': 2,
  ella: 2,
  usted: 2,
  nosotros: 3,
  vosotros: 4,
  ellos: 5,
  ellas: 5,
  ustedes: 5,
};

// mode is 'all' (the full table with every tense and the pronoun toggles)
// or one of the single tenses: 'preterito' | 'futuro' | 'imperfecto' |
// 'condicional'. Each mode is its own practice deck.
function toVerbCard(entry, mode = 'all') {
  const [
    spanish,
    english,
    yo,
    tu,
    singular3, // shared by él / ella / usted
    nosotros,
    vosotros,
    plural3, // shared by ellos / ellas / ustedes
    gerund,
    pastParticiple,
  ] = entry;
  return {
    type: 'verb',
    id: spanish, // the infinitive is the stable id used in practice history
    mode,
    deckId: VERB_DECK_IDS[mode],
    english,
    spanish,
    conjugations: { yo, tu, singular3, nosotros, vosotros, plural3, gerund, pastParticiple },
    tenses: verbTenses[spanish],
  };
}

// The cards of what was finished in Learn, taken from the decks where they already are.
function learnedCards(from) {
  const known = new Map(['nouns', 'adjectives', 'grammar'].flatMap((kind) => vocabCards(kind, null)).map((card) => [card.id, card]));
  return learnedIds(from).map((id) => {
    const row = id.startsWith('inf:') && verbs.find((r) => `inf:${r[0]}` === id);
    return row ? toVerbCard(row, 'presente') : known.get(id) || (id.startsWith('learn:') ? ownCard(id) : null);
  }).filter(Boolean);
}

// Converts the selected vocabulary category into the unified card model
// shared by the swipe/deck system, regardless of card type.
export function buildSourceCards(category, tense = 'all') {
  if (category === 'learn') return learnedCards(state.learnedFrom);
  let cards = [];
  if (category === 'verbs' || category === 'all') {
    // Only verbs that have an imperative make an Imperativo deck.
    const list =
      tense === 'imperativo'
        ? verbs.filter((entry) => verbTenses[entry[0]] && verbTenses[entry[0]].imperativo)
        : verbs;
    cards = cards.concat(list.map((entry) => toVerbCard(entry, tense)));
  }
  const verbLabel = `Verbs \u00b7 ${tense.charAt(0).toUpperCase()}${tense.slice(1)}`;
  const keys = category === 'all' ? null : state.selectedCategories;
  if (category === 'nouns' || category === 'all') cards = cards.concat(vocabCards('nouns', keys));
  if (category === 'adjectives' || category === 'all')
    cards = cards.concat(vocabCards('adjectives', keys));
  if (category === 'grammar' || category === 'all') cards = cards.concat(vocabCards('grammar', keys));
  // Everything: each card says which deck it comes from.
  if (category === 'all') {
    cards.forEach((card) => {
      card.sourceLabel =
        card.type === 'verb' ? verbLabel : `${card.kindLabel} \u00b7 ${card.titles.join(', ')}`;
    });
  }
  return cards;
}

const SINGULAR_3RD = ['él', 'ella', 'usted'];
const PLURAL_3RD = ['ellos', 'ellas', 'ustedes'];

// Runs every time a deck is built (including "Restart same deck") and
// decides which side of each card faces up first. In the single-tense
// modes it also picks the random él/ella/usted and ellos/ellas/ustedes
// for the shared third-person row, stored on the card so flipping back
// and forth never changes them. (The "All" table takes its pronoun from
// the toggle buttons instead.)
export function assignStartSides(cards, language) {
  return cards.map((card) => {
    let startSide;
    if (language === 'spanish') startSide = 'spanish';
    else if (language === 'english') startSide = 'english';
    else startSide = Math.random() < 0.5 ? 'spanish' : 'english'; // "mix" - decided per card
    const extra = { startSide };
    if (card.type === 'verb' && card.mode !== 'all') {
      extra.pronounSingular = chPick(SINGULAR_3RD);
      extra.pronounPlural = chPick(PLURAL_3RD);
    }
    return Object.assign({}, card, extra);
  });
}
