// The knight, seen from behind. x, y: between the feet. do: what they are at, and how far (0 to 1).
import { C, blob, ease, limb, mix, oval, poly, shape } from './pix.js';

const SWING = [[0, 1.0], [0.22, 2.25], [0.5, -1.35], [0.75, -1.2], [1, 1.0]]; // where the sword points while it cuts
const at = (list, u) => { let i = 0; while (i < list.length - 2 && u > list[i + 1][0]) i++; const [a, b] = [list[i], list[i + 1]]; return mix(a[1], b[1], ease((u - a[0]) / (b[0] - a[0]))); };

export function knight(c, { x, y, t, who = 'man', pose = 'idle', u = 0, side = 1, s: size = 1 }) {
  const cut = pose === 'cut', hurt = pose === 'hurt', guard = pose === 'guard', down = pose === 'down', win = pose === 'win';
  const breath = Math.sin(t * 2.4) * 0.8, lean = cut ? Math.sin(Math.min(1, u * 1.6) * Math.PI) * 5 * side : hurt ? Math.sin(u * Math.PI) * -9 * side : 0;
  const low = down ? 26 * ease(u) : guard ? 7 * u : cut ? Math.sin(u * Math.PI) * 3 : hurt ? Math.sin(u * Math.PI) * 9 : 0;
  c.save();
  c.translate(x + lean * size, y);
  c.scale(size, size);
  const wind = Math.sin(t * 3.1) * 2 + (cut ? -6 * side * Math.sin(u * Math.PI) : 0), top = -78 + low + breath;
  // legs
  [[-1, C.n2, C.n3], [1, C.n2, C.n3]].forEach(([s, a, b]) => {
    limb(c, [[s * 7, -36 + low], [s * (10 + low * 0.2), -18 + low * 0.5], [s * 11, -5]], 10, a);
    shape(c, poly([s * 11 - 7, -14], [s * 11 + 7, -14], [s * 11 + 8, 0], [s * 11 - 8, 0]), b);
    shape(c, poly([s * 11 - 8, -17], [s * 11 + 8, -17], [s * 11 + 8, -12], [s * 11 - 8, -12]), C.n4);
  });
  const arm = (s, hand, thick = 9) => {
    const sh = [s * 19, top + 14], el = [(sh[0] + hand[0]) / 2 + s * 7, (sh[1] + hand[1]) / 2 + 3];
    limb(c, [sh, el], thick, C.pale);
    limb(c, [[sh[0] + s, sh[1] + 5], [mix(sh[0], el[0], 0.7), mix(sh[1], el[1], 0.7)]], 3, C.p3, 0);
    limb(c, [el, hand], thick - 1.5, C.s3);
    shape(c, oval(...hand, 4.6, 4.6), who === 'woman' ? C.skin : C.skin);
    shape(c, oval(sh[0], sh[1] - 2, 9, 8), C.s2);
    shape(c, oval(sh[0] - 1.5, sh[1] - 4, 5.5, 4.5), C.s3, 0);
    shape(c, oval(sh[0] - 2, sh[1] - 5.5, 2, 1.6), C.s4, 0);
  };
  // the sword in the right hand; it is before the arm when it cuts
  const a = cut ? at(SWING, u) * side : win ? -0.1 + Math.sin(t * 5) * 0.08 : down ? 2.2 : 1.0 + breath * 0.02;
  const reach = cut ? 26 : 0, hr = cut ? [Math.sin(a) * reach + 10, top + 14 - Math.cos(a) * reach] : win ? [24, top - 20] : hurt ? [32, top + 22] : [29, top + 38 + low * 0.3];
  const sword = () => {
    const dx = Math.sin(a), dy = -Math.cos(a), p = (l, w) => [hr[0] + dx * l - dy * w, hr[1] + dy * l + dx * w];
    shape(c, poly(p(5, -3.4), p(44, -3), p(52, 0), p(44, 3), p(5, 3.4)), C.s3);
    shape(c, poly(p(5, -3), p(44, -2.6), p(51, 0), p(5, -0.2)), C.s4, 0);
    limb(c, [p(4, -8), p(4, 8)], 3.4, C.gold);
    limb(c, [p(-6, 0), p(2, 0)], 3.4, C.n3);
  };
  // the shield on the left arm, from its back; up when it guards
  const hl = hurt ? [-34, top + 30] : [-29, top + 36 + low * 0.3];
  const shield = () => { shape(c, blob([hl[0] - 15, hl[1] - 17], [hl[0] + 9, hl[1] - 20], [hl[0] + 13, hl[1] + 4], [hl[0] - 1, hl[1] + 25], [hl[0] - 15, hl[1] + 6]), C.gold); shape(c, blob([hl[0] - 12, hl[1] - 13], [hl[0] + 7, hl[1] - 16], [hl[0] + 9, hl[1] + 3], [hl[0] - 1, hl[1] + 19], [hl[0] - 12, hl[1] + 5]), C.n2, 0); limb(c, [[hl[0] - 9, hl[1] + 2], [hl[0] + 7, hl[1] - 3]], 3, C.n4, 0); };
  // against fire: held up before him on the left arm, the sword stays in the right hand; big enough to be behind
  if (guard) {
    const q = 0.6 + 0.4 * u, m = [mix(-26, -4, u), mix(top + 30, top - 27, u)], leaf = (w, h) => blob([m[0] - w, m[1] - h * 0.8], [m[0], m[1] - h], [m[0] + w, m[1] - h * 0.8], [m[0] + w * 0.92, m[1] + h * 0.2], [m[0], m[1] + h], [m[0] - w * 0.92, m[1] + h * 0.2]);
    shape(c, leaf(33 * q, 34 * q), C.gold); shape(c, leaf(28 * q, 29 * q), C.n2, 0); shape(c, leaf(20 * q, 24 * q), C.n3, 0);
    limb(c, [[m[0] - 20 * q, m[1] - 4], [m[0] + 20 * q, m[1] - 4]], 4, C.n4, 1.4);
    arm(-1, [m[0] - 15 * q, m[1] - 1]);
  }
  if (win || (cut && Math.cos(a) > 0)) sword();
  arm(1, hr);
  if (!guard) { shield(); arm(-1, hl); }
  if (!win && !(cut && Math.cos(a) > 0)) { sword(); shape(c, oval(...hr, 4.2, 4.2), C.skin); }
  // the cape over all of the back
  shape(c, blob([-15, top + 8], [15, top + 8], [22, top + 34], [26 + wind, -20 + low * 0.7], [14 + wind * 1.4, -9 + low * 0.6], [2 + wind, -14 + low * 0.6], [-12 + wind * 1.3, -8 + low * 0.6], [-25 + wind, -20 + low * 0.7], [-22, top + 34]), C.p2);
  shape(c, blob([-9, top + 14], [4, top + 14], [6, top + 40], [5 + wind, -20 + low * 0.7], [-9 + wind, -17 + low * 0.7], [-13, top + 40]), C.p3, 0);
  limb(c, [[12, top + 30], [16 + wind, -22 + low * 0.7]], 2.6, C.p1, 0);
  limb(c, [[-19 + wind * 0.6, -26 + low * 0.7], [-17 + wind, -15 + low * 0.6]], 2.6, C.p1, 0);
  c.beginPath(); c.moveTo(-23 + wind, -16 + low * 0.7); c.quadraticCurveTo(-12 + wind * 1.3, -8 + low * 0.6, 2 + wind, -13.500 + low * 0.6); c.quadraticCurveTo(14 + wind * 1.4, -8 + low * 0.6, 24 + wind, -16 + low * 0.7); c.lineWidth = 2.4; c.strokeStyle = C.gold; c.stroke();
  // pack and bedroll
  shape(c, blob([-12, top + 16], [12, top + 16], [14, top + 38], [-14, top + 38]), C.n3);
  shape(c, blob([-9, top + 24], [9, top + 24], [10, top + 36], [-10, top + 36]), C.n2, 1.4);
  shape(c, oval(0, top + 29, 1.6, 1.8), C.gold, 0);
  shape(c, blob([-19, top + 7], [19, top + 7], [20, top + 18], [-20, top + 18]), C.n4);
  limb(c, [[-9, top + 8], [-9, top + 17]], 2.4, C.n1, 0); limb(c, [[9, top + 8], [9, top + 17]], 2.4, C.n1, 0);
  // scarf, hair, hat
  shape(c, oval(0, top + 4, 11, 5), C.red); shape(c, oval(0, top + 6, 8, 2), C.red2, 0);
  const nod = down ? 5 * ease(u) : hurt ? 3 * Math.sin(u * Math.PI) : breath * 0.4, [d1, d2] = who === 'woman' ? [C.y1, C.y2] : [C.h1, C.h2];
  shape(c, oval(0, top - 7 + nod, 11.5, 11), d1); shape(c, oval(-2, top - 8 + nod, 8, 8), d2, 0);
  if (who === 'woman') { shape(c, blob([-4, top - 4 + nod], [5, top - 4 + nod], [7 + wind * 0.6, top + 12], [1 + wind, top + 22], [-4 + wind * 0.4, top + 10]), C.y2); limb(c, [[3, top + 1 + nod], [3 + wind * 0.6, top + 13]], 2, C.y1, 0); limb(c, [[-4, top - 2 + nod], [4, top - 2 + nod]], 2.6, C.p3, 0); }
  const hy = top - 13 + nod, plume = (px, py, bx, by, col, col2) => { shape(c, blob([-2, hy - 7], [bx * 0.4, by - 7], [px, py - 5], [px - 5 + wind * 0.6, py + 7], [px + 3, py + 2], [bx * 0.6, by + 1]), col); limb(c, [[-3, hy - 7], [bx * 0.6, by - 3], [px + 1, py - 1]], 1.8, col2, 0); };
  plume(-24 - wind * 0.5, hy - 20 + breath, -14, hy - 22, C.p4, C.pale);
  plume(-27 - wind * 0.7, hy - 5 + breath, -16, hy - 12, C.pale, C.gold2);
  shape(c, oval(0, hy, 24, 6.4), C.p2); shape(c, oval(0, hy - 1.6, 21, 4.2), C.p3, 0);
  shape(c, blob([-12, hy - 2], [-10, hy - 15], [0, hy - 18], [10, hy - 15], [12, hy - 2]), C.p3);
  shape(c, blob([-9, hy - 6], [-7, hy - 14], [-1, hy - 16], [-1, hy - 6]), C.p4, 0);
  shape(c, poly([-11.5, hy - 5.500], [11.5, hy - 5.500], [12, hy - 1.500], [-12, hy - 1.500]), C.gold, 0);
  c.restore();
}
