/* Spanish verb conjugation engine (in the app, no network).
 *
 * conjugateVerb('pensar') -> { row, tenses, notes, level }
 *   row    : the 10 strings used by the app (inf, English '', yo, tú, él, nosotros,
 *            vosotros, ellos, gerund, participle), irregular forms prefixed '*'
 *   tenses : { preterito, futuro, imperfecto, condicional, imperativo:{afirmativo,negativo} }
 *            forms written 'stem-ending'; irregular ones prefixed '*'
 *   level  : 'verified'  - one of the fully described irregular verbs / patterns
 *            'pattern'   - matched a stem-change / spelling-change pattern
 *            'regular'   - no irregularity known: treated as regular (needs a human check)
 */

import { LITERAL_VERBS } from '../data/literal-verbs.js';
import { ACCENT_IAR, ACCENT_INSIDE, COND, E_I, E_IE, FUT, I_IE, IMPF, O_UE, OWN, PRES, PRET, PRET_STRONG, SPEC, SUBJ, U_UE } from '../data/verb-patterns.js';
import { accented, oneSyllable, strip, withClitic } from './accents.js';

// ---- What kind of verb it is ----

function parse(inf) {
  const reflexive = /(ar|er|ir|ír)se$/.test(inf), base = reflexive ? inf.slice(0, -2) : inf;
  const m = /^(.+?)(ar|er|ir|ír)$/.exec(base);
  if (base === 'ir') return { inf, base, reflexive, type: 'ir', root: '' };
  return m && { inf, base, reflexive, type: strip(m[2]), root: m[1] };
}

// What is irregular about it: its own entry, or that of the verb it is made from (mantener: tener).
function findSpec(base) {
  if (OWN[base]) return { spec: OWN[base], prefix: '' };
  const from = base === 'desabrir' ? null : Object.keys(SPEC).find((b) => base.endsWith(b));
  if (from) return { spec: SPEC[from], prefix: base.slice(0, -from.length) };
  return null;
}

function stemChangeOf(base) {
  if (/(entir|ertir|erir|querir)$/.test(base) && base !== 'evertir' && base !== 'aterir') return 'e>ie'; // sentir, convertir, preferir
  if (/(eír|eñir)$/.test(base)) return 'e>i'; // reír, teñir
  if (E_IE.includes(base)) return 'e>ie';
  if (I_IE.includes(base)) return 'i>ie';
  if (O_UE.includes(base)) return 'o>ue';
  if (U_UE.includes(base)) return 'u>ue';
  if (E_I.includes(base)) return 'e>i';
  return null;
}

// Applies an e>ie style change to the last matching vowel of the root.
function changeStem(root, change) {
  const [from, to] = change.split('>'), i = root.lastIndexOf(from);
  if (i < 0) return root;
  const g = root[i - 1] === 'g'; // avergüenzo
  const said = to === 'ue' ? (i === 0 ? 'hue' : g ? 'üe' : 'ue') : to === 'ie' && i === 0 ? 'ye' : to; // huelo, yerro
  return root.slice(0, i) + said + root.slice(i + from.length);
}

// The spelling that keeps the sound of a stem before the next letter: busc-é -> busqu-é.
function spell(stem, type, next) {
  if (type === 'ar' && 'eié'.includes(next)) {
    if (/c$/.test(stem)) return stem.slice(0, -1) + 'qu';
    if (/gu$/.test(stem)) return stem.slice(0, -1) + 'ü';
    if (/g$/.test(stem)) return stem + 'u';
    if (/z$/.test(stem)) return stem.slice(0, -1) + 'c';
  }
  if (type !== 'ar' && 'aoáó'.includes(next)) {
    if (/g$/.test(stem)) return stem.slice(0, -1) + 'j';
    if (/gu$/.test(stem) && type === 'ir') return stem.slice(0, -2) + 'g';
    if (/qu$/.test(stem) && type === 'ir') return stem.slice(0, -2) + 'c';
  }
  return stem;
}

// Everything that decides the forms, in one place.
function describe({ inf, base, reflexive, type, root }) {
  const found = findSpec(base), { spec, prefix } = found || { spec: {}, prefix: '' };
  const change = spec.change || stemChangeOf(base), er = type !== 'ar';
  const v = {
    inf, base, reflexive, type, root, spec, prefix, change,
    car: !er && /c$/.test(root), // buscar
    ger: er && /g$/.test(root), // proteger, dirigir
    guir: type === 'ir' && /[gq]u$/.test(root), // distinguir, delinquir
    cer: er && /c$/.test(root), // conocer, conducir
    ucir: type === 'ir' && /duc$/.test(root), // conducir
    uir: type === 'ir' && /[uü]$/.test(root) && !/[gq]u$/.test(root), // construir, argüir
    eir: /eír$/.test(base), // reír
    ver: /^(pre|entre|ante|tras|re)ver$/.test(base), // prever
    ny: er && /(ñ|ll)$/.test(root), // reñir
    vowel: er && /[aeo]$/.test(root), // leer, oír
    accent: ACCENT_IAR.includes(base) || /grafiar$/.test(base) || /[^gc]uar$/.test(base) || base === 'anticuar' || ACCENT_INSIDE.includes(base), // enviar, actuar, reunir
  };
  v.spelled = v.cer || v.ger || v.guir; // the yo form has a spelling of its own
  v.y = root.replace(/ü$/, 'u'); // before a y: arguyo

  // the stem of yo, tú, él and ellos
  v.strong = root;
  if (change) v.strong = changeStem(root, change);
  if (spec.strong) v.strong = prefix + spec.strong;
  if (v.accent) v.strong = root.replace(/[iu](?=[^iu]*$)/, accented);
  if (v.uir) v.strong = v.y + 'y';
  if (v.eir) v.strong = root.slice(0, -1) + 'í';
  if (/^(rehuir|rehenchir)$/.test(base)) v.strong = v.strong.replace(/[ui]/, accented); // rehúyo
  // the stem of the gerund and of él and ellos in the past, for -ir verbs that change
  v.weak = root;
  if (type === 'ir' && change && change !== 'i>ie' && !/(cern|hend)ir$/.test(base)) v.weak = changeStem(root, change === 'o>ue' ? 'o>u' : 'e>i');

  const pattern = (/(c|g|z|gu)$/.test(root) && type !== 'ir') || v.spelled || /(ñ|ll)$/.test(root) || (/[uü]$/.test(root) && type === 'ir') || v.vowel || v.accent;
  v.level = found ? 'verified' : change || pattern ? 'pattern' : 'regular';
  return v;
}

// ---- The forms ----

function yoOf(v) {
  const { root, change, spec } = v;
  if (spec.yo) return { form: v.prefix + spec.yo, stem: null };
  let stem = v.strong;
  if (v.ver) stem = root + 'e'; // preveo
  else if (v.cer && !change && /[aeiou]s?c$/.test(root) && !/^(re)?mecer$/.test(v.base)) stem = root.replace(/s?c$/, 'zc'); // conozco, but mezo, tuerzo
  else if (v.cer) stem = stem.slice(0, -1) + 'z';
  else if (v.spelled) stem = spell(stem, v.type, 'o');
  return { form: stem + 'o', stem };
}

function presentOf(v, yo) {
  const end = PRES[v.type];
  return end.map((e, i) => {
    if (i === 0) return yo;
    if (i === 3) return v.root + (v.vowel && v.type === 'ir' ? 'ímos' : e);
    if (i === 4) return oneSyllable(v.root + e);
    if (v.ver) return v.root + ['', 'és', 'é', '', '', 'én'][i];
    return v.strong + e;
  });
}

function gerundOf(v) {
  if (v.spec.ger) return v.prefix + v.spec.ger;
  if (v.eir) return v.weak + 'endo';
  if (v.vowel || v.uir) return v.y + 'yendo';
  if (v.ny) return v.weak + 'endo';
  return v.weak + (v.type === 'ar' ? 'ando' : 'iendo');
}

function participleOf(v) {
  const { root } = v;
  if (v.spec.part) return v.prefix + v.spec.part;
  if (v.ver) return root.slice(0, -1) + 'visto';
  return root + (v.type === 'ar' ? 'ado' : v.vowel ? 'ído' : 'ido');
}

// The stems of the subjunctive, which also gives the imperatives: [yo tú él ellos, nosotros vosotros].
function subjunctiveStems(v, yo) {
  const { spec, change, root, strong, type } = v;
  const fromYo = /o$/.test(yo.form) && !/^(sé|doy|voy|estoy|soy)$/.test(yo.form) ? yo.form.slice(0, -1) : null;
  if (spec.subj) return [spec.subj, spec.subj];
  if (change && !spec.yo) return [v.spelled ? fromYo : strong, v.cer ? root.slice(0, -1) + 'z' : type === 'ar' ? root : spell(v.weak, type, 'a')]; // tuerza, torzamos; siga, sigamos
  if (v.accent) return [strong, root];
  if (spec.yo || yo.stem !== strong) return [fromYo, fromYo]; // tengo: tenga, tengamos
  return [strong, v.uir ? v.y + 'y' : root];
}

function preteriteOf(v) {
  const { spec, root, type } = v, end = PRET[type];
  return end.map((regEnd, i) => {
    const third = i === 2 || i === 5;
    const part = (stem, e) => ({ stem, end: oneSyllable(stem + e).slice(stem.length), regStem: root, regEnd });
    if (spec.pret || v.ucir) {
      const own = spec.pret3 && i === 2 ? spec.pret3 : spec.pret;
      const stem = v.ucir ? root.slice(0, -1) + 'j' : v.prefix + (/^hi/.test(own) && /[aeo]$/.test(v.prefix) && (i === 0 || i === 2) ? own.replace('i', 'í') : own); // rehíce, rehízo
      return part(stem, /j$/.test(stem) && i === 5 ? 'eron' : PRET_STRONG[i]);
    }
    if (v.eir && third) return part(v.weak.slice(0, -1), regEnd);
    if ((v.vowel || v.uir) && third) return part(v.y, i === 2 ? 'yó' : 'yeron');
    if (v.vowel) return part(root, ['í', 'íste', '', 'ímos', 'ísteis'][i]);
    if (third && v.ny) return part(v.weak, i === 2 ? 'ó' : 'eron');
    if (third && type === 'ir' && v.change) return part(v.weak, regEnd);
    return part(i === 0 && type === 'ar' ? spell(root, 'ar', 'é') : root, regEnd);
  });
}

// "tú" in a command: a short form of its own (ten, detén), or the present of "él".
function commandTu(v) {
  const short = v.spec.tu, end = v.type === 'ar' ? 'a' : v.ver ? 'é' : 'e';
  if (!short) return { stem: v.ver ? v.root : v.strong, end, regStem: v.root, regEnd: end };
  return { plain: v.prefix + (v.prefix && /^(ten|ven|pon)$/.test(short) ? short[0] + accented(short[1]) + short.slice(2) : short) };
}

// ---- Putting them together ----

const REFLEXIVE = ['me', 'te', 'se', 'nos', 'os', 'se'], COMMAND_REFLEXIVE = ['te', 'se', 'nos', 'os', 'se'];
const starred = (irregular, form) => (irregular ? '*' : '') + form;
const isStarred = (form) => form[0] === '*';
const before = (pronoun, form) => (isStarred(form) ? `*${pronoun} ${form.slice(1)}` : `${pronoun} ${form}`);

const PRONOUNS_ADDED = 'Reflexive verb: pronouns added.';
// levanta: levántate; levantemos: levantémonos; levantad: levantaos; convertid: convertíos
function commandWith(form, i) {
  const word = form.replace('*', '').replace('-', '');
  if (i === 3) return word === 'id' ? 'idos' : word.slice(0, -1).replace(/i$/, 'í') + 'os';
  return starred(isStarred(form), withClitic(i === 2 ? word.replace(/s$/, '') : word, COMMAND_REFLEXIVE[i]));
}
// irse, darse, verse: the forms that are written out, with their pronouns
function withPronouns({ row, tenses }) {
  const each = (forms) => forms.map((form, i) => before(REFLEXIVE[i], form));
  const { imperativo, ...rest } = tenses, all = Object.fromEntries(Object.entries(rest).map(([name, forms]) => [name, each(forms)]));
  if (imperativo) all.imperativo = { afirmativo: imperativo.afirmativo.map(commandWith), negativo: imperativo.negativo.map((form, i) => before(COMMAND_REFLEXIVE[i], form)) };
  return /** @type {const} */ ([[...each(row.slice(0, 6)), starred(isStarred(row[6]), withClitic(row[6].replace('*', ''), 'se')), row[7]], all]);
}

export function conjugateVerb(infinitive, english) {
  const inf = String(infinitive || '').trim().toLowerCase(), p = parse(inf);
  if (!p) return null;
  const { base, type, reflexive } = p, literal = LITERAL_VERBS[base];
  const result = (row, tenses, notes, level) => ({ row: [inf, english || '', ...row], tenses, notes, level, reflexive });
  if (literal) return result(...(reflexive ? withPronouns(literal) : [literal.row, literal.tenses]), reflexive ? [PRONOUNS_ADDED] : [], 'verified');
  if (/^(balbucir|podrir|desdar|embaír|desvaír)$/.test(base)) return null; // rare, and half of their forms belong to another verb

  const v = describe(p), { root } = v, plain = strip(base);
  const write = (part) => {
    if (part.plain) return `*${part.plain}`;
    const odd = strip(part.stem) !== strip(part.regStem) || strip(part.end) !== strip(part.regEnd) || (v.accent && part.stem !== part.regStem);
    return starred(odd, `${part.stem}-${part.end}`);
  };
  const tense = (parts) => parts.map((part, i) => (reflexive ? before(REFLEXIVE[i], write(part)) : write(part)));

  // the present, the gerund and the participle
  const yo = yoOf(v), gerund = gerundOf(v), participle = participleOf(v);
  const present = presentOf(v, yo.form).map((form, i) => {
    const regular = root + PRES[type][i], us = i === 3 || i === 4;
    const word = starred(form !== regular && (strip(form) !== strip(regular) || (v.accent && !us)), form);
    return reflexive ? before(REFLEXIVE[i], word) : word;
  });
  const row = [
    ...present,
    starred(gerund !== root + (type === 'ar' ? 'ando' : 'iendo'), reflexive ? withClitic(gerund, 'se') : gerund),
    starred(participle !== root + (type === 'ar' ? 'ado' : 'ido'), participle),
  ];

  // the other tenses
  const futureStem = v.spec.fut ? v.prefix + v.spec.fut : plain;
  const future = (ends) => ends.map((end) => ({ stem: futureStem, end, regStem: plain, regEnd: end }));
  const stems = subjunctiveStems(v, yo);
  const subjunctive = SUBJ[type].map((end, i) => {
    const stem = stems[i === 3 || i === 4 ? 1 : 0];
    const said = type === 'ar' ? spell(stem, 'ar', end[0]) : stem;
    return { stem: said, end: oneSyllable(said + end).slice(said.length), regStem: root, regEnd: end };
  });
  const commands = [write(commandTu(v)), write(subjunctive[2]), write(subjunctive[3]), `${base.slice(0, -1)}-d`, write(subjunctive[5])];
  const tenses = {
    preterito: tense(preteriteOf(v)),
    futuro: tense(future(FUT)),
    imperfecto: tense(IMPF[type].map((end) => ({ stem: v.ver ? root + 'e' : root, end, regStem: root, regEnd: end }))),
    condicional: tense(future(COND)),
    imperativo: {
      afirmativo: reflexive ? commands.map(commandWith) : commands,
      negativo: subjunctive.slice(1).map((part, i) => (reflexive ? before(COMMAND_REFLEXIVE[i], write(part)) : write(part))),
    },
  };

  const notes = [];
  if (v.level === 'regular') notes.push('No irregularity known for this verb - treated as regular. Please check the forms.');
  if (reflexive) notes.push(PRONOUNS_ADDED);
  return result(row, tenses, notes, v.level);
}
