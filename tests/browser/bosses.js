// The boss fights of Worlds 1 and 2: for everyone, each opens its own, a win counts once it is won, leaving or losing changes nothing.  npm test bosses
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
  // an ordinary player: everything before the dragon is done
  await p.evaluate(() => { chWorldById('w1').route.forEach((id) => (chData.lessons[id] = { done: true, count: 2 })); chData.opened['wb3:w1'] = true; chSave(); changeSetting('outfit', 'snow'); changeSetting('lang', 'es'); changeSetting('sounds', false); });
  const inside = async () => { const f = await (await p.waitForSelector('.ch-boss-fight iframe')).contentFrame(); await f.waitForFunction(() => globalThis.bossDemo && bossDemo.game && !bossDemo.game.busy && bossDemo.game.words.length, null, { timeout: 30000 }); return f; };
  const kept = () => p.evaluate(() => { const d = JSON.parse(localStorage.getItem('spanish-flashcards:challenge')); return { beaten: d.bosses['wb3:w1'] || null, coins: d.coins, w2: chWorldOpen(chWorldById('w2')), dev: chDev() }; });
  await open('wb3:w1');
  let f = await inside(), r = await f.evaluate(() => ({ where: location.search, name: document.getElementById('boss').textContent, sounds: document.getElementById('effects').getAttribute('aria-pressed'), other: document.getElementById('other').hidden }));
  ok('everyone gets the fight, as the knight, in the language and with the sounds of the app', /who=man&outfit=knight/.test(r.where) && r.name === 'El dragón' && r.sounds === 'false' && r.other, r);
  const was = await kept();
  await p.goBack(); await p.waitForSelector('.ch-boss-fight', { state: 'detached' });
  r = await p.evaluate(() => !document.getElementById('step-ch-map').hidden);
  ok('the back button leaves the fight for the map, and nothing was won', r && JSON.stringify(await kept()) === JSON.stringify(was) && !was.beaten && !was.w2, [r, was]);
  await open('wb3:w1'); f = await inside();
  await f.evaluate(async () => { bossDemo.pace = 6; const until = Date.now() + 90000; while (document.getElementById('done').hidden && Date.now() < until) { const g = bossDemo.game, w = !g.busy && g.words.find((x) => !x.gone && x.text === bossDemo.plain(g.need[g.done] || '')); if (w) await Promise.race([bossDemo.hit(w), new Promise((d) => setTimeout(d, 400))]); document.querySelectorAll('#words .tap.is-now, #words .mark').forEach((b) => b.click()); await new Promise((d) => setTimeout(d, 25)); } });
  r = { ...(await kept()), says: await f.evaluate(() => document.getElementById('done').textContent) };
  ok('a win is kept at once, pays the coins of a boss and opens the next world', r.beaten && r.beaten.count === 1 && r.coins === was.coins + 250 && r.w2 && !r.dev && /\+250/.test(r.says) && /polvo/.test(r.says), r);
  await f.click('#home'); await p.waitForSelector('.ch-boss-fight', { state: 'detached' });
  await p.route('**/assets/bosses/index.html*', (x) => x.abort());
  await open('wb3:w1'); await p.waitForFunction(() => !chEl.screen.hidden, null, { timeout: 10000 });
  r = await p.evaluate(() => ({ fight: !!document.querySelector('.ch-boss-fight'), plain: chState.meta.mode }));
  ok('without its page the plain boss comes instead', !r.fight && r.plain === 'boss', r);
  await p.unroute('**/assets/bosses/index.html*');
  await p.evaluate(() => { chExit(); changeSetting('lang', 'en'); changeSetting('sounds', true); chSetDev(true); chSetArcade(true); changeSetting('knight', 'woman'); });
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
  ok('a fight that is left writes nothing into the journey', (await p.evaluate(() => JSON.stringify(chData))) === before, [before.length, await p.evaluate((b) => { const o = JSON.parse(b); return Object.keys(chData).filter((k) => JSON.stringify(chData[k]) !== JSON.stringify(o[k])).map((k) => [k, o[k], chData[k]]); }, before)]);
  await open('wb3:w3');
  r = await p.evaluate(() => ({ fight: !!document.querySelector('.ch-boss-fight'), plain: chState.meta.mode }));
  ok('the other worlds keep their bosses', !r.fight && r.plain === 'boss', r);
  ok('no picture is missing and nothing broke', !missing.length && !errors.length, { missing, errors });
  await b.close();
  process.exit(fails ? 1 : 0);
})();
