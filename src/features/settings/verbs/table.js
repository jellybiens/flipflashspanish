// The table of verbs in use, and taking one out.

import { verbs } from '../../../core/words.js';
import { DEFAULT_VERBS } from '../../../data/verbs.js';
import { removeVerb } from '../../../services/words.js';
import { escapeHtml } from '../../../shared/dom.js';
import { englishKey } from './lookup.js';

// ---- Customise verbs ----
export const cv = {
  rows: document.getElementById('cv-rows'),
  count: document.getElementById('cv-count'),
  sort: 'english',
  dir: 'asc',
  onlyCustom: false,
  armed: null,
};
// Verbs that shipped with the app; anything else was added by the user.
const BUILTIN_VERBS = new Set(DEFAULT_VERBS.map((r) => r[0]));
const isCustomVerb = (inf) => !BUILTIN_VERBS.has(inf);
const CUSTOM_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19z"/><path d="M14.5 6.5l3 3"/></svg>';
function sortedVerbs() {
  let list = verbs.slice();
  if (cv.onlyCustom) list = list.filter((r) => isCustomVerb(r[0]));
  if (cv.sort === 'spanish') list.sort((a, b) => a[0].localeCompare(b[0], 'es'));
  else list.sort((a, b) => englishKey(a).localeCompare(englishKey(b), 'en'));
  if (cv.dir === 'desc') list.reverse();
  return list;
}

function updateCvCount() {
  const mine = verbs.filter((r) => isCustomVerb(r[0])).length;
  cv.count.textContent = cv.onlyCustom ? `${mine} added by you` : `${verbs.length} verbs`;
}

export function disarmRemove() {
  if (cv.armed) {
    cv.armed.classList.remove('is-armed');
    cv.armed.setAttribute('aria-label', cv.armed.dataset.label);
  }
  cv.armed = null;
}

export function renderCvRows(flashInfinitive) {
  disarmRemove();
  cv.rows.innerHTML = sortedVerbs()
    .map(
      (row) =>
        `<li class="cv-row" data-inf="${escapeHtml(row[0])}"><div class="cv-row-in">` +
        (isCustomVerb(row[0]) ? `<span class="cv-custom" title="Added by you" role="img" aria-label="Added by you">${CUSTOM_ICON}</span>` : '<span></span>') +
        `<span class="cv-en">${escapeHtml(row[1])}</span><span class="cv-es">${escapeHtml(row[0])}</span>` +
        `<button type="button" class="rm-btn" data-label="Remove ${escapeHtml(row[0])}" aria-label="Remove ${escapeHtml(row[0])}"></button></div></li>`,
    )
    .join('');
  if (!cv.rows.innerHTML && cv.onlyCustom) {
    cv.rows.innerHTML = '<li class="cv-empty">You haven\u2019t added any verbs yet.</li>';
  }
  document.querySelectorAll('.cv-sort').forEach((b) => {
    const on = b.dataset.sort === cv.sort;
    b.setAttribute('aria-pressed', String(on));
    if (on) b.dataset.dir = cv.dir;
    else delete b.dataset.dir;
    b.setAttribute('aria-label', `${b.dataset.sort === 'english' ? 'English' : 'Spanish'}${on ? (cv.dir === 'asc' ? ', A to Z' : ', Z to A') : ''}`);
  });
  updateCvCount();
  if (flashInfinitive) {
    const li = Array.from(cv.rows.children).find((r) => r.dataset.inf === flashInfinitive);
    if (li) {
      li.classList.add('is-new');
      li.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
}

// First tap arms the minus (it turns into a red cross); the second removes
// the verb: the row slides left and the rows below close up.
export function onRowButton(btn) {
  const li = btn.closest('.cv-row');
  if (cv.armed !== btn) {
    disarmRemove();
    cv.armed = btn;
    btn.classList.add('is-armed');
    btn.setAttribute('aria-label', `Confirm: remove ${li.dataset.inf}`);
    return;
  }
  cv.armed = null;
  removeVerb(li.dataset.inf);
  updateCvCount();
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    li.remove();
    return;
  }
  li.style.maxHeight = li.offsetHeight + 'px';
  li.classList.add('is-leaving');
  setTimeout(() => {
    li.classList.add('is-collapsing');
    setTimeout(() => li.remove(), 230);
  }, 260);
}
