// The arcade lessons of the pirate world: every meeting, answered right and wrong, with a finger.  npm test arcade-pirate
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
const IDS = ['hole', 'small', 'fishman', 'barrels', 'parrot', 'chest', 'clumsy', 'rope', 'middle', 'bomber', 'cannon', 'mermaid', 'big', 'duel'];
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({});
  const open = async (more = {}) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, ...more })).newPage();
    p.on('pageerror', (e) => errors.push(e.stack));
    p.on('console', (m) => m.type() === 'error' && /arcade/.test(m.text()) && errors.push(m.text()));
    await p.goto(URL);
    await p.evaluate(() => {
      chSetDev(true); chSetArcade(true); chOpenMap();
      window.S = () => chState.session;
      window.rest = (ms) => new Promise((f) => setTimeout(f, ms));
      window.till = async (f, ms = 15000) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await rest(15); return !!f(); };
      window.is = (state) => till(() => chScene.state() === state);
      window.words = (right) => { const { q } = S(), used = new Set(); return right ? q.accepted[0].map((w) => q.tiles.find((t) => t.text === w && !used.has(t.id) && used.add(t.id)).id) : [q.tiles.find((t) => !t.correct && !q.accepted.some((w) => w.includes(t.text))).id]; };
      window.tap = (t) => document.querySelector(`#ch-tiles [data-id="${t}"]`).click();
      window.answer = (right) => { S().q.note = null; words(right).forEach(tap); if (S().answerMode === 'build') document.getElementById('ch-check').click(); };
      window.only = (id) => { for (const k in CH_MEETINGS) if (k !== id) delete CH_MEETINGS[k]; };
      window.begin = (lesson) => { chStart(chOpenLesson(lesson)); if (!chEl.tip.hidden) chCloseTip(); };
      window.pose = () => document.querySelector('.ar-crew').dataset.pose;
      window.shut = async () => { await till(() => !chEl.tip.hidden); const text = chEl.tip.innerText; await rest(270); const x = document.querySelector('[data-tip-close]'); if (!x) throw Error(`no way to close: ${chEl.tip.outerHTML.slice(0, 500)}`); x.click(); return text; };
      // presses whatever is green, as soon as it is, until the scene has gone on
      window.press = async () => {
        const seen = [];
        const now = await till(() => {
          const e = document.querySelector('.ar-tap.is-now');
          if (e) {
            const name = e.innerText.trim() || 'cut';
            if (seen[seen.length - 1] !== name) seen.push(name);
            e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
          }
          return chScene.state() === 'win' || !chScene.on();
        });
        return { seen, now };
      };
    });
    return p;
  };
  const parts = [];

  // each of them: right, then wrong
  const CALLS = { hole: 'Jump!', small: 'cut', fishman: 'cut', barrels: 'Jump!,Attack!', parrot: 'Throw!', chest: 'Jump!,Stomp! Stomp! Stomp!', clumsy: 'cut', rope: 'Grab!', middle: 'cut', bomber: 'Fire!', cannon: 'Throw!', mermaid: 'Cover your ears!,Kick!', big: 'Dodge!,Attack!', duel: 'Fire!' };
  const FREE = ['clumsy']; // he knocks himself out: a wrong answer costs nothing
  // in turn the pirate and the knight, a man and a woman: all of them can do everything
  IDS.forEach((id, i) => parts.push(async () => {
    const p = await open(), r = await p.evaluate(async ([id, i]) => {
      settings.outfit = ['pirate', 'knight'][i % 2]; settings.knight = ['man', 'woman'][(i >> 1) % 2];
      only(id); begin(id === 'mermaid' ? 'words:possessives' : 'verbs:5');
      const out = { meets: chEl.scene.dataset.meets, came: await is('wait') };
      answer(true);
      const glad = new Set(), see = setInterval(() => glad.add(pose()), 20);
      Object.assign(out, await press());
      out.next = await till(() => ['approach', 'wait'].includes(chScene.state()));
      out.again = await is('wait'); // the last scene is over, and the next one stands there
      clearInterval(see); out.cheers = [...glad].filter((x) => x.startsWith('cheer')).length;
      out.done = S().done.size; out.lives = S().lives;
      answer(false);
      out.fails = await is('fail');
      const poses = new Set(); let last = ''; const look = setInterval(() => { if (chScene.on()) poses.add((last = pose())); }, 20);
      await till(() => !chEl.tip.hidden); out.read = last; out.foes = chStage.crew.world.things.filter((a) => a.layer === 0 && !a.hidden && a.who !== 'props').length;
      out.note = await shut(); clearInterval(look);
      out.hurt = ['lie', 'liesword', 'blasted', 'hang', 'egged', 'soaked', 'dodgesword', 'confused'].filter((x) => poses.has(x)).length;
      out.on = await is('wait'); out.after = S().lives; await till(() => ['idle', 'ready'].includes(pose()), 500); out.stands = pose();
      chExit(); out.left = chEl.scene.innerHTML + chEl.act.innerHTML;
      return out;
    }, [id, i]);
    ok(`${id}: pressed in time it is won`, r.meets === id && r.came && r.now && r.seen.filter((x, i) => r.seen.indexOf(x) === i).join() === CALLS[id] && r.next && r.again && r.done === 1 && r.lives === 3, r);
    ok(`${id}: a wrong answer ${FREE.includes(id) ? 'costs nothing, he only wonders' : 'hurts and costs one heart'}, and on one goes`, r.fails && r.hurt && /Answer/.test(r.note) && r.on && r.after === (FREE.includes(id) ? 3 : 2) && ['idle', 'ready'].includes(r.stands) && r.left === '', r);
    ok(`${id}: nobody cheers in the middle of a lesson, and what was wrong comes when all is over`, !r.cheers && ['idle', 'ready', 'confused'].includes(r.read) && !r.foes, r);
    await p.context().close();
  }));
  // too early
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      only('big'); begin('verbs:5'); await is('wait'); answer(true);
      await till(() => document.querySelector('.ar-tap')); await rest(200);
      document.querySelector('.ar-tap').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
      const said = (document.querySelector('.ar-say') || {}).textContent;
      return { said, ...(await press()), lives: S().lives };
    });
    ok('pressed too early it only says so', r.said === 'Too early!' && r.now && r.lives === 3, r);
    await p.context().close();
  });
  // the marks are there all at once; a barrel that one does not jump over costs nothing; and however somebody falls, the dust lies on the road
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      const out = {}, all = { ...CH_MEETINGS };
      for (const id of ['fishman', 'clumsy']) {
        Object.assign(CH_MEETINGS, all); only(id); begin(id === 'mermaid' ? 'words:possessives' : 'verbs:5'); await is('wait'); answer(true);
        await till(() => document.querySelector('.ar-tap')); out[id] = document.querySelectorAll('.ar-tap.is-cut').length;
        const foe = chStage.crew.world.things.find((a) => a.who === id);
        await press(); await till(() => foe.crumbs > 800);
        const { e } = foe.dust, px = e.getContext('2d').getImageData(0, 0, e.width, e.height).data; let low = 0;
        for (let i = 3; i < px.length; i += 4) if (px[i]) low = Math.floor(i / 4 / e.width);
        out[`${id}-floor`] = foe.frame[5] + low; chExit();
      }
      Object.assign(CH_MEETINGS, all); only('barrels'); begin('verbs:5'); await is('wait'); answer(true);
      await till(() => (document.querySelector('.ar-say.is-small') || {}).textContent === 'Good dodge!'); out.dodged = !!document.querySelector('.ar-say.is-small'); await till(() => /Attack/.test((document.querySelector('.ar-tap') || {}).innerText)); out.missed = S().lives; out.pressed = (await press()).now; chExit();
      return out;
    });
    ok('the marks are there all at once, more of them on a bigger one', r.fishman === 2 && r.clumsy === 4, r);
    ok('the dust falls down to the road, and no further', ['fishman-floor', 'clumsy-floor'].every((k) => r[k] >= 1 && r[k] <= 5), r);
    ok('a barrel that is not jumped over costs no heart', r.missed === 3 && r.dodged && r.pressed, r);
    await p.context().close();
  });
  // one barrel at first, later two and three; each is kicked by itself, the one on top first; and he has no hook
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      const out = {}, start = chScene.start; only('barrels');
      for (const along of [0.1, 0.5, 0.9]) {
        chScene.start = (box, o) => start(box, { ...o, along }); begin('verbs:5'); await is('wait');
        const { kegs, gob } = chStage.crew.world, high = kegs.map((k) => k.y < 0), rolled = []; answer(false);
        await till(() => { kegs.forEach((k, i) => k.rate && !rolled.some(([n]) => n === i) && rolled.push([i, Math.round(gob.x - k.x)])); return rolled.length === kegs.length; });
        out[along] = [kegs.length, high.lastIndexOf(true), rolled.map(([i]) => i).join(''), rolled.every(([, far]) => far > 20 && far < 60), gob.look.includes('-bare')]; chExit();
      }
      chScene.start = start;
      return out;
    });
    ok('one barrel, two, then three; the top one goes first, and he goes to each to kick it', JSON.stringify(Object.values(r)) === '[[1,-1,"0",true,true],[2,-1,"01",true,true],[3,0,"012",true,true]]', r);
    await p.context().close();
  });
  // three fish: a tower, one mark on each, and whoever is above comes down
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      only('small'); begin('verbs:5'); await is('wait'); const stacked = await till(() => (chStage.crew.world.tower || []).filter((g) => g && g.move === 'idle').length === 3, 4000); answer(true);
      await till(() => document.querySelectorAll('.ar-tap.is-cut').length === 3); await rest(300);
      const w = chStage.crew.world, up = () => w.gobies.filter((g) => !g.hidden && !g.dust).map((g) => Math.round(g.y)).sort((a, b) => b - a), before = up();
      const low = [...document.querySelectorAll('.ar-tap.is-cut')].sort((a, b) => b.getBoundingClientRect().y - a.getBoundingClientRect().y)[0];
      low.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })); low.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
      await rest(500);
      const left = document.querySelectorAll('.ar-tap.is-cut:not(.is-hit)').length, after = up();
      return { stacked, before, after, left, ...(await press()) };
    });
    ok('three fish stand on each other before one answers; the lowest one cut out, the others come down', r.stacked && r.before.join() === '0,-56,-112' && r.after.slice(-2).join() === '0,-56' && r.now, r);
    const bad = await p.evaluate(async () => {
      await is('wait'); const w = chStage.crew.world, apart = []; await till(() => w.tower.filter((g) => g && g.move === 'idle').length === 3);
      answer(false); await till(() => { if (w.tower.every((g) => !g.hidden)) apart.push(Math.max(...w.tower.map((g) => Math.abs(g.x - w.tower[0].x)))); return w.tower.every((g) => g.hidden); });
      return { apart: Math.max(...apart), left: w.tower[0].x < w.h.x, lives: S().lives };
    });
    ok('after a wrong answer the whole tower runs past him together', bad.apart < 8 && bad.left && bad.lives === 2, bad);
    await p.context().close();
  });
  // the sight comes to the mark by itself and stays there for as long as one likes
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      only('bomber'); begin('verbs:5'); await is('wait'); answer(true);
      await till(() => document.querySelector('.ar-tap')); const t0 = performance.now(); await till(() => document.querySelector('.ar-tap.is-now')); const ms = performance.now() - t0;
      await rest(2500);
      return { ms, stays: !!document.querySelector('.ar-tap.is-now'), ...(await press()) };
    });
    ok('the sight is on the mark in half a second, and stays there', r.ms < 900 && r.stays && r.now, r);
    await p.context().close();
  });
  // word by word
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      only('big'); chStart({ ...chOpenLesson('cut:2a'), answerMode: 'immediate' }); if (!chEl.tip.hidden) chCloseTip();
      const four = () => { for (let i = 0; i < 80 && S().q.accepted[0].length < 3; i++) { chData.inv = { skip: 3 }; chRenderTiles(); document.querySelector('[data-item="skip"]').click(); } S().q.note = null; return S().q.accepted[0].length; };
      await is('wait'); const n = four(), where = () => chStage.dist + chStage.shift, at = [where()];
      tap(words(true)[0]); await rest(1500); at.push(where());
      const button = !!document.querySelector('.ar-tap');
      if (n > 1) words(true).slice(1).forEach(tap);
      const won = await is('win'), no = !document.querySelector('.ar-tap');
      await is('wait'); tap(words(false)[0]); const lost = await is('fail'); await shut(); const on = await is('wait');
      return { n, at, button, won, no, lost, on, lives: S().lives, mode: S().answerMode };
    });
    ok('word by word there is no button: each right word brings one nearer, the last one wins', r.mode === 'immediate' && !r.button && r.no && r.won && (r.n < 2 || r.at[1] > r.at[0] + 2), r);
    ok('and a wrong word is the end of it', r.lost && r.on && r.lives === 2, r);
    await p.context().close();
  });
  // a tap on the scene, answers before anything has arrived, and leaving in the middle
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      begin('verbs:5'); await is('wait'); answer(false); await is('fail'); await rest(400);
      const t0 = performance.now(); chScene.hurry(true); await till(() => !chEl.tip.hidden); const ms = performance.now() - t0; await shut(); await is('approach');
      answer(true); const early = await press(); await is('approach'); answer(true); const both = await press();
      const done = S().done.size; await is('approach'); answer(false); await is('fail'); await rest(200); chExit(); await rest(600);
      return { ms, early: early.now, both: both.now, done, gone: chEl.scene.innerHTML === '' && !chScene.on() };
    });
    ok('a tap on the scene ends it', r.ms < 900, r);
    ok('answered long before it is there, it is won all the same; and one can leave at any time', r.early && r.both && r.done === 2 && r.gone, r);
    await p.context().close();
  });
  // whoever is beaten off leaps into open water, wherever it is, and not into a house, a rock or the ground
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      only('barrels');
      const out = {};
      for (const [lesson, place] of [['verbs:5', 'beach'], ['words:possessives', 'jetty'], ['pres-stem', 'town'], ['mix:2b', 'kraken'], ['words:relatives', 'lagoon']]) {
        begin(lesson); await is('wait');
        const { coast } = chStage.crew.world, layers = chStage.layers;
        out[place] = { is: chEl.scene.dataset.place, open: coast.at.filter(Boolean).length / coast.at.length, high: Math.max(...coast.at), layers: layers.length };
        chExit();
      }
      return out;
    });
    ok('the sea is close behind the road everywhere, and there is room to leap into it', Object.entries(r).every(([k, x]) => x.is === k && x.open > 0.5 && x.high > 15 && x.high < 45), r);
    await p.context().close();
  });
  // the end, both ways
  parts.push(async () => {
    const p = await open(), r = await p.evaluate(async () => {
      begin('verbs:5'); await is('wait'); S().lives = 1; answer(false); const down = await is('collapse'); await till(() => pose() === 'beaten', 500); const at = pose(); await till(() => !chEl.end.hidden);
      const text = chEl.end.innerText, who = !!chEl.end.querySelector('.ar-end .ar-crew canvas');
      CH.FEEDBACK_MS.correct = 50; chStart(chOpenLesson('verbs:5')); if (!chEl.tip.hidden) chCloseTip();
      const t0 = performance.now(); while (chEl.end.hidden && performance.now() - t0 < 25000) { if (S() && S().status === 'playing' && !chState.locked && !S().q.answered) answer(true); await rest(10); }
      return { down, at, who, text, won: S().status, past: chEl.end.querySelectorAll('.ar-past .ar-still, .ar-past svg').length };
    });
    ok('out of hearts one goes down, and the summary says what it was', r.down && r.at === 'beaten' && r.who && /Felled by/.test(r.text), r);
    ok('a whole lesson can be won, and the summary shows what one got past', r.won === 'won' && r.past > 0, r);
    await p.context().close();
  });
  // without motion
  parts.push(async () => {
    const p = await open({ reducedMotion: 'reduce' }), r = await p.evaluate(async () => {
      begin('verbs:5'); await is('wait'); answer(true); const a = await press(), n = S().done.size; await is('wait'); answer(false); await is('fail'); const text = await shut(); await is('wait');
      return { a, n, text, lives: S().lives };
    });
    ok('without motion there is one press, and nothing to time', r.a.now && r.a.seen.length === 1 && r.n === 1 && /Answer/.test(r.text) && r.lives === 2, r);
    await p.context().close();
  });
  // the endless battle: here a bad moment counts
  ['hole', 'rope', 'middle', 'duel', 'mermaid', 'chest'].forEach((id) => parts.push(async () => {
    const p = await open(), r = await p.evaluate(async (id) => {
      only(id); chWorlds().forEach((w) => { chData.bosses[`wb3:${w.id}`] = { defeated: true }; }); chOpenMap();
      chStart(chOpenEndless('act:w2')); if (!chEl.tip.hidden) chCloseTip();
      const hurt = await till(() => S().lives === 2, 14000), up = await till(() => ['approach', 'wait', 'ready'].includes(chScene.state())), won = await press();
      const score = (await till(() => chState.meta.score === 1)) && 1; chExit();
      return { hurt, up, won, score };
    }, id);
    ok(`${id}: in the endless battle doing nothing costs a heart, and the next one can be won`, r.hurt && r.up && r.won.now && r.score, r);
    await p.context().close();
  }));

  for (let i = 0; i < parts.length; i += 7) await Promise.all(parts.slice(i, i + 7).map((f) => f()));
  console.log('errors', errors.slice(0, 5), 'FAILS', fails);
  await b.close();
  process.exit(fails || errors.length ? 1 : 0);
})();
