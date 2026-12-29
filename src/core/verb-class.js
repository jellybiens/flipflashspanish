// Regular or not? Worked out from the conjugation data itself, tense by tense.

import { CH_THIRD_ONLY } from '../data/english-verbs.js';
import { CH_PROG } from '../data/tense-progression.js';
import { chForm } from './persons.js';
import { chBare, chLast } from './text.js';
import { chVerbForms } from './verb-forms.js';

// ---- Regular or not? Worked out from the conjugation data itself, tense by tense ----
const CH_ENDINGS = {
  presente: { ar: ['o', 'as', 'a', 'amos', 'áis', 'an'], er: ['o', 'es', 'e', 'emos', 'éis', 'en'], ir: ['o', 'es', 'e', 'imos', 'ís', 'en'] },
  preterito: { ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'], er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'], ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'] },
  imperfecto: { ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'], er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'], ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'] },
  imperativo_aff: { ar: ['a', 'e', 'emos', 'ad', 'en'], er: ['e', 'a', 'amos', 'ed', 'an'], ir: ['e', 'a', 'amos', 'id', 'an'] },
  imperativo_neg: { ar: ['es', 'e', 'emos', 'éis', 'en'], er: ['as', 'a', 'amos', 'áis', 'an'], ir: ['as', 'a', 'amos', 'áis', 'an'] },
  futuro: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
  condicional: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
};
const chClassCache = {};
// 'regular' | 'stem' | 'spelling' | 'irregular', plus '!' variants used by lesson filters.
export function chVerbClass(tense, row) {
  const key = `${tense}:${row[0]}`;
  if (chClassCache[key]) return chClassCache[key];
  const base = row[0].replace(/se$/, '');
  const end = chBare(base).slice(-2);
  const st = base.slice(0, -2);
  const forms = chVerbForms(CH_PROG.tenses[tense].track, row).map((f) => chLast(f[0]));
  const same = (exp) => forms.map((f, i) => f === exp[i]);
  let c;
  if (['perfecto', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_compuesto'].includes(tense)) {
    const exp = st + (end === 'ar' ? 'ado' : 'ido');
    c = forms[0] === exp ? 'regular' : chBare(forms[0]) === exp ? 'spelling' : 'irregular';
  } else if (tense === 'proximo') c = 'regular'; // voy a + infinitive
  else if (tense === 'progresivo') {
    const exp = st + (end === 'ar' ? 'ando' : 'iendo');
    c = forms[0] === exp ? 'regular' : /yendo$/.test(forms[0]) ? 'spelling' : 'stem';
  } else if (tense === 'futuro' || tense === 'condicional') {
    c = same(CH_ENDINGS[tense].map((e) => chBare(base) + e)).every(Boolean) ? 'regular' : 'irregular';
  } else if (tense === 'subjuntivo') c = chVerbClass('imperativo_neg', row);
  else {
    const exp = CH_ENDINGS[tense][end].map((e) => st + e);
    const ok = same(exp);
    const loose = forms.map((f, i) => chBare(f) === chBare(exp[i]));
    if (row[0].endsWith('se') && tense === 'imperativo_aff') c = 'stem';
    else if (ok.every(Boolean)) c = 'regular';
    else if (tense === 'presente') c = loose[3] && loose[4] && !loose[2] ? 'stem' : loose.every(Boolean) ? 'spelling' : 'irregular';
    else if (tense === 'preterito') {
      if (['ser', 'ir', 'dar', 'ver'].includes(row[0]) || !/[éí]$/.test(forms[0])) c = 'irregular';
      else c = ok.slice(1).every(Boolean) || /yó$/.test(forms[2]) ? 'spelling' : 'stem';
    } else if (tense === 'imperfecto') c = 'irregular';
    else {
      // Imperatives follow the Present, unless they have a short form of their own (haz, di, ve...).
      const p = chVerbClass('presente', row);
      c = chShortImperative(row) ? 'irregular' : p === 'stem' ? 'stem' : p === 'regular' ? 'spelling' : p;
    }
  }
  return (chClassCache[key] = c);
}
// The same question for one form: is "queremos" itself changed? The form is compared with what the
// regular pattern gives for that tense and person, so quiero is a stem change and queremos is not.
// chVerbClass above still decides which verbs a lesson uses; this decides the label on a question.
const CH_VOWEL_CHANGES = [['e', 'ie'], ['e', 'i'], ['o', 'ue'], ['o', 'u'], ['u', 'ue'], ['i', 'ie']];
const chChangedStems = (st) => CH_VOWEL_CHANGES.map(([a, b]) => {
  const m = /[aeiou](?=[^aeiou]*$)/.exec(st.replace(/([gq])u$/, '$1_')); // the last vowel, not the u of "gu" / "qu"
  return m && m[0] === a ? st.slice(0, m.index) + b + st.slice(m.index + 1) : null;
}).filter(Boolean);
// Spelling that keeps the sound: busc- + é = busqué, sigu- + o = sigo.
function chRespell(st, end, ending) {
  const front = /^[eéií]/.test(ending);
  if (end === 'ar') return front ? st.replace(/c$/, 'qu').replace(/z$/, 'c').replace(/gu$/, 'g\u00fc').replace(/g$/, 'gu') : st;
  return front ? st : st.replace(/gu$/, 'g').replace(/qu$/, 'c').replace(/g$/, (x, at) => (/gu$/.test(st) ? x : 'j')).replace(/([lnr])c$/, '$1z');
}
export function chFormClass(tense, row, i) {
  if (['perfecto', 'pluscuamperfecto', 'futuro_perfecto', 'condicional_compuesto', 'progresivo', 'proximo', 'futuro', 'condicional'].includes(tense)) return chVerbClass(tense, row); // one stem or participle for every person
  const forms = chVerbForms(CH_PROG.tenses[tense].track, row);
  if (!forms[i]) return 'regular';
  if (tense === 'imperativo_aff' && i === 0 && chShortImperative(row)) return 'irregular'; // s\u00e9, haz, di, ve...
  const reflexive = /se$/.test(row[0]);
  const base = row[0].replace(/se$/, ''), end = chBare(base).slice(-2), st = base.slice(0, -2);
  const at = tense === 'subjuntivo' ? [1, 0, 1, 2, 3, 4][i] : i;
  const ending = CH_ENDINGS[tense === 'subjuntivo' ? 'imperativo_neg' : tense][end][at];
  let form = chLast(forms[i][0]);
  if (reflexive && tense === 'imperativo_aff') {
    // take the pronoun off the end: convi\u00e9rte-te, convirt\u00e1mo(s)-nos, convert\u00ed(d)-os
    form = chBare([form.replace(/te$/, ''), form.replace(/se$/, ''), form.replace(/nos$/, 's'), form.replace(/os$/, 'd'), form.replace(/se$/, '')][i]);
  }
  const plain = (x) => (reflexive && tense === 'imperativo_aff' ? chBare(x) : x);
  const is = (x) => form === plain(x + ending);
  if (is(st)) return 'regular';
  if (chBare(form) === chBare(st + ending)) {
    // Only an accent differs. One-syllable forms just drop it (dais, vio); after a vowel or in the stem
    // it keeps the sound (le\u00edste, env\u00edo); an ending stressed out of turn is irregular (est\u00e1s).
    if (!/[\u00e1\u00e9\u00ed\u00f3\u00fa]/.test(form)) return 'regular';
    if ((form.match(/[aeiou\u00e1\u00e9\u00ed\u00f3\u00fa]/g) || []).length === 1) return 'spelling'; // d\u00e9
    const stressedEnding = form.slice(0, st.length) === st;
    return stressedEnding && !/[aeiou]$/.test(st) ? 'irregular' : 'spelling';
  }
  // pude, vine, dije: a new stem with its own endings, irregular in every person
  if (tense === 'preterito' && !/[\u00e9\u00ed]$/.test(chLast(forms[0][0]))) return 'irregular';
  const changed = chChangedStems(st).map((x) => x.replace(/^ue/, 'hue')); // oler: huelo
  if (is(chRespell(st, end, ending))) return 'spelling';
  if (/^i[\u00f3e]/.test(ending) && form === st + 'y' + ending.slice(1)) return 'spelling'; // ley\u00f3, creyeron
  const near = (x) => chBare(form) === chBare(x + ending);
  if (changed.some((x) => near(x) || near(chRespell(x, end, ending)))) return 'stem';
  if (/u$/.test(st) && end === 'ir' && near(st + 'y')) return 'stem'; // construir: construyo
  return 'irregular';
}
// A "tú" command that is not simply the él/ella form of the Present: haz, di, ve, pon, sal, sé, ten, ven.
function chShortImperative(row) {
  const f = chVerbForms('imperativo_aff', row)[0];
  return !!f && !row[0].endsWith('se') && chBare(chLast(f[0])) !== chBare(chLast(chForm(row[4])));
}
const CH_STATE_VERBS = ['ser', 'estar', 'haber', 'tener', 'poder', 'saber', 'querer', 'creer', 'conocer', 'parecer', 'necesitar', 'entender', 'preferir', 'sentir', 'pensar', 'considerar', 'desear', 'amar'];
export function chVerbFits(tense, sel, row) {
  const inf = row[0];
  if (inf === CH_HELPER_VERB || CH_THIRD_ONLY.includes(inf) || (CH_SKIP[tense] || []).includes(inf)) return false;
  if (!chVerbForms(CH_PROG.tenses[tense].track, row).length) return false;
  if (sel === 'all') return true;
  if (Array.isArray(sel)) return sel.includes(inf);
  if (sel === 'event') return !CH_STATE_VERBS.includes(inf); // states translate the same way in both pasts
  const c = chVerbClass(tense, row);
  if (sel === 'strong') return c === 'irregular' && !['ser', 'ir', 'dar', 'ver'].includes(inf);
  if (sel === 'plain') return !chShortImperative(row) && inf !== 'estar'; // cierra, sigue: as in the Present
  if (sel === 'irregular') return c !== 'regular';
  return c === sel;
}
// "haber" is a helper: it is met inside the compound tenses ("he comido", see CH_AUX) and never asked, offered or
// counted as a verb of its own. It keeps its place in CH_VERB_RANK, so no other verb changes its group.
export const CH_HELPER_VERB = 'haber';
export const chTaught = (rows) => rows.filter((r) => r[0] !== CH_HELPER_VERB);
const CH_SKIP = {
  progresivo: ['deber', 'ser', 'estar', 'tener', 'poder', 'saber', 'querer', 'parecer', 'creer', 'conocer', 'necesitar', 'preferir', 'entender', 'desear', 'requerir'],
  imperativo_aff: ['deber', 'poder', 'querer', 'necesitar', 'nacer', 'caer', 'perder', 'preferir', 'desear', 'parecer', 'morir', 'requerir'],
  imperativo_neg: ['deber', 'poder', 'querer', 'necesitar', 'nacer', 'preferir', 'desear', 'parecer', 'requerir'],
  subjuntivo: ['deber', 'nacer'],
};
