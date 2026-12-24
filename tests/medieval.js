// The painted Medieval Kingdom: its picture, that every place stands on a painted path, and what happens without it.  node tests/medieval.js [screenshot folder]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), shots = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
(async () => {
  let hide = null;
  const server = http.createServer((q, r) => {
    const name = q.url.split('?')[0], f = path.join(root, name === '/' ? 'index.html' : path.normalize(name));
    fs.readFile(f, (e, d) => { if (e || (hide && hide.test(name))) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(d); });
  }).listen(0);
  const url = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch(), errs = [];
  let fails = 0;
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  const open = async (opt = {}, before = '') => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, hasTouch: true }, opt)), p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url);
    await p.evaluate((js) => { eval(js); chOpenMap(); }, before);
    await p.evaluate(async () => { const t = performance.now(); do await new Promise(requestAnimationFrame); while ((chArtState.w1 === 'loading' || !chArtState.w1 || chArt.stats().open) && performance.now() - t < 9000); });
    return p;
  };
  let p = await open({}, 'chSetDev(true)');

  // the picture
  let r = await p.evaluate(async () => { const a = CH_ART.w1, i = new Image(); i.src = a.src; await i.decode(); return { state: chArtState.w1, size: [i.width, i.height], want: [a.w, a.h] }; });
  ok('the picture loads and has the size the map expects', r.state === 'ready' && r.size.join() === r.want.join(), r);
  r = await p.evaluate(() => { const R = chAtlas().regions; const L = chArtLayers(chWorld.state), pics = L.flatMap((l) => l.items || []).filter((i) => i.pic); return { pics: pics.map((i) => [i.pic, i.w / i.h]), others: R.slice(1).filter((q) => chArtOf(q)).length, ratio: CH_ART.w1.w / CH_ART.w1.h, drawn: chRegionArt(R[0], chWorld.state).filter((i) => i.sym).length }; });
  ok('it is used once, for the Medieval Kingdom only, and never stretched', r.pics.length === 1 && r.pics[0][0] === 'w1' && Math.abs(r.pics[0][1] - r.ratio) < 1e-6 && r.others === 0, r);
  ok('none of the drawn scenery is left on it', r.drawn === 0, r.drawn);

  // the places have not moved
  const AT = { 'words:subject': [500, 0], 'verbs:1': [310, -190], 'words:articles': [560, -400], 'words:family': [160, -510], 'words:connectors': [-40, -760], 'verbs:2': [890, -440], 'words:basic': [1180, -750], 'cut:1a': [540, -720], 'mix:1a': [560, -1070], 'words:people': [-80, -390], 'chest:1a': [-310, -470], 'words:food': [240, -1250], 'words:greetings': [-60, -1370], 'words:numbers': [-160, -1640], 'verbs:3': [1000, -1220], 'verbs:4': [750, -1440], 'pres-reg': [1060, -1650], 'cut:1b': [410, -1510], 'prog-reg': [620, -1870], 'mix:1b': [310, -2030], 'wb3:w1': [590, -2340], 'pres-irr': [1040, -1440], 'cp3:w1': [1290, -1440], 'words:age': [50, -1100], 'chest:1b': [-220, -1120] };
  r = await p.evaluate((AT) => { const A = chAtlas(), R = A.regions[0], have = R.stops.concat(R.sides).map((s) => s.id); return { moved: Object.keys(AT).filter((k) => !A.at[k] || A.at[k].x !== AT[k][0] || A.at[k].y !== AT[k][1]), new: have.filter((k) => !AT[k]) }; }, AT);
  ok('every lesson, boss and chest is where it always was', !r.moved.length && !r.new.length, r);
  // each stands on painted sand
  const pixels = () => p.evaluate(async () => { const a = CH_ART.w1, i = new Image(); i.src = a.src; await i.decode(); const c = document.createElement('canvas'); c.width = a.w; c.height = a.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); window.sandAt = (x, y, m = 4) => { const d = g.getImageData(Math.round((x - a.x) / a.s) - m, Math.round((y - a.y) / a.s) - m, m * 2 + 1, m * 2 + 1).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k] > 165 && d[k + 1] > 120 && d[k] - d[k + 2] > 45 && d[k] > d[k + 1] + 10) n++; return n / (d.length / 4); }; });
  await pixels();
  r = await p.evaluate(() => { const R = chAtlas().regions[0]; return R.stops.concat(R.sides).map((s) => [s.id, sandAt(s.x, s.y)]).filter((x) => x[1] < 0.6); });
  ok('and stands on a painted path', !r.length, r);

  // the arrows: on the painted paths, along every road, and no smooth road left
  r = await p.evaluate(() => {
    const R = chAtlas().regions[0], S = chWorld.state, items = chRegionArt(R, S).filter((i) => i.road), roads = (k) => new Set(items.filter((i) => i.k0 <= k && i.k1 > k).map((i) => i.road));
    const name = (e) => `${e.a.id || e.a.type}>${e.b.id || e.b.type}`, plan = CH_ART.w1.routes, all = R.edges.map(name);
    const off = [], ends = [];
    R.edges.forEach((e) => { const seg = chRoute(R, e); if (!seg) return; const p = chAlong({ seg }, 20) /* stone bridges are grey */, on = p.filter((q) => sandAt(q.x, q.y, 2) > 0.3).length; if (on / p.length < 0.6) off.push([name(e), Math.round((on / p.length) * 100)]); [[p[0], e.a], [p[p.length - 1], e.b]].forEach(([q, s]) => s.id && Math.hypot(q.x - s.x, q.y - s.y) > 40 && ends.push([name(e), s.id])); });
    return { strokes: items.flatMap((i) => i.ops).filter((o) => o.stroke).length, missing: all.filter((n) => !plan[n]), extra: Object.keys(plan).filter((n) => !all.includes(n)), near: all.filter((n) => plan[n].length && !roads(1).has(n)), wide: [roads(1).size, items.filter((i) => i.k1 > 1 && i.k0 <= 1).reduce((n, i) => n + i.n, 0), items.filter((i) => i.k0 <= 0.1).reduce((n, i) => n + i.n, 0)], off, ends };
  });
  ok('every road of the curriculum has its painted path, and only those', !r.missing.length && !r.extra.length && !r.ends.length, r);
  ok('the arrows follow the painted paths', !r.off.length, r.off);
  ok('each road shows arrows, made of squares, with no smooth road over the picture', !r.near.length && r.strokes === 0, r);
  ok('there are far fewer of them from afar', r.wide[1] > 60 && r.wide[2] < r.wide[1] / 2, r.wide);
  r = await p.evaluate(() => { const R = chAtlas().regions; const c = (k, w) => chArrowCells(w, k).map((q) => q.join()).sort().join(' '); return { kinds: new Set(['road', 'cut', 'trip'].map((k) => c(k, 0))).size, ways: new Set([0, 1, 2, 3, 4, 5, 6, 7].map((w) => c('road', w))).size, others: R.slice(1).filter((q) => chRegionArt(q, chWorld.state).some((i) => i.road)).length, smooth: chRegionArt(R[1], chWorld.state).flatMap((i) => i.ops || []).filter((o) => o.stroke === R[1].theme.path).length }; });
  ok('the three kinds of road differ in shape, and there are eight directions', r.kinds === 3 && r.ways === 8, r);
  ok('the other worlds keep their roads', r.others === 0 && r.smooth > 5, r);
  if (shots) for (const [n, x, y, k] of [['whole', 500, -1000, 0.1], ['village', 500, -200, 0.62], ['lake', 760, -800, 0.62], ['keep', 590, -2200, 0.62]]) { await p.evaluate(async ([x, y, k]) => { chCentreOn({ x, y }, k, { instant: true }); do await new Promise(requestAnimationFrame); while (chArt.stats().open); }, [x, y, k]); await p.waitForTimeout(300); await p.screenshot({ path: `${shots}/medieval_${n}.png` }); }
  await p.context().close();

  // the arrows tell how far the learner is
  p = await open();
  r = await p.evaluate(() => {
    const R = chAtlas().regions[0], look = () => { chOpenMap(); return Object.fromEntries(chArrows(R, chWorld.state).map((i) => [i.road, i.state])); };
    const win = (id) => { for (let k = 0; k < 8 && !chLessonDone(id); k++) { const m = chOpenLesson(id), x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect, onWrong: m.onWrong }, {}); while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } m.onFinish(s, true, {}); } };
    const a = look(); ['words:subject', 'verbs:1', 'words:articles'].forEach(win); const b = look(); win('cut:1a'); const c = look();
    return { a, b, c };
  });
  const A = (x, k) => r[x][k];
  ok('at first only the way in is lit', A('a', 'start>words:subject') === 'open' && A('a', 'words:subject>verbs:1') === 'shut' && A('a', 'words:articles>cut:1a') === 'shut', r.a);
  ok('at the fork both roads and the shortcut are lit, and the way there is quiet', A('b', 'words:subject>verbs:1') === 'done' && A('b', 'words:articles>words:family') === 'open' && A('b', 'words:articles>verbs:2') === 'open' && A('b', 'words:articles>cut:1a') === 'open' && A('b', 'cut:1a>mix:1a') === 'shut', r.b);
  ok('a shortcut that is passed leads on', A('c', 'words:articles>cut:1a') === 'done' && A('c', 'cut:1a>mix:1a') === 'done' && A('c', 'words:articles>words:family') === 'open', r.c);
  await p.context().close();

  // without the picture the drawn land stands in, and everything still works
  hide = /\.webp$/;
  p = await open();
  r = await p.evaluate(() => { const R = chAtlas().regions[0], items = chRegionArt(R, chWorld.state); return { state: chArtState.w1, scenery: items.filter((i) => i.sym).length, pics: items.filter((i) => i.pic).length, nodes: document.querySelectorAll('#ch-map-world [data-node]').length }; });
  ok('if the picture cannot be had, the drawn land is shown instead', r.state === 'failed' && r.scenery > 50 && r.pics === 0 && r.nodes > 10, r);
  await p.context().close();
  hide = null;

  // offline
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
  p = await ctx.newPage();
  await p.goto(url);
  r = await p.evaluate(async () => { await navigator.serviceWorker.ready; const t = performance.now(), src = CH_ART.w1.src; while (!(await caches.match(src)) && performance.now() - t < 8000) await new Promise((f) => setTimeout(f, 100)); const have = await caches.match(src); return { have: !!have, caches: (await caches.keys()).length }; });
  ok('the picture is kept for offline use, once', r.have && r.caches === 1, r);
  await ctx.setOffline(true); server.closeAllConnections && server.closeAllConnections(); hide = /./;
  await p.reload();
  r = await p.evaluate(async () => { chOpenMap(); const t = performance.now(); do await new Promise(requestAnimationFrame); while ((chArtState.w1 !== 'ready' || chArt.stats().open) && performance.now() - t < 9000); return chArtState.w1; });
  ok('and shown without a network', r === 'ready', r);

  ok('no script errors', !errs.length, errs);
  await b.close();
  server.close();
  console.log(fails ? `${fails} failed` : 'all passed');
  process.exit(fails ? 1 : 0);
})();
