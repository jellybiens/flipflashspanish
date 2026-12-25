/* Spanish verb conjugation engine (in-page, no network).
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

var VOWELS = 'aeiouáéíóúü';
var STRIP = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
function strip(s) {
  return String(s).replace(/[áéíóú]/g, function (c) {
    return STRIP[c];
  });
}
function isVowel(c) {
  return !!c && VOWELS.indexOf(c) >= 0;
}
var ACCENT_OF = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };

// ---------------------------------------------------------------- stress
// Splits a word into vowel nuclei so a written accent can be moved when a
// pronoun is attached (conviértete, convirtámonos, convirtiéndose...).
function nuclei(word) {
  var res = [];
  var i = 0;
  while (i < word.length) {
    var c = word[i];
    var silentU = c === 'u' && i > 0 && (word[i - 1] === 'q' || (word[i - 1] === 'g' && 'eiéí'.indexOf(word[i + 1]) >= 0));
    if (isVowel(c) && !silentU) {
      var start = i;
      var j = i + 1;
      while (j < word.length && isVowel(word[j])) {
        var a = word[j - 1];
        var b = word[j];
        var weakA = 'iuü'.indexOf(a) >= 0;
        var weakB = 'iuü'.indexOf(b) >= 0;
        if (weakA || weakB) j++;
        else break;
      }
      res.push({ s: start, e: j });
      i = j;
    } else i++;
  }
  return res;
}
function stressedIndex(word) {
  var ns = nuclei(word);
  if (!ns.length) return -1;
  for (var k = 0; k < ns.length; k++) {
    var seg = word.slice(ns[k].s, ns[k].e);
    if (/[áéíóú]/.test(seg)) return k;
  }
  var last = word[word.length - 1];
  var open = isVowel(last) || last === 'n' || last === 's';
  if (ns.length === 1) return 0;
  return open ? ns.length - 2 : ns.length - 1;
}
function accentNucleus(word, ns, k) {
  var seg = word.slice(ns.s, ns.e);
  var strip1 = strip(seg);
  var pos = -1;
  var m = strip1.search(/[aeo]/);
  if (m >= 0) pos = m;
  else {
    pos = strip1.length > 1 ? strip1.length - 1 : 0; // iu / ui -> second
  }
  var ch = strip1[pos];
  var newSeg = seg.slice(0, pos) + (ACCENT_OF[ch] || ch) + seg.slice(pos + 1);
  return word.slice(0, ns.s) + newSeg + word.slice(ns.e);
}
function unaccent(word) {
  return strip(word.replace(/ü/g, 'ü')).replace(/ü/g, 'ü');
}
// Re-writes the accents of `word` so that it keeps the stress it had in
// `original` (index of the stressed nucleus), following the written-accent rules.
function reaccent(word, stressK) {
  var plainWord = word.replace(/[áéíóú]/g, function (c) {
    return STRIP[c];
  });
  var ns = nuclei(plainWord);
  if (!ns.length) return word;
  var n = ns.length;
  var last = plainWord[plainWord.length - 1];
  var open = isVowel(last) || last === 'n' || last === 's';
  var need;
  if (n === 1) need = false;
  else if (open) need = stressK !== n - 2;
  else need = stressK !== n - 1;
  var seg = plainWord.slice(ns[stressK].s, ns[stressK].e);
  if (!need && seg.length === 1 && 'iu'.indexOf(seg) >= 0) {
    // stressed weak vowel next to another vowel (hiatus) always carries the accent
    var prev = plainWord[ns[stressK].s - 1];
    var next = plainWord[ns[stressK].e];
    if (isVowel(prev) || isVowel(next)) need = true;
  }
  return need ? accentNucleus(plainWord, ns[stressK]) : plainWord;
}
function withClitic(word, clitic) {
  var k = stressedIndex(word);
  return reaccent(word + clitic, k);
}

// ------------------------------------------------------------- endings
var PRES = {
  ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
  er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
  ir: ['o', 'es', 'e', 'imos', 'ís', 'en'],
};
var PRET = {
  ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
  er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
};
var PRET_STRONG = ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'];
var IMPF = {
  ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
  er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
};
var FUT = ['é', 'ás', 'á', 'emos', 'éis', 'án'];
var COND = ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'];
var SUBJ = {
  ar: ['e', 'es', 'e', 'emos', 'éis', 'en'],
  er: ['a', 'as', 'a', 'amos', 'áis', 'an'],
  ir: ['a', 'as', 'a', 'amos', 'áis', 'an'],
};

// ---------------------------------------------------------------- lexicon
function words(s) {
  return s.split(/\s+/).filter(Boolean);
}
var E_IE = words(
  'pensar empezar comenzar cerrar despertar sentar recomendar negar perder entender querer defender encender atender tender extender ascender descender verter nevar temblar tropezar confesar calentar regar sembrar merendar mentar acertar apretar atravesar gobernar helar fregar quebrar segregar plegar cegar manifestar serrar enterrar asentar alentar arrendar errar heder hender trasegar denegar renegar replegar desplegar entenderse reventar sosegar escarmentar concertar desconcertar despertarse sentarse cerrarse empezarse atentar aterrar aferrar ahogar'
).filter(function (w) {
  return w !== 'ahogar' && w !== 'aterrar' && w !== 'aferrar' && w !== 'atentar' && w !== 'entenderse' && w !== 'despertarse' && w !== 'sentarse' && w !== 'cerrarse' && w !== 'empezarse';
});
var E_IE_IR = words('discernir adquirir inquirir concernir');
var I_IE = words('adquirir inquirir');
var O_UE = words(
  'contar costar encontrar mostrar demostrar probar aprobar comprobar recordar volar soñar almorzar colgar rogar forzar esforzar reforzar mover promover conmover remover volver devolver envolver revolver resolver absolver disolver doler morder oler soler llover torcer cocer acordar acostar apostar renovar sonar tronar volcar descontar recontar desencontrar consolar poblar repoblar degollar engrosar trocar tostar renovar avergonzar rodar mostrar moler remolar holgar poder dormir morir acordarse acostarse recostar encontrarse regoldar'
).filter(function (w) {
  return ['poder', 'acordarse', 'acostarse', 'encontrarse', 'regoldar', 'remolar'].indexOf(w) < 0;
});
var U_UE = ['jugar'];
var E_I = words(
  'pedir servir repetir seguir conseguir perseguir proseguir elegir reelegir corregir vestir medir competir impedir despedir derretir regir teñir gemir concebir rendir reñir ceñir colegir embestir expedir desvestir henchir revestir travestir freír'
).filter(function (w) {
  return w !== 'freír';
});
var IRREGULAR_BASES_ORDER = ['tener', 'venir', 'poner', 'hacer', 'traer', 'caer', 'salir', 'valer'];
var PREFIXES = words(
  'a abs ad con contra de des dis en entre ex im in inter ob per pre pro re retro sobre sos sub subs super trans man com pos anti bien mal equi su o sus predis'
);

// fully described irregular verbs (taken from the app's hand-checked data)
var LITERAL = {};
var SPEC = {
  tener: { yo: 'tengo', change: 'e>ie', pret: 'tuv', fut: 'tendr', tu: 'ten' },
  venir: { yo: 'vengo', change: 'e>ie', pret: 'vin', fut: 'vendr', tu: 'ven' },
  poner: { yo: 'pongo', pret: 'pus', fut: 'pondr', tu: 'pon', part: 'puesto' },
  hacer: { yo: 'hago', pret: 'hic', pret3: 'hiz', fut: 'har', tu: 'haz', part: 'hecho' },
  traer: { yo: 'traigo', pret: 'traj', ger: 'trayendo', part: 'traído' },
  caer: { yo: 'caigo', ger: 'cayendo', part: 'caído' },
  salir: { yo: 'salgo', fut: 'saldr', tu: 'sal' },
  valer: { yo: 'valgo', fut: 'valdr', tu: 'val' },
};
var OWN = {
  decir: { yo: 'digo', change: 'e>i', pret: 'dij', fut: 'dir', tu: 'di', part: 'dicho', ger: 'diciendo' },
  saber: { yo: 'sé', pret: 'sup', fut: 'sabr', subj: 'sep' },
  poder: { change: 'o>ue', pret: 'pud', fut: 'podr', ger: 'pudiendo' },
  querer: { change: 'e>ie', pret: 'quis', fut: 'querr' },
  caber: { yo: 'quepo', pret: 'cup', fut: 'cabr', subj: 'quep' },
  andar: { pret: 'anduv' },
  oír: { yo: 'oigo', strong: 'oy', ger: 'oyendo', part: 'oído' },
  morir: { change: 'o>ue', part: 'muerto' },
  abrir: { part: 'abierto' },
  cubrir: { part: 'cubierto' },
  escribir: { part: 'escrito' },
  romper: { part: 'roto' },
  volver: { change: 'o>ue', part: 'vuelto' },
  resolver: { change: 'o>ue', part: 'resuelto' },
  freír: { part: 'frito' },
};
var ACCENT_IAR = words('enviar confiar guiar variar esquiar fiar criar ampliar enfriar vaciar liar rociar espiar resfriar desviar telegrafiar fotografiar');
var ACCENT_UAR = words('continuar actuar graduar situar efectuar evaluar acentuar insinuar puntuar valuar habituar exceptuar fluctuar atenuar');

// ----------------------------------------------------------------- helpers
function swapLast(root, from, to) {
  var i = root.lastIndexOf(from);
  if (i < 0) return root;
  return root.slice(0, i) + to + root.slice(i + from.length);
}
// apply an e>ie style change to the last matching vowel of the root
function changeStem(root, kind) {
  if (kind === 'e>ie') return swapLast(root, 'e', 'ie');
  if (kind === 'i>ie') return swapLast(root, 'i', 'ie');
  if (kind === 'e>i') return swapLast(root, 'e', 'i');
  if (kind === 'o>ue') {
    var i = root.lastIndexOf('o');
    if (i < 0) return root;
    var rep = i === 0 ? 'hue' : 'ue';
    return root.slice(0, i) + rep + root.slice(i + 1);
  }
  if (kind === 'u>ue') return swapLast(root, 'u', 'ue');
  if (kind === 'o>u') return swapLast(root, 'o', 'u');
  if (kind === 'e>i3') return swapLast(root, 'e', 'i');
  return root;
}
// spelling changes needed so the sound stays the same before the next letter
function ortho(stem, type, next) {
  var soft = 'eiéí'.indexOf(next) >= 0;
  var hard = 'oaóá'.indexOf(next) >= 0;
  if (type === 'ar' && soft) {
    if (/c$/.test(stem)) return stem.slice(0, -1) + 'qu';
    if (/g$/.test(stem)) return stem + 'u';
    if (/z$/.test(stem)) return stem.slice(0, -1) + 'c';
    if (/gu$/.test(stem) && stem.__guar) return stem.slice(0, -1) + 'ü';
  }
  return stem;
}

function parse(inf) {
  var reflexive = false;
  var base = inf;
  if (/(ar|er|ir|ír)se$/.test(inf)) {
    reflexive = true;
    base = inf.slice(0, -2);
  }
  var m = /^(.*?)(ar|er|ir|ír)$/.exec(base);
  if (!m || !m[1]) return null;
  var type = strip(m[2]);
  return { inf: inf, base: base, reflexive: reflexive, type: type, accentedIr: m[2] === 'ír', root: m[1] };
}

// find irregular spec (own or derived from a base verb by prefix)
function findSpec(base) {
  if (OWN[base]) return { spec: OWN[base], prefix: '', baseName: base };
  if (SPEC[base]) return { spec: SPEC[base], prefix: '', baseName: base };
  for (var i = 0; i < IRREGULAR_BASES_ORDER.length; i++) {
    var b = IRREGULAR_BASES_ORDER[i];
    if (base.length > b.length && base.slice(-b.length) === b) {
      var pre = base.slice(0, -b.length);
      if (PREFIXES.indexOf(pre) >= 0) return { spec: SPEC[b], prefix: pre, baseName: b };
    }
  }
  var derived = [['escribir', 'scribir'], ['cubrir', 'cubrir'], ['abrir', 'abrir'], ['volver', 'volver'], ['poner', 'poner']];
  for (var k = 0; k < derived.length; k++) {
    var d = derived[k];
    var pat = d[0];
    if (pat === 'escribir' && /scribir$/.test(base) && base !== 'escribir') return { spec: OWN.escribir, prefix: '', baseName: 'escribir' };
    if (pat === 'cubrir' && /cubrir$/.test(base) && base !== 'cubrir') return { spec: OWN.cubrir, prefix: '', baseName: 'cubrir' };
    if (pat === 'abrir' && /abrir$/.test(base) && base !== 'abrir') return { spec: OWN.abrir, prefix: '', baseName: 'abrir' };
    if (pat === 'volver' && /volver$/.test(base) && base !== 'volver') return { spec: OWN.volver, prefix: '', baseName: 'volver' };
  }
  return null;
}

function stemChangeOf(base, root, type) {
  if (E_IE.indexOf(base) >= 0 || E_IE_IR.indexOf(base) >= 0) return 'e>ie';
  if (I_IE.indexOf(base) >= 0) return 'i>ie';
  if (O_UE.indexOf(base) >= 0) return 'o>ue';
  if (U_UE.indexOf(base) >= 0) return 'u>ue';
  if (E_I.indexOf(base) >= 0) return 'e>i';
  if (type === 'ir' && /(ent|ert|er)$/.test(root) && !/^(hervir)$/.test(base)) {
    // sentir, mentir, convertir, preferir, sugerir, requerir ...
    if (/(entir|ertir|erir)$/.test(base)) return 'e>ie';
  }
  if (type === 'ir' && base === 'hervir') return 'e>ie';
  return null;
}

// ------------------------------------------------------------------ main
export function conjugateVerb(infinitive, english, options) {
  options = options || {};
  var inf = String(infinitive || '').trim().toLowerCase();
  var p = parse(inf);
  if (!p) return null;
  var notes = [];
  var base = p.base;
  var type = p.type;
  var rootStr = p.root;
  var level = 'regular';

  if (/eír$/.test(base) || /^(pre|en|re)ver$/.test(base) || /^(ir|ser|ver|haber|estar|dar)(se)?$/.test(inf) && !LITERAL[base]) return null;
  if (LITERAL[base]) {
    return finish(inf, english, literalConj(base, p), [], 'verified', p);
  }

  var found = findSpec(base);
  var spec = found ? found.spec : {};
  var prefix = found ? found.prefix : '';
  if (found) level = 'verified';
  var change = spec.change || stemChangeOf(base, rootStr, type);
  if (change && !found) level = 'pattern';
  if (level === 'regular' && (/(c|g|z|gu)$/.test(rootStr) && type !== 'ir' || /(c|g|gu)$/.test(rootStr) && (type === 'er' || type === 'ir') || /(ñ|ll)$/.test(rootStr) || /u$/.test(rootStr) && type === 'ir' || /[aeo]$/.test(rootStr) && (type === 'er' || type === 'ir') || ACCENT_IAR.indexOf(base) >= 0 || ACCENT_UAR.indexOf(base) >= 0)) level = 'pattern';
  if (/decir$/.test(base) && base !== 'decir') notes.push('Derived from decir: the future and imperative can differ - please check.');

  // ---- spelling environment
  var endsCar = type === 'ar' && /c$/.test(rootStr);
  var endsGar = type === 'ar' && /g$/.test(rootStr);
  var endsZar = type === 'ar' && /z$/.test(rootStr);
  var endsGuar = type === 'ar' && /gu$/.test(rootStr);
  var endsGer = (type === 'er' || type === 'ir') && /g$/.test(rootStr);
  var endsGuir = type === 'ir' && /gu$/.test(rootStr);
  var endsCer = (type === 'er' || type === 'ir') && /c$/.test(rootStr);
  var endsUir = type === 'ir' && /u$/.test(rootStr) && !/[gq]u$/.test(rootStr);
  var vowelRoot = (type === 'er' || type === 'ir') && /[aeo]$/.test(rootStr) && !p.accentedIr || (p.accentedIr && /[aeo]$/.test(rootStr));
  if (base === 'reír' || base === 'oír') vowelRoot = true;
  var endsNLl = (type === 'er' || type === 'ir') && /(ñ|ll)$/.test(rootStr);
  var accentVerb = ACCENT_IAR.indexOf(base) >= 0 || ACCENT_UAR.indexOf(base) >= 0;
  var ucir = type === 'ir' && /duc$/.test(rootStr);

  // ---- stems
  var strong = rootStr; // stem for yo/tú/él/ellos
  if (change) strong = changeStem(rootStr, change);
  if (spec.strong) strong = spec.strong;
  if (accentVerb) strong = rootStr.slice(0, -1) + ACCENT_OF[rootStr.slice(-1)];
  if (endsUir) strong = rootStr + 'y';
  if (prefix && spec.change) strong = changeStem(rootStr, spec.change);

  // yo form
  var yoStem = null; // stem used for yo (and subjunctive) when irregular
  var yoForm = null;
  if (spec.yo) yoForm = prefix + spec.yo;
  else if (endsCer) {
    var beforeC = rootStr.slice(-2, -1);
    if (isVowel(beforeC) || ucir) yoStem = rootStr.slice(0, -1) + 'zc';
    else yoStem = rootStr.slice(0, -1) + 'z';
    if (['hacer'].indexOf(base) >= 0) yoStem = null;
  } else if (endsGer) yoStem = rootStr.slice(0, -1) + 'j';
  else if (endsGuir) yoStem = rootStr.slice(0, -2) + 'g';
  if (change && !yoForm && !yoStem) yoStem = strong; // the stem change shows in yo
  if (change && !yoForm && yoStem && yoStem === strong && endsCer) {
    // cocer / torcer: o>ue + c>z
    yoStem = changeStem(rootStr, change);
    yoStem = yoStem.slice(0, -1) + 'z';
  }
  if (change && !yoForm && endsGuir) yoStem = changeStem(rootStr, change).slice(0, -2) + 'g';
  if (change && !yoForm && endsGer) yoStem = changeStem(rootStr, change).slice(0, -1) + 'j';
  if (change && !yoForm && endsCar) yoStem = changeStem(rootStr, change);
  if (!yoForm && yoStem == null) yoStem = strong;
  if (!yoForm) {
    if (spec.change || change) {
      // yo takes the stem change (almost always)
    }
    yoForm = yoStem + 'o';
    if (endsUir) yoForm = rootStr + 'yo';
  }

  // ---- present row
  var presEnd = PRES[type];
  var regRoot = rootStr;
  function regPres(i) {
    return regRoot + presEnd[i];
  }
  var present = [];
  present[0] = yoForm;
  var strongIdx = [1, 2, 5];
  strongIdx.forEach(function (i) {
    present[i] = strong + presEnd[i];
  });
  if (spec.strong === 'oy') {
    present[1] = 'oyes';
    present[2] = 'oye';
    present[5] = 'oyen';
  }
  present[3] = regRoot + presEnd[3];
  present[4] = regRoot + presEnd[4];
  if (vowelRoot && type === 'ir') {
    present[3] = regRoot + 'ímos';
    present[4] = regRoot + 'ís';
  }

  // gerund / participle
  var gerund;
  var weak3 = rootStr; // stem for 3rd person preterite (-ir stem changers) and gerund
  if (type === 'ir' && change) {
    if (change === 'e>ie' || change === 'e>i') weak3 = changeStem(rootStr, 'e>i');
    else if (change === 'o>ue') weak3 = changeStem(rootStr, 'o>u');
    else if (change === 'i>ie') weak3 = rootStr;
  }
  if (found && prefix && spec.change && type === 'ir') weak3 = changeStem(rootStr, 'e>i');
  var gerStem = weak3;
  if (spec.ger) gerund = prefix + spec.ger;
  else if (vowelRoot || endsUir) gerund = (endsUir ? rootStr : rootStr) + 'yendo';
  else if (endsNLl) gerund = rootStr + 'endo';
  else gerund = gerStem + (type === 'ar' ? 'ando' : 'iendo');
  if (base === 'ir') gerund = 'yendo';
  var participle;
  if (spec.part) participle = prefix + spec.part;
  else if (base === 'decir') participle = 'dicho';
  else if (type === 'ar') participle = rootStr + 'ado';
  else if (vowelRoot) participle = rootStr + 'ído';
  else participle = rootStr + 'ido';
  if (/(scribir)$/.test(base) && base !== 'escribir') participle = rootStr.slice(0, -4) + 'scrito';
  if (/cubrir$/.test(base) && base !== 'cubrir') participle = rootStr.slice(0, -5) + 'cubierto';
  if (/abrir$/.test(base) && base !== 'abrir') participle = rootStr.slice(0, -4) + 'abierto';

  // ---- subjunctive stems (also give the imperatives)
  var yoSub = null;
  if (/o$/.test(yoForm) && !/^(sé|doy|voy|estoy|soy)$/.test(yoForm)) yoSub = yoForm.slice(0, -1);
  if (spec.subj) yoSub = spec.subj;
  var subjStrong;
  var subjWeak;
  if (spec.subj) {
    subjStrong = subjWeak = spec.subj;
  } else if (spec.yo || (yoStem && yoStem !== strong && !change) || endsCer || endsGer || endsGuir) {
    // go-verbs and spelling changes: yo's stem everywhere
    subjStrong = yoSub;
    subjWeak = yoSub;
    if (change && endsCer) {
      subjStrong = yoSub;
      subjWeak = yoSub;
    }
    if (spec.yo && change) {
      subjStrong = yoSub;
      subjWeak = yoSub;
    }
  } else {
    subjStrong = endsUir ? rootStr + 'y' : strong;
    subjWeak = endsUir ? rootStr + 'y' : rootStr;
    if (type === 'ir' && change) subjWeak = weak3;
    if (change === 'e>i') subjWeak = strong;
  }
  if (accentVerb) {
    subjStrong = strong;
    subjWeak = rootStr;
  }
  if (change && !spec.subj && !spec.yo && !(endsCer || endsGer || endsGuir)) {
    subjStrong = strong;
    if (type === 'ir') subjWeak = change === 'e>i' ? strong : weak3;
    else subjWeak = rootStr;
  }
  if (change && !spec.subj && (endsCer || endsGer || endsGuir)) {
    // e.g. seguir (e>i + gu>g), elegir, corregir, torcer, cocer, volver-types
    subjStrong = yoSub;
    subjWeak = type === 'ir' && change === 'e>i' ? yoSub : subjWeak === undefined ? rootStr : yoSub;
    if (!(change === 'e>i')) {
      // cocer / torcer: nosotros uses the plain root
      subjWeak = undefined;
      var plainWeak = rootStr;
      var ssn = SUBJ[type];
      subjWeak = ortho2(plainWeak, type, ssn[3][0]);
    }
  }
  function ortho2(stem, tp, next) {
    var hard = 'aoáó'.indexOf(next) >= 0;
    var soft = 'eié'.indexOf(next) >= 0;
    if (tp === 'ar' && soft) {
      if (/c$/.test(stem)) return stem.slice(0, -1) + 'qu';
      if (/gu$/.test(stem)) return stem.slice(0, -1) + 'ü';
      if (/g$/.test(stem)) return stem + 'u';
      if (/z$/.test(stem)) return stem.slice(0, -1) + 'c';
    }
    if ((tp === 'er' || tp === 'ir') && hard) {
      if (/g$/.test(stem)) return stem.slice(0, -1) + 'j';
      if (/gu$/.test(stem) && tp === 'ir') return stem.slice(0, -2) + 'g';
      if (/c$/.test(stem)) {
        var before = stem.slice(-2, -1);
        return stem.slice(0, -1) + (isVowel(before) ? 'zc' : 'z');
      }
    }
    return stem;
  }
  function subjForm(i) {
    var sub = SUBJ[type][i];
    var st = i === 3 || i === 4 ? subjWeak : subjStrong;
    if (spec.subjFull) return spec.subjFull[i];
    if (type === 'ar') st = ortho2(st, 'ar', sub[0]);
    return { stem: st, end: sub };
  }
  // For -er/-ir verbs with a yo-derived stem the stem already has its spelling change.

  // ---- preterite
  var pret = [];
  var pretEnd = PRET[type];
  var regPretStem = rootStr;
  var starFlags = [];
  for (var i = 0; i < 6; i++) {
    var st;
    var en;
    if (spec.pret || ucir) {
      var ps = spec.pret ? prefix + spec.pret : rootStr.slice(0, -1) + 'j'; // conduc- -> conduj-
      if (ucir) ps = rootStr.slice(0, -1) + 'j';
      st = ps;
      if (spec.pret3 && i === 2) st = prefix + spec.pret3;
      en = PRET_STRONG[i];
      if (/j$/.test(ps) && i === 5) en = 'eron';
      if (spec.pret3 && i === 2) en = 'o';
    } else if (vowelRoot && (i === 2 || i === 5)) {
      st = rootStr;
      en = i === 2 ? 'yó' : 'yeron';
    } else if (endsUir && (i === 2 || i === 5)) {
      st = rootStr;
      en = i === 2 ? 'yó' : 'yeron';
    } else if (vowelRoot) {
      st = rootStr;
      en = ['í', 'íste', '', 'ímos', 'ísteis', ''][i];
      if (type === 'er' && false) en = pretEnd[i];
    } else if (type !== 'ar' && (i === 2 || i === 5) && change && type === 'ir') {
      st = weak3;
      en = pretEnd[i];
    } else if (endsNLl && (i === 2 || i === 5)) {
      st = rootStr;
      en = i === 2 ? 'ó' : 'eron';
    } else {
      st = rootStr;
      en = pretEnd[i];
      if (i === 0 && type === 'ar') {
        st = ortho2(rootStr, 'ar', 'é');
      }
    }
    pret.push({ stem: st, end: en, regStem: rootStr, regEnd: pretEnd[i] });
  }
  if (endsUir) {
    pret[0].end = 'í';
  }

  // ---- imperfect
  var impfEnd = IMPF[type];
  var impf = impfEnd.map(function (e) {
    return { stem: rootStr, end: e, regStem: rootStr, regEnd: e };
  });

  // ---- future / conditional
  var infPlain = strip(base);
  var futStem = spec.fut ? prefix + spec.fut : infPlain;
  var fut = FUT.map(function (e) {
    return { stem: futStem, end: e, regStem: infPlain, regEnd: e };
  });
  var cond = COND.map(function (e) {
    return { stem: futStem, end: e, regStem: infPlain, regEnd: e };
  });

  // ---- imperatives
  var impAff = [];
  var impNeg = [];
  var tuForm = null;
  if (spec.tu) {
    var short = spec.tu;
    tuForm = prefix + short;
    if (prefix && /^(ten|ven|pon)$/.test(short)) tuForm = prefix + ACCENT_OF[short[1]] + short.slice(2);
    if (prefix && /^(ten|ven|pon)$/.test(short)) tuForm = prefix + short[0] + ACCENT_OF[short[1]] + short.slice(2);
  }
  var tuPart = { stem: strong, end: type === 'ar' ? 'a' : 'e', regStem: rootStr, regEnd: type === 'ar' ? 'a' : 'e' };
  var subjList = [];
  for (var s = 0; s < 6; s++) subjList.push(subjForm(s));
  function fromSubj(idx, regIdx) {
    var f = subjList[idx];
    return { stem: f.stem, end: f.end, regStem: rootStr, regEnd: SUBJ[type][idx] };
  }
  impAff.push(tuForm ? { plain: tuForm, star: true } : tuPart);
  impAff.push(fromSubj(2));
  impAff.push(fromSubj(3));
  impAff.push({ vos: true });
  impAff.push(fromSubj(5));
  impNeg.push(fromSubj(1));
  impNeg.push(fromSubj(2));
  impNeg.push(fromSubj(3));
  impNeg.push(fromSubj(4));
  impNeg.push(fromSubj(5));

  // ---- build output strings
  function fmt(part) {
    if (part.plain != null) return (part.star ? '*' : '') + part.plain;
    var star = strip(part.stem) !== strip(part.regStem) || strip(part.end) !== strip(part.regEnd) || (accentVerb && part.stem !== part.regStem);
    return (star ? '*' : '') + part.stem + '-' + part.end;
  }
  var reflexivePron = ['me', 'te', 'se', 'nos', 'os', 'se'];
  function pron(i, s) {
    if (!p.reflexive) return s;
    if (s[0] === '*') return '*' + reflexivePron[i] + ' ' + s.slice(1);
    return reflexivePron[i] + ' ' + s;
  }

  // present row strings with irregular stars
  function starPres(i) {
    var f = present[i];
    var reg = regPres(i);
    var irregular = f !== reg && strip(f) !== strip(reg);
    if (accentVerb && f !== reg && strip(f) === strip(reg)) irregular = true;
    if (i === 3 || i === 4) irregular = f !== reg && strip(f) !== strip(reg);
    return (irregular ? '*' : '') + f;
  }
  var row = [inf, english || ''];
  var presOut = [];
  for (var pi = 0; pi < 6; pi++) {
    var s0 = starPres(pi);
    presOut.push(s0);
  }
  // order in row: yo, tú, él, nosotros, vosotros, ellos
  var rowForms = [0, 1, 2, 3, 4, 5].map(function (k) {
    return pron(k, presOut[k]);
  });
  var regGer = type === 'ar' ? rootStr + 'ando' : rootStr + 'iendo';
  var gerOut = (gerund !== regGer ? '*' : '') + gerund;
  var regPart = type === 'ar' ? rootStr + 'ado' : rootStr + 'ido';
  var partOut = (participle !== regPart ? '*' : '') + participle;
  if (p.reflexive) {
    var g = withClitic(gerund, 'se');
    gerOut = (gerund !== regGer ? '*' : '') + g;
  }
  row = row.concat(rowForms, [gerOut, partOut]);

  function tenseList(list) {
    return list.map(function (part, i) {
      return pron(i, fmt(part));
    });
  }
  var tenses = {
    preterito: tenseList(pret),
    futuro: tenseList(fut),
    imperfecto: tenseList(impf),
    condicional: tenseList(cond),
  };
  // imperatives
  var afirm = [];
  var neg = [];
  var infNoR = strip(base).slice(0, -1);
  impAff.forEach(function (part, i) {
    if (part.vos) {
      var vos = base.slice(0, -1) + '-d';
      if (p.reflexive) {
        // convertid + os -> convertíos; levantad + os -> levantaos
        vos = type === 'ir' ? rootStr + 'íos' : base.slice(0, -1) + 'os';
        if (base === 'ir') vos = 'idos';
      }
      afirm.push(vos);
      return;
    }
    var txt = fmt(part);
    if (p.reflexive) {
      var star = txt[0] === '*';
      var plainTxt = (star ? txt.slice(1) : txt).replace('-', '');
      var cl = ['te', 'se', 'nos', 'os', 'se'][i];
      if (i === 2) plainTxt = plainTxt.replace(/s$/, '');
      txt = (star ? '*' : '') + withClitic(plainTxt, cl);
    }
    afirm.push(txt);
  });
  impNeg.forEach(function (part, i) {
    var txt = fmt(part);
    var cl = ['te', 'se', 'nos', 'os', 'se'][i];
    if (p.reflexive) {
      if (txt[0] === '*') txt = '*' + cl + ' ' + txt.slice(1);
      else txt = cl + ' ' + txt;
    }
    neg.push(txt);
  });
  tenses.imperativo = { afirmativo: afirm, negativo: neg };

  if (level === 'regular') notes.push('No irregularity known for this verb - treated as regular. Please check the forms.');
  if (p.reflexive) notes.push('Reflexive verb: pronouns added.');
  return { row: row, tenses: tenses, notes: notes, level: level, reflexive: p.reflexive };
}

function finish(inf, english, conj, notes, level, p) {
  var row = [inf, english || ''].concat(conj.row);
  return { row: row, tenses: conj.tenses, notes: notes, level: level, reflexive: p.reflexive };
}
function literalConj(base) {
  return LITERAL[base];
}

function setLiteral(map) {
  Object.keys(map).forEach(function (k) {
    LITERAL[k] = map[k];
  });
}

setLiteral(LITERAL_VERBS);
