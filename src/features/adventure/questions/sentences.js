// From a pattern to every sentence it can make, with the wrong answers that go with it.

import { isLatin, whenRegionChanges } from '../../../core/region.js';
import { chOnce, chPick, chShuffle } from '../../../core/text.js';
import { CH_HELPER_VERB } from '../../../core/verb-class.js';
import { chAdjForms } from '../../../core/word-items.js';
import { DEFAULT_ADJECTIVE_CATEGORIES } from '../../../data/adjectives.js';
import { DEFAULT_NOUN_CATEGORIES } from '../../../data/nouns.js';
import { CH_SENTENCES } from '../../../data/sentences.js';
import { CH_DETS, CH_FEM_EL, CH_YOU_TAGS, chDetFor, chLex, chLexCache, chPeers, chPluralEn, chPluralEs } from './words.js';

// "N,M=a,b|c,d; Q=x|y" -> every combination, as { N, M, Q }
function chSlotRows(text) {
  return (text || '').split(';').map((t) => t.trim()).filter(Boolean).reduce((rows, group) => {
    const [names, values] = group.split('='), keys = names.split(',');
    const list = values.split('|').map((v) => Object.fromEntries(v.split(',').map((x, i) => [keys[i], x])));
    return rows.flatMap((r) => list.map((v) => Object.assign({}, r, v)));
  }, [{}]);
}
// Fills the slots of a Spanish or an English text.
function chFill(text, row, es, listed) {
  return text.replace(/\{([^}]+)\}/g, (_, tok) => {
    let m;
    if ((m = /^(\p{L}+)\/(\p{L}+)$/u.exec(tok))) return m[isLatin() || listed ? 1 : 2]; // {in Latin America/in Spain}
    if ((m = /^(\p{L}+):(\p{Lu})(s?)$/u.exec(tok))) return chDetFor(m[1], chLex(row[m[2]], listed), !!m[3]);
    if ((m = /^(\p{Lu})~(\p{Lu}|f|mp|fp)(s?)$/u.exec(tok))) {
      const forms = chAdjForms(chLex(row[m[1]], listed).es);
      if (m[2].length > 1 || m[2] === 'f') return forms[{ f: 1, mp: 2, fp: 3 }[m[2]]];
      const x = chLex(row[m[2]], listed);
      return forms[(x.f ? 1 : 0) + (m[3] || x.many ? 2 : 0)];
    }
    m = /^(?:(\p{L}+) )?(\p{Lu})(s?)$/u.exec(tok);
    // W stands for words as they are: "la ciudad:the city"
    const x = m[2] === 'W' ? { es: row.W.split(':')[0], en: [row.W.split(':')[1]] } : chLex(row[m[2]], listed), many = !!m[3];
    if (!es) {
      const all = x.en.map((w) => (many && !x.many ? chPluralEn(w) : w));
      return all.length > 1 ? `(${all.join('|')})` : all[0]; // each meaning is right
    }
    const w = many && !x.many ? chPluralEs(x.es) : x.es;
    if (!m[1]) return w;
    let det = chDetFor(m[1], x, many);
    if (CH_FEM_EL.includes(x.es) && !many && (det === 'la' || det === 'una')) det = det === 'la' ? 'el' : 'un';
    return `${det} ${w}`;
  });
}
// Every way to read a text with (a|b), [left out] and <shown, may be left out>. The first is the one to teach.
function chReadings(text) {
  const m = /\(([^()]*)\)/.exec(text);
  if (m) return m[1].split('|').flatMap((o) => chReadings(text.slice(0, m.index) + o + text.slice(m.index + m[0].length)));
  const o = /\[([^[\]]*)\]|<([^<>]*)>/.exec(text);
  if (!o) return [text];
  const put = (w) => chReadings(text.slice(0, o.index) + w + text.slice(o.index + o[0].length));
  return o[1] !== undefined ? put('').concat(put(o[1])) : put(o[2]).concat(put(''));
}
const chTidyEs = (t) => t.replace(/\s+/g, ' ').replace(/\s+([?!.,])/g, '$1').replace(/([¿¡])\s+/g, '$1').trim()
  .replace(/(^|\s)a el(?=\s)/g, '$1al').replace(/(^|\s)de el(?=\s)/g, '$1del')
  .replace(/(^|\s)y(?= h?i(?!e))/gi, '$1e').replace(/(^|\s)o(?= h?o)/gi, '$1u');
const chTidyEn = (t) => t.replace(/\s+/g, ' ').replace(/\s+([?!.,])/g, '$1').trim().replace(/\ba(?= (?:[aeio]|u(?!ni))(?!ne\b))/gi, (x) => (x === 'A' ? 'An' : 'an'));
// The tiles of a sentence: its words, without punctuation, small letters except names.
const CH_NAMES = /^(I|Luna|Moon|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December|Spanish|English|Italian|German|French|Chinese|Japanese)$/;
const chTilesOf = (t) => t.split(/(?<=[?!.]) /).flatMap((part) => part.replace(/[¿?¡!.,]/g, '').split(' ').filter(Boolean).map((w, i) => (i || CH_NAMES.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1))));
// Which verb a word belongs to, to offer its other forms: "tengo" -> [{ inf, track, i }]
let chFormIndex = null;
const CH_SENT_TRACKS = ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'subjuntivo', 'imperativo_aff'];
function chVerbOf(word) {
  if (!chFormIndex) {
    chFormIndex = new Map();
    CH_SENT_TRACKS.forEach((track) => chPeers(track).forEach((p) => p.forms.forEach((f, i) => {
      if (f[0].includes(' ')) return;
      if (!chFormIndex.has(f[0])) chFormIndex.set(f[0], []);
      chFormIndex.get(f[0]).push({ p, track, i });
    })));
  }
  return chFormIndex.get(word) || [];
}
const CH_EN_SWAP = { have: ['has'], has: ['have'], is: ['are'], are: ['is'], am: ['is'], was: ['is'], were: ['was'], will: ['would'], would: ['will'], had: ['have'], my: ['your'], your: ['my'], our: ['your'], his: ['my'], her: ['my'], their: ['my'], this: ['those'], that: ['these'], these: ['that'], those: ['this'], in: ['with'], on: ['with'], with: ['without'], without: ['with'], and: ['or'], or: ['and'], but: ['or'], because: ['but'], a: ['the'], an: ['the'], i: ['she'], he: ['we'], she: ['they'], we: ['I'], they: ['he'], me: ['them'], him: ['us'], us: ['me'], it: ['me'], them: ['me'], who: ['where'], where: ['who'], when: ['why'], what: ['who'], to: ['for'], from: ['to'], not: ['never'], very: ['more'], want: ['wants'], wants: ['want'], go: ['goes'], went: ['goes'], see: ['sees'], sees: ['see'], do: ['does'], does: ['do'], says: ['say'], saw: ['sees'], there: ['here'], here: ['there'] };
const CH_EN_VERBISH = /^(have|has|is|are|am|was|were|will|would|had|wants?|goe?s?|went|sees?|saw|do|does|says)$/i;
// Wrong words for a sentence, the most telling first (only one or two are used): the other gender or number, another person of the verb, another word of the
// same kind. Words that would also be right are taken out by CH.makeTiles.
function chSentenceWrong(tiles, row, es, you) {
  const out = [], lex = Object.keys(row).filter((k) => k !== 'W').map((k) => chLex(row[k])).filter(Boolean);
  const others = (x) => [...chLexCache.values()].filter((o) => o.adj === x.adj && o.noun === x.noun && !lex.some((l) => l.es === o.es || l.en.some((e) => o.en.includes(e))) && !/ /.test(o.es + o.en[0]));
  const near = lex.filter((x) => !x.plain).map((x) => {
    // from the same word list, so it fits the picture
    const cat = DEFAULT_NOUN_CATEGORIES.map((c) => c.nouns).concat(DEFAULT_ADJECTIVE_CATEGORIES.map((c) => c.adjectives)).find((l) => l.some((e) => e[1] === x.listed));
    const pool = others(x).filter((o) => cat && cat.some((e) => e[1] === o.listed));
    return pool.length ? chPick(pool) : null;
  }).filter(Boolean);
  const has = tiles.map((w) => w.toLowerCase()), fresh = (list) => chOnce(list).filter((w) => w && !has.includes(w.toLowerCase()));
  if (!es) {
    // first another form of the verb, then a word from the same list, then little words
    const verbs = [], small = [];
    tiles.forEach((w) => (CH_EN_SWAP[w.toLowerCase()] || []).forEach((x) => (CH_EN_VERBISH.test(w) ? verbs : small).push(x)));
    return fresh([...chShuffle(verbs).slice(0, 1), ...chShuffle([...near.map((o) => o.en[0]).slice(0, 1), ...chShuffle(small).slice(0, 1)]), ...chShuffle(small.concat(verbs)), ...chShuffle(['I', 'we', 'they', 'he'])]);
  }
  const forms = [];
  tiles.forEach((w) => {
    const low = w.toLowerCase(), kin = CH_DETS.find((k) => k.includes(low));
    if (kin && !['lo', 'su', 'sus'].includes(low)) {
      const at = kin.indexOf(low), flip = kin[at % 2 ? at - 1 : at + 1], many = kin[(at + 2) % 4];
      if (flip && flip !== low) out.push(flip);
      else if (many && many !== low) out.push(many);
    }
    const adj = lex.find((x) => x.adj && chAdjForms(x.es).includes(low));
    if (adj) {
      const f = chAdjForms(adj.es), at = f.indexOf(low);
      out.push(f[at % 2 ? at - 1 : at + 1] !== low ? f[at % 2 ? at - 1 : at + 1] : f[(at + 2) % 4]);
    }
    const v = chVerbOf(low)[0];
    if (v && !kin) {
      // another person; beside a "you" never the form of another "you"
      const people = [0, 1, 2, 3, 4, 5].filter((i) => i !== v.i && v.p.forms[i] && v.p.forms[i][0] !== low && !v.p.forms[i][0].includes(' ') && (!you || ![1, 2, 4, 5].includes(i)) && i !== 4);
      if (people.length) forms.push(v.p.forms[chPick(people)][0]);
    }
  });
  // first another person of the verb, then the wrong gender or number, or a word from the same list
  const best = fresh([...chShuffle(forms).slice(0, 1), ...chShuffle([...chShuffle(out).slice(0, 1), ...near.map((o) => o.es).slice(0, 1)]), ...forms, ...out, ...near.map((o) => o.es)]);
  // a short sentence: its verb in the infinitive, and little words it doesn't need
  return best.length > 3 ? best : fresh([...best, ...tiles.map((w) => chVerbOf(w.toLowerCase())[0]).filter((v) => v && v.p.row !== CH_HELPER_VERB).slice(0, 1).map((v) => v.p.row), ...chShuffle(['un', 'de', 'y']).slice(0, 2)]);
}
// All sentences of an integrated lesson, once each.
const chSentCache = {};
whenRegionChanges(() => Object.keys(chSentCache).forEach((k) => delete chSentCache[k]));
export function chSentences(mix) {
  if (chSentCache[mix]) return chSentCache[mix];
  const out = [];
  (CH_SENTENCES[mix] || []).forEach(([level, en, es, slots, opt], n) => {
    const o = opt || {}, list = (t) => (Array.isArray(t) ? t : [t]);
    if (o.latin && !isLatin()) return;
    chSlotRows(slots).forEach((row) => {
      const read = (t, lang) => chOnce(list(t).flatMap((x) => chReadings(chFill(x, row, lang))).map((x) => (lang ? chTidyEs(x) : chTidyEn(x))));
      const E = read(en, false), S = read(es, true), tags = o.you ? CH_YOU_TAGS[o.you] : [], named = chTidyEs(chReadings(chFill(list(es)[0], row, true, true))[0]); // its name never changes with the place
      const item = { id: `s:${mix.slice(4)}:${named.toLowerCase().replace(/[¿?¡!.,]/g, '').replace(/ /g, '_')}${o.you === 'f' ? ':f' : ''}`, inf: `${mix}/${n}`, kind: 'sentence', mix, level, late: !!o.late, tense: o.t || 'presente', en: E[0], es: S[0], all: { en: E, es: S }, row, you: o.you, dir: o.dir, groups: [] };
      item.build = (dir) => {
        const toEs = dir === 'en2es', text = toEs ? S : E, first = chTilesOf(text[0]);
        // "you" in English: the Spanish shows who is meant; "su" is his, her, their or your
        const said = !toEs && o.said ? read(o.said, false).map((t) => ({ words: chTilesOf(t), note: { key: 'say_asQuestion', args: [E[0]] } })) : [];
        return { prompt: toEs ? E[0] : S[0], tags: toEs ? tags : [], correct: first, show: text[0], asides: said, variants: text.slice(1).map(chTilesOf).concat(said.map((a) => a.words)), must: chSentenceWrong(first, row, toEs, o.you).map((w) => [w]), wrong: [], note: o.note ? { key: 'say_' + o.note, args: [], once: true } : null };
      };
      out.push(item);
    });
  });
  return (chSentCache[mix] = out);
}
