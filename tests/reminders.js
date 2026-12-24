// Reminders after an answer: in the middle of the screen, never after the last right answer, and off for good when asked.
// Run: NODE_PATH=$(npm root -g) node tests/reminders.js
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.stack));
  await p.addInitScript(() => addEventListener('DOMContentLoaded', () => {
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    window.all = () => ['grammar', 'nouns', 'adjectives'].flatMap((d) => CH.itemsFrom(CH_DECKS[d].kind, CH_DECKS[d].cats(), CH_DECKS[d].field));
    window.find = (es, dir) => Object.assign({}, all().find((i) => i.es === es || (i.esAlts || []).includes(es)), { dir });
    window.answer = (wrong) => { const q = chState.session.q; if (wrong) chPickTile(q.tiles.find((t) => !t.correct).id); else q.accepted[0].forEach((w) => chPickTile(q.tiles.find((t) => t.text === w && !q.built.includes(t.id)).id)); if (!q.answered && q.answerMode !== 'immediate') chCheck(); };
    // `es` is asked first; with last, it is the only question
    window.ask = (es, dir, opt = {}) => { const it = find(es, dir), more = find('y', 'en2es'), base = opt.from ? chOpenLesson(opt.from) || chOpenBoss(chBossById(opt.from)) : { title: '', returnTo: 'map' }; const made = base.makeSession, m = Object.assign(base, { makeSession: () => (made && made(), { items: opt.last ? [it] : [it, more], pool: all(), fallback: [] }) }, opt.meta); chStart(m); const s = chState.session; if (!opt.last && s.q.id !== it.id) { s.queue = [it.id, more.id]; s.lastId = null; chAsk(); } window.asked = s.q; };
    window.open_ = () => !chEl.tip.hidden && chEl.tip.classList.contains('is-note');
  }));
  await p.goto(URL);
  await p.evaluate(() => chSetDev(true));

  // ---- in the middle, on every screen ----
  for (const [w, h] of [[360, 740], [320, 568], [740, 360], [568, 320], [1280, 800]]) {
    await p.setViewportSize({ width: w, height: h });
    const out = [];
    for (const [es, dir, wrong] of [['nuestro', 'en2es'], ['el', 'en2es', true]]) {
      await p.evaluate(([es, dir, wrong]) => { ask(es, dir); answer(wrong); }, [es, dir, wrong]);
      await p.waitForFunction(() => open_());
      out.push(await p.evaluate(() => { const c = chEl.tip.querySelector('.ch-tip-card'), r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const btn = [...c.querySelectorAll('button')].map((e) => { const q = e.getBoundingClientRect(); return [e.textContent, q.height, q.bottom <= innerHeight && document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) === e]; }); return { dx: Math.abs(x - innerWidth / 2), dy: Math.abs(y - innerHeight / 2), inside: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, btn, cut: c.scrollHeight > c.clientHeight + 1 }; }));
      await p.evaluate(() => chExit());
    }
    ok(`${w}x${h}: in the middle, whole, with Continue and "don't show"`, out.every((r) => r.dx < 1 && r.dy < 1 && r.inside && r.btn.length === 2 && r.btn[0][0] === 'Continue' && /^Don.t show this reminder again$/.test(r.btn[1][0]) && r.btn.every((x) => x[1] >= 44 && x[2])), out);
  }
  await p.setViewportSize({ width: 360, height: 740 });

  // ---- the last question ----
  for (const [name, from] of [['a word lesson', 'words:articles'], ['a verb lesson', 'verbs:2'], ['a shortcut', 'cut:1a'], ['a review', 'tb-2'], ['an integrated lesson', 'mix:1a'], ['a boss', 'wb3:w1']]) for (const answerMode of ['build', 'immediate']) {
    const r = await p.evaluate(async ([from, answerMode]) => {
      const c0 = chCoins();
      ask('nuestro', 'en2es', { last: true, from, meta: { answerMode } });
      const note = !!chState.session.q.note, s = chState.session;
      chTipQueue.push({ id: 'gender-forms', title: 'x', good: true, note: 'waiting' }); // one that was still waiting
      let seen = false;
      const t0 = Date.now(), look = setInterval(() => (seen = seen || !chEl.tip.hidden), 5);
      answer();
      while (chEl.end.hidden && Date.now() - t0 < 6000) await new Promise((f) => setTimeout(f, 10));
      const ms = Date.now() - t0;
      await new Promise((f) => setTimeout(f, 400));
      clearInterval(look);
      return { note, seen, won: s.status, ms, end: !chEl.end.hidden, coins: chCoins() - c0, tip: !chEl.tip.hidden, queue: chTipQueue.length };
    }, [from, answerMode]);
    ok(`${name}, ${answerMode}: the last right answer leads straight to the summary, with its reward`, r.note && !r.seen && r.won === 'won' && r.end && !r.tip && r.queue === 0 && r.coins > 0 && r.ms < 2000, r);
    await p.evaluate(() => chExit());
  }
  const tips = await p.evaluate(async () => { ['tipProgress', 'tipStreak'].forEach((k) => delete chData.tips[k]); const a = ['nuestro', 'y', 'mis'].map((x) => find(x, 'en2es')); chStart({ makeSession: () => ({ items: a, pool: all(), fallback: [] }), title: '', returnTo: 'map', tutorial: true }); const s = chState.session; for (let i = 0; i < 3; i++) { while (chState.locked) { if (!chEl.tip.hidden) { chState.tipSince = 0; chCloseTip(); } await new Promise((f) => setTimeout(f, 10)); } answer(); } let seen = false; for (let i = 0; i < 200 && chEl.end.hidden; i++) { seen = seen || !chEl.tip.hidden; await new Promise((f) => setTimeout(f, 10)); } return [s.status, seen, !chEl.end.hidden]; });
  ok('nor does any other tip come between', tips.join() === 'won,false,true', tips);

  // ---- not again ----
  await p.evaluate(() => chSetDev(false));
  await p.evaluate(() => { ask('nuestro', 'en2es'); answer(); });
  await p.waitForFunction(() => open_());
  await p.waitForTimeout(300);
  const before = await p.evaluate(() => chState.session.streak);
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/reminder.png' });
  await p.click('[data-tip-off]');
  ok('"Don\'t show" closes it and goes on', await p.evaluate((n) => chEl.tip.hidden && chState.session.q !== asked && chState.session.streak === n, before));
  const shown = (es, dir) => p.evaluate(async ([es, dir]) => { ask(es, dir); const id = chState.session.q.note && chReminderId(chState.session.q.note); answer(); await new Promise((f) => setTimeout(f, 900)); const r = [id, open_()]; chExit(); return r; }, [es, dir]);
  const list = async () => [await shown('nuestro', 'en2es'), await shown('nuestra', 'es2en'), await shown('ellos', 'en2es'), await shown('mis', 'en2es'), await shown('el', 'en2es')];
  let r = await list();
  const want = JSON.stringify([['gender-forms', false], ['gender-forms', false], ['gender-groups', true], ['number-forms', true], ['articles-the', true]]);
  ok('that point is no longer made, whatever the word; the others are', JSON.stringify(r) === want, r);
  await p.reload();
  r = await list();
  ok('the same after a restart', JSON.stringify(r) === want, r);
  await p.evaluate(() => { chSetDev(true); });
  r = await list();
  ok('and in Developer Mode', JSON.stringify(r) === want, r);
  await p.evaluate(() => chSetDev(false));
  const wrong = await p.evaluate(async () => { ask('nuestro', 'en2es'); answer(true); await new Promise((f) => setTimeout(f, 700)); return [open_(), chEl.feedback.textContent, chEl.built.className]; });
  ok('after a mistake the answer is still shown, without the window', !wrong[0] && /is-wrong|is-correct/.test(wrong[2]) , wrong);
  await p.evaluate(() => chExit());
  const ids = await p.evaluate(() => { const keys = Object.keys(CH_S).filter((k) => /^(note|say_)[A-Z]?/.test(k) && !/^notes?$/.test(k)); return keys.map((k) => [k, chReminderId({ key: k })]); });
  ok('every explanation has a name of its own, with nothing of the wording in it', ids.length > 20 && ids.every(([, id]) => /^[a-zA-Z-]+$/.test(id)), ids);

  // ---- back again, from the settings ----
  const known = await p.evaluate(() => { chDoneSet('nouns', 'family').push('x'); chSave(); return localStorage.getItem(CH_STORE); });
  await p.evaluate(() => { showScreen('setup'); showSetupStep(el.stepOptions); });
  const btn = p.locator('#reminders-reset');
  ok('the settings offer to show them again', await btn.isEnabled() && await btn.isVisible());
  await btn.scrollIntoViewIfNeeded();
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/reminder-settings.png' });
  await btn.click();
  ok('it says so, and has nothing more to do', await btn.isDisabled() && /shown again/.test(await p.locator('#reminders-status').textContent()));
  await p.reload();
  r = await list();
  ok('all of them are back, and progress is untouched', r.every((x) => x[1]) && (await p.evaluate(() => localStorage.getItem(CH_STORE))).length >= known.length, r);
  const damaged = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem(SETTINGS_KEY)); s.remindersOff = { a: 1 }; localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); }).then(() => p.reload()).then(() => p.evaluate(() => settings.remindersOff.length));
  ok('damaged settings do no harm', damaged === 0);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
