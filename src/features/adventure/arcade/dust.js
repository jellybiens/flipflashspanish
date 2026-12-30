// Felled: every pixel of it turns grey, falls down into a heap, and the heap crumbles into the floor.

const GREY_MS = 260, FALL_MS = 620, HEAP_MS = 260, SINK_MS = 700; // it turns grey; the last pixel has let go; it lies there; it sinks away
export const CH_DUST_MS = FALL_MS + HEAP_MS + SINK_MS;
const SIDE = 6; // so much room there is beside it, in pixels
const noise = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// The heaps that something leaves behind. grains: where its pixels were, { x, y }; each gets tx, ty: where it comes to lie, end: the
// edge of its heap towards us, and lit: how light it is there, from -1 to 1.
// parts: { from: [x, y], reach, to: [x, y], rx, ry }, each a part of the body and its heap, the hindmost first. Without them:
// a big heap where most of it was, and little ones at the sides for what stuck out there.
// each: how many pixels one grain stands for.
export function chHeaps(grains, floor, parts, each = 1) {
  if (!grains.length) return grains;
  if (!parts) {
    const xs = grains.map((g) => g.x).sort((a, b) => a - b), n = xs.length, mid = xs[n >> 1], out = (xs[Math.floor(n * 0.96)] - xs[Math.floor(n * 0.04)]) * 0.31;
    const heap = (list, flat, back) => {
      if (list.length < 4) return null;
      const x = list.reduce((sum, v) => sum + v, 0) / list.length, ry = Math.max(1.5, Math.sqrt((list.length * each * 0.4) / (2 * flat)));
      return { from: [x, 0], to: [x, floor - ry * 0.28 - back], rx: ry * flat, ry };
    };
    const middle = heap(xs.filter((x) => Math.abs(x - mid) <= out), 1.9, 0), left = heap(xs.filter((x) => x < mid - out), 2.3, 1), right = heap(xs.filter((x) => x > mid + out), 2.3, 1);
    parts = [left, right, middle].filter(Boolean);
    grains.forEach((g) => (g.heap = (g.x < mid - out && left) || (g.x > mid + out && right) || middle || parts[0]));
  } else grains.forEach((g) => { g.heap = parts.reduce((best, p) => { const d = Math.hypot(g.x - p.from[0], g.y - p.from[1]) / p.reach; return d < best.d ? { d, p } : best; }, { d: Infinity }).p; });
  grains.forEach((g, i) => {
    const { to, rx, ry } = g.heap, a = noise(i + 0.13), b = noise(i + 0.57), c = noise(i + 0.83);
    // more in the middle than at the edge, and a few that rolled further
    const stray = c > 0.965 ? 1.35 : 1, u = Math.max(-1, Math.min(1, (a + noise(i + 0.29) + ((g.x - to[0]) / rx + 1) * 0.35 - 1.35) * 1.05)) * stray, side = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u)));
    const lumps = 0.86 + 0.14 * Math.sin(u * 7 + to[0]) + 0.08 * Math.sin(u * 17), top = ry * side ** 1.25 * lumps, base = to[1] + ry * 0.28 * side;
    g.tx = to[0] + u * rx;
    g.end = base;
    g.ty = base - b * (top + ry * 0.28 * side);
    g.lit = (b - 0.45) * 1.3 - u * 0.25;
  });
  return grains.sort((g, h) => (parts.indexOf(g.heap) - parts.indexOf(h.heap)) || g.ty - h.ty);
}

// from: the canvas with the figure, as it lies there. Gives a canvas to lay over it, and step(ms).
// road: the row of the road, where the heap comes to lie; without it that is the lowest of the figure
export function chDust(from, pixel, road) {
  const w = from.width, h = from.height, seen = from.getContext('2d').getImageData(0, 0, w, h).data, W = w + 2 * SIDE, H = Math.max(h, (road || 0) + 2), grains = [];
  let y0 = h, floor = 0;
  for (let i = 0; i < w * h; i++) {
    if (seen[i * 4 + 3] < 128) continue;
    const x = i % w, y = (i / w) | 0;
    y0 = Math.min(y0, y);
    floor = Math.max(floor, y);
    grains.push({ x, y, i });
  }
  const high = Math.max(1, floor - y0);
  if (road !== undefined) floor = road;
  chHeaps(grains, floor);
  grains.forEach((g) => {
    const a = noise(g.i), b = noise(g.i + 0.37), c = noise(g.i + 0.71), [r, gr, bl] = [0, 1, 2].map((k) => seen[g.i * 4 + k]);
    g.rgb = [r, gr, bl];
    g.grey = 70 + (0.3 * r + 0.55 * gr + 0.15 * bl) * 0.4 + b * 20 + g.lit * 26;
    g.off = GREY_MS + ((g.y - y0) / high) * 0.35 * (FALL_MS - GREY_MS) + a * 0.65 * (FALL_MS - GREY_MS); // from the top, in crumbs
    g.falls = Math.sqrt(Math.max(1.5, Math.abs(g.ty - g.y)) / 330); // seconds, until it lies there
    if (g.y > g.ty) Object.assign(g, { off: GREY_MS + a * 120, falls: 0.2 }); // what lay lower than the road: into the heap with it, and at once
    g.sinks = g.end - g.ty + 3;
    g.stay = c * 0.35; // not all of it goes down at once
  });
  const e = document.createElement('canvas');
  e.className = 'ar-figure ar-dust';
  e.width = W;
  e.height = H;
  e.style.cssText = `left:${parseFloat(from.style.left) - SIDE * pixel}px;top:${from.style.top};width:${W * pixel}px;height:${H * pixel}px;transform:${from.style.transform}`;
  const pen = e.getContext('2d'), out = pen.createImageData(W, H), px = out.data;
  return {
    e,
    step(t) {
      px.fill(0);
      const dull = Math.min(1, t / GREY_MS);
      for (const g of grains) {
        let { x, y } = g;
        if (t > g.off) {
          const s = Math.min(1, (t - g.off) / 1000 / g.falls);
          y += (g.ty - y) * s * s;
          x += (g.tx - x) * s;
        }
        const u = (t - FALL_MS - HEAP_MS) / SINK_MS;
        if (u >= 1) continue;
        if (u > g.stay) y += g.sinks * ((u - g.stay) / (1 - g.stay)) ** 1.3;
        if (u > 0 && y > g.end + 1) continue;
        const cx = Math.round(x) + SIDE, cy = Math.round(y);
        if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
        const k = (cy * W + cx) * 4;
        for (let n = 0; n < 3; n++) px[k + n] = g.rgb[n] + (g.grey + n * 3 - g.rgb[n]) * dull;
        px[k + 3] = 255;
      }
      pen.putImageData(out, 0, 0);
    },
  };
}
