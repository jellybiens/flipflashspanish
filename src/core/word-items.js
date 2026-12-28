// A word as something that can be asked: its meanings, its other forms, and which answers count as the same.

import {
  CH_A_FOR, CH_BARE, CH_CARD_EN, CH_GRAMMAR_NOTE, CH_KIN, CH_NOUN_FIX, CH_ONLY_THE, CH_PLAIN, CH_UNCOUNTED, CH_WORD_FIX,
} from '../data/word-notes.js';
import { regionEnglish, regionWord, saidHere, whenRegionChanges } from './region.js';
import { chArticle as chArticleOf, chNorm, chOnce, chWords } from './text.js';
import { adjectiveCategories, grammarCategories, nounCategories } from './words.js';

const chMeaningsOf = (text) => chOnce(text.split(' / ').map((x) => x.trim()).filter(Boolean));
export const chPlain = (en) => {
  let text, tags;
  if (Object.prototype.hasOwnProperty.call(CH_PLAIN, en)) [text, ...tags] = CH_PLAIN[en];
  else {
    tags = [];
    text = en.replace(/\s*\(([^)]*)\)/g, (_, note) => (CH_GRAMMAR_NOTE.test(note) || tags.push(note), '')).trim();
  }
  const alts = chMeaningsOf(text);
  return { en: alts[0], alts, tags };
};
const chFixOf = (kind, en, es) => (kind === 'noun' ? CH_NOUN_FIX : CH_WORD_FIX)[`${en}|${es}`] || {};
// The words of a list entry as a flashcard shows them.
export function chCardWords(kind, [en, es]) {
  return [regionEnglish(CH_CARD_EN[`${en}|${es}`] || en), regionWord(en, es) || (chFixOf(kind, en, es).es || [es])[0]];
}
// One word of a list as the adventure asks it: both languages with an article, or both without.
export function chWordItem(id, kind, [en, es], groups) {
  const fix = chFixOf(kind, en, es), here = regionWord(en, es);
  const p = chPlain(fix.en || regionEnglish(en));
  let forms = here ? [here] : fix.es || chBothArticles(es);
  let silent = []; // right as well, but not worth a word: "el lunes" for "Monday"
  if (kind === 'noun' && !fix.asIs && /^(el|la|los|las) /.test(forms[0])) {
    if ((CH_BARE.test(p.en) && !fix.the) || fix.bare) (silent = forms), (forms = chOnce(forms.map((x) => x.replace(/^(el|la|los|las) /, ''))));
    else p.alts = p.alts.map((x) => `the ${x}`);
    p.en = p.alts[0];
  }
  return Object.assign({ id, es: forms[0], esAlts: forms, esAlso: (here && !!chArticleOf(es) === !!chArticleOf(here) ? [es, ...(fix.es || [])] : []).concat(fix.also || [], silent).filter((x) => !forms.includes(x)), silent, groups, kind }, p, { both: chTogether(p.alts) });
}
// "el/la bebé" is two answers: "el bebé" and "la bebé".
const chBothArticles = (es) => (/^el\/la /.test(es) ? ['el', 'la'].map((a) => es.replace('el/la', a)) : [es]);
const chAn = (w) => (/^(?:hour|honest|heir)/i.test(w) || (/^[aeiou]/i.test(w) && !/^(?:uni(?!n|m)|use|euro|one\b)/i.test(w)) ? 'an' : 'a');
// The ways to ask an item: 'the', and perhaps 'a' or 'some' (an uncounted noun).
export function chWaysOf(p) {
  if (p.kind !== 'noun' || !p.alts || !p.alts.every((x) => /^the /.test(x)) || !p.esAlts.every((x) => /^(el|la|los|las) /.test(x)) || CH_ONLY_THE.includes(p.es)) return [];
  return ['the', chUncounted(p) ? 'some' : 'a'];
}
const chUncounted = (p) => CH_UNCOUNTED.includes(p.es) || p.alts[0] === 'the grass'; // "la hierba" is also a herb
const chWayCache = new WeakMap();
export function chInWay(p, way) {
  if (way === 'the' || !chWaysOf(p).includes(way)) return p;
  const made = chWayCache.get(p);
  if (made) return made;
  const many = /^l[oa]s /.test(p.es) && p.es !== 'los grandes almacenes', bare = p.alts.map((x) => x.slice(4));
  const put = (es) => es.replace(/^(el|la|los|las) /, (_, a) => (way === 'some' ? '' : CH_A_FOR[a] + ' '));
  const out = Object.assign({}, p, { way, es: put(p.es), esAlts: p.esAlts.map(put), esAlso: (p.esAlso || []).map(put), alts: way === 'some' ? bare.flatMap((x) => [x, `some ${x}`]) : bare.map((x) => `${many ? 'some' : chAn(x)} ${x}`) });
  out.en = out.alts[0];
  out.both = way === 'some' || new Set(out.alts.map((x) => x.split(' ')[0])).size > 1 ? out.en : chTogether(out.alts);
  chWayCache.set(p, out);
  return out;
}
// "water" or "some water", in turn; each is right for the other.
export function chSomeOf(p) {
  const it = chInWay(p, 'some'), alts = Math.random() < 0.5 ? it.alts : it.alts.slice().reverse();
  return Object.assign({}, it, { alts, en: alts[0], both: alts[0] });
}
// The article that would be wrong here, so that the choice between "the" and "a" is a real one.
export function chOtherArticle(p, way, side) {
  const def = /^(el|la|los|las) /.exec(p.es);
  if (side === 'es') return way === 'the' ? CH_A_FOR[def[1]] : def[1];
  return way !== 'the' ? 'the' : chUncounted(p) || (def[1].length === 3 && p.es !== 'los grandes almacenes') ? 'some' : chAn(p.alts[0].slice(4));
}
export const chAltsOf = (p) => p.alts || chMeaningsOf(p.en);
// Two meanings as one: "to say/tell", "the test/quiz", "of/from the". What they share is said once. Of three
// or more, or when it would get long, only the first.
export function chTogether(alts) {
  if (alts.length !== 2) return alts[0];
  const [a, b] = alts.map((x) => x.split(' '));
  let i = 0, j = 0;
  while (i < Math.min(a.length, b.length) - 1 && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - 1 - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const mid = (w) => w.slice(i, w.length - j).join(' '), out = [...a.slice(0, i), `${mid(a)}/${mid(b)}`, ...a.slice(a.length - j)].join(' ');
  return out.length > 26 ? alts[0] : out;
}
// The same as tiles: the two meanings are one of them, whatever is around them stands alone.
export function chTogetherTiles(p) {
  const alts = chAltsOf(p), text = p.both || alts[0];
  if (alts.length !== 2 || text === alts[0]) return chWords(text);
  const at = text.indexOf('/'), [a, b] = alts.map((x) => x.split(' '));
  let i = 0, j = 0;
  while (i < Math.min(a.length, b.length) - 1 && a[i] === b[i]) i++;
  while (j < Math.min(a.length, b.length) - 1 - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return at < 0 ? chWords(text) : [...a.slice(0, i), `${a.slice(i, a.length - j).join(' ')}/${b.slice(i, b.length - j).join(' ')}`, ...a.slice(a.length - j)];
}
// An adjective in its four forms: alto, alta, altos, altas; grande, grande, grandes, grandes.
export function chAdjForms(es) {
  if (es === 'gratis' || /^de /.test(es)) return [es, es, es, es]; // "de pie", "de plástico"
  if (es === 'joven') return [es, es, 'jóvenes', 'jóvenes'];
  if (es === 'cualquiera') return [es, es, 'cualesquiera', 'cualesquiera'];
  if (es === 'varios') return [es, 'varias', es, 'varias'];
  const plural = (w) => (/[aeiouáéó]$/.test(w) ? w + 's' : /z$/.test(w) ? w.slice(0, -1) + 'ces' : chBareEnd(w) + 'es');
  let f = es;
  if (/o$/.test(es)) f = es.slice(0, -1) + 'a';
  else if (/[áéíó][sn]$/.test(es)) f = chBareEnd(es) + 'a'; // inglés, alemán
  else if (es === 'español') f = 'española';
  return [es, f, plural(es), plural(f)];
}
// inglés -> ingles-, alemán -> aleman-: the accent goes once a syllable is added. "fácil" keeps its own.
const chBareEnd = (w) => (/[áéíó][sn]$/.test(w) ? w.slice(0, -2) + { á: 'a', é: 'e', í: 'i', ó: 'o' }[w.slice(-2, -1)] + w.slice(-1) : w);
// The other forms of an item's Spanish that are just as right, as [text, 'm' | 'f'].
const chKinCache = new Map();
whenRegionChanges(() => chKinCache.clear());
export function chKin(p) {
  if (!p.es || !['grammar', 'adjective'].includes(p.kind)) return [];
  if (chKinCache.has(p.id)) return chKinCache.get(p.id);
  let set = p.kind === 'adjective' ? chAdjForms(p.es) : CH_KIN.find((k) => k.includes(p.es)) || [p.es];
  // "la" and "los" are articles here, but also object pronouns ("her", "them"), which stay in their number.
  if (p.groups && p.groups[0] === 'object') set = ['los', 'las'].includes(p.es) ? ['', '', 'los', 'las'] : [p.es];
  const at = set.indexOf(p.es);
  if (set.length === 4 && set.every(Boolean) && CH_KIN[0].includes(p.es)) return set.filter((w) => w !== p.es).map((w) => [w, 'm']); // "the" is any of the four
  const many = /^(these|those)\b/.test(p.en) || at > 1;
  const one = /^(a|this|that)\b/.test(p.en);
  const out = set.map((w, i) => [w, i % 2 ? 'f' : 'm', i > 1]).filter(([w, , pl], i) => w && i !== at && w !== p.es && (many ? pl : one ? !pl : true));
  const list = out.filter(([w], i) => out.findIndex((o) => o[0] === w) === i);
  chKinCache.set(p.id, list);
  return list;
}
export const chSameKin = (a, b) => a.es !== b.es && CH_KIN.some((k) => k.includes(a.es) && k.includes(b.es));

// Whether `p` is also a right answer to the question `item`. English to Spanish: it has the meaning that
// is asked, for the same person. Spanish to English: the same Spanish word.
export const chSameTags = (a, b) => (a.tags || []).join() === (b.tags || []).join();
export const chShare = (a, b) => chAltsOf(a).some((x) => chAltsOf(b).some((y) => chNorm(x) === chNorm(y)));
// The grammar words without those that nobody uses here.
export const grammarHere = () => grammarCategories.map((c) => ({ ...c, words: c.words.filter((e) => saidHere(e[1])) }));
export const CH_DECKS = {
  nouns: { cats: () => nounCategories, field: 'nouns', kind: 'noun' },
  adjectives: { cats: () => adjectiveCategories, field: 'adjectives', kind: 'adjective' },
  grammar: { cats: () => grammarHere(), field: 'words', kind: 'grammar' },
};
