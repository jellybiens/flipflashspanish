// The world map: overview, zoom limits, double tap, dragging, and choosing places.  npm test map -- [screenshot folder]
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch({  });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  for (const [w, h, touch, progress] of [[360, 650, true, 0], [360, 650, true, 3], [390, 800, true, 9], [320, 568, true, 9], [740, 360, true, 9], [1280, 800, false, 9], [1280, 800, false, 2]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: touch });
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL);
    await p.evaluate((n) => { if (n === 9) chSetDev(true); else chWorlds().slice(0, n).forEach((x) => { chData.bosses['wb3:' + x.id] = { defeated: true, count: 1 }; }); chOpenMap(); }, progress);
    await p.waitForFunction(() => !document.querySelector('.ch-map-vp.is-loading')); // its message comes after that
    await p.waitForTimeout(900);
    const T = (n) => `${w}x${h}${touch ? ' touch' : ' mouse'} (${progress === 9 ? 'all open' : progress + ' beaten'}): ${n}`;
    const st = () => p.evaluate(() => { const r = chRect(), v = chMapView; return { k: v.k, min: chMinK(), home: chHomeK(), y: (r.height / 2 - v.y) / v.k, x: (r.width / 2 - v.x) / v.k, left: -v.x / v.k, right: (r.width - v.x) / v.k, top: -v.y / v.k, bottom: (r.height - v.y) / v.k, sheet: !chMapEls.sheet.hidden, open: !chEl.screen.hidden, b: chWorld.bounds }; });
    const click = async (x, y) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
    // until the view stands still: a slow machine needs longer to fly somewhere
    const settle = async () => { await p.waitForTimeout(1300); for (let i = 0, still = 0, was = ''; i < 30; i++) { const now = await p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(() => f([chMapView.k, chMapView.x, chMapView.y].join()))))); still = now === was ? still + 1 : 0; if (still > 1) return; was = now; await p.waitForTimeout(100); } }; // still for three looks, with real frames between them: a slow machine may stop for a moment in flight
    // an empty spot on the land
    const empty = () => p.evaluate(() => { for (let y = innerHeight * 0.35; y < innerHeight * 0.85; y += 17) for (let x = 40; x < innerWidth - 90; x += 23) { const near = [[0, 0], [-30, 0], [30, 0], [0, -30], [0, 30]].every(([a, c]) => { const t = document.elementFromPoint(x + a, y + c); return t && chMapEls.vp.contains(t) && !t.closest('.ch-map-ui') && !t.closest(CH_HITS); }); if (near) return [x, y]; } return null; });
    const drag = async (dx, dy) => { const x = w * 0.45, y = h / 2 - dy / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x + (dx * i) / 8, y + (dy * i) / 8); await p.mouse.up(); };

    // a press at a place on the screen: tap, or tap and hold and slide. Real touches on a phone, a mouse otherwise.
    const cdp = await p.context().newCDPSession(p);
    const press = (type, x, y) => (touch ? cdp.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type], touchPoints: type === 'up' ? [] : [{ x, y }] }) : type === 'move' ? p.mouse.move(x, y) : p.mouse[type]());
    const doubleTap = async (x, y) => { await click(x, y); await p.waitForTimeout(60); await click(x, y); };
    const holdSlide = async (x, y, dy, steps = 12) => { await click(x, y); await p.waitForTimeout(60); if (!touch) await p.mouse.move(x, y); await press('down', x, y); const ks = [], where = await p.evaluate(([a, b]) => [(a - chMapView.x) / chMapView.k, (b - chMapView.y) / chMapView.k], [x, y]); for (let i = 1; i <= steps; i++) { await press('move', x + (i % 3) * 4, y + (dy * i) / steps); await p.waitForTimeout(20); ks.push((await st()).k); } const after = await p.evaluate(([a, b]) => [(a - chMapView.x) / chMapView.k, (b - chMapView.y) / chMapView.k], [x, y]); return { ks, where, after, up: () => press('up', x, y + dy) }; };

    // an ordinary double tap: a third of the range closer, round the place
    const home = await st(), third = Math.cbrt(2.2 / home.min), at0 = await empty();
    const under = ([x, y]) => p.evaluate(([a, b]) => [(a - chMapView.x) / chMapView.k, (b - chMapView.y) / chMapView.k], [x, y]);
    const spot = await under(at0); await click(...at0); await p.waitForTimeout(60); await click(...at0); await p.waitForTimeout(70); const midway = await st(); await settle(); const closer = await st(), spot2 = await under(at0);
    ok(T('a double tap zooms in by a third of the range, smoothly'), Math.abs(closer.k - Math.min(2.2, home.k * third)) < 0.001 && midway.k > home.k && midway.k < closer.k && !closer.sheet, [home.k, midway.k, closer.k]);
    ok(T('round the place that was tapped'), Math.hypot(spot[0] - spot2[0], spot[1] - spot2[1]) * closer.k < 60, [spot, spot2]);
    await p.evaluate(() => chCentreOn({ x: 500, y: -1500 }, chMinK(), { instant: true })); let count = 0; for (; count < 6 && (await st()).k < 2.199; count++) { await doubleTap(w * 0.4, h * 0.5); await p.waitForTimeout(520); }
    ok(T('three double taps go from the overview to the closest view'), count === 3, count);

    // held: up for out, down for in, no jumps, round the same place, and the map does not pan
    await p.evaluate(() => chRecentre({ instant: true })); await p.waitForTimeout(400);
    const at = await empty();
    let hs = await holdSlide(...at, -h * 0.18); const rising = hs.ks.every((k, i) => !i || k <= hs.ks[i - 1] + 1e-9), steps = hs.ks.map((k, i) => (i ? hs.ks[i - 1] / k : 1));
    ok(T('double tap and hold, sliding up: zooms out smoothly'), rising && hs.ks[11] < home.k * 0.7 && Math.max(...steps) < 1.25, hs.ks);
    await hs.up(); await p.waitForTimeout(500); let z = await st();
    ok(T('letting go ends it, and opens nothing'), Math.abs(z.k - hs.ks[11]) < 0.02 * z.k && !z.sheet && !z.open, [hs.ks[11], z]);
    hs = await holdSlide(...at, h * 0.2); ok(T('sliding down zooms in, round the place, sideways movement ignored'), hs.ks[11] > hs.ks[0] * 1.5 && Math.hypot(hs.where[0] - hs.after[0], hs.where[1] - hs.after[1]) * hs.ks[11] < 70, hs); await hs.up(); await p.waitForTimeout(350);
    await click(...at); await p.waitForTimeout(60); if (!touch) await p.mouse.move(...at); const still0 = await st(); await press('down', ...at); await p.waitForTimeout(500); await press('up', ...at); await p.waitForTimeout(450); z = await st(); ok(T('held without sliding: nothing happens'), Math.abs(z.k - still0.k) < 1e-6 && !z.sheet, [still0.k, z.k]);
    await p.evaluate(() => chRecentre({ instant: true })); await p.waitForTimeout(350);
    const before = await p.evaluate(([x, y]) => (y - chMapView.y) / chMapView.k, at);
    hs = await holdSlide(...at, -h * 0.9 > -at[1] + 5 ? -h * 0.9 : -at[1] + 5, 20); await hs.up(); await p.waitForTimeout(400); if ((await st()).k > home.min * 1.001) { hs = await holdSlide(at[0], h - 60, -h * 0.75, 20); await hs.up(); await p.waitForTimeout(400); }
    const over = await st();
    ok(T('sliding on stops at the overview'), Math.abs(over.k - over.min) < 1e-6 && hs.ks.every((k) => k >= over.min - 1e-9) && !over.sheet, [over, hs.ks]);
    ok(T('it shows the whole land, or on a phone as much as can be seen well'), w >= 645 ? over.left <= -1560 && over.right >= 2560 && over.right - over.left < 5000 : over.min === 0.15 && over.right - over.left > 2000, over);
    ok(T('still at the same part of the land'), over.top <= before && over.bottom >= before, [before, over]);
    const ready = await p.evaluate(async () => { const t0 = performance.now(); while (chArt.stats().open && performance.now() - t0 < 6000) await new Promise(requestAnimationFrame); return Math.round(performance.now() - t0); });
    const seen = await p.evaluate(() => { const vis = (sel) => [...chMapEls.world.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.width > 0 && r.bottom > 0 && r.top < innerHeight; }); const dots = vis('.ch-node').map((n) => n.querySelector('.ch-node-dot').getBoundingClientRect().width); const names = [...document.querySelectorAll('.ch-region-name')].filter((e) => { const r = e.getBoundingClientRect(); return getComputedStyle(e).visibility === 'visible' && r.bottom > 0 && r.top < innerHeight; }).length; return { nodes: dots.length, dot: Math.min(...dots), names, ...chArt.stats() }; });
    ok(T(`places and the whole picture are there, without names of worlds (${ready} ms after the zoom)`), seen.nodes >= 5 && seen.dot >= 9 && seen.names === 0 && seen.open === 0 && seen.worker, seen);
    ok(T(`the picture uses ${seen.mb} MB in ${seen.tiles} tiles`), seen.mb <= 110, seen);
    ok(T('the current place is marked'), await p.evaluate(() => { const c = chWorld.current, y = c.y * chMapView.k + chMapView.y; if (y < 40 || y > innerHeight - 10) return true; const r = document.querySelector('.ch-here-top path').getBoundingClientRect(); return r.width > 40 && Math.abs(r.bottom - y) < 30; }), seen);
    if (shots) await p.screenshot({ path: `${shots}/map_${w}_${progress}.png` });

    // the painted road runs under the places, at every size, bright where it is open and dark where it is not; and no gaps between tiles
    for (const k of [0, 0.4, 1, 2.2]) {
      const r = await p.evaluate(async (k) => {
        const S = chWorld.state, R = chAtlas().regions[0]; chCentreOn(R.stops[2], k || chMinK(), { instant: true });
        const t0 = performance.now(); do await new Promise(requestAnimationFrame); while (chArt.stats().open && performance.now() - t0 < 5000);
        const c = document.createElement('canvas'), v = chMapView, q = 2; c.width = innerWidth * q; c.height = innerHeight * q; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#f0f'; g.fillRect(0, 0, c.width, c.height);
        [...chMapEls.art.children].filter((e) => !e.hidden).sort((a, b) => a.style.zIndex - b.style.zIndex).forEach((e) => { const b = e.getBoundingClientRect(); g.drawImage(e, b.left * q, b.top * q, b.width * q, b.height * q); });
        const at = (p) => [...g.getImageData(Math.round((p.x * v.k + v.x) * q), Math.round((p.y * v.k + v.y) * q), 1, 1).data].slice(0, 3), hex = R.theme.path, want = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), walked = [240, 169, 46], close = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i]))) < 40;
        let on = 0, all = 0; R.edges.filter((e) => e.kind === 'lane').slice(0, 6).map((e) => [chRoute(R, e), chRoadOpen(e)]).forEach(([s, open]) => (chArtOf(R) ? [0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.98] : [0.25, 0.5, 0.75]).forEach((t) => { const p = chAt(s, t), x = p.x * v.k + v.x, y = p.y * v.k + v.y; if (x < 2 || y < 2 || x > innerWidth - 2 || y > innerHeight - 2) return; all++; const c = at(p); const bright = c[0] > 160 && c[1] > 115 && c[0] - c[2] > 40 && c[0] > c[1], dark = c[0] > 85 && c[0] < 165 && c[0] > c[1] && c[0] - c[2] > 30, place = R.stops.concat(R.sides).some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 75); /* the round spot under an open place is bright */ const sand = open ? bright : dark || (place && bright); if (chArtOf(R) ? sand : close(c, want) || close(c, walked)) on++; }));
        const d = g.getImageData(0, 0, c.width, c.height).data; let holes = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 235 && d[i + 1] < 30 && d[i + 2] > 235) holes++;
        const node = chMapEls.world.querySelector(`[data-node="${R.stops[2].id}"] .ch-node-dot`).getBoundingClientRect(), off = Math.hypot(node.left + node.width / 2 - (R.stops[2].x * v.k + v.x), node.top + node.height / 2 - (R.stops[2].y * v.k + v.y));
        return { on, all, holes, off: Math.round(off * 10) / 10, size: chArt.stats().size };
      }, k);
      ok(T(`zoom ${k || 'overview'}: road under the places, no gaps`), r.all >= 1 && r.on >= r.all * 0.6 && r.holes === 0 && r.off < 1, r);
    }
    await p.evaluate(() => chCentreOn({ x: 500, y: chWorld.current.y }, chMinK(), { instant: true })); await p.waitForTimeout(150);

    // no way past the limit
    for (let i = 0; i < 6; i++) await p.locator('#ch-zoom-out').click();
    await p.mouse.move(w / 2, h / 2); for (let i = 0; i < 12; i++) await p.mouse.wheel(0, 400);
    await p.evaluate(() => { const vp = chMapEls.vp, ev = (t, id, x, y) => vp.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true, isPrimary: id === 71 })); vp.setPointerCapture = () => {}; ev('pointerdown', 71, 100, 200); ev('pointerdown', 72, 260, 200); for (let i = 0; i < 20; i++) { ev('pointermove', 71, 100 + i * 4, 200); ev('pointermove', 72, 260 - i * 4, 200); } ev('pointerup', 71, 176, 200); ev('pointerup', 72, 184, 200); });
    await p.evaluate(() => chCentreOn({ x: 500, y: 0 }, 0.001, { instant: true }));
    await p.waitForTimeout(350);
    let s = await st();
    ok(T('buttons, wheel, pinch and code all stop at the overview'), Math.abs(s.k - s.min) < 1e-6, s);
    ok(T('the minus button shows the limit'), await p.evaluate(() => document.getElementById('ch-zoom-out').classList.contains('is-limit')));

    // up and down the journey
    s = await st(); await drag(0, h * 0.5); const up = await st(); await drag(0, h * 0.3); const end = (await st()).y; // as far as the known land goes
    const long = s.b.y1 - s.b.y0 > h / s.k;
    ok(T('dragging down shows the land further up'), long ? up.y < s.y - Math.min((h * 0.35) / s.k, (s.y - end) * 0.6) && !up.sheet && !up.open : Math.abs(up.y - end) < 1, [s.y, up.y, end]);
    await drag(w * 0.4, 0); const side = await st(); side.more = Math.max(0, ...(await p.evaluate(() => Object.values(CH_LANDS).map((l) => (l.wide || 1560) - 1560))));
    ok(T('sideways, the view stays on the land and its clouds'), w >= 645 ? Math.abs(side.x - 500) < 700 && side.left < -1000 && side.right > 2000 : side.left > -1651 - side.more && side.right < 2651 + side.more && side.x >= -351 - side.more, side); // more: a wide land, such as the Pirate Archipelago
    for (let i = 0; i < 14; i++) await drag(0, h * 0.6);
    const top = await st(); for (let i = 0; i < 14; i++) await drag(0, -h * 0.6);
    const foot = await st();
    ok(T('it cannot be dragged out of view'), top.top >= top.b.y0 - 1200 - (long ? 0 : h / s.k) && foot.bottom <= 1751 + (long ? 0 : h / s.k) && top.y <= foot.y, [top, foot]);
    await p.waitForTimeout(350); s = await st(); ok(T('dragging opened nothing'), !s.sheet && !s.open && Math.abs(s.k - s.min) < 1e-6, s);

    // back down
    await p.evaluate(() => chCentreOn(chWorld.current, chMinK(), { instant: true })); await p.waitForTimeout(100);
    if (over.k < 0.2) {
      const n = await p.evaluate(() => { const c = chWorld.current; return [c.x * chMapView.k + chMapView.x, c.y * chMapView.k + chMapView.y]; });
      await click(...n); await settle(); s = await st();
      ok(T('a tap on the overview flies down there'), Math.abs(s.k - s.home) < 0.01 && !s.sheet && Math.abs(s.y - (await p.evaluate(() => chWorld.current.y))) < 700, s);
    } else { await p.evaluate(() => chRecentre({ instant: true })); await p.waitForTimeout(100); }
    ok(T('the map window itself never scrolls'), await p.evaluate(() => { const vp = chMapEls.vp; chMapEls.world.querySelector('[data-node="verbs:1"]').scrollIntoView(); vp.scrollTop = 50; vp.scrollLeft = 50; const y = vp.scrollTop + vp.scrollLeft + chMapEls.step.scrollTop; return y === 0; }));
    // choosing a place
    const node = await p.evaluate(() => { chRecentre({ instant: true }); const c = chWorld.current; return [c.x * chMapView.k + chMapView.x, c.y * chMapView.k + chMapView.y]; });
    await click(...node); await p.waitForTimeout(900); s = await st(); ok(T('one tap on a place opens it'), s.sheet && !s.open, s);
    await p.evaluate(() => { chClosePanel(true); chRecentre({ instant: true }); }); await p.waitForTimeout(400);
    await doubleTap(...node); await settle(); s = await st(); ok(T('two quick taps on a place zoom in and do not open it'), !s.sheet && s.k > s.home * 1.3, s);
    await p.evaluate(() => chRecentre({ instant: true })); await p.waitForTimeout(400);
    hs = await holdSlide(...node, 60); await hs.up(); await p.waitForTimeout(400); s = await st(); ok(T('holding and sliding on a place does not open it either'), !s.sheet && s.k > s.home, s);
    // a tap that turns into a drag chooses nothing
    await p.evaluate(() => { chClosePanel(true); chRecentre({ instant: true }); }); await p.waitForTimeout(400);
    await click(...node); await p.mouse.move(node[0] - 60, node[1] - 60); await p.mouse.down(); await p.mouse.move(node[0] - 50, node[1] - 10, { steps: 4 }); await p.waitForTimeout(350); await p.mouse.up(); s = await st(); ok(T('a tap followed by a drag chooses nothing'), !s.sheet, s);
    // turning the phone at the overview
    if (touch) { await p.evaluate(() => chCentreOn(chWorld.current, chMinK(), { instant: true })); await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(200); s = await st(); ok(T('turning the phone keeps the limit'), s.k >= s.min - 1e-9, s); }
    // smooth
    if (w === 360 || w === 1280) {
      await p.setViewportSize({ width: w, height: h }); const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const run = (what) => p.evaluate(async (what) => { const r = chRect(), t = []; let last = 0; for (let i = 0; i <= 48; i++) { const u = i / 48, k = what === 'zoom' ? 0.62 * Math.pow(chMinK() / 0.62, u) : chMinK(), y = what === 'zoom' ? -1500 : -1500 - u * 1500; chMapView.k = k; chMapView.x = r.width / 2 - 500 * k; chMapView.y = r.height / 2 - y * k; const now = await new Promise(requestAnimationFrame); if (last) t.push(now - last); last = now; chApplyView(); } return t.sort((a, z) => a - z)[t.length >> 1]; }, what);
      await p.evaluate(() => chCentreOn({ x: 500, y: -1500 }, 0.62, { instant: true })); await p.waitForTimeout(1500);
      const zoom = await run('zoom'), pan = await run('pan');
      ok(T(`on a phone four times slower: ${zoom.toFixed(0)} ms a frame zooming out, ${pan.toFixed(0)} ms moving`), zoom < 40 && pan < 40, [zoom, pan]);
    }
    await p.close();
  }
  // progress changes the picture; and a browser whose workers can't draw still gets one
  for (const kind of ['worker', 'none', 'blocked']) {
    const p = await b.newPage({ viewport: { width: 360, height: 650 } });
    p.on('pageerror', (e) => errs.push(kind + ': ' + e.message));
    await p.addInitScript((k) => { if (k === 'none') window.OffscreenCanvas = undefined; if (k === 'blocked') window.Worker = function () { setTimeout(() => this.onerror && this.onerror(new Event('error')), 200); this.postMessage = () => {}; }; }, kind);
    await p.goto(URL);
    const r = await p.evaluate(async () => {
      const settle = async () => { const t0 = performance.now(); do await new Promise(requestAnimationFrame); while ((chArt.stats().open || chArtState.w1 === 'loading') && performance.now() - t0 < 6000); return chArt.stats(); };
      chOpenMap(); const a = await settle(); const R0 = chAtlas().regions[0], s = chAt(chRoute(R0, R0.edges.find((e) => e.a === R0.stops[0])), 0.5); chCentreOn(s, 1, { instant: true }); await settle();
      const colour = () => { const v = chMapView, x = s.x * v.k + v.x, y = s.y * v.k + v.y, e = [...chMapEls.art.children].filter((c) => !c.hidden).sort((m, n) => n.style.zIndex - m.style.zIndex).find((c) => { const b = c.getBoundingClientRect(); return x >= b.left && x < b.right && y >= b.top && y < b.bottom; }), b = e.getBoundingClientRect(), c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(e, ((x - b.left) / b.width) * e.width, ((y - b.top) / b.height) * e.height, 1, 1, 0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).join(); };
      const before = colour(), l = chLesson('words:subject');
      chLessonLists(l).flat().forEach((i) => chDoneSet(...i.cat).push(i.id)); chOpenMap(); const b2 = await settle(); chCentreOn(s, 1, { instant: true }); await settle(); const after = colour();
      return { worker: a.worker, open: [a.open, b2.open], tiles: a.tiles, before, after };
    });
    ok(`${kind === 'worker' ? 'with a worker' : 'without one (' + kind + ')'}: the map is painted, and a finished lesson lights up its road`, r.open.join() === '0,0' && r.tiles > 3 && r.before !== r.after && r.worker === (kind === 'worker'), r);
    await p.close();
  }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
