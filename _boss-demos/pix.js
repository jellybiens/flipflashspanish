// A small canvas on which one draws with ordinary shapes, and which then becomes pixel art: every pixel is there or not, and has the
// nearest colour of the palette. Everything is measured in its pixels: 240 across the stage, on a phone.
import { chHeaps } from '../src/features/adventure/arcade/dust.js';

export let WIDE = 240;
export const widen = (w) => (WIDE = w); // the Kraken's stage is as wide as the screen
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const C = {
  black: '#0a0410', white: '#fff6e0', pale: '#f3e3bd',
  // the dragon, as red as the one on the map
  g1: '#33100f', g2: '#641b1b', g3: '#9c2219', g4: '#c43a1c', g5: '#e27434', b1: '#7d451f', b2: '#c08644', b3: '#e6c48c', w1: '#2a0d13', w2: '#55181b', w3: '#86281d', horn: '#e8d7a8', horn2: '#a88a62', eye: '#ffd83a', mouth: '#7a1424', tongue: '#d8485a',
  // the dusk behind it
  k1: '#141a38', k2: '#1f2b52', k3: '#32436e', k4: '#536690', k5: '#8790a4', k6: '#bda896', k7: '#e8c79a',
  // the knight
  p1: '#3f264e', p2: '#583668', p3: '#77467f', p4: '#9a61a0', gold: '#e0ae52', gold2: '#a9733a', s1: '#5d5a70', s2: '#8b8698', s3: '#b9bcc8', s4: '#e8edf4', skin: '#f0cda1', skin2: '#c99a73', h1: '#2d1a14', h2: '#4b2c1c', y1: '#b57a36', y2: '#eec963', n1: '#3a2018', n2: '#5c3622', n3: '#8a5530', n4: '#b27a48', red: '#c73f30', red2: '#8a2620',
  // fire, lamps
  f1: '#8c1c10', f2: '#e0481c', f3: '#ff8c22', f4: '#ffcf3e', f5: '#fff3a8',
  // bones and stone
  o1: '#6f6660', o2: '#b0a590', o3: '#ddd3b8', o4: '#fbf4dd', t1: '#221c2c', t2: '#372f42', t3: '#51475c', t4: '#6f6476', t5: '#918593', d1: '#4a3526', d2: '#6e5036', d3: '#96744c', d4: '#b8955f',
  // the troll
  l1: '#3b3a2a', l2: '#5b6038', l3: '#82894a', l4: '#acb267', grey: '#8a8790', blue: '#5aa9e6',
};
let LIST = Object.values(C).map(hex);
const near = new Int16Array(32768).fill(-1);
// More colours for another world. later: only once they are asked for (paints), so that the other fights look as they always did.
const own = LIST.slice(), others = [];
export const more = (colours, later) => { Object.assign(C, colours); (later ? others : own).push(...Object.values(colours).map(hex)); paints(false); };
export function paints(all) { LIST = all ? [...own, ...others] : own; near.fill(-1); }
function nearest(r, g, b) {
  const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  if (near[k] >= 0) return near[k];
  let best = 0, least = 1e9;
  LIST.forEach((c, i) => { const d = 2 * (c[0] - r) ** 2 + 4 * (c[1] - g) ** 2 + 3 * (c[2] - b) ** 2; if (d < least) { least = d; best = i; } });
  return (near[k] = best);
}
// x, y: when only a part of it has anything on it
export function crisp(ctx, w, h, x = 0, y = 0) {
  const im = ctx.getImageData(x, y, w, h), p = im.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 130) { p[i + 3] = 0; continue; }
    const c = LIST[nearest(p[i], p[i + 1], p[i + 2])];
    p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; p[i + 3] = 255;
  }
  ctx.putImageData(im, x, y);
  return im;
}
export const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };

// ---- shapes: filled, and with a dark line round them ----
export const LINE = 2.2;
export function shape(c, path, fill, line = LINE) {
  c.beginPath();
  path(c);
  if (line) { c.lineJoin = c.lineCap = 'round'; c.lineWidth = line; c.strokeStyle = C.black; c.stroke(); }
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export const oval = (x, y, rx, ry, turn = 0) => (c) => c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), turn, 0, 7);
export const poly = (...p) => (c) => { p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
// a soft form through points
export const blob = (...p) => (c) => {
  const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.moveTo(...m(p[n - 1], p[0]));
  p.forEach((q, i) => c.quadraticCurveTo(...q, ...m(q, p[(i + 1) % n])));
  c.closePath();
};
// a limb: thick lines from joint to joint
export function limb(c, points, thick, fill, line = LINE) {
  const go = () => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  c.lineJoin = c.lineCap = 'round';
  if (line) { c.lineWidth = thick + line; c.strokeStyle = C.black; go(); }
  c.lineWidth = thick;
  c.strokeStyle = fill;
  go();
}
export const mix = (a, b, u) => a + (b - a) * u;
export const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };

// ---- what a blade leaves behind: it stays until the end of the fight ----
// list: { part, x, y, a: its direction, l: how long, big, t: how old }; cols: [deep inside, glowing inside, its torn edge, scraped]
export function wounds(c, list, part, cols, t) {
  // a cut: a bent line, widest a little before its middle and pointed at both ends
  const cut = (w, off, len, wide, col, bend = 0.13) => shape(c, (k) => {
    const dx = Math.cos(w.a), dy = Math.sin(w.a), at = (u, v) => [w.x + dx * u - dy * v, w.y + dy * u + dx * v], n = 10, row = (s) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, q = Math.sin(u ** 0.8 * Math.PI); return at((u - 0.5) * len, off + Math.sin(u * Math.PI) * len * bend * (w.bow || 1) + s * q * wide); });
    [...row(-1), ...row(1).reverse()].forEach((p, i) => (i ? k.lineTo(...p) : k.moveTo(...p)));
    k.closePath();
  }, col, 0);
  for (const w of list || []) {
    if (w.part !== part) continue;
    const fresh = w.t < 0.35;
    if (w.big) {
      cut(w, -2.2, w.l * 0.96, 2.6, cols[2]); // its upper edge catches the light
      cut(w, 0, w.l, 3.9, cols[0]);
      cut(w, 0.2, w.l * 0.66, 1.7, fresh ? C.f5 : Math.sin(t * 3 + w.x) > 0 ? cols[1] : cols[3]);
      cut(w, 7.5, w.l * 0.42, 1.5, cols[0]);
    } else [[-5, 0.7], [0, 1], [5, 0.62]].forEach(([off, k]) => { cut(w, off - 1.3, w.l * k, 1.2, cols[2]); cut(w, off, w.l * k, 1.5, fresh ? C.f5 : cols[0]); });
  }
}

// ---- dust: what was there falls apart into heaps, and they crumble into the floor ----
const some = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
// parts: the heaps, see chHeaps; every: only one of so many pixels becomes a grain
export function dust(im, box, every = 1, parts = null) {
  const [x0, y0, x1, floor] = box.map(Math.round), grains = [], high = floor - y0;
  for (let y = Math.max(0, y0); y < Math.min(im.height, floor); y++) for (let x = Math.max(0, x0); x < Math.min(im.width, x1); x++) {
    const i = (y * im.width + x) * 4;
    if (im.data[i + 3] && !(every > 1 && (x + y * 3) % every)) grains.push({ x, y, i });
  }
  chHeaps(grains, floor, parts, every);
  for (const q of grains) {
    const { i } = q;
    q.rgb = im.data.slice(i, i + 3); q.g = 92 + (q.rgb[0] * 0.3 + q.rgb[1] * 0.55 + q.rgb[2] * 0.15) * 0.3 + some(i + 0.37) * 22 + q.lit * 34;
    q.off = 0.2 + ((q.y - y0) / high) * 0.2 + some(i) * 0.3; q.falls = Math.sqrt(Math.max(3, q.ty - q.y) / 340); q.stay = some(i + 0.71) * 0.35; q.sinks = q.end - q.ty + 4;
  }
  let t = 0;
  // draws into the pixels of a picture that has moved by dx since; false when all of it is gone
  return (dt, out, dx = 0) => {
    t += dt;
    const sunk = (t - 1.15 - high / 500) / 0.8;
    for (const q of grains) {
      let { x, y } = q;
      if (t > q.off) { const s = Math.min(1, (t - q.off) / q.falls); y += (q.ty - y) * s * s; x += (q.tx - x) * s; }
      if (sunk > q.stay) { y += q.sinks * ((sunk - q.stay) / (1 - q.stay)) ** 1.3; if (y > q.end + 1) continue; }
      const X = Math.round(x + dx), Y = Math.round(y);
      if (X < 0 || Y < 0 || X >= out.width || Y >= out.height) continue;
      const k = (Y * out.width + X) * 4, d = Math.min(1, t * 4);
      for (let n = 0; n < 3; n++) out.data[k + n] = mix(q.rgb[n], q.g, d);
      out.data[k + 3] = 255;
    }
    return sunk < 1;
  };
}
