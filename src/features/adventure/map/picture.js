// Puts the picture of a painted world together: the land, the paths the game paints on it, and the bridges over them.
// It is done once, pixel by pixel in the size of the picture, so the paths have the same look as the land.

import { chRnd } from '../../../core/random.js';
import { chAlong } from './atlas.js';
import { chPathCurve } from './world-pictures.js';

// From the middle of a path outwards, in pixels of the picture: sand, a lighter rim, a dark edge.
const CH_SAND = [[2.55, [253, 224, 162]], [3.55, [250, 207, 115]], [4.65, [192, 131, 24]]];
const PLACE = 3.45; // how much wider the sand is round a place

// Paths over the sea are dashed lines: white for the road, blue for a shortcut, orange for a side trip.
const CH_DASH = { cut: '#5fdcff', trip: '#ffa94d', back: '#ffa94d', road: '#ffffff', lane: '#ffffff' };
function chDash(art, c, g, kinds) {
  const paths = Object.assign(document.createElement('canvas'), { width: art.w, height: art.h }), free = paths.getContext('2d'), rim = [], line = [];
  Object.entries(art.routes).filter(([, p]) => p.length > 3).forEach(([name, p]) => {
    let run = 0, last = null;
    chAlong({ seg: chPathCurve(p) }, art.s / 2).forEach((q) => {
      if (last) run += Math.hypot(q.x - last.x, q.y - last.y) / art.s;
      last = q;
      if (run % 8 < 3.5) [[rim, 2, '#0b2a66'], [line, 1, CH_DASH[kinds[name]] || CH_DASH.road]].forEach(([list, r, colour]) => list.push([Math.round((q.x - art.x) / art.s - 0.5) - r + 1, Math.round((q.y - art.y) / art.s - 0.5) - r + 1, r * 2, colour]));
    });
  });
  rim.concat(line).forEach(([x, y, size, colour]) => {
    g.fillStyle = colour;
    [g, free].forEach((q) => q.fillRect(x, y, size, size));
  });
  art.paths = paths; // moving water leaves these free (sprites.js)
  return c;
}
// places: where the sand is wider. Gives a canvas.
// kinds: of each road (road, lane, cut, trip), for the dashed paths over water
export function chPutTogether(art, places, land, bridges, kinds = {}) {
  const { w, h } = art, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(land, 0, 0);
  if (art.dashes) return chDash(art, c, g, kinds);
  const img = g.getImageData(0, 0, w, h), px = img.data, far = new Float32Array(w * h).fill(99), reach = CH_SAND[2][0] + 0.5;
  const stamp = (p, wider = 0) => {
    const x = (p.x - art.x) / art.s - 0.5, y = (p.y - art.y) / art.s - 0.5, r = Math.ceil(reach + wider);
    for (let j = Math.max(0, Math.round(y) - r); j <= Math.min(h - 1, Math.round(y) + r); j++)
      for (let i = Math.max(0, Math.round(x) - r); i <= Math.min(w - 1, Math.round(x) + r); i++) far[j * w + i] = Math.min(far[j * w + i], Math.hypot(i - x, j - y) - wider);
  };
  Object.values(art.routes).concat(art.trails).filter((p) => p.length > 3).forEach((p) => chAlong({ seg: chPathCurve(p) }, art.s / 2).forEach((q) => stamp(q)));
  places.forEach((p) => stamp(p, PLACE));
  const inside = (i, j) => art.hidden.some(([x0, y0, x1, y1]) => { const x = art.x + (i + 0.5) * art.s, y = art.y + (j + 0.5) * art.s; return x > x0 && x < x1 && y > y0 && y < y1; });
  far.forEach((d, n) => {
    if (d > reach) return;
    const k = n * 4, i = n % w, j = (n / w) | 0, sand = CH_SAND.find((q) => d - chRnd('sand', n) * 0.5 < q[0]);
    // water runs on under the bridges
    if (!sand || px[k + 2] > px[k] + 40 || inside(i, j)) return;
    px.set(sand[1], k);
    px[k + 3] = 255;
  });
  g.putImageData(img, 0, 0);
  bridges.forEach((b, i) => g.drawImage(b, art.bridges[i].x, art.bridges[i].y));
  return c;
}
