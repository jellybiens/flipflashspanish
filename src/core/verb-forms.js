// Every form of a verb, tense by tense, and the verbs in the order they are taught.

import { CH_VERB_RANK } from '../data/verb-order.js';
import { CH_AUX, CH_ESTAR, CH_IMP_PERSONS, CH_IR, CH_PERSONS, CH_REFLEX, chForm } from './persons.js';
import { verbs, verbTenses } from './words.js';

let chVerbOrder = CH_VERB_RANK;

export const chUseVerbOrder = (rank) => (chVerbOrder = rank);
export function chVerbRows() {
  const rank = new Map();
  chVerbOrder.forEach((v, i) => rank.has(v) || rank.set(v, i));
  return verbs
    .map((r, i) => [r, rank.has(r[0]) ? rank.get(r[0]) : 1000 + i])
    .sort((a, b) => a[1] - b[1])
    .map((x) => x[0]);
}
// Every form of a verb in a track, as [text, person label] pairs.
export function chVerbForms(track, row) {
  const t = verbTenses[row[0]];
  if (track === 'presente') return row.slice(2, 8).map((f, i) => [chForm(f), CH_PERSONS[i]]);
  if (track === 'participio') return [[chForm(row[9]), 'past participle']];
  // Compound / periphrastic tenses: one form per person, as the words after the pronoun.
  // Reflexive verbs put their pronoun first: "me he convertido", "me estoy convirtiendo".
  const rx = (i) => (/se$/.test(row[0]) ? CH_REFLEX[i] + ' ' : '');
  if (CH_AUX[track]) return CH_AUX[track].map((h, i) => [`${rx(i)}${h} ${chForm(row[9])}`, CH_PERSONS[i]]);
  if (track === 'gerundio') {
    const ger = /se$/.test(row[0]) ? chForm(row[8]).replace(/se$/, '').replace('\u00e9ndo', 'endo').replace('\u00e1ndo', 'ando') : chForm(row[8]);
    return CH_ESTAR.map((h, i) => [`${rx(i)}${h} ${ger}`, CH_PERSONS[i]]);
  }
  // Present subjunctive: the same forms as the negative imperative (no hables -> que hables);
  // yo is always the same as \u00e9l / ella / usted.
  if (track === 'subjuntivo') {
    if (!t || !t.imperativo || !t.imperativo.negativo) return [];
    const n = t.imperativo.negativo.map(chForm);
    return [n[1].replace(/^se /, 'me '), n[0], n[1], n[2], n[3], n[4]].map((f, i) => [f, CH_PERSONS[i]]);
  }
  if (track === 'proximo') return CH_IR.map((h, i) => [`${h} a ${row[0]}`, CH_PERSONS[i]]);
  if (track === 'imperativo_aff' || track === 'imperativo_neg') {
    const mood = track === 'imperativo_aff' ? 'afirmativo' : 'negativo';
    if (!t || !t.imperativo || !t.imperativo[mood]) return [];
    return t.imperativo[mood].map((f, i) => [(mood === 'negativo' ? 'no ' : '') + chForm(f), CH_IMP_PERSONS[i]]);
  }
  if (!t || !t[track]) return [];
  return t[track].map((f, i) => [chForm(f), CH_PERSONS[i]]);
}
