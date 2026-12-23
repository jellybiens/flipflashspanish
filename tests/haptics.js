// Haptic feedback: what buzzes, and the switch in Settings.  node tests/haptics.js [screenshot folder]
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../index.html');
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch();
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const open = async (supported = true, ctx) => {
    ctx = ctx || (await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true }));
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((s) => {
      window.bz = [];
      Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value: s ? (v) => (bz.push(String(v)), true) : undefined });
    }, supported);
    await p.goto(URL);
    return [p, ctx];
  };
  const [p, ctx] = await open();
  const B = await p.evaluate(() => Object.fromEntries(Object.entries(BUZZ).map(([k, v]) => [k, String(v)])));
  const names = (list) => list.map((v) => Object.keys(B).find((k) => B[k] === v) || v).join(' ');
  const got = async (wait = 60) => { await p.waitForTimeout(wait); return names(await p.evaluate(() => bz.splice(0))); };
  const is = async (n, want, wait) => { const g = await got(wait); ok(`${n}: ${want || 'nothing'}`, g === want, g); };

  // the switch
  await p.evaluate(() => showSetupStep(el.stepCategory)); await p.locator('#options-button').tap(); await is('opening Settings', 'tap');
  const sw = p.locator('#haptic-switch');
  ok('on to begin with', (await sw.getAttribute('aria-checked')) === 'true');
  if (shots) { await sw.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/haptic_settings.png` }); }
  await sw.tap(); await is('switching off stops the motor', 'tap 0');
  ok('shown as off', (await sw.getAttribute('aria-checked')) === 'false');
  await p.locator('#opt-mode [data-value="dark"]').tap(); await is('off: an option', '');
  { const [q] = await open(true, ctx); ok('off is remembered', await q.evaluate(() => !settings.haptics && document.getElementById('haptic-switch').getAttribute('aria-checked') === 'false')); await q.close(); }
  await sw.tap(); await is('switching on gives a sample', 'good');
  await p.locator('#opt-mode [data-value="light"]').tap(); await is('on: an option', 'tap');

  // flashcards
  await p.evaluate(() => { showSetupStep(el.stepCategory); document.querySelector('[data-category="verbs"]').click(); el.goButton.click(); }); await p.waitForTimeout(500); await got();
  const c = await p.evaluate(() => { const r = activeSlot().root.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.touchscreen.tap(c.x, c.y); await is('flipping a card', 'tap');
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + 60, c.y, { steps: 4 }); await p.mouse.move(c.x + 160, c.y, { steps: 6 }); await p.mouse.up(); await is('swiping a card', 'swipe', 700);
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + 20, c.y, { steps: 3 }); await p.waitForTimeout(200); await p.mouse.move(c.x + 21, c.y); await p.waitForTimeout(100); await p.mouse.move(c.x + 21, c.y + 1); await p.mouse.up(); await is('a swipe let go early', '', 400);

  // a lesson
  await p.evaluate(() => { chSetDev(true); for (const k in CH.FEEDBACK_MS) CH.FEEDBACK_MS[k] = 700; ['tipAnswer', 'tipImmediate', 'tipLives', 'tipProgress', 'tipStreak'].forEach((k) => (chData.tips[k] = true)); chData.inv.potion = 1; chStart(chOpenLesson('presente:1')); }); await got();
  const word = (right) => p.evaluate((r) => { const q = chState.session.q; const t = q.tiles.find((t) => t.correct === r && !q.built.includes(t.id)); return t && t.id; }, right);
  const tile = async (id) => p.locator(`#ch-tiles button[data-id="${id}"]`).tap();
  const w = await word(false);
  await tile(w); await is('choosing a word', 'tap', 400);
  await p.locator('#ch-built button').first().tap(); await is('taking it back', 'tap', 400);
  await tile(w); await got(400);
  await p.locator('#ch-check').tap(); await is('a wrong answer', 'tap bad');
  await p.waitForTimeout(900); await got();
  await p.locator('.ch-item[data-item="potion"]').tap(); await is('using an item', 'tap good');
  await p.evaluate(() => { bz.length = 0; chAfterResult({ correct: true, correctText: 'x', milestone: 0 }); }); await is('a right answer', 'good');
  await p.evaluate(() => { bz.length = 0; chAfterResult({ correct: true, correctText: 'x', milestone: 5 }); }); await is('a streak', 'cheer');
  await p.evaluate(() => { bz.length = 0; clearTimeout(chState.timer); chState.session.status = 'won'; chFinish(); }); await is('finishing', 'win');
  await p.evaluate(() => { chStart(chOpenLesson('presente:1')); bz.length = 0; chState.session.status = 'lost'; chFinish(); }); await is('running out of hearts', 'lose');

  // the map and the shop
  await p.evaluate(() => { chExit(); chOpenMap(); }); await p.waitForTimeout(1500); await got();
  const s = await p.evaluate(() => { for (const n of document.querySelectorAll('[data-node]')) { const r = n.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); if (r.width && x > 20 && x < 340 && y > 120 && y < 620 && t && t.closest('[data-node]') === n) return { x, y }; } return null; });
  ok('a lesson is in view', !!s, s);
  if (s) { await p.touchscreen.tap(s.x, s.y); const g = await got(300); ok('tapping a place on the map: tap', /^tap( tap)?$/.test(g), g); }
  await p.evaluate(() => { chClosePanel(); chData.coins = 9999; chShowShop(); }); await got();
  await p.locator('[data-buy]:not([disabled])').first().tap(); await is('buying', 'tap good');

  // not supported (iPhone): nothing breaks and the switch says why
  { const [q] = await open(false); await q.evaluate(() => showSetupStep(el.stepOptions)); const h = q.locator('#haptic-switch'); ok('unsupported: the switch is off and disabled, with the reason', (await h.isDisabled()) && (await h.getAttribute('aria-checked')) === 'false' && /cannot vibrate/.test(await h.textContent())); await q.evaluate(() => { settings.lang = 'es'; applyUiLanguage(); buzz('good'); }); ok('and in Spanish', /no puede vibrar/.test(await h.textContent()), await h.textContent()); await q.close(); }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
