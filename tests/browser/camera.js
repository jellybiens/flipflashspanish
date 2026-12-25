// The map keeps its view: opening places, coming back from a lesson, a boss or a chest never moves or zooms it.
// Names of areas, opened chests and the first world without doors. Run: npm test camera
const { chromium } = require('playwright');
const path = require('path');
const URL = require('../support/app.cjs').url;
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, info === undefined ? '' : JSON.stringify(info).slice(0, 500)); };
  const b = await chromium.launch({  });
  for (const [w, h] of [[360, 740], [320, 568], [740, 360], [1280, 800]]) {
    const at = `${w}x${h}:`;
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 });
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.goto(URL);
    const view = () => p.evaluate(() => [chMapView.x, chMapView.y, chMapView.k].map((n) => Math.round(n * 1000) / 1000));
    const same = (a, c, d = 1) => Math.abs(a[0] - c[0]) <= d && Math.abs(a[1] - c[1]) <= d && Math.abs(a[2] - c[2]) < 0.0005;
    const rest = () => p.waitForTimeout(500);
    const back = async () => { await p.evaluate(() => chExit()); await rest(); };
    await p.evaluate(() => { CH.FEEDBACK_MS.correct = 1; chOpenMap(); });
    await rest();
    const spot = await p.evaluate(() => { const s = chAtlas().at[chCurriculum().order[0]], r = document.getElementById('ch-map-vp').getBoundingClientRect(); return [s.x * chMapView.k + chMapView.x, s.y * chMapView.k + chMapView.y, r.width, r.height]; });
    ok(at + " the first time, it opens where to go on", spot[0] > 0 && spot[0] < spot[2] && spot[1] > 0 && spot[1] < spot[3]);
    // the learner's own view: a little further out and to the side
    await p.evaluate(() => { const s = chAtlas().at['verbs:1']; chCentreOn({ x: s.x + 60, y: s.y + 40 }, 0.71, { instant: true }); });
    await rest();
    const mine = await view();
    // a place in plain sight
    await p.evaluate(() => chMapSelect(document.querySelector('[data-node="words:subject"], [data-node="verbs:1"]')));
    await rest();
    const open = await view();
    const sight = await p.evaluate(() => { const s = chPanelSpot, k = chMapView.k, y = s.y * k + chMapView.y, x = s.x * k + chMapView.x, q = chMapEls.sheet.getBoundingClientRect(); return [x > 0 && x < innerWidth && y > 40, !(x > q.left && x < q.right && y > q.top && y < q.bottom)]; });
    ok(at + ' opening a place never changes the zoom, and the place stays in sight', open[2] === mine[2] && sight[0] && sight[1], [mine, open, sight]);
    await p.evaluate(() => chClosePanel());
    await rest();
    ok(at + ' closing it brings the view back', same(await view(), mine), [mine, await view()]);
    // into a lesson, won, and back
    await p.evaluate(() => { chMapSelect(document.querySelector('[data-node="words:subject"]')); });
    await rest();
    await p.click('#ch-map-sheet [data-start-lesson], [data-start-lesson]');
    await p.evaluate(async () => { const s = chState.session; for (let i = 0; i < 900 && s.status === 'playing'; i++) { if (!chEl.tip.hidden) chCloseTip(); const q = s.q; if (q && !q.answered && !chState.locked) { q.accepted[0].forEach((x) => chPickTile(q.tiles.find((t) => t.text === x && !q.built.includes(t.id)).id)); if (s.answerMode !== 'immediate' && !q.answered) chCheck(); } await new Promise((r) => setTimeout(r, 3)); } });
    const won = await p.evaluate(() => chLessonDone('words:subject'));
    await back();
    ok(at + ' a finished lesson opens the next place, and the map stands where it was', won && same(await view(), mine), [won, mine, await view()]);
    ok(at + ' the next place is marked all the same', await p.evaluate(() => chWorld.currentId === 'verbs:1' && !!document.querySelector('[data-node="verbs:1"]')));
    r = await p.evaluate(async () => { const was = { ...chMapView }, out = { words: [] }; for (const k of [chHomeK(), 0.3, chMinK()]) { chCentreOn(chWorld.current, k, { instant: true }); await new Promise(requestAnimationFrame); out.words.push(document.getElementById('ch-map-names').textContent.trim()); } Object.assign(chMapView, was); chApplyView(); out.home = chHomeK(); return out; });
    ok(at + ' no name of a world lies over the map, at any distance', r.words.every((t) => !/Kingdom|Archipelago|land/i.test(t)), r);
    ok(at + ' the map opens at a distance that shows what lies ahead', r.home < 0.75 && r.home > 0.34, r.home);
    // left halfway
    await p.evaluate(() => { chStart(chOpenLesson('verbs:1')); });
    await back();
    ok(at + ' leaving a lesson halfway: the same view', same(await view(), mine));
    // a chest
    await p.evaluate(() => { chSetDev(true); chOpenMap('x'); const s = chAtlas().at['chest:1a']; chCentreOn(s, 0.8, { instant: true }); });
    await rest();
    const there = await view();
    await p.evaluate(() => chMapSelect(document.querySelector('[data-chest="chest:1a"]')));
    await rest();
    await p.evaluate(() => document.querySelector('[data-open-chest]').click());
    await rest();
    await p.evaluate(() => chClosePanel());
    await rest();
    ok(at + ' opening a chest: the same view', same(await view(), there), [there, await view()]);
    await p.waitForTimeout(1500); // the lid opens
    const chest = await p.evaluate(() => { const g = document.querySelector('[data-chest="chest:1a"]'), o = document.querySelector('[data-chest="chest:1b"]'), sign = (x) => (x.querySelector('.ch-treasure-icon') || {}).textContent || '', lid = chLife.state().frames; return { opened: g.classList.contains('is-opened'), sign: sign(g), text: g.textContent.trim(), lids: [lid['chest:1a'], lid['chest:1b']], other: o && [o.classList.contains('is-opened'), sign(o)] }; });
    ok(at + ' an opened chest stands open and empty, ticked and labelled; a closed one does not', chest.opened && chest.sign === '\u2713' && /Opened/.test(chest.text) && chest.lids.join() === '8,0' && (!chest.other || (!chest.other[0] && chest.other[1] === '')), chest);
    ok(at + ' it pays once', await p.evaluate(() => { const c = chCoins(); return chOpenChest('chest:1a') === null && chCoins() === c; }));
    // names of the areas
    const names = await p.evaluate(async () => {
      const out = [];
      const op = (q) => { const e = document.querySelector(q); return e ? +getComputedStyle(e).opacity : null; };
      for (const k of [1, 0.6, 0.4, 0.3, 0.2]) { const a = chRegion('w1').areas[1]; chCentreOn(a, k, { instant: true }); await new Promise((r) => setTimeout(r, 480)); out.push([Math.round(chMapView.k * 100) / 100, op('.ch-area'), op('#ch-map-names')]); }
      return out;
    });
    ok(at + ' names of areas nearby, names of worlds further out, never both', names.every(([k, a, n]) => (k >= 0.34 ? a === 1 && n === 0 : a === 0 && n === 1)), names);
    ok(at + ' no signposts are left', await p.evaluate(() => !document.querySelector('.ch-sign') && [...document.querySelectorAll('.ch-area')].every((g) => !g.querySelector('rect, path') && getComputedStyle(g).pointerEvents === 'none')));
    const boxes = await p.evaluate(async () => {
      const bad = [];
      for (const R of chAtlas().regions.filter((x) => x.w)) {
        chCentreOn(R.areas[1], 0.5, { instant: true });
        await new Promise((r) => setTimeout(r, 60));
      }
      const names = [...document.querySelectorAll('.ch-area')].map((g) => [g.textContent, g.getBoundingClientRect()]);
      const nodes = [...document.querySelectorAll('[data-node], [data-boss], [data-chest], [data-key], [data-portal]')].map((g) => [g.dataset.node || g.dataset.boss || g.dataset.chest || g.dataset.key || g.dataset.portal, g.getBoundingClientRect()]);
      names.forEach(([t, r]) => nodes.forEach(([id, q]) => { const x = Math.min(r.right, q.right) - Math.max(r.left, q.left), y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (r.width && q.width && x > 4 && y > 4) bad.push([t, id, Math.round(x), Math.round(y)]); }));
      return { n: names.length, bad };
    });
    ok(at + ' no name covers a place', boxes.n >= 3 && boxes.bad.length === 0, boxes);
    // the first world has no doors
    const doors = await p.evaluate(() => { chSetDev(false); const w1 = chRegion('w1'); return { shown: document.querySelectorAll('[data-region="w1"] [data-key]').length, gates: (w1.gates || []).length, needs: chWorlds()[0].route.filter((id) => chLessonNeeds(chLesson(id)).some((r) => r.type === 'key')), later: chWorlds().slice(1).flatMap((w) => w.route).filter((id) => chLessonNeeds(chLesson(id)).some((r) => r.type === 'key')).length }; });
    ok(at + ' no locked doors in the first world, and the later ones are kept', doors.shown === 0 && doors.needs.length === 0 && doors.later > 0, doors);
    await p.close();
  }
  await b.close();
  console.log('errors', JSON.stringify(errors.slice(0, 3)), 'FAILS', fails);
  process.exit(fails || errors.length ? 1 : 0);
})();
