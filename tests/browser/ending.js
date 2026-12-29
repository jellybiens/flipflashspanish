// How a session ends: written down at the last answer, before anything is shown of it, and only once.
// Leaving at any moment after that loses nothing.  npm test ending
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const KEY = 'spanish-flashcards:challenge';
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({});
  const open = async () => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.goto(URL);
    await p.evaluate((KEY) => {
      // a lesson up to its last question; the waits are long, so that the moment before the summary can be looked at
      window.upTo = (meta, left = 1) => {
        CH.FEEDBACK_MS.correct = CH.FEEDBACK_MS.wrong = 1500;
        chStart(meta);
        const s = chState.session;
        while (s.queue.length > left) { CH._resolve(s, s.q, true); CH.nextQuestion(s); }
        chCloseTip();
        s.q.note = null;
        chRenderTiles();
        return s;
      };
      window.last = (right) => {
        const s = chState.session, q = s.q, used = new Set();
        const words = right ? q.accepted[0].map((w) => q.tiles.find((t) => t.text === w && !used.has(t.id) && used.add(t.id))) : [q.tiles.find((t) => !t.correct)];
        words.forEach((t) => document.querySelector(`#ch-tiles [data-id="${t.id}"]`).click());
        if (s.answerMode === 'build') document.getElementById('ch-check').click();
      };
      window.kept = (id) => { const d = JSON.parse(localStorage.getItem(KEY)); return { count: ((d.lessons || {})[id] || { count: 0 }).count | 0, coins: d.coins | 0, xp: Object.values(d.xp || {}).reduce((a, n) => a + n, 0), first: !!d.firstDone }; };
      window.view = () => (document.getElementById('challenge-screen').hidden ? 'map' : document.getElementById('ch-end').hidden ? 'lesson' : 'summary');
    }, KEY);
    return p;
  };

  // won: written down at once, and the summary changes nothing about it
  let p = await open();
  let r = await p.evaluate(async () => {
    const s = upTo(chOpenLesson('words:subject')), before = kept('words:subject'); last(true);
    const now = { ...kept('words:subject'), view: view(), status: s.status, result: chState.meta.result.coins };
    await new Promise((f) => setTimeout(f, 1800)); const after = { ...kept('words:subject'), view: view(), shown: document.getElementById('ch-end').innerText.includes(`+${now.result}`) };
    chFinish(); return { before, now, after, again: kept('words:subject') };
  });
  ok('the last right answer is written down before the summary is there', r.now.view === 'lesson' && r.now.status === 'won' && r.now.count === r.before.count + 1 && r.now.coins === r.before.coins + r.now.result && r.now.result > 0 && r.now.first, r);
  ok('the summary then shows the same coins and pays nothing more', r.after.view === 'summary' && r.after.shown && r.after.count === r.now.count && r.after.coins === r.now.coins && r.after.xp === r.now.xp, r);
  ok('asked for a second time, it pays nothing either', r.again.coins === r.now.coins && r.again.count === r.now.count, r);
  await p.context().close();

  // left, or closed, right after the last answer
  p = await open();
  r = await p.evaluate(async () => { upTo(chOpenLesson('words:subject')); last(true); const now = kept('words:subject'); document.getElementById('ch-back').click(); const at = view(); await new Promise((f) => setTimeout(f, 1800)); return { now, at, later: view(), after: kept('words:subject'), done: chLessonDone('words:subject'), next: chLessonStatus('verbs:1').state }; });
  ok('Back right after the last answer: the lesson counts, once, and the next one is open', r.at === 'map' && r.later === 'map' && r.done && r.next === 'available' && r.after.count === 1 && r.after.coins === r.now.coins, r);
  await p.context().close();
  p = await open();
  await p.evaluate(() => { upTo(chOpenLesson('words:subject')); last(true); });
  await p.reload();
  r = await p.evaluate(() => ({ done: chLessonDone('words:subject'), coins: chCoins() }));
  ok('the page closed at that moment: still there at the next start', r.done && r.coins > 0, r);
  await p.context().close();

  // the same lesson again is a new session, and is paid as one
  p = await open();
  r = await p.evaluate(() => { const out = []; for (let i = 0; i < 2; i++) { upTo(chOpenLesson('words:subject')); last(true); out.push(kept('words:subject')); chExit(); } return out; });
  ok('played again, it is written down again', r[0].count === 1 && r[1].count === 2 && r[1].coins > r[0].coins && r[1].coins - r[0].coins < r[0].coins, r);
  await p.context().close();

  // lost: by a whole answer, and by a single word
  for (const [mode, second] of [['build', false], ['immediate', false], ['build', true]]) {
    p = await open();
    r = await p.evaluate(async ([mode, second]) => {
      let ends = 0; const m = chOpenLesson('words:subject'), was = m.onFinish; m.answerMode = mode; m.onFinish = (...a) => { ends++; was(...a); };
      const s = upTo(m, second ? 3 : chOpenLesson('words:subject').makeSession().items.length + 3); s.lives = 1; last(false); const now = { ends, view: view(), status: s.status, won: m.result && m.result.won };
      await new Promise((f) => setTimeout(f, 300)); chCloseTip(); // the tip about hearts, in a first lesson
      await new Promise((f) => setTimeout(f, 1500)); return { now, ends, view: view(), count: kept('words:subject').count, coins: kept('words:subject').coins, done: chLessonDone('words:subject') };
    }, [mode, second]);
    ok(second ? 'out of hearts when the words come a second time: no win, but the lesson counts, because each was right once' : `out of hearts (${mode}): written down once, at once, and no win`, r.now.ends === 1 && r.now.view === 'lesson' && r.now.status === 'lost' && r.now.won === false && r.ends === 1 && r.view === 'summary' && r.count === 0 && r.done === second && r.coins > 0 === second, r);
    await p.context().close();
  }

  // a shortcut that is lost is a failed try, whether one stays for the summary or not
  p = await open();
  r = await p.evaluate(async () => {
    ['words:subject', 'verbs:1', 'words:articles'].forEach((id) => (chData.lessons[id] = { done: true, count: 9 }));
    const s = upTo(chOpenLesson('cut:1a'), 3), before = chCutState('cut:1a').left; s.lives = 1; last(false); chExit(); return { before, after: chCutState('cut:1a').left, status: s.status };
  });
  ok('a lost shortcut costs one try, also when it is left at once', r.status === 'lost' && r.before - r.after === 1, r);
  await p.context().close();

  // a boss: the victory is kept too, and paid once
  p = await open();
  r = await p.evaluate(async () => {
    chSetDev(false); chData.lessons['words:subject'] = { done: true, count: 9 };
    const boss = chBossById('wb3:w1'), s = upTo(chOpenBoss(boss)), before = chCoins(); last(true); const paid = chCoins() - before, now = !!(chData.bosses['wb3:w1'] || {}).defeated;
    chExit(); await new Promise((f) => setTimeout(f, 1700)); return { status: s.status, paid, now, count: chData.bosses['wb3:w1'].count, later: chCoins() - before, view: view() };
  });
  ok('a boss that is beaten stays beaten when one leaves at once', r.status === 'won' && r.now && r.count === 1 && r.paid >= 250 && r.later === r.paid && r.view === 'map', r);
  await p.context().close();

  await b.close();
  console.log('errors', JSON.stringify(errors.slice(0, 3)), 'FAILS', fails);
  process.exit(fails || errors.length ? 1 : 0);
})();
