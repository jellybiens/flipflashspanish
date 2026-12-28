// The mine and who comes out of it: small trolls with picks, and the big one, their foreman.
import { C, blob, ease, limb, mix, oval, poly, shape, wounds } from './pix.js';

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
// one of the crew, a small troll. s: how big (1 is close by); run: how fast it runs on the spot; hit: 0 to 1, the pick comes down
// fear: it has thrown the pick away and runs with its arms in the air
export function miner(c, { x, y, s, t, run = 0, hit = 0, no = 0, fear = 0 }) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const L = 2 / Math.max(0.5, s), w = t * 9 + no * 1.7, st = run ? 1 : 0.16, bob = Math.abs(Math.sin(w)) * 4 * st, sway = Math.sin(w) * 2.5 * st, top = -70 - bob + ease(hit) * 5, far = s < 0.5, X = sway;
  // short legs, flat feet
  [-1, 1].forEach((k) => { const up = Math.max(0, Math.sin(w + (k > 0 ? 0 : Math.PI))) * st; limb(c, [[k * 8 + sway * 0.4, -20 - bob], [k * (9 + up * 2), -5 - up * 9]], 10, C.l2, L); shape(c, blob([k * 2, 1 - up * 9], [k * 4, -7 - up * 9], [k * 14, -7 - up * 9], [k * 20, 1 - up * 9]), C.l3, L); });
  // round body, leather apron
  shape(c, blob([-15 + X, top + 29], [15 + X, top + 29], [21 + X * 0.5, -26 - bob], [13, -10 - bob], [-13, -10 - bob], [-21 + X * 0.5, -26 - bob]), C.l3, L);
  if (!far) shape(c, blob([-13 + X, top + 31], [-3 + X, top + 31], [-8, -24 - bob], [-17, -24 - bob]), C.l4, 0);
  shape(c, blob([-13, -26 - bob], [13, -26 - bob], [13, -9 - bob], [0, -5 - bob], [-13, -9 - bob]), C.n3, L); limb(c, [[-17, -27 - bob], [17, -27 - bob]], 4, C.n1, 0); shape(c, oval(0, -27 - bob, 3, 3), C.gold, 0);
  if (fear) [-1, 1].forEach((k) => { const v = Math.sin(t * 22 + no + k) * 5; limb(c, [[k * 16 + X, top + 32], [k * 27, top + 18], [k * 24 + v, top - 4]], 8.5, C.l3, L); shape(c, oval(k * 24 + v, top - 6, 5, 5), C.l4, L); });
  else {
  // the left arm swings, the right one has the pick
  const l = Math.sin(w) * 6 * st; limb(c, [[-16 + X, top + 34], [-24, top + 43 + l * 0.4], [-22, top + 51 + l]], 8.5, C.l3, L);
  const a = hit ? mix(-0.5, 2.1, ease(hit * 1.5)) : 0.25 + Math.sin(w) * 0.12, h = hit ? [17 + Math.sin(a) * 14, top + 28 - Math.cos(a) * 17] : [24, top + 44 - l * 0.4];
  limb(c, [[16 + X, top + 34], [(16 + h[0]) / 2 + 7, (top + 34 + h[1]) / 2 + 3], h], 8.5, C.l3, L);
  const p = (n, m) => [h[0] + Math.sin(a) * n + Math.cos(a) * m, h[1] - Math.cos(a) * n + Math.sin(a) * m];
  limb(c, [p(-14, 0), p(24, 0)], 3.6, C.n4, L); shape(c, blob(p(22, -16), p(28, -8), p(29, 0), p(28, 8), p(22, 16), p(24, 0)), C.s2, L); limb(c, [p(25, -9), p(27, 0)], 1.8, C.s4, 0); shape(c, oval(...h, 5, 5), C.l4, L);
  }
  // a head as wide as he is: long ears, a fat nose, two tusks
  const hx = X * 1.3, hy = top + 15;
  [-1, 1].forEach((k) => { shape(c, poly([hx + k * 13, hy - 4], [hx + k * 31, hy - 9 + Math.sin(w * 0.5) * 1.5], [hx + k * 15, hy + 8]), C.l3, L); if (!far) shape(c, poly([hx + k * 16, hy - 1], [hx + k * 26, hy - 6], [hx + k * 16, hy + 4]), C.l2, 0); });
  shape(c, blob([hx - 15, hy - 11], [hx + 15, hy - 11], [hx + 19, hy + 6], [hx + 11, hy + 17], [hx - 11, hy + 17], [hx - 19, hy + 6]), C.l3, L); shape(c, blob([hx - 13, hy - 8], [hx, hy - 9], [hx - 2, hy + 4], [hx - 15, hy + 6]), C.l4, 0);
  if (fear) [-1, 1].forEach((k) => { shape(c, oval(hx + k * 7, hy - 1, 5.4, 6), C.white, L * 0.7); shape(c, oval(hx + k * 7, hy - 1, 1.4, 1.6), C.black, 0); });
  else [-1, 1].forEach((k) => { shape(c, oval(hx + k * 7, hy + 0.500, 3.800, 3.300), C.eye, L * 0.7); shape(c, oval(hx + k * 6.300, hy + 1, 1.500, 1.800), C.black, 0); limb(c, [[hx + k * 2.500, hy - 2.500], [hx + k * 11.500, hy - 5.500]], 2.800, C.l1, 0); });
  shape(c, oval(hx, hy + 6, 5, 3.800), C.l4, L * 0.7);
  if (fear) shape(c, oval(hx, hy + 12.5, 6.5, 4.5), C.black, 0);
  else limb(c, [[hx - 9, hy + 11.500], [hx + 9, hy + 11.500]], 2, C.black, 0);
  [-1, 1].forEach((k) => shape(c, poly([hx + k * 4.500, hy + 12], [hx + k * 8.500, hy + 12], [hx + k * 7.500, hy + 4.500]), C.horn, L * 0.6));
  shape(c, blob([hx - 18, hy - 7], [hx - 15, hy - 18], [hx, hy - 23], [hx + 15, hy - 18], [hx + 18, hy - 7]), C.gold, L); limb(c, [[hx - 18, hy - 7], [hx + 18, hy - 7]], 3, C.gold2, L);
  shape(c, oval(hx, hy - 13, 4.600, 4.600), C.s2, L); shape(c, oval(hx, hy - 13, 3, 3), C.f5, 0);
  c.restore();
}
// S: how big he is, seen from the ground up. TALL: with the word over his helmet
export const TALL = 214;
const headAt = (t, { kick = [0, 0] } = {}) => [Math.sin(t * 0.5) * 9 + kick[0], -150 + Math.sin(t * 1.3) * 3 + kick[1]];
export function trollAt(W, G, t, m, S = 1) {
  const x = W / 2, at = (a, b) => [x + a * S, G + b * S], [hx, hy] = headAt(t, m);
  return { x, G, S, at, local: [hx, hy], big: 1, head: at(hx, hy), words: [[-50, -122], [50, -122], [-50, -77], [50, -77], [0, -32], [-50, -32], [50, -32]].map(([dx, y]) => [at(0, y)[0] + dx, at(0, y)[1]]) };
}
const BELLY = blob([-46, -136], [46, -136], [62, -86], [50, -30], [0, -18], [-50, -30], [-62, -86]), FACE = blob([-21, -14], [21, -14], [25, 12], [14, 27], [-14, 27], [-25, 12]);
export const trollFlesh = { head: [0, 4, 15, 14], body: [0, -84, 40, 42] };
// the foreman. hit: his hammer comes down
export function troll(c, W, G0, t, { hit = 0, hurt = 0, dead = 0, kick = [0, 0], worn = 0, wounds: cuts } = {}, S = 1) {
  const x = 0, G = 0, [hx, hy] = headAt(t, { kick }), scar = [C.l1, C.black, C.l4, C.black], b = Math.sin(t * 1.3) * 2;
  c.save(); c.translate(W / 2 + kick[0] * 0.5 + (hurt ? Math.sin(hurt * 20) * 4 : 0), G0 + kick[1] * 0.2); c.scale(S, S);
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
  c.save(); c.beginPath(); BELLY(c); c.clip(); wounds(c, cuts, 'body', scar, t); c.restore();
  // head: small, on a thick neck
  shape(c, blob([hx - 21, hy - 14], [hx + 21, hy - 14], [hx + 25, hy + 12], [hx + 14, hy + 27], [hx - 14, hy + 27], [hx - 25, hy + 12]), C.l3); shape(c, blob([hx - 17, hy - 10], [hx + 2, hy - 12], [hx, hy + 2], [hx - 20, hy + 8]), C.l4, 0);
  [-1, 1].forEach((s) => { shape(c, poly([hx + s * 21, hy - 2], [hx + s * 41, hy - 12], [hx + s * 23, hy + 10]), C.l3); if (dead || t % 3.7 < 0.13) limb(c, [[hx + s * 5, hy + 2], [hx + s * 13, hy + 1]], 2.2, C.black, 0); else { shape(c, oval(hx + s * 9, hy + 1, 4.4, 3.6), C.eye, 1.6); shape(c, oval(hx + s * 8, hy + 1.500, 1.5, 1.8), C.black, 0); } limb(c, [[hx + s * 3, hy - 3], [hx + s * 16, hy - 8]], 4.4, C.l2, 1.4); });
  shape(c, blob([hx - 6, hy + 3], [hx + 6, hy + 3], [hx + 8, hy + 12], [hx - 8, hy + 12]), C.l4, 1.6);
  limb(c, [[hx - 13, hy + 18], [hx, hy + 16], [hx + 13, hy + 18]], 2.6, C.black, 0); [-1, 1].forEach((s) => shape(c, poly([hx + s * 7, hy + 19], [hx + s * 13, hy + 18], [hx + s * 12, hy + (worn > 0.6 && s > 0 ? 14 : 5)]), C.horn, 1.6)); // a tusk is broken off in the end
  shape(c, blob([hx - 25, hy - 10], [hx - 21, hy - 27], [hx, hy - 34], [hx + 21, hy - 27], [hx + 25, hy - 10]), C.s2); shape(c, blob([hx - 18, hy - 14], [hx - 14, hy - 27], [hx - 3, hy - 30], [hx - 5, hy - 14]), C.s3, 0); limb(c, [[hx - 27, hy - 9], [hx + 27, hy - 9]], 4.4, C.s1); shape(c, oval(hx, hy - 19, 6.500, 6.500), C.gold); shape(c, oval(hx, hy - 19, 4, 4), worn > 0.6 ? C.s1 : C.f5, 0);
  if (worn > 0.3) { limb(c, [[hx + 20, hy - 26], [hx + 13, hy - 20], [hx + 17, hy - 15], [hx + 10, hy - 10]], 2.4, C.black, 0); shape(c, oval(hx + 19, hy - 21, 4, 3), C.s1, 0); } // its helmet cracks, and its lamp goes out
  c.save(); c.translate(hx, hy); c.beginPath(); FACE(c); c.clip(); wounds(c, cuts, 'head', scar, t); c.restore();
  // the arm with the hammer, in front of everything
  const up = hit < 0.4 ? ease(hit / 0.4) : 1, dn = hit > 0.4 ? ease((hit - 0.4) / 0.25) : 0, bk = hit > 0.75 ? ease((hit - 0.75) / 0.25) : 0;
  let h = [x + 70, G - 48 + b], a = 0.35; if (hit) { const A = [x + 84, G - 156], B = [x + 8, G + 20]; h = [mix(mix(mix(70 + x, A[0], up), B[0], dn), x + 70, bk), mix(mix(mix(G - 48, A[1], up), B[1], dn), G - 48 + b, bk)]; a = mix(mix(mix(0.35, 0.9, up), 3.0, dn), 0.35, bk); }
  limb(c, [[x + 48, G - 120 + b], [Math.max(x + 40, (x + 48 + h[0]) / 2 + 18), (G - 120 + h[1]) / 2], h], 21, C.l3);
  const q = (n, m) => [h[0] + Math.sin(a) * n + Math.cos(a) * m, h[1] - Math.cos(a) * n + Math.sin(a) * m];
  limb(c, [q(-14, 0), q(48, 0)], 6, C.n4); shape(c, poly(q(42, -20), q(66, -20), q(66, 20), q(42, 20)), C.s2); shape(c, poly(q(58, -19), q(65, -19), q(65, 19), q(58, 19)), C.s3, 0); [-14, 14].forEach((k) => shape(c, poly(q(42, k - 2.500), q(66, k - 2.500), q(66, k + 2.500), q(42, k + 2.500)), C.s1, 0));
  shape(c, oval(...h, 12, 11), C.l3);
  c.restore();
}
