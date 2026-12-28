// Felled: every pixel of it turns grey, falls down into a heap, and the wind takes the heap away.

const GREY_MS = 260, FALL_MS = 620, HEAP_MS = 520, WIND_MS = 900; // it turns grey; the last pixel has let go; the wind comes; so long the wind needs with each
export const CH_DUST_MS = FALL_MS + HEAP_MS + 500 + WIND_MS;
const LEFT = 6, RIGHT = 150, UP = 30; // so much room there is round it for what flies, in pixels
const noise = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// from: the canvas with the figure, as it lies there. Gives a canvas to lay over it, and step(ms).
export function chDust(from, pixel) {
  const w = from.width, h = from.height, seen = from.getContext('2d').getImageData(0, 0, w, h).data, W = w + LEFT + RIGHT, H = h + UP, grains = [];
  let x0 = w, x1 = 0, y0 = h, floor = 0;
  for (let i = 0; i < w * h; i++) {
    if (seen[i * 4 + 3] < 128) continue;
    const x = i % w, y = (i / w) | 0;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    floor = Math.max(floor, y);
    grains.push({ x, y, i });
  }
  const wide = Math.max(1, x1 - x0), high = Math.max(1, floor - y0), mid = (x0 + x1) / 2;
  grains.forEach((g, n) => {
    const a = noise(n), b = noise(n + 0.37), c = noise(n + 0.71), [r, gr, bl] = [0, 1, 2].map((k) => seen[g.i * 4 + k]);
    g.rgb = [r, gr, bl];
    g.grey = 70 + (0.3 * r + 0.55 * gr + 0.15 * bl) * 0.5 + b * 24;
    g.off = GREY_MS + ((g.y - y0) / high) * 0.35 * (FALL_MS - GREY_MS) + a * 0.65 * (FALL_MS - GREY_MS); // from the top, in crumbs
    g.to = floor - Math.floor(b * b * Math.max(1, high * 0.3) * (1 - Math.abs(g.x - mid) / (wide * 0.62))); // where it comes to lie in the heap
    if (g.to < g.y) g.to = g.y;
    g.side = (a - 0.5) * 5;
    g.go = FALL_MS + HEAP_MS + ((x1 - g.x) / wide) * 300 + c * 200; // the wind has the far side first
    g.fast = 70 + a * 90;
    g.rise = 6 + c * 34;
    g.wave = b * 6.3;
  });
  const e = document.createElement('canvas');
  e.className = 'ar-figure ar-dust';
  e.width = W;
  e.height = H;
  e.style.cssText = `left:${parseFloat(from.style.left) - LEFT * pixel}px;top:${parseFloat(from.style.top) - UP * pixel}px;width:${W * pixel}px;height:${H * pixel}px;transform:${from.style.transform}`;
  const pen = e.getContext('2d'), out = pen.createImageData(W, H), px = out.data;
  return {
    e,
    step(t) {
      px.fill(0);
      const dull = Math.min(1, t / GREY_MS);
      for (const g of grains) {
        let { x, y } = g, light = 0;
        if (t > g.off) {
          const s = (t - g.off) / 1000;
          y = Math.min(g.to, y + 330 * s * s);
          x += g.side * Math.min(1, s * 5);
        }
        if (t > g.go) {
          const u = (t - g.go) / WIND_MS;
          if (u >= 1 || noise(g.i + 0.11) < (u - 0.35) * 1.5) continue; // thinner and thinner
          x += g.fast * u * u + 14 * u;
          y -= g.rise * u + Math.sin(g.wave + u * 7) * 2.5 * u;
          light = 40 * u;
        }
        const cx = Math.round(x) + LEFT, cy = Math.round(y) + UP;
        if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
        const k = (cy * W + cx) * 4;
        for (let n = 0; n < 3; n++) px[k + n] = g.rgb[n] + (g.grey + light + n * 3 - g.rgb[n]) * dull;
        px[k + 3] = 255;
      }
      pen.putImageData(out, 0, 0);
    },
  };
}
