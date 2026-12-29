// English for verb forms: "She has", "We will speak", "Don't go!".

import { CH_EN_DOUBLE, CH_EN_IRREG, CH_THIRD_ONLY, CH_VERB_MEANING } from '../data/english-verbs.js';
import { CH_AUX } from './persons.js';
import { isLatin } from './region.js';
import { chCap } from './text.js';
import { chTurns } from './word-items.js';
import { verbs } from './words.js';

const chMeaning = (row) => {
  const m = CH_VERB_MEANING[row[0]];
  return m && m[0] === row[1] ? m[1] : row[1];
};
export function chEnParts(row) {
  const gloss = chMeaning(row);
  const qualMatch = /\(([^)]*)\)/.exec(gloss);
  let qual = qualMatch ? qualMatch[1] : '';
  if (row[0] === 'haber') qual = 'auxiliary';
  if (row[0] === 'gustar') qual = 'gustar';
  // Every meaning is kept ("to make / to do"): one entry per meaning.
  let alts = gloss
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(' / ')
    .map((a) => a.replace(/^to /, '').trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .map((phrase) => {
      const words = phrase.split(' ');
      return { head: words[0], rest: words.slice(1).join(' ') };
    });
  // "can" is said wherever English has it (I can, I could); elsewhere "be able to" (I will be able to).
  alts.forEach((a) => (a.modal = a.head === 'can'));
  if (row[0] === 'gustar') alts = [{ head: 'please', rest: '', modal: false }];
  return { alts, qual };
}
export function chEnForm(head, kind) {
  if (head === 'can') return kind === '3' ? 'can' : 'could';
  const irr = CH_EN_IRREG[head];
  if (kind === 'past') return irr ? irr[0] : /e$/.test(head) ? head + 'd' : /[^aeiou]y$/.test(head) ? head.slice(0, -1) + 'ied' : head + 'ed';
  if (kind === 'pp') return irr ? irr[1] : chEnForm(head, 'past');
  if (kind === 'ger') {
    if (head === 'be') return 'being';
    if (/ie$/.test(head)) return head.slice(0, -2) + 'ying';
    if (CH_EN_DOUBLE.includes(head)) return head + head.slice(-1) + 'ing';
    if (/[^eo]e$/.test(head)) return head.slice(0, -1) + 'ing';
    return head + 'ing';
  }
  // third person singular
  if (head === 'be') return 'is';
  if (head === 'have') return 'has';
  if (head === 'go') return 'goes';
  if (head === 'do') return 'does';
  if (/(s|sh|ch|x|z)$/.test(head)) return head + 'es';
  if (/[^aeiou]y$/.test(head)) return head.slice(0, -1) + 'ies';
  return head + 's';
}
// [English subject, agreement, tags, Spanish pronouns that fit]. English says "you" for all four;
// the tags, shown as badges, say which one is meant.
const CH_EN_SUBJECTS = [
  [['I', 'I', [], ['yo']]],
  [['you', 'pl', ['informal', 'singular'], ['t\u00fa']]],
  [['he', '3', [], ['\u00e9l']], ['she', '3', [], ['ella']], ['you', 'pl', ['formal', 'singular'], ['usted']]],
  [['we', 'pl', [], ['nosotros', 'nosotras']]],
  [['you', 'pl', ['informal', 'plural'], ['vosotros', 'vosotras']]],
  [['they', 'pl', [], ['ellos', 'ellas']], ['you', 'pl', ['formal', 'plural'], ['ustedes']]],
];
const CH_EN_OBJECT = { I: 'me', you: 'you', he: 'him', she: 'her', we: 'us', they: 'them', it: 'it' };
const CH_EN_OWN = { I: 'my', you: 'your', he: 'his', she: 'her', we: 'our', they: 'their', it: 'its' }; // "to comb one\u2019s hair"
const CH_EN_IMP_TAG = [['informal', 'singular'], ['formal', 'singular'], [], ['informal', 'plural'], ['formal', 'plural']];
// How a tense is said in English: the words before the verb, the form of the verb, and whether it is
// an infinitive ("used" + "to speak"). `agree`: 'I', '3' (he, she) or 'pl' (you, we, they).
function chEnSaid(track, subj, agree) {
  const be = agree === 'I' ? 'am' : agree === '3' ? 'is' : 'are';
  const as = (kind) => (h) => chEnForm(h, kind);
  switch (track) {
    case 'presente': return { pre: [subj], verb: (h) => (h === 'be' ? be : agree === '3' ? chEnForm(h, '3') : h) };
    case 'preterito': return { pre: [subj], verb: (h) => (h === 'be' ? (agree === 'pl' ? 'were' : 'was') : chEnForm(h, 'past')) };
    case 'futuro': return { pre: [subj, 'will'] };
    case 'condicional': return { pre: [subj, 'would'] };
    case 'perfecto': return { pre: [subj, agree === '3' ? 'has' : 'have'], verb: as('pp') };
    case 'pluscuamperfecto': return { pre: [subj, 'had'], verb: as('pp') };
    case 'futuro_perfecto': return { pre: [subj, 'will', 'have'], verb: as('pp') };
    case 'condicional_compuesto': return { pre: [subj, 'would', 'have'], verb: as('pp') };
    case 'gerundio': return { pre: [subj, be], verb: as('ger') };
    case 'proximo': return { pre: [subj, be, 'going'], to: true };
    case 'subjuntivo': return { pre: ['Ana', 'wants', CH_EN_OBJECT[subj]], to: true };
    case 'participio': return { pre: [], verb: as('pp') };
    default: return { pre: [subj, 'used'], to: true }; // imperfecto
  }
}
// One entry per way of saying the form in English. Several when the same Spanish form serves several
// pronouns ("He has" / "She has" / "You have").
//   main   the sentence, with the first meaning of the verb ("I do")
//   ask    the sentences that may be asked, one meaning each ("I do", "I make"): see chAskable
//   tiles  every meaning as word tiles: ['I', 'do'], ['I', 'make']. All are right.
//          The verb and what belongs to it is one tile ("looks for", "to speak").
//   gloss  the same meanings as infinitives: 'to do', 'to make'
//   who    the tile that says who ("I", "me"), if there is one
export function chEnglish(track, row, index) {
  const parts = chEnParts(row), qual = parts.qual;
  const modal = ['presente', 'preterito', 'imperfecto'].includes(track), able = parts.alts.some((a) => a.modal);
  const alts = able ? parts.alts.filter((a) => a.modal === modal) : parts.alts;
  const q = qual === 'auxiliary' || CH_AUX[track] ? 'auxiliary' : ''; // other notes in the list are for the learner's own use, not for a question
  /** @param {{ pre: string[], verb?: (h: any) => any, to?: boolean }} said */
  const entry = ({ pre, verb = (h) => h, to }, tag, pron, end = '', who = 'you') => {
    const tags = isLatin() && tag.includes('plural') ? ['plural'] : tag; // there "ustedes" is for friends as well

    if (able && track === 'imperfecto') (pre = pre.slice(0, -1)), (to = false), (verb = () => 'could'); // "I could", not "I used to can"
    const each = new Map(); // what is said -> its infinitive
    alts.forEach((a) => {
      const text = [verb(a.head), a.rest.replace('one\u2019s', CH_EN_OWN[who])].filter(Boolean).join(' ');
      if (!each.has(text)) each.set(text, ['to', a.head, a.rest].filter(Boolean).join(' '));
    });
    const tiles = [...each.keys()].map((v) => [...pre, (to ? 'to ' : '') + v]), gloss = [...each.values()], may = chAskable(row, gloss);
    const whole = tiles.map((words) => chCap(words.join(' ')) + end);
    return { main: whole[0], ask: whole.filter((_, i) => may.includes(gloss[i])), tags: [...tags, q].filter(Boolean), pron, tiles, gloss };
  };
  if (track === 'participio') return [entry(chEnSaid(track), [], [])];
  if (track === 'imperativo_aff' || track === 'imperativo_neg') {
    const neg = track === 'imperativo_neg';
    const pre = index === 2 ? (neg ? ['let\u2019s', 'not'] : ['let\u2019s']) : neg ? ['don\u2019t'] : [];
    return [entry({ pre }, CH_EN_IMP_TAG[index], [], '!', index === 2 ? 'we' : 'you')];
  }
  const whom = CH_THIRD_ONLY.includes(row[0]) ? { 2: [['it', '3', [], []]], 5: [['they', 'pl', [], []]] }[index] : null; // "cuesta": it costs, no pronoun in Spanish
  return (whom || CH_EN_SUBJECTS[index]).map(([subj, agree, tag, pron]) => {
    const said = chEnSaid(track, subj, agree);
    return Object.assign(entry(said, tag, pron, '', subj), { who: track === 'subjuntivo' ? said.pre[2] : subj });
  });
}
// Meanings of a verb: "to make / to do" -> ['to make', 'to do']; a bracketed note becomes a small tag.
export function chGloss(row) {
  const gloss = chMeaning(row);
  const alts = gloss.replace(/\(.*?\)/g, '').split(' / ').map((a) => a.trim().replace(/\s+/g, ' ')).filter((a) => a && a !== 'can').map((a) => (/^to /.test(a) ? a : `to ${a}`)).map((a) => (a === 'to be able to' ? 'to be able' : a));
  return { alts, tag: row[0] === 'haber' ? 'auxiliary' : '' };
}
// Two verbs that share an English meaning can never be each other's wrong answer.
const chGlossCache = {};
const chMeanings = (row) => chGlossCache[row[0]] || (chGlossCache[row[0]] = new Set(chGloss(row).alts));
export const chSameMeaning = (a, b) => [...chMeanings(a)].some((m) => chMeanings(b).has(m));
// The meanings that may be asked for in English. What another verb means as well ("to leave": salir, dejar) is left
// to that one, or neither would be clear; if nothing else is left, the first will do.
export function chAskable(row, alts = chGloss(row).alts) {
  const own = chTurns(alts).filter((m) => !verbs.some((o) => o[0] !== row[0] && chMeanings(o).has(m)));
  return own.length ? own : alts.slice(0, 1);
}
// "hacer" was "to do" this time; it can also be "to make".
export function chMeansNote(row, given) {
  const more = chGloss(row).alts.filter((m) => m !== given);
  return more.length ? { key: 'noteMeans', args: [row[0], more.slice(0, 3)], about: row[0] } : null;
}
// Verbs that English doesn't tell apart. They never stand side by side (CH_RIVALS); what sets them apart is
// explained once, after an answer.
export const chVerbNote = (inf) => (/^(ser|estar)$/.test(inf) ? { key: 'say_serEstar', args: [], once: true } : /^(saber|conocer)$/.test(inf) ? { key: 'say_saberConocer', args: [], once: true } : null);
// Tenses English can swap when it translates: "he hablado" may be "I spoke", "hablo" "I am speaking".
export const CH_EN_BLUR = { presente: ['gerundio', 'proximo', 'futuro'], imperfecto: ['preterito', 'gerundio'], perfecto: ['preterito'] };
