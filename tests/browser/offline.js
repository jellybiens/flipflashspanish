// The installed app without a network: menus, Flashcards, the map and its pictures, a lesson, saving.  npm test offline
const { chromium } = require('playwright');
const { serve } = require('../support/app.cjs');
(async () => {
  const { url } = serve({ worker: true });
  const b = await chromium.launch({  }), ctx = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 3 }), p = await ctx.newPage();
  let fails = 0;
  const errs = [], asked = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('request', (q) => !q.url().startsWith(url) && !/^(blob|data):/.test(q.url()) && asked.push(q.url()));
  await p.goto(url); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(800);
  // the outfits after the pirate's are big and few wear them: a phone fetches one when it is first seen
  ok('an outfit is only fetched when it is worn', await p.evaluate(async () => {
    const sw = await (await fetch('sw.js')).text(), later = CH_OUTFITS.filter((o) => o.world > 2);
    return later.length === 8 && later.every((o) => !sw.includes(`${o.id}-man`) && !sw.includes(`${o.id}-woman`)) && sw.includes('pirate-woman');
  }));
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
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
