// The arrows on the painted paths.

import { chChest } from '../rules/treasure.js';
import { chAlong } from './atlas.js';
import { chBoxOf, chN, chOp } from './geometry.js';
import { chPlaceKnown, chWalkedTo } from './progress.js';
import { chRoute } from './world-pictures.js';

// ---- The routes of a painted world ----
// Its paths are part of the picture, so nothing is laid over them but small arrows in the direction of travel. They
// all have one shape; their colour tells the road (gold), a shortcut (blue) and a side trip (orange) apart, and how
// far the learner is:  open  lit    done  a quiet white    shut  dim
const CH_ARROWS = {
  look: {
    road: { open: ['#ffe04a', '#4d2a06'], done: ['#fffdf4', '#8a7348'] },
    cut: { open: ['#6fe6ff', '#0a3350'], done: ['#d3e9ee', '#4f6f7c'] },
    trip: { open: ['#ff9d1f', '#5c2604'], done: ['#f0dcb8', '#7a6846'] },
    shut: ['#8d8776', '#5d5645'],
  },
  // Every arrow has one spot, gap map units after the last. Further out only every second or fourth is left, and it
  // is bigger, so none moves or turns while zooming. size: half its height; k0, k1: for which sizes on screen;
  // grow: how much bigger the places are drawn then (see chApplyView)
  gap: 84,
  sizes: [{ size: 24, every: 4, grow: 1.75, k0: 0, k1: 0.15 }, { size: 18, every: 2, grow: 1.25, k0: 0.15, k1: 0.3 }, { size: 13, every: 1, grow: 1, k0: 0.3, k1: 99 }],
  // where another road runs this close another way, an arrow could be taken for that road's: there is none
  apart: 78,
};
// How far the learner is on a stretch of road.
function chRouteState(R, S, e) {
  const b = e.b, done = chWalkedTo(R, S, e.a) && (b.type === 'chest' ? chChest(b.id).opened : chWalkedTo(R, S, b));
  if (e.kind === 'cut') return (e.a.cut ? chWalkedTo(R, S, e.a) : chWalkedTo(R, S, b)) ? 'done' : !e.a.cut && S.st[b.id].state !== 'locked' ? 'open' : 'shut';
  if (done) return 'done';
  return (b.type === 'lesson' ? S.st[b.id].state !== 'locked' : b.type === 'chest' ? chChest(b.id).open : b.type === 'boss' ? S.bosses[b.id].appears : false) ? 'open' : 'shut';
}
// A stretch as close points, and how far along each of them is.
const chPaced = (seg) => {
  const pts = chAlong({ seg }, 8), run = [0];
  pts.forEach((p, i) => i && run.push(run[i - 1] + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y)));
  return { pts, run };
};
// Places and their names keep their room. grow: how much bigger the places are drawn (names are gone then).
const chArrowFree = (R, p, room, grow) =>
  !R.stops.concat(R.sides).some((q) => q.id && (Math.hypot(q.x - p.x, q.y - p.y) < (q.id.startsWith('wb') ? 78 : 56) * grow + room || (grow === 1 && Math.abs(q.x - p.x) < 66 + room && p.y > q.y && p.y < q.y + 104 + room)));
// The spots of the arrows on each road, worked out once: x, y and the way they point.
function chArrowSpots(R) {
  if (R.arrowSpots) return R.arrowSpots;
  const roads = R.edges.map((e) => ({ e, seg: chRoute(R, e) })).filter((q) => q.seg).map((q) => Object.assign(q, q.seg.line || (q.seg.line = chPaced(q.seg))));
  const way = (pts, i) => { const a = pts[Math.max(0, i - 3)], b = pts[Math.min(pts.length - 1, i + 3)]; return Math.atan2(b.y - a.y, b.x - a.x); };
  const near = (p, a, q, d = CH_ARROWS.apart) => q.pts.some((c, i) => Math.hypot(c.x - p.x, c.y - p.y) < d && Math.cos(way(q.pts, i) - a) < 0.8);
  return (R.arrowSpots = new Map(roads.map((q) => {
    const long = q.run[q.run.length - 1], n = Math.max(1, Math.round(long / CH_ARROWS.gap)), list = [];
    for (let i = 0; i < n; i++) {
      const at = q.run.findIndex((l) => l >= ((i + 0.5) * long) / n), p = q.pts[at], a = way(q.pts, at);
      if (!roads.some((o) => o !== q && near(p, a, o))) list.push({ x: p.x, y: p.y, a });
    }
    // a short road between two places still gets one, where there is most room
    if (!list.some((p) => chArrowFree(R, p, 13, 1))) {
      const room = (p) => Math.min(...R.stops.concat(R.sides).filter((o) => o.id).map((o) => Math.hypot(o.x - p.x, o.y - p.y) - (Math.abs(o.x - p.x) < 80 && p.y > o.y && p.y < o.y + 118 ? 60 : 0)));
      const clear = (p, d) => !roads.some((o) => o !== q && near(p, p.a, o, d));
      const best = q.pts.map((p, i) => ({ x: p.x, y: p.y, a: way(q.pts, i) })).map((p) => [room(p), p]).map(([r, p]) => [r, p, r < 38 ? r - 1000 : r + (clear(p, 36) ? 400 : 0) + (clear(p, 64) ? 60 : 0)]).sort((a, b) => b[2] - a[2])[0];
      list.splice(0, list.length, Object.assign(best[1], { sole: best[0] >= 38 }));
    }
    return [q.e, list];
  })));
}
export function chArrows(R, S) {
  const out = [], order = { road: 0, lane: 0, cut: 1, trip: 2, back: 2 }, spots = chArrowSpots(R);
  const edges = R.edges.filter((e) => spots.has(e) && chPlaceKnown(R, S, e.a) && chPlaceKnown(R, S, e.b)).sort((a, b) => order[a.kind] - order[b.kind]);
  // from nearby outwards: what is seen from afar are some of the arrows seen from nearby
  const nearby = new Map();
  [...CH_ARROWS.sizes].reverse().forEach(({ size, every, grow, k0, k1 }) => {
    const taken = [], first = every === 1;
    edges.forEach((e) => {
      const kind = e.kind === 'cut' ? 'cut' : e.kind === 'trip' || e.kind === 'back' ? 'trip' : 'road', state = chRouteState(R, S, e);
      const [fill, edge] = state === 'shut' ? CH_ARROWS.look.shut : CH_ARROWS.look[kind][state];
      const all = (first ? spots : nearby).get(e).filter((p) => (p.sole && first) || chArrowFree(R, p, size, grow)), mid = all.length >> 1, d = [], kept = [];
      all.filter((_, i) => (i - mid) % every === 0).forEach((p) => {
        if (taken.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < size * 3.4)) return;
        taken.push(p);
        kept.push(p);
        const c = Math.cos(p.a) * size, s = Math.sin(p.a) * size, at = (x, y) => `${chN(p.x + x * c - y * s)} ${chN(p.y + x * s + y * c)}`;
        d.push(`M${at(-0.5, -0.85)}L${at(0.5, 0)}L${at(-0.5, 0.85)}`);
      });
      if (first) nearby.set(e, kept);
      if (!d.length) return;
      const lit = state === 'open', ops = [chOp(d.join(''), { stroke: edge, w: size * 0.95, a: lit ? 0.9 : 0.5 }), chOp(d.join(''), { stroke: fill, w: size * 0.5, a: lit ? 1 : 0.9 })];
      out.push(Object.assign(chBoxOf(all, size * 2), { ops, k0, k1, road: `${e.a.id || e.a.type}>${e.b.id || e.b.type}`, kind, state, n: d.length }));
    });
  });
  return out;
}
