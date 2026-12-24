// After a lost session: Retry starts the same one on the usual terms, Return goes to the map. node tests/retry.js [folder]
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  p.on('pageerror', (e) => errs.push(e.stack));
  await p.goto(URL);
  await p.evaluate(() => {
    for (const k in CH.FEEDBACK_MS) CH.FEEDBACK_MS[k] = 1;
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    window.lose = async (id) => { if (id) { const m = /^(wb|cp)/.test(id) ? chOpenBoss(chBossById(id)) : chOpenLesson(id); chStart(m); } const s = chState.session; if (s.mode === 'time') chState.deadline = Date.now() - 1; for (let i = 0; i < 900 && chEl.end.hidden; i++) { if (s.status === 'playing' && !chState.locked && s.mode !== 'time') { chPickTile((s.q.tiles.find((t) => !t.correct && !t.out) || s.q.tiles.find((t) => !t.out && !s.q.built.includes(t.id))).id); if (!s.q.answered && s.answerMode !== 'immediate') chCheck(); } await new Promise((f) => setTimeout(f, 4)); } };
    window.end = () => ({ buttons: [...chEl.end.querySelectorAll('button')].map((x) => x.textContent), off: [...chEl.end.querySelectorAll('button')].map((x) => x.disabled), shown: !chEl.end.hidden, map: chEl.screen.hidden && !el.stepChMap.hidden, playing: !chEl.play.hidden && chState.session && chState.session.status, lives: chState.session && chState.session.lives, id: chState.meta && (chState.meta.lesson || chState.meta.bossId), done: chState.session && chState.session.done.size, coins: chCoins(), fails: (chData.cuts['cut:1a'] || {}).fails | 0 });
  });
  await p.evaluate(() => chSetDev(true));
  for (const [id, what] of [['verbs:1', 'a lesson'], ['ta-pret', 'Time Attack'], ['wb3:w1', 'a boss'], ['mix:1a', 'an integrated lesson'], ['tb-2', 'a review']]) {
    await p.evaluate((id) => lose(id), id);
    let r = await p.evaluate(() => end());
    ok(`${what}: Retry and Return, nothing else`, r.shown && r.buttons.join() === 'Retry,Return' && !r.off[0], r);
    if (process.argv[2] && id === 'verbs:1') await p.screenshot({ path: process.argv[2] + '/lost.png' });
    await p.locator('[data-act="retry"]').tap();
    r = await p.evaluate(() => end());
    ok(`${what}: Retry starts the same one afresh`, !r.shown && r.playing === 'playing' && r.id === id && r.lives === 3 && r.done === 0, r);
    await p.evaluate(() => lose());
    await p.locator('[data-act="exit"]').tap();
    r = await p.evaluate(() => end());
    ok(`${what}: Return shows the map and starts nothing`, r.map && !r.playing, r);
  }
  // a shortcut: two free tries, then it costs coins, with Retry as from the map
  await p.evaluate(() => { chSetDev(false); ['words:subject', 'verbs:1', 'words:articles'].forEach((i) => (chData.lessons[i] = { done: true, count: 2 })); chData.opened['cut:1a'] = true; chData.coins = 40; });
  await p.evaluate(() => lose('cut:1a'));
  let r = await p.evaluate(() => end());
  ok('a shortcut, first try lost: Retry is free', r.buttons[0] === 'Retry' && r.fails === 1, r);
  await p.locator('[data-act="retry"]').tap();
  await p.evaluate(() => lose());
  r = await p.evaluate(() => end());
  const price = await p.evaluate(() => chCutState('cut:1a').price);
  ok('after the second it names its price', price === 30 && /Retry.*30/.test(r.buttons[0]) && !r.off[0] && r.fails === 2, [r, price]);
  const c0 = r.coins;
  await p.locator('[data-act="retry"]').tap();
  r = await p.evaluate(() => end());
  ok('and takes it once', r.playing === 'playing' && r.coins === c0 - 30, [r, c0]);
  await p.evaluate(() => { chData.coins = 5; return lose(); });
  r = await p.evaluate(() => end());
  ok('without the coins it cannot be pressed, Return can', r.off.join() === 'true,false', r);
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/lost-cut.png' });
  await p.locator('[data-act="exit"]').tap();
  ok('nothing was finished or skipped by losing', await p.evaluate(() => !chLessonDone('cut:1a') && !Object.keys(chData.skipped).length && chCoins() >= 0));
  // won: unchanged, one button
  const won = await p.evaluate(async () => { chStart(chOpenLesson('words:subject')); const s = chState.session; for (let i = 0; i < 2000 && chEl.end.hidden; i++) { if (!chEl.tip.hidden) { chState.tipSince = 0; chCloseTip(); } const q = s.q; if (s.status === 'playing' && !chState.locked) { q.accepted[0].forEach((w) => chPickTile(q.tiles.find((t) => t.text === w && !q.built.includes(t.id)).id)); if (!q.answered) chCheck(); } await new Promise((f) => setTimeout(f, 3)); } return end(); });
  ok('a session that was won keeps its one button', won.shown && won.buttons.length === 1 && /^¡/.test(won.buttons[0]), won);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
