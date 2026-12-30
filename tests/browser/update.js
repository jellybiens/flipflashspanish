// Installed phones get the new version: from the last single-page version and from the version now live, with their
// progress, offline afterwards, and never half an update.  npm test update
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { serve } = require('../support/app.cjs');
const repo = path.resolve(__dirname, '../..'), next = path.join(repo, 'dist-test');
const LAST_SINGLE_PAGE = '41b9baa'; // the last release that was one big index.html (cache flashcards-v60)
(async () => {
  let fails = 0;
  const errs = [], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ffs-'));
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
  const release = (ref) => {
    const dir = path.join(tmp, ref), tar = `${dir}.tar`;
    fs.mkdirSync(dir);
    const files = execFileSync('git', ['ls-tree', '--name-only', ref], { cwd: repo, encoding: 'utf8' }).split('\n').filter((f) => ['index.html', 'sw.js', 'manifest.json', 'icons', 'assets', 'app'].includes(f));
    execFileSync('git', ['archive', '-o', tar, ref, ...files], { cwd: repo });
    execFileSync('tar', ['-xf', tar, '-C', dir]);
    return dir;
  };
  const SAVE = { words: null, progress: null, menu: null, settings: { mode: 'dark', theme: 'pirate', lang: 'es', sounds: false, haptics: false } };
  const b = await chromium.launch();
  const map = (p) => p.evaluate(async () => { document.querySelector('#step-home [data-mode=challenge]').click(); const t = performance.now(); while (document.querySelectorAll('#ch-map canvas, .ch-map canvas, canvas').length < 5 && performance.now() - t < 8000) await new Promise(requestAnimationFrame); return document.querySelectorAll('canvas').length; });
  for (const [name, ref] of [['the last single-page version', LAST_SINGLE_PAGE], ['the version in the last commit', 'HEAD']]) {
    const old = release(ref);
    let dir = old, down = null;
    const { url } = serve({ dir: () => dir, worker: true, block: (f) => down && down.test(f) });
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 } }), p = await ctx.newPage();
    await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
    p.on('pageerror', (e) => errs.push(`${name}: ${e.message}`));
    const caches_ = () => p.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('flashcards-')));
    const page = async () => (await p.content()).length;
    await p.goto(url);
    await p.waitForFunction(() => navigator.serviceWorker.controller); await p.waitForTimeout(600);
    const was = await caches_();
    await p.evaluate((s) => { localStorage.setItem('spanish-flashcards:settings', JSON.stringify(s.settings)); localStorage.setItem('someone-else', 'x'); caches.open('someone-else'); }, SAVE);
    await p.reload(); // play a little in the old version, by hand
    await p.evaluate(() => { document.querySelector('#step-home [data-mode=flashcards]').click(); document.querySelector('#step-category .option-card').click(); document.querySelector('#go-button').click(); });
    for (let i = 0; i < 3; i++) { await p.keyboard.press('Space'); await p.waitForTimeout(500); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(700); }
    const saved = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
    ok(`${name}: it runs, is installed and saves`, was.length === 1 && saved.length > 200, [was, saved.length]);

    // the new version arrives on the next start
    dir = next;
    await p.reload(); await p.waitForTimeout(300);
    ok(`${name}: the next start shows the new version`, await p.evaluate(() => document.querySelectorAll('script[src*="app/"]').length === 1 && globalThis.chOpenMap !== undefined), await page());
    // The kept pictures of the version before must not be shown in place of the new ones: a new picture has a new address.
    const art = JSON.parse(/const ART = (\[.*?\]);/.exec(fs.readFileSync(path.join(next, 'sw.js'), 'utf8'))[1]), some = art.filter((u) => /pirate|base/.test(u)).slice(0, 40);
    const sizes = await p.evaluate((l) => Promise.all(l.map(async (u) => (await (await fetch(u)).arrayBuffer()).byteLength)), some);
    ok(`${name}: the pictures are the new ones at once, each with an address of its own`, art.length > 100 && art.every((u) => /\?v=[0-9a-f]{8}$/.test(u)) && some.every((u, i) => fs.statSync(path.join(next, u.split('?')[0])).size === sizes[i]), [art.length, some.length]);
    // The one thing an update changes: seven verbs had a wrong meaning in the saved list.
    const right = [['llamar', 'to be called', 'to call'], ['conocer', 'to meet up', 'to know / to meet'], ['tirar', 'to pull', 'to throw / to pull'],
      ['ser', 'to be (always)', 'to be (what or who)'], ['estar', 'to be (temporal)', 'to be (how or where)'], ['informar', 'to report', 'to inform / to report'], ['establecer', 'to set', 'to establish / to set up']];
    const kept = JSON.stringify(JSON.parse(saved).map(([k, v]) => [k, k === 'spanish-flashcards:words' ? right.reduce((t, [es, was, now]) => t.replace(`["${es}","${was}"`, `["${es}","${now}"`), v) : v]));
    // The word list also gains the words and verbs added since; everything else is the same to the letter.
    const WORDS = 'spanish-flashcards:words', after = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
    const rest = (s) => JSON.stringify(JSON.parse(s).filter(([k]) => k !== WORDS)), list = (s) => JSON.parse(JSON.parse(s).find(([k]) => k === WORDS)[1]);
    const had = list(kept), has = list(after), pairs = (d) => Object.keys(d).filter((k) => /Categories$/.test(k)).flatMap((k) => d[k].flatMap((c) => Object.values(c).filter(Array.isArray).flat().map((w) => `${k}|${w[1]}`)));
    const gone = [...had.verbs.filter((v) => !has.verbs.some((x) => JSON.stringify(x) === JSON.stringify(v))).map((v) => v.join()), ...pairs(had).filter((w) => !pairs(has).includes(w))];
    ok(`${name}: progress and settings are as they were`, rest(after) === rest(kept) && (await p.evaluate(() => document.documentElement.dataset.theme)) === 'pirate', [rest(after).slice(0, 400), rest(kept).slice(0, 400)]);
    ok(`${name}: no word is lost, and all of today’s are there`, !gone.length && pairs(had).length > 500 && pairs(has).length >= pairs(had).length && has.verbs.length === 191, [gone, pairs(had).length, pairs(has).length, has.verbs.length]);
    for (let i = 0; i < 60; i++) { const k = await caches_(); if (k.length === 1 && k[0] !== was[0]) break; await p.waitForTimeout(150); }
    const now = await caches_();
    ok(`${name}: the old copy is cleared, other sites' data is not`, now.length === 1 && now[0] !== was[0] && (await p.evaluate(async () => (await caches.has('someone-else')) && localStorage.getItem('someone-else') === 'x')), now);
    let loads = 0; p.on('load', () => loads++); await p.waitForTimeout(1200);
    ok(`${name}: it does not reload by itself`, loads === 0, loads);
    await ctx.setOffline(true); down = /./; await p.reload(); await p.waitForTimeout(300);
    ok(`${name}: it starts without a network, with the map`, (await map(p)) > 4);
    ok(`${name}: the painted picture is there too`, await p.evaluate(async () => { const t = performance.now(); while (chArtState.w1 !== 'ready' && performance.now() - t < 6000) await new Promise(requestAnimationFrame); return chArtState.w1; }) === 'ready');
    await ctx.close();
  }

  // a connection that drops in the middle of an update
  const half = path.join(tmp, 'half');
  fs.cpSync(next, half, { recursive: true });
  const js = fs.readdirSync(path.join(half, 'app')).find((f) => f.endsWith('.js'));
  fs.renameSync(path.join(half, 'app', js), path.join(half, 'app', 'index-newer000.js'));
  for (const f of ['index.html', 'sw.js']) fs.writeFileSync(path.join(half, f), fs.readFileSync(path.join(half, f), 'utf8').replaceAll(js, 'index-newer000.js').replace(/'flashcards-' \+ '\w+'/, "'flashcards-newer'"));
  let dir = next, down = null;
  const { url } = serve({ dir: () => dir, worker: true, block: (f) => down && down.test(f) });
  const ctx = await b.newContext(), p = await ctx.newPage(), src = () => p.evaluate(() => document.querySelector('script[src*="app/"]').getAttribute('src'));
  p.on('pageerror', (e) => errs.push(`half: ${e.message}`));
  await p.goto(url); await p.waitForFunction(() => navigator.serviceWorker.controller); await p.waitForTimeout(500);
  const first = await src();
  dir = half; down = /newer000/;
  await p.reload(); await p.waitForTimeout(500);
  ok('when the new files do not all arrive, the version on the phone starts', (await src()) === first && (await p.evaluate(() => typeof chOpenMap)) === 'function', await src());
  down = null;
  await p.reload(); await p.waitForTimeout(500);
  ok('and the next start brings the new version', /newer000/.test(await src()) && (await p.evaluate(() => typeof chOpenMap)) === 'function', await src());
  down = /^\/(index\.html)?$/; // the site answers with an error page
  await p.reload(); await p.waitForTimeout(300);
  ok('an error page from the server never takes the place of the app', (await p.evaluate(() => typeof chOpenMap)) === 'function');
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(fails || errs.length ? 1 : 0);
})();
