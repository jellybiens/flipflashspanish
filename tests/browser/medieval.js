// The painted Medieval Kingdom: its picture, that every place stands on a painted path, and what happens without it.  npm test medieval -- [screenshot folder]
const { chromium } = require('playwright');
const { serve } = require('../support/app.cjs'), shots = process.argv[2];
(async () => {
  let hide = null;
  const { url, server } = serve({ worker: true, block: (name) => hide && hide.test(name) });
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

  // the places are where the picture has room for them
  const AT = { 'words:subject': [420, 190], 'verbs:1': [225, 34], 'words:articles': [466, -208], 'words:family': [116, -333], 'words:connectors': [-33, -544], 'verbs:2': [802, -185], 'words:basic': [1122, -567], 'cut:1a': [451, -583], 'mix:1a': [490, -926], 'words:people': [-33, -193], 'chest:1a': [-228, -185], 'words:food': [194, -1074], 'words:greetings': [-56, -1183], 'words:numbers': [-173, -1448], 'verbs:3': [903, -1043], 'verbs:4': [654, -1261], 'pres-reg': [927, -1480], 'cut:1b': [350, -1324], 'prog-reg': [521, -1721], 'mix:1b': [310, -1854], 'wb3:w1': [513, -2080], 'pres-irr': [841, -1238], 'cp3:w1': [1387, -1316], 'words:age': [-25, -949], 'chest:1b': [-243, -949], 'chest:1d': [-258, -1795], 'bonus:castle': [800, -502], 'bonus:mine': [1450, -1504] };
  r = await p.evaluate((AT) => { const A = chAtlas(), R = A.regions[0], have = R.stops.concat(R.sides).map((s) => s.id); return { moved: Object.keys(AT).filter((k) => !A.at[k] || A.at[k].x !== AT[k][0] || A.at[k].y !== AT[k][1]), new: have.filter((k) => !AT[k]) }; }, AT);
  ok('every lesson, boss and chest has its spot in the picture', !r.moved.length && !r.new.length, r);
  // each stands on painted sand
  const pixels = () => p.evaluate(async () => { const a = CH_ART.w1, R = chAtlas().regions[0], get = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; }; const c = chPutTogether(a, R.stops.concat(R.sides).filter((s) => s.id && !s.id.startsWith('bonus:')), await get(a.src), await Promise.all(a.bridges.map((b) => get(b.src)))), g = c.getContext('2d'); window.sandAt = (x, y, m = 4) => { const d = g.getImageData(Math.round((x - a.x) / a.s) - m, Math.round((y - a.y) / a.s) - m, m * 2 + 1, m * 2 + 1).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k] > 165 && d[k + 1] > 120 && d[k] - d[k + 2] > 45 && d[k] > d[k + 1] + 10) n++; return n / (d.length / 4); }; });
  await pixels();
  r = await p.evaluate(() => { const R = chAtlas().regions[0]; return R.stops.concat(R.sides).filter((s) => !/^bonus:|^chest:1d/.test(s.id) /* these stand inside a building */).map((s) => [s.id, sandAt(s.x, s.y)]).filter((x) => x[1] < 0.6); });
  ok('and stands on a painted path', !r.length, r);

  // the arrows: on the painted paths, along every road, and no smooth road left
  r = await p.evaluate(() => {
    const R = chAtlas().regions[0], S = chWorld.state, items = chRegionArt(R, S).filter((i) => i.road), roads = (k) => new Set(items.filter((i) => i.k0 <= k && i.k1 > k).map((i) => i.road));
    const name = (e) => `${e.a.id || e.a.type}>${e.b.id || e.b.type}`, plan = CH_ART.w1.routes, all = R.edges.map(name);
    const off = [], ends = [];
    R.edges.forEach((e) => { const seg = chRoute(R, e); if (!seg) return; const all = chAlong({ seg }, 20), p = all.filter((q) => !CH_ART.w1.hidden.some(([x0, y0, x1, y1]) => q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1)), on = p.filter((q) => sandAt(q.x, q.y, 2) > 0.3).length; if (on / p.length < 0.6) off.push([name(e), Math.round((on / p.length) * 100)]); [[all[0], e.a], [all[all.length - 1], e.b]].forEach(([q, s]) => s.id && Math.hypot(q.x - s.x, q.y - s.y) > 40 && ends.push([name(e), s.id])); });
    return { long: items.flatMap((i) => i.ops).filter((o) => o.w > 25).length, missing: all.filter((n) => !plan[n]), extra: Object.keys(plan).filter((n) => !all.includes(n)), near: all.filter((n) => plan[n].length && !roads(1).has(n)), wide: [roads(1).size, items.filter((i) => i.k1 > 1 && i.k0 <= 1).reduce((n, i) => n + i.n, 0), items.filter((i) => i.k0 <= 0.1).reduce((n, i) => n + i.n, 0)], off, ends };
  });
  ok('every road of the curriculum has its painted path, and only those', !r.missing.length && !r.extra.length && !r.ends.length, r);
  ok('the arrows follow the painted paths', !r.off.length, r.off);
  ok('each road shows arrows, with no smooth road over the picture', !r.near.length && r.long === 0, r);
  ok('there are far fewer of them from afar', r.wide[1] > 50 && r.wide[2] < r.wide[1] / 2, r.wide);
  r = await p.evaluate(() => { const R = chAtlas().regions, S = chWorld.state, items = chArrows(R[0], S).filter((i) => i.k1 > 1), shape = (d) => { const n = d.split('M')[1].match(/-?[\d.]+/g).map(Number), l = (a, b) => Math.round(Math.hypot(n[a] - n[b], n[a + 1] - n[b + 1])); return [l(0, 2), l(2, 4), l(0, 4)].join(); };
    const at = (i) => i.ops[1].d.split('M').slice(1).map((d) => { const n = d.match(/-?[\d.]+/g).map(Number); return { x: (n[0] + n[4] + 2 * n[2]) / 4, y: (n[1] + n[5] + 2 * n[3]) / 4, a: Math.atan2(n[3] - (n[1] + n[5]) / 2, n[2] - (n[0] + n[4]) / 2) }; });
    const all = chArrows(R[0], S), far = [];
    // the ones seen from afar are some of those seen from nearby, and point the same way
    all.filter((i) => i.k0 < 0.3).forEach((i) => { const near = all.find((q) => q.road === i.road && q.k0 === 0.3); at(i).forEach((p) => { if (!near || !at(near).some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 8 && Math.cos(p.a - q.a) > 0.99)) far.push([i.road, Math.round(p.x), Math.round(p.y)]); }); });
    // none lies where another road runs a different way
    const wrong = items.flatMap((i) => at(i).filter((p) => R[0].edges.some((e) => `${e.a.id || e.a.type}>${e.b.id || e.b.type}` !== i.road && chRoute(R[0], e) && ((q) => q.some((c, k) => k && Math.hypot(c.x - p.x, c.y - p.y) < 30 && Math.cos(Math.atan2(c.y - q[k - 1].y, c.x - q[k - 1].x) - p.a) < 0.3))(chAlong({ seg: chRoute(R[0], e) }, 20)))).map((p) => [i.road, Math.round(p.x), Math.round(p.y)]));
    return { shapes: [...new Set(items.map((i) => shape(i.ops[1].d)))], colours: new Set(['road', 'cut', 'trip'].map((k) => CH_ARROWS.look[k].open[0])).size, far, wrong, others: R.slice(1).filter((q) => chRegionArt(q, S).some((i) => i.road)).length, smooth: chRegionArt(R[1], S).flatMap((i) => i.ops || []).filter((o) => o.stroke === R[1].theme.path).length }; });
  ok('all arrows have one shape, and three colours tell the roads apart', r.shapes.length <= 3 && r.colours === 3, r.shapes);
  ok('they keep their spot and their direction at every zoom', !r.far.length, r.far);
  ok('where two roads run together no arrow points the wrong way', !r.wrong.length, r.wrong);
  ok('the other worlds keep their roads', r.others === 0 && r.smooth > 5, r);

  // what moves on the picture
  const see = (x, y, k) => p.evaluate(async ([x, y, k]) => { chCentreOn({ x, y }, k, { instant: true }); for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); }, [x, y, k]);
  await see(500, -2300, 0.4); await p.waitForTimeout(500);
  r = await p.evaluate(async () => {
    const a = CH_ART.w1, bad = [];
    for (const q of a.sprites) {
      const i = new Image(); i.src = q.src; await i.decode();
      const n = i.width / q.w, show = q.show || [0];
      if (n % 1 || i.height !== q.h || Math.max(...show) >= n || q.x < 0 || q.y < 0 || q.x + q.w > a.w || q.y + q.h > a.h) bad.push(q.id);
    }
    return { bad, ids: a.sprites.length - new Set(a.sprites.map((q) => q.id)).size };
  });
  ok('every strip has whole frames, and lies on the picture', !r.bad.length && !r.ids, r);
  r = await p.evaluate(() => { const e = document.querySelector('[data-life="w1"]'), b = e.getBoundingClientRect(), a = CH_ART.w1, v = chMapView; return { size: [e.width - a.w, e.height - a.h], off: Math.hypot(b.left - (a.x * v.k + v.x), b.top - (a.y * v.k + v.y), b.width - a.w * a.s * v.k, b.height - a.h * a.s * v.k), finger: getComputedStyle(e.parentNode).pointerEvents, sharp: getComputedStyle(e).imageRendering, state: chLife.state() }; });
  ok('all of it is one small canvas that lies exactly on the picture, sharp', r.size.join() === '0,0' && r.off < 1 && r.sharp === 'pixelated', r);
  ok('it lets fingers through', r.finger === 'none', r);
  const drawn = () => p.evaluate(() => { const c = document.querySelector('[data-life="w1"]'), g = c.getContext('2d'), sum = (x, y, w, h) => { const d = g.getImageData(x, y, w, h).data; let n = 0, s = 0; for (let k = 0; k < d.length; k += 4) if (d[k + 3]) (n++, (s = (s * 31 + d[k] * 7 + d[k + 1] * 3 + d[k + 2] + k) % 1e9)); return [n, s]; }; const q = (id) => { const e = CH_ART.w1.sprites.find((z) => z.id === id); return sum(e.x, e.y, e.w, e.h); }; const b = CH_ART.w1.bridges[0]; return { dragon: q('dragon'), river: q('river'), deck: sum(b.x + 8, b.y + 9, 10, 6)[0] }; });
  let one = await drawn(); await p.waitForTimeout(700); let two = await drawn();
  ok('the dragon and the river move', one.dragon[0] > 1500 && one.river[0] > 3000 && one.dragon[1] !== two.dragon[1] && r.state.running, [one, two]);
  ok('the water runs on under the bridges, not over them', one.deck === 0 && two.deck === 0, [one.deck, two.deck]);
  await see(500, -7000, 0.62); await p.waitForTimeout(400);
  r = await p.evaluate(() => chLife.state()); ok('out of view its clock stops', r.on === 0 && !r.running, r);
  await p.evaluate(() => chCentreOn({ x: 500, y: -1200 }, 0.01, { instant: true })); await p.waitForTimeout(400);
  r = await p.evaluate(() => chLife.state()); ok('as far out as one can go, it still moves', r.on > 20 && r.running, r);

  // the buttons: round as everywhere, and a little bigger on the busy ground
  r = await p.evaluate(async () => { for (const i of [0, 1]) { const R = chAtlas().regions[i]; chCentreOn(R.stops[1], 0.62, { instant: true }); for (let k = 0; k < 4; k++) await new Promise(requestAnimationFrame); } const q = (id, s) => document.querySelectorAll(`#ch-map-world [data-region="${id}"] ${s}`).length; const dot = document.querySelector('#ch-map-world [data-node="words:articles"] .ch-node-dot').getBBox(), hit = document.querySelector('#ch-map-world [data-node="words:articles"] .ch-node-hit').getBBox(); const box = (id, s) => document.querySelector(`#ch-map-world [data-region="${id}"] .ch-node ${s}`).getBoundingClientRect().width; return { round: q('w1', 'circle.ch-node-dot'), other: q('w1', 'path.ch-node-dot'), ratio: box('w1', '.ch-node-dot') / box('w2', '.ch-node-dot'), hit: box('w1', '.ch-node-hit') / box('w2', '.ch-node-hit') }; });
  ok('its buttons are circles, a quarter bigger than elsewhere', r.round === 21 && r.other === 0 && Math.abs(r.ratio - 1.25) < 0.01 && Math.abs(r.hit - 1.25) < 0.01, r);

  r = await p.evaluate(async () => { chCentreOn({ x: 480, y: 1000 }, 0.9, { instant: true }); await new Promise(requestAnimationFrame); const a = CH_ART.w1, v = chMapView; return { bottom: (chRect().height - v.y) / v.k, start: a.routes['start>words:subject'][1] }; });
  ok('one can go all the way down to the harbour, zoomed in too', r.bottom > r.start + 60, r);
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

  // the two bonuses and the treasure in the ruin: open after what stands before them, and pay once
  p = await open();
  r = await p.evaluate(async () => {
    const win = (id) => { for (let k = 0; k < 8 && !chLessonDone(id); k++) { const m = chOpenLesson(id), x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect, onWrong: m.onWrong }, {}); while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } m.onFinish(s, true, {}); } };
    const wait = (ms) => new Promise((f) => setTimeout(f, ms)), door = () => chLife.state().frames['castle-door'], out = {};
    out.early = [chChest('bonus:castle').open, chOpenChest('bonus:castle'), chChest('bonus:mine').open, chChest('chest:1d').open];
    ['words:subject', 'verbs:1', 'words:articles', 'verbs:2'].forEach(win);
    chOpenMap(); chCentreOn({ x: 800, y: -560 }, 0.6, { instant: true }); await wait(400);
    out.ready = [chChest('bonus:castle').open, door(), !!document.querySelector('[data-chest="bonus:castle"].is-ready')];
    chMapSelect(document.querySelector('[data-chest="bonus:castle"]')); await wait(400);
    const c = chCoins(), skip = chInv('skip'); document.querySelector('[data-open-chest]').click(); await wait(250); out.during = door(); await wait(1500);
    out.after = [door(), chCoins() - c, chInv('skip') - skip, document.getElementById('ch-sheet').innerText, chOpenChest('bonus:castle')];
    chOpenMap(); out.stays = door();
    out.mine = [chLife.state().frames['mine-gold']]; chMapSelect(document.querySelector('[data-chest="bonus:mine"]')); out.mineText = document.getElementById('ch-sheet').innerText;
    chData.bosses['cp3:w1'] = { defeated: true, count: 1 }; chOpenMap(); out.mine.push(chChest('bonus:mine').open, chLife.state().frames['mine-gold'] >= 0); chOpenChest('bonus:mine'); chOpenMap(); out.mine.push(chLife.state().frames['mine-gold'], chInv('elimination'));
    return out;
  });
  ok('the bonuses and the new treasure are shut at first', r.early.every((x) => !x), r.early);
  ok('the castle is ready after its lesson, with its door shut', r.ready[0] && r.ready[1] === 0 && r.ready[2], r.ready);
  ok('its door opens once, pays once and stays open', r.during > 0 && r.during < 5 && r.after[0] === 5 && r.after[1] === 40 && r.after[2] === 1 && /40 coins/.test(r.after[3]) && r.after[4] === null && r.stays === 5, r);
  ok('the gold in the mine is there once the checkpoint boss is beaten, until it is taken', r.mine[0] === -1 && /checkpoint boss/.test(r.mineText) && r.mine[1] && r.mine[2] && r.mine[3] === -1 && r.mine[4] === 1, r);
  await p.context().close();

  // reduced motion
  p = await open({ reducedMotion: 'reduce' });
  await see(900, -2300, 0.62); await p.waitForTimeout(400);
  r = await p.evaluate(() => chLife.state()); ok('with reduced motion it sits still, but is there', r.on > 5 && !r.running && r.frames.dragon === 0 && (await drawn()).dragon[0] > 1500, r);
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
  r = await p.evaluate(async () => { await navigator.serviceWorker.ready; const t = performance.now(), all = [CH_ART.w1.src, ...CH_ART.w1.bridges.map((q) => q.src), ...CH_ART.w1.sprites.map((q) => q.src)], have = async () => (await Promise.all(all.map((u) => caches.match(u)))).every(Boolean); while (!(await have()) && performance.now() - t < 8000) await new Promise((f) => setTimeout(f, 100)); return { have: await have(), caches: (await caches.keys()).length }; });
  ok('the picture and what moves on it are kept for offline use, once', r.have && r.caches === 1, r);
  await ctx.setOffline(true); server.closeAllConnections && server.closeAllConnections(); hide = /./;
  await p.reload();
  r = await p.evaluate(async () => { chOpenMap(); const t = performance.now(); do await new Promise(requestAnimationFrame); while ((chArtState.w1 !== 'ready' || chArt.stats().open) && performance.now() - t < 9000); return chArtState.w1; });
  ok('and shown without a network', r === 'ready', r);

  ok('no script errors', !errs.length, errs);
  await b.close();
 
  console.log(fails ? `${fails} failed` : 'all passed');
  process.exit(fails ? 1 : 0);
})();
