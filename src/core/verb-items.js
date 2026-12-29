// A verb form as something that can be asked, with the answers that may stand beside it.

import { CH_MARKS } from '../data/marks.js';
import { CH_EN_BLUR, chAskable, chEnForm, chEnglish, chEnParts, chGloss, chMeansNote, chSameMeaning, chVerbNote } from './english.js';
import { CH_IMP_PERSON, CH_IMP_PRONOUNS, CH_SUBJECTS, chForm } from './persons.js';
import { personInUse } from './region.js';
import { chCap, chPick, chShuffle } from './text.js';
import { chFormClass } from './verb-class.js';
import { chVerbForms } from './verb-forms.js';
import { vosFor } from './voseo.js';
import { chTurns } from './word-items.js';

// `upto`: every verb met so far (wrong answers come from these).
export function chInfItems(rows, upto) {
  return rows.map((r) => {
    const { alts, tag } = chGloss(r);
    const item = { id: `inf:${r[0]}`, inf: r[0], en: alts[0], alts, es: r[0], groups: ['verbs'], kind: 'infinitive' };
    if (upto)
      item.build = (dir) => {
        const others = chShuffle(upto.filter((o) => o[0] !== r[0] && !chSameMeaning(o, r))).slice(0, 3);
        if (dir === 'en2es') return { prompt: chPick(chAskable(r)), note: chVerbNote(r[0]), tags: [tag].filter(Boolean), correct: r[0], wrong: others.map((o) => o[0]) };
        // Each infinitive is one tile, with one of its meanings ("to do"). Beside the other infinitives stand
        // another form of this verb ("sees", "seeing") and a pronoun.
        const one = chPick(chTurns(alts)), [head, ...rest] = one.replace(/^to /, '').split(' ');
        const form = r[0] === 'poder' ? 'can' : [chEnForm(head, chPick(['3', 'ger', 'past'])), ...rest].join(' ');
        const alone = alts.concat(alts.map((x) => x.replace(/^to /, ''))).filter((x) => x !== one);
        return { whole: true, prompt: r[0], tags: [tag].filter(Boolean), correct: one, variants: alone, note: [chVerbNote(r[0]), chMeansNote(r, one)], wrong: others.map((o) => chGloss(o).alts[0]), more: [form, chPick(['I', 'you', 'he', 'she', 'we', 'they'])] };
      };
    return item;
  });
}
/** @param {{ lead: string, subject: string, verb: string, after?: any }} parts */
function chClause({ lead, subject, verb, after }) {
  const join = (...parts) => parts.filter(Boolean).join(' ');
  const variants = [];
  // Only a real subject pronoun is optional: a reflexive or object pronoun, or a name, never is.
  if (subject && CH_SUBJECTS.includes(subject)) {
    variants.push(join(lead, verb));
    if (after) variants.push(join(lead, verb, subject));
  }
  return { correct: join(lead, subject, verb), variants };
}
// ---- Who may be offered beside the answer ----
// person: place in the conjugation; many: plural; you: a way of saying "you".
const CH_WHO = /** @type {[string, number, string?][]} */ ([
  ['yo', 0], ['t\u00fa', 1, 'you'], ['\u00e9l', 2], ['ella', 2], ['usted', 2, 'you'],
  ['nosotros', 3], ['nosotras', 3], ['vosotros', 4, 'you'], ['vosotras', 4, 'you'], ['ellos', 5], ['ellas', 5], ['ustedes', 5, 'you'],
]).map(([word, person, you]) => ({ word, person, many: person > 2, you: !!you }));
export const chWho = (word) => CH_WHO.find((w) => w.word === word);
// The question is about the verb, so a wrong pronoun must be clearly wrong:
//  - the same number as the answer: no "ellos" beside "ella";
//  - if the answer is a "you", no other "you", and nobody who shares a form with another "you"
//    (beside "t\u00fa" stands "yo", not "\u00e9l", because habla is also what usted takes);
//  - never a word that would be right as well (nosotros / nosotras, ellos / ellas).
export function chMayStandBeside(word) {
  const me = chWho(word);
  if (!me) return [];
  const rivalYou = me.you ? CH_WHO.filter((w) => w.you && w.person !== me.person).map((w) => w.person) : [];
  return CH_WHO.filter((w) => w.many === me.many && w.word !== word && !(me.you && w.you) && !rivalYou.includes(w.person) && !(w.person === me.person && w.person !== 2 && w.you === me.you));
}
// One or two of them, different people, at most one "you" among them.
function chCompany(word, usable) {
  const out = [];
  const want = Math.random() < 0.5 ? 1 : 2;
  chShuffle(chMayStandBeside(word).filter((w) => usable(w))).forEach((w) => {
    if (out.length < want && !out.some((o) => o.person === w.person || (o.you && w.you))) out.push(w);
  });
  return out;
}
// `allowed`: the infinitives of this group and every group before it. Wrong answers only
// ever use those verbs, so nothing the learner has not met yet shows up as an option.
// `rivals`: other tenses whose form of the same verb must appear among the wrong tiles.
export function chConjItems(track, rows, peerForms, allowed, rivals, tense) {
  const out = [];
  const commands = track === 'imperativo_aff' || track === 'imperativo_neg';
  const personTrack = !commands && track !== 'participio';
  const lead = track === 'subjuntivo' ? 'Ana quiere que' : '';
  rows.forEach((row) => {
    const forms = chVerbForms(track, row);
    forms.forEach(([text], i) => {
      if (track !== 'participio' && !personInUse(i, commands)) return;
      const variants = chEnglish(track, row, i);
      // "I spoke" can be either past in Spanish, so a comparison says which one is meant.
      if (track === 'preterito' && (rivals || []).includes('imperfecto')) variants.forEach((v) => v.tags.push('finished'));
      const item = { id: `${track}:${row[0]}:${i}`, en: variants[0].main, enVariants: variants, inf: row[0], es: text, dir: track === 'participio' ? 'en2es' : undefined, label: '', kind: 'conj', groups: [track], cls: tense ? chFormClass(tense, row, i) : '' };
      const peers = () => chShuffle(peerForms).filter((e) => allowed.has(e.row));
      const others = () => peers().filter((e) => e.row !== row[0] && !chSameMeaning(e.src, row));
      // Spanish to English: the same form the other way round, answered with English tiles.
      const toEnglish = (v) => {
        const pron = chPick(v.pron) || '';
        const prompt = commands ? `\u00a1${chCap(text)}!` : chClause({ lead, subject: pron, verb: text }).correct;
        // one meaning a question, and the same one in the other forms of this verb
        const at = chPick(chTurns(v.tiles).map((_, k) => k));
        const rest = (e, k = 0) => (e.tiles[k] || e.tiles[0]).filter((w) => w !== e.who);
        const same = (tr, src) => chEnglish(tr, src, i).find((e) => e.who === v.who) || chEnglish(tr, src, i)[0];
        // People of the same number, each with the form that goes with them ("she" with "speaks").
        const company = [];
        const want = Math.random() < 0.5 ? 1 : 2;
        if (pron) chShuffle(CH_WHO.filter((w) => w.many === chWho(pron).many && forms[w.person] && personInUse(w.person))).forEach((w) => {
          const e = chEnglish(track, row, w.person).find((x) => x.pron.includes(w.word));
          if (!e) return;
          if (company.length < want && e.who !== v.who && !company.some((c) => c.word === e.who)) company.push({ word: e.who, form: rest(e, at) });
        });
        // Another tense only where English keeps them apart: "hablaba" can also be "I spoke".
        // And "hablamos" is "we speak" as well as "we spoke", so "speak" may not be among its tiles.
        const alsoPresent = track === 'preterito' && text === chForm(row[2 + i]);
        const must = (rivals || []).filter((tr) => !alsoPresent && !(CH_EN_BLUR[track] || []).includes(tr) && (chVerbForms(tr, row)[i] || [text])[0] !== text).map((tr) => rest(same(tr, row), at));
        // "fui" is "I was" and "I went": what another verb with this very form would mean is no wrong answer.
        const fair = new Set(peerForms.filter((e) => e.row !== row[0] && e.forms[i] && e.forms[i][0] === text).flatMap((e) => same(track, e.src).tiles.map((ts) => ts[ts.length - 1])));
        const fill = others().filter((e) => e.forms[i]).map((e) => rest(same(track, e.src))).filter((ts) => !fair.has(ts[ts.length - 1]));
        if (commands) {
          const mine = chEnParts(row).alts.filter((a) => !a.modal), { head, rest: tail } = mine[at] || mine[0];
          fill.splice(1, 0, ...chShuffle(['3', 'ger']).map((k) => [[chEnForm(head, k), tail].filter(Boolean).join(' ')]));
        }
        const wrong = [...company.map((c) => [c.word, ...c.form]), ...must, ...fill];
        return { verbs: true, prompt, tags: v.tags.filter((t) => CH_MARKS[t]), correct: v.tiles[at], variants: v.tiles.filter((_, k) => k !== at).concat(row[0] === 'poder' && track === 'condicional' ? [[v.who, 'could']] : []), note: [chVerbNote(row[0]), chMeansNote(row, v.gloss[at])], must, wrong: wrong.slice(0, 3), bank: { prons: company, fill } };
      };
      if (personTrack || commands) {
        item.build = (dir) => {
          const v = chPick(variants);
          if (dir === 'es2en') return toEnglish(v);
          const who = commands ? CH_IMP_PERSON[i] : i;
          const place = (person) => (commands ? person - 1 : person); // where a person's form is in `forms`
          const pron = track === 'imperativo_aff' ? '' : chPick(commands ? CH_IMP_PRONOUNS[i] : v.pron);
          // "no" and any reflexive pronoun are part of the verb, so they always stay.
          const { correct, variants: also } = chClause({ lead, subject: pron, verb: text, after: commands });
          // "we" is nosotros or nosotras: the other one is right too, though it is never offered beside it
          if (pron) (commands ? CH_IMP_PRONOUNS[i] : v.pron).filter((x) => x !== pron).forEach((x) => also.push(chClause({ lead, subject: x, verb: text }).correct));
          // where "vos" is said, it is as good as "tú"
          const vos = who === 1 && vosFor(track, row[0], text);
          if (vos) also.push(chClause({ lead, subject: 'vos', verb: vos }).correct, chClause({ lead, subject: '', verb: vos }).correct);
          const company = pron ? chCompany(pron, (w) => forms[place(w.person)] && personInUse(w.person) && (!commands || CH_IMP_PRONOUNS[place(w.person)].includes(w.word))) : [];
          const prons = company.map((w) => ({ word: w.word, form: forms[place(w.person)][0] }));
          // the same verb, the same person, in another tense
          const must = (rivals || []).map((tr) => chVerbForms(tr, row)[i]).filter((f) => f && f[0] !== text).map((f) => f[0]);
          // other verbs: mostly for this very person, one for someone else on offer
          const o = others().filter((e) => e.forms[i]);
          const fill = o.map((e) => e.forms[i][0]);
          const guest = company.find((w) => w.person !== who);
          if (guest && o.length > 2) fill.splice(1, 0, o[2].forms[place(guest.person)][0]);
          // A command has few forms that aren't another "you", so its own infinitive and Present join in.
          if (commands && !/se$/.test(row[0])) {
            const present = who === 2 ? '' : chForm(row[2 + who]);
            const taken = peerForms.some((e) => e.forms.some((f, j) => j !== i && f[0] === present)); // "ven" is another command
            fill.splice(1, 0, ...chShuffle([row[0], taken ? '' : present].filter(Boolean)));
          }
          const say = (p, f) => [p, f].filter(Boolean).join(' ');
          const wrong = [...prons.map((c) => say(c.word, c.form)), ...must.map((f) => say(pron, f)), ...fill.map((f) => say(pron, f))].filter((x) => x !== correct);
          return { verbs: true, prompt: chPick(v.ask), note: chVerbNote(row[0]), tags: v.tags, correct, variants: also, must, wrong: wrong.slice(0, 3), bank: { prons, fill } };
        };
      } else {
        // Bare past participle ("Spoken" -> hablado): wrong answers are participles of the
        // verbs seen so far, plus this verb's other forms.
        const peerTexts = others().map((e) => e.forms[0][0]);
        item.wrongTiers = [peerTexts, [chForm(row[8]), row[0]]];
      }
      out.push(item);
    });
  });
  return out;
}
