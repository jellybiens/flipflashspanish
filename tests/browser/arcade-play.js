// The arcade lessons, on trial in Developer Mode: what happens in the scene.  npm test arcade-play
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  let fails = 0;
  const HURT = ['lying', 'hang']; // how the knight stays while one reads what was wrong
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
  // ---- playing ----
  // answers through the page, as a finger would
  const play = async (id = 'mix:1a', opt = {}) => {
    const p = await open(390, 800, true, opt.more);
    await p.evaluate(([id, only]) => {
      if (only) for (const k in CH_CHALLENGES) if (k !== only) delete CH_CHALLENGES[k];
      chStart(chOpenLesson(id));
      if (!chEl.tip.hidden) chCloseTip();
      window.S = () => chState.session;
      window.words = (right) => { const q = S().q, used = new Set(); return right ? q.accepted[0].map((w) => q.tiles.find((t) => t.text === w && !used.has(t.id) && used.add(t.id)).id) : [q.tiles.find((t) => !t.correct && !q.accepted.some((w) => w.includes(t.text))).id]; };
      window.tap = (t) => document.querySelector(`#ch-tiles [data-id="${t}"]`).click();
      window.answer = (right) => { S().q.note = null; words(right).forEach(tap); if (S().answerMode === 'build') document.getElementById('ch-check').click(); };
      window.look = () => ({ state: chScene.state(), pose: (document.querySelector('.ar-knight') || { dataset: {} }).dataset.pose, button: chEl.check.innerText.trim(), go: !!document.querySelector('.ar-tap'), call: (document.querySelector('.ar-tap') || {}).ariaLabel, hint: chEl.check.parentElement.dataset.hint, hidden: chEl.check.hidden, off: chEl.check.disabled, done: S() && S().done.size, lives: S() && S().lives, q: S() && S().q && S().q.id, things: document.querySelectorAll('.ar-thing').length, text: [...document.querySelectorAll('.ar-tap')].map((e) => e.innerText.trim()).join('') });
      window.till = async (f, ms = 8000) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await new Promise((r) => setTimeout(r, 15)); return f(); };
      window.is = (s) => till(() => chScene.state() === s);
      window.act = () => till(() => { const b = document.querySelector('.ar-tap.is-now'); if (b) b.click(); return chScene.state() !== 'ready'; }, 9000); // what the learner does, at the right moment
      window.HURT = ['lying', 'hang'];
      window.shut = async () => { await till(() => !chEl.tip.hidden); await rest(270); document.querySelector('[data-tip-close]').click(); }; // the window after a wrong answer
      window.rest = (ms) => new Promise((f) => setTimeout(f, ms));
    }, [id, opt.only]);
    return p;
  };
  // each part has a page of its own; seven run side by side: mostly they wait
  const parts = [];
  parts.push(async () => {
    let p, r;
  p = await play('mix:1a', { only: 'goblin' });
  r = await p.evaluate(async () => { const a = look(); await is('wait'); const x0 = document.querySelector('.ar-thing').getBoundingClientRect().left; await rest(700); const k = document.querySelector('.ar-knight').getBoundingClientRect(), x1 = document.querySelector('.ar-thing').getBoundingClientRect().left; return { a, b: look(), still: x0 === x1, before: x1 - (k.left + k.right) / 2 }; });
  ok('the next thing comes nearer and stops just before the knight, for as long as one likes', r.a.state === 'approach' && r.a.pose === 'walk' && r.b.state === 'wait' && r.b.pose === 'idle' && r.still && r.before > 5 && r.before < 100 && r.b.button === 'Check', r);
  r = await p.evaluate(async () => { const q = look().q; answer(true); const a = look(); document.getElementById('ch-check').click(); await rest(120); const b = look(); await rest(700); const c = look(); await act(); const e = look(); await is('approach'); await rest(60); return { a, b, c, e, f: look(), q }; });
  ok('a right answer puts the action beside the knight, and the hint where the button was', r.a.state === 'ready' && r.c.go && r.c.hidden && r.c.hint && r.a.done === 1, r);
  ok('a double tap on Check does nothing more, and it waits', r.b.state === 'ready' && r.c.state === 'ready' && r.c.go, r);
  ok('done, it is won, and the next question is there', r.e.state === 'win' && r.f.state === 'approach' && r.f.q !== r.q && r.f.button === 'Check' && !r.f.go && r.f.done === 1 && r.f.lives === 3, r);
  // depth: the nearer, the faster; the clouds also move while one thinks
  r = await p.evaluate(async () => { const at = () => chStage.layers.map(({ e }) => new DOMMatrix(getComputedStyle(e).transform).m41), a = at(), d0 = chStage.dist, wind = () => new DOMMatrix(getComputedStyle(document.querySelector('.ar-drift')).transform).m41; await rest(900); const b = at(), d = chStage.dist - d0; const moved = chStage.layers.map(({ l }, i) => [l.id, l.speed, Math.round((((a[i] - b[i]) % l.w) + l.w) % l.w), Math.round((d * l.speed) % l.w)]); await is('wait'); const w0 = wind(); await rest(400); return { moved, d, wind: w0 - wind() }; });
  ok('the scenery has depth: every layer has its own speed, and the clouds drift', r.d > 10 && new Set(r.moved.map((m) => m[1])).size >= 7 && r.moved.every((m) => Math.abs(m[2] - m[3]) < 12) && r.wind > 0, r);
  await p.evaluate(async () => { answer(true); await act(); });
  // answered on the way
  r = await p.evaluate(async () => { const out = []; for (const ms of [0, 500, 1000]) { await is('approach'); await rest(ms); const at = chScene.state(); answer(true); await rest(30); const now = look(); await rest(420); await act(); const won = chScene.state(); await till(() => chScene.state() !== 'win'); out.push([at, now.state, won, look().state].join()); } return { out, done: S().done.size }; });
  ok('an answer on the way counts at once, early or late', r.out.every((x) => x === 'approach,ready,win,approach') && r.done === 5, r);
  // the keyboard: one Enter, one thing
  await p.evaluate(async () => { await is('wait'); document.activeElement.blur(); S().q.note = null; words(true).forEach(tap); });
  await p.keyboard.down('Enter'); await p.waitForTimeout(120); for (let i = 0; i < 12; i++) { await p.keyboard.down('Enter'); await p.waitForTimeout(40); }
  r = await p.evaluate(() => look()); await p.keyboard.up('Enter');
  ok('Enter held down checks the answer, and nothing more', r.state === 'ready', r);
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(350); await p.keyboard.press('Enter'); } r = await p.evaluate(async () => { await till(() => S().done.size === 6 && chScene.state() === 'approach'); return look(); });
  ok('and pressed again, cut by cut, does the action', r.state === 'approach' && r.done === 6, r);
  // wrong
  r = await p.evaluate(async () => { await is('wait'); const n = S().queue.length, id = S().q.id; answer(false); const a = look(), right = S().q.correctText, own = S().q.tiles.find((t) => !t.correct).text, t0 = performance.now(); await till(() => !chEl.tip.hidden); const soon = performance.now() - t0, then = look().pose, text = chEl.tip.innerText; await rest(2600); const b = look(); await rest(1200); const c = look(), k = document.querySelector('.ar-knight').getBoundingClientRect(), th = document.querySelector('.ar-thing').getBoundingClientRect(); await shut(); await is('approach'); return { a, b, c, d: look(), soon, then, text, told: text.toLowerCase().includes(right.toLowerCase()) && text.toLowerCase().includes('you wrote: ' + own.toLowerCase()), behind: th.right <= (k.left + k.right) / 2, again: S().queue.includes(id) && S().queue.length === n }; });
  ok('a wrong answer: no action, a heart, and then a window with the right one and what one wrote', r.a.state === 'fail' && r.a.lives === 2 && r.told && r.soon < 3200 && r.a.off && !r.a.go, r);
  ok('the window waits until it has all happened', HURT.includes(r.then) && r.soon > 1200, r);
  ok('the knight stays hurt until one has read', r.b.pose === r.then && r.c.pose === r.then &&  r.c.state === 'fail', r);
  ok('then the next question comes, and this one again later', r.d.state === 'approach' && r.again && r.d.button === 'Check', r);
  r = await p.evaluate(async () => { await is('wait'); answer(false); await shut(); const t0 = performance.now(); await is('approach'); return { ms: performance.now() - t0, lives: S().lives }; });
  ok('closing the window: up again, and on', r.ms > 380 && r.ms < 1100 && r.lives === 1, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;

  // an explanation is shown while the knight gets up; the scene stays in sight
  p = await play();
  r = await p.evaluate(async () => { await is('wait'); S().q.note = { key: 'cmdNote', args: [] }; const note = Object.keys(S().q).includes('note'); window.noteOf = (right) => { S().q.note = window.N; words(right).forEach(tap); chEl.check.click(); }; return note; });
  r = await p.evaluate(async () => {
    window.N = { key: 'checkAnswer', args: [] }; noteOf(false); await till(() => !chEl.tip.hidden); const card = document.querySelector('.ch-tip-card').getBoundingClientRect(), a = { ...look(), free: Math.abs(card.top + card.bottom - innerHeight) < 4 && Math.abs(card.left + card.right - innerWidth) < 4 }; await rest(900); const still = look(); document.querySelector('[data-tip-close]').click(); await is('approach'); const b = look();
    noteOf(true); await rest(300); const open = !chEl.tip.hidden; await act(); await till(() => !chEl.tip.hidden); const c = look(); await rest(300); document.querySelector('[data-tip-close]').click(); await is('approach'); return { a, still, b, open, c, d: look() };
  });
  ok('an explanation after a wrong answer comes in the middle of the screen while the knight is still hurt', r.a.state === 'fail' && r.a.free && r.still.state === 'fail' && HURT.includes(r.still.pose) && r.b.state === 'approach', r);
  ok('after a right one it comes when the thing is done', !r.open && r.c.state === 'win' && r.d.state === 'approach' && r.d.done === 1, r);
  // skip
r = await p.evaluate(async () => { chData.inv = { skip: 3 }; chRenderTiles(); await is('wait'); const e = [...document.querySelectorAll('.ar-thing')].pop(), x = e.getBoundingClientRect().left, q = S().q.id; document.querySelector('[data-item="skip"]').click(); await rest(600); const a = look(), same = e === [...document.querySelectorAll('.ar-thing')].pop() && (chStage.thing.def.chase || Math.abs(e.getBoundingClientRect().left - x) < 2); answer(true); await act(); return { a, q, same, done: S().done.size }; });
  ok('a skipped question is replaced, what stands in the way stays, and the new one is answered there', r.same && r.a.q !== r.q && r.a.state === 'wait' && r.done === 2, r);
  // words taken away by the spell: the others stand in tidy rows
  r = await p.evaluate(async () => {
    await is('approach'); let least = 99, off = 0, n = 0;
    for (let i = 0; i < 20; i++) {
      chData.inv = { skip: 3, elimination: 3 }; chRenderTiles(); const had = document.querySelectorAll('#ch-tiles button').length; document.querySelector('[data-item="elimination"]').click(); document.querySelectorAll('#ch-tiles button').forEach((e) => e.getAnimations().forEach((m) => m.finish()));
      const l = [...document.querySelectorAll('#ch-tiles button')].map((e) => e.getBoundingClientRect()), a = document.getElementById('ch-tiles').getBoundingClientRect(), rows = {}; if (l.length < had) n++;
      l.forEach((q) => (rows[Math.round(q.top)] ||= []).push(q));
      Object.values(rows).forEach((row) => { row.slice(1).forEach((q, j) => (least = Math.min(least, q.left - row[j].right))); off = Math.max(off, Math.abs((row[0].left + row[row.length - 1].right - a.left - a.right) / 2)); });
      document.querySelector('[data-item="skip"]').click();
    }
    return { least, off, n };
  });
  ok('after the spell the words are spread anew', r.n > 10 && r.least >= 5.5 && r.off < 2, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;

  // where every word is judged: each right one is a part of the action, a wrong one ends it
  p = await play('all-mix', { only: 'goblin' });
  r = await p.evaluate(async () => {
    await is('wait'); const a = look(); answer(true); await is('win'); const b = look(); await is('approach'); const c = look(); await is('wait'); S().q.note = null;
    const q = S().q.id; tap(words(false)[0]); const d = look(); await till(() => !chEl.tip.hidden); const e = { ...look(), says: chEl.tip.innerText }; await shut(); await is('approach'); return { a, b, c, d, e, q, g: look(), back: S().queue.includes(q) };
  });
  ok('word by word: no Check, no button for the action, and it is won with the last word', r.a.hidden && r.b.hidden && !r.b.go && r.c.done === 1 && r.c.lives === 3, r);
  ok('a wrong word ends it at once: one heart, the right answer in a window, and it comes back later', r.d.state === 'fail' && r.d.lives === 2 && r.e.lives === 2 && r.e.pose === 'lying' && r.e.says.includes('Answer') && r.back && r.g.done === 1 && r.g.lives === 2 && r.g.q !== r.q, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;

  // the end: written down first, then the cheer, then the summary
  p = await play();
  r = await p.evaluate(async () => {
    const last = () => { while (S().queue.length > 1) { CH._resolve(S(), S().q, true); CH.nextQuestion(S()); } S().q.note = null; chRenderTiles(); }; await is('wait'); last(); answer(true); const a = { ...look(), count: chData.lessons['mix:1a'].count }; await act(); await is('cheer'); const b = { ...look(), end: chEl.end.hidden }; await till(() => !chEl.end.hidden); return { a, b, scene: chScene.on(), count: chData.lessons['mix:1a'].count, text: chEl.end.innerText.slice(0, 60) };
  });
  ok('the last right answer is kept before the action is pressed; then a cheer and the summary', r.a.state === 'ready' && r.a.count === 1 && r.b.pose === 'cheer' && r.b.end && !r.scene && r.count === 1, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;
  p = await play();
  r = await p.evaluate(async () => { await is('wait'); S().lives = 1; answer(false); const a = { ...look(), kept: !!chState.ended }; await till(() => chEl.check.innerText === 'Continue' || !chEl.end.hidden); await rest(300); if (chEl.end.hidden) chEl.check.click(); await till(() => !chEl.end.hidden); return { a, status: S().status, end: chEl.end.innerText.includes('Retry') }; });
  ok('out of hearts leads to the summary', r.a.kept && r.status === 'lost' && r.end, r);
  r = await p.evaluate(async () => { document.querySelector('[data-act="retry"]').click(); await is('wait'); return look(); });
  ok('and Retry starts anew', r.state === 'wait' && r.lives === 3 && r.done === 0 && r.button === 'Check', r);

  // ---- each thing in the way ----
  for (const [id, label, says] of [['gap', '¡Salta!', 'Jump!'], ['goblin', '¡Ataca!', ''], ['trap', '¡Esquiva!', 'Dash!']]) {
    p = await play('mix:1a', { only: id });
    r = await p.evaluate(async () => {
      const poses = new Set(), its = new Set(), watch = new MutationObserver((l) => l.forEach((m) => { if (m.attributeName === 'data-pose') poses.add(m.target.dataset.pose); if (m.attributeName === 'data-it') its.add(m.target.dataset.it); }));
      watch.observe(chEl.scene, { subtree: true, attributes: true, attributeFilter: ['data-pose', 'data-it'] });
      await is('wait'); answer(true); await till(() => look().go); const button = look().call, text = look().text; const a0 = performance.now(); await act(); const move = performance.now() - a0; const t0 = performance.now(); await is('approach'); const ms = performance.now() - t0, won = [...poses], wonIt = [...its]; poses.clear(); its.clear();
      await is('wait'); answer(false); const t1 = performance.now(); await till(() => HURT.includes(look().pose) || !chEl.tip.hidden); const early = !chEl.tip.hidden, fail = performance.now() - t1; const lost = [...poses], hurt = look().pose; await rest(80);
      const k = document.querySelector('.ar-knight').getBoundingClientRect(), th = [...document.querySelectorAll('.ar-thing')].pop().getBoundingClientRect(); poses.clear(); await shut(); await is('approach'); const up = [...poses].join(' '); return { button, early, hurt, up, text, move, ms, won, wonIt, fail, lost, its: [...its], behind: th.right <= (k.left + k.right) / 2, lives: S().lives, done: S().done.size };
    });
    ok(`${id}: ${label}, done at once, won in about a second and time to breathe, and a wrong answer in about one`, (says ? r.text === says : r.button.startsWith(label) && r.text === '') && !r.early && r.move < 3200 && r.ms > 500 && r.ms < 2100 && r.fail > 900 && r.fail < 1900 && (r.behind || id !== 'trap') && r.lives === 2 && r.done === 1, r);
    ok(`${id}: hurt in its own way, then up, then on`, r.hurt === { gap: 'hang', goblin: 'lying', trap: 'lying' }[id] && r.up === (id === 'gap' ? 'climb walk' : 'rise walk'), r);
    ok(`${id}: it has its own poses`, { gap: 'jump fall sunk', goblin: 'attack hurt lying', trap: 'dash hurt lying' }[id].split(' ').every((x) => [...r.won, ...r.lost].includes(x)) && (id === 'gap' || r.wonIt.length), r);
    await p.context().close();
  }
  });
  parts.push(async () => {
    let p, r;
  p = await play();
  r = await p.evaluate(async () => { const ids = []; for (let i = 0; i < 120; i++) { chScene.next(0.5, { along: i / 119 }); ids.push([...document.querySelectorAll('.ar-thing')].pop().dataset.thing); } return { ids: [...new Set(ids)].sort().join(), twice: ids.filter((x, i) => x === ids[i - 1]).length }; });
  ok('all of them come on the way from the first lesson to the boss, and none twice in a row', r.ids === 'archer,gap,goblin,slingers,trap,wizard,wolves' && r.twice === 0, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;

  // out of hearts: nobody gets up again, and the summary says how far one came
  for (const [lang, felled, right] of [['en', 'goblin', 'Answer'], ['es', 'Te venció un duende', 'Respuesta']]) {
    p = await play('mix:1a', { only: 'goblin' });
    r = await p.evaluate(async (lang) => {
      settings.lang = lang;
      for (let i = 0; i < 2; i++) { await is('wait'); answer(true); await act(); await is('approach'); }
      await is('wait'); S().lives = 1; const text = S().q.correctText; answer(false); const told = chEl.feedback.textContent.toLowerCase().includes(text.toLowerCase()), a = look(); await is('collapse'); const b = look(), shut = chEl.end.hidden; await till(() => !chEl.end.hidden);
      const e = chEl.end; return { told, a, b, shut, text, body: e.innerText, down: !!e.querySelector('.ar-knight[data-pose="collapse"]'), past: [...e.querySelectorAll('.ar-past')].map((x) => x.getAttribute('aria-label')), retry: !!e.querySelector('[data-act="retry"]'), wide: document.documentElement.scrollWidth <= innerWidth };
    }, lang);
    ok(`${lang}: out of hearts the knight collapses, with the right answer in sight`, r.told && r.a.off && r.b.pose === 'collapse' && r.shut, r);
    ok(`${lang}: the summary tells what it was, how far one came and the right answer`, r.down && r.body.includes(felled) && /Felled by a|Te venció un/.test(r.body) && r.body.includes(right) && r.body.toLowerCase().includes(r.text.toLowerCase()) && r.body.includes('2/20') && r.past.reduce((n, x) => n + +x.match(/: (\d+)$/)[1], 0) === 2 && r.retry && r.wide, r);
    await p.context().close();
  }
  });
  // word by word, everything there is: what four words do, one after the other, and a wrong one after two
  for (const ids of [['goblin', 'gap', 'trap', 'archer'], ['wolves', 'wizard', 'slingers']])
    parts.push(async () => {
      await Promise.all(ids.map(async (id) => {
        const p = await play('all-mix', { only: id });
        const r = await p.evaluate(async () => {
          const four = () => { for (let i = 0; i < 80 && (S().q.accepted[0].length !== 4 || S().q.accepted.some((a) => a.length !== 4)); i++) { chData.inv = { skip: 3 }; chRenderTiles(); document.querySelector('[data-item="skip"]').click(); } S().q.note = null; return S().q.accepted[0].length; };
          const next = () => tap(words(true)[S().q.built.length]), at = () => ({ done: +chStage.thing.done.toFixed(2), far: Math.round(chStage.thing.stop - chStage.dist), lead: Math.round(chStage.thing.lead || 0), cut: window.cuts, air: chStage.air ? Math.round(chStage.air.u) : null, state: chScene.state() });
          window.cuts = 0; new MutationObserver((l) => l.forEach((m) => { if (m.target.dataset.pose === 'attack' && m.oldValue !== 'attack') window.cuts++; })).observe(document.querySelector('.ar-knight'), { attributes: true, attributeFilter: ['data-pose'], attributeOldValue: true });
          await is('wait'); const n = four(), steps = []; for (let i = 0; i < 3; i++) { next(); await rest(900); steps.push(at()); }
          next(); await is('win'); const thing = chStage.thing.def.key, home = Math.round(chStage.thing.stop - chStage.dist); await is('approach'); const won = look();
          await is('wait'); four(); next(); await rest(100); next(); await rest(500); tap(words(false)[0]); const bad = look(); await shut(); await is('approach');
          // all of them as fast as one can
          four(); words(true).forEach(tap); await till(() => S().done.size === 2 && chScene.state() === 'approach', 8000);
          return { n, steps, thing, home, won, bad, end: look() };
        });
        const s = r.steps, falling = (k) => s[0][k] > s[1][k] && s[1][k] > s[2][k];
        const does = { goblin: s[2].cut >= 1, gap: falling('far') && s[2].far > 5, trap: falling('far') && s[2].far > 5, archer: falling('air'), wolves: s[0].lead < s[1].lead && s[1].lead < s[2].lead, wizard: falling('far') && s[2].far > 5, slingers: true }[id];
        ok(`${id}: every right word is a part of it`, r.n === 4 && s.map((x) => x.done).join() === '0.25,0.5,0.75' && s.every((x) => x.state === 'wait') && does && r.won.done === 1 && r.won.lives === 3, r);
        ok(`${id}: a wrong word after two right ones is the end, and quick fingers do no harm`, r.bad.state === 'fail' && r.bad.lives === 2 && r.end.done === 2 && r.end.lives === 2, r);
        await p.context().close();
      }));
    });
  parts.push(async () => {
    let p, r;
  // word by word: the last heart goes in the middle of a sentence
  p = await play('all-mix');
  r = await p.evaluate(async () => { await is('wait'); S().lives = 1; S().q.note = { key: 'checkAnswer', args: [] }; const text = S().q.correctText; tap(words(false)[0]); await is('collapse'); const a = look(); await till(() => !chEl.end.hidden); return { a, right: chEl.end.innerText.includes(text.slice(1)), status: S().status }; });
  ok('word by word the last heart ends it the same way', r.a.pose === 'collapse' && r.right && r.status === 'lost', r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;
  // the plain lessons keep their summary
  p = await open(390, 800, false);
  r = await p.evaluate(async () => { chSetDev(true); chOpenMap(); chStart(chOpenLesson('mix:1a')); if (!chEl.tip.hidden) chCloseTip(); const s = chState.session; s.lives = 1; s.q.note = null; CH.FEEDBACK_MS.wrong = 1; chPickTile(s.q.tiles.find((t) => !t.correct).id); chCheck(); const t0 = performance.now(); while (chEl.end.hidden && performance.now() - t0 < 4000) await new Promise((f) => setTimeout(f, 20)); return { end: !chEl.end.hidden, knight: !!chEl.end.querySelector('.ar-knight, .ar-felled, .ar-beaten') }; });
  ok('without the arcade the summary is as before', r.end && !r.knight, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;

  // left at any moment
  p = await play();
  r = await p.evaluate(async () => {
    const out = {}, start = async () => { chStart(chOpenLesson('mix:1a')); await is('approach'); };
    const at = { approach: async () => {}, wait: () => is('wait'), ready: async () => answer(true), win: async () => { answer(true); await act(); }, act: async () => { answer(true); await till(() => look().go); await rest(200); }, fail: async () => { answer(false); await rest(200); } };
    for (const k in at) { await start(); await at[k](); const was = chScene.state(); chEl.back.click(); out[k] = [was, chScene.state(), chEl.scene.innerHTML === '', chEl.scene.hidden && chEl.act.hidden, !chState.press && !document.querySelector('.ar-tap')].join(); await rest(900); out[k] += ',' + chEl.screen.hidden; }
    await start(); await is('wait'); answer(true); await act(); await is('approach'); return { out, done: S().done.size };
  });
  ok('one can leave at any moment, and nothing goes on behind the map', ['approach', 'wait', 'ready', 'act', 'win', 'fail'].every((k) => r.out[k] === `${k === 'act' ? 'ready' : k},stopped,true,true,true,true`) && r.done === 1, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;

  // a scene that breaks never holds up a lesson
  p = await play();
  r = await p.evaluate(async () => { const err = console.error; console.error = () => {}; await is('wait'); document.querySelector('.ar-knight').remove(); chStage.knight = null; answer(true); await till(() => S().done.size === 1 && !S().q.answered); const a = { ...look(), on: chScene.on() }; answer(true); await till(() => S().done.size === 2 && !S().q.answered); console.error = err; return { a, b: look() }; });
  ok('when the scene breaks the lesson goes on without it', !r.a.on && r.a.done === 1 && r.b.done === 2 && r.b.button === 'Check', r);
  await p.evaluate(async () => { console.error = () => {}; chExit(); for (const k in CH_CHALLENGES) delete CH_CHALLENGES[k]; chStart(chOpenLesson('mix:1a')); await rest(100); answer(true); await till(() => S().done.size === 1 && !S().q.answered); });
  r = await p.evaluate(() => ({ ...look(), on: chScene.on() })); ok('also when there is nothing to put in the way', !r.on && r.done === 1, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;

  // without motion everything works, and nothing moves
  p = await play('mix:1a', { more: { reducedMotion: 'reduce' } });
  r = await p.evaluate(async () => { await is('wait'); const running = () => document.querySelector('.ar-stage').getAnimations({ subtree: true }).length, a = running(); answer(true); await rest(300); const b = look(); await act(); await till(() => S().done.size === 1 && chScene.state() === 'wait'); const c = running(); answer(false); await rest(1500); const d = look(), e = running(); await shut(); await is('wait'); return { a, b, c, d, e, f: look() }; });
  ok('with reduced motion there are only poses, and everything can still be done', r.a + r.c + r.e === 0 && r.b.go && HURT.includes(r.d.pose) && r.f.state === 'wait' && r.f.lives === 2, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;
  // the learner's move, with a real finger: a bad moment costs nothing, and nobody is ever stuck
  const centre = (p) => p.evaluate(() => { const q = document.querySelector('.ar-tap').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width, q.height]; });
  for (const id of ['trap', 'gap']) {
    p = await play('mix:1a', { only: id });
    await p.evaluate(async () => { await is('wait'); answer(true); await till(() => look().go); await rest(500); });
    const seen = [];
    for (let i = 0; i < 2; i++) { const [x, y] = await centre(p); if (id === 'trap' || !i) { await p.waitForSelector('.ar-tap.is-now'); await p.waitForSelector(id === 'trap' ? '.ar-tap:not(.is-now)' : '.ar-knight:not([data-pose="run"])'); if (id === 'gap') await p.waitForSelector('.ar-knight[data-pose="run"]'); } await p.mouse.click(x, y); seen.push(await p.evaluate(() => ({ ...look(), say: !!document.querySelector('.ar-say') }))); await p.waitForTimeout(120); }
    ok(`${id}: a press at the wrong moment only says so`, seen.every((s) => s.state === 'ready' && s.lives === 3 && s.done === 1 && s.say), seen);
    const wide = await p.evaluate(async () => { await till(() => document.querySelector('.ar-tap.is-now')); await till(() => !document.querySelector('.ar-tap.is-now')); await till(() => document.querySelector('.ar-tap.is-now')); const t0 = performance.now(); await till(() => !document.querySelector('.ar-tap.is-now')); return performance.now() - t0; });
    ok(`${id}: after two of them there is more time`, wide > 900, wide);
    const on = await p.evaluate(async () => { await rest(2500); return look(); });
    ok(`${id}: it goes on for as long as one likes`, on.state === 'ready' && on.go, on);
    await p.waitForSelector('.ar-tap.is-now'); const [x, y, w, h] = await centre(p); await p.mouse.click(x, y); await p.waitForTimeout(60);
    r = await p.evaluate(() => ({ ...look(), left: document.querySelectorAll('.ar-tap').length }));
    ok(`${id}: at the right one it is done, on a button big enough`, r.state === 'win' && !r.left && w >= 48 && h >= 48, [r, w, h]);
    r = await p.evaluate(async () => { const t0 = performance.now(); await is('approach'); return performance.now() - t0; });
    ok(`${id}: the same tap does not cut the picture short`, r > 300, r);
    await p.context().close();
  }
  p = await play('mix:1a', { only: 'goblin' });
  await p.evaluate(async () => { await is('wait'); answer(true); await till(() => document.querySelectorAll('.ar-tap').length > 1); await rest(700); });
  r = await p.evaluate(() => [...document.querySelectorAll('.ar-tap')].map((e) => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width]; }));
  ok('goblin: cuts as big as a finger and on the screen', r.length >= 2 && r.length <= 4 && r.every(([x, y, w]) => w >= 48 && x > 24 && x < 366 && y > 60 && y < 740), r);
  await p.mouse.move(r[0][0] - 40, r[0][1] - 40); await p.mouse.down();
  for (const [x, y] of r) { await p.mouse.move(x, y, { steps: 6 }); await p.waitForTimeout(60); }
  await p.mouse.up(); await p.waitForTimeout(50); r = await p.evaluate(() => look());
  ok('goblin: a finger pulled through them does it', r.state === 'win' && !r.go, r);
  // turned in the middle of it: everything stays by the characters
  await p.evaluate(async () => { await is('approach'); await is('wait'); answer(true); await till(() => look().go); await rest(600); });
  await p.setViewportSize({ width: 740, height: 360 }); await p.waitForTimeout(250);
  r = await p.evaluate(() => { const g = [...document.querySelectorAll('.ar-thing')].pop().getBoundingClientRect(); return [...document.querySelectorAll('.ar-tap')].map((e) => { const q = e.getBoundingClientRect(); return Math.round(Math.hypot(q.left + q.width / 2 - g.left - g.width / 2, q.top + q.height / 2 - g.top - g.height / 2)); }); });
  ok('goblin: the cuts stay on it when the phone is turned', r.length >= 2 && r.every((d) => d < 90), r);
  await p.evaluate(() => act()); r = await p.evaluate(() => look()); ok('and can be done there', r.state === 'win', r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;
  // the wizard comes out of smoke: before that there is nothing to see
  p = await play('mix:1a', { only: 'wizard' });
  r = await p.evaluate(async () => { const seen = [], e = chStage.thing.el, c = e.querySelector('canvas'); await till(() => { if (e.dataset.it === 'away') seen.push(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v) => v)); return e.dataset.it === 'come'; }); await is('wait'); return { n: seen.length, seen: seen.filter(Boolean).length, there: c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v) => v) }; });
  ok('the wizard is not seen before the smoke', r.n > 5 && r.seen === 0 && r.there, r);
  await p.context().close();
  // felled: grey dust, and gone into the floor
  for (const id of ['goblin', 'archer', 'wizard']) {
    p = await play('mix:1a', { only: id });
    r = await p.evaluate(async () => {
      await is('wait'); answer(true); const thing = chStage.thing.el, left = () => { const c = thing.querySelector('.ar-dust'); if (!c) return null; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, grey = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { n++; grey += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 12; } return { n, grey: n && grey / n }; };
      await act(); await till(() => left()); const first = left(); await rest(500); const then = left(); await rest(2200); return { first, then, last: thing.isConnected ? left().n : 0, hidden: thing.querySelector('.ar-figure').style.visibility };
    });
    ok(`${id}: the felled one turns to grey dust and is gone into the floor`, r.first.n > 200 && r.then.grey > 0.95 && r.last === 0 && r.hidden === 'hidden', r);
    await p.context().close();
  }
  // the wolves have the knight: they are in front
  p = await play('mix:1a', { only: 'wolves' });
  r = await p.evaluate(async () => { await is('wait'); const e = chStage.thing.el, z = (q) => +getComputedStyle(q).zIndex || 0, k = document.querySelector('.ar-knight'), before = z(e) - z(k); answer(false); await till(() => k.dataset.pose === 'kick'); return { before, then: z(e) - z(k) }; });
  ok('the wolves maul in front of the knight', r.before < 0 && r.then > 0, r);
  // standing still is not standing like a picture
  for (const who of ['man', 'woman']) {
    p = await play('mix:1a', { only: 'goblin' });
    r = await p.evaluate(async (who) => { settings.knight = who; chScene.next(); await is('wait'); const c = document.querySelector('.ar-knight canvas'), seen = {}; for (const pose of ['idle', 'ready']) { document.querySelector('.ar-knight').chPose(pose); const l = new Set(); for (let i = 0; i < 20; i++) { l.add(c.toDataURL()); await rest(90); } seen[pose] = l.size; } return seen; }, who);
    ok(`${who}: breathes while standing still`, r.idle >= 4 && r.ready >= 3, r);
    await p.context().close();
  }
  // the hole: from where one stands straight into the run; after one that failed, step by step back to there
  p = await play('mix:1a', { only: 'gap' });
  r = await p.evaluate(async () => { await is('wait'); const far = () => Math.round(chStage.thing.stop - chStage.dist), k = document.querySelector('.ar-knight'), stood = far(), poses = []; new MutationObserver(() => poses.at(-1) !== k.dataset.pose && poses.push(k.dataset.pose)).observe(k, { attributes: true, attributeFilter: ['data-pose'] }); answer(true); let most = 0; await till(() => { most = Math.max(most, far()); return k.dataset.pose === 'stumble'; }); const first = poses.join(' '); await till(() => k.dataset.pose === 'walk'); const t = performance.now(); await till(() => k.dataset.pose === 'run'); return { stood, most, first, back: Math.round(performance.now() - t), again: far() }; });
  ok('the run-up begins where one stands', r.stood === 46 && r.most <= 47 && !r.first.includes('walk'), r);
  ok('after a miss it is step by step back to there', r.back > 1300 && Math.abs(r.again - 46) <= 2, r);
  await p.context().close();
  });
  parts.push(async () => {
    let p, r;
  // three goblins; which of them comes is in tests/unit/mix.test.js
  p = await play('mix:4b', { only: 'goblin' });
  r = await p.evaluate(() => {
    const seen = {};
    for (let i = 0; i < 60; i++) {
      chScene.next(0.5, { along: i / 59 });
      const e = [...document.querySelectorAll('.ar-thing')].pop();
      seen[e.dataset.kind.split(':')[1]] = e.offsetHeight;
    }
    return seen;
  });
  ok('three goblins, each bigger than the one before', r.small < r.middle && r.middle < r.big, r);
  await p.context().close();
  });
  // archer, wolves, wizard and slingshots: a win, a wrong answer, and what happens when one does it badly
  for (const [id, rest_, hint] of [['archer', 'lying', 'near'], ['wolves', 'lying', 'fast'], ['wizard', 'lying', 'shield'], ['slingers', 'lying', 'Hold']])
    parts.push(async () => {
      let p = await play('mix:1a', { only: id }), r;
      r = await p.evaluate(async () => {
        await is('wait'); answer(true); await till(() => look().go); const a = look(); await rest(1900); const idle = look(); // nothing is done for a while
        const t0 = performance.now(); await act(); const ms = performance.now() - t0; await is('approach'); await rest(80); const k = document.querySelector('.ar-knight'), b = look(), left = k.offsetLeft;
        await is('wait'); const home = Math.abs(k.offsetLeft - left); const far = chStage.dist, th = [...document.querySelectorAll('.ar-thing')].pop(), box = (e) => e.getBoundingClientRect(); await rest(500); const chase = { by: chStage.dist - far, right: box(k).left > innerWidth * 0.35, behind: box(th).right < box(k).left + box(k).width / 2, seen: box(th).right > 60, state: look().state, pose: look().pose }; answer(false); await till(() => HURT.includes(look().pose)); const c = look(); await shut(); const poses = new Set(), w = new MutationObserver(() => poses.add(k.dataset.pose)); w.observe(k, { attributes: true }); await is('approach'); await is('wait');
        return { a, idle, ms, b, home, chase, c, up: [...poses].join(' '), d: look(), lives: S().lives, done: S().done.size, things: document.querySelectorAll('.ar-tap').length };
      });
      ok(`${id}: waits for the learner, costs nothing, and goes on`, r.a.hint.includes(hint) && r.idle.state === 'ready' && r.idle.lives === 3 && r.ms < 7000 && r.b.done === 1 && r.b.lives === 3 && (id === 'wolves' || r.home < 2) && r.things === 0, r);
      ok(`${id}: hurt in its own way, then up, then on`, r.c.pose === rest_ && r.up.includes('walk') && r.lives === 2 && r.d.state === 'wait' && r.d.pose === (id === 'wolves' ? 'run' : 'idle'), r);
      if (id === 'wolves') ok('wolves: they run after the knight, who is on the right, for as long as one thinks', r.chase.by > 20 && r.chase.right && r.chase.behind && r.chase.seen && r.chase.state === 'wait' && r.chase.pose === 'run', r.chase);
      else ok(`${id}: stands still while one thinks`, r.chase.by === 0, r.chase);
      if (id === 'wolves') {
        // an answer before they have come in: one still has to run
        const quick = await p.evaluate(async () => { answer(true); await act(); await is('approach'); answer(true); await till(() => look().go || chScene.state() === 'win'); const a = look(), th = [...document.querySelectorAll('.ar-thing')].pop().getBoundingClientRect(); return { a, right: th.right }; });
        ok('wolves: answered before they are there, they come all the same', quick.a.state === 'ready' && quick.a.go && quick.right > 20, quick);
      }
      if (id === 'wizard') {
        const s = await p.evaluate(async () => { answer(true); const far = () => chStage.thing.stop - chStage.dist; await till(() => look().go); const a = far(), two = () => [...document.querySelectorAll('.ar-tap')].map((e) => `${e.innerText.trim()}${e.disabled ? ' off' : ''}`).join(), text = two(); await rest(200); document.querySelector('.ar-tap').click(); await till(() => !document.querySelectorAll('.ar-tap')[1].disabled); const later = two(); await act(); return { a, text, later, b: far(), buttons: document.querySelectorAll('.ar-tap').length, state: chScene.state() }; });
        ok('wizard: one walks up behind the shield, and of its two buttons only the one of use can be pressed', s.a > 50 && s.text === 'Hold!,Slash! off' && s.later === 'Hold! off,Slash!' && s.b < 1 && s.buttons === 0 && s.state === 'win', s);
      }
      if (id === 'slingers') {
        // a finger that lets go too soon has to go down again
        await p.evaluate(() => answer(true));
        const q = await (await p.waitForSelector('.ar-tap')).boundingBox();
        await p.waitForTimeout(500);
        await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.waitForTimeout(300); await p.mouse.up(); await p.waitForTimeout(700);
        const early = await p.evaluate(() => look());
        await p.mouse.down(); await p.waitForTimeout(2600); await p.mouse.up();
        const late = await p.evaluate(async () => { await is('approach'); return look(); });
        ok('slingshots: let go too soon, and it only goes on', early.state === 'ready' && early.lives === 2 && late.state === 'approach' && late.done === 2, { early, late });
      }
      await p.context().close();
      p = await play('mix:1a', { only: id, more: { reducedMotion: 'reduce' } });
      r = await p.evaluate(async () => { await is('wait'); answer(true); await act(); await till(() => S().done.size === 1 && chScene.state() === 'wait'); const a = look(); answer(false); await shut(); await till(() => chScene.state() === 'wait'); return { a, b: look() }; });
      ok(`${id}: also without motion`, r.a.state === 'wait' && r.b.state === 'wait' && r.b.lives === 2, r);
      await p.context().close();
    });
  // a man or a woman: chosen on the map, kept, and the one who walks through the lesson and stands in its summary
  parts.push(async () => {
    const p = await open(390, 800, false);
    const r = await p.evaluate(async () => {
      const shirt = document.getElementById('ch-map-clothes'), choose = (v) => { chOpenMap(); shirt.click(); const e = document.querySelector(`#ch-wear-body [data-value="${v}"]`); e.click(); };
      chOpenMap(); const before = shirt.hidden; chSetDev(true); chOpenMap(); const dev = shirt.hidden; chSetArcade(true); chOpenMap(); shirt.click(); const pick = document.getElementById('ch-wear-body');
      const faces = pick.querySelectorAll('canvas').length, shown = !shirt.hidden, man = pick.querySelector('[aria-checked="true"]').dataset.value;
      pick.querySelector('[data-value="woman"]').click(); const kept = JSON.parse(localStorage.getItem('spanish-flashcards:settings')).knight, on = pick.querySelector('[aria-checked="true"]').dataset.value;
      const paint = async () => { chOpenMap(); chStart(chOpenLesson('mix:1a')); if (!chEl.tip.hidden) chCloseTip(); await new Promise((f) => setTimeout(f, 500)); const c = document.querySelector('.ar-knight canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let gold = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] > 190 && d[i + 1] > 130 && d[i + 2] < 110) gold++; chExit(); return gold; };
      const woman = await paint(); choose('man'); return { before, dev, shown, faces, man, kept, on, blonde: [woman, await paint()] };
    });
    ok('a man or a woman: chosen on the map, kept, and seen in the lesson', r.before && r.dev && r.shown && r.faces === 2 && r.man === 'man' && r.on === 'woman' && r.kept === 'woman' && r.blonde[0] > r.blonde[1] * 1.5 && r.blonde[1] >= 0 && r.blonde[0] > 40, r);
    await p.context().close();
  });
  // where the lesson is on the map
  parts.push(async () => {
    const p = await play('mix:1a'), r = await p.evaluate(async () => {
      const out = {}, bad = [];
      const see = async (id) => {
        chOpenMap(); chStart(chOpenLesson(id)); if (!chEl.tip.hidden) chCloseTip();
        const scene = chEl.scene, urls = [...scene.querySelectorAll('.ar-layer, .ar-live, .ar-drift')].map((e) => (getComputedStyle(e).backgroundImage.match(/url\("(.+)"\)/) || [])[1]).filter(Boolean);
        for (const u of new Set(urls)) { const img = new Image(); img.src = u; await img.decode().catch(() => bad.push(`${id} ${u}`)); }
        const a = [scene.dataset.place, scene.querySelectorAll('.ar-live').length, !!scene.querySelector('.ar-dragon'), getComputedStyle(document.querySelector('.ch-progress')).color, scene.querySelectorAll('.ar-layer').length];
        chExit(); return a;
      };
      for (const id of ['words:subject', 'words:people', 'verbs:2', 'words:connectors', 'words:food', 'words:numbers', 'pres-reg', 'pres-irr', 'prog-reg', 'mix:1b']) out[id] = await see(id);
      const sea = {}; for (const id of ['verbs:5', 'words:possessives', 'pres-stem', 'words:relatives', 'verbs:6', 'cut:2a', 'words:fashion', 'mix:2a', 'verbs:7', 'cut:2b', 'words:colours', 'words:animals', 'prog-irr', 'words:size', 'words:demonstratives', 'words:home', 'mix:2b']) sea[id] = await see(id);
      return { out, sea, bad, known: Object.keys({ ...out, ...sea }).filter((id) => !chLesson(id)) };
    });
    const o = r.out;
    ok('the country is as on the map: village, river, castle, great tree, fields, mountains, waterfall, mine and dragon', Object.values(o).map((x) => x[0]).join() === 'village,river,castle,tree,,mountains,waterfall,mine,dragon-far,dragon' && !r.bad.length && !r.known.length && Object.values(o).every((x) => x[4] === 10), r);
    const p2 = Object.values(r.sea);
    ok('and so are the pirate islands, with the sea behind every lesson, and dark letters by day', p2.map((x) => x[0]).join() === 'beach,jetty,town,lagoon,lighthouse,isles,cliffs,cliffs,cliffs,cliffs,wreck,ruins,ruins,treasure,treasure,lagoon,kraken' && p2.every((x) => x[4] === 10) && r.sea['verbs:5'][1] > 0 && r.sea['mix:2b'][3] !== r.sea['verbs:5'][3], r);
    ok('smoke, water and fire move there, and the dragon only flies near its castle', o['words:subject'][1] > 0 && o['pres-reg'][1] > 0 && o['pres-irr'][1] > 0 && Object.keys(o).filter((id) => o[id][2]).join() === 'pres-reg,prog-reg,mix:1b', r);
    ok('in the evening the letters are light', o['mix:1b'][3] !== o['words:food'][3] && o['prog-reg'][3] === o['mix:1b'][3], r);
    await p.context().close();
  });
  // what is felt, and when
  parts.push(async () => {
    const out = {};
    for (const id of ['goblin', 'gap', 'wizard']) {
      const p = await play('mix:1a', { only: id });
      out[id] = await p.evaluate(async () => {
        const felt = []; for (const k of Object.keys(Haptics)) if (typeof Haptics[k] === 'function') { const f = Haptics[k]; Haptics[k] = () => { felt.push(k); f(); }; }
        await is('wait'); answer(true); felt.length = 0; await act(); await is('approach'); const right = felt.join(' '); await is('wait'); answer(false); felt.length = 0; await shut(); return { right, wrong: felt.join(' ') };
      });
      await p.context().close();
    }
    ok('every press, cut and landing is felt, and so is being hit', /^(press hit ){2,4}blow$/.test(out.goblin.right) && /press hit$/.test(out.gap.right) && /^(press )+hit [a-z ]*hit select press blow$/.test(out.wizard.right) && Object.values(out).every((x) => x.wrong === 'hurt'), out);
  });
  parts.push(async () => {
    // the camera comes nearer for the action, and goes back without a leap, after a right answer and after a wrong one
    const p = await play('mix:1a', { only: 'trap' });
    const r = await p.evaluate(async () => {
      await is('wait');
      const cam = document.querySelector('.ar-cam'), seen = []; let on = true;
      const look1 = () => { if (chScene.state() === 'approach' || chScene.state() === 'win') seen.push([performance.now(), new DOMMatrix(getComputedStyle(cam).transform).a]); if (on) requestAnimationFrame(look1); };
      look1(); answer(true); await act(); await is('wait'); answer(false); await shut(); await is('wait'); on = false;
      // the jolts are left out: only what the transition does
      let worst = 0; seen.forEach(([t, z], i) => { if (i && t - seen[i - 1][0] < 40) worst = Math.max(worst, seen[i - 1][1] - z); });
      return { most: Math.max(...seen.map((s) => s[1])), worst, end: seen.pop()[1] };
    });
    ok('the camera goes back smoothly', r.most > 1.2 && r.worst < 0.03 && Math.abs(r.end - 1) < 0.01, r);
    await p.context().close();
  });
  await Promise.all([0, 1, 2, 3, 4, 5, 6].map(async () => { while (parts.length) await parts.shift()(); }));

  await b.close();
  console.log('errors', JSON.stringify(errors.slice(0, 3)), 'FAILS', fails);
  process.exit(fails || errors.length ? 1 : 0);
})();
