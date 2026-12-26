// The clouds round the map, and those over the worlds that are still to come.

import { chReduced } from '../../../shared/dom.js';
import { chAtlas, chReach } from './atlas.js';
import { CH_CLOUD_LETTERS, CH_CLOUD_PATTERN, CH_CLOUD_SHAPES } from './cloud-shapes.js';
import { chMistOver } from './land.js';
import { chMapEls, chWorld } from './state.js';
import { chArtOf } from './world-pictures.js';

// ---- Clouds ----
// One small pattern of clouds repeats over the whole map. A cloud of it is there if it lies beyond the edge: of
// the land at the sides, of the start below, of what has been discovered above. So an edge may have any shape, and
// everything fits together. It is painted in squares of one pattern each, only where the screen is, in pixels as big as
// those of the painted worlds. A darker layer lies behind. The browser moves the layers without redrawing.
const S = 7.8; // map units per pixel
const { w: W, h: H, clouds: PATTERN } = CH_CLOUD_PATTERN;
const BACK = { x: 113, y: 71, out: 18 }; // the layer behind is the same pattern, moved, and reaches further out
// Colours: light, middle, shadow. A land may name its own, from south to north (clouds in CH_LANDS); others are white.
const CH_CLOUD_COLOURS = {
  white: ['#ffffff', '#bfe0fa', '#93aeea'],
  lilac: ['#f3e8fc', '#d0bcf0', '#9d8cdb'],
  purple: ['#e3c6f5', '#a97fd6', '#6a4aa8'],
  storm: ['#aeb8cc', '#76849f', '#4d597a'],
};
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

let shapes = null;
const allShapes = () => shapes || (shapes = CH_CLOUD_SHAPES.map(([w, h, text]) => {
  const px = new Uint8Array(w * h);
  let at = 0;
  for (const letter of text) {
    const v = CH_CLOUD_LETTERS.indexOf(letter), n = (v >> 2) + 1;
    px.fill(v & 3, at, at + n);
    at += n;
  }
  return { w, h, px };
}));
// The colours of one row of pixels, for both layers: they change in small steps from one place to the next.
let stops = null;
export function chCloudColours(y, back) {
  if (!stops) {
    stops = chAtlas().regions.flatMap((R) => (R.land.clouds || [[0, 'white']]).map(([n, name]) => ({ y: R.org - n, c: CH_CLOUD_COLOURS[name].map(rgb) })));
  }
  const i = stops.findIndex((q) => q.y <= y), b = stops[i < 0 ? stops.length - 1 : i], a = i > 0 ? stops[i - 1] : b;
  const t = a === b ? 0 : Math.round(((a.y - y) / (a.y - b.y)) * 10) / 10, [light, middle, shadow] = a.c.map((c, k) => blend(c, b.c[k], t));
  return back ? [blend(middle, shadow, 0.25), shadow, shadow.map((v) => v * 0.86)] : [light, middle, shadow];
}
const wave = (v, s) => Math.sin(v / 92 + s) + 0.7 * Math.sin(v / 41 + 2.1 * s) + 0.5 * Math.sin(v / 29 + 0.7 * s);
// Worked out once for each row or column of pixels.
const once = (f) => { const known = new Map(); return (v) => { let r = known.get(v); if (r === undefined) known.set(v, (r = f(v))); return r; }; };
const chSides = once((y) => { const { mid, half } = chReach(y * S); return [(mid - half) / S + wave(y, 1.3) * 20 - 8, (mid + half) / S + wave(y, 4.2) * 20 + 8]; });
const chFoot = once((x) => { const foot = (chArtOf(chAtlas().regions[0]) || {}).foot || [1050, 1650]; return (foot[0] * 0.6 + foot[1] * 0.4) / S + wave(x, 2.2) * 9; });
const chFrontRow = once((y) => chCloudColours(y * S)), chBackRow = once((y) => chCloudColours(y * S, true));
const chCover = once((x) => wave(x, 0.4) * 14);
// Where the edge is, in pixels: to the left of L, to the right of R, below F, above C there are clouds. x, y: whole numbers
const EDGES = {
  // both sides, and below the start
  rim: (x, y) => { const [L, R] = chSides(y); return { L, R, F: chFoot(x), C: -Infinity }; },
  // over what is still to come
  cover: (x, y, line) => ({ L: -Infinity, R: Infinity, F: Infinity, C: line / S + chCover(x) }),
};
// Where a cloud of the pattern comes to lie: one whose middle is beyond the edge moves back until all of it is, so that
// no gaps are left; the others are not there.
function chCloudSpot(kind, line, x, y, w, h, out) {
  const mx = x + (w >> 1), { L, R, F, C } = EDGES[kind](mx, y + h, line), more = out + (((x * 7 + y * 13) % 17) + 17) % 17 - 8;
  if (mx < L + more) return [Math.min(x, Math.round(L + more - w)), y];
  if (mx > R - more) return [Math.max(x, Math.round(R - more)), y];
  if (y + h / 2 > F - more) return [x, Math.max(y, Math.round(F - more))];
  if (y + h / 2 < C + more) return [x, Math.min(y, Math.round(C + more - h))];
  return null;
}
const chDeep = (kind, line, x, y, by = DEEP) => { const { L, R, F, C } = EDGES[kind](x, y, line); return Math.max(L - x, x - R, y - F, C - y) > by; };
const DEEP = 42; // so far beyond the edge no gap is left between the clouds

export const chClouds = (() => {
  let groups = []; // { kind, line, layers: [front, back] as { el, back, made } }
  // one square of the pattern, at column i and row j
  function square({ kind, line, half }, back, i, j) {
    const x0 = i * W, y0 = j * H, w = W + 1, h = H + 1, out = back ? BACK.out : 0, px = new Uint8Array(w * h); // one pixel more: no line shows between two squares
    // nothing can be seen of the layer behind where the one in front is whole; and nothing is where all of it is land
    const spots = [0, 64, 128, 192, 256].flatMap((u) => [0, 48, 96, 144, 192].map((v) => [x0 + u, y0 + v]));
    if (back && !half && spots.every(([x, y]) => chDeep(kind, line, x, y, DEEP + 40))) return null;
    if (!spots.some(([x, y]) => chDeep(kind, line, x, y, -160))) return null;
    let any = false;
    const ox = back ? BACK.x : 0, oy = back ? BACK.y : 0;
    for (let cy = Math.floor((y0 - oy) / H) - 1; cy <= Math.floor((y0 - oy) / H) + 2; cy++) {
      for (const [foot, middle, k] of PATTERN) {
        const s = allShapes()[k];
        for (let cx = Math.floor((x0 - ox) / W) - 1; cx <= Math.floor((x0 - ox) / W) + 2; cx++) {
          const spot = chCloudSpot(kind, line, cx * W + ox + middle - (s.w >> 1), cy * H + oy + foot - s.h, s.w, s.h, out);
          if (!spot || (half && (spot[0] + (s.w >> 1) < half.x) !== half.side < 0)) continue;
          const [x, y] = spot;
          if (x >= x0 + w || x + s.w <= x0 || y >= y0 + h || y + s.h <= y0) continue;
          any = true;
          for (let v = Math.max(0, y0 - y); v < s.h && y + v < y0 + h; v++) {
            for (let u = Math.max(0, x0 - x); u < s.w && x + u < x0 + w; u++) {
              const c = s.px[v * s.w + u];
              if (c) px[(y + v - y0) * w + x + u - x0] = c;
            }
          }
        }
      }
    }
    if (!any) return null;
    const deep = once((n) => { const x = x0 + (n % 64) * 8 + 4; return (!half || (x - half.x) * half.side > 24) && chDeep(kind, line, x, y0 + (n >> 6) * 8 + 4); }); // where no gap is left, for 8 x 8 pixels at a time
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), image = g.createImageData(w, h), d = image.data;
    for (let v = 0, n = 0; v < h; v++) {
      const colours = (back ? chBackRow : chFrontRow)(y0 + v);
      for (let u = 0; u < w; u++, n++) {
        const shade = px[n] || (deep((v >> 3) * 64 + (u >> 3)) ? 2 : 0);
        if (!shade) continue;
        [d[n * 4], d[n * 4 + 1], d[n * 4 + 2]] = colours[shade - 1];
        d[n * 4 + 3] = 255;
      }
    }
    g.putImageData(image, 0, 0);
    c.style.cssText = `left:${x0 * S}px;top:${y0 * S}px;width:${w * S}px;height:${h * S}px`;
    return c;
  }
  // half: only the clouds on one side of x
  function group(kind, line = 0, half = null) {
    const el = document.createElement('div');
    el.className = `ch-clouds ch-clouds-${kind}`;
    const layers = [true, false].map((back) => {
      const e = document.createElement('div');
      e.className = `ch-drift${back ? ' is-back' : ''}`;
      el.appendChild(e);
      return { el: e, back, made: new Map() };
    });
    chMapEls.veil.appendChild(el);
    return { kind, line, half, el, layers };
  }
  // the squares that this part of the map needs; most: how many are made at once. Says whether all are there.
  function fill(q, left, top, right, bottom, most = Infinity) {
    let rest = most;
    const near = (key, room) => { const [i, j] = key.split(',').map(Number), a = room * W * S, b = room * H * S; return (i + 1) * W * S > left - a && i * W * S < right + a && (j + 1) * H * S > top - b && j * H * S < bottom + b; };
    for (const { el, back, made } of q.layers) {
      for (let j = Math.floor(top / S / H - 0.1); j <= Math.floor(bottom / S / H + 0.1); j++) {
        for (let i = Math.floor(left / S / W - 0.1); i <= Math.floor(right / S / W + 0.1); i++) {
          const key = `${i},${j}`;
          if (made.has(key)) continue;
          if (rest-- <= 0) return false;
          const c = square(q, back, i, j);
          made.set(key, c);
          if (c) el.appendChild(c);
        }
      }
      if (made.size > 60) made.forEach((c, key) => { if (!near(key, 1.5)) { if (c) c.remove(); made.delete(key); } });
    }
    return true;
  }
  let box = null, ahead = 0;
  function prepare() {
    ahead = 0;
    if (!chMapEls.step.hidden && !groups.every((q) => fill(q, ...box, 1))) ahead = setTimeout(prepare, 16);
  }
  return {
    set(state) {
      const A = chAtlas(), line = state.mist === null ? A.top + 200 : state.mist - chMistOver(A.regions[state.shown]).line;
      if (groups.length && groups[1].line === line) return; // unchanged since the last visit
      groups.forEach((q) => q.el.remove());
      groups = [group('rim'), group('cover', line)];
    },
    // called with every movement of the map. What comes into view next is prepared one square at a time.
    view(left, top, right, bottom) {
      groups.forEach((q) => fill(q, left, top, right, bottom));
      box = [left - 900, top - 900, right + 900, bottom + 900];
      if (!ahead) ahead = setTimeout(prepare, 30);
    },
    // The clouds over a new world part: one half goes west, the other east.
    part(line, left, top, right, bottom) {
      const middle = chReach(line).mid;
      [-1, 1].forEach((side) => {
        const q = group('cover', line, { side, x: Math.round(middle / S) });
        fill(q, left, top, right, bottom);
        void q.el.getBoundingClientRect();
        q.el.style.transition = 'transform 3.4s ease-in-out';
        q.el.style.transform = `translateX(${side * Math.max(3200, right - middle + 400, middle - left + 400)}px)`;
        setTimeout(() => q.el.remove(), 3600);
      });
    },
    stats: () => groups.map((q) => ({ kind: q.kind, line: q.line, squares: q.layers.map((l) => [...l.made.values()].filter(Boolean).length) })),
  };
})();
// Says whether a new world has opened since the map was last seen; its clouds then part.
let chMistAt = null;
export function chLiftMist(box) {
  const mist = chWorld.state.mist, was = chMistAt;
  chMistAt = mist;
  if (was === null || (mist !== null && mist >= was)) return false;
  const R = chAtlas().regions.find((q) => q.y1 === was) || chAtlas().regions[1];
  if (chReduced()) return true;
  const [left, top, right, bottom] = box, to = chWorld.current, w = (right - left) / 2, h = (bottom - top) / 2; // as far as the map will move
  chClouds.part(was - chMistOver(R).line, Math.min(left, to.x - w), Math.min(top, to.y - h) - 300, Math.max(right, to.x + w), bottom);
  return true;
}
export const chForgetMist = () => (chMistAt = null);
