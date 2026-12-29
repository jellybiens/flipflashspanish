// The road that divides: two roads and a shortcut, its tries and price, bypassed lessons, side trips and treasure.  npm test roads
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const KEY = 'spanish-flashcards:challenge';
(async () => {
  const b = await chromium.launch({  });
  let fails = 0;
  const errs = [];
  const ok = (n, c, x) => { if (!c) fails++; console.log(c ? 'PASS' : 'FAIL', n, c ? (typeof x === 'string' ? x : '') : JSON.stringify(x)); };
  const open = async () => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(URL);
    await p.evaluate(() => { Object.keys(CH_S).filter((k) => /^tip/.test(k)).forEach((k) => (chData.tips[k] = true)); });
    await helpers(p);
    return p;
  };
  const helpers = (p) => p.evaluate(() => {
    // finish a lesson the honest way: its sessions, every answer right (or, for a loss, three wrong)
    window.play = (id, win = true) => {
      for (let round = 0; round < 6; round++) {
        const m = chOpenLesson(id); if (!m) return null;
        const x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect, onWrong: m.onWrong }, {});
        while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, win); }
        m.onFinish(s, s.status === 'won', {}); window.last = m.result;
        if (!win || chLessonDone(id)) return m.result;
      }
      return null;
    };
    window.st = (id) => { const x = chLessonStatus(id); return x.state + (x.bypassed ? '+bypassed' : ''); };
    window.wallet = () => ({ coins: chCoins(), xp: JSON.stringify(chData.xp), keys: Object.keys(CH_PROG.keys).filter(chKeyEarned).join(), mastered: JSON.stringify(chData.mastered), inv: JSON.stringify(chData.inv) });
    window.intro = () => ['words:subject', 'verbs:1', 'words:articles'].forEach((i) => play(i));
  });
  let p = await open();

  // the shape of every world
  const g = await p.evaluate(() => chWorlds().map((w) => ({ id: w.id, forks: w.forks.length, bad: w.forks.filter((f) => f.lanes.length < 2 || !chLesson(f.cut) || !chLesson(f.then[0]).after.length || chLesson(f.then[0]).after.join() !== f.lanes.map((l) => l[l.length - 1]).join()).length, mix: w.forks.every((f) => f.then.some((i) => chLesson(i).kind === 'mix')), ends: w.ends.map((e) => e.id.split(':')[0]).sort().join(), off: w.route.concat(w.cuts, w.side).length })));
  ok('every world: two forks with two roads, a shortcut, an integrated lesson, treasure and an optional boss', g.every((w) => w.forks === 2 && !w.bad && w.mix && w.ends === ({ w1: 'bonus,bonus,chest,chest,chest,cp3', w2: 'bonus,chest,chest,chest,cp3' }[w.id] || 'chest,chest,cp3')), g);

  // at the first fork
  let r = await p.evaluate(() => { const a = st('words:family'); intro(); return [a, st('words:family'), st('verbs:2'), st('cut:1a'), st('mix:1a'), chCutState('cut:1a')]; });
  ok('after the way in, both roads and the shortcut are open, the meeting point is not', r[0] === 'locked' && r[1] === 'available' && r[2] === 'available' && r[3] === 'available' && r[4] === 'locked' && r[5].left === 2 && r[5].price === 0, r);
  r = await p.evaluate(() => { const next = () => { chOpenMap(); return chWorld.currentId; }; play('verbs:2'); const half = [st('mix:1a'), next()]; play('words:basic'); return [half, st('mix:1a'), next(), st('words:family'), st('words:connectors'), chCutState('cut:1a')]; });
  ok('half a road is not enough, and the way goes on along it', r[0].join() === 'locked,words:basic', r);
  ok('one road is enough, whatever is left on the other', r[1] === 'available' && r[3] === 'available' && r[4] === 'locked', r);
  ok('and what comes next is the lesson furthest on, not the other road', r[2] === 'mix:1a', r);
  r[2] = r[5];
  ok('then the shortcut is free revision', r[2].revision && r[2].price === 0, r[2]);
  await p.context().close();

  // backwards: a lesson that is done opens the ones that lead into it, on the roads that were left aside. In every world.
  p = await open();
  r = await p.evaluate(() => {
    const done = (id) => (chData.lessons[id] = { done: true, count: 9 }), bad = [];
    chWorlds().forEach((w) => {
      w.route.slice(0, w.route.indexOf(w.forks[0].lanes[0][0])).forEach(done);
      w.forks.forEach((f) => {
        const [mine, other] = f.lanes; mine.forEach(done);
        const last = other[other.length - 1], first = other[0], before = st(last);
        if (other.length > 1 && before !== 'locked') bad.push([last, 'open before', before]);
        if (st(first) !== 'available' || st(f.then[0]) !== 'available') bad.push([first, st(first), f.then[0], st(f.then[0])]);
        done(f.then[0]);
        if (st(last) !== 'available') bad.push([last, 'after', f.then[0], st(last)]);
        if (other.length > 2 && st(other[1]) !== 'locked') bad.push([other[1], 'too early']);
        // down the road, from its end to its beginning
        other.slice(1).reverse().forEach((id, i) => { done(id); const next = other[other.length - 2 - i]; if (st(next) !== 'available') bad.push([next, 'from', id, st(next)]); });
        f.then.slice(1).forEach(done);
      });
      chData.bosses[`wb3:${w.id}`] = { defeated: true, count: 1 };
    });
    return { bad };
  });
  ok('in every world a finished lesson opens the roads that lead into it, one lesson at a time', !r.bad.length, r.bad);
  await p.context().close();
  p = await open();
  r = await p.evaluate(() => { intro(); play('cut:1a'); play('mix:1a'); const next = (chOpenMap(), chWorld.currentId), a = ['words:connectors', 'words:basic'].map((i) => st(i)), coins = chCoins(), res = play('words:basic'); return { a, next, paid: chCoins() - coins, res: res.newlyComplete, after: (chOpenMap(), chWorld.currentId), later: st('words:numbers') }; });
  ok('by the shortcut to the meeting point: both roads back are open, are paid in full, and Start stays ahead', r.a.every((x) => /^available/.test(x)) && r.res && r.paid >= 35 && ['words:food', 'verbs:3'].includes(r.next) && ['words:food', 'verbs:3'].includes(r.after) && r.later === 'locked', r);
  await p.context().close();

  // by the shortcut
  p = await open();
  r = await p.evaluate(() => {
    intro(); const before = wallet(), known = chKnown().size, x = chOpenLesson('cut:1a').makeSession(); const kinds = [...new Set(x.items.map((i) => (i.cat ? i.cat[0] : i.kind)))];
    const res = play('cut:1a'); const covers = chLesson('cut:1a').covers;
    return { n: x.items.length, kinds, res, covers: covers.map(st), join: st('mix:1a'), before, after: wallet(), info: chWorldInfo(chWorldById('w1')), fresh: chKnown().size - known, count: chCompletedCount(), last: chData.last || null, next: (chOpenMap(), chWorld.currentId) };
  });
  ok('the shortcut is longer and mixes words, verbs and grammar', r.n === 25 && r.n > 20 && r.kinds.length >= 3, [r.n, r.kinds]);
  ok('it pays its own reward', r.res.coins > 0 && r.res.xp > 0 && r.res.newlyComplete, r.res);
  ok('what it bypasses is open and optional, but not done', r.covers.every((x) => x === 'available+bypassed'), r.covers);
  ok('and the road beyond is open', r.join === 'available' && r.next === 'mix:1a', [r.join, r.next]);
  ok('bypassed lessons don\u2019t count, give no keys, no mastery and no answers', r.fresh === 0 && r.info.requiredDone === 3 && r.info.bypassed === 4 && r.after.keys === '' && r.after.mastered === r.before.mastered && r.count === 4, r);
  ok('and their full reward is still to be earned', await p.evaluate(() => { const c = chCoins(), res = play('words:family'); return res.newlyComplete && res.coins >= CH_ECON.coins.session + CH_ECON.coins.lessonBonus && chCoins() === c + res.coins && st('words:family') === 'complete' && st('words:connectors') === 'available+bypassed'; }));
  ok('a bypassed lesson is only done by playing it, even when every answer is known', await p.evaluate(() => { chLessonIds(chLesson('verbs:2')).forEach((i) => { chDoneSet('verbs', 'boss').push(i); chKnown().add(i); }); const before = st('verbs:2'), res = play('verbs:2'); return before === 'available+bypassed' && res.newlyComplete && res.coins >= 35 && st('verbs:2') === 'complete'; }));
  // to the end of the world by shortcuts only
  r = await p.evaluate(() => { play('mix:1a'); const gate = chKeyOpens('foundation'); play('cut:1b'); const keyLesson = st('prog-reg'); play('prog-reg'); play('mix:1b'); const w = chWorldInfo(chWorldById('w1')), boss = w.final; const items = chBossItems(boss); return { gate, keyLesson, key: chKeyEarned('foundation'), opens: chKeyOpens('foundation'), boss: boss.appears, done: w.requiredDone, required: w.required, n: items.length, w2: chWorldOpen(chWorldById('w2')) }; });
  ok('a gate opens for whoever comes by shortcut, but the key itself is not given', !r.gate && r.keyLesson === 'available' && !r.key && r.opens, r);
  ok('the world boss waits at the end of the road, with a full set of questions', r.boss && r.done < r.required && r.n === 20 && !r.w2, r);
  r = await p.evaluate(() => { const m = chOpenBoss(chBossById('wb3:w1')), x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect }, { mode: 'boss' }); while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } m.onFinish(s, true, { secondsLeft: 60 }); return { res: m.result, w2: chWorldOpen(chWorldById('w2')), first: st('verbs:5'), pret: chLessonNeeds(chLesson('pret-reg')).map((x) => x.type + (chReqMet(x) ? '+' : '-')).join() }; });
  ok('beating it opens the next world', r.w2 && r.first === 'available' && /key\+/.test(r.pret), r);
  await p.context().close();

  // one road at each fork, to the end of the world: words only, then verbs only
  for (const k of [0, 1]) {
    p = await open();
    r = await p.evaluate((k) => {
      intro(); const w = chWorldById('w1'), next = () => { chOpenMap(); return chWorld.currentId; }, steps = [];
      w.forks.forEach((f) => { f.lanes[k].forEach((i) => play(i)); f.then.forEach((i) => { steps.push([i, next()]); play(i); }); });
      const boss = chBossById('wb3:w1'), at = next(), m = chOpenBoss(boss), x = m.makeSession(), s = CH.createSession(x.items, x.pool, { onCorrect: m.onCorrect }, { mode: 'boss' });
      while (s.status === 'playing') { const q = CH.nextQuestion(s); if (!q) break; CH._resolve(s, q, true); } m.onFinish(s, true, {});
      ['verbs:5', 'words:possessives'].forEach((i) => play(i));
      return { steps, appears: boss.appears, at, n: x.items.length, w2: chWorldOpen(chWorldById('w2')), gate: st('pres-stem') };
    }, k);
    ok(`${k ? 'verbs' : 'words'} only: always the next lesson on the road, then the boss`, r.steps.every(([a, c]) => a === c) && r.appears && r.at === 'wb3:w1' && r.n === 20, r);
    ok('and no key gate shuts them out of the next world', r.w2 && r.gate === 'available', r);
    await p.context().close();
  }
  // what is asked then: first what their own road taught
  p = await open();
  r = await p.evaluate(() => { intro(); play('words:family'); play('words:connectors'); play('mix:1a'); ['words:food', 'words:greetings', 'words:numbers'].forEach((i) => play(i)); const later = new Set([3, 4].flatMap((g) => chGroupRows(g).map((v) => v[0]))); const forms = new Set([...later].flatMap((v) => chVerbForms('presente', chVerbRows().find((x) => x[0] === v)).map((f) => f[0])));
    const [inf, , words] = chCoreLists(chLesson('mix:1a')); inf.forEach((i) => chKnown().add(i.id)); words.forEach((i) => i.cats.forEach((c) => chDoneSet(c[0], c[1]).push(i.id)));
    const x = chLessonSession(chLesson('mix:1a')); return [x.length, x.filter((i) => i.es.toLowerCase().replace(/[¿?¡!.,]/g, '').split(' ').some((t) => forms.has(t) || later.has(t))).length]; });
  ok('sentences keep to the verbs of the road that was taken, as long as there are enough', r[0] === 20 && r[1] === 0, r);
  await p.context().close();

  // a shortcut taken half-way leaves finished lessons finished
  p = await open();
  r = await p.evaluate(() => { intro(); play('verbs:2'); play('cut:1a'); return ['words:family', 'words:connectors', 'verbs:2', 'words:basic'].map(st); });
  ok('lessons already done stay done', r.join() === 'available+bypassed,available+bypassed,complete,available+bypassed', r);
  await p.context().close();

  // failing
  p = await open();
  r = await p.evaluate(() => {
    intro(); const out = {}; const c0 = chCoins();
    play('cut:1a', false); out.one = chCutState('cut:1a'); out.note1 = last.notes.join();
    out.other = chCutState('cut:1b').fails;
    play('cut:1a', false); out.two = chCutState('cut:1a'); out.note2 = last.notes.join(); out.spent = c0 - chCoins();
    chData.coins = 29; out.poor = chOpenLesson('cut:1a'); out.poorCoins = chCoins();
    chData.coins = 100; play('cut:1a', false); out.paid = chCoins(); out.three = chCutState('cut:1a');
    play('words:family'); out.afterLesson = chCutState('cut:1a'); // learning beside it changes nothing
    chData.coins = 100; const r2 = play('cut:1a'); out.won = [chCoins() - r2.coins, st('cut:1a'), st('mix:1a'), chCutState('cut:1a').price];
    return out;
  });
  ok('one failure: the second try is free', r.one.fails === 1 && r.one.left === 1 && r.one.price === 0 && /free|gratis/.test(r.note1), r.one);
  ok('two failures in a row: locked until paid for', r.two.fails === 2 && r.two.price === 30 && r.spent === 0 && /30 coins/.test(r.note2), r);
  ok('without enough coins there is no try, and nothing is taken', r.poor === null && r.poorCoins === 29, r);
  ok('a try costs its price once, and failing keeps it locked', r.paid === 70 && r.three.price === 30, r);
  ok('finishing a lesson beside it gives no free try back', r.afterLesson.fails === 3 && r.afterLesson.price === 30, r.afterLesson);
  ok('a paid try that succeeds opens the road like any other', r.won[0] === 70 && r.won[1] === 'complete' && r.won[2] === 'available' && r.won[3] === 0, r.won);
  ok('each shortcut counts its own failures', r.other === 0, r.other);
  await p.context().close();

  // round a locked shortcut
  p = await open();
  r = await p.evaluate(() => { intro(); play('cut:1a', false); play('cut:1a', false); const locked = chCutState('cut:1a').price; play('words:family'); const almost = chCutState('cut:1a').price; play('words:connectors'); const c = chCoins(), free = chCutState('cut:1a'); const res = play('cut:1a', false); return { locked, almost, free, cost: c - chCoins(), after: chCutState('cut:1a'), join: st('mix:1a'), res }; });
  ok('the long way round makes a locked shortcut free again', r.locked === 30 && r.almost === 30 && r.free.price === 0 && r.free.revision && r.cost === 0 && r.join === 'available', r);
  ok('and failing it as revision costs nothing later', r.after.price === 0, r.after);
  await p.context().close();

  // on the screen: the panel, paying, leaving half-way, closing the app
  p = await open();
  await p.evaluate(() => { intro(); chOpenMap(); });
  const tapNode = async (sel) => { await p.evaluate((q) => chMapSelect(chMapEls.world.querySelector(q)), sel); await p.waitForTimeout(150); return p.innerText('#ch-sheet'); };
  let text = await tapNode('[data-node="cut:1a"]');
  ok('the panel says what it leads past and how many tries are free', /Shortcut/.test(text) && /People, Connectors/.test(text) && /2 free tries/.test(text) && /Start/.test(text), text);
  text = await tapNode('[data-node="mix:1a"]'); ok('the meeting point names both roads and the shortcut', /Finish "Connectors" or "First adjectives"/.test(text) && /shortcut "Woodcutter/.test(text), text);
  const wrong = () => p.evaluate(() => { const q = chState.session.q; chPickTile(q.tiles.find((t) => !t.correct).id); chCheck(); });
  await tapNode('[data-node="cut:1a"]'); await p.click('[data-start-lesson="cut:1a"]'); await p.waitForTimeout(100); await p.evaluate(() => chExit());
  ok('looking in and leaving at once is not a failure', await p.evaluate(() => chCutState('cut:1a').fails === 0));
  await tapNode('[data-node="cut:1a"]'); await p.click('[data-start-lesson="cut:1a"]'); await p.waitForTimeout(100); await wrong(); await p.evaluate(() => chExit());
  ok('leaving after a mistake is', await p.evaluate(() => chCutState('cut:1a').fails === 1));
  await tapNode('[data-node="cut:1a"]'); await p.click('[data-start-lesson="cut:1a"]'); await p.waitForTimeout(100); await wrong(); await p.reload(); await helpers(p);
  ok('so is closing the app', await p.evaluate(() => chCutState('cut:1a').fails === 2 && chCutState('cut:1a').price === 30));
  await p.reload(); await helpers(p); ok('but only once', await p.evaluate(() => chCutState('cut:1a').fails === 2));
  await p.evaluate(() => { chData.coins = 10; chOpenMap(); }); text = await tapNode('[data-node="cut:1a"]');
  ok('locked: the price is on the button, which is off without the coins', /30 coins \(you have 10\)/.test(text) && await p.isDisabled('[data-start-lesson="cut:1a"]'), text);
  await p.evaluate(() => { chData.coins = 45; chOpenMap(); }); await tapNode('[data-node="cut:1a"]'); await p.click('[data-start-lesson="cut:1a"]'); await p.waitForTimeout(100);
  ok('paying starts the lesson', await p.evaluate(() => chCoins() === 15 && chState.meta.lesson === 'cut:1a' && chState.session.items.size === 25));
  await p.evaluate(() => chExit());

  // side trips
  r = await p.evaluate(() => {
    play('words:family'); const c0 = chChest('chest:1a'); const early = chOpenChest('chest:1a'); play('words:people'); const c1 = chChest('chest:1a'), a = chCoins(); const got = chOpenChest('chest:1a'), b1 = chCoins(); const again = chOpenChest('chest:1a');
    const w = chWorldInfo(chWorldById('w1')); return { locked: !c0.open, early, open: c1.open, gain: b1 - a, again, same: chCoins() === b1, required: w.required, opt: w.optional, got };
  });
  ok('treasure: closed before the trip is made, opens once, pays once', r.locked && r.early === null && r.open && r.gain === 40 && r.again === null && r.same, r);
  await p.evaluate(() => { play('verbs:2'); play('words:connectors'); play('words:basic'); play('mix:1a'); play('words:food'); play('words:age'); chOpenMap(); });
  const inv = await p.evaluate(() => chInv('potion')); text = await tapNode('[data-chest="chest:1b"]'); await p.click('[data-open-chest]'); await p.waitForTimeout(200); text = await p.innerText('#ch-sheet');
  ok('a treasure with an item, opened on the map', /You found 40 coins/.test(text) && /potion/.test(text) && await p.evaluate((n) => chInv('potion') === n + 1 && !!chMapEls.world.querySelector('.ch-treasure.is-opened'), inv), text);
  r = await p.evaluate(() => { const w = chWorldById('w1'); w.route.forEach((i) => chLessonDone(i) || play(i)); const x = chWorldInfo(w); return [x.final.appears, x.optionalDone, x.optional, x.mini.appears, x.mini.defeated]; });
  ok('no side trip is needed for the world boss', r[0] && r[1] < r[2] && !r[3], r);
  r = await p.evaluate(() => { play('pres-irr'); const m = chWorldInfo(chWorldById('w1')).mini; return [m.appears, chBossItems(m).length]; });
  ok('the optional boss waits at the end of its trip', r[0] && r[1] === 15, r);
  await p.context().close();

  // Developer Mode is a sandbox for all of this
  p = await open();
  r = await p.evaluate((k) => {
    intro(); chSave(); const before = localStorage.getItem(k); chSetDev(true);
    const all = chCurriculum().order.every((i) => chLessonStatus(i).state !== 'locked') && chWorlds().every((w) => w.ends.filter((e) => /chest/.test(e.id)).every((e) => chChest(e.id).open)) && chBosses().every((x) => x.appears) && chWorlds().every(chWorldOpen);
    play('cut:3a', false); play('cut:3a', false); play('cut:3a', false); const price = chCutState('cut:3a').price; play('cut:4a'); chOpenChest('chest:5b'); chSave();
    const during = localStorage.getItem(k); chSetDev(false); chSave(); return { all, price, same: before === during && before === localStorage.getItem(k), clean: !chData.cuts['cut:3a'] && !chLessonDone('cut:4a') && !chData.chests['chest:5b'] };
  }, KEY);
  ok('Developer Mode opens everything and changes nothing', r.all && r.price === 0 && r.same && r.clean, r);
  // the map shows the graph
  r = await p.evaluate(() => {
    chSetDev(true); const A = chAtlas(), bad = [];
    chWorlds().forEach((w) => { const R = chRegion(w.id); const E = R.edges.map((e) => `${e.a.id || e.a.type}>${e.b.id || e.b.type}`);
      w.route.concat(w.cuts).forEach((id) => { const l = chLesson(id); l.after.forEach((a) => E.includes(`${a}>${id}`) || bad.push([a, id])); });
      w.forks.forEach((f) => E.includes(`${f.cut}>${f.then[0]}`) || bad.push([f.cut, 'on'])); w.offs.forEach((o) => o.ids.forEach((id, k) => E.includes(`${k ? o.ids[k - 1] : o.from}>${id}`) || bad.push([id, 'trip'])));
      const ys = [w.route[0], w.forks[0].then[0], w.forks[1].then[0]].map((i) => A.at[i].y).concat(A.at[`wb3:${w.id}`].y); if (!ys.every((y, i) => !i || y < ys[i - 1])) bad.push([w.id, 'not northward']); });
    const all = A.regions.flatMap((R) => R.stops.concat(R.sides).filter((s) => s.id)); let close = 1e9; all.forEach((a, i) => all.slice(i + 1).forEach((c) => (close = Math.min(close, Math.hypot(a.x - c.x, a.y - c.y)))));
    return { bad, close: Math.round(close), n: all.length };
  });
  ok('the map draws exactly this graph, northward, with room between places', !r.bad.length && r.close >= 150, r);
  console.log('errors', errs, 'FAILS', fails);
  await b.close();
  process.exitCode = fails || errs.length ? 1 : 0;
})();
