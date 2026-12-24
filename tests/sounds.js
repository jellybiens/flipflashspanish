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
      AudioBufferSourceNode.prototype.start = function (at) { heard.push({ 19812: 'right', 13651: 'wrong', 23337: 'streak5', 40829: 'streak10', 58790: 'streak15', 95918: 'lesson', 41895: 'fail', 77175: 'failBoss', 83790: 'failWorld', 63945: 'treasure' }[this.buffer.length] || '?'); pitch.push(Math.round(12 * Math.log2(this.playbackRate.value) * 100) / 100); return start.call(this, at); };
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

  const wave = await p.evaluate(() => ['wrong', 'right', 'streak5', 'streak10', 'streak15', 'lesson', 'fail', 'treasure'].map((n) => { const x = Sounds.samples(n); let peak = 0; x.forEach((v) => (peak = Math.max(peak, Math.abs(v)))); return { s: x.length / 44100, peak, bad: x.some((v) => !isFinite(v)), end: Math.abs(x[x.length - 1]) }; }));
  ok('answers under a second, never distorted, no click at the end', wave[0].s < 0.8 && wave[1].s < 0.8 && wave.every((w) => w.peak > 0.15 && w.peak < 0.95 && !w.bad && w.end < 0.01), wave);

  ok('each streak step is longer than the last, the lesson longest', wave.slice(1, 6).every((w, i, a) => !i || w.s > a[i - 1].s) && wave[5].s < 2.5, wave);
  ok('treasure: longer than an answer, shorter than a lesson; failing takes under a second', wave[7].s > 2 * wave[1].s && wave[7].s < wave[5].s * 0.8 && wave[6].s > wave[1].s && wave[6].s < 1, wave);
  // the notes really go down when a session is lost, and up for treasure
  const tone = await p.evaluate(() => {
    const at = (x, from, lo, hi) => { let best = 0, f = 0; const n = 1500, i0 = Math.round(from * 44100); for (let lag = Math.floor(44100 / hi); lag <= 44100 / lo; lag++) { let s = 0, e = 0; for (let i = 0; i < n; i++) { s += x[i0 + i] * x[i0 + i + lag]; e += x[i0 + i + lag] ** 2; } const r = s / Math.sqrt(e || 1); if (r > best * 1.02) { best = r; f = 44100 / lag; } } return Math.round(f); };
    const x = Sounds.samples('fail'), y = Sounds.samples('treasure');
    const lead = (x, k) => { const N = [392, 370, 349.2, 329.6], i0 = Math.round((k * 0.1 + 0.006) * 44100), p = N.map((f) => { let a = 0, b = 0; for (let i = 0; i < 3400; i++) { a += x[i0 + i] * Math.cos(2 * Math.PI * f * i / 44100); b += x[i0 + i] * Math.sin(2 * Math.PI * f * i / 44100); } return a * a + b * b; }); return p; };
    // the upper voice: each step is stronger on its own note than any other step is
    const steps = [0, 1, 2, 3].map((k) => lead(x, k)), own = [0, 1, 2].map((n) => steps.map((q) => q[n])).map((q) => q.indexOf(Math.max(...q)));
    return { fail: own, treasure: [0, 1, 2, 3, 4, 5].map((k) => { const N = [698.5, 880, 987.8, 1046.5, 1318.5, 1568], i0 = Math.round((k * 0.062 + 0.006) * 44100), p = N.map((f) => { let a = 0, b = 0; for (let i = 0; i < 2000; i++) { a += y[i0 + i] * Math.cos(2 * Math.PI * f * i / 44100); b += y[i0 + i] * Math.sin(2 * Math.PI * f * i / 44100); } return a * a + b * b; }); return p.indexOf(Math.max(...p)); }) };
  });
  const lost = await p.evaluate(() => ['fail', 'failBoss', 'failWorld'].map((n) => { const x = Sounds.samples(n); let peak = 0, loud = 0; for (let k = 0; k + 8820 < x.length; k += 1000) { let s = 0; for (let j = k; j < k + 8820; j++) { s += x[j] * x[j]; peak = Math.max(peak, Math.abs(x[j])); } loud = Math.max(loud, Math.sqrt(s / 8820)); } return [n, Math.round(peak * 100) / 100, Math.round(loud * 100) / 100]; }));
  ok('the three sounds for losing are equally loud', lost.every((x) => x[1] < 0.95 && Math.abs(x[2] - 0.22) < 0.03), lost);
  ok('failing goes down step by step, treasure runs up', tone.fail.join() === '0,1,2' && tone.treasure.join() === '0,1,2,3,4,5', tone);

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
    const climb = Array.from({ length: 19 }, (_, i) => ((i + 1) % 5 ? 'right' : 'streak' + (i + 1)) + Math.round(i * 30) / 100);
    const want = [...(slip ? [...climb.slice(0, slip), 'wrong0', ...climb.slice(0, 16)] : climb), 'lesson0'];
    ok(`${mode}, ${slip ? 'a mistake after three starts it again' : 'twenty in a row'}: a little higher each time, every fifth a fanfare`, h.join() === want.join(), h);
  }
  // the second streak reaches its first fanfare at the original pitch, and lessons don't share streaks
  await p.evaluate(() => { heard.length = pitch.length = 0; [1, 2, 3, 4, 5, 6, 10, 11, 15, 16, 20, 21, 24, 25, 60].forEach((n) => Sounds.correct(n)); });
  { const h = await p.evaluate(() => heard.map((n, i) => n + pitch[i]).join(' ')); ok('levels by streak', h === 'right0 right0.3 right0.6 right0.9 streak51.2 right1.5 streak102.7 right3 streak154.2 right4.5 streak155.7 right6 right6 streak156 streak156', h); }
  await p.evaluate(() => { CH.FEEDBACK_MS.correct = 750; CH.FEEDBACK_MS.wrong = 2600; heard.length = pitch.length = 0; });
  await lesson('build'); await put(true); await p.locator('#ch-check').tap(); await p.waitForTimeout(150); ok('a new lesson starts at the original pitch', await p.evaluate(() => heard.splice(0).join() === 'right' && pitch.splice(0).join() === '0'));
  const last = async (streak) => { await p.waitForFunction(() => !chState.locked); await p.evaluate((k) => { const s = chState.session; s.queue.splice(0, s.queue.length, s.q.id); s.streak = k; }, streak); await put(true); await p.locator('#ch-check').tap(); await p.waitForFunction(() => chEl.play.hidden); };
  await last(1); await is('the last answer: only the lesson fanfare', 'lesson', 1000);
  for (const n of [5, 15, 20]) { await lesson('build'); await last(n - 1); await is(`${n} in a row on the last answer: still only the lesson fanfare`, 'lesson', 1000); }
  await lesson('build'); await p.evaluate(() => { const s = chState.session; s.queue.splice(0, s.queue.length, s.q.id); chData.inv.skip = 1; chUseItem('skip'); }); await is('skipping the last question', (await p.evaluate(() => chEl.play.hidden)) ? 'lesson' : '', 600);
  await p.evaluate(() => { chStart(chOpenLesson('verbs:3')); chState.session.lives = 1; }); await put(false); await p.locator('#ch-check').tap(); await p.waitForFunction(() => chEl.play.hidden, null, { timeout: 6000 }); await is('out of hearts: the last mistake, then once the sound for a lost session', 'wrong fail', 2000);
  await p.locator('[data-act="retry"]').tap(); await is('trying again is silent', '', 600);
  await p.evaluate(() => { chData.tips.tipTime = true; chStart(chOpenLesson('ta-pret')); chState.deadline = Date.now() - 1; }); await p.waitForFunction(() => chEl.play.hidden, null, { timeout: 6000 }); await is('out of time', 'fail', 1500);
  await p.locator('[data-act="exit"]').tap(); await is('back to the map', '', 600);
  // each kind of boss, by hearts and by the clock
  for (const [id, want] of [['cp3:w1', 'failBoss'], ['wb3:w1', 'failWorld'], ['regional', 'failBoss'], ['roaming', 'failBoss']]) for (const how of ['hearts', 'time']) {
    const kind = await p.evaluate(([id, how]) => { const x = chBossById(id) || chBossesAvailable().find((o) => o.kind === id); chStart(chOpenBoss(x)); if (how === 'time') chState.deadline = Date.now() - 1; else chState.session.lives = 1; return x.kind; }, [id, how]);
    if (how === 'hearts') { await put(false); await p.evaluate(() => chState.session.q.answered || chCheck()); }
    await p.waitForFunction(() => chEl.play.hidden, null, { timeout: 6000 });
    await is(`beaten by a ${kind} boss (${how})`, how === 'hearts' ? 'wrong ' + want : want, 2100);
    await p.locator('[data-act="exit"]').tap(); await is('  and silence', '', 200);
  }
  // treasure
  const chest = async (id) => { await p.evaluate((id) => { const at = chAtlas().at[id]; chCentreOn(at, 0.8, { instant: true }); chMapSelect(document.querySelector(`[data-chest="${id}"]`)); }, id); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('[data-open-chest]').click()); };
  await chest('chest:1a'); await is('a chest', 'treasure', 1700);
  await p.evaluate(() => chClosePanel()); await p.waitForTimeout(400);
  { const two = await p.evaluate(() => chWorlds().flatMap((w) => w.ends).map((e) => e.id).find((id) => /^chest/.test(id) && chChest(id).item && !chChest(id).opened)); await chest(two); await is('a chest with coins and an item: once', 'treasure', 1700); await p.evaluate(() => chClosePanel()); }
  await p.evaluate(() => { Sounds.lesson(); Sounds.treasure(); }); await is('it lets the fanfare of a lesson end', 'lesson', 1500); await is('  and comes after it', 'treasure', 900);
  await p.evaluate(() => { Sounds.lesson(); Sounds.treasure(); Sounds.correct(1); }); await is('  but never late, over something new', 'lesson right', 2600);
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
