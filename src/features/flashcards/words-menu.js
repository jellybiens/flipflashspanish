// The menu for nouns, adjectives and grammar words.

import { el, escapeHtml, setRadio } from '../../shared/dom.js';
import { fitCategoryTitles } from '../../shared/menu-fit.js';
import { saveMenuPrefs } from './menu-prefs.js';
import { loadProgress } from './progress.js';
import { vocabCategoryStats, vocabKnownIds, vocabPracticeIds } from './scores.js';
import { choose, state } from './state.js';
import { statBarHtml } from './verbs-menu.js';
import { VOCAB_KINDS } from './word-decks.js';

// Draws the category cards: title, emoji below it, and a thin bar showing
// how the last results for that category split between needs-practice
// (red) and confident (green). Greyed out until there is something saved.
export function renderCategoryGrid(kind) {
  const progress = loadProgress();
  el.categoryGrid.innerHTML = '';
  el.categoryGrid.dataset.kind = kind;
  VOCAB_KINDS[kind].categories().forEach((category) => {
    const stats = vocabCategoryStats(kind, category, progress);
    const label = `${stats.confident} of ${stats.total} correct on the last run`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option-card cat-card';
    button.setAttribute('role', 'checkbox');
    button.setAttribute('aria-checked', 'false');
    button.dataset.key = category.key;
    button.title = `${category.title}: ${label}`;
    button.innerHTML =
      `<span class="cat-title">${escapeHtml(category.title)}</span>` +
      `<span class="cat-emoji" aria-hidden="true">${category.emoji}</span>` +
      statBarHtml(stats);
    el.categoryGrid.appendChild(button);
  });
  syncVocabMenu();
  fitCategoryTitles();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCategoryTitles);
}

// Makes the nouns / adjectives menu show whatever state holds.
function syncVocabMenu() {
  const kind = state.category;
  if (!VOCAB_KINDS[kind]) return;
  const chosen = new Set(state.selectedCategories);
  el.categoryGrid.querySelectorAll('.cat-card').forEach((card) => {
    const on = chosen.has(card.dataset.key);
    card.classList.toggle('is-selected', on);
    card.setAttribute('aria-checked', String(on));
  });
  const everyKey = VOCAB_KINDS[kind].categories().map((c) => c.key);
  el.selectAllButton.textContent =
    chosen.size === everyKey.length ? 'Deselect all' : 'Select all';

  // "Improve (N)" counts the words to practise in the chosen categories.
  const count = vocabPracticeIds(kind, state.selectedCategories).size;
  el.vocabImprove.textContent = `Improve (${count})`;
  el.vocabImprove.disabled = count === 0;
  el.vocabImprove.title =
    count === 0 ? 'Every word here was correct last time' : '';
  if (count === 0 && state.practiceMode === 'practice') choose({ practiceMode: 'all' });
  const known = vocabKnownIds(kind, state.selectedCategories).size;
  el.vocabKnown.textContent = `Confident (${known})`;
  el.vocabKnown.disabled = known === 0;
  el.vocabKnown.title = known === 0 ? 'No words marked as confident yet' : '';
  if (known === 0 && state.practiceMode === 'known') choose({ practiceMode: 'all' });
  setRadio(document.getElementById('vv-words'), state.practiceMode);
  setRadio(document.getElementById('vv-language'), state.language || 'spanish');
  el.vocabGoButton.disabled = chosen.size === 0;
}

export function toggleCategory(key) {
  const chosen = new Set(state.selectedCategories);
  if (chosen.has(key)) chosen.delete(key);
  else chosen.add(key);
  choose({ selectedCategories: Array.from(chosen) });
  saveMenuPrefs();
  syncVocabMenu();
}

export function toggleSelectAll() {
  const everyKey = VOCAB_KINDS[state.category].categories().map((c) => c.key);
  choose({ selectedCategories: state.selectedCategories.length === everyKey.length ? [] : everyKey });
  saveMenuPrefs();
  syncVocabMenu();
}
