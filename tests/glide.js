// The main menu's order, and the little glide after dragging the map.
// Run: NODE_PATH=$(npm root -g) node tests/glide.js
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
(async () => {
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x).slice(0, 700)); };
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [w, h, touch] of [[360, 740, true], [320, 568, true], [740, 360, true], [1280, 800, false]]) {
    const at = `${w}x${h}:`;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, reducedMotion: 'no-preference' });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.stack));
    await p.goto(URL);
    const menu = await p.evaluate(() => [...document.querySelectorAll('#step-home .mode-card, #step-home #dev-switch')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.mode || e.id, Math.round(r.top), Math.round(r.left), (e.querySelector('.mode-icon') || {}).textContent, e.getAttribute('style')]; }));
    ok(`${at} Adventure, Flashcards, Learn, Developer Mode`, menu.map((m) => m[0]).join() === 'challenge,flashcards,learn,dev-switch' && menu.every((m, i) => !i || m[1] > menu[i - 1][1] || m[2] > menu[i - 1][2]) && menu[0][3] === '🏆' && menu[1][3] === '🃏' && /purple/.test(menu[0][4]) && /blue/.test(menu[1][4]), menu.map((m) => m.slice(0, 3)));
    await p.click('[data-mode="flashcards"]');
    ok(`${at} Flashcards opens Flashcards`, await p.evaluate(() => el.stepChMap.hidden && el.stepHome.hidden));
    await p.evaluate(() => showSetupStep(el.stepHome));
    await p.click('[data-mode="challenge"]');
    ok(`${at} Adventure opens the map`, await p.evaluate(() => !el.stepChMap.hidden));
    await p.evaluate(() => { chSetDev(true); chOpenMap(); });
    await p.waitForTimeout(900);
    // a drag made of real pointer events with times of our own; the page's clock decides the glide
    const start = () => p.evaluate(() => { const s = chAtlas().at['pret-reg']; chCentreOn(s, 0.6, { instant: true }); });
    const drag = (o) => p.evaluate(async (o) => {
      const vp = document.getElementById('ch-map-vp'), r = vp.getBoundingClientRect(), id = 7, cx = r.width / 2, cy = r.height / 2;
      vp.setPointerCapture = () => {};
      let t = performance.now();
      const ev = (type, x, y, when, pid = id) => { const e = new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: pid, pointerType: 'touch' }); Object.defineProperty(e, 'timeStamp', { value: when }); vp.dispatchEvent(e); };
      const from = [chMapView.x, chMapView.y];
      ev('pointerdown', cx, cy, t);
      let x = cx, y = cy;
      for (const [dx, dy, dt] of o.path) { x += dx; y += dy; t += dt; ev('pointermove', x, y, t); }
      if (o.pinch) { ev('pointerdown', cx + 60, cy, t, 8); for (let i = 0; i < 5; i++) { t += 10; ev('pointermove', cx + 60 + i * 12, cy, t, 8); } ev('pointerup', cx + 110, cy, t, 8); }
      ev(o.end || 'pointerup', x, y, t + (o.hold || 5));
      const drop = [chMapView.x, chMapView.y], frames = [];
      const t0 = performance.now();
      if (o.stopAfter) { await new Promise((f) => setTimeout(f, o.stopAfter)); if (o.stop === 'wheel') vp.dispatchEvent(new WheelEvent('wheel', { deltaY: 1, clientX: cx, clientY: cy, bubbles: true, cancelable: true })); else ev('pointerdown', cx, cy, performance.now(), 9); const s = [chMapView.x, chMapView.y]; await new Promise((f) => setTimeout(f, 400)); const e = [chMapView.x, chMapView.y]; ev('pointercancel', cx, cy, performance.now(), 9); return { after: Math.hypot(e[0] - s[0], e[1] - s[1]), glided: Math.hypot(s[0] - drop[0], s[1] - drop[1]) }; }
      while (performance.now() - t0 < 1500) { await new Promise((f) => requestAnimationFrame(f)); frames.push([performance.now() - t0, chMapView.x - drop[0], chMapView.y - drop[1]]); }
      const last = frames[frames.length - 1], total = Math.hypot(last[1], last[2]), rest = frames.find((q) => Math.hypot(last[1] - q[1], last[2] - q[2]) < 0.5);
      const steps = frames.slice(1).map((q, i) => Math.hypot(q[1] - frames[i][1], q[2] - frames[i][2]) / Math.max(1, q[0] - frames[i][0]));
      return { x: Math.round(last[1]), y: Math.round(last[2]), total: Math.round(total), open: !chMapEls.sheet.hidden, ms: Math.round(rest[0]), k: chMapView.k, dragged: [drop[0] - from[0], drop[1] - from[1]], speeds: steps.filter((s) => s > 0.01).length };
    }, o);
    const path_ = (dx, dy, dt, n = 8) => Array.from({ length: n }, () => [dx, dy, dt]);
    await start(); const quick = await drag({ path: path_(0, 16, 12) });
    await start(); const mild = await drag({ path: path_(0, 5, 12) });
    await start(); const slow = await drag({ path: path_(0, 1.5, 14, 14) });
    await start(); const wild = await drag({ path: path_(0, 40, 8, 5) });
    ok(`${at} a swipe glides on, the same way, and a faster one further`, quick.y > 40 && Math.abs(quick.x) < 1 && mild.y > 5 && mild.y < quick.y * 0.5, [quick, mild]);
    ok(`${at} a slow drag stays where it is`, slow.total < 1, slow);
    ok(`${at} short and controlled, even after the wildest swipe`, wild.total < 180 && wild.ms < 900 && quick.ms < 900 && quick.speeds > 5, wild);
    await start(); const side = await drag({ path: path_(-9, -9, 12) });
    ok(`${at} in any direction, without zooming`, side.y < -20 && Math.abs(side.k - 0.6) < 1e-6 && (side.x < -5 || w > 1000), side);
    await start(); const held = await drag({ path: path_(0, 16, 12), hold: 120 });
    await start(); const tap = await drag({ path: [] });
    await start(); await p.evaluate(() => chClosePanel(true)); await start(); const wobble = await drag({ path: [[2, 1, 5]] });
    await start(); await p.evaluate(() => chClosePanel(true)); await start(); const pinched = await drag({ path: path_(0, 10, 12, 3), pinch: true });
    await start(); const cancelled = await drag({ path: path_(0, 16, 12), end: 'pointercancel' });
    ok(`${at} none after holding still, a tap, a pinch or an interruption`, [held, tap, wobble, pinched, cancelled].every((x) => x.total < 1 || x.open /* the tap met a place, whose panel moves the map */), [held.total, tap.total, wobble.total, pinched.total, cancelled.total]);
    await p.evaluate(() => chClosePanel(true));
    await start(); const total = await drag({ path: [...path_(0, 20, 12, 8), ...path_(0, 1, 14, 9)] });
    ok(`${at} the last moments count, not the distance`, total.total < 1, total);
    await start(); const touchStop = await drag({ path: path_(0, 20, 12), stopAfter: 60 });
    await start(); const wheelStop = await drag({ path: path_(0, 20, 12), stopAfter: 60, stop: 'wheel' });
    ok(`${at} a touch or the wheel stops it at once`, touchStop.glided > 5 && touchStop.after < 0.5 && wheelStop.after < 0.5, [touchStop, wheelStop]);
    // the edges
    const edge = await p.evaluate(() => { chMapView.y = -1e7; chApplyView(); const lo = chMapView.y; chMapView.y = 1e7; chApplyView(); const hi = chMapView.y; chMapView.x = 1e7; chApplyView(); const right = chMapView.x; return { lo, hi, right }; });
    await p.evaluate(() => { chMapView.y -= 30; chMapView.x -= 100; chApplyView(); });
    await drag({ path: path_(0, 1, 5, 9).concat(path_(0, 18, 12, 2)) });
    const end = await p.evaluate(() => ({ y: chMapView.y, x: chMapView.x }));
    ok(`${at} it stops at the edge of the land`, end.y <= edge.hi + 0.01 && end.y > edge.hi - 60, [edge, end]);
    // only one loop, nothing rebuilt
    await start();
    const cost = await p.evaluate(async () => {
      let loops = 0, renders = 0;
      const raf = window.requestAnimationFrame, before = document.querySelectorAll('#ch-map-svg *').length;
      await new Promise((f) => setTimeout(f, 300));
      const seen = {};
      window.requestAnimationFrame = (fn) => raf((t) => { if (/CH_GLIDE/.test(fn)) { seen[t] = (seen[t] || 0) + 1; loops++; } fn(t); });
      const draw = window.renderChMap; void draw;
      chGlide(0, 1.4); chGlide(0, 1.4); chGlide(0.5, 1);
      await new Promise((f) => setTimeout(f, 900));
      window.requestAnimationFrame = raf;
      return { loops, most: Math.max(...Object.values(seen)), renders, before };
    });
    ok(`${at} never two glides at a time`, cost.most === 1 && cost.loops > 5, cost);
    // the same distance on a slow screen and on a fast one
    const rates = await p.evaluate(() => { const real = window.requestAnimationFrame, now = performance.now.bind(performance), out = []; for (const hz of [30, 60, 120, 20]) { const s = chAtlas().at['pret-reg']; chCentreOn(s, 0.6, { instant: true }); const y0 = chMapView.y; let t = now(), q = null; window.requestAnimationFrame = (fn) => ((q = fn), 1); performance.now = () => t; chGlide(0, 1.2); let n = 0, ms = 0; while (q && n++ < 900) { const fn = q; q = null; t += 1000 / hz; ms += 1000 / hz; fn(t); } out.push([hz, Math.round((chMapView.y - y0) * 10) / 10, Math.round(ms)]); } window.requestAnimationFrame = real; delete performance.now; return out; });
    ok(`${at} the same at 20, 30, 60 and 120 pictures a second`, Math.max(...rates.map((x) => x[1])) - Math.min(...rates.map((x) => x[1])) < 1.5 && rates[0][1] > 80, rates);
    // places can still be picked
    await start();
    await p.waitForTimeout(700);
    const box = await p.evaluate(() => { const r = document.querySelector('[data-node="pret-reg"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 3]; });
    if (touch) await p.touchscreen.tap(...box); else await p.mouse.click(...box);
    await p.waitForTimeout(700);
    ok(`${at} a tap still opens a place`, await p.evaluate(() => !chMapEls.sheet.hidden && /Pret/.test(chMapEls.sheet.textContent)));
    await ctx.close();
  }
  { const c = await b.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' }), p = await c.newPage(); await p.goto(URL); ok('with reduced motion the map does not glide', await p.evaluate(async () => { chSetDev(true); chOpenMap(); const y = chMapView.y; chGlide(0, 1.4); await new Promise((f) => setTimeout(f, 300)); return chMapView.y === y; })); await c.close(); }
  await b.close();
  console.log('errors', JSON.stringify(errs.slice(0, 3)), 'FAILS', fails);
  process.exit(fails || errs.length ? 1 : 0);
})();
