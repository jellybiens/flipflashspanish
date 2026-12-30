// The screen before the map: it stays until every picture is there, and never longer than it must.  npm test loading
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  let fails = 0;
  const errors = [], b = await chromium.launch({});
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(info)); };
  const open = async (pictures) => {
    const p = await (await b.newContext({ viewport: { width: 320, height: 568 } })).newPage();
    p.on('pageerror', (e) => errors.push(e.stack));
    if (pictures) await p.route(/assets\/maps\/.*\.webp/, pictures);
    await p.goto(URL);
    await p.evaluate(() => { window.cover = document.getElementById('ch-map-loading'); window.covered = () => !cover.hidden && !cover.classList.contains('is-done'); });
    return p;
  };
  const lifted = (p) => p.waitForFunction(() => !covered(), null, { timeout: 20000 });
  const slow = async () => {
    const p = await open(async (r) => { await new Promise((f) => setTimeout(f, 600 + Math.random() * 900)); await r.continue(); });
    await p.click('#step-home [data-mode=challenge]');
    let r = await p.evaluate(() => { const c = cover.getBoundingClientRect(), t = cover.querySelector('p').getBoundingClientRect(); return { on: covered(), all: c.width === innerWidth && c.height === innerHeight, fits: t.left >= 0 && t.right <= innerWidth, zoom: getComputedStyle(document.querySelector('.ch-map-zoom')).visibility }; });
    ok('the map is covered while its pictures are on their way', r.on && r.all && r.fits && r.zoom === 'hidden', r);
    await p.click('#ch-map-back');
    await p.click('[data-leave]');
    ok('one can go back meanwhile', await p.evaluate(() => !el.stepHome.hidden));
    await p.click('#step-home [data-mode=challenge]');
    ok('and is covered again the next time', await p.evaluate(() => covered()));
    await lifted(p);
    r = await p.evaluate(() => ({ lands: Object.values(chArtState), life: chLife.loaded(), open: chArt.stats().open, tiles: chArt.loaded() }));
    ok('then everything is there at once', r.lands.length && r.lands.every((s) => s === 'ready') && r.life.all > 20 && r.life.there === r.life.all && r.open === 0 && r.tiles.there === r.tiles.all, r);
    r = await p.evaluate(() => { chOpenMap(); return covered(); });
    ok('coming back to the map there is no waiting', !r, r);
    await p.context().close();
  };
  const none = async () => {
    const p = await open((r) => r.abort()), t = Date.now();
    await p.click('#step-home [data-mode=challenge]');
    await lifted(p);
    ok('without the pictures the map opens all the same', Date.now() - t < 6000 && (await p.evaluate(() => chArt.stats().tiles > 0)), Date.now() - t);
    await p.context().close();
  };
  await Promise.all([slow(), none()]);
  console.log('errors', errors, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errors.length ? 1 : 0;
})();
