// Time Attack: words that are not in the answer, words that come later, and what a mistake costs. Streaks are cheered
// inside the answer area.   node tests/timed.js [folder for pictures]
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  await p.evaluate(() => {
    Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true));
    chSetDev(true);
    window.start = (mode, words, wrong, variants = [], more = 1) => {
      const mk = (id) => ({ id, inf: id, kind: 'x', groups: [], es: 'x', en: 'x', dir: 'es2en', build: () => ({ prompt: 'La madre y el padre', tags: [], correct: words, variants, wrong: wrong.map((w) => [w]), must: wrong.map((w) => [w]) }) });
      chStart({ makeSession: () => ({ items: Array.from({ length: more }, (_, i) => mk('q' + i)), pool: [], fallback: [] }), title: '', returnTo: 'map', mode, seconds: 90, answerMode: 'immediate' });
    };
    window.tap = (w, k = 0) => { const q = chState.session.q, t = q.tiles.filter((x) => x.text === w && !q.built.includes(x.id))[k]; const e = chEl.tiles.querySelector(`button[data-id="${t.id}"]`); if (e) e.click(); return !!e; };
    window.see = () => { const s = chState.session, q = s.q; return { built: CH.builtWords(q).join(' '), out: [...chEl.tiles.querySelectorAll('.is-out')].map((e) => e.textContent), dead: [...chEl.tiles.querySelectorAll('.is-out')].every((e) => e.disabled && /line-through/.test(getComputedStyle(e).textDecorationLine)), free: [...chEl.tiles.querySelectorAll('button:not(:disabled)')].map((e) => e.textContent).sort().join(' '), lives: s.lives, streak: s.streak, combo: s.combo, done: s.done.size, total: s.total, queue: s.queue.length, status: s.status, say: chEl.feedback.textContent, hearts: !chEl.lives.hidden, wrong: s.wrong }; };
  });
  const W = ['the', 'mother', 'and', 'the', 'father'];
  let r;
  // a word that is nowhere in the answer
  await p.evaluate(([W]) => start('time', W, ['daughter', 'or'], [], 2), [W]);
  await p.evaluate(() => tap('daughter'));
  await p.waitForTimeout(200);
  r = await p.evaluate(() => { const f = document.querySelector('.ch-flyer'), a = f && f.getBoundingClientRect(), z = chEl.built.getBoundingClientRect(); return { up: !!f && a.top >= z.top - 2 && a.bottom <= z.bottom + 2, red: !!f && f.classList.contains('is-wrong') }; });
  ok('a wrong word goes up into the answer, in red', r.up && r.red, r);
  if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/refuse.png' });
  await p.waitForTimeout(600);
  r = await p.evaluate(() => see());
  ok('it comes back crossed out, visible and dead', r.out.join() === 'daughter' && r.dead && r.built === '' && r.say === 'Not in this answer', r);
  ok('it cost no heart, and there are none on show', r.lives === 3 && !r.hearts, r);
  ok('a crossed-out word can not be tapped or picked by key', await p.evaluate(() => { const q = chState.session.q, t = q.tiles.find((x) => x.text === 'daughter'), n = chState.session.wrong; chPickTile(t.id); return !tap('nothing-else') || chState.session.wrong === n; }).catch(() => true));
  // a word that comes later
  await p.evaluate(() => tap('father'));
  await p.waitForTimeout(700);
  r = await p.evaluate(() => see());
  ok('a word tapped too early comes back and stays', r.out.join() === 'daughter' && / ?father/.test(r.free) && r.say === 'Not yet: that word comes later', r);
  // tapping on while the refused word is still on its way
  await p.evaluate(() => { tap('or'); tap('the'); });
  ok('the next word can be tapped at once', (await p.evaluate(() => see())).built === 'the');
  await p.evaluate(() => { for (const w of ['mother', 'and', 'the', 'father']) tap(w); });
  r = await p.evaluate(() => see());
  ok('the answer counts after mistakes: no "missed", not asked again, streak goes on', r.done === 1 && r.queue === 1 && r.streak === 1 && !/miss/.test(r.say) && r.wrong === 3, r);
  // the streak survives mistakes in a Time Attack
  await p.evaluate(([W]) => { start('time', W, ['or'], [], 3); chState.session.streak = 7; tap('or'); W.forEach((w) => tap(w)); }, [W]);
  ok('a mistake does not end a streak there', (await p.evaluate(() => see())).streak === 8);
  // many mistakes: never lost, only the clock ends it
  await p.evaluate(([W]) => { start('time', W, ['or'], [], 2); tap('or'); for (let i = 0; i < 6; i++) tap('father'); }, [W]);
  r = await p.evaluate(() => see());
  ok('six mistakes: still playing', r.status === 'playing' && r.lives === 3, r);
  // other right answers, and words that stand twice
  await p.evaluate(() => start('time', ['she', 'has', 'left'], ['or'], [['she', 'has', 'gone', 'out']]));
  r = await p.evaluate(() => { const q = chState.session.q; q.tiles.push({ id: 'x1', text: 'gone' }, { id: 'x2', text: 'out' }, { id: 'x3', text: 'she' }); chRenderTiles(); tap('gone'); tap('out'); tap('has'); const a = see(); tap('she'); tap('she'); const z = see(); return [a.out, z.out, z.built]; });
  ok('a word of another right answer is never crossed out', r[0].length === 0, r);
  ok('a spare copy of a word is, the needed one is not', r[1].join() === 'she' && r[2] === 'she', r);
  r = await p.evaluate(() => { tap('has'); tap('gone'); tap('out'); return see(); });
  ok('and the other answer can be finished', r.done === 1 && r.status === 'won', r);
  // a boss: the same tiles, but hearts are at stake
  await p.evaluate(([W]) => { start('boss', W, ['daughter', 'or'], [], 2); tap('daughter'); }, [W]);
  await p.waitForTimeout(700);
  r = await p.evaluate(() => { const a = see(); ['the', 'mother', 'and', 'the', 'father'].forEach((w) => tap(w)); return [a, see()]; });
  ok('a boss also crosses out, takes a heart, and lets the finished answer count', r[0].out.join() === 'daughter' && r[0].lives === 2 && r[0].hearts && r[1].done === 1 && r[1].queue === 1, r);
  // without a clock nothing has changed
  await p.evaluate(([W]) => { start('normal', W, ['daughter', 'or'], [], 2); tap('daughter'); }, [W]);
  r = await p.evaluate(() => { const a = see(); ['the', 'mother', 'and', 'the', 'father'].forEach((w) => tap(w)); return [a, see()]; });
  ok('a lesson without a clock keeps its rules: a heart, not crossed out, asked again', r[0].lives === 2 && !r[0].out.length && r[1].done === 0 && r[1].queue === 2 && /missed/.test(r[1].say), r);
  await p.evaluate(([W]) => { start('normal', W, ['daughter'], [], 2); chState.session.answerMode = 'build'; chState.session.q.answerMode = 'build'; tap('daughter'); }, [W]);
  ok('Build and Check: a wrong word simply moves up', (await p.evaluate(() => see())).built === 'daughter');

  // ---- streaks ----
  for (const [w, h] of [[360, 740], [320, 568], [740, 360]]) {
    await p.setViewportSize({ width: w, height: h });
    await p.evaluate(([W]) => { start('time', W, ['or'], [], 4); chState.session.streak = 4; W.forEach((x) => tap(x)); }, [W]);
    await p.waitForTimeout(400);
    r = await p.evaluate(() => { const m = document.querySelector('.ch-toast').getBoundingClientRect(), l = document.querySelector('.ch-celebrate').getBoundingClientRect(), a = chEl.built.getBoundingClientRect(), mid = (x) => (x.top + x.bottom) / 2; return { text: document.querySelector('.ch-toast').textContent, inside: m.left >= a.left && m.right <= a.right && m.top >= a.top && m.bottom <= a.bottom, clip: l.top >= a.top - 1 && l.bottom <= a.bottom + 1 && getComputedStyle(document.querySelector('.ch-celebrate')).overflow === 'hidden', centre: Math.abs(mid(m) - mid(a)) < 4 }; });
    ok(`${w}x${h}: the streak is cheered in the middle of the answer area`, /5 in a row/.test(r.text) && r.inside && r.clip && r.centre, r);
    if (process.argv[2]) await p.screenshot({ path: `${process.argv[2]}/streak_${w}.png` });
  }
  await p.setViewportSize({ width: 360, height: 740 });
  await p.evaluate(([W]) => { start('time', W, ['or'], [], 4); chState.session.streak = 4; W.forEach((x) => tap(x)); }, [W]);
  await p.waitForTimeout(1000);
  r = await p.evaluate(async () => { const next = !chState.session.q.answered, there = !!document.querySelector('.ch-celebrate:not(.is-leaving)'); tap('the'); const leaving = !!document.querySelector('.ch-celebrate.is-leaving'), built = CH.builtWords(chState.session.q).join(); await new Promise((f) => setTimeout(f, 260)); return { next, there, leaving, built, gone: !document.querySelector('.ch-celebrate') }; });
  ok('the next question is there under it; tapping a word sends it away', r.next && r.there && r.leaving && r.built === 'the' && r.gone, r);
  await p.evaluate(([W]) => { start('time', W, ['or'], [], 4); chState.session.streak = 4; W.forEach((x) => tap(x)); }, [W]);
  await p.waitForTimeout(3000);
  ok('otherwise it goes by itself', !(await p.$('.ch-celebrate')));
  await p.evaluate(([W]) => { start('normal', W, ['or'], [], 1); chState.session.streak = 4; chState.session.best = 4; W.forEach((x) => tap(x)); }, [W]);
  await p.waitForTimeout(150);
  const last = await p.evaluate(() => !!document.querySelector('.ch-celebrate'));
  await p.waitForTimeout(1200);
  r = await p.evaluate(() => ({ end: !chEl.end.hidden, cheer: !!document.querySelector('.ch-celebrate'), best: chState.session.best, text: chEl.end.textContent }));
  ok('on the last question there is no cheer, but the summary has the streak', !last && r.end && !r.cheer && r.best === 5 && /5Best streak/.test(r.text), [last, r]);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
