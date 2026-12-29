// The lands of the map: every area has its own country, nothing stands in the way, and the sea is a sea.  npm test lands -- [folder for pictures]
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch({  });
  const p = await b.newPage({ viewport: { width: 900, height: 1500 } });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(URL);
  const r = JSON.parse(await p.evaluate(() => {
    chSetDev(true);
    const A = chAtlas(), out = { worlds: [], bad: {}, islands: 0 };
    const flag = (k, x) => (out.bad[k] = out.bad[k] || []).push(x);
    const name = (s) => s.id || s.type;
    for (const w of chWorlds()) {
      const R = A.regions.find((x) => x.id === w.id), L = CH_LANDS[w.id], geo = chGeo(R), props = chProps(R), P = R.stops.concat(R.sides).filter((s) => s.id);
      // the plan and the curriculum name the same places
      P.forEach((s) => L.at[s.id] || flag('not in the plan', s.id));
      Object.keys(L.at).forEach((k) => A.at[k] || flag('planned but not taught', k));
      Object.keys(L.via).forEach((k) => R.edges.some((e) => `${e.a.id || 'in'}>${e.b.id || 'out'}` === k) || flag('a bend without a road', k));
      // places: on dry ground, off the shore, with room for their names
      P.forEach((s, i) => {
        if (s.id.startsWith('bonus:') && chArtOf(R)) return; // on a building of the picture
        if (chIsWet(R, s.x, s.y)) flag('a place in the water', s.id);
        else if (geo.edge.hit(s.x, s.y, 38) && s.id !== 'cut:4b') flag('a place on the edge', s.id); // that one is the hub of the cogwheel
        P.slice(i + 1).forEach((t) => Math.hypot(s.x - t.x, s.y - t.y) < 175 && flag('too close', [s.id, t.id]));
      });
      // roads: they meet only at places, and leave other places alone
      const ways = R.edges.map((e) => ({ e, p: chAlong({ seg: chRoute(R, e) || e.seg }, 16) })); // in a painted world, as they are painted
      ways.forEach(({ e, p }, i) => {
        P.forEach((s) => {
          if (s === e.a || s === e.b) return;
          if (p.some((q) => Math.hypot(q.x - s.x, q.y - s.y) < 72)) flag('a road runs into a place', [name(e.a), name(e.b), s.id]);
          else if (p.some((q) => Math.abs(q.x - s.x) < 52 && q.y > s.y + 44 && q.y < s.y + 80)) flag('a road under a name', [name(e.a), name(e.b), s.id]);
        });
        ways.slice(i + 1).forEach(({ e: f, p: q }) => ![e.a, e.b].some((s) => s === f.a || s === f.b) && p.some((u) => q.some((v) => Math.hypot(u.x - v.x, u.y - v.y) < 45)) && flag('roads cross', [name(e.a), name(e.b), name(f.a), name(f.b)]));
      });
      // three areas, each with a sign on dry ground and a colour and scenery of its own
      if (L.areas.length !== 3 || L.split.length !== 2 || w.theme.areas.length !== 3 || L.signs.length !== 3) flag('three areas', w.id);
      R.areas.forEach((a, k) => (R.areaAt(a.x, a.y) !== k || chIsWet(R, a.x, a.y + 40)) && flag('a sign out of place', [w.id, k + 1]));
      const main = (a) => Object.entries(a.bag).sort((x, y) => y[1] - x[1])[0][0];
      if (new Set(L.areas.map((a) => a.ground)).size !== 3 || new Set(L.areas.map(main)).size !== 3) flag('areas look alike', w.id);
      const by = [0, 1, 2].map((k) => props.filter((q) => !q.sea && R.areaAt(q.x, q.y) === k));
      by.forEach((l, k) => l.length < 12 && flag('empty', [w.id, k + 1, l.length]));
      // landmarks: nearly all found room; one building behind the boss
      const found = new Set(props.filter((q) => q.set !== undefined).map((q) => q.set)).size;
      if (found < L.set.length * 0.85) flag('landmarks without room', [w.id, found, L.set.length, L.set.filter((_, i) => !props.some((q) => q.set === i)).map((x) => x[0]).join()]);
      const boss = A.at[`wb3:${w.id}`], house = props.find((q) => q.sym === L.gate[0]);
      if (!house || Math.hypot(house.x - boss.x, house.y - boss.y) > 220 || house.y > boss.y) flag('nothing behind the boss', w.id);
      for (const q of props) {
        if (!CH_SYMBOLS[q.sym]) flag('no such symbol', q.sym);
        if (q === house) continue;
        if (R.road.some((v) => Math.hypot(v.x - q.x, v.y - q.y) < 32)) flag('on the road', [w.id, q.sym]);
        if (P.some((s) => Math.abs(s.x - q.x) < 60 && q.y > s.y - 40 && q.y < s.y + 80)) flag('on a place', [w.id, q.sym]);
        if (q.set === undefined && !!q.sea !== chAtSea(R, q.x, q.y) && q.y > R.y0 + 60 && q.y < R.y1 - 60) flag('land and water mixed up', [w.id, q.sym]);
      }
      if (!R.land.L) out.islands = geo.isles.length;
      out.worlds.push(`${w.id} ${props.length} things, ${geo.isles.length} islands, ${geo.forms.length} lakes, rivers, woods and heights`);
    }
    // every world has its own shape: how far the land reaches west and east, step by step, and where the places lie
    const outline = (id) => { const R = chRegion(id), v = []; for (let n = 200; n < 2900; n += 150) { let a = 0, b = 0; while (a < 1600 && !chAtSea(R, R.cx - a, R.org - n)) a += 50; while (b < 1600 && !chAtSea(R, R.cx + b, R.org - n)) b += 50; v.push(a, b); } return v; };
    const shapes = chWorlds().map((w) => outline(w.id)), apart = [];
    shapes.forEach((s, i) => shapes.slice(i + 1).forEach((t, j) => apart.push([Math.round(s.reduce((d, x, k) => d + Math.abs(x - t[k]), 0) / s.length), chWorlds()[i].id, chWorlds()[i + j + 1].id])));
    out.alike = apart.sort((a, b) => a[0] - b[0])[0];
    // fire only on Volcano Ridge
    const w3 = A.regions.find((x) => x.id === 'w3');
    chProps(w3).filter((q) => ['volcano', 'lavapool', 'vent', 'basalt'].includes(q.sym) && w3.areaAt(q.x, q.y) !== 1).forEach((q) => flag('volcanoes outside the ridge', q.sym));
    chGeo(w3).forms.filter((f) => f.lava).forEach((f) => f.edge && f.edge.some((q) => w3.areaAt(q.x, q.y) !== 1) && flag('lava outside the ridge', f.is));
    // one road north: every region above the last, one boss at the end of each
    A.regions.forEach((R, i) => { if (i && !(R.y1 <= A.regions[i - 1].y0 + 1)) flag('not above the one before', R.id); });
    return JSON.stringify(out);
  }));
  ok('every place, road, sign and landmark has its room on the land', !Object.keys(r.bad).length, Object.keys(r.bad).length ? Object.fromEntries(Object.entries(r.bad).map(([k, v]) => [k, [v.length, ...v.slice(0, 8)]])) : `\n     ${r.worlds.join('\n     ')}`);
  ok('the archipelago is made of islands', r.islands >= 20, r.islands);
  ok('no two worlds have the same outline', r.alike[0] > 90, r.alike);
  // the picture shows the areas: average colour of the ground differs from area to area
  const seen = await p.evaluate(async () => {
    chOpenMap(); const out = {};
    for (const w of chWorlds()) { const R = chRegion(w.id), cols = []; for (let k = 0; k < 3; k++) { const at = R.areas[k]; chCentreOn({ x: at.x, y: at.y + 60 }, 1.6, { instant: true }); const t0 = performance.now(); do await new Promise(requestAnimationFrame); while (chArt.stats().open && performance.now() - t0 < 5000);
      const c = document.createElement('canvas'); c.width = 90; c.height = 60; const g = c.getContext('2d', { willReadFrequently: true }); const m = document.elementFromPoint ? chMapEls.vp.getBoundingClientRect() : 0; [...chMapEls.art.children].filter((e) => !e.hidden).sort((a, z) => a.style.zIndex - z.style.zIndex).forEach((e) => { const q = e.getBoundingClientRect(); g.drawImage(e, (q.left - m.width / 2) * 0.1 + 45, (q.top - m.height / 2) * 0.1 + 30, q.width * 0.1, q.height * 0.1); });
      const d = g.getImageData(0, 0, 90, 60).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) s[j] += d[i + j]; cols.push(s.map((v) => Math.round(v / (d.length / 4)))); }
      out[w.id] = [[0, 1], [1, 2], [0, 2]].map(([i, j]) => Math.round(Math.hypot(...cols[i].map((v, n) => v - cols[j][n])))); }
    return out;
  });
  ok('and one can see it: the colours of neighbouring areas differ', Object.values(seen).every((v) => v[0] > 9 && v[1] > 9), seen);
  if (shots) for (const id of ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9', 'w10']) { await p.evaluate((id) => { const R = chRegion(id); chCentreOn({ x: R.ox + 500, y: (R.y0 + Math.min(R.y1, 600)) / 2 }, Math.min(0.42, 1450 / (Math.min(R.y1, 600) - R.y0)), { instant: true }); }, id); await p.waitForTimeout(1500); await p.screenshot({ path: `${shots}/${id}.png` }); }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
