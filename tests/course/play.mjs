// One simulated learner walks the whole course with the real lessons, bosses and coins.
//   node tests/course/play.mjs <profile A-D> <spain|latin> <words|verbs> <seed>     prints what happened as JSON
// How often somebody is wrong and how long they take are assumptions (PROFILES, seconds below), not measurements.

const saved = new Map();
Object.assign(globalThis, { localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => void saved.set(k, String(v)), removeItem: (k) => void saved.delete(k) }, window: globalThis, document: { documentElement: {}, addEventListener() {} } });
const from = (f) => import(`../../src/${f}`);
const { useRegion } = await from('core/region.js');
const { CH } = await from('core/session.js');
const { chVerbForms } = await from('core/verb-forms.js');
const { chAdjForms, CH_DECKS } = await from('core/word-items.js');
const { verbs } = await from('core/words.js');
const R = await from('features/adventure/rules/lessons.js');
const { chOpenLesson, chOpenBoss } = await from('features/adventure/rules/sessions.js');
const { chBossById, chWorldInfo } = await from('features/adventure/rules/bosses.js');
const { chCoins, chAddCoins } = await from('features/adventure/rules/wallet.js');
const { CH_ECON } = await from('features/adventure/curriculum/economy.js');
const { chSave } = await from('features/adventure/save.js');

// fresh, known: how many of a hundred answers are wrong at the first try, for a word met up to 3 times and more than 9
// times (between them half way); grammar: the same for a tense met up to 9 times; slow: how much longer they take
export const PROFILES = {
  A: { fresh: 0.3, known: 0.1, grammar: 0.25, slow: 1.15, road: 'turns', sides: true },
  B: { fresh: 0.2, known: 0.08, grammar: 0.4, slow: 1, road: 'words' },
  C: { fresh: 0.35, known: 0.12, grammar: 0.15, slow: 1, road: 'verbs' },
  D: { fresh: 0.45, known: 0.2, grammar: 0.45, slow: 1.5, road: 'short' },
};
const [who = 'A', region = 'spain', first = 'words', seed = '1'] = process.argv.slice(2), P = PROFILES[who];
let state = [...`${who}${region}${first}${seed}`].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
Math.random = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
useRegion(region);

// ---- Which words of the lists stand in a sentence ----
const bare = (es) => es.toLowerCase().replace(/^(el|la|los|las) /, '');
const words = new Map(), put = (form, id) => { if (form.includes(' ')) return; if (!words.has(form)) words.set(form, new Set()); words.get(form).add(id); };
for (const deck of ['nouns', 'adjectives', 'grammar']) for (const i of CH.itemsFrom(CH_DECKS[deck].kind, CH_DECKS[deck].cats(), CH_DECKS[deck].field)) for (const es of i.esAlts || [i.es]) {
  const w = bare(es).replace(/[¿?¡!]/g, '');
  (deck === 'adjectives' ? chAdjForms(w) : deck === 'nouns' ? [w, `${w}s`, `${w}es`, w.replace(/z$/, 'ces'), w.normalize('NFD').replace(/\u0301/g, '').normalize('NFC') + 'es'] : [w]).forEach((f) => put(f, i.id));
}
for (const row of verbs) { put(row[0], `inf:${row[0]}`); for (const t of ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'subjuntivo', 'imperativo_aff', 'participio']) chVerbForms(t, row).forEach(([f]) => put(f.replace(/^(me|te|se|nos|os) /, ''), `inf:${row[0]}`)); put(row[8], `inf:${row[0]}`); }
const inSentence = new Map();
const wordsOf = (i) => {
  if (i.cat) return [i.id];
  if (i.inf && i.kind !== 'sentence') return [`inf:${i.inf}`];
  if (!inSentence.has(i.id)) inSentence.set(i.id, [...new Set(i.es.toLowerCase().replace(/[¿?¡!.,]/g, '').split(' ').flatMap((w) => [...(words.get(w) || [])].slice(0, 1)))]);
  return inSentence.get(i.id);
};

// ---- Answering ----
const right = new Map(), count = (k) => right.get(k) || 0;
const rate = (n, fresh, known) => (n < 3 ? fresh : n < 10 ? (fresh + known) / 2 : known);
const tenseOf = (i) => (i.kind === 'sentence' ? i.tense : i.kind === 'conj' ? i.id.split(':')[0] : '');
// The tense or the least known word, whichever is harder for them.
const chance = (i) => { const t = tenseOf(i), list = wordsOf(i), n = list.length ? Math.min(...list.map(count)) : 10; return Math.max(rate(n, P.fresh, P.known), t && t !== 'presente' ? rate(count(`t:${t}`) / 3, P.grammar, P.known) : i.kind === 'conj' ? rate(count('t:presente') / 3, P.grammar, P.known) : 0); };
// Reading, thinking about what is new, a tap a tile, and the look at the result.
const seconds = (q, miss, isNew) => (2 + 0.35 * q.prompt.split(' ').length + (isNew ? 2 : 0.8) + 1.1 * q.accepted[0].length) * P.slow + (miss ? 2.6 + 1.5 * P.slow : 0.75) + (q.answerMode === 'build' ? 0.7 : 0);

const log = [], sessions = [], coinsAt = {};
let asked = 0, bought = 0;
const seenAt = new Map(), firstSeen = new Map(), review = [], uses = new Map();
function play(meta, id, tries) {
  const x = meta.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: meta.onCorrect, onWrong: meta.onWrong }, { mode: meta.mode, answerMode: meta.answerMode || (meta.mode === 'boss' ? 'immediate' : 'build'), twice: x.twice });
  s.fallback = x.fallback;
  const rec = { id, tries, n: 0, miss: 0, time: 0, en2es: 0, es2en: 0, tiles: [], fresh: 0, row: 0, late: false, won: false, limit: meta.seconds || 0, size: x.items.length }, triedOnce = new Set();
  let run = 0, potions = 0;
  while (s.status === 'playing') {
    const q = CH.nextQuestion(s);
    if (!q) break;
    const i = q.item, list = wordsOf(i), isNew = list.some((w) => !seenAt.has(w)), miss = Math.random() < chance(i), again = triedOnce.has(i.id);
    triedOnce.add(i.id);
    asked++;
    for (const w of list) {
      if (seenAt.has(w)) { if (review[w] === undefined) review[w] = asked - firstSeen.get(w)[1]; } else firstSeen.set(w, [id, asked]);
      seenAt.set(w, asked);
      const u = uses.get(w) || uses.set(w, { n: 0, sentences: new Set(), bosses: 0, lessons: new Set(), last: '' }).get(w);
      u.n++; u.lessons.add(id); u.last = id;
      if (i.kind === 'sentence') u.sentences.add(i.id);
      if (meta.mode === 'boss') u.bosses++;
    }
    rec.n++; rec[q.dir]++; rec.tiles.push(q.tiles.length); rec.time += seconds(q, miss, isNew);
    run = isNew ? run + 1 : 0; rec.row = Math.max(rec.row, run); rec.fresh += isNew ? 1 : 0;
    if (miss && !again) rec.miss++;
    rec.first = (rec.first || 0) + (again ? 0 : 1);
    log.push([sessions.length, i.id, i.kind === 'sentence' ? 1 : 0, miss ? 1 : 0]);
    if (rec.limit && rec.time > rec.limit) { rec.late = true; s.status = 'lost'; break; }
    if (q.answerMode === 'immediate') {
      if (miss) { const good = new Set(q.accepted.flat().map((w) => w.toLowerCase())), bad = q.tiles.find((t) => !good.has(t.text.toLowerCase())); if (bad) CH.place(s, bad.id); }
      for (const w of q.accepted[0]) { if (s.status !== 'playing' || q.answered) break; const t = q.tiles.find((y) => y.text === w && !q.built.includes(y.id) && !y.out); if (t) CH.place(s, t.id); }
      if (!q.answered && s.status === 'playing') throw new Error(`no way to answer ${q.id}`);
    } else CH._resolve(s, q, !miss);
    if (!miss) { list.forEach((w) => right.set(w, count(w) + 1)); const t = tenseOf(i); if (t) right.set(`t:${t}`, count(`t:${t}`) + 1); }
    // whoever has lost here before buys a potion when the coins are there, two at most
    if (s.status === 'playing' && s.lives === 1 && tries > 1 && potions < 2 && chCoins() >= CH_ECON.items.potion.price) { chAddCoins(-CH_ECON.items.potion.price); s.lives++; potions++; bought++; }
  }
  rec.won = s.status === 'won'; rec.potions = potions;
  meta.onFinish(s, rec.won, { secondsLeft: rec.limit ? Math.max(0, rec.limit - rec.time) : 0 });
  chSave();
  sessions.push(rec);
  return rec.won;
}
const LIMIT = 40;
const stuck = [];
function lesson(id) {
  for (let lost = 0, rounds = 0; !R.chLessonDone(id) && rounds < 60; rounds++) {
    const meta = chOpenLesson(id);
    if (!meta) throw new Error(`${id} is locked`);
    if (!play(meta, id, lost + 1) && ++lost >= LIMIT) { stuck.push(id); break; }
  }
}
function boss(id, must) {
  for (let t = 1; t <= (must ? LIMIT : 3); t++) if (play(chOpenBoss(chBossById(id)), id, t)) return;
  if (must) stuck.push(id);
}
const force = async (id) => { const { chData } = await from('features/adventure/save.js'); if (/^wb3/.test(id)) chData.bosses[id] = { defeated: true, count: 1 }; else chData.lessons[id] = { done: true, count: 9 }; };

let turn = first === 'words' ? 0 : 1, forks = 0;
const roads = [];
for (const w of R.chWorlds()) {
  const start = asked, t0 = sessions.length, lanes = [];
  const side = (want) => w.side.filter((id) => { const off = w.offs.find((o) => o.ids.includes(id)); return want(id, off); });
  const pick = (f) => { // which road
    if (!forks++) return turn;
    if (P.road === 'words') return 0;
    if (P.road === 'verbs') return 1;
    if (P.road === 'short') return f.lanes[0].length <= f.lanes[1].length ? 0 : 1;
    return (turn = 1 - turn);
  };
  const go = async (id) => { lesson(id); if (stuck.at(-1) === id) await force(id); };
  for (const d of w.route.filter((id) => !w.forks.some((f) => f.lanes.flat().includes(id) || f.then.includes(id)))) await go(d);
  for (const f of w.forks) { const at = pick(f); lanes.push(at); for (const id of f.lanes[at]) await go(id); for (const id of f.then) await go(id); roads.push([w.id, f.cut, at]); }
  // the way to the checkpoint boss, and for the beginner the other side trips that are open
  const cp = w.ends.find((e) => e.id === `cp3:${w.id}`), way = side((id, off) => off.ids.includes(`cp3:${w.id}`));
  for (const id of way) if (R.chLessonStatus(id).state === 'available') await go(id);
  if (chWorldInfo(w).mini.appears) boss(cp.id, false);
  if (P.sides) for (const id of side(() => true)) if (R.chLessonStatus(id).state === 'available') await go(id);
  boss(`wb3:${w.id}`, true);
  if (stuck.at(-1) === `wb3:${w.id}`) await force(`wb3:${w.id}`);
  coinsAt[w.id] = { coins: chCoins(), bought, asked: asked - start, sessions: sessions.length - t0, time: Math.round(sessions.slice(t0).reduce((n, x) => n + x.time, 0)), lanes };
}
process.stdout.write(JSON.stringify({ run: [who, region, first, seed].join('-'), sessions, coinsAt, stuck, roads,
  words: [...uses].map(([w, u]) => [w, firstSeen.get(w)[0], u.n, u.sentences.size, u.bosses, u.lessons.size, u.last, review[w] ?? -1]),
  log: log.filter((l) => l[2]).map((l) => [l[0], l[1], l[3]]) }));
