// The dragon, from the front. It looks at one all the time, and its head goes to and fro on its long neck.
import { C, blob, ease, limb, mix, oval, poly, shape } from './pix.js';

// where its parts are; the words float there. m: what it is doing, { head: [x, y], jaw, wing, claw: [side, how far], rear }
export function where(W, G, t, m = {}) {
  const x = W / 2, rear = m.rear || 0;
  const hx = x + Math.sin(t * 0.42) * 46 + Math.sin(t * 0.97) * 7, hy = G - 186 + Math.sin(t * 0.6) * 13 - rear * 16;
  return { x, G, head: m.to ? [mix(hx, m.to[0], m.near), mix(hy, m.to[1], m.near)] : [hx, hy], chest: [x, G - 112], belly: [x, G - 58], hips: [[x - 66, G - 40], [x + 66, G - 40]], wings: [[x - 82, G - 158], [x + 82, G - 158]], sides: [[x - 84, G - 100], [x + 84, G - 100]] };
}
export function dragon(c, W, G, t, m = {}) {
  const P = where(W, G, t, m), { x } = P, [hx, hy] = P.head, br = Math.sin(t * 1.7) * 1.6, flap = Math.sin(t * 1.1) * 5 + (m.wing || 0) * 16;
  // tail, round to the side
  const tail = Array.from({ length: 16 }, (_, i) => { const u = i / 15; return [x + 38 + 62 * Math.sin(u * 2.5), G - 12 - 26 * u + Math.sin(t * 1.3 + u * 4) * 4 * u, 13 * (1 - u) + 2]; });
  tail.forEach(([a, b, r]) => shape(c, oval(a, b, r + 1.1, r + 1.1), C.black, 0)); tail.forEach(([a, b, r]) => shape(c, oval(a, b, r, r), C.g2, 0)); tail.forEach(([a, b, r]) => shape(c, oval(a - r * 0.3, b - r * 0.35, r * 0.55, r * 0.5), C.g3, 0));
  const tip = tail[15]; shape(c, poly([tip[0] - 5, tip[1] + 3], [tip[0] - 9, tip[1] - 13], [tip[0] + 5, tip[1] - 8], [tip[0] + 4, tip[1] + 3]), C.b2);
  // wings: arm, fingers, and skin between them
  [-1, 1].forEach((s) => {
    const p = (a, b) => [x + s * a, G - b], sh = p(26, 132), el = p(58, 188 + flap * 0.6), tips = [p(86, 236 + flap), p(114, 205 + flap * 0.8), p(118, 150 + flap * 0.5), p(98, 108 + flap * 0.2)];
    shape(c, (k) => { k.moveTo(...sh); k.lineTo(...el); k.lineTo(...tips[0]); tips.forEach((q, i) => { if (!i) return; const a = tips[i - 1]; k.quadraticCurveTo(mix((a[0] + q[0]) / 2, el[0], 0.28), mix((a[1] + q[1]) / 2, el[1], 0.28), ...q); }); k.quadraticCurveTo(x + s * 62, G - 112, x + s * 34, G - 92); k.closePath(); }, C.w2);
    tips.slice(0, 3).forEach((q, i) => shape(c, poly(el, [mix(el[0], q[0], 0.9), mix(el[1], q[1], 0.9)], [mix(el[0], tips[i + 1][0], 0.62), mix(el[1], tips[i + 1][1], 0.62)]), i % 2 ? C.w2 : C.w3, 0));
    tips.slice(1).forEach((q) => limb(c, [el, q], 2.4, C.g3, 1.6));
    limb(c, [sh, el, tips[0]], 6, C.g3); limb(c, [[sh[0], sh[1] - 1.500], [el[0], el[1] - 1.500]], 2, C.g4, 0);
    shape(c, poly([el[0] - 3, el[1] - 2], [el[0] + s * 1, el[1] - 13], [el[0] + 4, el[1] - 2]), C.horn);
  });
  // hind legs with their claws
  [-1, 1].forEach((s) => {
    shape(c, blob([x + s * 30, G - 72], [x + s * 66, G - 66], [x + s * 72, G - 26], [x + s * 56, G - 6], [x + s * 32, G - 14]), C.g2);
    shape(c, blob([x + s * 40, G - 62], [x + s * 60, G - 58], [x + s * 63, G - 34], [x + s * 46, G - 28]), C.g3, 0);
    shape(c, oval(x + s * 58, G - 5, 21, 8.500), C.g3);
    [-13, 0, 13].forEach((k) => shape(c, poly([x + s * 58 + k - 4, G - 3], [x + s * 58 + k + 4, G - 3], [x + s * 58 + k, G + 8]), C.horn));
  });
  // body and the plates of the belly
  shape(c, blob([x - 30, G - 142 + br], [x + 30, G - 142 + br], [x + 52, G - 88], [x + 48, G - 20], [x + 16, G - 4], [x - 16, G - 4], [x - 48, G - 20], [x - 52, G - 88]), C.g3);
  shape(c, blob([x - 26, G - 136 + br], [x - 8, G - 138 + br], [x - 30, G - 70], [x - 36, G - 30], [x - 46, G - 52], [x - 46, G - 90]), C.g4, 0);
  shape(c, blob([x + 30, G - 130], [x + 47, G - 86], [x + 44, G - 26], [x + 30, G - 16], [x + 34, G - 70]), C.g2, 0);
  c.save(); c.beginPath(); blob([x - 17, G - 138 + br], [x + 17, G - 138 + br], [x + 30, G - 84], [x + 26, G - 18], [x, G - 5], [x - 26, G - 18], [x - 30, G - 84])(c); c.fillStyle = C.b2; c.fill(); c.clip();
  for (let i = 0; i < 9; i++) { const y = G - 132 + i * 15 + br * (1 - i / 9); shape(c, oval(x - 4, y - 5, 24, 5), C.b3, 0); limb(c, [[x - 34, y - 1], [x, y + 4], [x + 34, y - 1]], 2, C.b1, 0); }
  c.restore();
  // arms: one of them can come down on you
  [-1, 1].forEach((s) => {
    const mine = m.claw && m.claw[0] === s, u = mine ? m.claw[1] : 0, sh = [x + s * 40, G - 112], reach = u < 0.35 ? ease(u / 0.35) : 1, blow = u > 0.35 ? ease((u - 0.35) / 0.3) : 0, back = u > 0.72 ? ease((u - 0.72) / 0.28) : 0;
    let el = [x + s * 62, G - 84 + br], ha = [x + s * 50, G - 54 + br];
    if (mine) { const up = [x + s * 92, G - 150], hit = [x - s * 34, G + 52]; const go = [mix(mix(ha[0], up[0], reach), hit[0], blow), mix(mix(ha[1], up[1], reach), hit[1], blow)]; ha = [mix(go[0], ha[0], back), mix(go[1], ha[1], back)]; el = [mix((sh[0] + ha[0]) / 2 + s * 22, el[0], back), mix((sh[1] + ha[1]) / 2 - 6, el[1], back)]; }
    const big = 1 + 0.7 * blow * (1 - back);
    limb(c, [sh, el, ha], 13 * big, C.g3); limb(c, [[sh[0] - 2, sh[1] - 3], [el[0] - 2, el[1] - 3]], 4, C.g4, 0);
    shape(c, oval(...ha, 9 * big, 8 * big), C.g3);
    [-1, 0, 1].forEach((k) => shape(c, poly([ha[0] + (k * 6 - 3) * big, ha[1] + 4 * big], [ha[0] + (k * 6 + 3) * big, ha[1] + 4 * big], [ha[0] + (k * 7 - s * 2) * big, ha[1] + 17 * big]), C.horn));
  });
  // the neck, ring on ring, the head at its end
  const a = [x, G - 128 + br], b = [x - (hx - x) * 0.55, G - 168], n = 15, ring = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), v = 1 - u; return [v * v * a[0] + 2 * u * v * b[0] + u * u * hx, v * v * a[1] + 2 * u * v * b[1] + u * u * (hy + 4), 23 - 9 * u]; });
  ring.forEach(([p, q, r]) => shape(c, oval(p, q, r + 1.1, r + 1.1), C.black, 0));
  ring.forEach(([p, q, r]) => { shape(c, oval(p, q, r, r), C.g3, 0); shape(c, oval(p - r * 0.45, q - 1, r * 0.4, r * 0.7), C.g4, 0); });
  ring.forEach(([p, q, r], i) => { if (i < n - 2) { shape(c, oval(p, q + 1, r * 0.58, r * 0.5), i % 2 ? C.b2 : C.b3, 0); } });
  head(c, hx, hy, t, m);
  return P;
}
function head(c, x, y, t, { jaw = 0, glow = 0, hit = 0, dead = 0 }) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 0.42) * 0.09 + hit * 0.16);
  const blink = dead || hit > 0.3 || t % 4.3 < 0.13, open = jaw * 17;
  // horns and the frill
  [-1, 1].forEach((s) => {
    shape(c, blob([s * 12, -13], [s * 26, -22], [s * 33, -42], [s * 25, -52], [s * 27, -36], [s * 18, -26], [s * 8, -17]), C.horn); limb(c, [[s * 20, -21], [s * 27, -34]], 2, C.horn2, 0);
    [[18, -4, 38, -13], [20, 3, 39, 3], [18, 9, 33, 17]].forEach(([p, q, e, f]) => shape(c, poly([s * p, q - 5], [s * e, f], [s * p, q + 5]), C.w3));
  });
  // lower jaw with the fire behind the teeth
  if (open > 1) {
    shape(c, blob([-15, 10], [15, 10], [13, 20 + open], [0, 25 + open], [-13, 20 + open]), C.g2);
    shape(c, blob([-11, 9], [11, 9], [9, 16 + open], [0, 20 + open], [-9, 16 + open]), glow ? C.f3 : C.mouth, 0);
    if (glow) shape(c, oval(0, 13 + open * 0.5, 7 * glow, (4 + open * 0.4) * glow), C.f5, 0);
    else shape(c, blob([-4, 14], [4, 14], [3, 15 + open], [-3, 15 + open]), C.tongue, 0);
    [-9, -4, 4, 9].forEach((k) => shape(c, poly([k - 2, 17 + open], [k + 2, 17 + open], [k, 10 + open]), C.white, 1));
  }
  shape(c, blob([-16, -18], [16, -18], [24, -5], [19, 7], [15, 19], [0, 23], [-15, 19], [-19, 7], [-24, -5]), C.g3);
  shape(c, blob([-14, -16], [4, -17], [4, -4], [-8, 2], [-20, -3]), C.g4, 0);
  // brow, snout, nose
  shape(c, blob([-9, -2], [9, -2], [14, 12], [10, 20], [-10, 20], [-14, 12]), C.g4, 0); shape(c, blob([-7, -1], [3, -1], [2, 12], [-9, 12]), C.g5, 0);
  [-1, 1].forEach((s) => {
    shape(c, oval(s * 6, 13, 2.500, 3), C.g1, 0);
    if (glow) shape(c, oval(s * 6, 13, 1.500, 2), C.f3, 0);
    if (blink) limb(c, [[s * 8, -4], [s * 17, -7]], 2.4, C.black, 0);
    else { shape(c, poly([s * 7, -3], [s * 18, -10], [s * 18, -4], [s * 11, 0]), C.eye, 1.6); limb(c, [[s * 13, -7], [s * 13, -2]], 2, C.black, 0); }
    limb(c, [[s * 5, -6], [s * 20, -14]], 4, C.g2, 1.4);
    [6, 11].forEach((k) => shape(c, poly([s * k - 2, 19], [s * k + 2, 19], [s * k, 25]), C.white, 1));
  });
  [-1, 0, 1].forEach((k) => shape(c, poly([k * 7 - 3, -17], [k * 7 + 3, -17], [k * 8, -25 + Math.abs(k) * 3]), C.b2));
  c.restore();
}
