// Which Spanish is practised: that of Spain or that of Latin America.

import { LATIN_ENGLISH, LATIN_EXAMPLES, ONLY_SPAIN, REGION_WORDS } from '../data/regions.js';

let latin = false;
const listeners = [];
export const isLatin = () => latin;
// For everything that remembers what it once worked out.
export const whenRegionChanges = (fn) => void listeners.push(fn);
export function useRegion(name) {
  const now = name === 'latin';
  if (now === latin) return;
  latin = now;
  listeners.forEach((fn) => fn());
}
// The word as it is said here, or '' where the list has it right.
export const regionWord = (en, es) => (REGION_WORDS[`${en}|${es}`] || [])[latin ? 1 : 0] || '';
export const saidHere = (es) => !(latin && ONLY_SPAIN.includes(es));
export const regionEnglish = (en) => (latin && LATIN_ENGLISH[en]) || en;
export const regionExample = (text) => (latin && text ? LATIN_EXAMPLES.reduce((s, [a, b]) => s.replace(a, b), text) : text);
// The persons of a conjugation that are in use; the fifth of six is "vosotros", among commands the fourth of five.
export const personInUse = (i, commands) => !(latin && i === (commands ? 3 : 4));
