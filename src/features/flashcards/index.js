// Flashcards: its menus and sessions, tied to the buttons on the page.

import './swipe.js';
import { el, selectOption, setRadio, wireRadioGroup } from '../../shared/dom.js';
import { showScreen, showSetupStep, whenShown } from '../../shared/navigation.js';
import { colorForIndex } from './card-faces.js';
import { applyCardToSlot, renderNextPreview, setGlow, updateProgressAndAria } from './cards.js';
import { assignStartSides, buildSourceCards, shuffleDeck } from './deck.js';
import { applyMenuPrefs, saveMenuPrefs } from './menu-prefs.js';
import { syncPronounButtons } from './pronouns.js';
import { verbIdsInScope, verbMatchesRegularity, vocabKnownIds, vocabPracticeIds } from './scores.js';
import { activeSlot, beginDeck, choose, clearDeck, state } from './state.js';
import { syncVerbsMenu } from './verbs-menu.js';
import { isVocabKind } from './word-decks.js';
import { renderCategoryGrid, toggleCategory, toggleSelectAll } from './words-menu.js';

function onCategorySelect(event) {
  const button = event.currentTarget;
  choose({ category: button.dataset.category });
  applyMenuPrefs(state.category);

  // Verbs and the nouns / adjectives each get a one-page menu of radio /
  // checkbox cards plus a "Let's go" button; "Everything" just asks what
  // to show first.
  if (state.category === 'verbs') {
    showSetupStep(el.stepVerbs);
  } else if (isVocabKind(state.category)) {
    showSetupStep(el.stepVocab);
  } else {
    // Everything: pre-select the language chosen last time.
    document.querySelectorAll('#step-language .option-card').forEach((card) => {
      const on = card.dataset.language === state.language;
      card.classList.toggle('is-selected', on);
      card.setAttribute('aria-pressed', String(on));
    });
    el.languageGoButton.disabled = !state.language;
    showSetupStep(el.stepLanguage);
  }
}

function onLanguageSelect(event) {
  const button = event.currentTarget;
  selectOption(button, '#step-language .option-card');
  choose({ language: button.dataset.language });
  el.languageGoButton.disabled = false;
}

function startSession() {
  // Everything uses the plain Presente table for verbs, not the all-tenses one.
  const tense = state.category === 'verbs' ? state.tense : state.category === 'all' ? 'presente' : 'all';
  let sourceCards = buildSourceCards(state.category, tense);
  if (state.category === 'verbs' && state.regularity !== 'both') {
    const kept = sourceCards.filter((card) => verbMatchesRegularity(card.id, tense, state.regularity));
    if (kept.length) sourceCards = kept;
  }
  saveMenuPrefs();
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
  const shuffled = shuffleDeck(sourceCards);
  beginDeck(assignStartSides(shuffled, state.language));

  // The pronoun toggles only matter for the full ("All") verb table; the
  // single-tense tables pick their own pronouns at random.
  const hasPronounTables = state.deck.some(
    (card) => card.type === 'verb' && card.mode === 'all',
  );
  el.pronounGroup.hidden = !hasPronounTables;
  el.sessionScreen.classList.toggle('has-pronouns', hasPronounTables);
  syncPronounButtons();

  showScreen('session');

  // Instantly settle both physical cards before loading content into them,
  // so nothing appears to animate in from a stale position.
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

// "Start another session" goes back to the last menu used to start a deck
// (the verbs menu, or the show-first menu for other categories), keeping
// the choices made, so a second round - or switching to "Improve" - is
// one tap away.
export function returnToLastMenu() {
  clearDeck();
  showScreen('setup');
  // Showing the verbs menu also refreshes its "Improve (N)" count.
  if (state.category === 'verbs') showSetupStep(el.stepVerbs);
  else if (isVocabKind(state.category))
    showSetupStep(el.stepVocab);
  else showSetupStep(el.stepLanguage);
}

// "Restart same deck" - category, selected categories, tense and
// language are untouched by showCompletion(), so re-running
// startSession() reshuffles and replays the exact same vocabulary
// selection without going anywhere near the setup screen.
function restartSameDeck() {
  startSession();
}
document
  .querySelectorAll('#step-category .option-card')
  .forEach((btn) => btn.addEventListener('click', onCategorySelect));
wireRadioGroup(document.getElementById('vm-tense'), (value) => {
  choose({ tense: value });
  syncVerbsMenu(); // the Improve (N) total follows the tense
  saveMenuPrefs();
});
wireRadioGroup(document.getElementById('vm-words'), (value) => {
  choose({ practiceMode: value });
  setRadio(document.getElementById('vm-words'), value);
  saveMenuPrefs();
});
wireRadioGroup(document.getElementById('vm-regularity'), (value) => {
  choose({ regularity: value });
  syncVerbsMenu(); // Improve (N) follows Regular / Both / Irregular too
  saveMenuPrefs();
});
wireRadioGroup(document.getElementById('vm-language'), (value) => {
  choose({ language: value });
  setRadio(document.getElementById('vm-language'), value);
  saveMenuPrefs();
});
el.goButton.addEventListener('click', startSession);

// Nouns / adjectives menu
el.categoryGrid.addEventListener('click', (event) => {
  const card = event.target.closest('.cat-card');
  if (card) toggleCategory(card.dataset.key);
});
el.selectAllButton.addEventListener('click', toggleSelectAll);
wireRadioGroup(document.getElementById('vv-words'), (value) => {
  choose({ practiceMode: value });
  setRadio(document.getElementById('vv-words'), value);
  saveMenuPrefs();
});
wireRadioGroup(document.getElementById('vv-language'), (value) => {
  choose({ language: value });
  setRadio(document.getElementById('vv-language'), value);
  saveMenuPrefs();
});
el.vocabGoButton.addEventListener('click', startSession);
el.languageGoButton.addEventListener('click', startSession);
document
  .querySelectorAll('#step-language .option-card')
  .forEach((btn) => btn.addEventListener('click', onLanguageSelect));

el.restartButton.addEventListener('click', returnToLastMenu);
el.replayButton.addEventListener('click', restartSameDeck);
// From the flip cards, "back" returns to the menu the session was started
// from (choices kept); returnToLastMenu() also cancels any in-flight swipe
// and resets the deck.
el.sessionBackButton.addEventListener('click', returnToLastMenu);

whenShown(el.stepVerbs, syncVerbsMenu);

whenShown(el.stepVocab, () => renderCategoryGrid(state.category));
