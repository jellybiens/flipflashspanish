// Time Attack as an arcade lesson: a bar for every question, whoever aims shoots when it runs out, and it costs a heart.
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  const b = await chromium.launch(), errs = [];
  let fails = 0;
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  await Promise.all([['medieval', null, 390, 800], ['pirate', 'w2', 360, 640]].map(async ([name, world, width, height]) => {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: true });
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL);
    await p.evaluate((w) => {
      Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
      chData.inv.time = 1;
      chSetDev(true); chSetArcade(true);
      if (w) chLesson('ta-fut').world = w;
      chStart(chOpenLesson('ta-fut'));
      window.left = () => +document.getElementById('ch-hurry').style.getPropertyValue('--left');
      window.see = () => { const s = chState.session; return { lives: s.lives, done: s.done.size, status: s.status, left: left(), locked: chState.locked, meets: document.getElementById('ch-scene').dataset.meets }; };
      window.right = () => { const q = chState.session.q, u = new Set(); q.accepted[0].forEach((x) => { const t = q.tiles.find((y) => y.text === x && !u.has(y.id)); u.add(t.id); chPickTile(t.id); }); };
    }, world);
    const see = () => p.evaluate(() => see()), free = () => p.waitForFunction(() => !chState.locked, null, { timeout: 20000 });
    ok(`${name}: hearts, a bar and no clock for the whole`, await p.evaluate(() => !chEl.lives.hidden && chEl.timer.hidden && chEl.screen.classList.contains('is-arcade') && document.getElementById('ch-hurry').offsetWidth > 100));
    await p.waitForTimeout(1500);
    const a = await see();
    ok(`${name}: the bar goes down`, a.left < 0.95 && a.left > 0.3, a);
    await p.evaluate(() => chUseItem('time'));
    const f = await see();
    ok(`${name}: the time extension fills it, and is used up`, f.left > 0.95 && await p.evaluate(() => chData.inv.time === 0), f);
    await p.evaluate(() => { chEl.tip.hidden = false; });
    const t0 = (await see()).left;
    await p.waitForTimeout(700);
    ok(`${name}: it stands still while a window is open`, Math.abs((await see()).left - t0) < 0.03, [t0, await see()]);
    await p.evaluate(() => { chEl.tip.hidden = true; });
    await p.waitForFunction(() => chState.session.lives === 2, null, { timeout: 15000 });
    const l = await see();
    ok(`${name}: too slow costs one heart and is said`, l.lives === 2 && l.done === 0 && l.locked && await p.evaluate(() => chEl.feedback.textContent === chs('tooSlow')), l);
    await p.evaluate(() => setInterval(() => !chEl.tip.hidden && chCloseTip(), 200));
    await free();
    for (let i = 0; i < 2; i++) {
      await p.evaluate(() => right());
      await free();
    }
    const r = await see();
    ok(`${name}: right answers go on, each with a full bar`, r.done === 2 && r.lives === 2 && r.left > 0.85, r);
    if (!world) {
      ok('a wrong word costs a heart as well', await p.evaluate(() => { const q = chState.session.q; chPickTile(q.tiles.find((t) => !t.correct && !q.accepted.flat().includes(t.text)).id); return chState.session.lives === 1; }));
      await p.waitForFunction(() => !chEl.end.hidden, null, { timeout: 30000 });
      ok('no hearts left: the summary, and no bar', await p.evaluate(() => document.getElementById('ch-hurry').hidden && chState.session.status === 'lost'));
    }
    const met = await p.evaluate(() => Object.values(chScene.tale().beaten).map((x) => x.name[0]));
    ok(`${name}: something was got past`, met.length > 0, met);
    // without the arcade lessons all is as before
    await p.evaluate(() => { chExit(); chSetArcade(false); chStart(chOpenLesson('ta-fut')); });
    ok(`${name}: the plain screen has its one clock`, await p.evaluate(() => chEl.lives.hidden && !chEl.timer.hidden && document.getElementById('ch-hurry').hidden));
    await p.close();
  }));
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
