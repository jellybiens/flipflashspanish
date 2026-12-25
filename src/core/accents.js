// Written accents. When a pronoun is attached to a verb the stress stays where it was, so the accent may have to be
// written or dropped: convierte -> conviértete, convirtamos -> convirtámonos.

const ACCENT_OF = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
const PLAIN = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };

export const strip = (s) => String(s).replace(/[áéíóú]/g, (c) => PLAIN[c]);
export const accented = (vowel) => ACCENT_OF[vowel];
export const isVowel = (c) => !!c && 'aeiouáéíóúü'.includes(c);
const isWeak = (c) => 'iuü'.includes(c);

// The vowel groups of a word, as [from, to]. A silent u (que, gui) is not part of one.
function nuclei(word) {
  const found = [];
  for (let i = 0; i < word.length; ) {
    const silent = word[i] === 'u' && i > 0 && (word[i - 1] === 'q' || (word[i - 1] === 'g' && 'eiéí'.includes(word[i + 1])));
    if (!isVowel(word[i]) || silent) {
      i++;
      continue;
    }
    let j = i + 1;
    while (j < word.length && isVowel(word[j]) && (isWeak(word[j - 1]) || isWeak(word[j]))) j++;
    found.push([i, j]);
    i = j;
  }
  return found;
}

const endsOpen = (word) => /[aeiouáéíóúüns]$/.test(word); // then the stress falls on the last group but one

function stressedIndex(word) {
  const groups = nuclei(word);
  if (!groups.length) return -1;
  const written = groups.findIndex(([from, to]) => /[áéíóú]/.test(word.slice(from, to)));
  if (written >= 0) return written;
  if (groups.length === 1) return 0;
  return endsOpen(word) ? groups.length - 2 : groups.length - 1;
}

function writeAccent(word, [from, to]) {
  const group = word.slice(from, to), strong = strip(group).search(/[aeo]/), at = strong >= 0 ? strong : group.length > 1 ? group.length - 1 : 0; // iu, ui: the second
  const vowel = strip(group)[at];
  return word.slice(0, from + at) + (ACCENT_OF[vowel] || vowel) + word.slice(from + at + 1);
}

// The word written so that the stress falls on that group of vowels.
function reaccent(word, stress) {
  const bare = strip(word), groups = nuclei(bare);
  if (!groups.length) return word;
  const last = groups.length - 1, [from, to] = groups[stress];
  let need = groups.length > 1 && stress !== (endsOpen(bare) ? last - 1 : last);
  // a stressed i or u next to another vowel always carries the accent
  if (!need && to - from === 1 && 'iu'.includes(bare[from])) need = isVowel(bare[from - 1]) || isVowel(bare[to]);
  return need ? writeAccent(bare, groups[stress]) : bare;
}

export function withClitic(word, clitic) {
  const apart = /[aeoáéó][íú]|[íú][aeoáéó]/.test(word); // the accent that keeps two vowels apart is always written: actúate
  return apart ? word + clitic : reaccent(word + clitic, stressedIndex(word));
}

// Words of one syllable carry no accent: hui, guio, rio, fiais.
export const oneSyllable = (word) => (/[iu][áéó]|u[í]/.test(word) && nuclei(strip(word)).length === 1 ? strip(word) : word);
