// The search box for a new verb, with its list of suggestions.

import { plain } from '../../../core/text.js';
import { verbs } from '../../../core/words.js';
import { WORDS } from '../../../services/words.js';
import { escapeHtml } from '../../../shared/dom.js';
import { haveVerb, INFINITIVE_RE, lookupEnglish, lookupMeaning, lookupSpanish, meaningMemo, verbCache } from './lookup.js';

export const ac = {
  root: document.getElementById('ac'),
  input: document.getElementById('ac-input'),
  list: document.getElementById('ac-list'),
  clear: document.getElementById('ac-clear'),
  active: -1,
  open: false,
  shown: [],
};
const SEARCH_DELAY = 700;
const searchState = { timer: null, ctrl: null, token: 0, remote: [], status: '', memo: new Map() };

function normQuery(raw) {
  return plain(raw.trim()).replace(/^to\s+/, '');
}
// Local candidates, English matches ahead of Spanish ones.
function localCandidates(q) {
  const seen = new Set();
  const pool = [];
  WORDS.data.removedVerbs.forEach((r) => pool.push({ es: r.row[0], en: r.row[1], kind: 'removed' }));
  verbCache.forEach((e) => pool.push({ es: e.es, en: e.en, kind: 'cache' }));
  const out = [];
  pool.forEach((c) => {
    if (seen.has(c.es) || haveVerb(c.es)) return;
    seen.add(c.es);
    const en = plain(c.en).replace(/^to\s+/, '');
    const es = plain(c.es);
    let rank = -1;
    if (en.startsWith(q)) rank = 0;
    else if (en.includes(q)) rank = 1;
    else if (es.startsWith(q)) rank = 2;
    else if (es.includes(q)) rank = 3;
    if (rank >= 0) out.push({ item: c, rank });
  });
  out.sort((a, b) => a.rank - b.rank || a.item.es.localeCompare(b.item.es, 'es'));
  return out.map((o) => o.item);
}
function acMatches() {
  const q = normQuery(ac.input.value);
  if (!q) return [];
  const list = localCandidates(q);
  const seen = new Set(list.map((c) => c.es));
  const addRemote = (kind) =>
    searchState.remote.forEach((c) => {
      // a result only appears once it has both its Spanish and its English
      if (c.kind === kind && (kind !== 'api-es' || meaningMemo.get(c.es)) && !seen.has(c.es) && !haveVerb(c.es) && !WORDS.data.removedVerbs.some((r) => r.row[0] === c.es)) {
        seen.add(c.es);
        list.push(kind === 'api-es' ? Object.assign({}, c, { en: meaningMemo.get(c.es) }) : c);
      }
    });
  addRemote('api-en');
  addRemote('api-es');
  const typedInf = ac.input.value.trim().toLowerCase();
  const settled = searchState.status === '' || searchState.status === 'offline';
  if (settled && !list.length && INFINITIVE_RE.test(typedInf) && !haveVerb(typedInf)) {
    list.push({ es: typedInf, en: '', kind: 'typed' });
  }
  return list;
}
export function scheduleSearch() {
  clearTimeout(searchState.timer);
  if (searchState.ctrl) searchState.ctrl.abort();
  searchState.ctrl = null;
  const q = normQuery(ac.input.value);
  searchState.remote = [];
  searchState.status = '';
  if (q.length < 2) return;
  // Eight local matches are plenty: no need to ask the web.
  if (localCandidates(q).length >= 8) return;
  if (searchState.memo.has(q)) {
    searchState.remote = searchState.memo.get(q);
    return;
  }
  searchState.timer = setTimeout(() => runSearch(q), SEARCH_DELAY);
  searchState.status = 'pending';
}
async function runSearch(q) {
  const ctrl = new AbortController();
  searchState.ctrl = ctrl;
  const token = ++searchState.token;
  searchState.status = 'searching';
  acRender();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  const results = await Promise.allSettled([lookupEnglish(q, ctrl), lookupSpanish(q, ctrl)]);
  clearTimeout(timer);
  if (token !== searchState.token) return;
  const merged = [];
  results.forEach((r) => r.status === 'fulfilled' && merged.push(...r.value));
  const failed = results.every((r) => r.status === 'rejected');
  // Nothing is shown until everything is ready: Spanish results wait for
  // their English meanings so each row appears complete.
  if (!failed) await fillMeanings(merged.filter((c) => c.kind === 'api-es' && !haveVerb(c.es)), ctrl);
  if (token !== searchState.token || normQuery(ac.input.value) !== q) return;
  searchState.remote = merged;
  searchState.status = failed ? 'offline' : '';
  if (!failed) searchState.memo.set(q, merged);
  acRender();
}
// Looks up English meanings for Spanish results, a few at a time.
async function fillMeanings(items, ctrl) {
  const todo = items.filter((c) => !meaningMemo.has(c.es)).slice(0, 12);
  for (let i = 0; i < todo.length; i += 4) {
    if (ctrl.signal.aborted) return;
    await Promise.all(
      todo.slice(i, i + 4).map(async (c) => {
        meaningMemo.set(c.es, (await lookupMeaning(c.es)) || '');
      }),
    );
  }
}

// Verbs already in the list that match what was typed in full.
function alreadyAdded() {
  const q = normQuery(ac.input.value);
  if (q.length < 2) return [];
  return verbs
    .filter((r) => {
      if (plain(r[0]) === q) return true;
      return r[1].split(/[\/,]/).some((m) => plain(m.trim()).replace(/^to\s+/, '') === q);
    })
    .slice(0, 3);
}
export function acRender() {
  ac.shown = acMatches();
  const en = (c) => {
    return c.en ? escapeHtml(c.en) : '';
  };
  const rows = ac.shown
    .map(
      (c, i) =>
        `<li class="ac-option${i === ac.active ? ' is-active' : ''}" role="option" id="ac-opt-${i}" aria-selected="${i === ac.active}" data-i="${i}">` +
        `<span></span><span class="en">${en(c)}</span><span class="es">${escapeHtml(c.es)}${c.kind === 'typed' ? '<small>use this verb</small>' : ''}</span><span></span></li>`,
    )
    .join('');
  const done = ac.shown.length
    ? ''
    : alreadyAdded()
        .map(
          (r) =>
            `<li class="ac-option is-done" role="option" aria-disabled="true" aria-selected="false"><span></span><span class="en">${escapeHtml(r[1])}</span><span class="es">${escapeHtml(r[0])}<small>already added</small></span><span></span></li>`,
        )
        .join('');
  let note = '';
  const st = searchState.status;
  if (st === 'pending' || st === 'searching') note = 'Searching\u2026';
  else if (st === 'offline') note = 'Couldn\u2019t reach the search services. Type a verb in full to use it.';
  else if (!ac.shown.length && !done) note = 'No matching verbs';
  ac.list.innerHTML = rows + done + (note ? `<li class="ac-empty" role="presentation">${note}</li>` : '');
  ac.input.setAttribute('aria-activedescendant', ac.active >= 0 ? `ac-opt-${ac.active}` : '');
  ac.clear.hidden = !ac.input.value;
}
export function acOpen() {
  ac.open = true;
  ac.root.classList.add('is-open');
  ac.list.hidden = false;
  ac.input.setAttribute('aria-expanded', 'true');
  acRender();
}
export function acClose() {
  ac.open = false;
  ac.active = -1;
  ac.root.classList.remove('is-open');
  ac.list.hidden = true;
  ac.input.setAttribute('aria-expanded', 'false');
  ac.input.setAttribute('aria-activedescendant', '');
}
export function acMove(step) {
  const n = ac.shown.length;
  if (!n) return;
  if (!ac.open) acOpen();
  ac.active = ac.active < 0 ? (step > 0 ? 0 : n - 1) : (ac.active + step + n) % n;
  acRender();
  const opt = document.getElementById(`ac-opt-${ac.active}`);
  if (opt) opt.scrollIntoView({ block: 'nearest' });
}
