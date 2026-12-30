// A session: which question comes next, what stands beside the right answer, and what an answer does.
// Nothing here knows about a screen; features/adventure/lessons shows it.

import { DEFAULT_VERB_TENSES } from '../data/verb-tenses.js';
import { DEFAULT_VERBS } from '../data/verbs.js';
import { chLearnNote, chOnceNote, chOtherMeanings } from './notes.js';
import { chForm } from './persons.js';
import { chArticle, chCap, chLower, chNorm, chPick, chSameWords, chShuffle, chWords } from './text.js';
import { chMayStandBeside, chWho } from './verb-items.js';
import {
  chAltsOf, chInWay, chKin, chOneMeaning, chOtherArticle, chOtherMeaning, chPlain, chSameKin, chSameTags, chShare,
  chSomeOf, chWaysOf, chWordItem, grammarHere,
} from './word-items.js';
import { adjectiveCategories, nounCategories, verbs } from './words.js';

// The engine part (items, questions, distractors, queue, lives, streaks) has
// no DOM code, so it is easy to test. The screen part follows it.
export const CH = {
  cap: chCap, norm: chNorm, article: chArticle, shuffle: chShuffle, plain: chPlain, words: chWords,
  LIVES: 3,
  MILESTONES: [5, 10, 15, 20],
  FEEDBACK_MS: { correct: 750, wrong: 2600 },
};
CH.alsoRight = (p, item, side) =>
  side === 'es' ? chSameTags(p, item) && chAltsOf(p).some((x) => chNorm(x) === chNorm(item.en)) : p.es.toLowerCase() === item.es.toLowerCase();

// What the learner is asked: the same English with different badges is a different question.
CH.asked = (p, side) => chNorm(p[side]) + (side === 'en' && p.tags && p.tags.length ? '|' + p.tags.join() : '');
CH.itemsFrom = (kind, categories, listField) => {
  const byId = new Map();
  categories.forEach((c) =>
    c[listField].forEach((entry) => {
      const id = `${kind}:${entry[0]}|${entry[1]}`;
      if (!byId.has(id)) byId.set(id, chWordItem(id, kind, entry, [c.key]));
      else byId.get(id).groups.push(c.key);
    }),
  );
  return Array.from(byId.values());
};
CH.infinitiveItems = () =>
  verbs.map((row) => ({ id: `inf:${row[0]}`, en: row[1], es: row[0].replace(/^\*/, ''), groups: ['verbs'], kind: 'infinitive' }));
CH.deckItems = (deck) =>
  deck === 'nouns'
    ? CH.itemsFrom('noun', nounCategories, 'nouns')
    : deck === 'adjectives'
      ? CH.itemsFrom('adjective', adjectiveCategories, 'adjectives')
      : deck === 'grammar'
        ? CH.itemsFrom('grammar', grammarHere(), 'words')
        : CH.infinitiveItems();

// ---- Distractors ----
// Three wrong answers that are the same sort of word, can't also be right,
// and don't repeat each other. `side` is the language of the answers.
CH.distractors = (item, side, pool, fallback) => {
  const prompt = side === 'es' ? 'en' : 'es';
  const promptNorm = CH.asked(item, prompt);
  // Every answer that would be right for this prompt (several words can share a translation).
  const valid = new Set([item[side], ...(side === 'en' ? chAltsOf(item) : [...(item.esAlts || []), ...(item.esAlso || []), ...chKin(item).map((k) => k[0])])].map(chNorm));
  pool.concat(fallback || []).forEach((p) => {
    if (CH.asked(p, prompt) === promptNorm || CH.alsoRight(p, item, side)) valid.add(chNorm(p[side]));
  });
  const mine = chArticle(item[side]);
  const rank = (p) => {
    let score = Math.random();
    if (p.groups && item.groups && p.groups.some((g) => item.groups.includes(g))) score += 3;
    if (p.kind === item.kind) score += 2;
    if (side === 'es' && chArticle(p[side]) === mine) score += 6; // the article shouldn't give it away
    if (side === 'en' && /^to /.test(p[side]) === /^to /.test(item[side])) score += 1;
    if (Math.abs(p[side].length - item[side].length) <= 3) score += 1;
    return score;
  };
  // A word for "you" is never offered beside another word for "you", and a subject pronoun only beside
  // those of the same number (see chMayStandBeside).
  const isYou = (p) => !!p.tags && p.tags.some((t) => t === 'informal' || t === 'formal');
  const beside = chWho(item.es) && chMayStandBeside(item.es);
  // Nor a word that shares a meaning with it (de and desde are both "from"), nor another form of it
  // (nuestro, nuestra), nor two forms of one word.
  const clash = (p) => chShare(p, item) || chSameKin(p, item) || chosen.some((c) => chSameKin(c, p));
  const fair = (p) => !(isYou(item) && isYou(p)) && !(beside && chWho(p.es) && !beside.some((w) => w.word === p.es));
  const chosen = [];
  const used = new Set(valid);
  const take = (list, strict) => {
    list
      .filter((p) => p.id !== item.id && fair(p))
      .map((p) => [rank(p), p])
      .sort((a, b) => b[0] - a[0])
      .forEach(([, p]) => {
        if (chosen.length >= 3) return;
        const n = chNorm(p[side]);
        if (strict && (valid.has(n) || CH.asked(p, prompt) === promptNorm)) return;
        if (used.has(n) || !n || (strict && clash(p)) || chSameKin(p, item) || chosen.some((c) => chSameKin(c, p))) return;
        used.add(n);
        chosen.push(p);
      });
  };
  take(pool, true);
  if (chosen.length < 3) take(fallback || [], true);
  if (chosen.length < 3) take(pool.concat(fallback || []), false); // last resort: still four distinct options
  return chosen;
};

// ---- A session ----
CH.createSession = (items, pool, hooks, opts) => {
  const s = {
    items: new Map(items.map((i) => [i.id, i])),
    pool,
    fallback: hooks && hooks.fallback ? hooks.fallback : [],
    hooks: hooks || {},
    queue: chShuffle(items.map((i) => i.id)),
    twice: new Set((opts && opts.twice) || []), // ids that are asked a second time, after all the others
    first: new Map(), // ... and how they were asked the first time
    total: items.length + ((opts && opts.twice) || []).length,
    done: new Set(),
    lives: CH.LIVES,
    streak: 0,
    best: 0,
    wrong: 0,
    dirs: { en2es: 0, es2en: 0 },
    mode: (opts && opts.mode) || 'normal',
    answerMode: (opts && opts.answerMode) || 'build', // 'build' = Build and Check, 'immediate' = Immediate Feedback
    combo: 0,
    bestCombo: 0,
    listeners: hooks && hooks.listener ? [hooks.listener] : [],
    skipped: 0,
    status: items.length ? 'playing' : 'won',
    q: null,
    lastId: null,
  };
  return s;
};
// Roughly even English->Spanish / Spanish->English over a session, still unpredictable.
CH.pickDirection = (s) => {
  const diff = s.dirs.en2es - s.dirs.es2en;
  if (diff >= 2) return 'es2en';
  if (diff <= -2) return 'en2es';
  return Math.random() < 0.5 ? 'en2es' : 'es2en';
};
CH.nextQuestion = (s) => {
  if (s.status !== 'playing') return null;
  if (!s.queue.length) {
    s.status = 'won';
    return null;
  }
  // Never the same question twice in a row (unless it's the only one left).
  let at = 0;
  if (s.queue.length > 1 && s.queue[0] === s.lastId) at = 1;
  const id = s.queue[at];
  const own = s.items.get(id);
  // a noun comes with "the" or, two times in five, with "a" or "some"; the words around it follow
  const ways = chWaysOf(own), before = s.done.has(id) && s.first.get(id);
  const way = own.way || (ways.length > 1 && (before ? before.way === 'the' : Math.random() < 0.4) ? ways[1] : 'the');
  const inThisWay = way === 'some' ? chSomeOf(own) : chInWay(own, way), item = (before && chOtherMeaning(inThisWay, before.en)) || chOneMeaning(inThisWay), inWay = (list) => (way === 'the' ? list : (list || []).map((p) => chInWay(p, chWaysOf(p)[1] || 'the')));
  const pool = inWay(s.pool), fallback = inWay(s.fallback);
  // whoever makes the session may have it heard instead of read, and then says which way
  const heard = s.hooks.hear && s.hooks.hear(own, own.dir || (before && (before.dir === 'en2es' ? 'es2en' : 'en2es')) || null, s);
  const dir = own.dir || (before ? (before.dir === 'en2es' ? 'es2en' : 'en2es') : heard || CH.pickDirection(s));
  const side = dir === 'en2es' ? 'es' : 'en';
  const prompt = dir === 'en2es' ? 'en' : 'es';
  // Conjugation questions bring their own wrong answers (tiers, best first); exact
  // spelling matters there, so accents are not folded away when removing duplicates.
  let wrongTexts;
  let built = null;
  if (item.build) {
    built = item.build(dir);
    wrongTexts = built.wrong;
  } else if (item.wrongTiers) {
    const seen = new Set([item[side].toLowerCase()]);
    wrongTexts = [];
    // One from each tier first, so the options mix instead of coming from one list.
    const tiers = item.wrongTiers.map((tier) => chShuffle(tier));
    for (let k = 0; wrongTexts.length < 3 && k < 60; k++)
      tiers.forEach((tier) => {
        while (wrongTexts.length < 3 && tier.length) {
          const t = tier.shift();
          if (!seen.has(t.toLowerCase())) {
            seen.add(t.toLowerCase());
            wrongTexts.push(t);
            break;
          }
        }
      });
  } else wrongTexts = CH.distractors(item, side, pool, fallback).map((p) => (side === 'en' ? chAltsOf(p)[0] : p.es));
  const flat = (t) => (Array.isArray(t) ? t.join(' ') : t);
  // A word with several meanings asks for one of them and accepts the others.
  const right = side === 'en' ? (item.wrongTiers ? [item.en] : chAltsOf(item)) : item.esAlts || [item.es];
  const correctText = built ? flat(built.correct) : side === 'en' ? item.en : chPick(right);
  const options = chShuffle([{ text: correctText, correct: true }, ...wrongTexts.map((t) => ({ text: flat(t), correct: false }))]);
  s.dirs[dir]++;
  // Other translations that are also right for this prompt (several words can share one meaning).
  const variants = [];
  if (!built && !item.wrongTiers) {
    const pn = CH.asked(item, prompt);
    pool.concat(fallback || []).forEach((p) => {
      const bare = (x) => !/^(el|la|los|las|un|una|unos|unas) /.test(x.es); // "the glass" is "el vaso", not "vidrio"
      if (p.id !== item.id && p[side] && p[prompt] && (way === 'the' || p.way === way) && !(item.kind === 'noun' && p.kind === 'noun' && bare(p) !== bare(item)) && (CH.asked(p, prompt) === pn || CH.alsoRight(p, item, side))) variants.push(...(side === 'en' ? chAltsOf(p) : p.esAlts || [p.es]));
    });
    variants.push(...right, ...(side === 'es' ? chKin(item).map((k) => k[0]).concat(item.esAlso || []) : []));
  }
  if (built && built.variants) variants.push(...built.variants);
  const tilesWith = (wrong) => CH.makeTiles(built ? built.correct : correctText, wrong, variants, built ? built.must : ways.length ? [chOtherArticle(own, way, side, item.en)] : null, built || {});
  let tileSet = tilesWith(wrongTexts);
  // "for" is also "in order to": wrong words that stand in another right answer fall out, and too few may be left
  for (let k = 0; k < 6 && tileSet.tiles.length < 3 && !built && !item.wrongTiers; k++) tileSet = tilesWith(CH.distractors(item, side, pool, fallback).map((p) => (side === 'en' ? chAltsOf(p)[0] : p.es)));
  s.q = {
    id,
    item: own,
    way,
    dir,
    en: item.en,
    label: item.label || '',
    prompt: built ? built.prompt : item.enVariants && dir === 'en2es' ? chPick(item.enVariants[0].ask) : dir === 'es2en' && item.esAlts ? chPick(item.esAlts) : item[prompt],
    asides: tileSet.asides,
    tags: (built ? built.tags : item.enVariants ? item.enVariants[0].tags : dir === 'en2es' && item.tags) || [],
    options,
    correctIndex: options.findIndex((o) => o.correct),
    tiles: tileSet.tiles,
    accepted: tileSet.accepted,
    correctText: (built && built.show) || correctText,
    note: built ? chOnceNote(s, built.note) : (dir === 'es2en' && chOnceNote(s, chOtherMeanings(item))) || chOnceNote(s, chLearnNote(item, dir, correctText, variants, s)),
    cls: item.cls || '',
    built: [],
    missed: false,
    misses: 0,
    answerMode: s.answerMode,
    answered: false,
  };
  if (heard && heard === dir) s.hooks.heard(s.q, s);
  return s.q;
};
const CH_PRONOUN_TILES = new Set(['yo', 't\u00fa', 'vos', '\u00e9l', 'ella', 'usted', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas', 'ustedes', 'me', 'te', 'se', 'nos', 'os', 'i', 'you', 'he', 'she', 'we', 'they', 'him', 'her', 'us', 'them']);
CH.isPronoun = (w) => CH_PRONOUN_TILES.has(w.toLowerCase());
CH.MAX_PRONOUNS = 3;
// opt.whole  an answer is one tile, however many words it has ("to look for")
// opt.verbs  a verb question: few pronouns, so that the choice is mostly between verb forms
// opt.more   further wrong answers, used only for tiles
// An answer may also come as a list of tiles, when some hold several words (['we', 'looked for']).
// Two verbs that a question can't tell apart are never both on offer, in any form. This is a rule for every
// word bank: whatever a question suggests as a wrong word goes through chRivalOf first.
const CH_RIVALS = [['ser', 'estar'], ['saber', 'conocer']];
let chFamilies = null; // every form of these verbs: 'era' -> Set { 'ser' }
function chFamilyOf(word) {
  if (!chFamilies) {
    chFamilies = new Map();
    const put = (w, inf) => w && chFamilies.set(w, (chFamilies.get(w) || new Set()).add(inf));
    CH_RIVALS.flat().forEach((inf) => {
      const row = DEFAULT_VERBS.find((r) => r[0] === inf), t = DEFAULT_VERB_TENSES[inf] || {};
      row.forEach((c, i) => i !== 1 && put(chForm(c).toLowerCase(), inf));
      JSON.stringify(t).match(/"([^"]+)"(?!:)/g).forEach((c) => put(chForm(c.slice(1, -1)).toLowerCase(), inf));
    });
  }
  return chFamilies.get(word) || new Set();
}
// The words an answer rules out: the forms of a rival of any verb in it. A form that both share is no rival.
function chRivalOf(answers) {
  const mine = new Set(answers.flat().flatMap((t) => t.toLowerCase().split(' ')).flatMap((w) => [...chFamilyOf(w)]));
  const out = new Set(CH_RIVALS.flatMap((pair) => pair.filter((v) => !mine.has(v) && pair.some((o) => o !== v && mine.has(o)))));
  return (tile) => out.size > 0 && tile.toLowerCase().split(' ').some((w) => [...chFamilyOf(w)].some((v) => out.has(v)));
}
CH.makeTiles = (correct, wrongs, variants, must, opt = {}) => {
  const split = (t) => (Array.isArray(t) ? t : opt.whole ? [String(t).trim()].filter(Boolean) : chWords(t));
  const words = split(correct);
  const accepted = [words];
  const seenAns = new Set([words.join(' ').toLowerCase()]);
  (variants || []).forEach((v) => {
    const w = split(v);
    const k = w.join(' ').toLowerCase();
    if (w.length && !seenAns.has(k)) {
      seenAns.add(k);
      accepted.push(w);
    }
  });
  const forbidden = new Set();
  accepted.forEach((a) => a.forEach((w) => forbidden.add(w.toLowerCase())));
  const rival = chRivalOf(accepted), tried = [];
  // Nor may two of the wrong words be rivals of each other.
  const fits = (w) => !rival(w) && !chRivalOf(tried)(w) && (chFamilyOf(w.toLowerCase()).size && tried.push([w]), true);
  // One new word from each wrong answer first, so the tiles mix mistakes instead of repeating one.
  const cand = [];
  const seen = new Set();
  const perWrong = [...(must || []), ...chShuffle(wrongs || []), ...(opt.more || [])].map((w) => chShuffle(split(w)));
  for (let round = 0; round < 4; round++)
    perWrong.forEach((ws) => {
      while (ws.length) {
        const w = ws.shift();
        const k = w.toLowerCase();
        if (forbidden.has(k) || seen.has(k) || !fits(w)) continue;
        seen.add(k);
        cand.push(w);
        break;
      }
    });
  const n = words.length;
  let wrong;
  if (opt.whole) wrong = cand;
  else if (opt.verbs) {
    // The bank says who may stand beside the answer. Every pronoun offered brings its own form, then
    // come the forms a lesson insists on, then other verbs for the same person. Always more forms
    // than pronouns, and never more than three pronouns unless the answer itself needs them.
    const fresh = (list) => {
      const have = new Set(forbidden);
      return list.flat().filter((w) => !have.has(w.toLowerCase()) && fits(w) && have.add(w.toLowerCase()));
    };
    const bank = opt.bank;
    const isForm = (w) => !CH.isPronoun(w);
    let prons = words.filter(CH.isPronoun).length;
    const need = [];
    // The first lessons know few verbs: a pronoun joins only while the forms still outnumber them.
    const stock = words.filter(isForm).length + fresh([...(must || []), ...bank.fill].map(split)).filter(isForm).length;
    bank.prons.forEach((c) => {
      const own = fresh([[c.word], split(c.form)]).filter((w) => !need.includes(w));
      const extra = own.filter(CH.isPronoun).length; // a reflexive form brings "te" as well as "t\u00fa"
      if (!extra || prons + extra > CH.MAX_PRONOUNS || prons + extra >= stock) return;
      prons += extra;
      need.push(...own);
    });
    const musts = fresh([need, ...(must || []).map(split)]).slice(0, need.length + 2);
    const short = prons + 1 - words.filter(isForm).length; // wrong forms needed to outnumber the pronouns
    const target = Math.max(musts.filter(isForm).length + 1, short, 3 + Math.floor(Math.random() * 2));
    // The rest are verb forms only: they come from the same people, so a stray pronoun would add nothing.
    const rest = fresh([musts, ...bank.fill.map(split)]).slice(musts.length).filter(isForm);
    wrong = musts.concat(rest.slice(0, target - musts.filter(isForm).length));
  } else wrong = cand.slice(0, n === 1 ? 3 : n < 4 ? 2 + (Math.random() < 0.5 ? 1 : 0) : n < 6 ? 2 : 1 + (Math.random() < 0.6 ? 1 : 0)); // a long answer is hard enough by its words and their order
  const base = words.map((w) => ({ text: w, correct: true })).concat(wrong.map((w) => ({ text: w, correct: false })));
  let tiles = chShuffle(base);
  for (let tries = 0; tries < 6 && n > 1 && tiles.slice(0, n).every((t, i) => t.text === words[i]); tries++) tiles = chShuffle(base);
  tiles.forEach((t, i) => (t.id = 't' + i));
  return { tiles, accepted, asides: (opt.asides || []).map((a) => ({ words: split(a.words), note: a.note })) };
};
CH.emit = (s, name, data) => (s.listeners || []).forEach((fn) => fn(name, data || {}, s));
CH.listen = (s, fn) => s.listeners.push(fn);
CH.builtWords = (q) => q.built.map((id) => q.tiles.find((t) => t.id === id).text);
// The answer so far can still become one of the accepted answers.
CH.onTrack = (q, words) => {
  const w = chLower(words);
  return q.accepted.some((a) => {
    const l = chLower(a);
    return w.length <= l.length && chSameWords(w, l.slice(0, w.length));
  });
};
// How many words are still missing, on the shortest way.
CH.wordsLeft = (q) => {
  const w = CH.builtWords(q), n = w.length;
  return Math.min(...q.accepted.filter((a) => a.length >= n && chSameWords(chLower(w), chLower(a.slice(0, n)))).map((a) => a.length - n));
};
CH.isComplete = (q, words) => q.accepted.some((a) => chSameWords(chLower(words), chLower(a)));
// spared: what stands in the way does no harm (the clumsy hammerhead): a wrong answer costs no heart
CH._hurt = (s) => {
  if (s.spared || s.mode === 'time') return false; // against the clock the lost seconds are the only price
  s.lives--;
  return true;
};
// Marks a question finished and updates lives, streak and the queue. correct = no mistakes.
CH._resolve = (s, q, correct, late) => {
  if (q.answered) return null; // never score a question twice
  q.answered = true;
  s.lastId = q.id;
  const at = s.queue.indexOf(q.id);
  if (at >= 0) s.queue.splice(at, 1);
  const result = { correct, late: !!late, correctIndex: q.correctIndex, correctText: q.correctText, milestone: 0, q };
  // right, but there is a better way to say it
  const aside = correct && (q.asides || []).find((a) => chSameWords(chLower(CH.builtWords(q)), chLower(a.words)));
  if (aside) q.note = aside.note;
  if (correct) {
    const again = s.twice.has(q.id) && !s.done.has(q.id);
    s.done.add(s.done.has(q.id) ? `${q.id} again` : q.id);
    if (again) {
      s.first.set(q.id, { dir: q.dir, way: q.way, en: q.en });
      s.queue.push(q.id);
    }
    s.streak++;
    s.best = Math.max(s.best, s.streak);
    if (CH.MILESTONES.includes(s.streak)) result.milestone = s.streak;
    if (s.hooks.onCorrect) s.hooks.onCorrect(q.item, s);
    CH.emit(s, 'answerCorrect', { q, streak: s.streak });
    if (result.milestone) CH.emit(s, 'streak', { streak: s.streak });
    if (!s.queue.length) s.status = 'won';
  } else {
    if (!late) {
      s.wrong++;
      s.streak = 0;
      const hurt = CH._hurt(s);
      if (s.hooks.onWrong) s.hooks.onWrong(q.item, s);
      CH.emit(s, 'answerWrong', { q });
      if (hurt) CH.emit(s, 'lifeLost', { lives: s.lives });
      CH.emit(s, 'comboBreak', { combo: 0 });
      if (s.lives <= 0) s.status = 'lost';
    }
    s.queue.push(q.id); // asked again later
  }
  CH.emit(s, 'questionDone', { q, correct });
  if (s.status !== 'playing') CH.emit(s, 'challengeDone', { status: s.status });
  result.status = s.status;
  return result;
};
// Four-option form (kept for the old tests): the tap on option `index`.
CH.answer = (s, index) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing' || index < 0 || index >= q.options.length || q.options[index].removed) return null;
  const r = CH._resolve(s, q, index === q.correctIndex);
  return r;
};
// Pick a tile. Build and Check: it moves into the answer, and only CH.check judges the answer.
// Immediate Feedback: the tile is judged now.
CH.place = (s, tid) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing') return null;
  const tile = q.tiles.find((t) => t.id === tid);
  if (!tile || tile.removed || tile.out || q.built.includes(tid)) return null;
  if (q.answerMode !== 'immediate') {
    q.built.push(tid);
    return { placed: true };
  }
  const next = CH.builtWords(q).concat(tile.text);
  if (CH.onTrack(q, next)) {
    q.built.push(tid);
    s.combo++;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    CH.emit(s, 'tileCorrect', { tile, combo: s.combo });
    const res = { placed: true, hit: true, combo: s.combo };
    if (CH.isComplete(q, next)) {
      res.complete = true;
      res.result = CH._resolve(s, q, !q.missed, q.missed);
    }
    return res;
  }
  // A miss: it breaks the combo, and the tile goes back to the bank.
  // Against the clock the question can still be answered right and doesn't come back; a word that no right
  // answer has room for is crossed out, one that belongs further on stays. In a Time Attack the lost seconds
  // are the only price; a boss, and a lesson without a clock, also take a heart.
  const clock = s.mode === 'time' || s.mode === 'boss', price = s.mode !== 'time';
  if (clock) tile.out = !CH.isNeeded(q, tile);
  else q.missed = true;
  q.misses++;
  s.wrong++;
  s.combo = 0;
  if (price) {
    s.streak = 0;
    CH._hurt(s);
  }
  CH.emit(s, 'tileWrong', { tile });
  if (price && !s.spared) CH.emit(s, 'lifeLost', { lives: s.lives });
  CH.emit(s, 'comboBreak', { combo: 0 });
  if (s.hooks.onWrong && q.misses === 1) s.hooks.onWrong(q.item, s);
  if (s.lives <= 0) {
    s.status = 'lost';
    q.answered = true;
    CH.emit(s, 'challengeDone', { status: 'lost' });
  }
  return { placed: false, hit: false, miss: true, out: !!tile.out, later: clock && !tile.out, tile, status: s.status };
};
// For the lessons as an arcade game: there a wrong word ends the question. It has had its heart, and is asked again later.
CH.endMissed = (s, tid) => {
  const q = s.q;
  if (!q || q.answered || !q.missed || s.status !== 'playing') return null;
  q.built.push(tid); // to be seen in what one wrote
  return { ...CH._resolve(s, q, false, true), late: false };
};
// Whether some right answer needs this tile. All of them are looked at, whatever has been placed so far, because
// words can be taken back; of a word that stands on several tiles as many are kept as an answer uses.
CH.isNeeded = (q, tile) => {
  const w = tile.text.toLowerCase(), most = Math.max(...q.accepted.map((a) => a.filter((x) => x.toLowerCase() === w).length));
  return q.tiles.filter((t) => !t.out && !t.removed && t.text.toLowerCase() === w).length <= most;
};
// Take a tile back out of the answer. Never gives a lost life back.
CH.unplace = (s, tid) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing') return false;
  const at = q.built.indexOf(tid);
  if (at < 0) return false;
  q.built.splice(at, 1);
  return true;
};
// Move a placed tile to another position (Build and Check only).
CH.move = (s, tid, to) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing' || q.answerMode === 'immediate') return false;
  const at = q.built.indexOf(tid);
  const end = Math.max(0, Math.min(q.built.length - 1, to));
  if (at < 0 || at === end) return false;
  q.built.splice(at, 1);
  q.built.splice(end, 0, tid);
  return true;
};
CH.undo = (s) => {
  const q = s.q;
  return q && q.built.length ? CH.unplace(s, q.built[q.built.length - 1]) : false;
};
// Build and Check: judge the whole answer.
CH.check = (s) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing' || q.answerMode === 'immediate' || !q.built.length) return null;
  return CH._resolve(s, q, CH.isComplete(q, CH.builtWords(q)));
};
// Shop items. None of them can remove the correct answer or count as a correct answer.
CH.eliminate = (s) => {
  const q = s.q;
  if (!q || q.answered || q.eliminated || s.status !== 'playing') return false;
  // Remove up to two tiles that are not part of the answer (and are not placed).
  const wrong = q.tiles.filter((t) => !t.correct && !t.removed && !t.out && !q.built.includes(t.id));
  if (!wrong.length) return false;
  chShuffle(wrong).slice(0, 2).forEach((t) => (t.removed = true));
  q.eliminated = true;
  return true;
};
// More questions for a session that has no end.
CH.addItems = (s, items) => {
  items.forEach((i) => {
    s.items.set(i.id, i);
    s.done.delete(i.id);
    if (!s.queue.includes(i.id)) s.queue.push(i.id);
  });
  s.total = s.items.size;
};
// An encounter without a question: got past, or a heart less.
CH.encounter = (s, won) => {
  if (s.status !== 'playing') return;
  if (won) s.best = Math.max(s.best, ++s.streak);
  else {
    s.wrong++;
    s.streak = 0;
    CH._hurt(s);
    if (s.lives <= 0) s.status = 'lost';
  }
};
CH.skip = (s) => {
  const q = s.q;
  if (!q || q.answered || s.status !== 'playing') return false;
  q.answered = true;
  s.lastId = q.id;
  const at = s.queue.indexOf(q.id);
  if (at >= 0) s.queue.splice(at, 1);
  s.skipped++;
  if (s.mode === 'boss') s.total--; // a boss encounter simply drops the question
  else s.queue.push(q.id); // otherwise it comes back later, still unanswered
  if (!s.queue.length) s.status = 'won';
  return true;
};
CH.heal = (s) => {
  if (s.status !== 'playing' || s.lives >= CH.LIVES) return false;
  s.lives++;
  return true;
};
