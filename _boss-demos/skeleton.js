// A skeleton with a miner's helmet. The mine has trolls now; this one waits for the pirate world.
import { C, blob, ease, limb, mix, oval, poly, shape } from './pix.js';

// s: how big (1 is close by); run: how fast it runs on the spot; hit: 0 to 1, the pick comes down
export function skeleton(c, { x, y, s, t, run = 0, hit = 0, no = 0 }) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const L = 2 / Math.max(0.55, s), w = t * 9 + no * 1.7, st = run ? 1 : 0.18, bob = Math.abs(Math.sin(w)) * 4 * st, sway = Math.sin(w) * 2.5 * st, top = -74 - bob + ease(hit) * 5, B = (pts, r, col = C.o3) => limb(c, pts, r, col, L);
  // legs: one knee up, then the other
  [-1, 1].forEach((k) => { const up = Math.max(0, Math.sin(w * 1 + (k > 0 ? 0 : Math.PI))) * st, hip = [k * 6 + sway * 0.4, -31 - bob], knee = [k * (9 + up * 3), -17 - up * 11 - bob * 0.5], foot = [k * 8, -2 - up * 12]; B([hip, knee, foot], 4); shape(c, oval(knee[0], knee[1], 3, 3), C.o4, L); shape(c, oval(foot[0], foot[1] + 0.5, 5.5, 3), C.o2, L); });
  // hips, spine, ribs
  shape(c, blob([-10 + sway * 0.4, -36 - bob], [10 + sway * 0.4, -36 - bob], [7, -28 - bob], [-7, -28 - bob]), C.o3, L);
  B([[sway * 0.4, -34 - bob], [sway, top + 26]], 4, C.o2);
  shape(c, blob([-13 + sway, top + 25], [13 + sway, top + 25], [11 + sway, top + 42], [-11 + sway, top + 42]), C.t1, L);
  for (let i = 0; i < 3; i++) limb(c, [[-11 + sway + i, top + 28 + i * 5], [sway, top + 30.5 + i * 5], [11 + sway - i, top + 28 + i * 5]], 2.8, C.o4, 0);
  limb(c, [[sway, top + 26], [sway, top + 42]], 2.4, C.o2, 0);
  // left arm swings, the right one has the pick
  const l = Math.sin(w) * 7 * st; B([[-14 + sway, top + 27], [-21, top + 38 + l * 0.4], [-18, top + 48 + l]], 3.8);
  const a = hit ? mix(-0.5, 2.1, ease(hit * 1.5)) : 0.25 + Math.sin(w) * 0.12, h = hit ? [15 + Math.sin(a) * 14, top + 24 - Math.cos(a) * 17] : [21, top + 34 - l * 0.4];
  B([[14 + sway, top + 27], [(14 + h[0]) / 2 + 6, (top + 27 + h[1]) / 2 + 3], h], 3.8);
  const p = (n, m) => [h[0] + Math.sin(a) * n + Math.cos(a) * m, h[1] - Math.cos(a) * n + Math.sin(a) * m];
  limb(c, [p(-12, 0), p(24, 0)], 3.4, C.n4, L); shape(c, blob(p(22, -17), p(28, -8), p(29, 0), p(28, 8), p(22, 17), p(24, 0)), C.s2, L); limb(c, [p(25, -10), p(27, 0)], 1.6, C.s4, 0);
  // skull, with a miner's helmet and its lamp
  const hx = sway * 1.3, hy = top + 13;
  shape(c, blob([hx - 11, hy - 8], [hx + 11, hy - 8], [hx + 12, hy + 3], [hx + 7, hy + 7], [hx + 6, hy + 13], [hx - 6, hy + 13], [hx - 7, hy + 7], [hx - 12, hy + 3]), C.o4, L); shape(c, blob([hx + 5, hy - 6], [hx + 10, hy - 6], [hx + 10, hy + 2], [hx + 4, hy + 11]), C.o3, 0);
  [-1, 1].forEach((k) => { shape(c, oval(hx + k * 4.7, hy + 1, 3.5, 3.6), C.black, 0); shape(c, oval(hx + k * 4.7, hy + 1.500, 1.5, 1.5), C.f3, 0); });
  shape(c, poly([hx - 1.300, hy + 7], [hx, hy + 4], [hx + 1.300, hy + 7]), C.black, 0); [-3, 0, 3].forEach((k) => limb(c, [[hx + k, hy + 9.500], [hx + k, hy + 12]], 1, C.black, 0));
  shape(c, blob([hx - 14, hy - 5], [hx - 12, hy - 14], [hx, hy - 18], [hx + 12, hy - 14], [hx + 14, hy - 5]), C.gold, L); limb(c, [[hx - 15, hy - 4.500], [hx + 15, hy - 4.500]], 3, C.gold2, L);
  shape(c, oval(hx, hy - 9, 4.2, 4.2), C.s2, L); shape(c, oval(hx, hy - 9, 2.6, 2.6), C.f5, 0);
  c.restore();
}
