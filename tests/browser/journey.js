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
    const cats = L.filter((l) => l.kind === 'words').flatMap((l) => l.cats.map((x) => x.join('.')));
    const all = ['nouns', 'adjectives', 'grammar'].flatMap((d) => chCategories(d).map((x) => `${d}.${x.key}`));
    const pos = Object.fromEntries(order.map((i, n) => [i, n]));
    return {
      kinds: L.reduce((a, l) => ((a[l.kind] = (a[l.kind] || 0) + 1), a), {}),
      missing: all.filter((x) => !cats.includes(x)), twice: cats.filter((x, i) => cats.indexOf(x) !== i),
      groups: L.filter((l) => l.kind === 'verbs').map((l) => l.group).join(),
      dangling: L.flatMap((l) => l.after.filter((a) => !lessons[a] || lessons[a].world !== l.world)),
      loops: L.filter((l) => chBefore(l).includes(l.id)).map((l) => l.id),
      early: L.filter((l) => !l.optional && l.tenses.flatMap((t) => CH_PROG.tenses[t].keys).some((k) => CH_PROG.keys[k].earnedBy.some((e) => pos[e] > pos[l.id]))).map((l) => l.id),
      names: L.filter((l) => !l.en || !l.es || !l.obj.en || !l.obj.es).map((l) => l.id),
      perWorld: worlds.map((w) => [w.route, w.side].map((x) => x.length).join('+')),
      mixed: worlds.filter((w) => !['verbs', 'words', 'mix'].every((k) => w.route.some((i) => lessons[i].kind === k))).map((w) => w.id),
    };
  });
  ok('every noun, adjective and grammar category is taught exactly once', !c.missing.length && !c.twice.length, c);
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
  const base = await p.evaluate(() => {
    // the groups as they were then
    const old = [...new Set(CH_VERB_RANK_V5.concat(verbs.map((r) => r[0])))], chGroupRows = (g) => old.slice((g - 1) * 5, g * 5).map((v) => verbs.find((r) => r[0] === v));
    const ids = (g, inf, pres) => ({ [`inf:${g}`]: inf ? chGroupRows(g).map((r) => `inf:${r[0]}`) : [], [`presente:${g}`]: pres ? chGroupRows(g).flatMap((r) => [0, 1, 2, 3, 4, 5].map((i) => `presente:${r[0]}:${i}`)).slice(0, pres) : [] });
    const cat = (d, k, n) => chCategories(d).find((x) => x.key === k).items.slice(0, n).map((i) => i.id);
    const start = { version: 4, coins: 210, xp: { presente: 900, inf: 40 }, inv: { potion: 1, skip: 2 }, bosses: {}, mastered: {}, tips: {}, lessons: {}, best: { verbs: 12 }, keys: {}, decks: { verbs: { done: {} }, nouns: { done: { family: cat('nouns', 'family', 99), food: cat('nouns', 'food', 5) } } } };
    const mid = JSON.parse(JSON.stringify(start));
    [1, 2, 3, 4, 5].forEach((g) => Object.assign(mid.decks.verbs.done, ids(g, true, 30)));
    Object.assign(mid.decks.verbs.done, ids(6, true, 11));
    ['pres-reg', 'prog-reg'].forEach((i) => (mid.lessons[i] = { done: true, count: 1 }));
    mid.bosses['wb3:w1'] = { defeated: true, count: 1 }; mid.mastered = { 'inf:2': true, 'presente:2': true, 'inf:3': true };
    return { mid, start };
  });
  await p.context().close();
  p = await open(base.mid);
  const look = () => p.evaluate((key) => { chOpenMap(); const st = (i) => chLessonStatus(i).state, d = JSON.parse(localStorage.getItem(key)); return { answers: chKnown().size,
    verbs: [1, 2, 3, 4, 5, 6, 7].map((g) => st(`verbs:${g}`)).join(), six: chLessonProgress(chLesson('verbs:6')).done, family: st('words:family'), food: chLessonProgress(chLesson('words:food')).done, tenses: ['pres-reg', 'prog-reg', 'pret-reg'].map(st).join(),
    keys: Object.keys(CH_PROG.keys).filter(chKeyEarned).join(), coins: chCoins(), xp: chXp('presente'), inv: [chInv('potion'), chInv('skip')].join(), w2: chWorldOpen(chWorldById('w2')), w3: chWorldOpen(chWorldById('w3')), next: chWorld.currentId, mastered: ['verbs:2', 'verbs:3'].map((i) => chLessonStatus(i).mastered).join(), version: d.version, backup: JSON.parse(localStorage.getItem('spanish-flashcards:challenge-backup-v4')).version, best: chData.best.verbs }; }, KEY);
  const m = await look();
  ok('finished pairs become finished lessons; half a pair keeps its answers but is not made up', m.verbs === 'complete,complete,complete,complete,complete,available,locked' && m.six > 4 && m.answers === 191, m);
  ok('word categories count, whole and in part', m.family === 'complete' && m.food === 5, m);
  ok('tense lessons, keys, coins, XP, items, streak and mastery stay', m.tenses === 'complete,complete,locked' && m.keys === 'foundation' && m.coins === 210 && m.xp === 900 && m.inv === '1,2' && m.mastered === 'true,false' && m.best === 12, m);
  ok('the world that was open is where the journey goes on', m.w2 && !m.w3 && /^(words:possessives|verbs:6|pret-reg)$/.test(m.next), m.next);
  ok('the old save is kept aside', m.version === 6 && m.backup === 4, m);
  await p.evaluate(() => { chMapEls.step.hidden = true; }); await p.reload(); await p.click('#step-home [data-mode=challenge]'); await p.waitForSelector('#ch-sheet:not([hidden]) h3', { timeout: 4000 }); const hello = await p.innerText('#ch-sheet');
  ok('the map greets them once and says what was kept', /has grown/.test(hello) && /\b\d+ finished lessons, 210 coins/.test(hello) && /Pirate/.test(hello), hello);
  await p.click('#ch-sheet .primary-button'); await p.reload(); await p.click('#step-home [data-mode=challenge]'); await p.waitForTimeout(1200); { const t = await p.evaluate(() => (chMapEls.sheet.hidden ? '' : chMapEls.sheet.innerText)); ok('and not again', !t, t); }
  await p.reload(); const m2 = await look(); ok('opening the app again changes nothing', JSON.stringify(m) === JSON.stringify(m2), m2);
  // from there to the very end, always taking what the map suggests
  const walk = () => p.evaluate(() => {
    let steps = 0, stuck = null; const seen = [];
    const play = (m) => { const x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect }, { mode: m.mode }); s.fallback = x.fallback; while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } m.onFinish(s, true, { secondsLeft: 30 }); };
    while (steps++ < 900) { renderChMap(); const id = chWorld.currentId, b = chBossById(id); if (b && b.defeated) break; const m = b ? (b.appears ? chOpenBoss(b) : null) : chOpenLesson(id); if (!m) { stuck = id; break; } play(m); if (seen[seen.length - 1] !== id) seen.push(id); }
    const w = chWorlds().map(chWorldInfo); return { steps, stuck, won: w.filter((x) => x.final.defeated).length, done: w.every((x) => x.reqDone), first: seen.slice(0, 3), keys: Object.keys(CH_PROG.keys).every(chKeyEarned), optional: w.reduce((n, x) => n + x.optionalDone, 0) };
  });
  let far = await walk(); ok('an older save can be played to the last boss, one step after the other', !far.stuck && far.won === 8, far);
  await p.context().close();
  p = await open(); far = await walk(); ok('so can a new game, without a single side trip', !far.stuck && far.won === 8 && far.done && !far.keys && far.optional === 0, far);
  // one road at every fork was enough; the lessons of the others are still there, and with them come all the keys
  far = await p.evaluate(() => {
    const left = chWorlds().flatMap((w) => w.route).filter((i) => !chLessonDone(i)), shut = left.filter((i) => chLessonStatus(i).state !== 'available');
    left.forEach((id) => { for (let n = 0; n < 6 && !chLessonDone(id); n++) { const m = chOpenLesson(id), x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect }, { mode: m.mode }); s.fallback = x.fallback; while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } m.onFinish(s, true, {}); } });
    return { left: left.length, shut, open: left.filter((i) => !chLessonDone(i)), keys: Object.keys(CH_PROG.keys).every(chKeyEarned) };
  });
  ok('the roads left aside can all be played afterwards, and complete the keys', far.left > 30 && !far.shut.length && !far.open.length && far.keys, far); await p.context().close();
  p = await open(); ok('a new player has no backup and starts at the first lesson', await p.evaluate(() => { chOpenMap(); return !localStorage.getItem('spanish-flashcards:challenge-backup-v4') && chWorld.currentId === chCurriculum().order[0] && chCurriculum().order.filter((i) => chLessonStatus(i).state !== 'locked').length === 1; }));
  for (const [n, raw] of [['broken', '{"version":4,"decks":'], ['odd', '{"version":4,"decks":{"verbs":{"done":{"inf:1":"x"}},"nouns":7},"coins":-4,"bosses":[]}']]) { const ctx = await b.newContext(); await ctx.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, raw]); const q = await ctx.newPage(); const e = []; q.on('pageerror', (x) => e.push(x.message)); await q.goto(URL); ok(`${n} data: the adventure still opens`, await q.evaluate(() => { chOpenMap(); return !!chWorld.currentId && chCoins() === 0; }) && !e.length, e); await ctx.close(); }
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
