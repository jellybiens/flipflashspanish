// The Pirate Archipelago, the second world: its picture, dashed paths, what moves, the clouds before it, and the skull tower.  npm test pirate -- [folder for pictures]
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch({  });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  // a page with this many worlds won (9: everything open), looking at a spot
  const open = async (won, blocked) => {
    const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
    p.on('pageerror', (e) => errs.push(e.message));
    if (blocked) await p.route('**/maps/pirate/base.webp*', (r) => r.abort());
    await p.goto(URL);
    await p.evaluate((n) => { if (n === 9) chSetDev(true); else chWorlds().slice(0, n).forEach((w) => { chData.bosses[`wb3:${w.id}`] = { defeated: true, count: 1 }; }); chOpenMap(); }, won);
    await p.waitForFunction(() => Object.values(chArtState).every((s) => s !== 'loading'));
    return p;
  };
  const see = (p, x, y, k) => p.evaluate(async ([x, y, k]) => { chCentreOn({ x, y }, k, { instant: true }); const t0 = performance.now(); do await new Promise(requestAnimationFrame); while (chArt.stats().open && performance.now() - t0 < 6000); }, [x, y, k]);

  // behind the clouds until the first world is won
  let p = await open(0);
  let r = await p.evaluate(() => { const S = chWorld.state, R = chAtlas().regions; return { state: chArtState.w2 || 'none', nodes: document.querySelectorAll('#ch-map-world [data-region="w2"] .ch-node').length, roads: chRegionArt(R[1], S).filter((i) => i.road).length, gate: document.querySelectorAll('#ch-map-world .ch-gateway').length }; });
  ok('before it opens nothing of it is loaded or shown, and no road or gate leads there', r.state === 'none' && !r.nodes && !r.roads && !r.gate, r);
  await see(p, 560, -3100, 0.35);
  if (shots) await p.screenshot({ path: `${shots}/pirate_shut.png` });
  // the boss falls: the camera goes up to the first lesson
  await p.evaluate(() => { chMapEls.step.hidden = true; chData.bosses['wb3:w1'] = { defeated: true, count: 1 }; chOpenMap(); });
  await p.waitForTimeout(3400);
  r = await p.evaluate(() => { const q = chRect(), v = chMapView, s = chAtlas().at['verbs:5']; return { id: chWorld.currentId, x: s.x * v.k + v.x, y: s.y * v.k + v.y, w: q.width, h: q.height, state: chArtState.w2 }; });
  ok('when it opens the map moves up to its first lesson', r.id === 'verbs:5' && r.state === 'ready' && r.x > 0 && r.x < r.w && r.y > 0 && r.y < r.h, r);
  if (shots) await p.screenshot({ path: `${shots}/pirate_open.png` });
  const left = await p.evaluate(() => { chCentreOn({ x: 300, y: -4500 }, 0.6, { instant: true }); const y = chMapView.y; chMapEls.step.hidden = true; chOpenMap(); return [y, chMapView.y]; });
  ok('after that the view stays where it was left', Math.abs(left[0] - left[1]) < 1, left);
  await p.close();

  p = await open(9);
  r = await p.evaluate(async () => {
    const a = CH_ART.w2, R = chRegion('w2'), get = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; }, base = await get(a.src), have = R.stops.concat(R.sides).map((s) => s.id).filter(Boolean);
    const sizes = []; for (const q of a.sprites) { const i = await get(q.src), c = q.cols || i.width / q.w; if (i.width % q.w || i.height % q.h || (q.n && q.n > c * (i.height / q.h))) sizes.push(q.id); }
    return { state: chArtState.w2, size: [base.width, base.height].join(), want: [a.w, a.h].join(), sizes, out: have.filter((id) => { const s = chAtlas().at[id]; return s.x < a.x + 100 || s.x > a.x + a.w * a.s - 100 || s.y < a.y + 100 || s.y > a.y + a.h * a.s - 100; }), over: a.y + a.h * a.s > CH_ART.w1.y + 60, next: R.y0 < a.y, routes: R.edges.map((e) => `${e.a.id || e.a.type}>${e.b.id || e.b.type}`).filter((k) => !a.routes[k]), spare: Object.keys(a.routes).filter((k) => !R.edges.some((e) => `${e.a.id || e.a.type}>${e.b.id || e.b.type}` === k)) };
  });
  ok('the picture has the size the map expects, and so has everything that moves', r.state === 'ready' && r.size === r.want && !r.sizes.length, r);
  ok('it lies above the Medieval Kingdom and below the next world, with every place on it', !r.over && r.next && !r.out.length, r);
  ok('every road has its course in the picture, and there are no others', !r.routes.length && !r.spare.length, r);
  // dashed paths, all in one light blue, and darker while they are shut
  r = await p.evaluate(async () => {
    const a = CH_ART.w2, R = chRegion('w2'), land = new Image(), name = (e) => `${e.a.id || e.a.type}>${e.b.id || e.b.type}`, roads = R.edges.filter((e) => a.routes[name(e)].length > 3); land.src = a.src; await land.decode();
    // how much of every path has this colour, in percent
    const share = (shut, ...colours) => { const g = chPutTogether(a, [], land, [], shut).getContext('2d'); return roads.map((e) => { const p = chAlong({ seg: chRoute(R, e) }, 4); return Math.round((p.filter((q) => colours.includes([...g.getImageData(Math.floor((q.x - a.x) / a.s), Math.floor((q.y - a.y) / a.s), 1, 1).data].slice(0, 3).join())).length / p.length) * 100); }); };
    return { open: share(new Set(), '166,230,255', '255,242,196'), shut: share(new Set(roads.map(name)), '70,118,180', '160,138,92') };
  });
  ok('all paths are dashed lines, light blue on the sea and cream on land', r.open.length > 25 && r.open.every((v) => v > 20 && v < 75), r.open);
  ok('and darker while they are shut', r.shut.every((v) => v > 20 && v < 75), r.shut);
  // it moves, and the water leaves the paths free
  await see(p, 626, -5700, 0.24);
  const drawn = () => p.evaluate(() => { const L = chLife.state(); return { on: L.on, running: L.running, frames: { ...L.frames } }; });
  const one = await drawn(); await p.waitForTimeout(800); const two = await drawn();
  const moved = Object.keys(one.frames).filter((k) => one.frames[k] !== two.frames[k]);
  ok('waves, palms, flags, the ship and the Kraken move', one.running && ['shore-1', 'palms-1', 'waterfall', 'mist', 'flag-town', 'ship', 'kraken', 'lighthouse'].every((k) => moved.includes(k)), { moved, on: one.on });
  // the skull tower
  const tower = () => p.evaluate(() => { const c = chChest("bonus:skull"); return { open: c.open, opened: c.opened }; });
  await p.evaluate(() => { chSetDev(false); chData.bosses['wb3:w1'] = { defeated: true, count: 1 }; });
  const shut = await tower(); await p.evaluate(() => { chData.bosses['cp3:w2'] = { defeated: true, count: 1 }; }); const free = await tower();
  ok('the bonus on the skull tower opens when its boss is beaten', !shut.open && free.open && !free.opened, [shut, free]);
  if (shots) await p.screenshot({ path: `${shots}/pirate_all.png` });
  await p.close();

  p = await open(9, true);
  r = await p.evaluate(() => { const S = chWorld.state; return { state: chArtState.w2, pics: chArtLayers(S).flatMap((l) => l.items || []).filter((i) => i.pic).map((i) => i.pic).join(), roads: chRegionArt(chRegion('w2'), S).filter((i) => i.sym).length }; });
  ok('without the picture the drawn islands take its place', r.state === 'failed' && r.pics === 'w1' && r.roads > 20, r);
  await see(p, 626, -5700, 0.24);
  if (shots) await p.screenshot({ path: `${shots}/pirate_drawn.png` });
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
