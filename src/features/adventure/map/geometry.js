// Curves, coasts and other shapes.

import { chRnd } from '../../../core/random.js';

// A tree, a rock, a house: a symbol, where it stands, and the box it stays inside.
export const chProp = ({ sym, x, y, k, flip }) => ({ sym, m: [flip ? -k : k, 0, 0, k, Math.round(x), Math.round(y)], x0: x - 185 * k, x1: x + 185 * k, y0: y - 290 * k, y1: y + 50 * k });
// Smooth curve through points, as one piece per step so each piece can show its own state.
export function chCurve(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    out.push([p1, { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }, { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }, p2]);
  }
  return out;
}
export const chN = (n) => n.toFixed(1);
// A stretch: a start, and three points for each piece of the curve.
export const chSeg = (p) => {
  let d = `M${chN(p[0].x)} ${chN(p[0].y)}`;
  for (let i = 1; i < p.length; i += 3) d += `C${chN(p[i].x)} ${chN(p[i].y)} ${chN(p[i + 1].x)} ${chN(p[i + 1].y)} ${chN(p[i + 2].x)} ${chN(p[i + 2].y)}`;
  return d;
};
export const chAt = (p, at) => {
  const n = (p.length - 1) / 3, i = Math.min(n - 1, Math.floor(at * n)), t = at * n - i, u = 1 - t, [a, b, c, d] = p.slice(i * 3, i * 3 + 4);
  const f = (k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
  return { x: f('x'), y: f('y') };
};
// A soft, irregular patch of ground.
export function chBlob(cx, cy, r, seed, ry) {
  const n = 14, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 0.82 + 0.36 * chRnd(seed, i);
    pts.push({ x: cx + Math.cos(a) * r * w, y: cy + Math.sin(a) * (ry || r) * w });
  }
  const loop = [pts[n - 1], ...pts, pts[0], pts[1]];
  return chCurve(loop).slice(1, n + 1).map((s, i) => (i ? chSeg(s).replace(/^M[^C]*/, '') : chSeg(s))).join('') + 'Z';
}
// ---- Shapes of the land ----
// x, n, x, n ... from a plan, as points of the map
export const chPts = (R, list) => Array.from({ length: list.length / 2 }, (_, i) => ({ x: R.cx + list[i * 2], y: R.org - list[i * 2 + 1] }));
// The same line, but a little uneven, the way a shore or a stream is.
export function chWander(pts, amp, seed, closed) {
  const all = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : pts;
  const segs = closed ? chCurve(all).slice(1, pts.length + 1) : chCurve(all), out = [];
  segs.forEach((s, i) => {
    const n = Math.max(1, Math.round(Math.hypot(s[3].x - s[0].x, s[3].y - s[0].y) / 80));
    for (let k = 0; k < n; k++) {
      const p = k ? chAt(s, k / n) : s[0], a = k ? amp : amp * 0.4;
      out.push({ x: p.x + (chRnd(seed + 'x', i * 20 + k) - 0.5) * 2 * a, y: p.y + (chRnd(seed + 'y', i * 20 + k) - 0.5) * 2 * a });
    }
  });
  return closed ? out : out.concat(pts[pts.length - 1]);
}
const chLoop = (pts) => chCurve([pts[pts.length - 1], ...pts, pts[0], pts[1]]).slice(1, pts.length + 1);
export const chBoxOf = (pts, m) => ({ x0: Math.min(...pts.map((p) => p.x)) - m, x1: Math.max(...pts.map((p) => p.x)) + m, y0: Math.min(...pts.map((p) => p.y)) - m, y1: Math.max(...pts.map((p) => p.y)) + m });
export const chRoad = (segs) => segs.map((s, i) => (i ? chSeg(s).replace(/^M[^C]*/, '') : chSeg(s))).join('');
// The whole picture, back to front: the sea, the shapes of the land with their coasts, the regions from the top
// of the map down, the clouds at the sides.
export const chOp = (d, o) => Object.assign({ d, m: null, fill: '', stroke: '', w: 1, cap: 'round', join: 'round', dash: [], a: 1, line: 1 }, o);
export const chDown = (dy, dx = 0) => [1, 0, 0, 1, dx, dy];
const chPen = document.createElement('canvas').getContext('2d');
// Points on a grid, to ask quickly whether one is near.
export function chNearby() {
  const cells = new Map(), C = 90;
  let far = 0;
  return {
    add(x, y, r) {
      const k = Math.floor(x / C) * 4096 + Math.floor(y / C), list = cells.get(k);
      list ? list.push(x, y, r) : cells.set(k, [x, y, r]);
      if (r > far) far = r;
    },
    line(pts, r, closed) {
      pts.forEach((p, i) => {
        const q = pts[i + 1] || (closed ? pts[0] : p), n = Math.max(1, Math.round(Math.hypot(q.x - p.x, q.y - p.y) / 36));
        for (let k = 0; k < n; k++) this.add(p.x + ((q.x - p.x) * k) / n, p.y + ((q.y - p.y) * k) / n, r);
      });
    },
    hit(x, y, pad) {
      const m = pad + far;
      for (let i = Math.floor((x - m) / C); i <= Math.floor((x + m) / C); i++)
        for (let j = Math.floor((y - m) / C); j <= Math.floor((y + m) / C); j++) {
          const c = cells.get(i * 4096 + j);
          if (c) for (let k = 0; k < c.length; k += 3) if (Math.hypot(c[k] - x, c[k + 1] - y) < c[k + 2] + pad) return true;
        }
      return false;
    },
  };
}
// Streets: straight, with rounded corners.
export function chStreets(pts) {
  const out = [pts[0]], to = (b) => { const a = out[out.length - 1]; out.push({ x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 }, { x: a.x + ((b.x - a.x) * 2) / 3, y: a.y + ((b.y - a.y) * 2) / 3 }, b); };
  pts.slice(1).forEach((p, i) => {
    const next = pts[i + 2], prev = pts[i];
    if (!next) return to(p);
    const cut = (q) => { const l = Math.hypot(q.x - p.x, q.y - p.y), r = Math.min(34, l / 2) / l; return { x: p.x + (q.x - p.x) * r, y: p.y + (q.y - p.y) * r }; };
    to(cut(prev));
    out.push(p, p, cut(next));
  });
  return out;
}
// A closed shape: its outline to draw, and to ask whether a point lies in it.
export function chShape(pts, amp, seed, hard) {
  const edge = hard ? pts : chWander(pts, amp, seed, true), segs = hard ? null : chLoop(edge);
  const d = hard ? `M${pts.map((p) => `${chN(p.x)} ${chN(p.y)}`).join('L')}Z` : chRoad(segs) + 'Z', path = new Path2D(d), box = chBoxOf(edge, 0);
  return { d, edge, segs, box, has: (x, y) => x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1 && chPen.isPointInPath(path, x, y) };
}
