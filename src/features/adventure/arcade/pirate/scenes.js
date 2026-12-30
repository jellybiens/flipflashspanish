// Every meeting in the pirate world, with the right answer and the wrong one, as whole scenes on the stage (world.js). They were judged one by
// one on the page in _animation-tester/. The character h stands at x 0 when one begins.
//
//   set(w)       who is there
//   enters(w, h) comes while he is still on the way
//   armed        the cutlass comes out as soon as he stands there
//   right(w, h)  w.cue asks for the learner's move (cues.js): button(…).now() and mark(…) go on when it is made; what is marked as last is won
//   wrong(w, h)  w.up(h), or w.read(), is where one stays until what was wrong has been read
//   missed       in an endless battle: a bad moment leads to the wrong scene from where one is; otherwise one is only knocked down (play.js)

import { any, chLooks, ease, lerp } from './crew.js';

const REACH = 46; // how far before an enemy one stands to hit it with the sword
const NEAR = 66; // so far away waits who is fought hand to hand, as in the first world: nobody has to run first
const two = (list) => { const a = any(list); return [a, any(list.filter((x) => x !== a))]; };
const SLASHES = ['slash1', 'slash2', 'slash3'];
// One blow, at once: he lunges as far as it takes
function blow(w, h, e, i, [x, y], last) {
  const from = h.x, to = Math.max(from, e.x - REACH - (e.crew.big ? 18 : 0));
  h.set(SLASHES[i % 3], 1.5);
  h.t = h.until(2) * 1000; // his arm is up already
  if (to > from) w.over(0.09, (u) => (h.x = lerp(from, to, u)));
  w.fx('spark', x, y, { layer: 2 });
  w.host.buzz(last ? 'blow' : 'hit');
  w.shake = e.crew.big ? 0.4 : 0.25;
  e.set('hit', 1.3);
}
// The cuts on an enemy, all there at once; with the last one it falls, and nobody waits until it has crumbled
async function slash(w, h, e, n, last = true, from = 0) {
  let i = from;
  await w.cue.marks(e, n, last, (at) => blow(w, h, e, i++, at, i === from + n));
  w.vanish(e);
  await w.wait(0.16);
}
// One press, and he strikes so often by himself
async function strike(w, h, e, n) {
  for (let i = 0; i < n; i++) {
    blow(w, h, e, i, [e.x - 10 + (i % 2) * 14, -44 - (i % 3) * 14], i === n - 1);
    await w.wait(n > 1 && i < n - 1 ? 0.24 : 0.16);
  }
  w.vanish(e);
}
const sheathed = async (w, h) => { await w.wait(0.1); await w.sheathe(h); };
const fire = (w, x, y, more) => { w.fx('muzzle', x, y, { layer: 2, ...more }); w.shake = 0.35; };

const sooty = async (w, h) => { await w.play(h, 'sootyup', undefined, 1.3); await w.play(h, 'sooty', undefined, 1.3); h.set('idle'); await w.read(); };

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
      await w.play(h, 'climb');
      h.x += h.crew.moves.climb.ends;
      h.set('idle');
      await w.read();
    },
  },
  small: {
    armed: true,
    set(w) { const c = two(chLooks('goby')); w.gobies = [0, 1, 2].map((i) => w.add('goby', 92 + i * 42, { look: c[i % 2], move: 'hop', t: i * 210 })); },
    // they come at him one after the other
    async right(w, h) {
      for (const [n, g] of w.gobies.entries()) {
        await w.go(g, h.x + REACH + 4, 'run', 2.7);
        await slash(w, h, g, 1, n === 2, n);
      }
      await sheathed(w, h);
    },
    async wrong(w, h) {
      await Promise.all(w.gobies.map(async (g, i) => {
        await w.wait(i * 0.16);
        await w.go(g, h.x + 34 + i * 20, 'run', 2.2);
        await w.play(g, 'bite', 2);
        w.fx('spark', h.x + 10, -44);
        if (i < 2) h.set('dodgesword');
        else await w.knocked(h, 34, 'hurt');
        await w.rest(g);
        g.set('laugh');
      }));
      await w.wait(0.5);
      await Promise.all(w.gobies.map(async (g, i) => { await w.wait(i * 0.15); await w.overboard(g, 1, 40); }));
      await w.up(h);
    },
  },
  rope: {
    missed: true,
    set(w) {
      w.holes.push({ x0: 70, x1: 226, sea: true });
      const line = (w.line = { from: [148, -232], long: 152, a: -0.5, mast: 250, u: 0 });
      w.ropes.push(line);
      w.sway = true;
      // to and fro, from edge to edge: u counts the ways, even where it is on this side
      (async () => { while (w.sway) await w.until((dt) => { if (w.sway) line.a = -0.5 * Math.cos((line.u += dt / 1.15) * Math.PI); return !w.sway; }); })();
    },
    async right(w, h) {
      const r = w.line, end = () => [r.from[0] + Math.sin(r.a) * (r.long - 8), r.from[1] + Math.cos(r.a) * (r.long - 8)];
      const hold = (u = 1, from = [h.x, h.y]) => {
        [h.x, h.y] = from;
        const [a, b] = end(), n = h.hand(1);
        h.x = lerp(from[0], from[0] + a - n[0], u);
        h.y = lerp(from[1], from[1] + b - n[1], u);
      };
      const b = w.cue.beat('grabNow', 'hand', 'ropeHint');
      await w.go(h, 50);
      h.set('idle');
      // it can be reached while it is near; the more often it went by, the longer
      let passed = 0, was = false;
      await w.until(() => {
        const off = Math.abs(r.u - 2 * Math.round(r.u / 2)), near = off < (passed < 2 || w.cue.strict ? 0.36 : 0.55);
        if (was && !near && ++passed === 3) b.missed(false);
        b.lit((was = near));
        return b.taken();
      });
      b.away();
      w.cue.won();
      const at = [h.x, h.y];
      h.set('grab');
      h.t = h.until(2) * 1000;
      h.layer = 2;
      await w.over(0.24, (u) => hold(ease(u), at));
      h.set('swing');
      const over = 2 * Math.round(r.u / 2) + 0.97;
      await w.until(() => { hold(); return r.u >= over; });
      h.set('letgo');
      const { x, y } = h, fly = h.until(3);
      await w.over(fly + 0.1, (u) => { h.x = lerp(x, 254, u); h.y = lerp(y, 0, u * u) - 22 * Math.sin(u * Math.PI); });
      h.y = 0;
      h.layer = 1;
      w.fx('puff', h.x, 2);
      await w.wait(0.1);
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
      await w.wait(0.25);
      h.set('holster', 1.4);
      h.armed = true;
      await w.go(c, c.x + 34, 'runbald', 2.2);
      const out = w.overboard(c, 1, 34);
      await w.rest(h);
      await w.sheathe(h);
      await out;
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
      await w.wait(0.8);
      await w.go(c, c.x + 230, 'run', 2.6);
      c.hidden = true;
      await w.up(h);
    },
  },
  barrels: {
    set(w) {
      w.gob = w.add('goby', 250, { look: any(chLooks('goby')) });
      w.kegs = [[166, 0], [200, 0], [183, -28]].map(([x, y]) => w.prop('barrel', x, y, { rate: 0 }));
    },
    async kick(w) {
      await w.play(w.gob, 'kick', 2);
      w.fx('spark', w.gob.x - 26, -14);
      w.rest(w.gob).then(() => w.gob.set('laugh'));
      w.hear('roll');
    },
    roll(w, k, far, v, bump) {
      k.rate = -1.9;
      const { x, y } = k;
      return w.over(far / v, (u) => { k.x = x - far * u; k.y = Math.min(0, y + 260 * u) + (bump ? bump(k.x) : 0); }).then(() => w.drop(k));
    },
    // he runs towards them all the time, and over each that comes
    async right(w, h) {
      const v = 130, run = 50, b = w.cue.beat('jumpNow', 'up', 'barrelHint');
      await this.kick(w);
      [0, 0.84, 2.05].forEach((late, i) => w.wait(late).then(() => this.roll(w, w.kegs[i], 420, v)));
      h.set('run', 0.7);
      let n = 0, air = null, hit = 0;
      await w.until((dt) => {
        const k = w.kegs[n], eta = k ? (k.x - h.x) / (v + run) : 9;
        h.x += run * dt;
        if (air) {
          const u = Math.min(1, (air.t += dt) / air.long);
          h.y = -Math.max(34, 60 * air.long) * 4 * u * (1 - u);
          if (u < 1) return false;
          air = null;
          h.y = 0;
          w.fx('puff', h.x, 2);
          h.set('run', 0.7);
          return n > 2;
        }
        if (hit > 0 && (hit -= dt) <= 0) { h.set('run', 0.7); if (n > 2) return true; }
        if (!k || !k.rate) { b.lit(false); return false; }
        const near = eta < 0.4 && eta > 0.09;
        b.lit(near);
        if (b.taken() && (!w.cue.auto || eta < 0.32)) {
          air = { t: 0, long: Math.max(0.42, eta * 2) };
          h.set('jump');
          h.t = h.until(2) * 1000;
          hit = 0;
          n++;
          b.lit(false);
        } else if (eta <= 0.09) { // it runs into him: that is all
          n++;
          b.lit(false);
          b.missed();
          hit = 0.28;
          h.set('hurt', 1.4);
          w.fx('spark', h.x + 14, -16);
          w.shake = 0.4;
          k.rate = -3;
        }
        return false;
      });
      b.away();
      w.unsheathe(h, 3).then(() => w.go(h, w.gob.x - REACH - 8, 'runsword', 1.4)).then(() => h.set('ready'));
      await w.wait(0.3);
      await slash(w, h, w.gob, 2);
      await sheathed(w, h);
    },
    async wrong(w, h) {
      const v = 230;
      await this.kick(w);
      const over = (x) => -24 * Math.max(0, 1 - Math.abs(x - h.x + 6) / 44);
      w.kegs.forEach((k, i) => this.roll(w, k, 420, v - i * 8, (x) => (i || x < 20 ? over(x) : 0)));
      await w.wait((w.kegs[0].x - h.x - 24) / v);
      w.fx('spark', h.x + 16, -18);
      await w.knocked(h, 26);
      await w.wait(0.7);
      await w.overboard(w.gob, 1, 30); // he has laughed, from where he is
      await w.up(h);
    },
  },
  middle: {
    armed: true,
    set(w) { w.fish = w.add('corsair', 74); },
    // he strikes: the first half of both
    async lift(w) {
      await w.play(w.fish, 'lift', undefined, 1.4);
      w.fish.set('lifted');
      await w.wait(0.2);
      w.fish.set('blow');
    },
    async right(w, h) {
      const f = w.fish, b = w.cue.button('parryNow', 'clash', 'blowHint', { side: -1 }), hit = w.cue.button('attackNow', 'cut', 'blowHint', { side: 1, off: true });
      await this.lift(w);
      await w.wait(f.until(1));
      await b.now();
      h.set('parry');
      await w.wait(Math.max(0, f.until(2) - f.t / 1000));
      w.fx('spark', h.x + 34, -50, { layer: 2 });
      w.host.buzz('blow');
      w.shake = 0.35;
      f.set('parried');
      const { x } = f;
      await w.over(0.2, (u) => (f.x = x + 10 * u));
      await hit.now({ last: true });
      await strike(w, h, f, 1);
      await sheathed(w, h);
    },
    async wrong(w, h) {
      const f = w.fish;
      await this.lift(w);
      h.set('parrymiss');
      await w.wait(f.until(2));
      w.fx('spark', h.x + 14, -44, { layer: 2 });
      w.rest(f).then(() => f.set('laugh'));
      await w.wait(0.1);
      await w.knocked(h, 44);
      await w.wait(0.7);
      await w.overboard(f, 1, 50);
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
      await w.play(g, 'light', 3, 1.4);
      c.set('shiver');
      w.rest(g).then(() => g.set('idle'));
      await w.wait(0.2);
      await w.play(h, 'duck');
      h.set('ducked');
      await w.wait(0.15);
      c.set('burst');
      w.bang(c);
      w.host.buzz('blow');
      g.set('sooty');
      await w.wait(0.8);
      w.vanish(g, 'collapse');
      await w.wait(0.35);
      h.set('idle');
    },
    async wrong(w, h) {
      const g = w.gun, c = w.can;
      await this.bottle(w, h, [300, -4], 90, 0.95);
      w.fx('smash', 300, 0);
      g.set('laugh');
      await w.wait(0.5);
      await w.play(g, 'light', 3, 1.4);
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
      await w.wait(0.6);
      await w.overboard(g, 1);
      await sooty(w, h);
    },
  },
  parrot: {
    set(w) {
      w.box = w.prop('keg', 150, 0);
      w.bird = w.add('parrot', 150, { y: -48, move: 'sit', look: `parrot${any(['', '-light'])}${Math.random() < 1 / 30 ? '-hat' : ''}` });
      w.hat = null;
    },
    // up from the barrel, and the hat is gone
    async steal(w, h) {
      const b = w.bird, { x, y } = b;
      b.set('fly');
      await w.over(0.45, (u) => { b.x = lerp(x, h.x + 8, u); b.y = lerp(y, -92, ease(u)) - 26 * Math.sin(u * Math.PI); });
      h.set('robbed', 1.3);
      w.hat = w.prop(`hat-${w.hero}`, b.x, b.y + 1, { rate: 0 });
      w.carry = true;
      w.hold = () => { if (w.carry) { w.hat.x = b.x + (b.back ? 4 : -4); w.hat.y = b.y + 1; } };
      b.set('hover');
      await w.over(0.2, (u) => { b.y = -92 - 26 * u; w.hold(); });
    },
    async right(w, h) {
      const b = w.bird;
      await this.steal(w, h);
      // back to where it sat, and the hat with it
      b.back = true;
      b.set('fly');
      await w.over(0.45, (u) => { b.x = lerp(h.x + 8, w.box.x, ease(u)); b.y = lerp(-118, -48, u * u); w.hold(); });
      b.back = false;
      b.set('sit');
      w.hat.x = b.x - 2;
      w.hat.y = -38;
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
      await w.over(0.22, (u) => { b.x = lerp(h.x + 8, h.x + 4, u); b.y = lerp(-118, -138, u); w.hold(); });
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
      await w.play(h, 'pickup', 3, 1.3);
      w.drop(w.hat);
      await w.rest(h);
      h.set('idle');
      await w.read();
    },
  },
  mermaid: {
    set(w) { w.fish = w.add('mermaid', 202, { hidden: true }); },
    // she is there before the question is answered, and waits for it
    enters(w, h) { return (w.there = w.until(() => h.x > -150).then(() => this.leap(w))); },
    async leap(w) {
      const m = w.fish;
      w.splash(192);
      m.hidden = false;
      m.layer = 0;
      m.set('leap');
      await w.over(m.until(4), (u) => { m.x = lerp(202, 116, u); m.y = lerp(90, 0, u) - 100 * Math.sin(u * Math.PI); if (u > 0.45) m.layer = 1; });
      m.y = 0;
      w.shake = 0.6;
      w.fx('puff', m.x + 60, 2);
      await w.rest(m);
      m.set('idle');
    },
    sing(w) {
      const m = w.fish;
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
      await w.there;
      this.sing(w);
      await w.cue.hold('earsNow', 'earsHint', 1.3, () => { if (h.move !== 'ears') h.set('ears'); }, () => { if (h.move !== 'love') h.set('love'); });
      w.song = false;
      h.set('ears');
      await w.play(m, 'hush', 2, 1.4);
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
      m.set('kicked', 1.6);
      const { x } = m, by = w.water(m, 1, 70);
      // up in a high arc, over on her back, and head first into the sea
      let wet = 0;
      await w.over(1.25, (u) => {
        m.x = x + by * u;
        m.y = -150 * Math.sin(Math.min(1, u / 0.42) * (Math.PI / 2)) + (u > 0.42 ? 430 * ((u - 0.42) / 0.58) ** 2 : 0);
        if (m.move === 'kicked' && u > 0.24) Object.assign(m, { move: 'dive', t: m.until(6, 'dive') * 1000, rate: 1.7 });
        if (u > 0.55) m.layer = 0;
        if (u > 0.72 + wet * 0.1 && wet < 3) w.splash(m.x, wet++ === 1);
      });
      m.hidden = true;
      h.set('idle');
    },
    async wrong(w, h) {
      const m = w.fish;
      await w.there;
      this.sing(w);
      h.set('love');
      (async () => {
        for (let i = 0; h.move.startsWith('love'); i++) {
          const p = w.prop('heart', h.x + 10 + (i % 3) * 8, -92, { layer: 2 });
          w.over(0.9, (u) => (p.y = -92 - 34 * u)).then(() => w.drop(p));
          await w.wait(0.3);
        }
      })();
      await w.wait(0.6);
      await w.go(h, m.x - 56, 'lovewalk', 2);
      w.song = false;
      m.set('bite');
      await w.wait(m.until(4));
      w.fx('spark', h.x + 12, -46, { layer: 2 });
      w.rest(m).then(() => m.set('laugh'));
      await w.knocked(h, 40, 'hurt');
      await w.wait(0.8);
      m.set('dive');
      await w.wait(m.until(2));
      await w.over(0.42, (u) => { m.y = -186 * (1 - (1 - u) ** 2); });
      m.layer = 0;
      let wet = 0;
      await w.over(0.78, (u) => { m.y = -186 + 470 * u * u; if (u > 0.5 + wet * 0.2 && wet < 2) w.splash(m.x, wet++ === 0); });
      m.hidden = true;
      await w.up(h);
    },
  },
  chest: {
    set(w) { w.box = w.add('chest', 84); },
    async right(w, h) {
      const c = w.box, top = -52, b = w.cue.button('jumpNow', 'up', 'chestHint');
      await w.play(c, 'open', undefined, 1.4);
      c.set('gape');
      await b.now();
      h.layer = 2;
      w.wait(h.until(6, 'jump')).then(() => { c.set('snap'); c.t = c.until(1) * 1000; });
      await w.jump(h, c.x + 6, 78, { y: top });
      w.shake = 0.6;
      w.fx('puff', c.x, 2);
      h.set('idle');
      await w.cue.taps('tapNow', 'chestHint', 5, async () => {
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
      await w.wait(0.15);
      // and down on the other side
      await w.jump(h, c.x + 78, 26);
      w.fx('puff', h.x, 2);
      h.layer = 1;
      await w.wait(0.12);
    },
    async wrong(w, h) {
      const c = w.box;
      h.layer = 2;
      await w.play(h, 'reach');
      await w.play(c, 'open');
      c.set('snap');
      await w.wait(c.until(2));
      w.fx('spark', c.x - 34, -36, { layer: 2 });
      c.set('chew');
      h.set('bitten');
      w.shake = 0.6;
      await w.wait(0.9);
      c.set('laugh');
      h.layer = 1;
      await w.knocked(h, 40, 'hurt');
      await w.wait(0.6);
      c.set('snap');
      await w.rest(c);
      c.set('shut');
      await w.up(h);
    },
  },
  big: {
    armed: true,
    set(w) { w.fish = w.add('hammerhead', 110); },
    async lift(w) {
      await w.play(w.fish, 'lift', undefined, 1.4);
      w.fish.set('lifted');
      await w.wait(0.2);
      w.fish.set('blow');
    },
    slam(w) {
      const f = w.fish;
      w.shake = 1;
      w.fx('puff', f.x - 88, 4, { layer: 2 });
      w.fx('puff', f.x - 60, 4, { layer: 2 });
    },
    async right(w, h) {
      const f = w.fish, b = w.cue.button('dodgeNow', 'back', 'anchorHint', { side: -1 }), hit = w.cue.button('attackNow', 'cut', 'anchorHint', { side: 1, off: true });
      await this.lift(w);
      await w.wait(f.until(1) * 0.6);
      await b.now();
      h.set('dodgesword');
      const { x } = h;
      w.over(0.2, (u) => { h.x = x - 40 * ease(u); h.y = -10 * Math.sin(u * Math.PI); });
      await w.wait(Math.max(0, f.until(2) - f.t / 1000));
      this.slam(w);
      f.set('stuck');
      await w.wait(0.12);
      h.set('ready');
      await hit.now({ last: true });
      await w.go(h, f.x - 78, 'runsword', 2);
      await strike(w, h, f, 3);
      await sheathed(w, h);
    },
    async wrong(w, h) {
      const f = w.fish;
      await this.lift(w);
      h.set('dodgemiss');
      await w.wait(f.until(2));
      this.slam(w);
      w.fx('spark', h.x + 14, -40, { layer: 2 });
      w.rest(f).then(() => f.set('laugh'));
      await w.wait(0.12);
      await w.knocked(h, 70);
      await w.wait(0.8);
      await w.overboard(f, 1, 50);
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
      await w.wait(0.3);
      w.fx('boom', f.x - 14, -40, { layer: 2 });
      w.host.buzz('blow');
      w.shake = 1;
      f.set('blown');
      h.set('holster', 1.4);
      h.armed = true;
      w.rest(f).then(() => w.vanish(f, 'collapse'));
      await w.rest(h);
      await w.sheathe(h);
      await w.rest(f);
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
      await w.wait(0.7);
      await w.go(f, f.x + 24, 'runempty', 1.5);
      await w.overboard(f, 1);
      await sooty(w, h);
    },
  },
  clumsy: {
    armed: true,
    set(w) { w.fish = w.add('clumsy', 122); },
    async right(w, h) {
      const f = w.fish;
      await w.go(f, 82, 'charge', 1.8);
      f.set('idle');
      await slash(w, h, f, 4);
      await sheathed(w, h);
    },
    // a lucky escape: he trips over himself
    async wrong(w, h) {
      const f = w.fish;
      await w.play(h, 'miss');
      h.set('ready');
      await w.go(f, 100, 'charge');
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
      await w.wait(0.4);
      w.crumble(s);
      await w.crumble(f);
      await w.read();
      await w.sheathe(h);
    },
  },
  fishman: {
    armed: true,
    set(w) { w.fish = w.add('fishman', NEAR); },
    async right(w, h) {
      await slash(w, h, w.fish, 3);
      await sheathed(w, h);
    },
    async wrong(w, h) {
      const f = w.fish;
      await w.go(f, h.x + 52, 'run');
      f.set('swing');
      await w.wait(f.until(3));
      w.fx('spark', h.x + 14, -42, { layer: 2 });
      w.rest(f).then(() => f.set('cheeky'));
      await w.knocked(h, 36, 'hurt');
      await w.wait(0.7);
      await w.overboard(f, 1, 50);
      await w.up(h);
    },
  },
};
