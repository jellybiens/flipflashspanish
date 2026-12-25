// Customise verbs, tied to the page.

import { WORDS } from '../../../services/words.js';
import { el } from '../../../shared/dom.js';
import { whenShown } from '../../../shared/navigation.js';
import { hidePreview, showPreview } from './preview.js';
import { ac, acClose, acMove, acOpen, acRender, scheduleSearch } from './search.js';
import { cv, disarmRemove, onRowButton, renderCvRows } from './table.js';

function acChoose(i) {
  const c = ac.shown[i];
  if (!c) return;
  const entry = c.kind === 'removed' ? WORDS.data.removedVerbs.find((r) => r.row[0] === c.es) : null;
  showPreview(c, entry);
}

ac.input.addEventListener('input', () => {
  ac.active = -1;
  hidePreview();
  scheduleSearch();
  if (!ac.input.value.trim()) {
    acClose();
    ac.clear.hidden = true;
    return;
  }
  if (!ac.open) acOpen();
  else acRender();
});
ac.input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    acMove(1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    acMove(-1);
  } else if (e.key === 'Home' && ac.open) {
    e.preventDefault();
    ac.active = 0;
    acRender();
  } else if (e.key === 'End' && ac.open) {
    e.preventDefault();
    ac.active = ac.shown.length - 1;
    acRender();
  } else if (e.key === 'Enter') {
    if (ac.open && ac.active >= 0) {
      e.preventDefault();
      acChoose(ac.active);
    } else if (ac.open && ac.shown.length === 1) {
      e.preventDefault();
      acChoose(0);
    }
  } else if (e.key === 'Escape') {
    if (ac.open) {
      e.preventDefault();
      e.stopPropagation();
      acClose();
    } else if (ac.input.value) {
      ac.input.value = '';
      scheduleSearch();
      acRender();
      ac.clear.hidden = true;
    }
  }
});
ac.input.addEventListener('blur', () => acClose());
ac.input.addEventListener('focus', () => {
  if (ac.input.value.trim()) acOpen();
});
// mousedown (not click) so the input keeps focus and the popup stays open
ac.list.addEventListener('mousedown', (e) => {
  e.preventDefault();
  const opt = e.target.closest('.ac-option:not(.is-done)');
  if (opt) acChoose(Number(opt.dataset.i));
});
ac.list.addEventListener('mousemove', (e) => {
  const opt = e.target.closest('.ac-option:not(.is-done)');
  if (opt && Number(opt.dataset.i) !== ac.active) {
    ac.active = Number(opt.dataset.i);
    ac.list.querySelectorAll('.ac-option').forEach((o) => o.classList.toggle('is-active', o === opt));
  }
});
ac.clear.addEventListener('mousedown', (e) => e.preventDefault());
ac.clear.addEventListener('click', () => {
  ac.input.value = '';
  ac.active = -1;
  hidePreview();
  scheduleSearch();
  acClose();
  ac.clear.hidden = true;
  ac.input.focus();
});

function openCustomise() {
  cv.sort = cv.sort || 'english';
  ac.input.value = '';
  hidePreview();
  scheduleSearch();
  acClose();
  renderCvRows();
  window.scrollTo(0, 0);
}

whenShown(el.stepCustomise, openCustomise);
cv.rows.addEventListener('click', (e) => {
  const btn = e.target.closest('.rm-btn');
  if (btn) {
    e.stopPropagation();
    onRowButton(btn);
  }
});
document.querySelectorAll('.cv-sort').forEach((b) =>
  b.addEventListener('click', () => {
    // a second tap on the active column reverses the order
    if (cv.sort === b.dataset.sort) cv.dir = cv.dir === 'asc' ? 'desc' : 'asc';
    else {
      cv.sort = b.dataset.sort;
      cv.dir = 'asc';
    }
    renderCvRows();
  }),
);
document.getElementById('cv-only-custom').addEventListener('change', (e) => {
  cv.onlyCustom = e.target.checked;
  renderCvRows();
});
// Tapping anywhere else (or Escape) puts an armed minus back.
document.addEventListener('click', (e) => {
  if (cv.armed && !e.target.closest('.rm-btn')) disarmRemove();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') disarmRemove();
});
