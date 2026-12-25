// Finding a verb: first here, then in Wiktionary and MyMemory. Each lookup can fail; the page carries on without it.

import { plain } from '../../../core/text.js';
import { verbs } from '../../../core/words.js';
import { KEYS, readSaved, writeSaved } from '../../../services/storage.js';

const VERB_CACHE_MAX = 300;
export const INFINITIVE_RE = /^[a-zñáéíóúü]+(ar|er|ir|ír)(se)?$/;
export const verbCache = (((readSaved(KEYS.verbCache) || {}).entries) || [])
  .filter((e) => e && typeof e.es === 'string' && typeof e.en === 'string')
  .slice(0, VERB_CACHE_MAX);
export function cacheVerb(es, en) {
  const i = verbCache.findIndex((e) => e.es === es);
  if (i >= 0) verbCache.splice(i, 1);
  verbCache.unshift({ es, en });
  verbCache.length = Math.min(verbCache.length, VERB_CACHE_MAX);
  writeSaved(KEYS.verbCache, { v: 1, entries: verbCache });
}
export const haveVerb = (es) => verbs.some((r) => r[0] === es);
// English meanings for Spanish results (filled in after the search).
export const meaningMemo = new Map();
verbCache.forEach((e) => meaningMemo.set(e.es, e.en));

// -- web lookups (each can fail; the page carries on with what it has) --
async function fetchJson(url, ctrl) {
  const res = await fetch(url, { signal: ctrl.signal });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
async function translateToSpanish(word, ctrl) {
  const phrase = 'to ' + word;
  const d = await fetchJson('https://api.mymemory.translated.net/get?langpair=en|es&q=' + encodeURIComponent(phrase), ctrl);
  const raw = [];
  if (d && d.responseData && d.responseData.translatedText) raw.push(d.responseData.translatedText);
  ((d && d.matches) || []).slice(0, 3).forEach((m) => m && m.translation && raw.push(m.translation));
  const out = [];
  raw.forEach((t) => {
    const w = String(t).trim().toLowerCase().replace(/[.!?¡¿]+$/g, '');
    if (INFINITIVE_RE.test(w) && !out.some((o) => o.es === w)) out.push({ es: w, en: phrase, kind: 'api-en' });
  });
  return out;
}
// English side: Datamuse lists English verbs that start with what was typed
// (sub -> subtract, subscribe...), then each is translated to Spanish.
export async function lookupEnglish(q, ctrl) {
  let words = [];
  let expanded = false;
  if (/^[a-z]{2,}$/.test(q)) {
    try {
      const d = await fetchJson('https://api.datamuse.com/words?md=p&max=40&sp=' + encodeURIComponent(q + '*'), ctrl);
      words = (d || []).filter((x) => x && /^[a-z]+$/.test(x.word || '') && (x.tags || []).indexOf('v') >= 0).map((x) => x.word);
      expanded = true;
    } catch (error) {}
  }
  if (words.indexOf(q) < 0) words.unshift(q);
  words = words.slice(0, 5);
  const results = await Promise.allSettled(words.map((w) => translateToSpanish(w, ctrl)));
  if (results.every((r) => r.status === 'rejected')) throw new Error('translate failed');
  const out = [];
  results.forEach((r) => r.status === 'fulfilled' && r.value.forEach((c) => !out.some((o) => o.es === c.es) && out.push(c)));
  return out;
}
export async function lookupSpanish(q, ctrl) {
  const url =
    'https://en.wiktionary.org/w/api.php?action=query&list=search&format=json&origin=*&srnamespace=0&srlimit=30&srsearch=' +
    encodeURIComponent('incategory:"Spanish verbs" ' + q + '*');
  const d = await fetchJson(url, ctrl);
  const hits = (d && d.query && d.query.search) || [];
  const out = [];
  hits.forEach((h) => {
    const w = String(h.title || '').toLowerCase();
    if (INFINITIVE_RE.test(w) && plain(w).startsWith(q) && !out.some((o) => o.es === w)) out.push({ es: w, en: '', kind: 'api-es' });
  });
  return out;
}
export async function lookupMeaning(es) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    try {
      const d = await fetchJson('https://en.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(es), ctrl);
      const entries = (d && d.es) || [];
      const verb = entries.find((e) => /verb/i.test(e.partOfSpeech || '')) || entries[0];
      const def = verb && verb.definitions && verb.definitions[0] && verb.definitions[0].definition;
      if (def) {
        let t = String(def).replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/g, ' ').trim();
        t = t.split(/[;:(]/)[0].trim().replace(/,.*$/, '').trim();
        if (t && t.length <= 40) return /^to\s/i.test(t) ? t.toLowerCase() : 'to ' + t.toLowerCase();
      }
    } catch (error) {}
    const d2 = await fetchJson('https://api.mymemory.translated.net/get?langpair=es|en&q=' + encodeURIComponent(es), ctrl);
    const t2 = d2 && d2.responseData && d2.responseData.translatedText;
    if (t2) {
      const w = String(t2).trim().toLowerCase().replace(/[.!?]+$/g, '');
      if (w && w.length <= 40) return /^to\s/.test(w) ? w : 'to ' + w;
    }
  } catch (error) {
  } finally {
    clearTimeout(timer);
  }
  return '';
}
export const englishKey = (row) => plain(row[1]).replace(/^to\s+/, '');
