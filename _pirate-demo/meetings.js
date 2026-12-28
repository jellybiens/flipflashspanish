// What one meets on the ship. Each has: name; stop: how far before it one stands still; wide: how far to the right it reaches, so that
// both of them stand in the middle of the picture; make(x): what is there; draw(c, m, t, front):
// what is not a person; right(m, W) and wrong(m, W): what happens. W is the world: the hero h and everything one can do with it.
import { C, blob, ease, limb, mix, oval, poly, shape } from '../_boss-demos/pix.js';
import { FISH, GUNNER, RIVAL, bottle, cracker, hat, mermaid, parrot, rivalHat } from './people.js';

const fishAt = (x, kind, s, hold, no = 0) => ({ x, y: 0, s, look: FISH[kind], kind, hold, flip: true, pose: kind ? 'idle' : 'hops', no });
// up to one of them, a cut, and it is dust
async function cutDown(W, f, near = 26) {
  await W.go(W.h, f.x - near, 0.16 + Math.abs(f.x - near - W.h.x) / 260, 'run');
  W.h.hold = 'cutlass'; W.h.pose = 'up'; W.h.quick = 30;
  await W.wait(0.12);
  W.h.pose = 'cut'; W.hear('sword'); W.arc(f.x - 6, -24 * f.s);
  await W.wait(0.09);
  W.hear('goblin-down', { up: 1.5 - f.s * 0.6 }); W.dust(f);
}
const knocked = async (W, far = 16) => { const h = W.h, x = h.x; h.hold = null; h.pose = 'hurt'; W.hear('hurt'); W.shake(1); await W.over(0.34, (u) => { h.x = x - far * u; h.y = -14 * Math.sin(u * Math.PI); h.rot = -1.5 * ease(u); h.air = u > 0.5; }); h.pose = 'lie'; h.y = 4; W.hear('land'); };
const overboard = async (W, f, side = -1, secs = 0.75) => { const x = f.x; f.hold = null; f.pose = 'jump'; W.hear('jump'); await W.over(secs, (u) => { f.x = x + side * 34 * u; f.y = -46 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.8) + (u > 0.5 ? 70 * (u - 0.5) : 0); if (u > 0.42) f.behind = true; f.rot = side * u * 2.4; }); f.hidden = true; W.splash(f.x, -8, true); };

export const MEETINGS = [
  {
    id: 'hole', name: 'Hole in the deck', wide: 42, stop: 26,
    make: (x) => ({ holes: [[x, x + 40]] }),
    draw(c, m, t) { const x = m.x; shape(c, poly([x + 4, -1], [x + 13, -14], [x + 16, -13], [x + 9, 1]), C.d3); shape(c, poly([x + 36, 1], [x + 30, -9], [x + 33, -10], [x + 39, -1]), C.d3); },
    async right(m, W) { const h = W.h; await W.leap(m.x - 5, 'Jump!', 'Jump at the edge!'); W.hear('jump'); await W.jump(h, m.x + 58, 38, 0.62); W.hear('land'); },
    async wrong(m, W) {
      const h = W.h; await W.go(h, m.x - 5, 0.3, 'run'); W.hear('jump');
      await W.jump(h, m.x + 14, 16, 0.3); h.pose = 'fall'; h.below = true; W.hear('fall');
      await W.over(0.35, (u) => { h.y = 74 * u * u; }); await W.wait(0.35); W.puff(m.x + 20, 6);
      h.pose = 'climb'; W.hear('climb'); await W.over(0.7, (u) => { h.x = m.x + 28 + 4 * u; h.y = mix(70, 22, u); });
      await W.over(0.3, (u) => { h.x = m.x + 32 + 20 * u; h.y = mix(22, 0, ease(u)); }); h.below = false;
    },
  },
  {
    id: 'small', name: 'Small fish folk', wide: 52, stop: 34,
    make: (x) => ({ people: [fishAt(x, 0, 0.62, 'hook', 0), fishAt(x + 19, 0, 0.7, 'hook', 1), fishAt(x + 38, 0, 0.58, 'hook', 2)] }),
    async right(m, W) { W.h.hold = 'cutlass'; for (const f of m.people) { W.h.pose = 'ready'; await W.cuts([{ at: () => [f.x, -22] }]); await cutDown(W, f, 20); } },
    async wrong(m, W) {
      const h = W.h; h.hold = 'cutlass'; h.pose = 'cut'; W.hear('sword', { up: 0.8 }); await W.wait(0.2); W.hear('gang-run');
      await Promise.all(m.people.map(async (f, i) => { await W.wait(i * 0.12); f.pose = 'run'; await W.go(f, h.x + 12 - i * 11, 0.3, 'run'); await W.jump(f, f.x - 4, 24, 0.3); W.hear('wolf-bite', { up: 1.6 }); h.pose = 'hurt'; W.shake(0.5); }));
      h.hold = null; await knocked(W, 6); W.hear('goblin-laugh', { up: 1.3 });
      m.people.forEach((f) => { f.flip = false; }); await W.wait(0.35);
      await Promise.all(m.people.map(async (f, i) => { await W.wait(i * 0.13); await overboard(W, f, i % 2 ? 1 : -1, 0.65); }));
    },
  },
  {
    id: 'rope', name: 'Rope over the gap', wide: 96, stop: 24, long: 1.4,
    make: (x) => ({ holes: [[x, x + 96, true]], a: -0.62 }),
    draw(c, m, t) { const p = [m.x + 48, -128], a = m.a + (m.busy ? 0 : Math.sin(t * 1.2) * 0.05), e = [p[0] + Math.sin(a) * 86, p[1] + Math.cos(a) * 86]; [-34, 34].forEach((k) => limb(c, [[p[0] + k, p[1] - 3], [p[0] + k * 0.3, -320]], 1.6, C.d2, 1.4)); limb(c, [[p[0] - 44, p[1] - 3], [p[0] + 44, p[1] - 3]], 6, C.n3); limb(c, [[p[0] - 44, p[1] - 4.500], [p[0] + 44, p[1] - 4.500]], 1.6, C.n4, 0); limb(c, [p, e], 2.2, C.d4); shape(c, oval(e[0], e[1], 3.4, 4), C.d3); m.end = e; },
    async right(m, W) {
      const h = W.h; await W.go(h, m.x - 8, 0.25, 'run'); h.pose = 'ready'; m.busy = true;
      // it swings to one and away again; it can be had while it is near
      let mine = false, t = 0; const swing = async () => { while (!mine) { const t0 = t; await W.over(0.2, (u) => { if (mine) return; t = t0 + u * 0.2; m.a = -0.36 - 0.26 * Math.cos(t * 3.4); }); } }; swing();
      await W.when('grab', 'Grab!', 'Grab the rope when it is near!', () => m.a < -0.4); mine = true; W.hear('jump'); h.pose = 'hang';
      const on = () => { h.x = m.x + 48 + Math.sin(m.a) * 78; h.y = -128 + Math.cos(m.a) * 78 + 57; h.rot = -m.a * 0.7; };
      const from = [h.x, h.y], a0 = m.a; const at = (a) => [m.x + 48 + Math.sin(a) * 78, -128 + Math.cos(a) * 78 + 57]; h.air = true;
      await W.over(0.16, (u) => { m.a = mix(a0, -0.62, u); const [x, y] = at(m.a); h.x = mix(from[0], x, u); h.y = mix(from[1], y, u); }); W.hear('rope');
      // to and fro, until one lets go; then off at the far end
      let off = false, on2 = false; W.when('go', 'Let go!', 'Let go on the far side!', () => on2).then(() => (off = true));
      for (let v = 0; !off; ) { const v0 = v; await W.over(0.05, (u) => { if (off) return; v = v0 + u * 0.05; m.a = -0.62 * Math.cos(v * 3); on(); on2 = m.a > 0.22; }); }
      W.hear('jump'); const x1 = h.x, y1 = h.y; W.over(1.6, (u) => (m.a = 0.62 * Math.cos(u * 9) * (1 - u) - 0.62 * u)); h.pose = 'jump';
      await W.over(0.34, (u) => { h.x = mix(x1, m.x + 116, u); h.y = y1 * (1 - u) - 14 * Math.sin(u * Math.PI); h.rot *= 1 - u; }); h.rot = 0; h.air = false; h.y = 0; W.hear('land');
    },
    async wrong(m, W) {
      const h = W.h; await W.go(h, m.x - 8, 0.25, 'run'); W.hear('jump'); h.air = true; h.pose = 'jump'; const x = h.x; h.below = true; m.busy = true;
      W.over(0.5, (u) => (m.a = -0.62 - 0.12 * Math.sin(u * 3))); await W.over(0.5, (u) => { h.x = x + 52 * u; h.y = -30 * Math.sin(u * Math.PI); if (u > 0.5) h.pose = 'fall'; });
      W.hear('fall'); await W.over(0.35, (u) => { h.y = 82 * u * u; }); W.splash(h.x, 40); h.hidden = true; await W.wait(0.5);
      h.hidden = false; h.wet = true; h.pose = 'climb'; h.x = m.x + 86; W.hear('climb'); await W.over(0.9, (u) => { h.y = mix(80, 24, u); }); await W.over(0.3, (u) => { h.x = m.x + 86 + 24 * u; h.y = mix(24, 0, ease(u)); }); h.below = false; h.air = false; h.pose = 'idle'; W.drip(h.x); await W.wait(0.3);
    },
  },
  {
    id: 'duel', name: 'Stand-off', wide: 24, stop: 104, long: 1.2,
    make: (x) => ({ people: [{ x: x + 10, y: 0, look: RIVAL, flip: true, pose: 'ready' }] }),
    async right(m, W) {
      const h = W.h, r = m.people[0]; h.hold = 'pistol'; h.pose = 'aim'; h.quick = 40; await W.aim('aim', () => [r.x - 34, -36], () => [r.x, -60], 'Fire!', 'Fire when the sight is on the hat!'); W.hear('shot'); W.bang(h.x + 27, -41); await W.wait(0.08);
      r.bare = true; r.pose = 'handsup'; W.fling('rivalHat', r.x, -62, 60, -90, 9); W.hear('goblin-hurt', { up: 0.7 }); await W.wait(0.75);
      W.puff(h.x + 27, -41); r.flip = false; r.pose = 'run'; await W.go(r, r.x + 26, 0.3, 'run'); overboard(W, r, 1); h.hold = null; h.pose = 'win'; await W.wait(0.5);
    },
    async wrong(m, W) {
      const h = W.h, r = m.people[0]; r.hold = 'pistol'; r.pose = 'aim'; r.quick = 40; W.hear('shot'); W.bang(r.x - 27, -41); await W.wait(0.08);
      h.bare = true; W.fling('hat', h.x, -62, -40, -100, -8); await knocked(W, 20); r.pose = 'laugh'; W.hear('wizard-laugh', { up: 1.2 }); await W.wait(0.9);
      r.hold = null; r.flip = false; r.pose = 'run'; await W.go(r, r.x + 90, 0.75, 'run'); r.hidden = true;
    },
  },
  {
    id: 'barrels', name: 'Rolling barrels', wide: 88, stop: 84,
    make: (x) => ({ b: [{ x: x + 16, a: 0 }, { x: x + 42, a: 1 }, { x: x + 29, a: 2, y: -21 }], people: [{ ...fishAt(x + 74, 0, 0.72, 'hook'), pose: 'hops' }] }),
    draw(c, m, t) { m.b.forEach((b) => { if (b.gone) return; const y = -11 + (b.y || 0); shape(c, oval(b.x, y, 11, 11), C.n3); shape(c, oval(b.x, y, 8.500, 8.500), C.n4, 0); const a = b.a + (m.busy ? 0 : Math.sin(t * 5 + b.a) * 0.08); [0, 1, 2].forEach((k) => { const q = a + k * 1.05; limb(c, [[b.x - Math.cos(q) * 7.500, y - Math.sin(q) * 7.500], [b.x + Math.cos(q) * 7.500, y + Math.sin(q) * 7.500]], 1, C.n3, 0); }); shape(c, oval(b.x, y, 2, 2), C.n1, 0); }); if (!m.busy) shape(c, poly([m.x - 3, 1], [m.x + 6, 1], [m.x + 5, -7]), C.d3); },
    async roll(m, W, met) { m.busy = true; W.hear('kick'); m.people[0].pose = 'kick'; await W.wait(0.2); m.people[0].pose = 'laugh'; W.hear('roll'); m.b[2].y = 0; const from = m.b.map((b) => b.x); await Promise.all(m.b.map(async (b, i) => { await W.wait([0, 0.55, 1.1][i]); await W.over(1.5, (u) => { b.x = from[i] - 260 * u; b.a -= 0.16; }); b.gone = true; })); },
    async right(m, W) {
      const h = W.h; m.busy = true; W.hear('kick'); m.people[0].pose = 'kick'; await W.wait(0.2); m.people[0].pose = 'laugh'; m.b[2].y = 0;
      for (const b of m.b) {
        W.hear('roll'); let over = false;
        const roll = async () => { while (!over) { const x = b.x, near = x < h.x + 52, v = near ? 1.2 : 95; await W.over(0.1, (u) => { if (over) return; b.x = Math.max(h.x + 24, x - v * 0.1 * u); b.a -= near ? 0.02 : 0.16; }); } }; roll();
        await W.when('up', 'Jump!', 'Jump when it is near!', () => b.x < h.x + 56, null, 'Too early!'); over = true;
        const from = b.x; W.hear('jump'); W.over(0.7, (u) => { b.x = from - 230 * u; b.a -= 0.2; }).then(() => (b.gone = true)); await W.jump(h, h.x + 5, 34, 0.46); W.hear('land'); h.pose = 'idle';
      }
      await W.cuts([{ at: () => [m.people[0].x, -24] }]);
      await cutDown(W, m.people[0], 20);
    },
    async wrong(m, W) {
      const h = W.h; const all = this.roll(m, W); await W.wait(0.6); h.pose = 'jump'; W.hear('kick'); await knocked(W, 12);
      for (let i = 0; i < 2; i++) { await W.wait(0.44); h.y = -6; W.hear('stone-hit'); W.shake(0.6); await W.wait(0.12); h.y = 4; }
      await all; W.hear('goblin-laugh'); await W.wait(0.3); await overboard(W, m.people[0], 1);
    },
  },
  {
    id: 'middle', name: 'Fish corsair', wide: 24, stop: 46,
    make: (x) => ({ people: [fishAt(x + 6, 1, 1.02, 'hook')] }),
    async right(m, W) { const f = m.people[0], h = W.h; W.hear('goblin-hit', { up: 0.8 }); h.hold = 'cutlass'; h.pose = 'ready'; await W.timed('shield', 'Parry!', 'Parry when it lifts its blade!', (on) => (f.pose = on ? 'up' : 'ready')); f.pose = 'cut'; h.pose = 'cutUp'; await W.wait(0.09); W.hear('parry'); W.spark(h.x + 24, -46); f.pose = 'hurt'; await W.wait(0.22); h.pose = 'ready'; await W.cuts([{ at: () => [f.x - 5, -50], cut: () => { f.pose = 'hurt'; h.pose = 'cut'; W.arc(f.x - 8, -44, 1.2); } }, { at: () => [f.x + 5, -22], cut: () => { h.pose = 'cutUp'; W.arc(f.x - 8, -24, 1.2); } }]); await cutDown(W, f); },
    async wrong(m, W) { const f = m.people[0], h = W.h; h.hold = 'cutlass'; h.pose = 'cut'; W.hear('sword', { up: 0.8 }); await W.wait(0.18); await W.go(f, h.x + 24, 0.25, 'run'); f.pose = 'up'; await W.wait(0.16); f.pose = 'cut'; W.hear('sword-heavy'); await W.wait(0.06); await knocked(W, 18); f.pose = 'laugh'; W.hear('goblin-laugh', { up: 0.7 }); await W.wait(0.7); f.flip = false; await W.go(f, f.x + 26, 0.35, 'run'); await overboard(W, f, 1); },
  },
  {
    id: 'cannon', name: 'Cannon and rum', wide: 64, stop: 92, long: 1.2,
    make: (x) => ({ people: [{ x: x + 48, y: 0, s: 1.02, look: GUNNER, flip: true, pose: 'idle', hold: 'torch' }] }),
    draw(c, m, t) {
      const x = m.x + 14, s = m.shiver ? Math.sin(t * 70) * 1.5 : 0;
      c.save(); c.translate(x + s + (m.back || 0), 0);
      if (m.burst) { shape(c, blob([-13, -26], [-22, -38], [-8, -33], [12, -28], [16, -10], [-10, -12]), C.t2); [[-14, -33, -24, -44], [-12, -14, -25, -6], [-14, -24, -28, -25]].forEach(([a, b, d, e]) => shape(c, blob([a, b - 3], [d, e], [a, b + 4]), C.t3)); }
      else { shape(c, blob([-24, -28], [10, -31], [19, -22], [11, -11], [-24, -15]), C.t2); shape(c, blob([-22, -26], [8, -28], [6, -23], [-22, -22]), C.t4, 0); limb(c, [[-23, -29], [-23, -14]], 4, C.t3); limb(c, [[-6, -29.500], [-6, -13]], 2.4, C.gold, 1.4); shape(c, oval(21, -21, 3.400, 3.400), C.t3); }
      shape(c, poly([-14, -6], [18, -6], [20, -14], [2, -14], [-2, -10], [-14, -10]), C.n3); [-8, 14].forEach((k) => { shape(c, oval(k, -5, 6, 6), C.n4); shape(c, oval(k, -5, 1.800, 1.800), C.n1, 0); });
      c.restore();
      if (m.rum) { c.save(); c.translate(...m.rum); bottle(c, m.turn); c.restore(); }
      if (m.ball) shape(c, oval(...m.ball, 5, 5), C.t2);
    },
    async throws(m, W, to, high) { const h = W.h; h.hold = 'bottle'; h.pose = 'back'; await W.wait(0.32); h.pose = 'throw'; h.quick = 34; h.hold = null; W.hear('whirl'); const a = [h.x + 16, -48]; await W.over(0.52, (u) => { m.rum = [mix(a[0], to[0], u), mix(a[1], to[1], u) - high * Math.sin(u * Math.PI)]; m.turn = u * 12; }); m.rum = null; },
    async right(m, W) {
      const g = m.people[0]; W.h.hold = 'bottle'; W.h.pose = 'back'; await W.aim('throw', () => [m.x - 40, -62], () => [m.x - 6, -26], 'Throw!', 'Throw when the sight is on the cannon!'); await this.throws(m, W, [m.x - 9, -21], 40); W.hear('stone-hit'); g.pose = 'cut'; W.hear('fuse'); m.shiver = true; W.h.pose = 'tuck'; await W.wait(0.65);
      m.shiver = false; m.burst = true; W.boom(m.x + 8, -22); g.soot = true; g.hold = null; g.pose = 'handsup'; await W.wait(0.8); g.pose = 'idle'; await W.wait(0.25); W.hear('goblin-hurt', { up: 0.6 }); W.dust(g); W.h.pose = 'win'; await W.wait(0.5);
    },
    async wrong(m, W) {
      const g = m.people[0], h = W.h; await this.throws(m, W, [m.x + 92, -4], 66); W.hear('glass'); W.puff(m.x + 92, -4); g.pose = 'laugh'; W.hear('goblin-laugh', { up: 0.8 }); await W.wait(0.55);
      g.pose = 'cut'; W.hear('fuse'); await W.wait(0.4); W.hear('boom'); W.bang(m.x - 14, -22, 2); W.shake(1); W.over(0.5, (u) => (m.back = 9 * Math.sin(u * Math.PI))); const x = m.x - 14; await W.over(0.13, (u) => { m.ball = [mix(x, h.x + 8, u), -22]; }); h.soot = true;
      W.over(0.7, (u) => { m.ball = u < 1 ? [h.x + 8 - 130 * u, -22 - 60 * Math.sin(u * 2)] : null; }); await knocked(W, 26); await W.wait(0.3); await overboard(W, g, 1);
    },
  },
  {
    id: 'parrot', name: 'Parrot with your hat', wide: 22, stop: 58,
    make: (x) => ({ px: x, py: -46, fly: 1, seen: false }),
    draw(c, m, t) { if (!m.post) { const x = m.x + 8; shape(c, blob([x - 11, 1], [x + 11, 1], [x + 13, -14], [x + 11, -28], [x - 11, -28], [x - 13, -14]), C.n3); limb(c, [[x - 12, -21], [x + 12, -21]], 2.400, C.s1, 0); limb(c, [[x - 12, -7], [x + 12, -7]], 2.400, C.s1, 0); limb(c, [[x - 4, -26], [x - 4, -2]], 1.400, C.n2, 0); } if (!m.away) parrot(c, { x: m.px, y: m.py + (m.fly ? Math.sin(t * 5) * 2 : 0), t, fly: m.fly, flip: m.flip, hat: m.has }); if (m.food) { c.save(); c.translate(...m.food); cracker(c); c.restore(); } if (m.egg) shape(c, oval(...m.egg, 3, 4), C.cloth); if (m.hat) { c.save(); c.translate(m.hat[0], m.hat[1]); c.rotate(m.hat[2] || 0); hat(c); c.restore(); } },
    async meet(m, W) { const h = W.h; W.hear('squawk'); m.px = h.x + 70; m.py = -110; m.fly = 1; m.flip = true; await W.over(0.5, (u) => { m.px = h.x + 70 * (1 - u); m.py = mix(-120, -70, ease(u)); }); h.bare = true; m.has = true; h.pose = 'handsup'; m.flip = false; await W.over(0.6, (u) => { m.px = mix(h.x, m.x + 8, ease(u)); m.py = mix(-70, -30, u) - 24 * Math.sin(u * Math.PI); }); m.fly = 0; m.flip = true; h.pose = 'idle'; },
    async right(m, W) {
      const h = W.h; h.hold = 'cracker'; h.pose = 'back'; await W.aim('throw', () => [m.x - 28, -70], () => [m.x + 6, -40], 'Throw!', 'Throw when the sight is on the parrot!'); h.pose = 'throw'; h.hold = null; W.hear('whirl'); await W.over(0.4, (u) => { m.food = [mix(h.x + 14, m.x + 2, u), mix(-46, -46, u) - 26 * Math.sin(u * Math.PI)]; }); m.food = null; W.hear('snap', { up: 1.6 });
      m.has = false; const a = [m.x + 12, -18]; W.hear('squawk', { up: 1.2 }); m.fly = 1; W.over(1.4, (u) => { m.px = m.x + 8 + 120 * u; m.py = -30 - 130 * u; m.flip = false; });
      h.pose = 'handsup';
      await W.over(0.45, (u) => { m.hat = [mix(a[0], h.x + 14, u), mix(a[1], -112, ease(u)), u * 6.28]; });
      let up = true, t = 0; const low = () => m.hat && m.hat[1] > -90;
      const float = async () => { while (up) { const t0 = t; await W.over(0.2, (u) => { if (!up) return; t = t0 + u * 0.2; m.hat = [h.x + 14 * Math.cos(t * 3), -96 - 16 * Math.cos(t * 2.4), 0.3 * Math.sin(t * 3)]; }); } }; float();
      await W.when('grab', 'Catch!', 'Catch your hat when it is low!', low); up = false; const b = m.hat;
      await W.over(0.2, (u) => { m.hat = [mix(b[0], h.x, u), mix(b[1], -62, u), b[2] * (1 - u)]; }); m.hat = null; h.bare = false; W.hear('cheer'); await W.wait(0.4);
    },
    async wrong(m, W) {
      const h = W.h; W.hear('squawk'); m.fly = 1; m.flip = true; await W.over(0.5, (u) => { m.px = mix(m.x + 8, h.x + 2, ease(u)); m.py = mix(-30, -118, ease(u)); });
      W.hear('press'); await W.over(0.35, (u) => { m.egg = [h.x + 2, mix(-108, -58, u * u)]; }); m.egg = null; W.hear('snap', { up: 1.3 }); h.egg = true; h.pose = 'hurt'; await W.wait(0.5); W.hear('goblin-laugh', { up: 1.9 }); W.over(1.2, (u) => { m.px = h.x + 170 * u; m.py = -118 - 40 * u; m.flip = false; });
      m.has = false; await W.over(0.4, (u) => { m.hat = [h.x + 10, mix(-108, -3, u * u), u * 3.1]; }); h.egg = false; h.pose = 'rise'; await W.wait(0.35); m.hat = null; h.bare = false; h.egg = false; await W.wait(0.2);
    },
  },
  {
    id: 'mermaid', name: 'Mermaid', wide: 26, stop: 56, long: 1.3,
    make: (x) => ({ mx: x + 6, my: 0, rot: 0, away: true, open: 0.1, notes: [] }),
    draw(c, m, t) { if (m.away) return; mermaid(c, { x: m.mx, y: m.my + 1, t, open: m.sing ? 0.45 + 0.4 * Math.sin(t * 7) : m.open, rot: m.rot, up: m.up ?? 1, flap: m.flap || 0 }); if (m.sing) for (let i = 0; i < 6; i++) { const u = (t * 0.55 + i / 6) % 1, x = m.mx - 16 - u * 74, y = -48 - Math.sin(u * 7 + i * 2) * 10 - (i % 3) * 7; shape(c, oval(x, y, 2.600, 2), [C.cor3, C.f4, C.p4][i % 3], 1.400); limb(c, [[x + 2, y], [x + 2, y - 9], [x + 6, y - 7]], 1.500, [C.cor3, C.f4, C.p4][i % 3], 1.200); } },
    async meet(m, W) { const h = W.h; h.pose = 'idle'; W.splash(m.x + 30, -10, true); m.away = false; m.behind = true; await W.over(0.7, (u) => { m.mx = mix(m.x + 44, m.x + 6, u); m.my = -58 * Math.sin(u * Math.PI) + 30 * (1 - u); m.rot = -1.5 * (1 - u); m.flap = 1; if (u > 0.45) m.behind = false; }); m.flap = 0; m.up = 0.2; W.hear('land'); W.shake(0.6); W.drip(m.mx); await W.over(0.35, (u) => (m.up = 0.2 + 0.8 * u)); m.sing = true; W.hear('song'); },
    async right(m, W) {
      const h = W.h; m.sing = true; W.hear('song', { up: 1.1 }); h.pose = 'sway'; await W.hold('ears', 'Hold: cover your ears!', 'Keep holding until the song is over!', 1.5, { start: () => { h.pose = 'ears'; h.shut = true; }, stop: () => { h.pose = 'sway'; h.shut = false; } }); h.pose = 'ears'; h.shut = false; m.sing = false; m.open = 0.1;
      await W.go(h, m.mx - 30, 0.24, 'run'); h.pose = 'ready'; await W.timed('kick', 'Kick!', 'Kick when its mouth is open!', (on) => (m.open = on ? 1.1 : 0.1)); h.pose = 'tuck'; h.quick = 40; W.hear('whirl'); await W.over(0.3, (u) => { h.flip = u > 0.25 && u < 0.7; h.y = -16 * Math.sin(u * Math.PI); }); h.flip = false; h.pose = 'kick'; h.y = 0; await W.wait(0.05); W.hear('kick'); W.spark(m.mx - 6, -34); W.shake(0.8); m.open = 1; W.hear('shriek');
      const x = m.mx; await W.over(0.85, (u) => { m.mx = x + 62 * u; m.my = -66 * Math.sin(Math.min(1, u * 1.2) * Math.PI * 0.85) + (u > 0.6 ? 90 * (u - 0.6) : 0); m.rot = u * 6; if (u > 0.45) m.behind = true; }); m.away = true; W.splash(m.mx, -8, true); h.pose = 'win'; await W.wait(0.4);
    },
    async wrong(m, W) {
      const h = W.h; m.sing = true; W.hear('song'); h.love = true; h.pose = 'sway'; const x = h.x; await W.over(1.5, (u) => (h.x = mix(x, m.mx - 25, u))); m.sing = false; h.love = false;
      m.open = 1.5; W.hear('shriek'); h.pose = 'handsup'; await W.wait(0.35); const a = m.mx; await W.over(0.12, (u) => (m.mx = a - 12 * u)); m.open = 0.2; W.hear('wolf-bite'); W.shake(1); W.spark(h.x + 4, -50); await knocked(W, 22);
      m.open = 0.8; W.hear('wizard-laugh', { up: 1.7 }); await W.wait(0.6); const b = m.mx; await W.over(0.8, (u) => { m.mx = b + 46 * u; m.my = -52 * Math.sin(Math.min(1, u * 1.2) * Math.PI * 0.85) + (u > 0.6 ? 90 * (u - 0.6) : 0); m.rot = u * 2.6; m.flap = 1; if (u > 0.45) m.behind = true; }); m.away = true; W.splash(m.mx, -8, true);
    },
  },
  {
    id: 'chest', name: 'Chest with teeth', wide: 30, stop: 40,
    make: () => ({ lid: 0.12, dx: 0 }),
    draw(c, m, t) {
      const x = m.x + 10 + m.dx, l = m.lid + (m.busy ? 0 : Math.max(0, Math.sin(t * 2.2)) * 0.14); c.save(); c.translate(x, m.dy || 0);
      shape(c, poly([-17, 1], [17, 1], [18, -15], [-18, -15]), C.n3); limb(c, [[-17, -8], [17, -8]], 2.4, C.gold, 0); [-11, 11].forEach((k) => limb(c, [[k, -14], [k, 0]], 2.4, C.gold, 0));
      if (l > 0.05) { shape(c, oval(0, -15, 14, 3 + l * 5), C.t1, 0); [[-5, -16], [4, -17], [9, -15]].forEach(([a, b]) => shape(c, oval(a, b, 3, 2.200), C.gold, 1)); }
      if (l > 0.3) shape(c, blob([-8, -14], [-20, -17 - l * 6], [-26, -9], [-19, -11], [-8, -10]), C.cor2);
      c.save(); c.translate(17, -15); c.rotate(l * 0.95); shape(c, blob([-35, 1], [-36, -9], [-18, -15], [0, -9], [1, 1]), C.n3); limb(c, [[-34, -1], [0, -1]], 2.600, C.gold, 0); [[-23, -7], [-10, -7]].forEach(([a, b], i) => { if (l > 0.1) { shape(c, oval(a, b, 3, 2.800), C.f4, 1.400); shape(c, oval(a - 1, b, 1, 1.600), C.black, 0); } else limb(c, [[a - 2, b], [a + 2, b]], 1.400, C.black, 0); }); [-31, -24, -17, -10, -4].forEach((k) => shape(c, poly([k - 2.500, 0], [k + 2.500, 0], [k, 6]), C.white, 1)); c.restore();
      [-14, -7, 0, 7, 13].forEach((k) => shape(c, poly([k - 2.500, -14], [k + 2.500, -14], [k, -19]), l > 0.05 ? C.white : C.n3, l > 0.05 ? 1 : 0)); c.restore();
    },
    async right(m, W) {
      const h = W.h; m.busy = true; m.lid = 1.1; W.hear('wolf-growl', { up: 1.5 }); await W.wait(0.3); h.pose = 'ready'; await W.timed('up', 'Jump!', 'Jump on the lid when it is wide open!', (on) => (m.lid = on ? 1.1 : 0.45)); W.hear('jump'); await W.jump(h, m.x + 8, 58, 0.5, 18); h.pose = 'idle'; m.lid = 0; W.hear('snap'); W.shake(0.7); W.puff(m.x + 10, 0);
      await W.hammer('stamp', 'Tap!', 'Tap fast, keep it shut!', 7, (n) => { h.pose = n % 2 ? 'tuck' : 'idle'; W.hear('snap', { up: 0.8 + n * 0.08 }); W.shake(0.4); W.puff(m.x + 10, 0); W.over(0.2, (u) => { m.lid = 0.35 * Math.sin(u * Math.PI); m.dx = Math.sin(u * 20) * 2 * (1 - u); h.y = -17 - 7 * Math.sin(u * Math.PI); }); }); h.y = -17; m.lid = 0; m.dx = 0; W.hear('coin'); W.coin(h.x + 8, -60); h.pose = 'win'; await W.wait(0.55); W.hear('jump'); await W.jump(h, m.x + 52, 16, 0.4, 0, -17); W.hear('land');
    },
    async wrong(m, W) {
      const h = W.h; m.busy = true; await W.go(h, m.x - 22, 0.3, 'walk'); h.pose = 'throw'; await W.wait(0.3); m.lid = 1.2; W.hear('wolf-growl', { up: 1.6 }); await W.wait(0.12); m.lid = 0.18; W.hear('snap'); W.hear('hurt'); h.pose = 'hurt'; const x = h.x;
      await W.over(0.9, (u) => { m.dx = Math.sin(u * 32) * 5; m.dy = -Math.abs(Math.sin(u * 32)) * 4; h.x = x + Math.sin(u * 32) * 6; h.rot = Math.sin(u * 32) * 0.12; }); m.lid = 1.1; m.dx = m.dy = 0; W.hear('goblin-laugh', { up: 0.8 }); await knocked(W, 26); m.lid = 0.12; m.busy = false;
    },
    past: 1,
  },
  {
    id: 'big', name: 'Hammerhead', wide: 42, stop: 58,
    make: (x) => ({ people: [fishAt(x + 14, 2, 1.45, 'anchor')] }),
    async right(m, W) {
      const h = W.h, f = m.people[0]; W.hear('goblin-hit', { up: 0.5 }); h.pose = 'ready'; await W.timed('up', 'Jump!', 'Jump when it lifts the anchor!', (on) => (f.pose = on ? 'up' : 'ready')); f.pose = 'cut'; W.hear('sword-heavy'); h.pose = 'jump'; await W.jump(h, h.x + 2, 40, 0.42); W.shake(1); W.puff(f.x - 34, 0);
      h.hold = 'cutlass'; h.pose = 'ready'; const blow = (pose, y) => () => { h.pose = pose; h.quick = 40; f.pose = 'hurt'; W.arc(f.x - 8, y, 1.6); W.spark(f.x - 12, y); W.shake(0.5); };
      await W.go(h, f.x - 34, 0.2, 'run'); h.pose = 'ready';
      await W.cuts([{ at: () => [f.x - 12, -84], cut: blow('cut', -56) }, { at: () => [f.x + 16, -52], cut: blow('cutUp', -40) }, { at: () => [f.x - 8, -24], cut: blow('cut', -26) }]); await W.wait(0.18); W.hear('goblin-down', { up: 0.45 }); W.shake(0.6); W.dust(f); await W.wait(0.5);
    },
    async wrong(m, W) { const h = W.h, f = m.people[0]; f.pose = 'up'; W.hear('goblin-hit', { up: 0.5 }); h.hold = 'cutlass'; h.pose = 'ready'; await W.wait(0.45); await W.go(f, h.x + 46, 0.15, 'run'); f.pose = 'cut'; W.hear('sword-heavy'); await W.wait(0.08); W.shake(1.4); W.puff(h.x + 6, 0); await knocked(W, 34); f.pose = 'laugh'; W.hear('goblin-laugh', { up: 0.5 }); await W.wait(0.8); await overboard(W, f, 1, 0.9); W.splash(f.x, -8, true); W.shake(0.7); },
  },
  {
id: 'wave', name: 'Great wave', stop: 20, wide: 10, long: 1.2,
    // it rolls in over the bow, from the right, and on over the deck to the left: one wave, one way. front: where its foot is
    make: (x) => ({ front: x + 420, wild: 0 }),
    draw(c, m, t, front) {
      const x = m.x;
      if (front === false) { limb(c, [[x, 1], [x, -300]], 11, C.n3); limb(c, [[x - 2, 1], [x - 2, -300]], 2.6, C.n4, 0); [-18, -22, -26, -48, -52].forEach((y) => limb(c, [[x - 6, y], [x + 6, y + 1]], 2.2, C.d4, 1.2)); return; }
      if (!m.over) return;
      const f = m.front, hi = 126 + Math.sin(t * 2.4) * 4, y0 = 6, curl = Math.sin(t * 3) * 3, back = f + 330;
      // the body: a hollow front that leans over to the left, and a long back
      const body = (d, k) => (p) => { p.moveTo(f + d, y0); p.quadraticCurveTo(f + 46 + d, -hi * 0.3 * k, f + 26 + d, -hi * 0.74 * k); p.quadraticCurveTo(f + 8 + d, -hi * 0.92 * k, f - 20 + d + curl, -hi * 0.72 * k); p.quadraticCurveTo(f - 6 + d, -hi * 1.16 * k, f + 60 + d, -hi * 1.08 * k); p.quadraticCurveTo(f + 170, -hi * 0.95 * k, back, y0); p.closePath(); };
      shape(c, body(0, 1), C.sea2, 3); c.save(); c.beginPath(); body(0, 1)(c); c.clip();
      shape(c, body(24, 0.86), C.sea3, 0); shape(c, body(74, 0.6), C.sea2, 0);
      for (let i = 0; i < 9; i++) { const a = f + 44 + i * 30 - ((t * 60) % 30); limb(c, [[a, -hi * (0.86 - i * 0.07)], [a + 9, -hi * (0.55 - i * 0.05)], [a + 4, -hi * 0.18]], 2.4, i % 2 ? C.sea4 : C.foam, 0); }
      c.restore();
      // foam: along the lip, on the ridge, and where it runs over the planks
      [[-20, 0.7, 9], [-13, 0.86, 9], [0, 0.98, 10], [18, 1.05, 11], [38, 1.09, 10], [60, 1.08, 9], [84, 1.03, 8], [110, 0.96, 7], [138, 0.87, 6]].forEach(([a, b, r], i) => shape(c, oval(f + a + (i < 2 ? curl : 0), -hi * b + Math.sin(t * 6 + i) * 2, r, r * 0.72), C.foam, 0));
      [-24, -17, -9].forEach((a, i) => shape(c, oval(f + a + curl, -hi * (0.6 - i * 0.05) + ((t * 40 + i * 13) % 26), 2.6, 3.4), C.foam, 0));
      for (let i = 0; i < 9; i++) shape(c, oval(f - 10 + i * 14 + Math.sin(t * 8 + i) * 3, y0 - 5 - (i % 3) * 4, 10, 6), i % 3 === 2 ? C.sea4 : C.foam, 0);
    },
    async meet(m, W) { m.over = 1; W.hear('splash', { up: 0.6 }); const to = m.x + W.wide() / 2 - 74, from = m.x + W.wide() / 2 + 40; await W.over(0.9, (u) => (m.front = mix(from, to, ease(u)))); },
    // over everything, and gone on the left
    async crash(m, W, at) { W.hear('splash', { up: 0.55 }); W.hear('splash', { up: 0.8, after: 0.3 }); W.shake(1.2); const a = m.front, b = m.x - W.wide() / 2 - 370; let met = false; await W.over(1.7, (u) => { m.front = mix(a, b, u * (0.7 + 0.3 * u)); if (!met && m.front < W.h.x + 14) { met = true; at(); } }); m.over = 0; },
    async right(m, W) { const h = W.h; await W.go(h, m.x - 13, 0.16, 'run'); h.pose = 'handsup'; let crash = null; await W.hold('grab', 'Hold on!', 'Keep holding until the wave is past!', 1.5, { start: () => { h.pose = 'cling'; if (crash) return; W.hear('rope'); crash = this.crash(m, W, () => { W.over(0.8, (u) => (h.rot = -0.25 * Math.sin(u * Math.PI))); }); } }); h.pose = 'cling'; await crash; h.rot = 0; h.wet = true; W.drip(h.x); await W.wait(0.25); h.pose = 'win'; await W.wait(0.4); },
    async wrong(m, W) { const h = W.h; h.pose = 'handsup'; await W.wait(0.2); const x = h.x; await this.crash(m, W, () => { h.pose = 'fall'; h.air = true; W.over(0.9, (u) => { h.rot = -u * 7.85; h.x = x - 52 * u; h.y = -34 * Math.sin(u * Math.PI); }); }); h.wet = true; h.pose = 'lie'; h.rot = -1.5; h.air = true; h.y = 4; h.fish = true; W.hear('land'); W.drip(h.x); await W.wait(0.6); },
  },
];
export { rivalHat };
