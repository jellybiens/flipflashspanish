// A verb and its forms, shown before it is added.

import { conjugateVerb } from '../../../core/conjugator.js';
import { addVerb } from '../../../services/words.js';
import { escapeHtml } from '../../../shared/dom.js';
import { cacheVerb, lookupMeaning, meaningMemo } from './lookup.js';
import { ac, acClose, scheduleSearch } from './search.js';
import { renderCvRows } from './table.js';

// -- preview before adding --
export const ap = {
  root: document.getElementById('ac-preview'),
  es: document.getElementById('ap-es'),
  level: document.getElementById('ap-level'),
  en: document.getElementById('ap-en'),
  notes: document.getElementById('ap-notes'),
  forms: document.getElementById('ap-forms'),
  add: document.getElementById('ap-add'),
  cancel: document.getElementById('ap-cancel'),
  current: null,
  edited: false,
};
const formHtml = (s) => {
  const star = s[0] === '*';
  const t = escapeHtml((star ? s.slice(1) : s).replace(/-/g, ''));
  return star ? `<span class="irregular">${t}</span>` : t;
};
export function hidePreview() {
  ap.root.hidden = true;
  ap.current = null;
}
export function showPreview(c, saved) {
  // A verb that was in the list before (built in, or added earlier) shows
  // its own saved forms; anything new is built by the conjugator.
  const built = conjugateVerb(c.es, saved ? saved.row[1] : c.en);
  const conj = saved
    ? { row: saved.row, tenses: saved.tenses || (built && built.tenses), notes: [], level: 'saved' }
    : built;
  if (saved && !conj.tenses) {
    ac.list.innerHTML = '<li class="ac-empty" role="presentation">That verb can\u2019t be shown right now.</li>';
    ac.list.hidden = false;
    return;
  }
  if (!conj) {
    ac.list.innerHTML = '<li class="ac-empty" role="presentation">That verb can\u2019t be built automatically.</li>';
    ac.list.hidden = false;
    return;
  }
  ap.current = { es: c.es, conj, saved: saved || null };
  ap.edited = false;
  ap.es.textContent = c.es;
  const known = saved ? saved.row[1] : c.en || meaningMemo.get(c.es) || '';
  c = Object.assign({}, c, { en: known });
  ap.en.value = known;
  ap.level.textContent =
    conj.level === 'saved' ? 'saved earlier' : conj.level === 'regular' ? 'treated as regular' : conj.level === 'pattern' ? 'pattern-based' : 'known irregular';
  ap.level.dataset.level = conj.level;
  ap.notes.textContent = conj.notes.join(' ');
  const r = conj.row;
  const t = conj.tenses;
  const line = (label, arr) => `<div class="ap-line"><b>${label}</b><span>${arr.map(formHtml).join(' \u00b7 ')}</span></div>`;
  ap.forms.innerHTML =
    line('Present', r.slice(2, 8)) +
    line('Gerund / participle', r.slice(8, 10)) +
    line('Pretérito', t.preterito) +
    line('Imperfecto', t.imperfecto) +
    line('Futuro', t.futuro) +
    line('Condicional', t.condicional) +
    (t.imperativo ? line('Imperativo +', t.imperativo.afirmativo) + line('Imperativo \u2212', t.imperativo.negativo) : '');
  ap.root.hidden = false;
  acClose();
  if (!c.en && !saved) {
    ap.en.placeholder = 'Looking up the meaning\u2026';
    lookupMeaning(c.es).then((m) => {
      if (ap.current && ap.current.es === c.es && !ap.edited && !ap.en.value) ap.en.value = m;
      if (ap.current && ap.current.es === c.es) ap.en.placeholder = 'e.g. to break';
    });
  } else ap.en.placeholder = 'e.g. to break';
  ap.en.focus();
}
function confirmAdd() {
  if (!ap.current) return;
  let en = ap.en.value.trim();
  if (!en) {
    ap.en.focus();
    ap.en.classList.add('is-invalid');
    return;
  }
  if (!/^to\s/i.test(en)) en = 'to ' + en;
  const { es, conj } = ap.current;
  const row = conj.row.slice();
  row[1] = en;
  const tenses = conj.tenses;
  addVerb(row, tenses);
  cacheVerb(es, en);
  hidePreview();
  ac.input.value = '';
  ac.clear.hidden = true;
  scheduleSearch();
  acClose();
  renderCvRows(es);
}
ap.en.addEventListener('input', () => {
  ap.edited = true;
  ap.en.classList.remove('is-invalid');
});
ap.en.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    confirmAdd();
  } else if (e.key === 'Escape') {
    hidePreview();
    ac.input.focus();
  }
});
ap.add.addEventListener('click', confirmAdd);
ap.cancel.addEventListener('click', () => {
  hidePreview();
  ac.input.focus();
});
