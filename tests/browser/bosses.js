// The new boss fights: only with the arcade lessons, each opens its own, in the clothes that are worn, and leaves nothing behind.  npm test bosses
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url, PICTURES = process.argv[2];
(async () => {
  let fails = 0;
  const errors = [], missing = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({});
  const p = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  p.on('pageerror', (e) => errors.push(e.stack));
  p.on('response', (r) => r.status() >= 400 && /bosses/.test(r.url()) && missing.push(r.url()));
  await p.goto(URL);
  // as a tap on the button of the panel
  const open = (id) => p.evaluate((id) => {
    chOpenMap();
    const go = document.createElement('button'); go.dataset.openBoss = id;
    document.getElementById('ch-sheet').append(go); go.click();
    document.querySelector(`[data-start-boss="${id}"]`).click();
  }, id);
  await p.evaluate(() => chSetDev(true));
  await open('wb3:w1');
  let r = await p.evaluate(() => ({ fight: !!document.querySelector('.ch-boss-fight'), plain: !chEl.screen.hidden && chState.meta.mode }));
  ok('without the arcade lessons a boss is as it was', !r.fight && r.plain === 'boss', r);
  await p.evaluate(() => { chExit(); chSetArcade(true); changeSetting('outfit', 'snow'); changeSetting('knight', 'woman'); });
  const before = await p.evaluate(() => JSON.stringify(chData));
  for (const [id, kind, name] of [['cp3:w1', 'mine', 'The old mine'], ['wb3:w1', 'dragon', 'The dragon'], ['cp3:w2', 'skull', 'Skull Island'], ['wb3:w2', 'kraken', 'The Kraken']]) {
    await open(id);
    const f = await (await p.waitForSelector('.ch-boss-fight iframe')).contentFrame();
    await f.waitForFunction(() => globalThis.bossDemo && bossDemo.game && !bossDemo.game.busy && bossDemo.game.words.length, null, { timeout: 30000 });
    if (PICTURES) await p.screenshot({ path: `${PICTURES}/boss-${kind}.png` });
    const s = await f.evaluate(async () => {
      const g = bossDemo.game, was = g.done; await bossDemo.hit(g.words.find((w) => w.text === bossDemo.plain(g.need[0])));
      return { kind: g.kind, title: document.getElementById('boss').textContent, moved: bossDemo.game.done > was, hearts: g.hearts, menu: !document.getElementById('menu').hidden, wide: document.documentElement.scrollWidth - innerWidth, back: document.getElementById('home').textContent, where: location.search };
    });
    ok(`${name} opens from the map, and a right word counts`, s.kind === kind && s.title === name && s.moved && s.hearts === 3 && !s.menu && s.wide <= 0 && /who=woman&outfit=snow/.test(s.where) && s.back === 'Back to the map', s);
    if (kind === 'dragon') await p.keyboard.press('Escape'); else await f.click('#leave');
    await p.waitForSelector('.ch-boss-fight', { state: 'detached' });
    r = await p.evaluate(() => ({ map: !document.getElementById('step-ch-map')?.hidden, left: document.querySelectorAll('iframe').length }));
    ok(`${name}: leaving goes back to the map`, r.map && !r.left, r);
  }
  ok('a fight on trial writes nothing into the journey', (await p.evaluate(() => JSON.stringify(chData))) === before);
  await open('wb3:w3');
  r = await p.evaluate(() => ({ fight: !!document.querySelector('.ch-boss-fight'), plain: chState.meta.mode }));
  ok('the other worlds keep their bosses', !r.fight && r.plain === 'boss', r);
  ok('no picture is missing and nothing broke', !missing.length && !errors.length, { missing, errors });
  await b.close();
  process.exit(fails ? 1 : 0);
})();
