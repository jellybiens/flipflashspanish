// The menu for verbs: tense, words, regularity and which side is up.

import { el, escapeHtml, setRadio } from '../../shared/dom.js';
import { loadProgress, VERB_DECK_IDS } from './progress.js';
import { deckStats, verbIdsInScope } from './scores.js';
import { choose, state } from './state.js';

// Markup for the small "5 / 9" count over a bar: green for the words that
// were correct on the last run (left), grey for everything else (wrong or
// not swiped yet).
export function statBarHtml(stats) {
  const { total, confident } = stats;
  const label = `${confident} of ${total} correct on the last run`;
  return (
    `<span class="cat-stat">` +
    `<span class="stat-count" aria-hidden="true">${confident} / ${total}</span>` +
    `<span class="cat-bar" role="img" aria-label="${escapeHtml(label)}">` +
    (confident && total
      ? `<span class="cat-seg is-green" style="width:${(confident / total) * 100}%"></span>`
      : '') +
    `</span></span>`
  );
}

function updateImproveCard() {
  const count = verbIdsInScope('practice').length;
  el.improveCard.textContent = `Improve (${count})`;
  el.improveCard.disabled = count === 0;
  el.improveCard.title =
    count === 0 ? 'Every verb here was correct last time' : '';
  if (count === 0 && state.practiceMode === 'practice') choose({ practiceMode: 'all' });
  const known = verbIdsInScope('known').length;
  el.knownCard.textContent = `Confident (${known})`;
  el.knownCard.disabled = known === 0;
  el.knownCard.title = known === 0 ? 'No verbs marked as confident yet' : '';
  if (known === 0 && state.practiceMode === 'known') choose({ practiceMode: 'all' });
}

// Makes the three groups show whatever state holds (used on entering the
// menu, and when coming back to it after a session).
function renderTenseCards() {
  const progress = loadProgress();
  document.querySelectorAll('#vm-tense [role="radio"]').forEach((radio) => {
    if (!radio.dataset.label) radio.dataset.label = radio.textContent.trim();
    const label = `<span class="tense-label">${escapeHtml(radio.dataset.label)}</span>`;
    const deckId = VERB_DECK_IDS[radio.dataset.value];
    radio.innerHTML = deckId ? label + statBarHtml(deckStats(deckId, progress)) : label;
  });
}

export function syncVerbsMenu() {
  renderTenseCards();
  updateImproveCard();
  setRadio(document.getElementById('vm-tense'), state.tense);
  setRadio(document.getElementById('vm-words'), state.practiceMode);
  setRadio(document.getElementById('vm-regularity'), state.regularity);
  setRadio(document.getElementById('vm-language'), state.language || 'spanish');
  el.goButton.disabled = verbIdsInScope(state.practiceMode).length === 0;
}
