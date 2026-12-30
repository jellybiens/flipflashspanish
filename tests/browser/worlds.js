// What every world of the arcade lessons has in common: where things stand, what is on the screen when, and one tap being one cut.  npm test worlds
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const WORLDS = { medieval: 'mix:1a', pirate: 'cut:2a' };
const SIZES = [[360, 640], [360, 740], [390, 780], [412, 915], [740, 360]];
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({});
  const open = async (width, height, more = {}) => {
    const p = await (await b.newContext({ viewport: { width, height }, ...more })).newPage();
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.goto(URL);
    await p.evaluate(() => {
      chSetDev(true); chSetArcade(true); chOpenMap();
      window.S = () => chState.session;
      window.rest = (ms) => new Promise((f) => setTimeout(f, ms));
      window.till = async (f, ms = 15000) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await rest(10); return !!f(); };
      window.is = (state) => till(() => chScene.state() === state);
      window.begin = (lesson) => { chStart(chOpenLesson(lesson)); if (!chEl.tip.hidden) chCloseTip(); };
      window.answer = () => { const { q } = S(), used = new Set(); q.note = null; q.accepted[0].map((w) => q.tiles.find((t) => t.text === w && !used.has(t.id) && used.add(t.id)).id).forEach((t) => document.querySelector(`#ch-tiles [data-id="${t}"]`).click()); if (S().answerMode === 'build') document.getElementById('ch-check').click(); };
      window.box = (q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); };
      window.seen = (q) => { const e = document.querySelector(q), c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > 0.05; };
    });
    return p;
  };
  const parts = [];
  SIZES.forEach(([w, h]) => parts.push(async () => {
    const at = {};
    for (const [world, lesson] of Object.entries(WORLDS)) {
      const p = await open(w, h);
      at[world] = await p.evaluate(async (lesson) => {
        begin(lesson); await is('wait'); await rest(450);
        // the question is drawn by lot: the signs that some have beside them are another test's (labels, layout)
        chEl.marks.replaceChildren(); chEl.badge.hidden = true; chFitNotes();
        const items = [...document.querySelectorAll('.ch-item')].filter((e) => e.offsetWidth).length;
        const where = () => Object.fromEntries(['.ch-question', '.ch-built', '.ch-items', '.ch-tiles', '#ch-check', '.ch-hearts, #ch-lives'].filter((q) => document.querySelector(q)).map((q) => [q, box(q)]));
        const first = where();
        // a long sentence is written smaller, and moves nothing
        chEl.prompt.textContent = 'My grandmother is bringing her brother a big glass of water in the living room';
        chFitNotes();
        const ask = chEl.prompt.parentNode;
        return { items, first, long: where(), fits: ask.scrollHeight <= ask.clientHeight + 1, size: parseFloat(getComputedStyle(chEl.prompt).fontSize), sign: getComputedStyle(chEl.question).borderImageSource };
      }, lesson);
      await p.context().close();
    }
    const { medieval: a, pirate: c } = at;
    ok(`${w}x${h}: sign, answer, items, words and button stand at the same place in both worlds`, JSON.stringify(a.first) === JSON.stringify(c.first) && a.items === 3 && c.items === 3, at);
    ok(`${w}x${h}: a long sentence fits on the sign, and nothing moves`, [a, c].every((x) => x.fits && x.size >= 13 && JSON.stringify(x.first) === JSON.stringify(x.long)) && a.sign !== c.sign && /sign-/.test(a.sign), at);
  }));
  Object.entries(WORLDS).forEach(([world, lesson]) => parts.push(async () => {
    const p = await open(390, 800), r = await p.evaluate(async (lesson) => {
      const BOXES = ['#ch-question', '#ch-built', '.ch-tiles', '.ch-items', '#ch-check'];
      begin(lesson); await is('wait'); await rest(500);
      const before = BOXES.map(seen);
      answer(); await rest(150);
      const answerStays = seen('#ch-built') && !seen('.ch-tiles') || +getComputedStyle(chEl.built).opacity > 0.05;
      let during = null, pressed = 0, over = 0;
      // A button that has been pressed fades away, and is not pressed again. One that has to be held, or hammered, stays: it gets a click, which stands for all of it.
      const hit = new WeakMap();
      let goes = false;
      const t0 = performance.now();
      while (performance.now() - t0 < 20000 && !(chScene.state() === 'approach' || chScene.state() === 'wait')) {
        const now = performance.now(), e = document.querySelector('.ar-tap.is-now');
        goes ||= document.querySelector('.ar-knight')?.dataset.pose === 'jump';
        if (now - t0 > 900 && (!during || during.some(Boolean))) during = BOXES.map(seen);
        if (e && now - t0 > 1000 && (!hit.has(e) || now - hit.get(e) > 1200)) {
          if (hit.has(e)) e.click();
          else ['pointerdown', 'pointerup'].forEach((type) => e.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1 })));
          hit.set(e, now);
          pressed = now;
        }
        if (chScene.state() === 'win' && !over) over = performance.now();
        await rest(15);
      }
      const pause = performance.now() - pressed;
      await rest(500);
      return { before, answerStays, during, pause, goes, back: BOXES.map(seen), out: chEl.play.className };
    }, lesson);
    ok(`${world}: the boxes are there to answer, gone during the action, and back when one walks on`, r.before.every(Boolean) && r.answerStays && r.during.every((x) => !x) && r.back.every(Boolean), r);
    // (after the leap over a gap one is running already, and runs on)
    ok(`${world}: there is time to breathe between the last press and the next words`, r.pause > (r.goes ? 500 : 800), r);
    await p.context().close();
  }));
  // a thumb that slides a little cuts once; one that pulls right through cuts them all
  [['medieval', 'mix:1a', null], ['pirate', 'cut:2a', 'clumsy'], ['pirate', 'cut:2a', 'middle']].forEach(([world, lesson, id]) => parts.push(async () => {
    const p = await open(360, 740, { hasTouch: true });
    const r = await p.evaluate(async ([lesson, id]) => {
      if (id) for (const k in CH_MEETINGS) if (k !== id) delete CH_MEETINGS[k];
      const marks = () => [...document.querySelectorAll('.ar-tap.is-cut:not(.is-hit)')];
      let n = 0;
      for (let i = 0; i < 12 && !n; i++) { // until somebody comes who is cut
        begin(lesson); await is('wait'); answer(); await till(() => document.querySelector('.ar-tap'), 6000); await rest(700); n = marks().length; if (!n) chExit();
      }
      const at = marks().map((e) => { const q = e.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
      let near = 1e9; at.forEach((a, i) => at.slice(i + 1).forEach((c) => (near = Math.min(near, Math.hypot(a[0] - c[0], a[1] - c[1])))));
      return { n, at, near };
    }, [lesson, id]);
    let left = r.n;
    const now = () => p.evaluate(() => document.querySelectorAll('.ar-tap.is-cut:not(.is-hit)').length);
    if (r.n > 1) {
      const [x, y] = r.at[0], [u, v] = r.at[1], d = Math.hypot(u - x, v - y);
      await p.mouse.move(x, y); await p.mouse.down();
      await p.mouse.move(x + ((u - x) / d) * 24, y + ((v - y) / d) * 24, { steps: 6 }); // towards the next one
      await p.mouse.up(); await p.waitForTimeout(120);
      left = await now();
    }
    ok(`${world}${id ? ` (${id})` : ''}: marks do not touch, and one tap is one cut`, r.n > 1 && r.near >= 60 && left === r.n - 1, { ...r, left });
    await p.context().close();
  }));
  for (let i = 0; i < parts.length; i += 5) await Promise.all(parts.slice(i, i + 5).map((f) => f()));
  console.log('errors', errors.slice(0, 5), 'FAILS', fails);
  await b.close();
  process.exit(fails || errors.length ? 1 : 0);
})();
