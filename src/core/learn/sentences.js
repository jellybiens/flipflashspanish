// Building a sentence: the tiles, whether it is right, and what to say when it isn't.

import { chForm } from '../persons.js';
import { chShuffle, chWords } from '../text.js';
import { chVerbForms } from '../verb-forms.js';
import { chAdjForms } from '../word-items.js';
import { adjectiveFor, verbRow } from './words.js';

export const WHO = ['I', 'you', 'he, she or it', 'we', 'you all', 'they'];
const ARTICLES = { el: 'm', un: 'm', la: 'f', una: 'f', los: 'mp', unos: 'mp', las: 'fp', unas: 'fp' };

export const sentenceAnswers = (s) => [s.es, ...(s.also || [])].map(chWords);

// The words of the answer (and of the other right answers, such as "yo"), with a few that don't belong.
export function sentenceTiles(s) {
  const all = [];
  [...sentenceAnswers(s), s.wrong || []].forEach((words) => {
    const left = all.slice();
    words.forEach((w) => { const at = left.indexOf(w); if (at < 0) all.push(w); else left.splice(at, 1); });
  });
  return chShuffle(all);
}

const formsOf = (inf) => chVerbForms('presente', verbRow(inf)).map(([f]) => chForm(f));
const without = (list, others) => { const left = others.slice(); return list.filter((w) => { const at = left.indexOf(w); if (at < 0) return true; left.splice(at, 1); return false; }); };

// Why this word doesn't belong, or '' when nothing useful can be said about it.
function whyNot(s, word, missing) {
  if (s.not && s.not[word]) return s.not[word];
  if (s.verb) {
    const [inf, person] = s.verb, forms = formsOf(inf), right = forms[person], who = WHO[person];
    if (word === inf) return `*${inf}* is the infinitive, as you find it in a dictionary. For “${who}” its ending changes: *${right}*.`;
    if (word !== right && forms.includes(word)) return `*${word}* goes with “${WHO[forms.indexOf(word)]}”. Here it is about “${who}”, so the form is *${right}*.`;
  }
  if (s.inf && formsOf(s.inf).includes(word)) return `*${word}* already has an ending. After another verb the second one stays in the infinitive: *${s.inf}*.`;
  if (s.adj && chAdjForms(s.adj).includes(word)) {
    const [article, noun] = s.noun.split(' '), right = adjectiveFor(s.adj, s.noun, s.many);
    return `The adjective follows the noun. The word *${noun}* is ${article === 'la' ? 'feminine' : 'masculine'}${s.many ? ' and there is more than one' : ''}, so it is *${right}*.`;
  }
  if (ARTICLES[word] && s.noun) {
    const right = missing.find((w) => ARTICLES[w]), [article, noun] = s.noun.split(' ');
    if (right && ARTICLES[right][0] === ARTICLES[word][0] && ARTICLES[right].length === ARTICLES[word].length) return /^(el|la|los|las)$/.test(word) ? `*${word}* means “the”. For “a” you need *${right}*.` : `*${word}* means “a”. For “the” you need *${right}*.`;
    if (right) return s.many ? `There is more than one, so it is *${right}*.` : `The word *${noun}* is ${article === 'la' ? 'feminine' : 'masculine'} (*${s.noun}*), so it is *${right}*, not *${word}*.`;
  }
  return '';
}

// { right, note, word }: word is the one that the note is about, when there is one
export function checkSentence(s, words) {
  const answers = sentenceAnswers(s), same = (a) => a.length === words.length && a.every((w, i) => w === words[i]);
  if (answers.some(same)) return { right: true, note: s.teach || '' };
  // measured against the right answer that comes closest
  const [want] = answers.map((a) => [a, without(a, words).length + without(words, a).length]).sort((a, b) => a[1] - b[1])[0];
  const missing = without(want, words), extra = without(words, want);
  if (!missing.length && !extra.length) return { right: false, note: `These are the right words, but in another order. ${s.order || ''}`.trim() };
  for (const word of extra) {
    const note = whyNot(s, word, missing);
    if (note) return { right: false, note, word };
  }
  if (extra.length) return { right: false, note: `*${extra[0]}* doesn’t belong in this sentence.`, word: extra[0] };
  return { right: false, note: missing.length === 1 ? 'Almost: one word is still missing.' : `Good so far, but ${missing.length} words are still missing.` };
}

// "quiero un café" as it is written: Quiero un café.
const MARKS = { 'hola cómo estás': 'Hola, ¿cómo estás?', 'estoy bien gracias': 'Estoy bien, gracias.' };
export function writtenSentence(es, s = {}) {
  if (s.said && es === s.es) return s.said;
  if (s.said && /^[¿¡]/.test(s.said)) return `${s.said[0]}${es[0].toUpperCase()}${es.slice(1)}${s.said.slice(-1)}`;
  if (MARKS[es]) return MARKS[es];
  const text = es.replace(/ por favor$/, ', por favor');
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}
