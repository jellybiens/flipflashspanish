// The words a lesson may ask for, and how they behave in a sentence: plurals, articles, the lexicon.

import { regionWord, whenRegionChanges } from '../../../core/region.js';
import { chVerbForms, chVerbRows } from '../../../core/verb-forms.js';
import { chConjItems } from '../../../core/verb-items.js';
import { chAdjForms, chPlain } from '../../../core/word-items.js';
import { DEFAULT_ADJECTIVE_CATEGORIES } from '../../../data/adjectives.js';
import { DEFAULT_NOUN_CATEGORIES } from '../../../data/nouns.js';
import { CH_PROG } from '../../../data/tense-progression.js';
import { CH_KIN, CH_NOUN_FIX } from '../../../data/word-notes.js';

// The next required lesson that is open and unfinished, in curriculum order.

// ---- Questions for a lesson ----
export const chItemCache = {};

export const chForgetItems = () => Object.keys(chItemCache).forEach((k) => delete chItemCache[k]);
whenRegionChanges(chForgetItems);
const chPeerCache = {};
export const chPeers = (tr) => chPeerCache[tr] || (chPeerCache[tr] = chVerbRows().map((r) => ({ row: r[0], src: r, forms: chVerbForms(tr, r) })));
// Wrong tiles come from verbs already met; in a grammar lesson, only from that lesson's verbs,
// so an irregular form never turns up before it has been taught.
export function chSelItems(tense, rows, allowedRows, rivals) {
  const track = CH_PROG.tenses[tense].track;
  return chConjItems(track, rows, chPeers(track), new Set(allowedRows.map((r) => r[0])), rivals, tense);
}
// Words a sentence may need that are not in the lists, or that say more than the list does.
const CH_WORD_EXTRA = { 'el hermano': 'brother', 'el niño': 'boy / child', 'los niños': 'children', 'los hermanos': 'siblings / brothers', 'los hijos': 'children / sons' };
export const CH_FEM_EL = ['agua', 'ave', 'aula', 'hambre', 'habla']; // feminine, but "el agua"
const CH_PLURAL_ES = { país: 'países', autobús: 'autobuses', paraguas: 'paraguas', examen: 'exámenes', lunes: 'lunes', miércoles: 'miércoles', viernes: 'viernes' };
const CH_PLURAL_EN = { child: 'children', man: 'men', woman: 'women', person: 'people', foot: 'feet', wife: 'wives', knife: 'knives', sheep: 'sheep', tomato: 'tomatoes', potato: 'potatoes' };
export const chPluralEn = (w) => CH_PLURAL_EN[w] || (/(s|x|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /f$/.test(w) ? w.slice(0, -1) + 'ves' : w + 's');
export const CH_DETS = [['cuánto', 'cuánta', 'cuántos', 'cuántas']].concat(CH_KIN, [['mi', 'mi', 'mis', 'mis'], ['tu', 'tu', 'tus', 'tus'], ['su', 'su', 'sus', 'sus'], ['lo', 'la', 'los', 'las']]);
export const CH_YOU_TAGS = { i: ['informal', 'singular'], f: ['formal', 'singular'] };
// A word for a slot: { es, en: [meanings], f: feminine, many: plural by itself, adj }
export let chLexCache = null;
whenRegionChanges(() => (chLexCache = null));
// listed: the word as the list has it, which the names of the sentences are made of, whatever is said here
export function chLex(word, listed) {
  if (!chLexCache) {
    chLexCache = new Map();
    const add = (es, en, adj) => {
      if (chLexCache.has(es)) return;
      const read = (said) => {
        const m = /^(el|la|los|las) (.+)$/.exec(said), w = m ? m[2] : said;
        return { es: w, listed: es, en: chPlain(en).alts, f: !!m && (m[1] === 'la' || m[1] === 'las' || CH_FEM_EL.includes(w)), many: !!m && m[1].length === 3, adj, noun: !!m };
      };
      const entry = read(es), here = regionWord(en, es) || ((CH_NOUN_FIX[`${en}|${es}`] || {}).es || [])[0];
      chLexCache.set(es, here ? { ...read(here), plainly: entry } : entry);
    };
    Object.keys(CH_WORD_EXTRA).forEach((es) => add(es, CH_WORD_EXTRA[es]));
    // the lists as they came with the app, so a sentence never depends on what someone has edited
    DEFAULT_NOUN_CATEGORIES.forEach((c) => c.nouns.forEach((e) => add(e[1], e[0])));
    DEFAULT_ADJECTIVE_CATEGORIES.forEach((c) => c.adjectives.forEach((e) => add(e[1], e[0], true)));
  }
  const at = word.indexOf(':');
  const find = (w) => ((x) => (listed && x && x.plainly) || x)(chLexCache.get(w));
  if (at < 0) return find(word) || null;
  const known = find(word.slice(0, at)); // "la cocina:kitchen", "frío:cold"
  return Object.assign({ f: false, many: false, noun: false, plain: !known }, known, { es: known ? known.es : word.slice(0, at), en: [word.slice(at + 1)] });
}
export const chPluralEs = (w) => CH_PLURAL_ES[w] || chAdjForms(w)[2];
export const chDetFor = (det, x, many) => (CH_DETS.find((k) => k.includes(det)) || [])[(x.f ? 1 : 0) + (many || x.many ? 2 : 0)];
