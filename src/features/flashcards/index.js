// Flashcards: its menus and sessions, tied to the buttons on the page.

import './swipe.js';
import { el, selectOption, setRadio, wireRadioGroup } from '../../shared/dom.js';
import { showSetupStep, whenShown } from '../../shared/navigation.js';
import { learnedIds } from './learned.js';
import { applyMenuPrefs, saveMenuPrefs } from './menu-prefs.js';
import { returnToLastMenu, startSession } from './session.js';
import { choose, state } from './state.js';
import { syncVerbsMenu } from './verbs-menu.js';
import { isVocabKind } from './word-decks.js';
import { renderCategoryGrid, toggleCategory, toggleSelectAll } from './words-menu.js';

function onCategorySelect(event) {
  const button = event.currentTarget;
  choose({ category: button.dataset.category, learnedFrom: null, returnTo: null });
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

// The choices are untouched by the summary, so starting again shuffles and plays the same words.
el.replayButton.addEventListener('click', startSession);
// From the flip cards, "back" returns to the menu the session was started
// from (choices kept); returnToLastMenu() also cancels any in-flight swipe
// and resets the deck.
el.sessionBackButton.addEventListener('click', returnToLastMenu);

// Words from Learn have a card of their own as soon as there are any.
whenShown(el.stepCategory, () => {
  const card = document.getElementById('learned-card'), count = learnedIds(null).length;
  card.hidden = !count;
  card.textContent = `From Learn (${count})`;
});

whenShown(el.stepVerbs, syncVerbsMenu);

whenShown(el.stepVocab, () => renderCategoryGrid(state.category));
