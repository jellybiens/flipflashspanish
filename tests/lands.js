// The lands of the map: every area has its own country, nothing stands in the way, and the sea is a sea.  node tests/lands.js [folder for pictures]
const { chromium } = require('playwright');
const URL = 'file://' + require('path').resolve(__dirname, '../index.html');
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 1500 } });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  const r = JSON.parse(await p.evaluate(() => {
    chSetDev(true);
    const A = chAtlas(), out = { worlds: [], bad: {}, props: 0 };
    const flag = (k, x) => (out.bad[k] = out.bad[k] || []).push(x);
    for (const w of chWorlds()) {
      const R = A.regions.find((x) => x.id === w.id), L = CH_LANDS[w.id], props = chProps(R); out.props += props.length;
      if (!L || L.areas.length !== 3 || w.theme.areas.length !== 3) { flag('three areas', w.id); continue; }
      const main = (a) => Object.entries(a.bag).sort((x, y) => y[1] - x[1])[0][0];
      if (new Set(L.areas.map((a) => a.ground)).size !== 3 || new Set(L.areas.map(main)).size !== 3) flag('areas look alike', w.id);
      // what really stands in each area
      const by = [0, 1, 2].map((k) => props.filter((q) => R.areaAt(q.y) === k));
      const count = by.map((l) => l.reduce((o, q) => ((o[q.sym] = (o[q.sym] || 0) + 1), o), {}));
      count.forEach((c, k) => { const a = L.areas[k]; if (!c[main(a)] || c[main(a)] < (L.sea ? 4 : 8)) flag('few of its own things', [w.id, k + 1, main(a), c[main(a)]]); if (by[k].length < 50) flag('empty', [w.id, k + 1, by[k].length]); });
      const wanted = L.areas.flatMap((a) => (a.set || []).concat(a.wetset || [])).length, big = L.areas.flatMap((a) => (a.set || []).concat(a.wetset || []));
      const found = big.filter(([sym, key, dx, dy, k = 1]) => props.some((q) => q.sym === sym && q.k === k)).length;
      if (found < wanted * 0.85) flag('landmarks without room', [w.id, found, wanted]);
      const boss = A.at[`wb3:${w.id}`], at = L.areas[2].at, house = props.find((q) => q.sym === at[0]);
      if (!house || Math.hypot(house.x - boss.x, house.y - boss.y) > 220 || house.y > boss.y) flag('nothing behind the boss', w.id);
      // clear of roads, places and names
      for (const q of props) {
        if (!CH_SYMBOLS[q.sym]) flag('no such symbol', q.sym);
        if (q.sym === at[0] && q === house) continue;
        if (R.road.some((v) => Math.hypot(v.x - q.x, v.y - q.y) < 32)) flag('on the road', [w.id, q.sym]);
        if (R.stops.concat(R.sides).some((s) => s.id && Math.abs(s.x - q.x) < 60 && q.y > s.y - 40 && q.y < s.y + 80)) flag('on a place', [w.id, q.sym]);
      }
      if (L.sea) {
        R.stops.concat(R.sides).forEach((s) => s.id && chOffshore(R, s.x, s.y) > -30 && flag('a place in the water', s.id));
        const swim = new Set(L.areas.flatMap((a) => [...Object.keys(a.wet), ...a.far, ...(a.wetset || []).map((x) => x[0])]));
        props.filter((q) => q.y < R.y1 - 190 && q.y > R.y0 + 190 && q !== house).forEach((q) => { const off = chOffshore(R, q.x, q.y); if (swim.has(q.sym) ? off < 0 && !['crate'].includes(q.sym) : off > 0) flag('land and water mixed up', [q.sym, Math.round(off)]); });
        const land = R.isles.length; out.isles = land;
      }
      out.worlds.push(`${w.id} ${by.map((l, k) => `${l.length} ${main(L.areas[k])}`).join(', ')}`);
    }
    // fire only on Volcano Ridge
    const w3 = A.regions.find((x) => x.id === 'w3');
    chProps(w3).filter((q) => ['volcano', 'lavapool', 'vent', 'basalt'].includes(q.sym) && (q.y > w3.bands[1].y1 + 110 || q.y < w3.bands[1].y0 - 110)).forEach((q) => flag('volcanoes outside the ridge', q.sym));
    if (w3.rivers.filter((v) => v.kind === 'lava').some((v) => w3.areaAt(v.p.y) !== 1)) flag('lava outside the ridge', 1);
    // one road north: every region above the last, one boss at the end of each
    A.regions.forEach((R, i) => { if (i && !(R.y1 <= A.regions[i - 1].y0 + 1)) flag('not above the one before', R.id); });
    return JSON.stringify(out);
  }));
  ok('every area of every world has its own country, landmarks and room', !Object.keys(r.bad).length, Object.keys(r.bad).length ? Object.fromEntries(Object.entries(r.bad).map(([k, v]) => [k, [v.length, ...v.slice(0, 8)]])) : `\n     ${r.worlds.join('\n     ')}`);
  ok('the archipelago is made of islands', r.isles >= 20, r.isles);
  // the picture shows the areas: average colour of the ground differs from area to area
  const seen = await p.evaluate(async () => {
    chOpenMap(); const out = {};
    for (const w of chWorlds()) { const R = chRegion(w.id), cols = []; for (let k = 0; k < 3; k++) { const b = R.bands[k]; chCentreOn({ x: R.ox + 500, y: (b.y0 + Math.min(b.y1, 200)) / 2 }, 1.6, { instant: true }); const t0 = performance.now(); do await new Promise(requestAnimationFrame); while (chArt.stats().open && performance.now() - t0 < 5000);
      const c = document.createElement('canvas'); c.width = 90; c.height = 60; const g = c.getContext('2d', { willReadFrequently: true }); const m = document.elementFromPoint ? chMapEls.vp.getBoundingClientRect() : 0; [...chMapEls.art.children].filter((e) => !e.hidden).sort((a, z) => a.style.zIndex - z.style.zIndex).forEach((e) => { const q = e.getBoundingClientRect(); g.drawImage(e, (q.left - m.width / 2) * 0.1 + 45, (q.top - m.height / 2) * 0.1 + 30, q.width * 0.1, q.height * 0.1); });
      const d = g.getImageData(0, 0, 90, 60).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) s[j] += d[i + j]; cols.push(s.map((v) => Math.round(v / (d.length / 4)))); }
      out[w.id] = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => Math.round(Math.hypot(...cols[i].map((v, n) => v - cols[j][n])))); }
    return out;
  });
  ok('and one can see it: the colours of neighbouring areas differ', Object.values(seen).every((v) => v[0] > 14 && v[1] > 14), seen);
  if (shots) for (const id of ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8']) { await p.evaluate((id) => { const R = chRegion(id); chCentreOn({ x: R.ox + 500, y: (R.y0 + Math.min(R.y1, 300)) / 2 }, Math.min(0.42, 1500 / (Math.min(R.y1, 300) - R.y0)), { instant: true }); }, id); await p.waitForTimeout(1500); await p.screenshot({ path: `${shots}/${id}.png` }); }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
