// The arcade lessons, on trial in Developer Mode: the switch, the layout, the scene.  npm test arcade
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({});
  const open = async (w = 390, h = 800, on = true, more = {}) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, ...more })).newPage();
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.goto(URL);
    if (on) await p.evaluate(() => { chSetDev(true); chSetArcade(true); chOpenMap(); });
    return p;
  };

  // the switch
  let p = await open(390, 800, false);
  let r = await p.evaluate(() => ({ hidden: document.getElementById('arcade-switch').hidden }));
  await p.click('#options-button'); await p.click('#dev-switch');
  r.shown = await p.isVisible('#arcade-switch'); r.off = await p.evaluate(() => { chOpenMap(); chStart(chOpenLesson('mix:1a')); const x = { arcade: chIsArcade(), scene: document.getElementById('ch-scene').hidden }; chExit(); showSetup(); return x; function showSetup() { document.getElementById('setup-back-button').click(); } });
  ok('the switch is only there in Developer Mode, and off at first', r.hidden && r.shown && !r.off.arcade && r.off.scene, r);
  await p.evaluate(() => chSetArcade(true)); await p.reload();
  r = await p.evaluate(() => { const on = document.getElementById('arcade-switch').getAttribute('aria-checked'); chOpenMap(); chStart(chOpenLesson('mix:1a')); const a = chIsArcade(); chExit(); chSetDev(false); chStart(chOpenLesson('words:subject')); const x = { on, a, plain: chIsArcade(), scene: document.getElementById('ch-scene').hidden, keys: Object.keys(localStorage).filter((k) => /arcade/.test(k)).length }; chExit(); return x; });
  ok('it is remembered, and without Developer Mode every lesson is as before', r.on === 'true' && r.a && !r.plain && r.scene && !r.keys, r);
  await p.context().close();

  // bosses and Time Attacks keep the plain screen
  p = await open();
  r = await p.evaluate(() => { const out = {}; for (const [k, m] of [['time', chOpenLesson('ta-pret')], ['boss', chOpenBoss(chBossById('wb3:w1'))], ['words', chOpenLesson('all-mix')], ['build', chOpenLesson('mix:1a')]]) { chStart(m); out[k] = [chIsArcade(), !document.getElementById('ch-scene').hidden, document.getElementById('challenge-screen').classList.contains('is-arcade')].join(); chExit(); } out.left = document.getElementById('ch-scene').innerHTML; return out; });
  ok('bosses and Time Attacks have no scene, all other lessons do', r.time === 'false,false,false' && r.boss === r.time && r.words === 'true,true,true' && r.build === r.words && r.left === '', r);
  await p.context().close();

  // the layout, with the longest questions there are
  for (const [w, h] of [[320, 568], [360, 640], [360, 740], [390, 800], [412, 850], [740, 360], [568, 320], [1280, 800]]) {
    p = await open(w, h);
    r = await p.evaluate(() => {
      chData.inv = { potion: 2, elimination: 1, skip: 30, time: 1 };
      const box = (id) => document.getElementById(id).getBoundingClientRect(), bad = [], roads = new Set(), tops = new Set(); let n = 0, rows = 99, covered = 0, off = 0, lone = 0; const gaps = [], tall = new Set();
      for (const id of ['mix:4b', 'mix:8b', 'cut:5a', 'words:subject', 'all-mix', 'pres-irr']) {
        chStart(chOpenLesson(id)); const s = chState.session; if (!chEl.tip.hidden) chCloseTip();
        s.lives = 2; chRenderTiles();
        for (let i = 0; i < 20; i++) {
          n++; chData.inv.skip = 5; s.q.built = s.answerMode === 'build' ? [] : s.q.built;
          const at = (when) => {
            const side = innerWidth > 560 && innerHeight <= 480;
            const road = box('ch-ground').top, knight = document.querySelector('.ar-knight').getBoundingClientRect(), act = document.querySelector('.ch-tile-actions').getBoundingClientRect(), ask = box('ch-prompt'), built = box('ch-built'), tiles = box('ch-tiles');
            roads.add(Math.round(road)); if (when === 'empty' && built.right > knight.left && knight.top < built.bottom - 4) covered++; tops.add(Math.round(act.top)); rows = Math.min(rows, (tiles.height + 8) / 46);
            if (act.bottom > innerHeight || (side ? tiles.right > act.left : tiles.bottom > act.top + 1) || built.bottom > tiles.top + 1 || built.bottom > road || ask.bottom > road || [...document.querySelectorAll('#ch-tiles .ch-tile:not(.is-removed)')][0].getBoundingClientRect().top < road + CH_CHALLENGES.gap.size[1] * chStage.k - 3 * chStage.k || (side ? ask.right > built.left : ask.bottom > built.top) || ask.top < box('ch-bar').bottom - 1 || document.documentElement.scrollWidth > innerWidth) bad.push([id, when, s.q.prompt, [road, ask.top, ask.bottom, built.top, built.bottom, tiles.top, tiles.bottom, act.top, act.bottom].map(Math.round).join()]);
          };
          [chEl.question, ...document.querySelectorAll('#ch-tiles .ch-tile')].forEach((e) => e.getAnimations().forEach((m) => m.finish())); // a word too long for its place has just been broken, and the others glide
          at('empty');
          {
            const rows = new Map(), area = box('ch-tiles'); document.querySelectorAll('#ch-tiles .ch-tile').forEach((e) => { const q = e.getBoundingClientRect(), y = Math.round(q.top); rows.set(y, [...(rows.get(y) || []), q]); });
            const all = [...rows.values()], len = (l) => l[l.length - 1].right - l[0].left;
            all.forEach((l) => { l.slice(1).forEach((q, j) => gaps.push(q.left - l[j].right)); off = Math.max(off, Math.abs((l[0].left + l[l.length - 1].right - area.left - area.right) / 2)); });
            if (all.length > 1 && Math.min(...all.map(len)) < 0.3 * Math.max(...all.map(len))) lone++;
            const a = document.querySelector('#ch-tiles .ch-tile').getBoundingClientRect(); tall.add(Math.round(a.height));
          }
          if (s.answerMode === 'build') { const used = new Set(); s.q.built = s.q.accepted[0].map((x) => s.q.tiles.find((t) => t.text === x && !used.has(t.id) && used.add(t.id)).id); chRenderTiles(); at('full'); s.q.built = []; chRenderTiles(); }
          document.querySelector('[data-item="skip"]').click();
          if (chState.session.status !== 'playing') break;
        }
        chExit();
      }
      chStart(chOpenLesson('mix:1a')); chState.session.lives = 2; chRenderTiles(); chEl.play.classList.remove('is-coming');
      const items = [...document.querySelectorAll('.ch-item')].map((e) => { const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return [q.width >= 43.5 && q.height >= 43.5, !!t && !!t.closest('.ch-item'), q.bottom <= innerHeight && q.top >= 0 && (q.bottom < box('ch-ground').top || (q.top >= box('ch-tiles').bottom && q.right <= box('ch-check').left))].join(); });
      document.querySelector('[data-item="potion"]').click(); const healed = chState.session.lives;
      chData.inv = {}; chRenderTiles(); const none = document.querySelectorAll('.ch-item:not(:disabled)').length, there = document.querySelectorAll('.ch-item').length;
      return { n, bad: bad.slice(0, 3), all: bad.length, roads: [...roads], covered, off, lone, tall: [...tall], gap: [Math.min(...gaps), Math.max(...gaps)], full: ['left', 'top', 'right', 'bottom'].map((k) => Math.round(box('ch-scene')[k])).join(), tops: tops.size, rows: Math.round(rows * 10) / 10, items, healed, none, there };
    });
    ok(`${w}x${h}: nothing overlaps or leaves the screen in ${r.n} questions, and the button never moves`, !r.all && r.tops === 1, r);
    ok(`${w}x${h}: the scene fills the screen and the road never moves (${r.roads} px)`, r.full === `0,0,${w},${h}` && r.roads.length === 1, r);
    ok(`${w}x${h}: the knight stands clear of the empty answer (${r.covered} of ${r.n} not), with room for two rows of words`, r.covered <= r.n * 0.05 && r.rows >= 1.9, r);
    ok(`${w}x${h}: the words stand in tidy rows, in the middle, neither crowded nor scattered`, r.off < 2 && r.gap[0] >= 5 && r.gap[1] <= 18.5 && r.lone <= r.n * 0.05, r);
    ok(`${w}x${h}: items are one tap away, big enough, and always there, also when one has none of them`, r.items.length === 3 && r.items.every((x) => x === 'true,true,true') && r.healed === 3 && r.none === 0 && r.there === 3, r);
    await p.context().close();
  }

  await b.close();
  console.log('errors', JSON.stringify(errors.slice(0, 3)), 'FAILS', fails);
  process.exit(fails || errors.length ? 1 : 0);
})();
