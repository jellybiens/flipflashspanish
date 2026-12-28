// A lesson about one verb, made from its conjugation: a few forms at a time, then practice with exactly those.

import { chForm } from '../persons.js';
import { isLatin } from '../region.js';
import { chCap } from '../text.js';
import { chVerbForms } from '../verb-forms.js';
import { WHO } from './sentences.js';
import { verbRow } from './words.js';

const SUBJECTS = ['yo', 'tú', 'ella', 'nosotros', 'vosotros', 'ellos'];
const LABELS = ['yo', 'tú', 'él / ella / usted', 'nosotros', 'vosotros', 'ellos / ellas / ustedes'];

// [stem, ending] of each form: hablar -> [['habl', 'o'], ...]. A form that leaves its stem is given whole.
export function verbEndings(inf, tense) {
  const stem = inf.replace(/(ar|er|ir|ír)$/, '');
  return chVerbForms(tense, verbRow(inf)).map(([f]) => { const form = chForm(f); return form.startsWith(stem) ? [stem, form.slice(stem.length)] : ['', form]; });
}

export function verbLesson({ inf, tense, emoji, object, english, alike }) {
  const parts = verbEndings(inf, tense), forms = parts.map((p) => p.join('')), stem = parts[0][0], ending = inf.slice(-2);
  const [es, en] = object, meaning = verbRow(inf)[1];
  const table = (shown, fresh, title, text) => ({ type: 'forms', title, text, rows: LABELS.map((who, i) => ({ who, stem: parts[i][0], end: parts[i][1], en: english[i], shown: shown.includes(i), fresh: fresh.includes(i) })).filter((r, i) => !(isLatin() && i === 4)).filter((r, i) => i < 3 || shown.some((s) => s > 2)) });
  const wrongForms = (person, among) => Object.fromEntries(among.filter((i) => i !== person).map((i) => [forms[i], `*${forms[i]}* goes with “${WHO[i]}”.`]));
  const gap = (person, among, phase, hint) => ({ type: 'choice', phase, ask: `${chCap(english[person])} ${en}.`, show: `${chCap(SUBJECTS[person])} ___ ${es}.`, options: among.map((i) => forms[i]), right: among.indexOf(person), why: `*${SUBJECTS[person]}* takes *-${parts[person][1]}*: *${forms[person]}*.`, not: wrongForms(person, among), hint: hint ? `Look for the ending *-${parts[person][1]}*.` : '' });
  const who = (person, among, phase, hint) => ({ type: 'choice', phase, ask: 'Who is it about?', show: `${chCap(forms[person])} ${es}.`, options: among.map((i) => WHO[i]), right: among.indexOf(person), why: `The ending *-${parts[person][1]}* means “${WHO[person]}”.`, hint: hint ? 'There is no word for the person, so look at the ending of the verb.' : '' });
  const build = (person, wrong, phase) => ({ type: 'build', phase, en: `${chCap(english[person])} ${en}.`, es: person === 2 ? `ella ${forms[person]} ${es}` : `${forms[person]} ${es}`, also: [person === 2 ? `${forms[person]} ${es}` : `${SUBJECTS[person]} ${forms[person]} ${es}`], wrong: wrong.map((i) => forms[i]), verb: [inf, person], order: 'The verb comes first, then the language.', teach: `*-${parts[person][1]}* means “${WHO[person]}”.` });
  const one = [0, 1, 2], many = [0, 3, 5];
  return [
    { type: 'intro', emoji, title: inf, text: `*${inf}* means “${meaning}”. This is the infinitive: the form you find in a dictionary, before it says who does it.`, say: inf },
    { type: 'note', title: 'The ending says who', text: `In English you need a word for the person: “${english[0]}”, “${english[3]}”. In Spanish the end of the verb changes instead. Take off *-${ending}*, keep *${stem}-*, and add an ending for each person.`, rows: [[inf, meaning], [`${stem}-`, 'the part that stays']] },
    table([0], [0], 'First: I', `For yourself, the ending is *-${parts[0][1]}*.`),
    table([0, 1], [1], 'Then: you', `Talking to a friend, the ending is *-${parts[1][1]}*. *Tú* is “you” for someone you know well.`),
    table(one, [2], 'He, she, and polite “you”', `One ending for all three: *-${parts[2][1]}*. *Usted* is “you” for someone you treat politely.`),
    who(1, one, 'guided', true), gap(0, one, 'guided', true), gap(2, one, 'guided', true),
    who(0, one, 'alone'), gap(1, one, 'alone'),
    table([...one, 3, 5], [3, 5], 'More than one person', `For “we” the ending is *-${parts[3][1]}*, for “they” it is *-${parts[5][1]}*. *Ustedes*, “you all”, uses the same form as “they”.`),
    gap(3, many, 'guided', true), who(5, many, 'alone'), build(3, [0, 5], 'alone'),
    ...(isLatin() ? [] : [table([0, 1, 2, 3, 4, 5], [4], 'One more, used in Spain', `*Vosotros* is “you all” among friends in Spain: *-${parts[4][1]}*. In Latin America people say *ustedes*. That is the whole present tense.`)]),
    gap(1, one, 'check'), who(3, many, 'check'), gap(5, many, 'check'), build(2, [0, 1], 'check'),
    { type: 'note', title: 'It works for other verbs too', text: `Many verbs in *-${ending}* have exactly these endings. You can already say all of these:`, rows: alike.map((v) => [verbEndings(v, tense)[0].join(''), `I ${verbRow(v)[1].replace(/^to /, '')}`]) },
  ];
}
