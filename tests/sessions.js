// Lessons that take more than one session: ten questions each. The verb order, and saved progress from before it.
// Run: NODE_PATH=$(npm root -g) node tests/sessions.js
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../index.html');
const KEY = 'spanish-flashcards:challenge';
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, info === undefined || (good && JSON.stringify(info).length > 160) ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async (save) => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 } });
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(e.stack));
    if (save) await p.addInitScript(([k, v]) => localStorage.getItem(k) || localStorage.setItem(k, v), [KEY, JSON.stringify(save)]);
    await p.addInitScript(() => addEventListener('DOMContentLoaded', () => {
      CH.FEEDBACK_MS.correct = 1;
      CH.FEEDBACK_MS.wrong = 1;
      // plays a lesson to the end; `miss`: how many first tries go wrong
      window.playAll = async (id, miss) => {
        chData.opened[id] = true;
        chStart(chOpenLesson(id));
        document.querySelectorAll('.ch-tip:not([hidden])').forEach(() => chCloseTip && chCloseTip());
        const s = chState.session, first = s.items ? s.items.length : s.total, asked = new Set();
        for (let i = 0; i < 3000 && s.status === 'playing'; i++) {
          if (!chEl.tip.hidden) chCloseTip();
          const q = s.q;
          if (q && !q.answered && !chState.locked) {
            asked.add(q.item ? q.item.id : q.id);
            if (miss > 0 && s.answerMode !== 'immediate') { miss--; const t = q.tiles.find((x) => !x.correct); if (t) chPickTile(t.id); }
            else q.accepted.filter((x) => x.every((w) => q.tiles.some((t) => t.text === w)))[0].forEach((w) => chPickTile(q.tiles.find((x) => x.text === w && !q.built.includes(x.id)).id));
            if (s.answerMode !== 'immediate') chCheck();
          }
          await new Promise((r) => setTimeout(r, 2));
        }
        return { status: s.status, asked: asked.size, result: chState.meta && chState.meta.result, p: chLessonProgress(chLesson(id)) };
      };
    }));
    await p.goto(URL);
    return p;
  };

  // ---- how long, how many ----
  let p = await open();
  const plan = await p.evaluate(() => chCurriculum().order.map(chLesson).filter(chTeaches).map((l) => { const x = chLessonProgress(l); return [l.id, x.total, x.need, chQuestionCount(l)]; }));
  ok('one session up to twenty questions, two above, three above forty', plan.every(([, t, n]) => n === Math.max(1, Math.ceil(t / 20))), plan);
  ok('a lesson that takes several sessions asks ten questions each time', plan.every(([, t, n, q]) => q === (n > 1 ? 10 : t)));
  ok('the thirty verb lessons take two sessions, as before', plan.filter(([id]) => /^verbs:/.test(id)).length === 30 && plan.filter(([id, , n]) => /^verbs:/.test(id) && n === 2).length >= 29, plan.filter(([id, , n]) => /^verbs:/.test(id) && n !== 2));
  const others = await p.evaluate(() => chCurriculum().order.map(chLesson).filter((l) => !chTeaches(l)).map((l) => [l.kind, chQuestionCount(l), chLessonProgress(l).need]));
  ok('every other lesson still takes one session, with its old length', others.every(([k, n, need]) => need === 1 && n <= 26), [...new Set(others.map((x) => x.join()))]);

  // ---- a verb lesson from start to finish ----
  const v = await p.evaluate(async () => {
    const out = [];
    for (let i = 0; i < 2; i++) { const c = chCoins(), r = await playAll('verbs:1', i ? 0 : 2); out.push({ status: r.status, asked: r.asked, done: r.p.done, sessions: r.p.sessions, complete: r.p.complete, newly: r.result.newlyComplete, coins: chCoins() - c, next: chLessonStatus('words:people').state }); }
    const st = new Set(); chKnown().forEach((k) => st.add(k.split(':')[1]));
    out.push(st.size, [...chKnown()].filter((k) => /^inf:/.test(k)).length);
    return out;
  });
  ok('session 1: ten questions, also with two mistakes, and the lesson is not done', v[0].status === 'won' && v[0].asked === 10 && v[0].done === 10 && v[0].sessions === 1 && !v[0].complete && !v[0].newly, v[0]);
  ok('session 2: ten new questions, and the lesson is done with its bonus', v[1].status === 'won' && v[1].asked === 10 && v[1].done === 20 && v[1].complete && v[1].newly && v[1].coins > v[0].coins, v[1]);
  ok('all four verbs were met, each with its meaning (haber is only a helper)', v[2] === 4 && v[3] === 4, v);
  const more = await p.evaluate(async () => { await playAll('verbs:4'); await playAll('verbs:4'); const a = await playAll('verbs:4'), b = await playAll('verbs:4'); return { a: a.p, again: a.result.newlyComplete, star: b.p.mastered, b: b.p.done, total: b.p.total }; });
  ok('played again, it asks what is left, pays no second bonus, and gives the star when everything is known', more.a.complete && !more.again && !more.a.mastered && more.star && more.b === more.total, more);
  await p.reload();
  ok('kept after a restart', await p.evaluate(() => { const x = chLessonProgress(chLesson('verbs:4')); return x.complete && x.mastered && chData.lessons['verbs:4'].done && chLessonDone('verbs:1'); }));
  const w = await p.evaluate(() => {
    const id = chCurriculum().order.find((x) => chLesson(x).kind === 'words' && chLessonProgress(chLesson(x)).need === 2), l = chLesson(id), at = () => chLessonSession(l);
    const one = at(); one.forEach((i) => i.cats.forEach((c) => chDoneSet(c[0], c[1]).push(i.id)));
    const two = at();
    return [id, one.length, two.length, two.every((i) => !one.some((o) => o.id === i.id)), one.map((i) => i.id)];
  });
  ok('a long word lesson: ten words, then ten others', w[1] === 10 && w[2] === 10 && w[3], w);
  const need = await p.evaluate(() => { const met = chSentenceWords(), bad = []; chCurriculum().order.map(chLesson).filter((l) => l.kind === 'words' && chLessonProgress(l).need > 1).forEach((l) => { const n = chLessonLists(l).flat().filter((i) => i.esAlts.some((w) => met.has(w.toLowerCase().replace(/^(el|la|los|las) /, '')))).length; if (n > 10 * chLessonProgress(l).need) bad.push([l.id, n]); }); return bad; });
  ok('the words that sentences use fit into the sessions that a lesson takes', need.length === 0, need);
  const panel = await p.evaluate(() => { chData.lessons['verbs:2'] = { done: false, count: 1 }; chData.opened['verbs:2'] = true; const d = document.createElement('div'); d.innerHTML = chLessonPanel('verbs:2'); return d.textContent; });
  ok('the panel says which session comes next', /Session 2 of 2/.test(panel) && /10 questions/.test(panel), panel);
  const lose = await p.evaluate(async () => { const r = await playAll('verbs:3', 40); return [r.status, r.p.sessions, r.p.complete]; });
  ok('a session that is lost does not count', lose[0] === 'lost' && lose[1] === 0 && !lose[2], lose);

  const boss = await p.evaluate(() => { const l = chCurriculum().order.map(chLesson).find((x) => x.kind === 'words' && chLessonProgress(x).need === 2); chLessonSession(l).forEach((i) => i.cats.forEach((c) => chDoneSet(c[0], c[1]).push(i.id))); chData.lessons[l.id] = { done: true, count: 2 }; const asked = chReviewLists([l.id]).flat(); return [asked.length, chLessonProgress(l).total, asked.every(chItemKnown), chReviewLists([l.id], () => true).flat().length]; });
  ok('bosses and reviews only ask words that a lesson has shown; shortcuts ask all of them', boss[0] >= 10 && boss[0] < boss[1] && boss[2] && boss[3] === boss[1], boss);

  // ---- the verbs ----
  const ord = await p.evaluate(() => ({ rank: CH_VERB_RANK, all: verbs.map((r) => r[0]), groups: Array.from({ length: 30 }, (_, i) => chGroupRows(i + 1).map((r) => r[0])), lessons: chCurriculum().order.filter((id) => /^verbs:/.test(id)).map((id) => [chLesson(id).group, chLesson(id).obj.en]) }));
  ok('the same 150 verbs, each once', ord.rank.length === 150 && new Set(ord.rank).size === 150 && [...ord.rank].sort().join() === [...ord.all].sort().join());
  ok('thirty groups of five, taken from the one list', ord.groups.every((g, i) => g.join() === ord.rank.slice(i * 5, i * 5 + 5).filter((v) => v !== 'haber').join()));
  ok('the lessons name the verbs that they teach', ord.lessons.every(([g, t]) => t === ord.groups[g - 1].join(', ')));
  const sel = await p.evaluate(() => chCurriculum().order.map(chLesson).filter((l) => l.sel.length).map((l) => [l.id, l.upto, chLessonSel(l).map((x) => x.rows.length)]));
  ok('every tense lesson has verbs of its kind to ask, from groups already taught', sel.every((x) => x[2].every((n) => n >= 3)), sel);
  ok('  and enough different questions for a session', await p.evaluate(() => chCurriculum().order.map(chLesson).filter((l) => l.sel.length).every((l) => new Set(chLessonSession(l).map((i) => i.id)).size >= Math.min(12, chLessonIds(l).length))));

  // ---- saved progress from before ----
  const old = await p.evaluate(() => CH_VERB_RANK_V5.filter((v, i, a) => a.indexOf(v) === i).concat(verbs.map((r) => r[0]).filter((v) => !CH_VERB_RANK_V5.includes(v))));
  const persons = await p.evaluate(() => Object.fromEntries(verbs.map((r) => [r[0], chPersonsOf(r[0])])));
  const save = { version: 5, coins: 432, xp: { presente: 777 }, inv: { potion: 2 }, keys: {}, bosses: { 'cp3:w1': { defeated: true, count: 1 }, 'wb3:w1': { defeated: true, count: 2 } }, chests: { 'chest:1a': true }, mastered: { 'verbs:1': true }, lessons: {}, opened: {}, cuts: {}, skipped: {}, tips: {}, best: { verbs: 9 }, decks: { verbs: { done: { inf: [], presente: [] } }, nouns: { done: {} } }, last: 'verbs:5' };
  for (let g = 0; g < 6; g++) old.slice(g * 5, g * 5 + 5).forEach((x) => { save.decks.verbs.done.inf.push('inf:' + x); persons[x].forEach((i) => (g < 5 || i < 3) && save.decks.verbs.done.presente.push(`presente:${x}:${i}`)); });
  const others1 = await p.evaluate(() => chWorlds()[0].route.filter((id) => !/^(verbs|words):/.test(id)));
  others1.forEach((id) => (save.lessons[id] = { done: true, count: 1 }));
  const food = await p.evaluate(() => { const l = chCurriculum().order.map(chLesson).find((x) => x.kind === 'words' && chLessonProgress(x).total === 28); return [l.id, chLessonLists(l).flat().slice(0, 15).map((i) => [i.cats, i.id])]; });
  food[1].forEach(([cats, id]) => cats.forEach(([d, c]) => ((((save.decks[d] = save.decks[d] || { done: {} }).done)[c] = save.decks[d].done[c] || []).push(id))));
  p = await open(save);
  const m = await p.evaluate(([food, o]) => ({
    version: chData.version, coins: chCoins(), xp: chData.xp.presente, potion: chInv('potion'), chest: !!chData.chests['chest:1a'], boss: chBossDone('wb3:w1'), last: chData.last,
    done: [1, 2, 3, 4, 5, 6, 7].map((g) => chLessonProgress(chLesson('verbs:' + g))), star: chLessonProgress(chLesson('verbs:1')).mastered, others: o.every(chLessonDone),
    food: chLessonProgress(chLesson(food)), known: chKnown().size, flag: chData.reorder, backup: JSON.parse(localStorage.getItem('spanish-flashcards:challenge-backup-v5')).version,
    group: chGroupRows(1).map((r) => r[0]).join() === CH_VERB_RANK.slice(0, 5).filter((v) => v !== 'haber').join(), next: chLessonSession(chLesson('verbs:4')).filter((i) => !chItemKnown(i)).length, stored: JSON.parse(localStorage.getItem('spanish-flashcards:challenge')).version,
  }), [food[0], others1]);
  ok('coins, XP, bag, chests, bosses and every answer are still there', m.version === 6 && m.stored === 6 && m.coins === 432 && m.xp === 777 && m.potion === 2 && m.chest && m.boss && m.last === 'verbs:5' && m.known === save.decks.verbs.done.inf.length + save.decks.verbs.done.presente.length, m);
  ok('lessons that were complete stay complete, with their star', m.done.slice(0, 5).every((x) => x.complete) && m.star && m.others, m.done.map((x) => [x.complete, x.done, x.total]));
  ok('a verb lesson that was half done counts one session; an untouched one none', !m.done[5].complete && m.done[5].sessions === 1 && !m.done[6].complete && m.done[6].sessions === 0, m.done.slice(5));
  ok('a word lesson that was half done counts one session', !m.food.complete && m.food.sessions === 1 && m.food.done === 15, m.food);
  ok('the old progress is kept as a backup, and the new order is in use', m.backup === 5 && m.group && !m.flag);
  ok('a finished lesson offers the verbs that the new order brought into it', m.next > 0, m.next);
  await p.reload();
  ok('nothing changes at the next start', await p.evaluate((n) => chKnown().size === n && [1, 2, 3, 4, 5].every((g) => chLessonDone('verbs:' + g)) && chLessonProgress(chLesson('verbs:6')).sessions === 1, m.known));
  await b.close();
  console.log('errors', JSON.stringify(errors.slice(0, 3)), 'FAILS', fails);
  process.exit(fails || errors.length ? 1 : 0);
})();
