// A small canvas on which one draws with ordinary shapes, and which then becomes pixel art: every pixel is there or not, and has the
// nearest colour of the palette. Everything is measured in its pixels: 240 across the stage.
export const WIDE = 240;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const C = {
  black: '#0a0410', white: '#fff6e0', pale: '#f3e3bd',
  // the dragon
  g1: '#0f2f33', g2: '#17504a', g3: '#23785c', g4: '#3fa56b', g5: '#7fd083', b1: '#8a5a24', b2: '#c98f3c', b3: '#efc668', w1: '#4a1f3f', w2: '#76304f', w3: '#a8485a', horn: '#e8d7a8', horn2: '#a88a62', eye: '#ffd83a', mouth: '#7a1424', tongue: '#d8485a',
  // the knight
  p1: '#3f264e', p2: '#583668', p3: '#77467f', p4: '#9a61a0', gold: '#e0ae52', gold2: '#a9733a', s1: '#5d5a70', s2: '#8b8698', s3: '#b9bcc8', s4: '#e8edf4', skin: '#f0cda1', skin2: '#c99a73', h1: '#2d1a14', h2: '#4b2c1c', y1: '#b57a36', y2: '#eec963', n1: '#3a2018', n2: '#5c3622', n3: '#8a5530', n4: '#b27a48', red: '#c73f30', red2: '#8a2620',
  // fire, lamps
  f1: '#8c1c10', f2: '#e0481c', f3: '#ff8c22', f4: '#ffcf3e', f5: '#fff3a8',
  // bones and stone
  o1: '#6f6660', o2: '#b0a590', o3: '#ddd3b8', o4: '#fbf4dd', t1: '#221c2c', t2: '#372f42', t3: '#51475c', t4: '#6f6476', t5: '#918593', d1: '#4a3526', d2: '#6e5036', d3: '#96744c', d4: '#b8955f',
  // the troll
  l1: '#3b3a2a', l2: '#5b6038', l3: '#82894a', l4: '#acb267', grey: '#8a8790', blue: '#5aa9e6',
};
const LIST = Object.values(C).map(hex), near = new Int16Array(32768).fill(-1);
function nearest(r, g, b) {
  const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  if (near[k] >= 0) return near[k];
  let best = 0, least = 1e9;
  LIST.forEach((c, i) => { const d = 2 * (c[0] - r) ** 2 + 4 * (c[1] - g) ** 2 + 3 * (c[2] - b) ** 2; if (d < least) { least = d; best = i; } });
  return (near[k] = best);
}
export function crisp(ctx, w, h) {
  const im = ctx.getImageData(0, 0, w, h), p = im.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 130) { p[i + 3] = 0; continue; }
    const c = LIST[nearest(p[i], p[i + 1], p[i + 2])];
    p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; p[i + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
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

// ---- dust: what was there falls apart, and the wind takes it ----
const some = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export function dust(im, box, every = 1) {
  const [x0, y0, x1, y1] = box.map(Math.round), grains = [];
  for (let y = Math.max(0, y0); y < Math.min(im.height, y1); y++) for (let x = Math.max(0, x0); x < Math.min(im.width, x1); x++) {
    const i = (y * im.width + x) * 4;
    if (!im.data[i + 3] || (every > 1 && (x + y * 3) % every)) continue;
    const a = some(i), b = some(i + 0.37), c = some(i + 0.71), g = 80 + (im.data[i] * 0.3 + im.data[i + 1] * 0.55 + im.data[i + 2] * 0.15) * 0.45 + b * 26;
    grains.push({ x, y, g, rgb: im.data.slice(i, i + 3), off: 0.2 + ((y - y0) / (y1 - y0)) * 0.2 + a * 0.35, to: y1 - b * b * (y1 - y0) * 0.16, side: (a - 0.5) * 9, go: 0.95 + ((x1 - x) / (x1 - x0)) * 0.3 + c * 0.25, fast: 70 + a * 110, rise: 8 + c * 46, wave: b * 6 });
  }
  let t = 0;
  // draws into the pixels of a picture; false when all of it is gone
  return (dt, out) => {
    t += dt;
    let left = false;
    for (const q of grains) {
      let { x, y } = q, light = 0;
      if (t > q.off) { const s = t - q.off; y = Math.min(Math.max(q.to, y), y + 340 * s * s); x += q.side * Math.min(1, s * 4); }
      if (t > q.go) {
        const u = t - q.go;
        if (u > 1 || some(q.x * 3.1 + q.y) < (u - 0.3) * 1.5) continue;
        x += q.fast * u * u + 14 * u; y -= q.rise * u + Math.sin(q.wave + u * 7) * 3 * u; light = 40 * u;
      }
      left = true;
      const X = Math.round(x), Y = Math.round(y);
      if (X < 0 || Y < 0 || X >= out.width || Y >= out.height) continue;
      const k = (Y * out.width + X) * 4, d = Math.min(1, t * 4);
      for (let n = 0; n < 3; n++) out.data[k + n] = mix(q.rgb[n], q.g + light, d);
      out.data[k + 3] = 255;
    }
    return left;
  };
}
