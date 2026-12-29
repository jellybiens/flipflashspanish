// What is worth remembering, said after an answer.

import { CH_KIN, CH_WORD_NOTE } from '../data/word-notes.js';
import { chOnce } from './text.js';
import { chAdjForms, chKin } from './word-items.js';

// ---- What to remember, said after the answer ----
// Shown in a window that waits to be closed (chShowNote), and never against the clock.
// Returns { key, args } (see CH_S) or null: another meaning that is right as well, or the form that goes
// with the other gender. For adjectives only once per session; the rule is the same for all of them.
// Never the same thing twice in a session; a rule (`once`) only one time, whatever word it comes with.
// Of a list the first that was not said yet.
export function chOnceNote(s, notes) {
  s.noted = s.noted || new Set();
  for (const note of [notes].flat().filter(Boolean)) {
    const id = note.once ? note.key : note.key + (note.about || JSON.stringify(note.args));
    if (!s.noted.has(id)) return s.noted.add(id), note;
  }
  return null;
}
// One name for each thing that is explained, for "Don't show this reminder again": it stands for the point that is
// made, not for the word or the wording. These names are stored in the settings, so they never change.
const CH_REMINDERS = { noteFem: 'gender-forms', noteMasc: 'gender-forms', noteWomen: 'gender-groups', noteMixed: 'gender-groups', noteBoth: 'gender-article', noteMany: 'number-forms', noteOne: 'number-forms', noteThe: 'articles-the', noteNoName: 'neuter-forms', noteAlso: 'other-translations', noteMeans: 'other-translations', say_asQuestion: 'question-form' };
export const chReminderId = (note) => CH_REMINDERS[note.key] || note.key.replace(/^say_/, 'rule-');
// A Spanish word was put into English with one of its meanings: these are the others.
export function chOtherMeanings(item) {
  const more = item.way === 'some' || item.wrongTiers ? [] : (item.alts || []).filter((x) => x !== item.en);
  return more.length ? { key: 'noteMeans', args: [item.es, more.slice(0, 3)], about: item.id } : null;
}
export function chLearnNote(item, dir, given, variants, s) {
  if (item.kind === 'grammar') {
    if (item.groups[0] === 'articles' && CH_KIN[0].includes(item.es)) return { key: 'noteThe', args: [], once: true };
    const [key, ...args] = (['possessives', 'demonstratives'].includes(item.groups[0]) && CH_WORD_NOTE[item.es]) || [];
    if (key) return { key, args };
    const kin = chKin(item), set = CH_KIN.find((k) => k.includes(item.es));
    if (kin.length && set) {
      const at = set.indexOf(item.es), other = set[at % 2 ? at - 1 : at + 1];
      if (!other) return null;
      if (/^(ell|nosotr|vosotr)/.test(item.es)) return { key: at % 2 ? 'noteMixed' : 'noteWomen', args: [other] };
      return { key: at % 2 ? 'noteMasc' : 'noteFem', args: [other] };
    }
  }
  if (item.kind === 'adjective') {
    const fem = chAdjForms(item.es)[1];
    if (s.adjNoted || fem === item.es) return null;
    s.adjNoted = true;
    return { key: 'noteFem', args: [fem] };
  }
  if (item.esAlts && item.esAlts.length > 1 && /^(el .*\|la|un .*\|una) /.test(item.esAlts.join('|'))) return { key: 'noteBoth', args: item.esAlts };
  if (item.way === 'some') return null; // "water" and "some water" are the same thing
  if (dir === 'es2en') return null; // see chOtherMeanings
  // another word with the same meaning ("el pez", "el pescado"), first the one used elsewhere ("el zumo")
  const more = chOnce((item.esAlts || []).concat(item.esAlso || [], variants)).filter((x) => x.toLowerCase() !== given.toLowerCase() && !(item.silent || []).includes(x));
  return more.length ? { key: 'noteAlso', args: [more.slice(0, 2)] } : null;
}
