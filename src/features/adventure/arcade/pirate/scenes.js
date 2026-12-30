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
import { CH_CREW } from './crew-data.js';
import { IN_HOLE } from './road.js';

const HEAD = 56; // so high above its feet one of the three fish has another one on its head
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

// What the hero shoots with: the knight has a crossbow; some outfits throw or cast something of their own, the others have smoke and a bang
const shoot = (w, h) => {
  const [x, y] = h.hand(1);
  const own = `fly-${w.hero}`, knight = w.hero.startsWith('knight');
  if (!knight && !CH_CREW.props.moves[own]) return fire(w, x + 18, y - 5);
  if (knight) w.fx('twang', x + 16, y - 5, { layer: 2 });
  const bolt = w.prop(knight ? 'bolt' : own, x + 22, y - 5, { layer: 2 });
  w.fly(bolt, [x + 190, y - 9], 0.16, 0, 1).then(() => w.drop(bolt));
};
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
    set(w) { w.holes.push({ x0: 100, x1: 168 }); },
    async right(w, h) {
      await w.cue.leap(h, 62, 94);
      await w.jump(h, 194, 46);
      w.fx('puff', h.x, 2);
    },
    async wrong(w, h) {
      const edge = 168 - RIM;
      await w.go(h, Math.max(70, h.x));
      h.set('jump');
      await w.wait(h.until(2));
      const { x } = h;
      await w.over(0.24, (u) => { h.x = lerp(x, 120, u); h.y = -20 * Math.sin((u * Math.PI) / 2); });
      h.set('fall');
      [w.within] = w.holes.slice(-1);
      await w.over(0.24, (u) => { h.x = lerp(120, edge - 3, u); h.y = lerp(-20, 34, u * u); });
      await caught(w, h, edge);
      await w.play(h, 'climb');
      w.within = null;
      h.x += h.crew.moves.climb.ends;
      h.set('idle');
      await w.read();
    },
  },
  small: {
    armed: true,
    set(w) { const c = two(chLooks('goby').filter((l) => !l.includes('-bare'))); w.gobies = [0, 1, 2].map((i) => w.add('goby', 62 + i * 32, { look: c[i % 2], move: 'hop', t: i * 210 })); },
    // As soon as they are seen they leap on each other's heads: a tower of three, which stands there while one reads
    enters(w) {
      const feet = REACH + 16, [first] = w.gobies;
      w.tower = [];
      w.stacked = w.until(() => first.x < w.cam + w.wide - 24).then(() => Promise.all(w.gobies.map(async (g, i) => {
        await w.wait(i * 0.3);
        if (!i) await w.go(g, feet, 'run', 1.6);
        else {
          await w.go(g, feet + 34, 'run', 1.6);
          g.layer = 2;
          await w.jump(g, feet, 26, { y: -HEAD * i });
          w.fx('puff', feet, -HEAD * i + 4, { layer: 2 });
        }
        g.y = -HEAD * i;
        w.tower[i] = g;
        g.set('idle');
      })));
    },
    // Whoever is cut out of it, those above come down.
    async right(w, h) {
      await w.stacked;
      const { tower } = w;
      let blows = 0;
      const down = () => tower.forEach((g, i) => {
        const y = g.y, to = -HEAD * i;
        if (y >= to) return;
        w.over(0.16, (u) => (g.y = lerp(y, to, u * u))).then(() => { w.shake = 0.3; w.fx('puff', g.x, to + 2, { layer: 2 }); });
      });
      await w.cue.each(w.gobies.map((g, i) => ({
        turn: [-38, 34, -20][i],
        where: () => [g.x - 2, g.y - HEAD / 2 - 4],
        hit: () => {
          blow(w, h, g, blows++, [g.x - 6, g.y - 30], blows === 3);
          tower.splice(tower.indexOf(g), 1);
          const { x, y } = g;
          w.over(0.34, (u) => { g.x = x + 34 * u; g.y = y * (1 - u * u); }, true);
          w.vanish(g);
          down();
        },
      })), true);
      await w.wait(0.2);
      await sheathed(w, h);
    },
    // the whole tower runs past him and whacks him on the way: on the legs, the belly and the head
    async wrong(w, h) {
      await w.stacked;
      const [low, ...above] = w.tower, pace = low.speed('run') * 2.2;
      let hit = false;
      low.set('run', 2.2);
      w.tower.forEach((g) => { g.layer = 2; });
      await w.until((dt) => {
        low.x -= pace * dt;
        above.forEach((g, i) => { g.x = low.x + (i + 1) * 2 * Math.sin(low.x / 14); g.y = -HEAD * (i + 1) - Math.abs(Math.sin(low.x / 14)) * 2; });
        if (!hit && low.x < h.x + 34) {
          hit = true;
          above.forEach((g, i) => g.set(i ? 'bite' : 'kick', 1.4));
          w.tower.forEach((g, i) => w.wait(i * 0.05).then(() => w.fx('spark', h.x + 8, -14 - i * HEAD, { layer: 2 })));
          w.host.buzz('hit');
          w.shake = 0.6;
          w.fell = w.knocked(h, 30, 'hurt');
        }
        return low.x < w.cam - 60;
      });
      w.tower.forEach((g) => { g.hidden = true; });
      await w.fell;
      await w.wait(0.2);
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
      const b = w.cue.beat('grabNow', 'rope', 'ropeHint');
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
      [w.within] = w.holes.slice(-1);
      await w.over(0.5, (u) => { h.x = lerp(100, 128, u); h.y = lerp(-20, 160, u * u); });
      w.fx('splash', 128, 8, { layer: IN_HOLE });
      w.fx('splash', 114, 11, { layer: IN_HOLE });
      w.fx('splash', 143, 11, { layer: IN_HOLE });
      w.host.buzz('hurt');
      await w.wait(1);
      h.x = 226 - RIM;
      h.y = 0;
      w.fx('splash', h.x - 4, 12, { layer: IN_HOLE });
      w.foam = [h.x - 9, 9];
      const up = w.play(h, 'climbsea');
      w.wait(h.until(9)).then(() => (w.foam = null));
      await up;
      w.within = null;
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
      shoot(w, h);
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
    // one at first, two further along the road, three near its end. In the order in which they are kicked: what lies on top goes first
    set(w) {
      const n = w.along < 0.34 ? 1 : w.along < 0.67 ? 2 : 3;
      w.kegs = [[], [[150, 0]], [[122, 0], [156, 0]], [[139, -28], [122, 0], [156, 0]]][n].map(([x, y]) => w.prop('barrel', x, y, { rate: 0 }));
      w.gob = w.add('goby', this.kicks(w.kegs[0]), { look: any(chLooks('goby').filter((l) => l.includes('-bare'))) });
    },
    // where he stands to kick it
    kicks: (k) => k.x + 44,
    // He kicks one after the other: late says when each of them rolls, in seconds. Resolves when he has kicked them all.
    async roller(w, late, v, bump) {
      const { gob: g, kegs } = w;
      let from = 0;
      for (const [i, k] of kegs.entries()) {
        const at = this.kicks(k), up = -k.y, hit = 1 / 1.6;
        await w.go(g, at, 'run', 1.8);
        g.back = false;
        if (i) await w.wait(from + late[i] - g.until(2, 'kick') * hit - w.now);
        g.set('kick', 1.6);
        if (up) w.over(g.length() * hit, (u) => (g.y = -up * Math.sin(u * Math.PI)));
        await w.wait(g.until(2) * hit);
        from = from || w.now;
        w.fx('spark', k.x + 16, k.y - 14);
        w.hear('roll');
        this.roll(w, k, 420, v, bump);
        if (i < kegs.length - 1) await w.rest(g);
      }
      w.rest(g).then(() => g.set('laugh'));
    },
    // the one on top comes down over the one before it
    roll(w, k, far, v, bump) {
      k.rate = -1.9;
      const { x, y } = k, low = x - 17;
      return w.over(far / v, (u) => {
        k.x = x - far * u;
        k.y = (y && k.x > low - 28 ? -Math.sqrt(28 ** 2 - Math.max(0, low - k.x) ** 2) : 0) + (bump ? bump(k.x) : 0);
      }).then(() => w.drop(k));
    },
    // he runs towards them all the time, and over each that comes
    async right(w, h) {
      const v = 112, run = 44, b = w.cue.beat('jumpNow', 'up', 'barrelHint');
      const kicked = this.roller(w, [0, 1.2, 2.1], v), many = w.kegs.length;
      h.set('run', 0.7);
      let n = 0, air = null, hit = 0;
      await w.until((dt) => {
        const k = w.kegs[n], eta = k ? (k.x - h.x) / (v + run) : 9;
        if (hit <= 0) h.x += run * dt;
        if (air) {
          const u = Math.min(1, (air.t += dt) / air.long);
          h.y = -Math.max(34, 60 * air.long) * 4 * u * (1 - u);
          if (u < 1) return false;
          air = null;
          h.y = 0;
          w.fx('puff', h.x, 2);
          h.set('run', 0.7);
          return n >= many;
        }
        if (hit > 0 && (hit -= dt) <= 0) { h.set('run', 0.7); if (n >= many) return true; }
        if (!k || !k.rate) { b.lit(false); return false; }
        const near = eta < 0.52 && eta > 0.09;
        b.lit(near);
        if (b.taken() && (!w.cue.auto || eta < 0.34)) {
          air = { t: 0, long: Math.max(0.42, eta * 2) };
          h.set('jump');
          h.t = h.until(2) * 1000;
          hit = 0;
          n++;
          b.lit(false);
        } else if (eta <= 0.09) { // it runs into him: that is all
          n++;
          b.lit(false);
          b.missed('dodgedIt');
          // lucky: a step aside, towards us, and it rolls by behind him
          hit = 0.5;
          h.set('dodge', 0.8);
          h.layer = 2;
          w.over(0.5, (u) => (h.y = 12 * Math.sin(Math.min(1, u * 1.25) * Math.PI))).then(() => { h.y = 0; h.layer = 1; });
        }
        return false;
      });
      b.away();
      await kicked;
      w.unsheathe(h, 3).then(() => w.go(h, w.gob.x - REACH - 8, 'runsword', 1.4)).then(() => h.set('ready'));
      const cut = w.cue.button('attackNow', 'cut', 'rollerHint'); // the same button, now for the other thing
      await w.wait(0.3);
      await cut.now({ last: true });
      await strike(w, h, w.gob, 1);
      await sheathed(w, h);
    },
    async wrong(w, h) {
      const v = 230;
      const over = (x) => -24 * Math.max(0, 1 - Math.abs(x - h.x + 6) / 44);
      const [first] = w.kegs, kicked = this.roller(w, [0, 0.75, 1.5], v, over);
      await w.until(() => first.x < h.x + 24);
      w.fx('spark', h.x + 16, -18);
      await w.knocked(h, 26);
      await kicked;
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
      await slash(w, h, w.fish, 3);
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
      w.gun = w.add('lantern', 172, { look: any(chLooks('lantern')), y: -5 }); // on its far side, and so near that all of it is seen at once
      w.can = w.add('cannon', 122);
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
    // it flies at him, and waits before his face for as long as he likes; a cracker, and off it goes
    async right(w, h) {
      const b = w.bird, { x, y } = b, at = [h.x + 62, -74], c = w.cue.button('throwNow', 'cracker', 'parrotHint');
      b.set('fly', 1.3);
      await w.over(0.5, (u) => { b.x = lerp(x, at[0], ease(u)); b.y = lerp(y, at[1], ease(u)) - 30 * Math.sin(u * Math.PI); });
      b.set('hover');
      w.hover = true;
      let t = 0;
      w.until((dt) => { if (w.hover) b.y = at[1] + 4 * Math.sin((t += dt) * 6); return !w.hover; });
      await c.now({ last: true });
      h.set('toss', 1.5);
      await w.wait(h.until(5) / 1.5);
      const [u0, v0] = h.hand(0), bit = w.prop('cracker', u0, v0 - 4);
      await w.fly(bit, [b.x - 12, b.y - 12], 0.16, 6);
      w.drop(bit);
      w.hover = false;
      w.fx('spark', b.x - 12, b.y - 12, { layer: 2 });
      w.host.buzz('blow');
      w.shake = 0.3;
      b.set('squawk');
      await w.wait(0.22);
      b.set('flap', 1.3);
      b.back = true;
      const [x1, y1] = [b.x, b.y];
      w.over(1.2, (u) => { b.x = x1 + 230 * u; b.y = y1 - 170 * u * u - 20 * u; }).then(() => (b.hidden = true));
      await w.rest(h);
      h.set('idle');
      await w.wait(0.35);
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
      await w.over(m.until(4), (u) => { m.size = lerp(w.coast.far, 1, u); m.x = lerp(202, 116, u); m.y = lerp(90, 0, u) - 100 * Math.sin(u * Math.PI); if (u > 0.45) m.layer = 1; });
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
      const b = w.cue.button('kickNow', 'kick', 'kickHint');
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
        m.size = lerp(1, w.coast.far, u);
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
      await w.over(0.42, (u) => { m.y = -186 * (1 - (1 - u) ** 2); m.size = lerp(1, w.coast.far, u * 0.4); });
      m.layer = 0;
      let wet = 0;
      await w.over(0.78, (u) => { m.y = -186 + 470 * u * u; m.size = lerp(1, w.coast.far, 0.4 + u * 0.6); if (u > 0.5 + wet * 0.2 && wet < 2) w.splash(m.x, wet++ === 0); });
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
      await w.cue.taps('stompNow', 'stompHint', 7, async () => {
        h.set('stomp', 1.3);
        c.set('rattle');
        w.shake = 0.3;
        w.fx('puff', c.x, 2);
        await w.wait(h.length() / 1.3);
      });
      // that was the last one: it is done for, and falls to dust as he hops off
      w.shake = 1;
      w.host.buzz('blow');
      w.fx('spark', c.x, -40, { layer: 2 });
      w.vanish(c, 'beaten');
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
      // it melts, and seeps away into the ground
      const ooze = w.fx('ooze', c.x + 1, 4, { layer: 2 });
      w.wait(ooze.until(3)).then(() => (c.hidden = true));
      await w.wait(ooze.until(9));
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
      b.away();
      hit.away();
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
      shoot(w, h);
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
    missed: true,
    set(w) { w.fish = w.add('clumsy', 122); },
    async right(w, h) {
      const f = w.fish;
      await w.go(f, 82, 'charge', 1.8);
      f.set('idle');
      await slash(w, h, f, 4);
      await sheathed(w, h);
    },
    // A lucky escape: he trips over himself, and is out cold. What was that? It costs nothing.
    async wrong(w, h) {
      const f = w.fish;
      if (h.y || f.x < h.x + 78) await w.go(f, h.x + 104, 'walk', 2.4);
      if (!h.armed) h.set('idle');
      else await w.play(h, 'miss');
      h.set(h.armed ? 'ready' : 'idle');
      await w.go(f, h.x + 100, 'charge');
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
      await w.wait(0.25);
      await w.sheathe(h);
      h.set('confused');
      const huh = w.prop('huh', h.x + 4, -106, { layer: 2 });
      await w.wait(0.7);
      w.crumble(s);
      await w.crumble(f);
      await w.read();
      w.drop(huh);
      h.set('idle');
    },
  },
  fishman: {
    armed: true,
    set(w) { w.fish = w.add('fishman', NEAR); },
    async right(w, h) {
      await slash(w, h, w.fish, 2);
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
