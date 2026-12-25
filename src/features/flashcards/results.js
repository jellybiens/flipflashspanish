// The summary after the last card.

import { el, escapeHtml } from '../../shared/dom.js';
import { showScreen } from '../../shared/navigation.js';
import { state } from './state.js';

export function showCompletion() {
  const confidentCount = state.confident.length;
  const practiceCount = state.inconfident.length;
  const total = confidentCount + practiceCount;
  el.completeCount.textContent = `${total} ${total === 1 ? 'card' : 'cards'} practised`;

  const confidentPct = total ? Math.round((confidentCount / total) * 100) : 0;
  const practicePct = 100 - confidentPct;
  el.confidenceBar.setAttribute(
    'aria-label',
    `${confidentPct}% confident, ${practicePct}% need more practice`,
  );
  el.confidenceCaption.innerHTML =
    `<span class="is-green">${confidentPct}% confident (${confidentCount})</span>` +
    `<span class="is-red">${practicePct}% need practice (${practiceCount})</span>`;

  // Grow the bar from zero each time the summary appears.
  el.barRed.style.width = '0%';
  el.barGreen.style.width = '0%';
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      el.barRed.style.width = `${total ? (practiceCount / total) * 100 : 0}%`;
      el.barGreen.style.width = `${total ? (confidentCount / total) * 100 : 0}%`;
    }),
  );

  const needsPractice = state.inconfident
    .slice()
    .sort((a, b) => a.spanish.localeCompare(b.spanish, 'es'));
  el.practiceBody.innerHTML = needsPractice
    .map(
      (card) =>
        `<tr><td>${escapeHtml(card.english)}</td><td>${escapeHtml(card.spanish)}</td></tr>`,
    )
    .join('');
  el.practiceSection.hidden = needsPractice.length === 0;
  el.practiceEmpty.hidden = needsPractice.length !== 0;
  el.practiceScroll.scrollTop = 0;

  showScreen('complete');
}
