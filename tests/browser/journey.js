// The adventure as one journey: it opens on the map, holds every kind of lesson, and older saves carry over.  npm test journey
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const KEY = 'spanish-flashcards:challenge';
(async () => {
  const b = await chromium.launch({  });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  // a page with this saved progress
  const open = async (save) => {
    const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL);
    if (save) { await p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)]); await p.reload(); }
    return p;
  };
  let p = await open();

  // straight to the map, and back
  const at = () => p.evaluate(() => (!el.challengeScreen.hidden ? 'lesson' : !el.stepChMap.hidden ? 'map' + (chMapEls.sheet.hidden ? '' : '+panel') : !el.stepChShop.hidden ? 'shop' : !el.stepHome.hidden ? 'home' : 'other'));
  await p.click('#step-home [data-mode=challenge]'); await p.waitForTimeout(500);
  ok('Adventure opens the map at once', (await at()) === 'map' && !(await p.$('#step-challenge, #step-ch-path')), await at());
  await p.click('#ch-map-shop'); await p.waitForTimeout(150); ok('shop', (await at()) === 'shop'); await p.goBack(); await p.waitForTimeout(250); ok('back to the map', (await at()) === 'map', await at());
  await p.goBack(); await p.waitForTimeout(400); ok('back asks before leaving', (await at()) === 'map+panel', await at());
  await p.click('[data-leave]'); await p.waitForTimeout(300); ok('and leads to the main menu', (await at()) === 'home', await at());

  // the curriculum
  const c = await p.evaluate(() => {
    const { order, lessons, worlds } = chCurriculum(), L = order.map((i) => lessons[i]);
    // Side trips and the locked first world may meet a word again; the required lessons after it hardly ever do.
    const met = L.filter((l) => l.kind === 'words' && !l.optional && l.world !== 'w1').flatMap((l) => chLessonCats(l).flatMap((x) => x.cat.items.map((i) => `${x.deck}.${x.cat.key}.${i.id}`)));
    const cats = L.flatMap((l) => [...(l.kind === 'words' ? l.cats : []), ...(l.core ? l.core.cats : [])].map((x) => x.slice(0, 2).join('.')));
    const all = ['nouns', 'adjectives', 'grammar'].flatMap((d) => chCategories(d).map((x) => `${d}.${x.key}`));
    const pos = Object.fromEntries(order.map((i, n) => [i, n]));
    return {
      kinds: L.reduce((a, l) => ((a[l.kind] = (a[l.kind] || 0) + 1), a), {}),
      missing: all.filter((x) => !cats.includes(x)), twice: met.filter((x, i) => met.indexOf(x) !== i),
      groups: L.filter((l) => l.kind === 'verbs').map((l) => l.group).join(),
      dangling: L.flatMap((l) => l.after.filter((a) => !lessons[a] || lessons[a].world !== l.world)),
      loops: L.filter((l) => chBefore(l).includes(l.id)).map((l) => l.id),
      early: L.filter((l) => !l.optional && l.tenses.flatMap((t) => CH_PROG.tenses[t].keys).some((k) => CH_PROG.keys[k].earnedBy.some((e) => pos[e] > pos[l.id]))).map((l) => l.id),
      names: L.filter((l) => !l.en || !l.es || !l.obj.en || !l.obj.es).map((l) => l.id),
      perWorld: worlds.map((w) => [w.route, w.side].map((x) => x.length).join('+')),
      mixed: worlds.filter((w) => !['verbs', 'words', 'mix'].every((k) => w.route.some((i) => lessons[i].kind === k))).map((w) => w.id),
    };
  });
  ok('every noun, adjective and grammar category is taught, and hardly a word in two required lessons', !c.missing.length && c.twice.length <= 6, c);
  ok('thirty combined lessons for infinitives and Present', c.groups === Array.from({ length: 30 }, (_, i) => i + 1).join(), c.groups);
  ok('every world has verbs, words, grammar and integrated lessons', !c.mixed.length, `${JSON.stringify(c.kinds)} per world ${c.perWorld.join(' ')}`);
  ok('the graph is sound: no gaps, no loops, keys come first, names in both languages', !c.dangling.length && !c.loops.length && !c.early.length && !c.names.length, c);

  // every lesson can be played to the end, and is then complete (verb and word lessons after their sessions)
  const run = JSON.parse(await p.evaluate(() => {
    chSetDev(true); const bad = [], len = {};
    for (const id of chCurriculum().order) {
      let n = 0, rounds = 0;
      while (!chLessonDone(id) && rounds < 6) {
        const m = chOpenLesson(id), x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect }, {}); rounds++; s.fallback = x.fallback;
        if (!x.items.length || x.items.length > (chLesson(id).kind === 'cut' ? 25 : 20) || new Set(x.items.map((i) => i.id)).size !== x.items.length) bad.push([id, 'session', x.items.length]);
        while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; n++; if (q.tiles.length < 3) bad.push([id, 'tiles', q.prompt]); CH._resolve(s, q, true); }
        m.onFinish(s, true, {}); if (!isFinite(m.result.coins) || !isFinite(m.result.xp)) bad.push([id, 'reward']);
      }
      if (!chLessonDone(id)) bad.push([id, 'never complete']);
      const k = chLesson(id).kind; len[k] = [Math.min(n, (len[k] || [99])[0]), Math.max(n, (len[k] || [0, 0])[1])];
    }
    chSetDev(false);
    return JSON.stringify({ bad: bad.slice(0, 9), len });
  }));
  ok('every lesson can be finished', !run.bad.length, run.bad.length ? run : `questions until complete ${JSON.stringify(run.len)}`);
  const v = await p.evaluate(() => { const l = chLesson('verbs:2'); chSetDev(true); const x = chOpenLesson('verbs:2').makeSession().items; chSetDev(false); return [x.length, x.filter((i) => i.kind === 'infinitive').length, chLessonIds(l).length]; });
  ok('a combined lesson starts with all five infinitives and goes on with their forms', v[0] === 10 && v[1] === 5 && v[2] === 35, v);
  const it = await p.evaluate(() => { const row = chVerbRows().find((r) => r[0] === 'costar'), x = chSelItems('presente', [row], chVerbRows(), [])[2]; x.dir = 'es2en'; const q = CH.nextQuestion(CH.createSession([x], [], {})); return [q.prompt, q.accepted[0].join(' '), chCurriculum().order.filter((id) => /^verbs:/.test(id)).flatMap((id) => chLessonIds(chLesson(id))).filter((i) => /costar/.test(i)).length]; });
  ok('"cuesta" is "it costs", and nobody has to say "yo cuesto"', it.join() === 'cuesta,it costs,3', it);
  await p.context().close();

  // saves from before the road divided (version 4)
  p = await open();
  // an older save: the ten worlds share no road with it, so the journey starts anew with its coins and items
  const older = { version: 7, firstDone: true, coins: 210, xp: { presente: 900 }, inv: { potion: 1, skip: 2 }, bosses: { 'wb3:w1': { defeated: true, count: 1 } }, mastered: {}, tips: {}, lessons: { 'verbs:1': { done: true, count: 2 }, 'pres-reg': { done: true, count: 1 } }, decks: {} };
  await p.context().close();
  p = await open(older);
  const look = () => p.evaluate((key) => { chOpenMap(); return { version: JSON.parse(localStorage.getItem(key)).version, coins: chCoins(), inv: [chInv('potion'), chInv('skip')].join(), done: chCompletedCount(), w2: chWorldOpen(chWorldById('w2')), next: chWorld.currentId, backup: localStorage.getItem('spanish-flashcards:challenge-backup-v8') }; }, KEY);
  const m = await look();
  ok('an older save starts the new journey with its coins and items', m.coins === 210 && m.inv === '1,2' && m.done === 0 && !m.w2 && m.next === 'words:subject', m);
  ok('the old save is kept aside as it was', JSON.parse(m.backup).version === 7 && JSON.parse(m.backup).lessons['pres-reg'].done, m.backup);
  await p.evaluate(() => { chMapEls.step.hidden = true; }); await p.reload(); await p.click('#step-home [data-mode=challenge]'); await p.waitForSelector('#ch-sheet:not([hidden]) h3', { timeout: 4000 }); const hello = await p.innerText('#ch-sheet');
  ok('the map greets them once and says what was kept', /ten worlds/i.test(hello) && /coins/.test(hello), hello);
  await p.click('#ch-sheet .primary-button'); await p.reload(); await p.click('#step-home [data-mode=challenge]'); await p.waitForTimeout(1200); { const t = await p.evaluate(() => (chMapEls.sheet.hidden ? '' : chMapEls.sheet.innerText)); ok('and not again', !t, t); }
  await p.reload(); const m2 = await look(); ok('opening the app again changes nothing', m2.version === 9 && m2.coins === 210 && m2.backup === m.backup, m2);
  // from there to the very end, always taking what the map suggests
  const walk = () => p.evaluate(() => {
    let steps = 0, stuck = null; const seen = [];
    const play = (m) => { const x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect }, { mode: m.mode }); s.fallback = x.fallback; while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } m.onFinish(s, true, { secondsLeft: 30 }); };
    while (steps++ < 1200) { renderChMap(); const id = chWorld.currentId, b = chBossById(id); if (b && b.defeated) break; const m = b ? (b.appears ? chOpenBoss(b) : null) : chOpenLesson(id); if (!m) { stuck = id; break; } play(m); if (seen[seen.length - 1] !== id) seen.push(id); }
    const w = chWorlds().map(chWorldInfo); return { steps, stuck, won: w.filter((x) => x.final.defeated).length, done: w.every((x) => x.reqDone), first: seen.slice(0, 3), keys: Object.keys(CH_PROG.keys).every(chKeyEarned), optional: w.reduce((n, x) => n + x.optionalDone, 0) };
  });
  let far = await walk(); ok('an older save can be played to the last boss, one step after the other', !far.stuck && far.won === 10, far);
  await p.context().close();
  p = await open(); far = await walk(); ok('so can a new game, without a single side trip', !far.stuck && far.won === 10 && far.done && !far.keys && far.optional === 0, far);
  // one road at every fork was enough; the lessons of the others are still there, and with them come all the keys
  far = await p.evaluate(() => {
    const left = chWorlds().flatMap((w) => w.route).filter((i) => !chLessonDone(i)), shut = left.filter((i) => chLessonStatus(i).state !== 'available');
    left.forEach((id) => { for (let n = 0; n < 6 && !chLessonDone(id); n++) { const m = chOpenLesson(id), x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect }, { mode: m.mode }); s.fallback = x.fallback; while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } m.onFinish(s, true, {}); } });
    return { left: left.length, shut, open: left.filter((i) => !chLessonDone(i)), keys: Object.keys(CH_PROG.keys).every(chKeyEarned) };
  });
  ok('the roads left aside can all be played afterwards, and complete the keys', far.left > 20 && !far.shut.length && !far.open.length && far.keys, far); await p.context().close();
  p = await open(); ok('a new player has no backup and starts at the first lesson', await p.evaluate(() => { chOpenMap(); return !localStorage.getItem('spanish-flashcards:challenge-backup-v4') && chWorld.currentId === chCurriculum().order[0] && chCurriculum().order.filter((i) => chLessonStatus(i).state !== 'locked').length === 1; }));
  for (const [n, raw] of [['broken', '{"version":4,"decks":'], ['odd', '{"version":4,"decks":{"verbs":{"done":{"inf:1":"x"}},"nouns":7},"coins":-4,"bosses":[]}']]) { const ctx = await b.newContext(); await ctx.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, raw]); const q = await ctx.newPage(); const e = []; q.on('pageerror', (x) => e.push(x.message)); await q.goto(URL); ok(`${n} data: the adventure still opens`, await q.evaluate(() => { chOpenMap(); return !!chWorld.currentId && chCoins() === 0; }) && !e.length, e); await ctx.close(); }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
