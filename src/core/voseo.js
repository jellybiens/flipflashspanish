// "Vos", the other way to say "tú" in parts of Latin America. Only its present and its affirmative command have
// endings of their own, taken from the infinitive (hablar: hablás, hablá); everywhere else it goes with the forms of "tú".

import { chForm } from './persons.js';
import { isLatin } from './region.js';

const OWN = { // these don't follow the infinitive
  presente: { ser: 'sos', ir: 'vas', haber: 'has', dar: 'das', ver: 'ves' },
  imperativo: { ser: 'sé', ir: 'andá', dar: 'da', ver: 've' },
};
const ACCENT = { a: 'á', e: 'é', i: 'í', í: 'í' };

// "*" in front marks an irregular form, as in the verb lists.
export function vosPresent(inf) {
  if (OWN.presente[inf]) return `*${OWN.presente[inf]}`;
  const own = inf.replace(/se$/, ''), form = `${own.slice(0, -2)}${ACCENT[own.at(-2)]}s`;
  return own === inf ? form : `te ${form}`;
}
export function vosCommand(inf) {
  if (OWN.imperativo[inf]) return `*${OWN.imperativo[inf]}`;
  const own = inf.replace(/se$/, '');
  return own === inf ? `${own.slice(0, -2)}${ACCENT[own.at(-2)]}` : `${own.slice(0, -1)}te`; // sentate: no accent needed
}
// What "vos" says where "tú" says `text`, or '' in Spain.
export function vosFor(track, inf, text) {
  if (!isLatin()) return '';
  return track === 'presente' ? chForm(vosPresent(inf)) : track === 'imperativo_aff' ? chForm(vosCommand(inf)) : text;
}
