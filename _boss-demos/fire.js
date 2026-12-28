// The dragon's breath. fire: { from, to: [x, y], reach: how far it has come (0 to 1), force: 1 full, 0 out, shield: whether it breaks on one }.
import { C, mix, poly, shape } from './pix.js';

const COATS = [[1, C.f1], [0.8, C.f2], [0.6, C.f3], [0.4, C.f4], [0.2, C.f5]]; // from the outside in
// a jet along a line, thin at the mouth and wide at the end, with a restless edge
function jet(c, [ax, ay], [bx, by], wide, t, size) {
  const n = 9, far = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / far, ny = (bx - ax) / far;
  const edge = (s) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, w = mix(5, wide, u ** 0.8) * size + Math.sin(u * 17 - t * 34 + s * 1.3) * 2.6 * u, sway = Math.sin(u * 6 - t * 15) * 3 * u; return [mix(ax, bx, u) + nx * (s * w + sway), mix(ay, by, u) + ny * (s * w + sway)]; });
  return (col) => shape(c, poly(...edge(1), ...edge(-1).reverse()), col, 0);
}
// a tongue: starts broad, bends, and ends in a point
function tongue([x, y], way, long, wide, bend) {
  const p = (u) => { const a = way + bend * u; return [x + Math.cos(a) * long * u, y + Math.sin(a) * long * u]; }, w = (u) => wide * (1 - u) ** 0.7, side = (s) => [0, 0.25, 0.5, 0.75].map((u) => { const [q, r] = p(u), a = way + bend * u * 2; return [q - Math.sin(a) * w(u) * s, r + Math.cos(a) * w(u) * s]; });
  return poly(...side(1), p(1), ...side(-1).reverse());
}
export function breath(c, { from, to, reach, force, shield }, t) {
  if (force <= 0) return;
  const end = [mix(from[0], to[0], reach), mix(from[1], to[1], reach)], lick = (i, fast = 19) => 0.82 + 0.18 * Math.sin(t * fast + i * 2.3);
  const there = reach >= 1, all = [];
  if (there && shield) {
    // round the rim of the shield and away, to both sides: up, level, and down past the knight
    [-0.95, -0.5, -0.08, 0.36, 0.8].forEach((way, i) => [-1, 1].forEach((s) => {
      const long = [44, 66, 82, 74, 58][i] * force * lick(i + s), a = s > 0 ? way : Math.PI - way;
      all.push((k) => tongue([to[0] + s * 14, to[1] + way * 20], a, long * (0.45 + 0.55 * k), 12 * k * Math.sqrt(force), -s * (0.22 + 0.1 * Math.sin(t * 11 + i))));
    }));
  } else if (there) {
    // nothing in between: it closes over him from the feet up
    [-26, 26, -15, 15, -5, 6].forEach((x, i) => all.push((k) => tongue([to[0] + x, to[1] + 52 - (i % 2) * 4], -Math.PI / 2 + x * 0.007, [88, 92, 122, 116, 142, 134][i] * force * lick(i) * (0.4 + 0.6 * k), 17 * k * Math.sqrt(force), 0.16 * Math.sin(t * 13 + i))));
  }
  const stream = ([k, col]) => jet(c, from, end, shield ? 19 : 17, t, k * (0.35 + 0.65 * force))(col), flames = ([k, col]) => all.forEach((f) => shape(c, f(k), col, 0));
  if (shield) COATS.forEach((q) => { stream(q); flames(q); });
  else { COATS.forEach(stream); COATS.forEach(flames); } // over the end of the stream
}
