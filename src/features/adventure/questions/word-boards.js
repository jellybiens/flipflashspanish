// Words by category, with progress for each.

import { whenRegionChanges } from '../../../core/region.js';
import { CH_DECKS, chWordItem } from '../../../core/word-items.js';
import { CH_ORDER } from '../../../data/verb-order.js';
import { chDoneSet } from '../save.js';

// ---- Words (nouns, adjectives, grammar), by category. Progress is saved per category. ----
const chCatCache = {};
whenRegionChanges(() => Object.keys(chCatCache).forEach((k) => delete chCatCache[k]));
export const chCategories = (deck) => chCatCache[deck] || (chCatCache[deck] = chReadCategories(deck));
function chReadCategories(deck) {
  const cfg = CH_DECKS[deck];
  const cats = cfg.cats();
  const rank = (c) => {
    const i = CH_ORDER[deck].indexOf(c.key);
    return i < 0 ? 1000 : i;
  };
  const sorted = cats.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]);
  return sorted.map((c) => {
    const seen = new Set();
    const items = [];
    c[cfg.field].forEach((e) => {
      const id = `${cfg.kind}:${e[0]}|${e[1]}`;
      if (seen.has(id)) return;
      seen.add(id);
      items.push(Object.assign(chWordItem(id, cfg.kind, e, [c.key]), { cat: [deck, c.key] }));
    });
    return { key: c.key, title: c.title, emoji: c.emoji, items };
  });
}
export function chCatProgress(deck, cat) {
  const done = new Set(chDoneSet(deck, cat.key));
  const n = cat.items.filter((i) => done.has(i.id)).length;
  return { done: n, total: cat.items.length, complete: cat.items.length > 0 && n >= cat.items.length };
}
// Answer mode for word categories. Verb lessons set their own (see CH_IMMEDIATE).
const CH_MODES = { wordImmediateFrom: 28 }; // the less common categories, from the 29th on
export function chAnswerMode(deck, key) {
  const at = chCategories(deck).findIndex((c) => c.key === key);
  return at >= 0 && at >= CH_MODES.wordImmediateFrom ? 'immediate' : 'build';
}
