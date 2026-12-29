// The clouds of the map: pixel art, one pattern that repeats, in the colours of each land; they cover what is still to come.  npm test clouds
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  const b = await chromium.launch({  });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const open = async (won, more) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1100, height: 900 } }, more)), p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL);
    await p.evaluate((n) => {
      if (n === 9) chSetDev(true); else chWorlds().slice(0, n).forEach((w) => { chData.bosses[`wb3:${w.id}`] = { defeated: true, count: 1 }; });
      chOpenMap();
      // the colour of the clouds over a point of the map, front layer first; null: none
      window.cloudAt = (kind, x, y) => {
        for (const layer of [':not(.is-back)', '.is-back']) for (const c of document.querySelectorAll(`.ch-clouds-${kind} .ch-drift${layer} canvas`)) {
          const l = parseFloat(c.style.left), t = parseFloat(c.style.top), s = parseFloat(c.style.width) / c.width, u = Math.floor((x - l) / s), v = Math.floor((y - t) / s);
          if (u < 0 || v < 0 || u >= c.width - 1 || v >= c.height - 1) continue;
          const d = c.getContext('2d').getImageData(u, v, 1, 1).data; if (d[3]) return [...d].slice(0, 3);
        }
        return null;
      };
      window.gaps = (kind, x0, x1, y0, y1) => { let n = 0, all = 0; for (let y = y0; y < y1; y += 47) for (let x = x0; x < x1; x += 47) { all++; if (!cloudAt(kind, x, y)) n++; } return n / all; };
    }, won);
    return p;
  };
  const see = (p, x, y, k) => p.evaluate(async ([x, y, k]) => { chCentreOn({ x, y }, k, { instant: true }); await new Promise((r) => setTimeout(r, 60)); return chClouds.stats(); }, [x, y, k]);

  let p = await open(0);
  await see(p, 500, -2600, 0.26);
  let r = await p.evaluate(() => { const y0 = chWorld.state.mist; return { over: gaps('cover', -700, 1700, y0 - 1400, y0 - 760), land: 1 - gaps('cover', -700, 1700, y0 + 60, y0 + 900), old: document.querySelectorAll('.ch-mist, .ch-outline').length }; });
  ok('the next world lies wholly behind them, and the open one is free', r.over === 0 && r.land === 0 && !r.old, r);
  r = await p.evaluate(() => [gaps('rim', -1800, -1600, -2400, -1400), 1 - gaps('rim', -600, 1600, -2400, 300), gaps('rim', 2600, 2700, -2400, -1400)]);
  ok('they close the map at both sides, without gaps', r.every((v) => v === 0), r);
  await see(p, 500, 900, 0.26);
  r = await p.evaluate(() => [1 - gaps('rim', -600, 1600, 0, 1250), gaps('rim', -600, 1600, 1680, 1740)]);
  ok('and below the start', r[0] === 0 && r[1] < 0.05, r);
  // hard pixels as big as those of the painted worlds, and squares that fit together
  r = await p.evaluate(() => { const c = [...document.querySelectorAll('.ch-clouds-rim .ch-drift:not(.is-back) canvas')], s = c.map((e) => parseFloat(e.style.width) / e.width), at = (e) => [parseFloat(e.style.left), parseFloat(e.style.top)]; let pairs = 0, off = 0; c.forEach((e) => c.forEach((f) => { const [x, y] = at(e), [u, v] = at(f); if (Math.abs(u - x - 256 * 7.8) > 1 || Math.abs(v - y) > 1) return; pairs++; const a = e.getContext('2d').getImageData(256, 0, 1, 192).data, z = f.getContext('2d').getImageData(0, 0, 1, 192).data; a.forEach((n, i) => n !== z[i] && off++); })); return { s: [...new Set(s.map((v) => v.toFixed(3)))], px: CH_ART.w1.s, look: getComputedStyle(c[0]).imageRendering, pairs, off }; });
  ok('their pixels are as big as those of the land, and the squares join', r.s.length === 1 && Number(r.s[0]) === r.px && r.look === 'pixelated' && r.pairs > 0 && r.off === 0, r);
  // two layers that sway against each other
  r = await p.evaluate(() => [...document.querySelectorAll('.ch-clouds-rim .ch-drift')].map((e) => { const s = getComputedStyle(e); return [s.animationName, s.animationDirection]; }));
  ok('two layers sway, one against the other', r.length === 2 && r.every((v) => v[0] === 'ch-drift') && r[0][1] !== r[1][1], r);
  // a boss falls: the clouds over the next world part, west and east
  await p.evaluate(() => { chMapEls.step.hidden = true; chData.bosses['wb3:w1'] = { defeated: true, count: 1 }; chOpenMap(); });
  const parting = () => p.evaluate(() => [...document.querySelectorAll('.ch-clouds-cover')].slice(1).map((e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return [Math.round(m.e), Math.round(m.f)]; }));
  const whole = await p.evaluate(() => { const y0 = chRegion('w1').y0; return gaps('cover', -400, 1600, y0 - 1400, y0 - 900); }); await p.waitForTimeout(1500);
  const going = await parting(); await p.waitForTimeout(2700);
  r = await p.evaluate(() => ({ left: document.querySelectorAll('.ch-clouds-cover').length, line: chClouds.stats()[1].line, y0: chRegion('w2').y0, at: chAtlas().at['verbs:5'], free: 1 - gaps('cover', -400, 1600, -5200, -3200) }));
  ok('when a world opens its clouds part to the west and the east, and lie over the one after it', whole === 0 && going.length === 2 && going[0][0] < -200 && going[1][0] > 200 && going.every((m) => m[1] === 0) && r.left === 1 && r.free === 0 && Math.abs(r.line - r.y0) < 1200, [whole, going, r]);
  await p.context().close();

  // the land stays in view while it is painted anew
  p = await open(1);
  await see(p, 500, -1500, 0.4); await p.waitForFunction(() => !chArt.stats().open);
  r = await p.evaluate(async () => { const count = () => [...chMapEls.art.children].filter((c) => !c.hidden).length, seen = [count()]; chMapEls.step.hidden = true; chData.lessons['verbs:5'] = { done: true, count: 9 }; chOpenMap(); for (let i = 0; i < 400; i++) { await new Promise(requestAnimationFrame); seen.push(count()); if (i > 5 && !chArt.stats().open) break; } await new Promise((r) => setTimeout(r, 500)); return { least: Math.min(...seen), below: [...chMapEls.art.children].filter((c) => c.style.zIndex === '1').length }; });
  ok('the land stays in view while it is painted anew', r.least > 0 && r.below === 0, r);
  await p.context().close();

  // also when a picture arrives while that is going on, as when a new world opens
  p = await open(0);
  await see(p, 510, -2500, 0.3); await p.waitForTimeout(600); await p.waitForFunction(() => !chArt.stats().open);
  r = await p.evaluate(async () => {
    const covered = () => { const x = innerWidth / 2, y = innerHeight * 0.7; return [...chMapEls.art.children].some((c) => { const q = c.getBoundingClientRect(); return !c.hidden && q.left <= x && q.right >= x && q.top <= y && q.bottom >= y; }); }, seen = [covered()];
    const picture = await createImageBitmap(new ImageData(4, 4));
    chMapEls.step.hidden = true; chData.bosses['wb3:w1'] = { defeated: true, count: 1 }; chOpenMap();
    for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); if (i === 1) chArt.picture('test', picture); seen.push(covered()); }
    return { start: seen[0], blank: seen.filter((s) => !s).length };
  });
  ok('and when a picture arrives meanwhile', r.start && r.blank === 0, r);
  await p.context().close();

  // colours
  p = await open(9);
  r = await p.evaluate(() => { const light = (y) => { const c = chCloudColours(y)[0]; return Math.round((c[0] + c[1] + c[2]) / 3); }, tint = (y) => { const c = chCloudColours(y)[1]; return c[0] - c[1]; }, A = chAtlas().at; return { medieval: light(-1200), harbour: light(A['verbs:5'].y), kraken: light(A['wb3:w2'].y), purple: tint(A['words:demonstratives'].y), blue: tint(A['verbs:5'].y), later: light(chRegion('w4').y1 - 1500) }; });
  ok('white as a rule, a little purple further up the Pirate Archipelago, dark round the Kraken', r.medieval === 255 && r.harbour === 255 && r.later === 255 && r.kraken < 210 && r.purple > 0 && r.blue < 0, r);
  // far travels leave no heap of squares behind
  let most = 0; for (let y = 0; y > -30000; y -= 1500) { const s = await see(p, 500, y, 0.26); most = Math.max(most, ...s.flatMap((q) => q.squares)); }
  ok('what is out of view is let go', most <= 60, most);
  await p.context().close();

  p = await open(0, { reducedMotion: 'reduce' });
  r = await p.evaluate(() => { const still = [...document.querySelectorAll('.ch-drift')].map((e) => getComputedStyle(e).animationName).join(); chMapEls.step.hidden = true; chData.bosses['wb3:w1'] = { defeated: true, count: 1 }; chOpenMap(); return { still, covers: document.querySelectorAll('.ch-clouds-cover').length }; });
  ok('with reduced motion they are still', /^(none,?)+$/.test(r.still) && r.covers === 1, r);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
