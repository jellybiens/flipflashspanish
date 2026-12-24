// The installed app without a network: menus, Flashcards, the map and its pictures, a lesson, saving.  node tests/offline.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(root, q.url.split('?')[0] === '/' ? 'index.html' : path.normalize(q.url.split('?')[0]));
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(d); });
  }).listen(0);
  const url = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), ctx = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 3 }), p = await ctx.newPage();
  let fails = 0;
  const errs = [], asked = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('request', (q) => !q.url().startsWith(url) && !/^(blob|data):/.test(q.url()) && asked.push(q.url()));
  await p.goto(url); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(800);
  await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(500);
  ok('the app opens without a network', await p.evaluate(() => !el.stepHome.hidden));
  await p.click('#step-home [data-mode=challenge]');
  const m = await p.evaluate(async () => { const t = performance.now(); while ((!chArt.stats().tiles || chArt.stats().open) && performance.now() - t < 6000) await new Promise(requestAnimationFrame); return Object.assign(chArt.stats(), { ms: Math.round(performance.now() - t) }); });
  ok('the map and all its pictures', m.tiles > 5 && m.open === 0, `${m.tiles} tiles after ${m.ms} ms`);
  const l = await p.evaluate(() => { const meta = chOpenLesson(chCurriculum().order[0]), x = meta.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: meta.onCorrect }); while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } meta.onFinish(s, true, {}); return chCoins(); });
  await p.reload(); ok('a lesson is played and saved', l > 0 && (await p.evaluate(() => chCoins())) === l, l);
  await p.click('#step-home [data-mode=flashcards]'); ok('Flashcards', await p.evaluate(() => !el.stepCategory.hidden));
  ok('nothing is fetched from elsewhere, except the optional theme fonts', asked.every((u) => /fonts\.(googleapis|gstatic)\.com/.test(u)), asked);
  console.log('errors', errs, 'FAILS', fails);
  await b.close(); server.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
