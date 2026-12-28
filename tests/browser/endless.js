// The endless runs beside the boss of a world, and the noises of the arcade lessons.  npm test endless
const { chromium } = require('playwright');
const URL = require('../support/app.cjs').url;
(async () => {
  let fails = 0;
  const errors = [];
  const ok = (name, good, info) => { if (!good) fails++; console.log(good ? 'PASS' : 'FAIL', name, good ? '' : JSON.stringify(info).slice(0, 900)); };
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const open = async (more = {}) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, ...more })).newPage();
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.addInitScript(() => {
      window.heard = [];
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (at) { heard.push(this.buffer.length); return start.call(this, at); };
      window.rest = (ms) => new Promise((f) => setTimeout(f, ms));
      window.till = async (f, ms = 40000) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await rest(20); return f(); };
      window.said = new Set();
      window.names = () => [...said];
      // does everything at the right moment
      window.bot = () => setInterval(() => {
        const cut = document.querySelector('.ar-tap.is-cut'), id = chStage.thing && chStage.thing.id;
        if (cut) return cut.chHit();
        [...document.querySelectorAll('.ar-tap.is-pad.is-now:not(:disabled)')].forEach((e, i) => {
          if (e.dataset.held) return;
          if (id !== 'slingers' && (id !== 'wizard' || i)) return e.chHit();
          e.dataset.held = '1';
          e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
        });
      }, 40);
    });
    await p.goto(URL);
    await p.evaluate(() => { const { noise } = Sounds; Sounds.noise = (name, ...more) => { said.add(name); return noise(name, ...more); }; });
    return p;
  };
  const beaten = (p) => p.evaluate(() => { chWorlds().forEach((w) => { chData.bosses[`wb3:${w.id}`] = { defeated: true }; }); chOpenMap(); });
  const arcade = async (p) => { await p.evaluate(() => { chSetDev(true); chSetArcade(true); }); await beaten(p); };
  const parts = [
    async () => {
      const p = await open();
      const count = () => p.evaluate(() => document.querySelectorAll('[data-endless]').length);
      await p.evaluate(() => { chWorlds().forEach((w) => { chData.bosses[`wb3:${w.id}`] = { defeated: true }; }); chOpenMap(); });
      const plain = await count();
      await p.evaluate(() => { chSetDev(true); chOpenMap(); });
      const dev = await count();
      await p.evaluate(() => { chSetArcade(true); chOpenMap(); });
      ok('not before the boss is beaten, in Developer Mode neither', (await p.evaluate(() => { const kept = chData.bosses; chData.bosses = {}; chOpenMap(); const n = document.querySelectorAll('[data-endless]').length; chData.bosses = kept; return n; })) === 0);
      await beaten(p);
      const r = await p.evaluate(async () => {
        await rest(2500);
        return chWorlds().map((w) => {
          const A = chAtlas(), R = A.regions.find((x) => x.id === w.id), boss = A.at[`wb3:${w.id}`], others = R.stops.concat(R.sides);
          return ['ask', 'act'].map((k) => { const q = chWorld.spots[`${k}:${w.id}`]; return { side: Math.sign(q.x - boss.x), far: Math.abs(q.x - boss.x), down: q.y - boss.y, room: Math.min(...others.map((s) => Math.hypot(s.x - q.x, s.y - q.y))) }; });
        });
      });
      ok('the endless runs are only there with the arcade lessons on', plain === 0 && dev === 0 && (await count()) > 0, [plain, dev]);
      ok('in every world left and right of the boss, a little lower, and clear of the lessons', r.every(([a, z]) => a.side === -1 && z.side === 1 && [a, z].every((q) => q.far >= 220 && q.far <= 400 && q.down > 0 && q.down <= 200 && q.room > 130)), r);
      await p.evaluate(() => chMapSelect(document.querySelector('[data-endless="act:w1"]')));
      const panel = await p.evaluate(() => chMapEls.sheet.innerText);
      await p.locator('[data-start-endless]').click();
      ok('its panel says what it is, and starts it', /Endless battle/.test(panel) && /Record: 0/.test(panel) && (await p.evaluate(() => chState.meta.endless)) === 'act:w1', panel);
    },
    async () => {
      const p = await open();
      await arcade(p);
      const r = await p.evaluate(async () => {
        chStart(chOpenEndless('act:w1'));
        const it = bot(), paces = [];
        await till(() => { paces.push(chStage.pace); return chState.meta.score >= 7; }, 70000);
        clearInterval(it);
        const { score } = chState.meta, { lives } = chState.session;
        const bar = chEl.count.textContent, none = chEl.prompt.textContent + chEl.tiles.textContent;
        chExit();
        return { score, lives, faster: paces.pop() > paces[0], bar, none, best: chData.endless['act:w1'], names: names() };
      });
      ok('without questions: at the right moment nothing is lost, and it gets faster', r.score >= 7 && r.lives === 3 && r.faster && !r.none && r.bar.startsWith('7'), r);
      ok('walking out keeps how far one got', r.best >= 7, r);
      ok('one hears the steps and what stands in the way', ['step', 'ready'].every((n) => r.names.includes(n)) && r.names.length > 7, r.names);
    },
    ...['gap', 'goblin', 'trap', 'archer', 'wolves', 'wizard', 'slingers'].map((id) => async () => {
      const p = await open();
      await arcade(p);
      const r = await p.evaluate(async (id) => {
        for (const k in CH_CHALLENGES) if (k !== id) delete CH_CHALLENGES[k];
        chStart(chOpenEndless('act:w1'));
        await till(() => chState.session.lives === 2);
        const one = { lives: chState.session.lives, score: chState.meta.score };
        const it = bot();
        await till(() => chState.meta.score === 1);
        clearInterval(it);
        const after = { lives: chState.session.lives, score: chState.meta.score, names: names() };
        return { one, after };
      }, id);
      ok(`${id}: doing nothing costs a heart, and the next one can be won`, r.one.lives === 2 && r.one.score === 0 && r.after.lives === 2 && r.after.score === 1, r);
      ok(`${id}: getting hurt is heard`, r.after.names.includes('hurt'), r.after.names);
    }),
    async () => {
      const p = await open();
      await arcade(p);
      const r = await p.evaluate(async () => {
        CH.FEEDBACK_MS.correct = 50;
        chStart(chOpenEndless('ask:w1'));
        const ids = [], q = () => chState.session.q;
        const go = async (right) => { await till(() => !chState.locked && !q().answered); q().note = null; ids.push(q().id); const used = new Set(); (right ? q().accepted[0].map((w) => q().tiles.find((t) => t.text === w && !used.has(t.id) && used.add(t.id)).id) : [q().tiles.find((t) => !t.correct).id]).forEach(chPickTile); chCheck(); await rest(10); };
        for (let i = 0; i < 80; i++) await go(true);
        const on = chState.session.status, items = chEl.items.children.length;
        for (let i = 0; i < 3; i++) await go(false);
        await till(() => !chEl.end.hidden);
        const text = chEl.end.innerText, best = chData.endless['ask:w1'];
        chEl.end.querySelector('[data-act="retry"]').click();
        return { on, items, kinds: new Set(ids.map((i) => i.split(':')[0])).size, own: new Set(ids).size, text, best, again: [chState.meta.endless, chState.meta.score, chState.meta.record, chState.session.lives] };
      });
      ok('questions go on after the first lot, from all of the world, and none comes twice so soon', r.on === 'playing' && r.kinds >= 5 && r.own >= 80, r);
      ok('no items there: everyone has the same chances', r.items === 0, r.items);
      ok('out of hearts it is over, with the score; Retry begins a new one against the record', /The run is over/.test(r.text) && /80/.test(r.text) && r.best === 80 && r.again.join() === 'ask:w1,0,80,3', r);
    },
    async () => {
      const p = await open();
      await arcade(p);
      const r = await p.evaluate(async () => {
        const out = {};
        chStart(chOpenLesson('mix:1a'));
        chCloseTip();
        await till(() => chScene.state() === 'wait');
        const q = chState.session.q;
        chPickTile(q.tiles[0].id);
        chUnpick(q.tiles[0].id);
        out.on = names();
        changeSetting('sounds', false);
        heard.length = 0;
        chPickTile(q.tiles[0].id);
        await rest(300);
        out.off = heard.length;
        changeSetting('sounds', true);
        chExit();
        chSetArcade(false);
        chStart(chOpenLesson('mix:1a'));
        heard.length = 0;
        chPickTile(chState.session.q.tiles[0].id);
        await rest(300);
        out.plain = heard.length;
        out.bad = Object.keys(CH_NOISES).filter((k) => { const x = chNoise(k), top = x.reduce((m, y) => Math.max(m, Math.abs(y)), 0); return !(top > 0.03 && top < 0.95) || Math.abs(x[x.length - 1]) > 0.01; });
        const known = Object.values(CH_CHALLENGES).flatMap((c) => Object.values(c.hear || {}).concat((c.kinds || [c]).flatMap((k) => c.win.concat(k.fail)).map((s) => s.hear).filter(Boolean)));
        out.missing = known.filter((n) => !CH_NOISES[n]);
        return out;
      });
      ok('words and steps are heard in an arcade lesson', ['step', 'word', 'word-back'].every((n) => r.on.includes(n)), r);
      ok('the switch in Options silences them, and the plain lessons have none', r.off === 0 && r.plain === 0, r);
      ok('no noise is too loud, empty or cut off, and every one that is asked for is there', !r.bad.length && !r.missing.length, r);
    },
  ];
  const work = async () => { while (parts.length) await parts.shift()(); };
  await Promise.all([1, 2, 3, 4, 5].map(work));
  ok('no page errors', !errors.length, errors);
  await b.close();
  console.log(`${fails} fails`);
  process.exit(fails ? 1 : 0);
})();
