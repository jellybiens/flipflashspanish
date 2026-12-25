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
import {
  ACCENT_IAR, ACCENT_UAR, COND, E_I, E_IE, E_IE_IR, FUT, I_IE, IMPF, IRREGULAR_BASES_ORDER, O_UE, OWN, PREFIXES, PRES,
  PRET, PRET_STRONG, SPEC, SUBJ, U_UE,
} from '../data/verb-patterns.js';
import { accented, isVowel, strip, withClitic } from './accents.js';

// ---- What kind of verb it is ----

function parse(inf) {
  const reflexive = /(ar|er|ir|ír)se$/.test(inf), base = reflexive ? inf.slice(0, -2) : inf;
  const m = /^(.+?)(ar|er|ir|ír)$/.exec(base);
  return m && { inf, base, reflexive, type: strip(m[2]), accentedIr: m[2] === 'ír', root: m[1] };
}

// What is irregular about it: its own entry, or that of the verb it is made from (mantener: tener).
function findSpec(base) {
  if (OWN[base]) return { spec: OWN[base], prefix: '' };
  if (SPEC[base]) return { spec: SPEC[base], prefix: '' };
  const from = IRREGULAR_BASES_ORDER.find((b) => base.length > b.length && base.endsWith(b) && PREFIXES.includes(base.slice(0, -b.length)));
  if (from) return { spec: SPEC[from], prefix: base.slice(0, -from.length) };
  const family = [['scribir', 'escribir'], ['cubrir', 'cubrir'], ['abrir', 'abrir'], ['volver', 'volver']].find(([end]) => base.endsWith(end));
  return family ? { spec: OWN[family[1]], prefix: '' } : null;
}

function stemChangeOf(base, root, type) {
  if (E_IE.includes(base) || E_IE_IR.includes(base)) return 'e>ie';
  if (I_IE.includes(base)) return 'i>ie';
  if (O_UE.includes(base)) return 'o>ue';
  if (U_UE.includes(base)) return 'u>ue';
  if (E_I.includes(base)) return 'e>i';
  if (/(entir|ertir|erir)$/.test(base) || base === 'hervir') return 'e>ie'; // sentir, convertir, preferir
  return null;
}

// Applies an e>ie style change to the last matching vowel of the root.
function changeStem(root, change) {
  const [from, to] = change.split('>'), i = root.lastIndexOf(from);
  if (i < 0) return root;
  return root.slice(0, i) + (change === 'o>ue' && i === 0 ? 'hue' : to) + root.slice(i + from.length);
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
    if (/c$/.test(stem)) return stem.slice(0, -1) + (isVowel(stem.slice(-2, -1)) ? 'zc' : 'z');
  }
  return stem;
}

// Everything that decides the forms, in one place.
function describe({ inf, base, reflexive, type, accentedIr, root }) {
  const found = findSpec(base), { spec, prefix } = found || { spec: {}, prefix: '' };
  const change = spec.change || stemChangeOf(base, root, type), er = type !== 'ar';
  const v = {
    inf, base, reflexive, type, root, spec, prefix, change,
    car: !er && /c$/.test(root), // buscar
    ger: er && /g$/.test(root), // proteger, dirigir
    guir: type === 'ir' && /gu$/.test(root), // distinguir
    cer: er && /c$/.test(root), // conocer, conducir
    ucir: type === 'ir' && /duc$/.test(root), // conducir
    uir: type === 'ir' && /u$/.test(root) && !/[gq]u$/.test(root), // construir
    ny: er && /(ñ|ll)$/.test(root), // reñir
    vowel: (er && /[aeo]$/.test(root)) || (accentedIr && /[aeo]$/.test(root)), // leer, oír
    accent: ACCENT_IAR.includes(base) || ACCENT_UAR.includes(base), // enviar, actuar
  };
  v.spelled = v.cer || v.ger || v.guir; // the yo form has a spelling of its own

  // the stem of yo, tú, él and ellos
  v.strong = root;
  if (change) v.strong = changeStem(root, change);
  if (spec.strong) v.strong = spec.strong;
  if (v.accent) v.strong = root.slice(0, -1) + accented(root.slice(-1));
  if (v.uir) v.strong = root + 'y';
  if (prefix && spec.change) v.strong = changeStem(root, spec.change);
  // the stem of the gerund and of él and ellos in the past, for -ir verbs that change
  v.weak = root;
  if (type === 'ir' && change) v.weak = change === 'o>ue' ? changeStem(root, 'o>u') : change === 'i>ie' ? root : changeStem(root, 'e>i');

  const pattern = (/(c|g|z|gu)$/.test(root) && type !== 'ir') || (/(c|g|gu)$/.test(root) && er) || /(ñ|ll)$/.test(root) || (/u$/.test(root) && type === 'ir') || (/[aeo]$/.test(root) && er) || v.accent;
  v.level = found ? 'verified' : change || pattern ? 'pattern' : 'regular';
  return v;
}

// ---- The forms ----

function yoOf(v) {
  const { root, change, spec } = v;
  if (spec.yo) return { form: v.prefix + spec.yo, stem: null };
  let stem = v.strong;
  if (v.cer) stem = root.slice(0, -1) + (isVowel(root.slice(-2, -1)) || v.ucir ? 'zc' : 'z');
  else if (v.ger) stem = root.slice(0, -1) + 'j';
  else if (v.guir) stem = root.slice(0, -2) + 'g';
  if (change) {
    const changed = changeStem(root, change);
    if (v.guir) stem = changed.slice(0, -2) + 'g';
    if (v.ger) stem = changed.slice(0, -1) + 'j';
    if (v.car) stem = changed;
  }
  return { form: v.uir ? root + 'yo' : stem + 'o', stem };
}

function presentOf(v, yo) {
  const end = PRES[v.type];
  if (v.spec.strong === 'oy') return [yo, 'oyes', 'oye', v.root + 'ímos', v.root + 'ís', 'oyen'];
  return end.map((e, i) => {
    if (i === 0) return yo;
    if (i === 3) return v.root + (v.vowel && v.type === 'ir' ? 'ímos' : e);
    if (i === 4) return v.root + (v.vowel && v.type === 'ir' ? 'ís' : e);
    return v.strong + e;
  });
}

function gerundOf(v) {
  if (v.spec.ger) return v.prefix + v.spec.ger;
  if (v.vowel || v.uir) return v.root + 'yendo';
  if (v.ny) return v.root + 'endo';
  return v.weak + (v.type === 'ar' ? 'ando' : 'iendo');
}

function participleOf(v) {
  const { base, root } = v;
  if (/scribir$/.test(base) && base !== 'escribir') return root.slice(0, -4) + 'scrito';
  if (/cubrir$/.test(base) && base !== 'cubrir') return root.slice(0, -5) + 'cubierto';
  if (/abrir$/.test(base) && base !== 'abrir') return root.slice(0, -4) + 'abierto';
  if (v.spec.part) return v.prefix + v.spec.part;
  return root + (v.type === 'ar' ? 'ado' : v.vowel ? 'ído' : 'ido');
}

// The stems of the subjunctive, which also gives the imperatives: [yo tú él ellos, nosotros vosotros].
function subjunctiveStems(v, yo) {
  const { spec, change, root, strong, type } = v;
  const fromYo = /o$/.test(yo.form) && !/^(sé|doy|voy|estoy|soy)$/.test(yo.form) ? yo.form.slice(0, -1) : null;
  if (spec.subj) return [spec.subj, spec.subj];
  if (change && v.spelled) return [fromYo, change === 'e>i' ? fromYo : spell(root, type, SUBJ[type][3][0])]; // seguir; torcer
  if (change && !spec.yo) return [strong, type !== 'ir' ? root : change === 'e>i' ? strong : v.weak];
  if (v.accent) return [strong, root];
  if (spec.yo || yo.stem !== strong) return [fromYo, fromYo]; // tengo: tenga, tengamos
  return v.uir ? [root + 'y', root + 'y'] : [strong, root];
}

function preteriteOf(v) {
  const { spec, root, type } = v, end = PRET[type];
  return end.map((regEnd, i) => {
    const third = i === 2 || i === 5;
    const part = (stem, e) => ({ stem, end: e, regStem: root, regEnd });
    if (spec.pret || v.ucir) {
      const stem = v.ucir ? root.slice(0, -1) + 'j' : v.prefix + (spec.pret3 && i === 2 ? spec.pret3 : spec.pret);
      return part(stem, /j$/.test(stem) && i === 5 ? 'eron' : PRET_STRONG[i]);
    }
    if ((v.vowel || v.uir) && third) return part(root, i === 2 ? 'yó' : 'yeron');
    if (v.vowel) return part(root, ['í', 'íste', '', 'ímos', 'ísteis'][i]);
    if (third && type === 'ir' && v.change) return part(v.weak, regEnd);
    if (third && v.ny) return part(root, i === 2 ? 'ó' : 'eron');
    return part(i === 0 && type === 'ar' ? spell(root, 'ar', 'é') : root, regEnd);
  });
}

// "tú" in a command: a short form of its own (ten, detén), or the present of "él".
function commandTu(v) {
  const short = v.spec.tu, end = v.type === 'ar' ? 'a' : 'e';
  if (!short) return { stem: v.strong, end, regStem: v.root, regEnd: end };
  return { plain: v.prefix + (v.prefix && /^(ten|ven|pon)$/.test(short) ? short[0] + accented(short[1]) + short.slice(2) : short) };
}

// ---- Putting them together ----

const REFLEXIVE = ['me', 'te', 'se', 'nos', 'os', 'se'], COMMAND_REFLEXIVE = ['te', 'se', 'nos', 'os', 'se'];
const starred = (irregular, form) => (irregular ? '*' : '') + form;
const isStarred = (form) => form[0] === '*';
const before = (pronoun, form) => (isStarred(form) ? `*${pronoun} ${form.slice(1)}` : `${pronoun} ${form}`);

export function conjugateVerb(infinitive, english) {
  const inf = String(infinitive || '').trim().toLowerCase(), p = parse(inf);
  if (!p) return null;
  const { base, type, reflexive } = p, literal = LITERAL_VERBS[base];
  const result = (row, tenses, notes, level) => ({ row: [inf, english || '', ...row], tenses, notes, level, reflexive });
  if (literal && !/eír$/.test(base) && !/^(pre|en|re)ver$/.test(base)) return result(literal.row, literal.tenses, [], 'verified');
  if (/eír$/.test(base) || /^(pre|en|re)ver$/.test(base) || /^(ir|ser|ver|haber|estar|dar)$/.test(base)) return null; // not described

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
    return { stem: type === 'ar' ? spell(stem, 'ar', end[0]) : stem, end, regStem: root, regEnd: end };
  });
  const commands = [commandTu(v), subjunctive[2], subjunctive[3], null, subjunctive[5]].map((part, i) => {
    if (!part) return !reflexive ? `${base.slice(0, -1)}-d` : type === 'ir' ? `${root}íos` : `${base.slice(0, -1)}os`; // convertid + os: convertíos
    const form = write(part);
    if (!reflexive) return form;
    const word = form.replace('*', '').replace('-', '');
    return starred(isStarred(form), withClitic(i === 2 ? word.replace(/s$/, '') : word, COMMAND_REFLEXIVE[i]));
  });
  const tenses = {
    preterito: tense(preteriteOf(v)),
    futuro: tense(future(FUT)),
    imperfecto: tense(IMPF[type].map((end) => ({ stem: root, end, regStem: root, regEnd: end }))),
    condicional: tense(future(COND)),
    imperativo: {
      afirmativo: commands,
      negativo: subjunctive.slice(1).map((part, i) => (reflexive ? before(COMMAND_REFLEXIVE[i], write(part)) : write(part))),
    },
  };

  const notes = [];
  if (/decir$/.test(base) && base !== 'decir') notes.push('Derived from decir: the future and imperative can differ - please check.');
  if (v.level === 'regular') notes.push('No irregularity known for this verb - treated as regular. Please check the forms.');
  if (reflexive) notes.push('Reflexive verb: pronouns added.');
  return result(row, tenses, notes, v.level);
}
