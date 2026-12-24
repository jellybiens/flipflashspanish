// "Tap the words in order…" stands between the answer and the words, and only until the first test is finished.
// Run: NODE_PATH=$(npm root -g) node tests/first.js [folder]
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const open = async (save) => { const c = await b.newContext({ viewport: { width: 390, height: 800 } }), p = await c.newPage(); p.on('pageerror', (e) => errs.push(e.stack)); if (save) await p.addInitScript((s) => localStorage.getItem('spanish-flashcards:challenge') || localStorage.setItem('spanish-flashcards:challenge', s), JSON.stringify(save)); await p.goto(URL); return p; };
  const look = (p) => p.evaluate(() => { const r = (e) => e.getBoundingClientRect(), i = r(chEl.instruction), a = r(chEl.built), t = r(chEl.tiles); return { shown: i.height > 0, text: chEl.instruction.textContent, between: i.top >= a.bottom - 0.5 && i.bottom <= t.top + 0.5, gap: Math.round(t.top - a.bottom) }; });
  const start = (p, id) => p.evaluate((id) => { Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true)); chData.opened[id] = true; chStart(chOpenLesson(id)); }, id);
  const finish = (p, lose) => p.evaluate(async (lose) => { CH.FEEDBACK_MS.correct = CH.FEEDBACK_MS.wrong = 1; const s = chState.session; for (let i = 0; i < 3000 && chEl.end.hidden; i++) { if (!chEl.tip.hidden) { chState.tipSince = 0; chCloseTip(); } const q = s.q; if (s.status === 'playing' && !chState.locked) { if (lose) chPickTile(q.tiles.find((t) => !t.correct).id); else q.accepted[0].forEach((w) => chPickTile(q.tiles.find((t) => t.text === w && !q.built.includes(t.id)).id)); if (!q.answered) chCheck(); } await new Promise((f) => setTimeout(f, 3)); } }, lose);
  for (const lose of [false, true]) {
    const p = await open();
    await start(p, 'words:subject');
    let r = await look(p);
    ok(`a new player sees it, below the answer and above the words${lose ? '' : ' '}`, r.shown && r.between && /^Tap the words/.test(r.text), r);
    if (process.argv[2] && !lose) await p.screenshot({ path: process.argv[2] + '/first.png' });
    await p.evaluate(() => chExit());
    await start(p, 'words:subject');
    ok('leaving halfway is not finishing: still there', (await look(p)).shown);
    await finish(p, lose);
    await start(p, 'words:subject');
    r = await look(p);
    ok(`after the first test, ${lose ? 'lost' : 'won'}, it is gone and leaves no gap`, !r.shown && r.gap < 12, r);
    if (process.argv[2] && !lose) await p.screenshot({ path: process.argv[2] + '/second.png' });
    await p.reload();
    await start(p, 'verbs:1');
    ok('for good', !(await look(p)).shown);
    await p.context().close();
  }
  for (const [n, save] of [['with a finished lesson', { version: 6, coins: 3, lessons: { 'pres-reg': { done: true, count: 1 } } }], ['with some right answers', { version: 5, coins: 3, decks: { verbs: { done: { inf: ['inf:ser'] } } } }]]) {
    const p = await open(save);
    await start(p, 'words:subject');
    ok(`a player ${n} from before doesn't see it`, !(await look(p)).shown);
    await p.context().close();
  }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
