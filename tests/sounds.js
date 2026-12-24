// The right and wrong sounds, and the switch in Options.  node tests/sounds.js [screenshot folder]
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true });
  const open = async (audio = true) => {
    const p = await ctx.newPage();
    p.setDefaultTimeout(5000);
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((a) => {
      window.heard = [];
      window.pitch = [];
      if (!a) return void (window.AudioContext = window.webkitAudioContext = undefined);
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (at) { heard.push({ 19812: 'right', 13651: 'wrong', 23337: 'streak5', 40829: 'streak10', 58790: 'streak15', 95918: 'lesson' }[this.buffer.length] || '?'); pitch.push(Math.round(12 * Math.log2(this.playbackRate.value) * 100) / 100); return start.call(this, at); };
    }, audio);
    await p.goto(URL);
    await p.evaluate(() => setInterval(() => chState.waiting && !chEl.tip.hidden && chCloseTip(), 50)); // reads every explanation at once
    await p.evaluate(() => ['tipAnswer', 'tipImmediate', 'tipLives', 'tipProgress', 'tipStreak', 'tipGroups'].forEach((k) => (chData.tips[k] = true)));
    return p;
  };
  const p = await open();
  const is = async (n, want, wait = 150) => { await p.waitForTimeout(wait); const g = (await p.evaluate(() => heard.splice(0))).join(' '); ok(`${n}: ${want || 'silent'}`, g === want, g); };
  const lesson = (mode) => p.evaluate((m) => { showScreen('setup'); chSetDev(true); chStart(chOpenLesson('verbs:3')); chState.session.answerMode = m; chRenderTiles(); }, mode);
  const ids = (right) => p.evaluate((r) => { const q = chState.session.q; if (!r) return [q.tiles.find((t) => !t.correct).id]; let used; q.accepted.some((a) => { used = []; return a.every((w) => { const t = q.tiles.find((x) => x.text.toLowerCase() === w.toLowerCase() && !used.includes(x.id)); if (t) used.push(t.id); return t; }); }); return used; }, right);
  const put = async (right) => { for (const id of await ids(right)) { await p.locator(`#ch-tiles button[data-id="${id}"]`).tap(); await p.waitForTimeout(280); } };

  const wave = await p.evaluate(() => ['wrong', 'right', 'streak5', 'streak10', 'streak15', 'lesson'].map((n) => { const x = Sounds.samples(n); let peak = 0; x.forEach((v) => (peak = Math.max(peak, Math.abs(v)))); return { s: x.length / 44100, peak, bad: x.some((v) => !isFinite(v)), end: Math.abs(x[x.length - 1]) }; }));
  ok('answers under a second, never distorted, no click at the end', wave[0].s < 0.8 && wave[1].s < 0.8 && wave.every((w) => w.peak > 0.15 && w.peak < 0.95 && !w.bad && w.end < 0.01), wave);

  ok('each streak step is longer than the last, the lesson longest', wave.slice(1).every((w, i, a) => !i || w.s > a[i - 1].s) && wave[5].s < 2.5, wave);

  await lesson('build'); await put(false); await is('choosing words', '');
  await p.locator('#ch-check').tap(); await is('a wrong answer', 'wrong');
  await p.waitForFunction(() => !chState.locked); await put(true); await p.locator('#ch-check').tap(); await is('a right answer', 'right');
  for (const n of [5, 10, 15]) { await p.waitForFunction(() => !chState.locked); await p.evaluate((k) => { chState.session.streak = k - 1; }, n); await put(true); await p.locator('#ch-check').tap(); await is(`${n} in a row, one sound`, 'streak' + n); }
  await p.waitForFunction(() => !chState.locked); await put(true); await p.locator('#ch-check').tap(); await is('the next right answer', 'right');
  // whole lessons of twenty through the real screen, in both answer modes: perfect, and with a mistake after three
  for (const mode of ['build', 'immediate']) for (const slip of [0, 3]) {
    await p.evaluate((m) => { chSetDev(true); for (const k in CH.FEEDBACK_MS) CH.FEEDBACK_MS[k] = 1; chStart(chOpenLesson('pres-irr')); const s = chState.session; s.answerMode = m; s.q.answerMode = m; chRenderTiles(); heard.length = pitch.length = 0; }, mode);
    const answer = (right) => p.evaluate(async (r) => {
      while (chState.locked) await new Promise((f) => setTimeout(f, 5));
      const q = chState.session.q, take = (w) => { const t = q.tiles.find((x) => x.text === w && !q.built.includes(x.id)); chPickTile(t.id); };
      if (!r) { chPickTile(q.tiles.find((x) => !x.correct).id); if (q.answerMode !== 'immediate') return chCheck(); }
      q.accepted[0].forEach(take); if (q.answerMode !== 'immediate') chCheck();
    }, right);
    for (let i = 0; i < 20; i++) { if (slip && i === slip) await answer(false); await answer(true); }
    const h = await p.evaluate(() => heard.map((n, i) => n + pitch[i]));
    const R = (n, l) => Array(n).fill('right' + l), climb = [...R(4, 0), 'streak50', ...R(4, 1), 'streak101', ...R(4, 2), 'streak152', ...R(4, 3)];
    const want = [...(slip ? [...R(slip, 0), 'wrong0', ...climb.slice(0, 16)] : climb), 'lesson0'];
    ok(`${mode}, ${slip ? 'a mistake after three starts it again' : 'twenty in a row'}: four answers, fanfare, a semitone higher each time`, h.join() === want.join(), h);
  }
  // the second streak reaches its first fanfare at the original pitch, and lessons don't share streaks
  await p.evaluate(() => { heard.length = pitch.length = 0; [1, 2, 3, 4, 5, 6, 10, 11, 15, 16, 20].forEach((n) => Sounds.correct(n)); });
  { const h = await p.evaluate(() => heard.map((n, i) => n + pitch[i]).join(' ')); ok('levels by streak', h === 'right0 right0 right0 right0 streak50 right1 streak101 right2 streak152 right3 streak153', h); }
  await p.evaluate(() => { CH.FEEDBACK_MS.correct = 750; CH.FEEDBACK_MS.wrong = 2600; heard.length = pitch.length = 0; });
  await lesson('build'); await put(true); await p.locator('#ch-check').tap(); await p.waitForTimeout(150); ok('a new lesson starts at the original pitch', await p.evaluate(() => heard.splice(0).join() === 'right' && pitch.splice(0).join() === '0'));
  const last = async (streak) => { await p.waitForFunction(() => !chState.locked); await p.evaluate((k) => { const s = chState.session; s.queue.splice(0, s.queue.length, s.q.id); s.streak = k; }, streak); await put(true); await p.locator('#ch-check').tap(); await p.waitForFunction(() => chEl.play.hidden); };
  await last(1); await is('the last answer: only the lesson fanfare', 'lesson', 1000);
  for (const n of [5, 15, 20]) { await lesson('build'); await last(n - 1); await is(`${n} in a row on the last answer: still only the lesson fanfare`, 'lesson', 1000); }
  await lesson('build'); await p.evaluate(() => { const s = chState.session; s.queue.splice(0, s.queue.length, s.q.id); chData.inv.skip = 1; chUseItem('skip'); }); await is('skipping the last question', (await p.evaluate(() => chEl.play.hidden)) ? 'lesson' : '', 600);
  await p.evaluate(() => { chStart(chOpenLesson('verbs:3')); chState.session.lives = 1; }); await put(false); await p.locator('#ch-check').tap(); await p.waitForFunction(() => chEl.play.hidden, null, { timeout: 6000 }); await is('out of hearts: no fanfare', 'wrong', 300);
  await p.evaluate(() => { chStart(chOpenBoss(chBossById('wb3:w1'))); }); await p.evaluate(() => { chState.session.streak = 0; const s = chState.session; s.queue.splice(0, s.queue.length, s.q.id); }); await put(true); await p.waitForFunction(() => chEl.play.hidden); await is('a boss beaten', 'lesson', 300);
  await lesson('immediate'); await put(false); await is('Immediate Feedback, a wrong word', 'wrong'); await put(true); await is('then the right words', '');
  await p.evaluate(() => { chExit(); showScreen('setup'); showSetupStep(el.stepHome); }); await p.locator('[data-mode="flashcards"]').tap(); await p.locator('#options-button').tap(); await is('menus', '');

  const sw = p.locator('#sound-switch');
  ok('on by default', (await sw.getAttribute('aria-checked')) === 'true');
  if (shots) { await sw.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/sound_settings.png` }); }
  await sw.tap(); await is('switching off', '');
  await lesson('build'); await put(false); await p.locator('#ch-check').tap(); await is('off: a wrong answer', '');
  { const q = await open(); ok('off is remembered, haptics are not touched', await q.evaluate(() => !settings.sounds && settings.haptics && document.getElementById('sound-switch').getAttribute('aria-checked') === 'false')); await q.close(); }
  await p.evaluate(() => { showScreen('setup'); showSetupStep(el.stepOptions); }); await sw.tap(); await is('switching on gives a sample', 'right');
  { const q = await open(false); ok('no audio in the browser: the game still works', await q.evaluate(() => { chStart(chOpenLesson('words:subject')); chState.session.answerMode = 'build'; const s = chState.session; chPickTile(s.q.tiles.find((t) => !t.correct).id); chCheck(); return s.lives === 2; })); await q.close(); }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
