// Who is being spoken to: the badges beside a question.

import { chOnce } from '../../../core/text.js';
import { CH_MARKS } from '../../../data/marks.js';
import { escapeHtml } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { chEl } from './state.js';

const chMark = (k) => `<button type="button" class="ch-mark is-${k}" data-mark="${k}" aria-describedby="ch-mark-tip"><svg viewBox="${CH_MARKS[k].box}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CH_MARKS[k].icon}</svg><span>${escapeHtml(chs('mark_' + k))}</span></button>`;
// Badges are all there is beside a question: no loose words.
export function chShowMarks(tags) {
  const marks = chOnce(tags.filter((t) => CH_MARKS[t]));
  chEl.marks.innerHTML = marks.map(chMark).join('');
  chEl.marks.hidden = !marks.length;
  chHideMarkTip();
}
// A long question with more than one row of notes on a narrow phone: the badges drop their words and keep
// their colour and picture, so the answer moves down as little as possible.
export function chFitNotes() {
  const ask = chEl.marks.parentNode.parentNode;
  ask.classList.remove('is-tight');
  // four lines or more: the reminder of what to do makes room for the words
  chEl.play.classList.toggle('has-long-ask', chEl.prompt.offsetHeight > parseFloat(getComputedStyle(chEl.prompt).lineHeight) * 3.5);
  const rows = new Set([...chEl.marks.children, chEl.badge].filter((e) => e.offsetWidth).map((e) => Math.round(e.getBoundingClientRect().top / 8))).size;
  if (!chEl.marks.hidden && rows > 1 && ask.offsetHeight > parseFloat(getComputedStyle(ask).minHeight) + 1) ask.classList.add('is-tight');
}
export function chHideMarkTip() {
  chEl.markTip.hidden = true;
}
// Tap a badge to read what it means; any other tap closes it.
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('.ch-mark');
  const same = b && !chEl.markTip.hidden && chEl.markTip.dataset.mark === b.dataset.mark;
  if (!b || same) return chHideMarkTip();
  chEl.markTip.dataset.mark = b.dataset.mark;
  chEl.markTip.textContent = chs('why_' + b.dataset.mark);
  // above the badges, over the question: the answer and the words stay in sight
  const ask = chEl.marks.parentNode.parentNode;
  chEl.markTip.style.bottom = `${Math.max(0, ask.getBoundingClientRect().bottom - b.getBoundingClientRect().top + 6)}px`;
  chEl.markTip.hidden = false;
});
