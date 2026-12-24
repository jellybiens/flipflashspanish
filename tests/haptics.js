// Haptic feedback: one buzz for what matters, silence for everything else.  node tests/haptics.js [screenshot folder]
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../index.html');
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const open = async (motor = 'yes', ctx) => {
    ctx = ctx || (await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true }));
    const p = await ctx.newPage();
    p.setDefaultTimeout(5000);
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((m) => {
      window.bz = [];
      const value = { yes: (v) => (bz.push(String(v)), true), none: undefined, throws: () => { throw Error('no motor'); } }[m];
      Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, value });
    }, motor);
    await p.goto(URL);
    await p.evaluate(() => { ['tipAnswer', 'tipImmediate', 'tipLives', 'tipProgress', 'tipStreak', 'tipGroups'].forEach((k) => (chData.tips[k] = true)); });
    return [p, ctx];
  };
  const [p, ctx] = await open();
  // name -> pattern, by playing each one
  const B = await p.evaluate(() => { const o = {}; for (const k in Haptics) if (typeof Haptics[k] === 'function') { bz.length = 0; Haptics[k](); o[k] = bz[0]; } bz.length = 0; return o; });
  const total = (v) => v.split(',').reduce((a, x) => a + +x, 0), on = (v) => v.split(',').filter((_, i) => i % 2 === 0).reduce((a, x) => a + +x, 0);
  ok('seven different patterns, all under a third of a second', new Set(Object.values(B)).size === 7 && Object.values(B).every((v) => total(v) < 333), B);
  ok('light < medium < strong', Math.max(on(B.select), on(B.confirm)) < Math.min(on(B.success), on(B.error), on(B.warning)) && Math.max(on(B.success), on(B.error), on(B.warning)) < on(B.complete) && on(B.complete) < on(B.celebrate), B);
  const got = async (wait = 80) => { await p.waitForTimeout(wait); return (await p.evaluate(() => bz.splice(0))).map((v) => Object.keys(B).find((k) => B[k] === v) || v).join(' '); };
  const is = async (n, want, wait) => { const g = await got(wait); ok(`${n}: ${want || 'silent'}`, g === want, g); };
  const tap = (sel) => p.locator(sel).first().tap();

  // everything a player can do; `h` is what haptics are set to
  const round = async (h) => {
    const say = (want) => (h ? want : '');
    const T = (n) => (h ? n : 'off: ' + n);
    // menus, settings, screens
    await p.evaluate(() => { showScreen('setup'); showSetupStep(el.stepHome); });
    await tap('[data-mode="flashcards"]'); await tap('#options-button');
    await tap('#opt-mode [data-value="dark"]'); await tap('#opt-mode [data-value="light"]'); await tap('#opt-lang [data-value="es"]'); await tap('#opt-lang [data-value="en"]'); await tap('#opt-theme [data-value="lavender"]'); await tap('#opt-theme [data-value="classic"]');
    await tap('#open-customise'); await tap('#setup-back-button'); await tap('#setup-back-button');
    await is(T('menus, options, themes and Back'), '');
    // flashcards
    await tap('[data-category="verbs"]'); await tap('#go-button'); await p.waitForTimeout(500);
    const c = await p.evaluate(() => { const r = activeSlot().root.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await is(T('starting a deck'), '');
    await p.touchscreen.tap(c.x, c.y); await is(T('flipping a card'), '');
    await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + 160, c.y, { steps: 8 }); await p.mouse.up(); await is(T('swiping a card'), say('confirm'), 700);
    await p.evaluate(() => { state.sessionId++; showCompletion(); }); await is(T('the end of a deck'), '');
    // a lesson, played by hand
    await p.evaluate(() => { showScreen('setup'); chSetDev(true); chData.inv.potion = 1; chStart(chOpenLesson('verbs:3')); }); await is(T('starting a lesson'), '');
    const ids = (kind) => p.evaluate((k) => { const q = chState.session.q, free = (w) => (t) => t.text.toLowerCase() === w.toLowerCase(); if (k === 'wrong') return [q.tiles.find((t) => !t.correct).id]; const used = []; q.accepted.find((a) => { used.length = 0; return a.every((w) => { const t = q.tiles.find((x) => free(w)(x) && !used.includes(x.id)); if (t) used.push(t.id); return t; }); }); return used; }, kind);
    const pick = (id) => tap(`#ch-tiles button[data-id="${id}"]`);
    const put = async (kind) => { for (const id of await ids(kind)) { await pick(id); await p.waitForTimeout(280); } };
    const next = async () => { await p.waitForFunction(() => (chEl.tip.hidden || chCloseTip(), !chState.locked || chEl.play.hidden), null, { timeout: 5000 }); };
    const w = (await ids('wrong'))[0], g = await ids('right');
    await pick(w); await is(T('choosing a word'), say('select'), 350);
    await tap('#ch-built button'); await is(T('taking it back'), say('select'), 350);
    await pick(g[0]); await p.waitForTimeout(300); await pick(w); await p.waitForTimeout(300); await got();
    { const a = await p.locator('#ch-built button').nth(1).boundingBox(), z = await p.locator('#ch-built button').nth(0).boundingBox(); await p.mouse.move(a.x + a.width / 2, a.y + 10); await p.mouse.down(); await p.mouse.move(z.x + 2, z.y + 10, { steps: 6 }); await p.mouse.up(); await is(T('dragging a word to a new place'), say('select'), 350); }
    { const a = await p.locator('#ch-built button').nth(0).boundingBox(); await p.mouse.move(a.x + 12, a.y + 10); await p.mouse.down(); await p.mouse.move(a.x + 14, a.y + 24, { steps: 4 }); await p.mouse.up(); await is(T('dropping it where it was'), '', 350); }
    await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Backspace'); await is(T('Backspace'), say('select'), 350);
    await p.keyboard.press('Backspace'); await got(350); await p.keyboard.press('Backspace'); await is(T('Backspace with nothing to take back'), '');
    await p.locator('#ch-check').dispatchEvent('click'); await tap('.ch-prompt'); await is(T('a disabled Check, the question itself'), '');
    await put('wrong'); await got(); await tap('#ch-check'); await is(T('Check: wrong, a heart lost'), say('warning'), 600);
    await next(); await got(); await tap('.ch-item[data-item="potion"]'); await is(T('using an item'), say('confirm'));
    ok(T('the potion worked'), await p.evaluate(() => chState.session.lives === 3));
    await put('right'); await got(); await tap('#ch-check'); await is(T('Check: right'), say('success'), 600);
    await next();
    await p.evaluate(() => { chState.session.streak = CH.MILESTONES[0] - 1; }); await put('right'); await got(); await tap('#ch-check'); await is(T('right, with a streak and confetti: still one'), say('success'), 700);
    // finishing it: the engine plays on, the last answer is given by hand
    const toLast = () => p.evaluate(() => { const s = chState.session; s.queue.slice(1).forEach((id) => { if (id !== s.q.id) s.done.add(id); }); s.queue.splice(0, s.queue.length, s.q.id); });
    await next(); await toLast(); await put('right'); await got(); await tap('#ch-check'); await is(T('the last answer'), say('success'), 200); await p.waitForFunction(() => (chEl.tip.hidden || chCloseTip(), chEl.play.hidden)); await is(T('lesson complete'), say('complete'), 500);
    await tap('[data-act="exit"]'); await is(T('leaving the summary'), '', 1500);
    // out of hearts: the last wrong answer, and nothing more
    await p.evaluate(() => { chStart(chOpenLesson('verbs:3')); chState.session.lives = 1; }); await put('wrong'); await got(); await tap('#ch-check'); await p.waitForFunction(() => (chEl.tip.hidden || chCloseTip(), chEl.play.hidden), null, { timeout: 6000 }); await is(T('the last heart, then game over: one'), say('warning'), 300);
    // Immediate Feedback
    await p.evaluate(() => { chStart(chOpenLesson('verbs:3')); chState.session.answerMode = 'immediate'; }); await got();
    await pick((await ids('wrong'))[0]); await is(T('immediate: a wrong word'), say('warning'), 500);
    { const r = await ids('right'); for (const id of r) { await pick(id); await p.waitForTimeout(280); } await is(T('immediate: then the right words, no heart lost'), say(r.map(() => 'select').join(' '))); }
    // out of time
    await p.evaluate(() => { chStart(chOpenLesson('ta-pret')); chState.deadline = Date.now() - 1; }); await p.waitForFunction(() => (chEl.tip.hidden || chCloseTip(), chEl.play.hidden), null, { timeout: 6000 }); await is(T('out of time'), say('warning'), 300);
    // a key and a world boss: everything before them is done
    const play = async (finish) => { await toLast(); await got(); for (const id of await ids('right')) { await pick(id); await p.waitForTimeout(280); } if (finish) await tap('#ch-check'); await p.waitForFunction(() => (chEl.tip.hidden || chCloseTip(), chEl.play.hidden), null, { timeout: 6000 }); return got(400); };
    const keyLesson = await p.evaluate(() => { const has = () => Object.keys(CH_PROG.keys).filter(chKeyEarned).length, before = has(); for (const id of chCurriculum().order) { if (chLesson(id).kind === 'vocab') { chOpenLesson(id); chLessonSession(chLesson(id)); continue; } const old = chData.lessons[id]; chData.lessons[id] = { done: true, count: 1 }; if (has() > before) { if (old) chData.lessons[id] = old; else delete chData.lessons[id]; return id; } } return null; });
    await p.evaluate((id) => chStart(chOpenLesson(id)), keyLesson);
    { const x = await play(true), keys = await p.evaluate(() => chState.meta.result.keys); ok(T(`a lesson that earns a key (${keys})`), keys.length === 1 && (h ? /^(select )+success celebrate$/.test(x) : x === ''), [keyLesson, keys, x]); }
    await p.evaluate(() => chStart(chOpenBoss(chBossById('wb3:w1'))));
    { const x = await play(false), won = await p.evaluate(() => chBossDone('wb3:w1')); ok(T('a world boss, and the world it opens: one celebration'), won && (h ? /^(select )*success celebrate$/.test(x) : x === ''), [won, x]); }
    // map and shop
    await p.evaluate(() => { chExit(); chOpenMap(); }); await p.waitForTimeout(1500); await is(T('opening the adventure'), '');
    await p.mouse.move(180, 400); await p.mouse.down(); await p.mouse.move(120, 300, { steps: 8 }); await p.mouse.up(); await p.mouse.wheel(0, 300); await tap('#ch-zoom-in'); await tap('#ch-zoom-out'); await p.waitForTimeout(500); await tap('#ch-zoom-me'); await p.waitForTimeout(1200); await is(T('panning and zooming'), '');
    const s = await p.evaluate(() => { for (const n of document.querySelectorAll('[data-node]')) { const r = n.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); if (r.width && x > 20 && x < 340 && y > 120 && y < 620 && t && t.closest('[data-node]') === n) return { x, y }; } return null; });
    await p.touchscreen.tap(s.x, s.y); await p.waitForTimeout(400); ok(T('a place opens its panel'), await p.evaluate(() => !chMapEls.sheet.hidden)); await is(T('a place on the map and its panel'), '');
    await p.evaluate(() => { chClosePanel(); chData.coins = 9999; }); await p.waitForTimeout(300); await tap('#ch-map-shop'); await is(T('opening the shop'), '');
    await tap('[data-buy]:not([disabled])'); await is(T('buying'), say('confirm'));
    await p.evaluate(() => { chData.coins = 0; }); await tap('[data-buy]:not([disabled])'); await is(T('not enough coins'), say('error'));
    await p.evaluate(() => chSetDev(false));
  };
  await round(true);

  // quick tapping: one light touch per word that moves, and none for taps that do nothing
  { const r = await p.evaluate(() => { showScreen('setup'); chSetDev(true); chStart(chOpenLesson('verbs:3')); chState.session.answerMode = 'build'; bz.length = 0; const ids = chState.session.q.tiles.map((t) => t.id); ids.forEach((id) => { chPickTile(id); chPickTile(id); }); const n = bz.length; bz.length = 0; chCheck(); chCheck(); chCheck(); ids.forEach(chPickTile); ids.forEach(chUnpick); const after = bz.slice(); chSetDev(false); return { words: ids.length, n, after }; }); ok('quick double taps: one per word, then one for the result', r.n === r.words && r.after.length === 1, r); }

  // the switch
  await p.evaluate(() => { showScreen('setup'); showSetupStep(el.stepOptions); }); await got();
  const sw = p.locator('#haptic-switch');
  ok('on by default', (await sw.getAttribute('aria-checked')) === 'true');
  if (shots) { await sw.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/haptic_settings.png` }); }
  await sw.tap(); await is('switching off', '');
  { const [q] = await open('yes', ctx); ok('off is remembered', await q.evaluate(() => !settings.haptics && document.getElementById('haptic-switch').getAttribute('aria-checked') === 'false')); await q.close(); }
  await round(false);
  await p.evaluate(() => { showScreen('setup'); showSetupStep(el.stepOptions); });
  await sw.tap(); await is('switching on gives a sample', 'success');

  // no motor, or one that fails: the game goes on
  for (const m of ['none', 'throws']) {
    const [q] = await open(m);
    const r = await q.evaluate(() => { chStart(chOpenLesson('words:subject')); chState.session.answerMode = 'build'; const s = chState.session; chPickTile(s.q.tiles.find((t) => !t.correct).id); chCheck(); return { lives: s.lives, state: document.getElementById('haptic-switch').disabled }; });
    ok(`motor "${m}": a question still works`, r.lives === 2 && r.state === (m === 'none'), r);
    if (m === 'none') { const h = q.locator('#haptic-switch'); ok('the switch is off, disabled and says why', (await h.getAttribute('aria-checked')) === 'false' && /cannot vibrate/.test(await h.textContent())); await q.evaluate(() => { settings.lang = 'es'; applyUiLanguage(); }); ok('in Spanish too', /no puede vibrar/.test(await h.textContent())); }
    await q.close();
  }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
