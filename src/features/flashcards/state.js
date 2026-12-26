// The flashcards on the table and what was chosen for them. Only the functions here change it.

export const state = {
  category: null,
  selectedCategories: [], // category keys ticked in the nouns / adjectives menu
  language: null,
  deck: [],
  index: 0,
  activeIndex: 0, // which of state.slots is currently on top / interactive
  busy: false,
  sessionId: 0, // bumped by every startSession(), to ignore stale timers
  tense: 'all', // verbs only: 'all' | 'preterito' | 'futuro' | 'imperfecto' | 'condicional' | 'imperativo'
  pronoun: 'yo', // chosen with the pronoun toggle buttons (the "Everything" tense only)
  thirdPair: ['él', 'ellos'], // the pronouns showing in the shared third-person row
  imperativePronoun: 'tú', // the pronoun the Imperativo row is showing
  practiceMode: 'all', // 'all' | 'practice' | 'known'
  learnedFrom: null, // words from Learn: of which lesson (null: all that are finished)
  returnTo: null, // where the cards go back to, when they weren't started from a menu here
  customiseFrom: null, // the menu that "Customise verbs" was opened from
  regularity: 'both', // 'regular' | 'both' | 'irregular' (verbs only)
  confident: [], // cards swiped right this session
  inconfident: [], // cards swiped left this session
};

function makeSlot(rootEl) {
  return {
    root: rootEl,
    inner: rootEl.querySelector('.flip-card-inner'),
    front: rootEl.querySelector('.card-front'),
    back: rootEl.querySelector('.card-back'),
  };
}

// Two physical card elements that swap the "active" (top, interactive) and
// "next" (underneath, already rendered) roles - see promoteNextToActive().
state.slots = [
  makeSlot(document.getElementById('card-a')),
  makeSlot(document.getElementById('card-b')),
];

export function activeSlot() {
  return state.slots[state.activeIndex];
}
export function nextSlot() {
  return state.slots[1 - state.activeIndex];
}

// What to practise: any of category, selectedCategories, language, tense, practiceMode, regularity, customiseFrom,
// learnedFrom, returnTo.
export const choose = (choices) => Object.assign(state, choices);

// A new deck lies ready: the first card on top, nothing sorted yet.
export function beginDeck(deck) {
  Object.assign(state, { deck, index: 0, activeIndex: 0, busy: false, confident: [], inconfident: [] });
  state.sessionId++;
}

// Back to the menu: a swipe still in flight must not advance anything.
export function clearDeck() {
  Object.assign(state, { deck: [], index: 0, activeIndex: 0, busy: false });
  state.sessionId++;
}

export const showPerson = (pronoun, thirdPair, imperativePronoun) => Object.assign(state, { pronoun, thirdPair, imperativePronoun });

// A card is being thrown, to the right when it is known.
export function throwStarted(card, confident) {
  state.busy = true;
  (confident ? state.confident : state.inconfident).push(card);
}

export const throwEnded = () => (state.busy = false);

export const nextCard = () => state.index++;

export const swapSlots = () => (state.activeIndex = 1 - state.activeIndex);
