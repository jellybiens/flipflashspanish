// Puts the picture of a painted world together: the land, the paths the game paints on it, and the bridges over them.
// It is done once, pixel by pixel in the size of the picture, so the paths have the same look as the land.

import { chRnd } from '../../../core/random.js';
import { chAlong } from './atlas.js';
import { chPathCurve } from './world-pictures.js';

// From the middle of a path outwards, in pixels of the picture: sand, a lighter rim, a dark edge.
const CH_SAND = [[2.55, [253, 224, 162]], [3.55, [250, 207, 115]], [4.65, [192, 131, 24]]];
const SHUT = { land: 0.42, light: 0.6 }; // a path that is not open yet: how much of the land shows through, and how bright it is
const PLACE = 3.45; // how much wider the sand is round a place

// Paths over the sea are dashed lines, all in one light blue; where one runs over land it is cream. Darker while they are shut.
const CH_DASH = { sea: { open: '#a6e6ff', shut: '#4676b4', rim: '#0b2a66' }, land: { open: '#fff2c4', shut: '#a08a5c', rim: '#4a2a12' } };
function chDash(art, c, g, shut) {
  const paths = Object.assign(document.createElement('canvas'), { width: art.w, height: art.h }), free = paths.getContext('2d'), base = g.getImageData(0, 0, art.w, art.h).data, dark = [], rim = [], line = [];
  Object.entries(art.routes).filter(([, p]) => p.length > 3).forEach(([name, p]) => {
    const closed = shut.has(name), parts = closed ? [[dark, 1, 'shut']] : [[rim, 2, 'rim'], [line, 1, 'open']];
    let run = 0, last = null, over = '';
    chAlong({ seg: chPathCurve(p) }, art.s / 2).forEach((q) => {
      if (last) run += Math.hypot(q.x - last.x, q.y - last.y) / art.s;
      last = q;
      if (run % 8 >= 3.5) return (over = '');
      const x = Math.round((q.x - art.x) / art.s - 0.5), y = Math.round((q.y - art.y) / art.s - 0.5), k = (y * art.w + x) * 4;
      over = over || (base[k + 2] > base[k] + 40 && base[k + 2] > base[k + 1] + 20 ? 'sea' : 'land'); // a dash has one colour from end to end
      parts.forEach(([list, r, tone]) => list.push([x - r + 1, y - r + 1, r * 2, CH_DASH[over][tone]]));
    });
  });
  dark.concat(rim, line).forEach(([x, y, size, colour]) => {
    g.fillStyle = colour;
    [g, free].forEach((q) => q.fillRect(x, y, size, size));
  });
  art.paths = paths; // moving water leaves these free (sprites.js)
  return c;
}
// places: where the sand is wider. Gives a canvas.
// shut: the names of the roads and places that are not open yet; they are darker
export function chPutTogether(art, places, land, bridges, shut = new Set()) {
  const { w, h } = art, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(land, 0, 0);
  if (art.dashes) return chDash(art, c, g, shut);
  const img = g.getImageData(0, 0, w, h), px = img.data, open = new Float32Array(w * h).fill(99), closed = open.slice(), reach = CH_SAND[2][0] + 0.5;
  const stamp = (far, p, wider = 0) => {
    const x = (p.x - art.x) / art.s - 0.5, y = (p.y - art.y) / art.s - 0.5, r = Math.ceil(reach + wider);
    for (let j = Math.max(0, Math.round(y) - r); j <= Math.min(h - 1, Math.round(y) + r); j++)
      for (let i = Math.max(0, Math.round(x) - r); i <= Math.min(w - 1, Math.round(x) + r); i++) far[j * w + i] = Math.min(far[j * w + i], Math.hypot(i - x, j - y) - wider);
  };
  // a path that belongs to no road is as open as the place where it begins
  const from = ([x, y]) => (places.find((p) => Math.hypot(p.x - x, p.y - y) < 2) || {}).id;
  const roads = Object.entries(art.routes).concat(art.trails.map((p) => [from(p), p])).filter(([, p]) => p.length > 3).map(([name, p]) => ({ far: shut.has(name) ? closed : open, pts: chAlong({ seg: chPathCurve(p) }, art.s / 2) }));
  roads.forEach(({ far, pts }) => pts.forEach((q) => stamp(far, q)));
  places.forEach((p) => stamp(shut.has(p.id) ? closed : open, p, PLACE));
  const inside = (i, j) => art.hidden.some(([x0, y0, x1, y1]) => { const x = art.x + (i + 0.5) * art.s, y = art.y + (j + 0.5) * art.s; return x > x0 && x < x1 && y > y0 && y < y1; });
  open.forEach((near, n) => {
    if (near > reach && closed[n] > reach) return;
    const k = n * 4, i = n % w, j = (n / w) | 0, rough = chRnd('sand', n) * 0.5, look = (d) => CH_SAND.find((q) => d - rough < q[0]);
    const lit = look(near), sand = lit || look(closed[n]);
    // water runs on under the bridges
    if (!sand || px[k + 2] > px[k] + 40 || inside(i, j)) return;
    px.set(lit ? sand[1] : sand[1].map((v, q) => (v * (1 - SHUT.land) + px[k + q] * SHUT.land) * SHUT.light), k);
    px[k + 3] = 255;
  });
  g.putImageData(img, 0, 0);
  // a bridge is as open as the road that runs over it
  bridges.forEach((b, i) => {
    const { x, y } = art.bridges[i], mx = art.x + (x + b.width / 2) * art.s, my = art.y + (y + b.height / 2) * art.s, off = ({ pts }) => Math.min(...pts.map((q) => Math.hypot(q.x - mx, q.y - my)));
    const near = roads.map((r) => ({ d: off(r), r })).sort((p, q) => p.d - q.d)[0];
    if (near.r.far === open) return g.drawImage(b, x, y);
    const t = Object.assign(document.createElement('canvas'), { width: b.width, height: b.height }), q = t.getContext('2d');
    q.drawImage(b, 0, 0);
    q.globalCompositeOperation = 'source-atop';
    q.fillStyle = `rgba(20, 24, 20, ${1 - SHUT.light})`;
    q.fillRect(0, 0, t.width, t.height);
    g.drawImage(t, x, y);
  });
  return c;
}
