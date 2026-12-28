// The great wave: not on the deck any more, kept for a boss of the pirate world. Put it into MEETINGS (meetings.js) to see it.
import { C, ease, limb, mix, oval, shape } from '../_boss-demos/pix.js';

export const WAVE = {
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
  };
