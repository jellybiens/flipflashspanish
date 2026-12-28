// The mine and who comes out of it: skeletons that once were miners, and their foreman.
import { C, blob, ease, limb, mix, oval, poly, shape } from './pix.js';

const rnd = (n) => { const s = Math.sin(n * 91.7) * 9871.13; return s - Math.floor(s); };
// drawn once: the rock face with the way in, the ground with the rails. top: where the way in begins; G: where the ground begins
export function mine(c, W, H, G) {
  const mouth = G - 92, x = W / 2;
  c.fillStyle = C.t3; c.fillRect(0, 0, W, G + 6);
  // slabs of rock, light on their upper left
  for (let i = 0; i < 150; i++) {
    const a = rnd(i) * W, b = rnd(i + 0.3) * (G + 6), r = 9 + rnd(i + 0.6) * 21, k = rnd(i + 0.8);
    shape(c, poly([a - r, b + r * 0.3], [a - r * 0.4, b - r * 0.7], [a + r * 0.6, b - r * 0.6], [a + r, b + r * 0.2], [a + r * 0.2, b + r * 0.7]), k < 0.4 ? C.t3 : k < 0.75 ? C.t4 : C.t2, 1.4);
    shape(c, poly([a - r * 0.7, b + r * 0.1], [a - r * 0.35, b - r * 0.5], [a + r * 0.4, b - r * 0.45], [a - r * 0.1, b - r * 0.1]), k < 0.75 ? C.t5 : C.t3, 0);
  }
  // the ground, wider the nearer it is
  const lie = c.createLinearGradient(0, G, 0, H); lie.addColorStop(0, C.d1); lie.addColorStop(0.5, C.d2); lie.addColorStop(1, C.d3);
  c.fillStyle = lie; c.fillRect(0, G, W, H - G);
  for (let i = 0; i < 90; i++) { const u = rnd(i + 0.1), y = G + 4 + u * (H - G), r = 1 + u * 5; shape(c, oval(rnd(i + 0.5) * W, y, r * 1.8, r * 0.7), rnd(i + 0.2) < 0.5 ? C.d1 : C.d4, 0); }
  // the hole
  shape(c, blob([x - 62, G + 5], [x - 64, mouth + 20], [x - 34, mouth - 8], [x + 34, mouth - 8], [x + 64, mouth + 20], [x + 62, G + 5]), C.black, 5);
  shape(c, blob([x - 46, G + 3], [x - 46, mouth + 26], [x - 22, mouth + 6], [x + 22, mouth + 6], [x + 46, mouth + 26], [x + 46, G + 3]), C.t1, 0);
  shape(c, blob([x - 26, G + 1], [x - 26, mouth + 44], [x - 12, mouth + 30], [x + 12, mouth + 30], [x + 26, mouth + 44], [x + 26, G + 1]), C.black, 0);
  // rails
  for (let i = 0; i < 13; i++) { const u = (i / 12) ** 1.9, y = mix(G - 2, H + 10, u), w = mix(10, 74, u); limb(c, [[x - w * 1.35, y], [x + w * 1.35, y]], 1.6 + 7 * u, C.n2, 1.6); }
  [-1, 1].forEach((s) => { shape(c, poly([x + s * 9, G - 3], [x + s * 11, G - 3], [x + s * 82, H + 10], [x + s * 72, H + 10]), C.s2, 1.6); shape(c, poly([x + s * 9.300, G - 3], [x + s * 10, G - 3], [x + s * 76, H + 10], [x + s * 73, H + 10]), C.s4, 0); });
  // timber round the hole
  const beam = (a, b, r) => { limb(c, [a, b], r, C.n3, 3); limb(c, [[a[0] - r * 0.22, a[1]], [b[0] - r * 0.22, b[1]]], r * 0.3, C.n4, 0); };
  beam([x - 58, G + 6], [x - 52, mouth - 2], 12); beam([x + 58, G + 6], [x + 52, mouth - 2], 12);
  limb(c, [[x - 72, mouth - 5], [x + 72, mouth - 5]], 15, C.n3, 3); limb(c, [[x - 72, mouth - 8], [x + 72, mouth - 8]], 4, C.n4, 0);
  limb(c, [[x - 50, mouth + 22], [x - 32, mouth + 4]], 7, C.n3); limb(c, [[x + 50, mouth + 22], [x + 32, mouth + 4]], 7, C.n3);
  [-58, 58].forEach((k) => { shape(c, oval(x + k, mouth - 5, 3, 3), C.s2); });
  // crystals and a cart at the side
  [[16, G + 6, 1], [W - 20, G + 2, 1.2], [W - 34, G + 9, 0.8]].forEach(([a, b, k]) => [[-6, -18], [0, -28], [7, -15]].forEach(([d, h]) => { shape(c, poly([a + d - 4 * k, b], [a + d * 1.4 - 2 * k, b + h * 0.7 * k], [a + d * 1.5, b + h * k], [a + d * 1.4 + 3 * k, b + h * 0.6 * k], [a + d + 4 * k, b]), C.p4); shape(c, poly([a + d - 2 * k, b], [a + d * 1.4 - 1 * k, b + h * 0.7 * k], [a + d * 1.5, b + h * k], [a + d, b]), '#f3e3bd', 0); }));
}
// what moves in front of the picture of the mine: lanterns
export function lamps(c, W, G, t) {
  [-1, 1].forEach((s) => {
    const x = W / 2 + s * 74, y = G - 74, a = Math.sin(t * 1.4 + s) * 0.14, X = x + Math.sin(a) * 18, Y = y + Math.cos(a) * 18, f = 1 + Math.sin(t * 13 + s * 3) * 0.12;
    limb(c, [[x, y - 14], [x, y], [X, Y]], 1.4, C.s2);
    shape(c, poly([X - 6, Y], [X + 6, Y], [X + 7, Y + 14], [X - 7, Y + 14]), C.f3); shape(c, oval(X, Y + 8, 3.4 * f, 4.6 * f), C.f5, 0); limb(c, [[X - 7, Y], [X + 7, Y]], 3, C.n2); limb(c, [[X - 7, Y + 15], [X + 7, Y + 15]], 3, C.n2);
  });
}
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
export const trollAt = (W, G, t) => { const x = W / 2, hy = G - 150 + Math.sin(t * 1.3) * 3; return { x, G, head: [x + Math.sin(t * 0.5) * 9, hy], chest: [x, G - 104], belly: [x, G - 58], hips: [[x - 58, G - 26], [x + 58, G - 26]], wings: [[x - 66, G - 168], [x + 66, G - 168]], sides: [[x - 78, G - 92], [x + 78, G - 92]] }; };
// the foreman. hit: his hammer comes down
export function troll(c, W, G, t, { hit = 0, hurt = 0, dead = 0 } = {}) {
  const P = trollAt(W, G, t), { x } = P, [hx, hy] = P.head, b = Math.sin(t * 1.3) * 2;
  c.save(); if (hurt) c.translate(Math.sin(hurt * 20) * 3, 0);
  [-1, 1].forEach((s) => { limb(c, [[x + s * 26, G - 44], [x + s * 34, G - 12]], 27, C.l2); shape(c, blob([x + s * 18, G + 2], [x + s * 20, G - 12], [x + s * 44, G - 13], [x + s * 56, G + 2]), C.l3); [30, 39, 48].forEach((k) => shape(c, oval(x + s * k, G + 1, 4, 3.4), C.horn, 1.4)); });
  shape(c, blob([x - 46, G - 136 + b], [x + 46, G - 136 + b], [x + 62, G - 86], [x + 50, G - 30], [x, G - 18], [x - 50, G - 30], [x - 62, G - 86]), C.l3);
  shape(c, blob([x - 38, G - 128 + b], [x - 4, G - 132 + b], [x - 14, G - 84], [x - 34, G - 40], [x - 54, G - 80]), C.l4, 0); shape(c, blob([x + 38, G - 126], [x + 56, G - 84], [x + 44, G - 34], [x + 26, G - 28], [x + 40, G - 80]), C.l2, 0);
  limb(c, [[x - 4, G - 100], [x - 24, G - 94]], 2, C.l2, 0); limb(c, [[x + 6, G - 100], [x + 26, G - 94]], 2, C.l2, 0); shape(c, oval(x, G - 52, 2.500, 2), C.l1, 0);
  // apron of leather, belt with a skull
  shape(c, blob([x - 44, G - 42], [x + 44, G - 42], [x + 34, G - 14], [x, G - 6], [x - 34, G - 14]), C.n3); shape(c, blob([x - 34, G - 38], [x - 4, G - 38], [x - 8, G - 14], [x - 28, G - 18]), C.n4, 0);
  limb(c, [[x - 50, G - 46], [x, G - 38], [x + 50, G - 46]], 7, C.n1); shape(c, oval(x, G - 38, 8, 8), C.o3); [-3, 3].forEach((k) => shape(c, oval(x + k, G - 39, 1.8, 2.2), C.black, 0));
  // a chain over the chest
  for (let i = 0; i < 11; i++) { const u = i / 10; shape(c, oval(mix(x - 42, x + 48, u), mix(G - 128, G - 60, u) + 8 * Math.sin(u * 3), 4.4, 3), C.s2, 1.6); }
  limb(c, [[x - 48, G - 120 + b], [x - 74, G - 84], [x - 64, G - 50 + b]], 21, C.l3); limb(c, [[x - 53, G - 122 + b], [x - 78, G - 88]], 6, C.l4, 0); shape(c, oval(x - 64, G - 46 + b, 13, 12), C.l3); [-7, 0, 7].forEach((k) => limb(c, [[x - 64 + k, G - 43 + b], [x - 64 + k, G - 37 + b]], 1.6, C.l1, 0));
  // head: small, on a thick neck
  shape(c, blob([hx - 21, hy - 14], [hx + 21, hy - 14], [hx + 25, hy + 12], [hx + 14, hy + 27], [hx - 14, hy + 27], [hx - 25, hy + 12]), C.l3); shape(c, blob([hx - 17, hy - 10], [hx + 2, hy - 12], [hx, hy + 2], [hx - 20, hy + 8]), C.l4, 0);
  [-1, 1].forEach((s) => { shape(c, poly([hx + s * 21, hy - 2], [hx + s * 41, hy - 12], [hx + s * 23, hy + 10]), C.l3); if (dead || t % 3.7 < 0.13) limb(c, [[hx + s * 5, hy + 2], [hx + s * 13, hy + 1]], 2.2, C.black, 0); else { shape(c, oval(hx + s * 9, hy + 1, 4.4, 3.6), C.eye, 1.6); shape(c, oval(hx + s * 8, hy + 1.500, 1.5, 1.8), C.black, 0); } limb(c, [[hx + s * 3, hy - 3], [hx + s * 16, hy - 8]], 4.4, C.l2, 1.4); });
  shape(c, blob([hx - 6, hy + 3], [hx + 6, hy + 3], [hx + 8, hy + 12], [hx - 8, hy + 12]), C.l4, 1.6);
  limb(c, [[hx - 13, hy + 18], [hx, hy + 16], [hx + 13, hy + 18]], 2.6, C.black, 0); [-1, 1].forEach((s) => shape(c, poly([hx + s * 7, hy + 19], [hx + s * 13, hy + 18], [hx + s * 12, hy + 5]), C.horn, 1.6));
  shape(c, blob([hx - 25, hy - 10], [hx - 21, hy - 27], [hx, hy - 34], [hx + 21, hy - 27], [hx + 25, hy - 10]), C.s2); shape(c, blob([hx - 18, hy - 14], [hx - 14, hy - 27], [hx - 3, hy - 30], [hx - 5, hy - 14]), C.s3, 0); limb(c, [[hx - 27, hy - 9], [hx + 27, hy - 9]], 4.4, C.s1); shape(c, oval(hx, hy - 19, 6.500, 6.500), C.gold); shape(c, oval(hx, hy - 19, 4, 4), C.f5, 0);
  // the arm with the hammer, in front of everything
  const up = hit < 0.4 ? ease(hit / 0.4) : 1, dn = hit > 0.4 ? ease((hit - 0.4) / 0.25) : 0, bk = hit > 0.75 ? ease((hit - 0.75) / 0.25) : 0;
  let h = [x + 70, G - 48 + b], a = 0.35; if (hit) { const A = [x + 84, G - 156], B = [x + 8, G + 20]; h = [mix(mix(mix(70 + x, A[0], up), B[0], dn), x + 70, bk), mix(mix(mix(G - 48, A[1], up), B[1], dn), G - 48 + b, bk)]; a = mix(mix(mix(0.35, 0.9, up), 3.0, dn), 0.35, bk); }
  limb(c, [[x + 48, G - 120 + b], [Math.max(x + 40, (x + 48 + h[0]) / 2 + 18), (G - 120 + h[1]) / 2], h], 21, C.l3);
  const q = (n, m) => [h[0] + Math.sin(a) * n + Math.cos(a) * m, h[1] - Math.cos(a) * n + Math.sin(a) * m];
  limb(c, [q(-14, 0), q(48, 0)], 6, C.n4); shape(c, poly(q(42, -20), q(66, -20), q(66, 20), q(42, 20)), C.s2); shape(c, poly(q(58, -19), q(65, -19), q(65, 19), q(58, 19)), C.s3, 0); [-14, 14].forEach((k) => shape(c, poly(q(42, k - 2.500), q(66, k - 2.500), q(66, k + 2.500), q(42, k + 2.500)), C.s1, 0));
  shape(c, oval(...h, 12, 11), C.l3);
  c.restore();
  return P;
}
