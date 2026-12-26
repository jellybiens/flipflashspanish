// Starting a session: the cards that were asked for, shuffled, and the table laid.

import { chShuffle } from '../../core/text.js';
import { el } from '../../shared/dom.js';
import { showScreen, showSetupStep } from '../../shared/navigation.js';
import { colorForIndex } from './card-faces.js';
import { applyCardToSlot, renderNextPreview, setGlow, updateProgressAndAria } from './cards.js';
import { assignStartSides, buildSourceCards } from './deck.js';
import { applyMenuPrefs, saveMenuPrefs } from './menu-prefs.js';
import { syncPronounButtons } from './pronouns.js';
import { verbIdsInScope, verbMatchesRegularity, vocabKnownIds, vocabPracticeIds } from './scores.js';
import { activeSlot, beginDeck, choose, clearDeck, state } from './state.js';
import { isVocabKind } from './word-decks.js';

// The cards for what was chosen in the menu.
function chosenCards() {
  // Everything uses the plain Presente table for verbs, not the all-tenses one.
  const tense = state.category === 'verbs' ? state.tense : state.category === 'all' ? 'presente' : 'all';
  let sourceCards = buildSourceCards(state.category, tense);
  if (state.category === 'verbs' && state.regularity !== 'both') {
    const kept = sourceCards.filter((card) => verbMatchesRegularity(card.id, tense, state.regularity));
    if (kept.length) sourceCards = kept;
  }
  // "Improve" mode: only the words last marked as needing practice (for
  // verbs, in this tense; for nouns / adjectives, in the chosen
  // categories), one card per word.
  const improving =
    state.practiceMode !== 'all' &&
    (state.category === 'verbs' || isVocabKind(state.category));
  if (improving) {
    const wanted =
      state.category === 'verbs'
        ? new Set(verbIdsInScope(state.practiceMode))
        : state.practiceMode === 'known'
          ? vocabKnownIds(state.category, state.selectedCategories)
          : vocabPracticeIds(state.category, state.selectedCategories);
    const seen = new Set();
    const filtered = sourceCards.filter((card) => {
      if (!wanted.has(card.id) || seen.has(card.id)) return false;
      seen.add(card.id);
      return true;
    });
    if (filtered.length) sourceCards = filtered;
  }
  return sourceCards;
}

// Instantly settles both physical cards before loading content into them,
// so nothing appears to animate in from a stale position.
function settleSlots() {
  state.slots.forEach((slot) => {
    slot.root.classList.add('no-anim');
    slot.root.classList.remove(
      'flying',
      'snap-back',
      'dragging',
      'is-next',
    );
    slot.root.style.transform = '';
    slot.root.style.opacity = '1';
    setGlow(slot.root, 0, 0);
  });
}

export function startSession() {
  const cards = chosenCards();
  saveMenuPrefs();
  beginDeck(assignStartSides(chShuffle(cards), state.language));

  // The pronoun toggles only matter for the full ("All") verb table; the
  // single-tense tables pick their own pronouns at random.
  const hasPronounTables = state.deck.some(
    (card) => card.type === 'verb' && card.mode === 'all',
  );
  el.pronounGroup.hidden = !hasPronounTables;
  el.sessionScreen.classList.toggle('has-pronouns', hasPronounTables);
  syncPronounButtons();

  showScreen('session');

  settleSlots();
  const active = activeSlot();
  applyCardToSlot(
    active,
    state.deck[state.index],
    colorForIndex(state.index),
  );
  active.root.setAttribute('tabindex', '0');
  active.root.setAttribute('aria-hidden', 'false');
  updateProgressAndAria();
  renderNextPreview();

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      state.slots.forEach((slot) =>
        slot.root.classList.remove('no-anim'),
      );
    }),
  );

  active.root.focus();
}

// The words of one lesson from Learn, straight away; afterwards back to where it was asked.
export function reviseLearned(from, returnTo) {
  choose({ category: 'learn', learnedFrom: from, returnTo });
  applyMenuPrefs('learn');
  startSession();
}

// "Start another session" goes back to the last menu used to start a deck
// (the verbs menu, or the show-first menu for other categories), keeping
// the choices made, so a second round - or switching to "Improve" - is
// one tap away.
export function returnToLastMenu() {
  const { returnTo } = state;
  clearDeck();
  choose({ returnTo: null });
  showScreen('setup');
  if (returnTo) return showSetupStep(returnTo);
  // Showing the verbs menu also refreshes its "Improve (N)" count.
  if (state.category === 'verbs') showSetupStep(el.stepVerbs);
  else if (isVocabKind(state.category))
    showSetupStep(el.stepVocab);
  else showSetupStep(el.stepLanguage);
}
