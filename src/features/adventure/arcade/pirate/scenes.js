// Every meeting in the pirate world, with the right answer and the wrong one, as whole scenes on the stage (world.js). They were judged one by
// one on the page in _animation-tester/. The character h stands at x 0 when one begins.
//
//   set(w)       who is there
//   right(w, h)  w.cue asks for the learner's move (cues.js): button(…).now() and mark(…) go on when it is made; what is marked as last is won
//   wrong(w, h)  w.up(h), or w.read(), is where one stays until what was wrong has been read
//   missed       in an endless battle: a bad moment leads to the wrong scene from where one is; otherwise one is only knocked down (play.js)

import { any, chLooks, ease, lerp } from './crew.js';

const REACH = 46; // how far before an enemy one stands to hit it with the sword
const two = (list) => { const a = any(list); return [a, any(list.filter((x) => x !== a))]; };
// The blow lands with the fourth picture. last: the enemy crumbles; false: he only stands there; gone: when that is over
async function cut(w, h, e, slash, last) {
  await w.cue.mark(e, slash, last);
  await w.play(h, slash, 3);
  w.fx('spark', e.x - 10, -40, { layer: 2 });
  w.host.buzz(last ? 'blow' : 'hit');
  if (e.crew.big) w.shake = 0.4;
  const gone = last ? w.vanish(e) : w.play(e, 'hit').then(() => e.set(last === false ? 'stuck' : 'idle'));
  await w.rest(h);
  h.set('ready');
  return { gone };
}
const cheer = (w, h) => w.play(h, 'cheer').then(() => h.set('idle'));
const won = async (w, h) => { await w.play(h, 'cheersword'); await w.sheathe(h); };
const fire = (w, x, y, more) => { w.fx('muzzle', x, y, { layer: 2, ...more }); w.shake = 0.35; };
const splashes = (w, x, y, far) => [-far, 0, far].forEach((i) => w.fx('splash', x + i, y + Math.abs(i) / 4, { layer: 0 }));

const RIM = 14; // so far before the edge of a hole one hangs on it: the pictures are drawn for that
async function caught(w, h, x) {
  h.x = x;
  h.y = 0;
  h.under = undefined;
  w.shake = 0.5;
  w.host.buzz('hurt');
  w.fx('puff', x + RIM + 8, 2, { layer: 2 });
  await w.play(h, 'edge');
  h.set('hang');
  await w.wait(0.6);
}

export const CH_SCENES = {
  hole: {
    missed: true,
    set(w) { w.holes.push({ x0: 100, x1: 166 }); },
    async right(w, h) {
      await w.cue.leap(h, 62, 94);
      await w.jump(h, 194, 46);
      w.fx('puff', h.x, 2);
      await w.rest(h);
      h.set('idle');
    },
    async wrong(w, h) {
      const edge = 166 - RIM;
      await w.go(h, Math.max(70, h.x));
      h.set('jump');
      await w.wait(h.until(2));
      const { x } = h;
      await w.over(0.24, (u) => { h.x = lerp(x, 120, u); h.y = -20 * Math.sin((u * Math.PI) / 2); });
      h.set('fall');
      h.under = 26;
      await w.over(0.24, (u) => { h.x = lerp(120, edge - 3, u); h.y = lerp(-20, 34, u * u); });
      await caught(w, h, edge);
      await w.read();
      await w.play(h, 'climb');
      h.x += h.crew.moves.climb.ends;
      h.set('idle');
    },
  },
  small: {
    set(w) { const c = two(chLooks('goby')); w.gobies = [0, 1, 2].map((i) => w.add('goby', 104 + i * 48, { look: c[i % 2], move: 'hop', t: i * 210 })); },
    async right(w, h) {
      await w.unsheathe(h);
      let c;
      for (const [n, g] of w.gobies.entries()) {
        await w.go(h, g.x - REACH, 'runsword');
        h.set('ready');
        c = await cut(w, h, g, ['slash1', 'slash2', 'slash1'][n], n === 2 || 'one');
      }
      await c.gone;
      await won(w, h);
    },
    async wrong(w, h) {
      await w.unsheathe(h);
      await w.play(h, 'miss');
      h.set('ready');
      await Promise.all(w.gobies.map(async (g, i) => {
        await w.wait(i * 0.22);
        await w.go(g, h.x + 34 + i * 20, 'run');
        await w.play(g, 'bite', 2);
        w.fx('spark', h.x + 10, -44);
        if (i < 2) h.set('dodgesword');
        else await w.knocked(h, 34, 'hurt');
        await w.rest(g);
        g.set('laugh');
      }));
      await w.wait(0.7);
      await Promise.all(w.gobies.map(async (g, i) => { await w.wait(i * 0.2); await w.overboard(g, 1, 40); }));
      await w.up(h);
    },
  },
  rope: {
    missed: true,
    set(w) {
      w.holes.push({ x0: 70, x1: 226, sea: true });
      const line = (w.line = { from: [148, -232], long: 152, a: -0.5, mast: 250 });
      w.ropes.push(line);
      w.sway = true;
      (async () => { while (w.sway) await w.over(0.1, () => { if (w.sway) line.a = -0.42 - 0.08 * Math.sin(w.now * 2.4); }); })();
    },
    async right(w, h) {
      const r = w.line, end = () => [r.from[0] + Math.sin(r.a) * (r.long - 8), r.from[1] + Math.cos(r.a) * (r.long - 8)];
      const hold = (u = 1, from = [h.x, h.y]) => {
        [h.x, h.y] = from;
        const [a, b] = end(), n = h.hand(1);
        h.x = lerp(from[0], from[0] + a - n[0], u);
        h.y = lerp(from[1], from[1] + b - n[1], u);
      };
      const grab = w.cue.button('grabNow', 'hand', 'ropeHint');
      await w.go(h, 50);
      h.set('grab');
      await w.wait(h.until(2));
      await grab.now();
      w.sway = false;
      const at = [h.x, h.y], a0 = r.a;
      h.layer = 2;
      await w.over(h.length() - h.until(2), (u) => { r.a = lerp(a0, -0.5, u); hold(ease(u), at); });
      h.set('swing');
      // to and fro, and off at the far end
      const go = w.cue.button('letGoNow', 'up', 'ropeHint'), swing = (from, to) => w.over(((to - from) * 0.85), (u) => { r.a = -0.5 * Math.cos((from + (to - from) * u) * Math.PI); hold(); });
      await swing(0, 0.9);
      await go.now({ last: true });
      await swing(0.9, 1);
      h.set('letgo');
      const { x, y } = h, fly = h.until(3);
      w.over(2.2, (u) => { r.a = 0.5 * Math.cos(u * 11) * (1 - u) - 0.42 * u; });
      await w.over(fly + 0.1, (u) => { h.x = lerp(x, 254, u); h.y = lerp(y, 0, u * u) - 22 * Math.sin(u * Math.PI); });
      h.y = 0;
      h.layer = 1;
      w.fx('puff', h.x, 2);
      await w.rest(h);
      await cheer(w, h);
    },
    async wrong(w, h) {
      await w.go(h, 50);
      h.set('grab');
      await w.wait(h.until(2));
      const { x } = h;
      await w.over(0.3, (u) => { h.x = lerp(x, 100, u); h.y = -20 * Math.sin((u * Math.PI) / 2); });
      h.set('fall');
      h.under = 26;
      await w.over(0.5, (u) => { h.x = lerp(100, 128, u); h.y = lerp(-20, 160, u * u); });
      w.fx('splash', 128, 22, { layer: 2 });
      w.fx('splash', 114, 25, { layer: 2 });
      w.fx('splash', 143, 25, { layer: 2 });
      w.host.buzz('hurt');
      await w.wait(1);
      h.under = undefined;
      h.x = 226 - RIM;
      h.y = 0;
      w.fx('splash', h.x - 4, 26, { layer: 2 });
      await w.play(h, 'climbsea');
      h.x += h.crew.moves.climbsea.ends;
      h.set('soaked');
      for (let i = 0; i < 9; i++) {
        const p = w.prop('drop', h.x - 22 + ((i * 17) % 44), -50 + ((i * 23) % 34));
        w.over(0.4, (u) => (p.y += 3.5 * u)).then(() => w.drop(p));
        await w.wait(0.1);
      }
      await w.rest(h);
      h.set('idle');
      await w.read();
    },
  },
  duel: {
    set(w) { w.cap = w.add('captain', 170); },
    async right(w, h) {
      const c = w.cap;
      await w.play(h, 'draw');
      h.set('aim');
      await w.cue.aim('fireNow', 'aimHint', () => [c.x - 4, -112], { last: true });
      h.set('shoot');
      await w.wait(h.until(1));
      const m = h.hand(1);
      fire(w, m[0] + 18, m[1] - 5);
      await w.wait(0.05);
      const hat = w.prop('hat-captain', c.x, -118, { layer: 2 });
      w.fly(hat, [c.x + 150, 90], 1.3, 70, 1.5).then(() => w.drop(hat));
      await w.play(c, 'hatoff');
      c.set('handsup');
      await w.rest(h);
      h.set('aim');
      await w.wait(0.7);
      h.set('holster');
      h.armed = true;
      await w.go(c, c.x + 34, 'runbald', 1.7);
      const out = w.overboard(c, 1, 34);
      await w.rest(h);
      h.set('ready');
      await out;
      await won(w, h);
    },
    async wrong(w, h) {
      const c = w.cap;
      await w.play(c, 'draw');
      c.set('aim');
      await w.wait(0.15);
      c.set('shoot');
      await w.wait(c.until(1));
      fire(w, c.x - 78, -60, { back: true });
      w.wait(c.length() - 0.05).then(() => c.set('laugh'));
      await w.wait(0.06);
      w.fx('spark', h.x + 8, -48);
      await w.knocked(h, 14);
      await w.wait(1.2);
      await w.go(c, c.x + 230, 'run', 2.2);
      c.hidden = true;
      await w.up(h);
    },
  },
  barrels: {
    set(w) {
      w.gob = w.add('goby', 206, { look: any(chLooks('goby')) });
      w.kegs = [[122, 0], [156, 0], [139, -28]].map(([x, y]) => w.prop('barrel', x, y, { rate: 0 }));
    },
    async kick(w) {
      await w.play(w.gob, 'kick', 2);
      w.fx('spark', w.gob.x - 26, -14);
      w.rest(w.gob).then(() => w.gob.set('laugh'));
      w.kegs[2].y = 0;
      w.hear('roll');
    },
    roll(w, k, far, v, bump) {
      k.rate = -1.9;
      const { x } = k;
      return w.over(far / v, (u) => { k.x = x - far * u; k.y = bump ? bump(k.x) : 0; }).then(() => w.drop(k));
    },
    async right(w, h) {
      const v = 190;
      h.set('idle');
      await this.kick(w);
      const rise = h.until(2, 'jump') + (h.until(7, 'jump') - h.until(2, 'jump')) / 2;
      for (const k of w.kegs) {
        const b = w.cue.button('jumpNow', 'up', 'barrelHint');
        k.x = Math.max(k.x, h.x + v * rise + 26);
        this.roll(w, k, 420, v);
        const wait = (k.x - h.x) / v - rise;
        if (wait > 0) await w.wait(wait);
        await b.now();
        await w.jump(h, h.x, 48);
        w.fx('puff', h.x, 2);
        await w.wait(0.07);
        h.set('idle');
      }
      await w.unsheathe(h);
      await w.go(h, w.gob.x - REACH, 'runsword');
      h.set('ready');
      await (await cut(w, h, w.gob, 'slash1', true)).gone;
      await won(w, h);
    },
    async wrong(w, h) {
      const v = 210;
      await this.kick(w);
      const [a, b, c] = w.kegs, over = (x) => -24 * Math.max(0, 1 - Math.abs(x - h.x + 6) / 44);
      this.roll(w, a, 420, v, (x) => (x < 20 ? over(x) : 0));
      await w.wait((a.x - h.x - 24) / v);
      w.fx('spark', h.x + 16, -18);
      await w.knocked(h, 26);
      for (const k of [b, c]) {
        this.roll(w, k, 420, v, over);
        await w.wait((k.x - h.x - 20) / v);
        w.shake = 0.4;
        w.host.buzz('hit');
        const { y } = h;
        await w.over(0.2, (u) => (h.y = y + 3 * Math.sin(u * Math.PI)));
        h.y = 0;
        await w.wait(0.25);
      }
      await w.go(w.gob, h.x + 140, 'run'); // comes to have a look
      w.gob.set('laugh');
      await w.wait(0.7);
      await w.overboard(w.gob, 1, 40);
      await w.up(h);
    },
  },
  middle: {
    set(w) { w.fish = w.add('corsair', 160); },
    // goes up to him, and he strikes: the first half of both
    async meet(w, h) {
      const f = w.fish;
      await w.unsheathe(h);
      await w.go(h, f.x - 72, 'runsword');
      h.set('ready');
      await w.play(f, 'lift');
      f.set('lifted');
      await w.wait(0.35);
    },
    async right(w, h) {
      const f = w.fish, b = w.cue.button('parryNow', 'cut', 'blowHint');
      await this.meet(w, h);
      f.set('blow');
      await w.wait(f.until(1));
      await b.now();
      h.set('parry');
      await w.wait(Math.max(0, f.until(2) - f.t / 1000));
      w.fx('spark', h.x + 34, -50, { layer: 2 });
      w.host.buzz('blow');
      w.shake = 0.35;
      f.set('parried');
      const { x } = f;
      await w.over(0.3, (u) => (f.x = x + 16 * u));
      await w.rest(h);
      await w.go(h, f.x - REACH - 16, 'runsword');
      h.set('ready');
      await cut(w, h, f, 'slash1');
      await (await cut(w, h, f, 'slash2', true)).gone;
      await won(w, h);
    },
    async wrong(w, h) {
      const f = w.fish;
      await this.meet(w, h);
      f.set('blow');
      h.set('parrymiss');
      await w.wait(f.until(2));
      w.fx('spark', h.x + 14, -44, { layer: 2 });
      w.rest(f).then(() => f.set('laugh'));
      await w.wait(0.1);
      await w.knocked(h, 44);
      await w.wait(1.1);
      await w.go(f, f.x + 30, 'run');
      await w.overboard(f, 1);
      await w.up(h);
    },
  },
  cannon: {
    set(w) {
      w.gun = w.add('lantern', 208, { look: any(chLooks('lantern')) });
      w.can = w.add('cannon', 142);
    },
    async bottle(w, h, to, up, secs) {
      h.set('bottle');
      await w.wait(h.until(5));
      const [x, y] = h.hand(0), b = w.prop('bottle', x, y - 6, { layer: 2 });
      w.rest(h).then(() => { if (h.move === 'bottle') h.set('idle'); });
      await w.fly(b, to, secs, up, 1.3);
      w.drop(b);
    },
    async right(w, h) {
      const g = w.gun, c = w.can;
      await w.cue.aim('throwNow', 'aimHint', () => [c.x - 45, -47], { last: true });
      await this.bottle(w, h, [c.x - 45, -47], 34, 0.6);
      w.fx('puff', c.x - 50, -40, { layer: 2 });
      c.set('shiver');
      await w.wait(0.25);
      c.set('idle');
      await w.wait(0.3);
      await w.play(g, 'light', 3);
      c.set('shiver');
      w.rest(g).then(() => g.set('idle'));
      await w.wait(0.2);
      await w.play(h, 'duck');
      h.set('ducked');
      await w.wait(0.5);
      c.set('burst');
      w.bang(c);
      w.host.buzz('blow');
      g.set('sooty');
      await w.wait(1.5);
      await w.vanish(g, 'collapse');
      await cheer(w, h);
    },
    async wrong(w, h) {
      const g = w.gun, c = w.can;
      await this.bottle(w, h, [300, -4], 90, 0.95);
      w.fx('smash', 300, 0);
      g.set('laugh');
      await w.wait(0.9);
      await w.play(g, 'light', 3);
      w.rest(g).then(() => g.set('laugh'));
      c.set('shiver');
      await w.wait(0.55);
      c.set('fire');
      await w.wait(c.until(1));
      fire(w, c.x - 68, -46, { back: true });
      w.shake = 0.8;
      w.rest(c).then(() => c.set('idle'));
      const b = w.prop('ball', c.x - 76, -46, { layer: 2 });
      await w.fly(b, [h.x + 14, -44], 0.24, 0);
      w.fx('blast', h.x + 10, -40, { layer: 2 });
      w.fly(b, [h.x - 190, -70], 0.6, 20).then(() => w.drop(b));
      await w.knocked(h, 18, 'blasted');
      h.set('blasted');
      h.t = 9999;
      await w.wait(0.9);
      await w.overboard(g, 1);
      await w.read();
      await w.play(h, 'sootyup');
      await w.play(h, 'sooty');
      h.set('idle');
    },
  },
  parrot: {
    set(w) {
      w.box = w.prop('keg', 150, 0);
      w.bird = w.add('parrot', 330, { y: -150, move: 'fly', look: `parrot${any(['', '-light'])}${Math.random() < 1 / 30 ? '-hat' : ''}` });
      w.hat = null;
    },
    async steal(w, h) { // comes down, takes the hat and sits down with it
      const b = w.bird, { x } = b;
      await w.over(0.75, (u) => { b.x = lerp(x, h.x + 8, u); b.y = lerp(-150, -92, ease(u)); });
      h.set('robbed');
      w.hat = w.prop(`hat-${w.hero}`, b.x, b.y + 1, { rate: 0 });
      w.carry = true;
      const hold = (w.hold = () => { if (w.carry) { w.hat.x = b.x + (b.back ? 4 : -4); w.hat.y = b.y + 1; } });
      b.set('hover');
      await w.over(0.3, (u) => { b.y = -92 - 26 * u; hold(); });
      b.back = true;
      b.set('fly');
      await w.over(0.7, (u) => { b.x = lerp(h.x + 8, w.box.x, ease(u)); b.y = lerp(-118, -48, u * u); hold(); });
      b.back = false;
      b.set('sit');
      w.hat.x = b.x - 2;
      w.hat.y = -38;
      await w.rest(h);
    },
    async right(w, h) {
      const b = w.bird;
      await this.steal(w, h);
      h.set('bare');
      await w.cue.aim('throwNow', 'parrotHint', () => [b.x - 10, -66], { last: true });
      h.set('cracker');
      await w.wait(h.until(5));
      const [x, y] = h.hand(0), c = w.prop('cracker', x, y - 4);
      await w.fly(c, [b.x - 14, -66], 0.45, 26);
      w.drop(c);
      b.set('squawk');
      await w.rest(h);
      h.set('bare');
      w.hat.rate = 1;
      const a = [w.hat.x, w.hat.y], up = h.crew.moves.catch, to = h.until(4, 'catch');
      b.set('flap');
      w.over(1.5, (u) => { b.x = w.box.x + 190 * u; b.y = -48 - 170 * u; }).then(() => (b.hidden = true));
      b.back = true;
      w.wait(0.75 - to).then(() => h.set('catch'));
      await w.over(0.75, (u) => { w.hat.x = lerp(a[0], h.x + 2, u); w.hat.y = lerp(a[1], -108, u) - 60 * Math.sin(u * Math.PI); });
      w.drop(w.hat);
      await w.wait(up.ms.slice(4).reduce((p, q) => p + q, 0) / 1000);
      h.set('idle');
    },
    async wrong(w, h) {
      const b = w.bird;
      await this.steal(w, h);
      h.set('bare');
      w.carry = true;
      b.set('fly');
      await w.over(0.7, (u) => { b.x = lerp(w.box.x, h.x + 4, ease(u)); b.y = lerp(-48, -138, ease(u)); w.hold(); });
      b.set('hover');
      const e = w.prop('egg', h.x + 4, -128);
      await w.wait(0.25);
      await w.over(0.26, (u) => (e.y = lerp(-128, -92, u * u)));
      w.drop(e);
      const s = w.fx('splat', h.x + 4, -84, { layer: 2 });
      h.set('egged');
      w.host.buzz('hurt');
      b.y = -138;
      b.set('flap');
      await w.wait(0.7);
      w.drop(s);
      w.carry = false;
      w.hat.rate = 1;
      w.fly(w.hat, [h.x + 24, -14], 0.55, 14).then(() => { w.hat.rate = 0; w.hat.t = 0; });
      b.set('fly');
      b.back = true;
      w.over(1.3, (u) => { b.x = h.x + 4 + 300 * u; b.y = -138 - 50 * u; }).then(() => (b.hidden = true));
      await w.rest(h);
      h.set('bare');
      await w.read();
      await w.play(h, 'pickup', 3);
      w.drop(w.hat);
      await w.rest(h);
      h.set('idle');
    },
  },
  mermaid: {
    set(w) { w.fish = w.add('mermaid', 210, { hidden: true }); },
    async leap(w) {
      const m = w.fish;
      w.fx('splash', 200, -24, { layer: 0 });
      m.hidden = false;
      m.layer = 0;
      m.set('leap');
      await w.over(m.until(4), (u) => { m.x = lerp(210, 124, u); m.y = lerp(90, 0, u) - 100 * Math.sin(u * Math.PI); if (u > 0.45) m.layer = 1; });
      m.y = 0;
      w.shake = 0.6;
      w.fx('puff', m.x + 60, 2);
      await w.rest(m);
      m.set('sing');
      w.song = true;
      this.notes(w, m);
    },
    async notes(w, m) {
      for (let i = 0; w.song; i++) {
        const n = w.prop(`note${1 + (i % 3)}`, m.x - 30, -58, { layer: 2 }), k = i;
        w.over(1.3, (u) => { n.x = m.x - 30 - 104 * u; n.y = -58 - 10 * (k % 3) - 9 * Math.sin(u * 9 + k); }).then(() => w.drop(n));
        await w.wait(0.24);
      }
    },
    async right(w, h) {
      const m = w.fish;
      await this.leap(w);
      await w.cue.hold('earsNow', 'earsHint', 1.6, () => { if (h.move !== 'ears') h.set('ears'); }, () => { if (h.move !== 'love') h.set('love'); });
      w.song = false;
      h.set('ears');
      await w.play(m, 'hush', 2);
      const b = w.cue.button('kickNow', 'dash', 'kickHint');
      await w.go(h, m.x - 64, 'run');
      h.set('look');
      await b.now({ last: true });
      h.set('kick');
      await w.wait(h.until(5));
      w.hear('kick');
      w.host.buzz('blow');
      w.fx('spark', h.x + 44, -40, { layer: 2 });
      w.shake = 0.8;
      m.set('kicked');
      const { x } = m;
      // straight up, turning upright on the way, and down into the sea
      const up = w.over(0.85, (u) => { m.x = x + 78 * ease(u); m.y = -262 * (1 - (1 - u) ** 2); }).then(async () => {
        m.layer = 0;
        await w.wait(0.12);
        let wet = 0;
        await w.over(0.72, (u) => {
          m.y = -262 + 500 * u * u;
          if (m.y > -178 + wet * 90 && wet < 3) { splashes(w, m.x + 30, -24, 18 * (1 + wet / 2)); wet++; w.shake = 0.4; }
        });
        m.hidden = true;
      });
      await w.rest(h);
      h.set('look');
      await up;
      await w.wait(0.3);
      await cheer(w, h);
    },
    async wrong(w, h) {
      const m = w.fish;
      await this.leap(w);
      h.set('love');
      (async () => {
        for (let i = 0; h.move.startsWith('love'); i++) {
          const p = w.prop('heart', h.x + 10 + (i % 3) * 8, -92, { layer: 2 });
          w.over(0.9, (u) => (p.y = -92 - 34 * u)).then(() => w.drop(p));
          await w.wait(0.3);
        }
      })();
      await w.wait(1);
      m.t = 0;
      await w.go(h, m.x - 56, 'lovewalk', 1.6);
      w.song = false;
      m.set('bite');
      await w.wait(m.until(4));
      w.fx('spark', h.x + 12, -46, { layer: 2 });
      w.rest(m).then(() => m.set('laugh'));
      await w.knocked(h, 40, 'hurt');
      await w.wait(1.2);
      m.set('dive');
      await w.wait(m.until(2));
      await w.over(0.42, (u) => { m.y = -186 * (1 - (1 - u) ** 2); });
      m.layer = 0;
      let wet = 0;
      await w.over(0.78, (u) => { m.y = -186 + 470 * u * u; if (u > 0.5 + wet * 0.2 && wet < 2) { splashes(w, m.x + 30, -24, 14); wet++; } });
      m.hidden = true;
      await w.up(h);
    },
  },
  chest: {
    set(w) { w.box = w.add('chest', 132); },
    async right(w, h) {
      const c = w.box, top = -52, b = w.cue.button('jumpNow', 'up', 'chestHint');
      await w.play(c, 'open');
      c.set('gape');
      await w.wait(0.3);
      await w.go(h, c.x - 72);
      h.set('idle');
      await b.now();
      h.layer = 2;
      w.wait(h.until(6, 'jump')).then(() => { c.set('snap'); c.t = c.until(1) * 1000; });
      await w.jump(h, c.x + 6, 78, { y: top });
      w.shake = 0.6;
      w.fx('puff', c.x, 2);
      h.set('idle');
      await w.cue.taps('tapNow', 'chestHint', 6, async () => {
        h.set('stomp');
        c.set('rattle');
        w.shake = 0.3;
        w.fx('puff', c.x, 2);
        await w.wait(h.length());
      });
      c.set('beaten');
      h.set('idle');
      const p = w.prop('coin', c.x - 40, -30, { layer: 2 });
      w.fly(p, [h.x + 34, -118], 0.7, 60).then(() => w.drop(p));
      await w.wait(0.3);
      await cheer(w, h);
      await w.jump(h, c.x + 86, 20);
      h.layer = 1;
      await w.rest(h);
      h.set('idle');
    },
    async wrong(w, h) {
      const c = w.box;
      await w.go(h, c.x - 74, 'walk', 1.8);
      h.layer = 2;
      await w.play(h, 'reach');
      await w.play(c, 'open');
      c.set('snap');
      await w.wait(c.until(2));
      w.fx('spark', c.x - 34, -36, { layer: 2 });
      c.set('chew');
      h.set('bitten');
      w.shake = 0.6;
      await w.wait(1.3);
      c.set('laugh');
      h.layer = 1;
      await w.knocked(h, 40, 'hurt');
      await w.wait(0.9);
      c.set('snap');
      await w.rest(c);
      c.set('shut');
      await w.up(h);
    },
  },
  big: {
    set(w) { w.fish = w.add('hammerhead', 190); },
    async meet(w, h) {
      const f = w.fish;
      await w.unsheathe(h);
      await w.go(h, f.x - 100, 'runsword');
      h.set('ready');
      await w.play(f, 'lift');
      f.set('lifted');
      await w.wait(0.35);
      f.set('blow');
    },
    slam(w) {
      const f = w.fish;
      w.shake = 1;
      w.fx('puff', f.x - 88, 4, { layer: 2 });
      w.fx('puff', f.x - 60, 4, { layer: 2 });
    },
    async right(w, h) {
      const f = w.fish, b = w.cue.button('dashNow', 'dash', 'anchorHint');
      await this.meet(w, h);
      await w.wait(f.until(1) * 0.6);
      await b.now();
      h.set('dodgesword');
      const { x } = h;
      w.over(0.2, (u) => { h.x = x - 40 * ease(u); h.y = -10 * Math.sin(u * Math.PI); });
      await w.wait(Math.max(0, f.until(2) - f.t / 1000));
      this.slam(w);
      await w.rest(h);
      h.set('ready');
      f.set('stuck');
      await w.wait(0.25);
      await w.go(h, f.x - 78, 'runsword');
      h.set('ready');
      await cut(w, h, f, 'slash1', false);
      await cut(w, h, f, 'slash2', false);
      await (await cut(w, h, f, 'slash3', true)).gone;
      await won(w, h);
    },
    async wrong(w, h) {
      const f = w.fish;
      await this.meet(w, h);
      h.set('dodgemiss');
      await w.wait(f.until(2));
      this.slam(w);
      w.fx('spark', h.x + 14, -40, { layer: 2 });
      w.rest(f).then(() => f.set('laugh'));
      await w.wait(0.12);
      await w.knocked(h, 70);
      await w.wait(1.3);
      await w.go(f, f.x + 20, 'run');
      await w.overboard(f, 1, 20);
      await w.up(h);
    },
  },
  bomber: {
    set(w) { w.fish = w.add('bomber', 172, { look: any(chLooks('bomber')), move: 'fuse' }); },
    async right(w, h) {
      const f = w.fish;
      await w.play(h, 'draw');
      h.set('aim');
      await w.cue.aim('fireNow', 'aimHint', () => [f.x - 22, -38], { last: true });
      h.set('shoot');
      await w.wait(h.until(1));
      const m = h.hand(1);
      fire(w, m[0] + 18, m[1] - 5);
      w.fx('spark', f.x - 22, -38, { layer: 2 });
      f.set('panic');
      await w.rest(h);
      h.set('aim');
      await w.wait(0.55);
      w.fx('boom', f.x - 14, -40, { layer: 2 });
      w.host.buzz('blow');
      w.shake = 1;
      f.set('blown');
      await w.wait(0.35);
      h.set('holster');
      w.rest(h).then(() => h.set('ready'));
      h.armed = true;
      await w.rest(f);
      await w.vanish(f, 'collapse');
      await won(w, h);
    },
    async wrong(w, h) {
      const f = w.fish;
      f.set('throw');
      await w.wait(f.until(5));
      const b = w.prop('bomb', f.x - 34, -72, { layer: 2 });
      w.rest(f).then(() => f.set('empty'));
      h.set('dodge');
      await w.fly(b, [h.x + 20, -10], 0.65, 40, 1.2);
      w.drop(b);
      w.fx('boom', h.x + 14, -30, { layer: 2 });
      w.shake = 1;
      await w.knocked(h, 24, 'blasted');
      h.set('blasted');
      h.t = 9999;
      await w.wait(1.2);
      await w.go(f, f.x + 24, 'runempty');
      await w.overboard(f, 1);
      await w.read();
      await w.play(h, 'sootyup');
      await w.play(h, 'sooty');
      h.set('idle');
    },
  },
  clumsy: {
    set(w) { w.fish = w.add('clumsy', 192); },
    async right(w, h) {
      const f = w.fish;
      await w.unsheathe(h);
      await w.go(f, 124, 'charge');
      f.set('idle');
      await w.go(h, f.x - 66, 'runsword');
      h.set('ready');
      await cut(w, h, f, 'slash1');
      await (await cut(w, h, f, 'slash2', true)).gone;
      await won(w, h);
    },
    // a lucky escape: he trips over himself
    async wrong(w, h) {
      const f = w.fish;
      await w.unsheathe(h);
      await w.play(h, 'miss');
      h.set('ready');
      await w.go(f, 122, 'charge');
      f.set('fumble');
      h.set('dodgesword');
      w.rest(h).then(() => h.set('ready'));
      await w.wait(f.until(f.m.loses));
      const flight = w.lost(f);
      await w.rest(f);
      const s = await flight;
      f.set('trip');
      await w.rest(f);
      f.set('down');
      w.shake = 0.7;
      w.fx('puff', f.x - 30, 2);
      await w.wait(0.9);
      w.crumble(s);
      await w.crumble(f);
      await w.read();
      await won(w, h);
    },
  },
  fishman: {
    set(w) { w.fish = w.add('fishman', 162); },
    async right(w, h) {
      const f = w.fish;
      await w.unsheathe(h);
      await w.go(h, f.x - REACH, 'runsword');
      h.set('ready');
      await cut(w, h, f, 'slash1');
      await (await cut(w, h, f, 'slash2', true)).gone;
      await won(w, h);
    },
    async wrong(w, h) {
      const f = w.fish;
      await w.unsheathe(h);
      await w.go(f, h.x + 52, 'run');
      f.set('swing');
      await w.wait(f.until(3));
      w.fx('spark', h.x + 14, -42, { layer: 2 });
      w.rest(f).then(() => f.set('cheeky'));
      await w.knocked(h, 36, 'hurt');
      await w.wait(1.1);
      await w.go(f, f.x + 24, 'run');
      await w.overboard(f, 1);
      await w.up(h);
    },
  },
};
