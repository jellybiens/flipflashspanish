// The whole journey as one map: every world is a region on the same coordinates.

import { chRnd } from '../../../core/random.js';
import { CH_PROG } from '../../../data/tense-progression.js';
import { chLesson, chWorlds } from '../rules/lessons.js';
import { chAt, chCurve, chNearby, chPts, chRoad, chSeg, chShape, chStreets, chWander } from './geometry.js';
import { CH_LANDS, CH_WIDE } from './world-lands.js';
import { chArtOf } from './world-pictures.js';
import { CH_THEMES } from './world-themes.js';

// ---- One continuous map. Every world is a region on the same coordinate system. ----
// Positions are worked out from the lesson list; nothing here decides what is open or finished.
// The journey starts at the bottom (y = 0) and climbs, so y gets smaller on the way.
// far: further out than this the names of lessons are left out. pick: closer than this, a tap chooses a place; further
// out it flies down there. least: the furthest it zooms out.
// land: the width of the land with the clouds on both sides. foot: where the
// clouds close the land at the bottom.
export const CH_MAP = { far: 0.34, pick: 0.2, least: 0.15, land: 4300, foot: 1750 };
// Land that is planned but has no lessons yet. It stands beyond the last world.
const CH_PLANNED = ['ancient', 'cosmic'];

// Half the width of a land without its clouds; most are as wide as the first, the plan of a land may say more.
const CH_WIDTH = 1560;

let chAtlasCache = null;
// One place on the map: { type, id, x, y }. One stretch of road: { a, b, kind, seg }.
//   road  the main road    lane  a road of a fork    cut  a shortcut    trip  a side trip    back  its way back
// Which roads there are comes from the curriculum alone; the plan of a land (CH_LANDS) says where they run.
export function chAtlas() {
  if (chAtlasCache) return chAtlasCache;
  const regions = chWorlds().map((w) => ({ id: w.id, w, theme: w.theme })).concat(CH_PLANNED.map((k) => ({ id: k, w: null, theme: CH_THEMES[k] })));
  const at = {};
  const seenKeys = new Set();
  const pieces = [[]]; // the main road between forks; each piece is one smooth curve
  // bends between two places, from the plan
  const bends = (a, b) => { const R = b.type === 'pass' ? a.R : b.R; return chPts(R, (R.land.via || {})[`${a.id || 'in'}>${b.id || 'out'}`] || []); };
  const streets = (a, b) => b.R.land.square && a.y <= b.R.y1 && b.y >= b.R.org - b.R.land.square;
  const way = (list) => {
    const pts = [], at = [];
    list.forEach((s, i) => {
      if (i) pts.push(...bends(list[i - 1], s));
      at.push(pts.length);
      pts.push(s);
    });
    const segs = chCurve(pts);
    return list.slice(1).map((b, i) => (streets(list[i], b) ? chStreets(pts.slice(at[i], at[i + 1] + 1)) : segs.slice(at[i], at[i + 1]).flatMap((s, j) => (j ? s.slice(1) : s))));
  };
  const smooth = (R, kind, list) => way(list).forEach((seg, i) => R.edges.push({ a: list[i], b: list[i + 1], kind, seg }));
  let y = 1100;
  // 1. where the places are and where the roads go, from the bottom up
  regions.forEach((R, ri) => {
    const land = (R.land = CH_LANDS[R.id]);
    Object.assign(R, { i: ri, before: regions[ri - 1] || null, ox: land.ox, cx: land.ox + 500, y1: y, org: ri ? y : 250, stops: [], sides: [], edges: [] });
    R.y0 = y = R.org - land.tall;
    let n = 0, last = { x: 0, n: 205 };
    const gateFor = (id) => {
      // a key gate stands before the first lesson that needs a key not needed before
      const keys = [...new Set(chLesson(id).tenses.flatMap((t) => CH_PROG.tenses[t].keys))].filter((k) => !seenKeys.has(k));
      keys.forEach((k) => seenKeys.add(k));
      // The first world has none: both its roads lead through everything the Foundation Key asks for, so a door
      // where they meet could never be shut in front of anyone who gets there. The key is still earned.
      return ri ? keys[keys.length - 1] || null : null;
    };
    const put = (type, id, more) => {
      const p = land.at[id] || [last.x + (last.x > 0 ? -150 : 150), last.n + 190]; // not in the plan: a little further on
      last = { x: p[0], n: p[1] };
      const s = Object.assign({ type, id, x: R.cx + p[0], y: R.org - p[1], R }, more);
      if (id) at[id] = s;
      return s;
    };
    const trunk = (s) => (R.stops.push(s), pieces[pieces.length - 1].push(s), s);
    const lesson = (id) => {
      const gate = n ? gateFor(id) : null;
      n++;
      return trunk(put('lesson', id, { gate: n > 1 ? gate : null }));
    };
    if (!ri) pieces[0].push({ type: 'start', x: R.cx + 70, y: R.org + 345, R });
    if (R.w) {
      const forks = R.w.forks;
      R.w.route.slice(0, R.w.route.indexOf(forks[0].lanes[0][0])).forEach((id) => lesson(id));
      forks.forEach((f, k) => {
        const from = at[f.from], start = last;
        const roads = f.lanes.map((lane, j) => ((last = start), lane.map((id) => {
          const s = put('lesson', id, { gate: gateFor(id), lane: j, fork: k });
          R.stops.push(s);
          return s;
        })));
        const cut = put('lesson', f.cut, { cut: true });
        R.sides.push(cut);
        pieces.push([]);
        const join = trunk(put('lesson', f.then[0], { gate: gateFor(f.then[0]) }));
        n++;
        roads.forEach((road) => smooth(R, 'lane', [from, ...road, join]));
        smooth(R, 'cut', [from, cut, join]);
        f.then.slice(1).forEach((id) => lesson(id));
      });
      trunk(put('boss', `wb3:${R.id}`));
      R.w.offs.forEach(({ from, ids }) => {
        last = { x: (at[from].x - R.cx) * 1.6, n: R.org - at[from].y - 190 };
        const chain = [at[from]].concat(ids.map((id) => put(/^(chest|bonus):/.test(id) ? 'chest' : /^cp3:/.test(id) ? 'boss' : 'lesson', id, { optional: true }))), end = chain[chain.length - 1];
        R.sides.push(...chain.slice(1));
        smooth(R, 'trip', chain);
        // a trip without a destination of its own comes back to the road further on
        if (end.type !== 'lesson') return;
        const on = R.edges.find((e) => e.a === at[from] && (e.kind === 'lane' || e.kind === 'road'));
        if (on) smooth(R, 'back', [end, on.b]);
      });
    } else for (let k = 0; 410 + k * 420 < 1400; k++) trunk(Object.assign(put('way', null), { x: R.cx + 110 * Math.sin(k * 1.3), y: R.org - 410 - k * 420 }));
    R.exit = null;
    // the way into the next region, with its gateway in the middle
    if (ri < regions.length - 1) pieces[pieces.length - 1].push((R.exit = { type: 'pass', x: (R.ox + CH_LANDS[regions[ri + 1].id].ox) / 2 + 500, y: R.y0, R }));
    R.entry = ri ? regions[ri - 1].exit : null;
    // where one area ends and the next begins
    const cuts = land.split.map((l) => chPts(R, l));
    R.areaAt = (x, py) => cuts.filter((l) => {
      let i = 1;
      while (i < l.length - 1 && l[i].x < x) i++;
      return py < l[i - 1].y + ((l[i].y - l[i - 1].y) * Math.min(1, Math.max(0, (x - l[i - 1].x) / (l[i].x - l[i - 1].x))));
    }).length;
    R.areas = (R.w ? land.signs : []).map(([x, n], k) => ({ x: R.cx + x, y: R.org - n, n: k + 1, name: { en: R.theme.areas[k][0], es: R.theme.areas[k][1] } }));
  });
  // the stretch from a gateway belongs to the land it leads into
  pieces.forEach((list) => way(list).forEach((seg, i) => (list[i].type === 'pass' ? list[i + 1] : list[i]).R.edges.push({ a: list[i], b: list[i + 1], kind: 'road', seg })));
  regions.forEach((R) => (R.road = R.edges.flatMap((e) => chAlong(e))));
  return (chAtlasCache = { regions, at, top: regions[regions.length - 1].y0, x0: Math.min(...regions.map((R) => R.ox)), x1: Math.max(...regions.map((R) => R.ox)) + 1000 });
}
// Points along a stretch of road, about as far apart as asked.
export function chAlong(e, gap = 34) {
  let l = 0;
  e.seg.forEach((p, i) => i && (l += Math.hypot(p.x - e.seg[i - 1].x, p.y - e.seg[i - 1].y)));
  const n = Math.max(4, Math.round(l / gap));
  return Array.from({ length: n + 1 }, (_, i) => chAt(e.seg, i / n));
}
// The continent a land belongs to: the coasts of all its lands as one outline.
function chContinent(R) {
  const all = chAtlas().regions;
  let a = R.i, b = R.i;
  if (!R.land.L) return null;
  while (!all[a].land.start) a--;
  while (!all[b].land.end) b++;
  if (all[a].coast) return all[a].coast;
  const list = all.slice(a, b + 1), pts = list.flatMap((q) => chPts(q, q.land.L)).concat(list.flatMap((q) => chPts(q, q.land.R)).reverse());
  return (all[a].coast = Object.assign(chShape(pts, 15, 'coast' + a), { lands: list }));
}
// The shapes of one land, worked out when it is first drawn: islands, lakes, rivers, woods, high ground; and
// what is dry (dry), what is a lake or a river (water), and where the edges run (edge).
export function chGeo(R) {
  if (R.geo) return R.geo;
  const land = R.land, coast = chContinent(R), edge = chNearby(), flow = chNearby();
  // an islet is written as its middle and its size
  const islet = ([x, n, r], i) => Array.from({ length: 9 }, (_, k) => { const t = (k / 9) * Math.PI * 2, w = r * (0.72 + chRnd(R.id + 'islet' + i, k) * 0.55); return { x: R.cx + x + Math.cos(t) * w * 1.15, y: R.org - n + Math.sin(t) * w * 0.85 }; });
  const isles = land.isles.map((p, i) => chShape(p.length === 3 ? islet(p, i) : chPts(R, p), p.length === 3 ? 4 : land.rough || 10, R.id + 'i' + i));
  const forms = land.forms.map((f, i) => {
    const g = Object.assign({}, f), seed = R.id + 'f' + i;
    if (f.p) g.pts = chPts(R, f.p);
    if (/lake|high|wood|zone/.test(f.is)) Object.assign(g, chShape(g.pts, f.is === 'lake' ? 7 : 12, seed, f.hard));
    if (/river|line|rail|ridge/.test(f.is)) (g.line = f.hard || f.is === 'rail' ? g.pts : chWander(g.pts, f.is === 'river' ? 11 : 6, seed)), (g.segs = f.hard ? null : chCurve(g.line)), (g.d = f.hard ? chSeg(chStreets(g.pts)) : chRoad(g.segs));
    if (f.is === 'lake') g.isles = (f.isles || []).map((p, k) => chShape(chPts(R, p), 5, seed + 'i' + k));
    return g;
  });
  const lakes = forms.filter((f) => f.is === 'lake');
  const inside = (p) => p.y < R.y1 + 400 && p.y > R.y0 - 400;
  if (coast) coast.edge.forEach((p, i) => { const q = coast.edge[(i + 1) % coast.edge.length]; if (inside(p)) edge.line([p, q], 0); });
  isles.forEach((s) => edge.line(s.edge, 0, true));
  forms.forEach((f) => {
    if (f.is === 'lake') edge.line(f.edge, 4, true), f.isles.forEach((s) => edge.line(s.edge, 0, true));
    if (f.is === 'river' && !f.current) [edge, flow].forEach((x) => (f.hard ? x.line(f.pts, f.w / 2) : f.segs.forEach((s) => x.line([0, 0.25, 0.5, 0.75, 1].map((t) => chAt(s, t)), f.w / 2))));
    if (f.is === 'high') edge.line(f.edge.map((p) => ({ x: p.x, y: p.y + f.h / 2 })), f.h * 0.4, true);
    if (f.is === 'rail') f.segs.forEach((s) => edge.line([0, 0.33, 0.66].map((t) => chAt(s, t)), 20));
    if (f.is === 'line') f.segs.forEach((s) => edge.line([0, 0.33, 0.66].map((t) => chAt(s, t)), f.w / 2));
    if (f.is === 'gear') for (let r = 40; r < f.r + 20; r += 45) for (let a = 0; a < 6.28; a += 40 / r) edge.add(R.cx + f.x + Math.cos(a) * r, R.org - f.n + Math.sin(a) * r, 24);
    if (f.is === 'dent') for (let r = 20; r < f.r; r += 45) for (let a = 0; a < 6.28; a += 40 / r) edge.add(R.cx + f.x + Math.cos(a) * r, R.org - f.n + Math.sin(a) * r * 0.72, 20);
  });
  return (R.geo = {
    coast, isles, forms, edge,
    dry: (x, y) => (!!coast && coast.has(x, y) && !(chArtOf(R) && y < chArtOf(R).north)) || isles.some((s) => s.has(x, y)),
    water: (x, y) => lakes.some((f) => f.has(x, y) && !f.isles.some((s) => s.has(x, y))) || flow.hit(x, y, 0),
  });
}
const chNextTo = (R, y) => { const all = chAtlas().regions; return [R, ...(R.y1 - y < 700 && all[R.i - 1] ? [all[R.i - 1]] : []), ...(y - R.y0 < 700 && all[R.i + 1] ? [all[R.i + 1]] : [])]; };
export const chAtSea = (R, x, y) => !chNextTo(R, y).some((q) => chGeo(q).dry(x, y)); // also: in space
export const chIsWet = (R, x, y) => chAtSea(R, x, y) || chNextTo(R, y).some((q) => chGeo(q).water(x, y));
// The country at a point: its area.
export const chCountry = (R, x, y) => R.land.areas[Math.min(R.land.areas.length - 1, R.areaAt(x, y))];
export const chRegion = (id) => chAtlas().regions.find((R) => R.id === id);
export const chRegionAt = (y) => chAtlas().regions.find((R) => y >= R.y0 && y < R.y1) || (y >= 0 ? chAtlas().regions[0] : chAtlas().regions[chAtlas().regions.length - 1]);
// How near the neighbouring region is at height y: 0 inside a region, rising to a half at the gateway.
const CH_BLEND = 430;
export function chNeighbour(R, regions, y) {
  const up = regions[R.i + 1], down = regions[R.i - 1];
  if (up && y - R.y0 < CH_BLEND) return { to: up, mix: 0.5 * (1 - (y - R.y0) / CH_BLEND) };
  if (down && R.y1 - y < CH_BLEND) return { to: down, mix: 0.5 * (1 - (R.y1 - y) / CH_BLEND) };
  return { to: R, mix: 0 };
}
// The middle of the land at height y, how far it reaches to both sides, and how much further than an ordinary land.
export function chReach(y) {
  const R = chRegionAt(y), n = chNeighbour(R, chAtlas().regions, y), half = (q) => q.land.wide || CH_WIDTH, both = (a, b) => a * (1 - n.mix) + b * n.mix;
  const reach = both(half(R), half(n.to));
  return { mid: 500 + both(R.ox, n.to.ox), half: reach, more: reach - CH_WIDTH };
}
// Scenery, from large to small: landmarks where the plan wants them, ranges along their lines, woods closely
// planted, small things here and there in patches, and what floats round the land. Everything keeps clear of
// roads, places, signs and shores.
// It is worked out when a region is first drawn, so a new player's map opens without the far worlds.
export const chProps = (R) => R.props || (R.props = chScatter(R, chAtlas().regions));
function chScatter(R, regions) {
  const land = R.land, geo = chGeo(R), cx = R.cx, up = regions[R.i + 1];
  const spots = R.stops.filter((s) => s.id).concat(R.sides), gates = [R.entry, R.exit].filter(Boolean), last = R.stops[R.stops.length - 1];
  const road = chNearby(), out = [], big = [];
  R.road.concat(R.i ? regions[R.i - 1].road.filter((q) => q.y < R.y1 + 300) : [], up ? up.road.filter((q) => q.y > R.y0 - 300) : []).forEach((q) => road.add(q.x, q.y, 0));
  // clear of roads, of places with their names, of the names of areas and gateways; tall: how much stands above the ground
  const free = (px, py, need, tall) =>
    !road.hit(px, py - 4, need + 24) && (tall < 60 || !road.hit(px, py - tall * 0.55, need * 0.55 + 12)) &&
    !spots.some((q) => Math.abs(q.x - px) < need + 60 && py > q.y - 48 && py < q.y + 90 + tall) &&
    !R.areas.some((a) => Math.abs(a.x - px) < need + 114 && py > a.y - 40 && py < a.y + 62 + tall) &&
    !gates.some((g) => Math.abs(g.x - px) < need + 150 && py > g.y - 170 && py < g.y + 60 + tall);
  const size = (sym) => CH_WIDE[sym] || 30, high = (sym, k) => (size(sym) > 60 || /bigtree|tower|keep|mast|crane|factory/.test(sym) ? 100 : 40) * k;
  const put = (sym, px, py, k, need, more) => (out.push(Object.assign({ sym, x: px, y: py, k, need, flip: false }, more)), out[out.length - 1]);
  const apart = (px, py, need, list) => !list.some((o) => Math.abs(o.x - px) < o.need + need && Math.abs(o.y - py) < (o.need + need) * 0.62);
  // tall landmarks on both sides of the gateway form a natural pass into the next region
  if (R.exit)
    up.theme.flank.forEach((sym, k) => {
      const side = k % 2 ? 1 : -1, row = Math.floor(k / 2), x = R.exit.x + side * (285 + row * 170), y = R.exit.y + 40 + row * 30;
      if (!chAtSea(R, x, y) && !chAtSea(R, x + side * 70, y + 20) && !road.hit(x, y, 70)) big.push(put(sym, x, y, 1.15 - row * 0.1, size(sym)));
    });
  // the building behind the boss: the road runs through its gate
  if (land.gate) {
    const [sym, k] = land.gate, e = R.edges.find((x) => x.a === last), y = last.y - 112;
    const q = (e && chAlong(e, 6).find((p) => p.y <= y)) || last;
    big.push(put(sym, q.x, y, k, size(sym) + 45));
  }
  // landmarks, as close to where they are wanted as there is room
  land.set.forEach(([sym, x, n, k = 1], i) => {
    const wx = cx + x, wy = R.org - n, need = size(sym) * k * 0.62, wet = chIsWet(R, wx, wy);
    for (let ring = 0; ring < 7; ring++)
      for (let j = 0; j < (ring ? 10 : 1); j++) {
        const t = (j / 10) * Math.PI * 2, px = wx + Math.cos(t) * ring * 24, py = wy + Math.sin(t) * ring * 20;
        if (!free(px, py, need, high(sym, k)) || !apart(px, py, need * 0.75, big) || chIsWet(R, px, py) !== wet) continue;
        return big.push(put(sym, px, py, k, need, { set: i }));
      }
  });
  let i = 0;
  const rnd = (c) => chRnd(R.id + c, i);
  const draw = (bag, c) => {
    const all = Object.entries(bag), sum = all.reduce((n, x) => n + x[1], 0);
    let v = rnd(c) * sum;
    return (all.find((x) => (v -= x[1]) < 0) || all[0])[0];
  };
  const turn = (sym) => ({ flip: !CH_ONE_WAY.test(sym) && rnd('f') < 0.5 });
  // ranges
  geo.forms.filter((f) => f.is === 'ridge').forEach((f) => {
    const pts = f.segs.flatMap((s) => [0, 0.2, 0.4, 0.6, 0.8].map((t) => chAt(s, t)));
    let walked = 1e9;
    pts.forEach((p, n) => {
      if (n) walked += Math.hypot(p.x - pts[n - 1].x, p.y - pts[n - 1].y);
      const t = n / pts.length, k = f.k[0] + (f.k[1] - f.k[0]) * Math.sin(Math.PI * t);
      if (walked < 138 * k) return;
      walked = 0;
      [[0, 0, 1], [-95, 46, 0.62], [92, 58, 0.55]].forEach(([dx, dy, m]) => {
        i++;
        const sym = f.s[i % f.s.length], z = k * m * (0.9 + rnd('z') * 0.2), x = p.x + (dx + (rnd('x') - 0.5) * 40) * k, y = p.y + (dy + (rnd('y') - 0.5) * 24) * k, need = size(sym) * z * 0.5;
        if (chIsWet(R, x, y) || geo.edge.hit(x, y, need * 0.9) || !free(x, y, need * 1.2, 130 * z) || !apart(x, y, need * 0.4, big.filter((o) => !o.range))) return;
        big.push(put(sym, x, y, z, need, { range: true, flip: rnd('f') < 0.5 }));
      });
    });
  });
  // woods, towns, fields of crystal: closely planted
  const woods = geo.forms.filter((f) => f.is === 'wood');
  woods.forEach((f) => {
    for (let y = f.box.y0, row = 0; y < f.box.y1; y += f.g * 0.72, row++)
      for (let x = f.box.x0 + (row % 2 ? f.g / 2 : 0); x < f.box.x1; x += f.g) {
        i++;
        const j = f.hard ? 0.1 : 0.5, px = x + (rnd('x') - 0.5) * f.g * j, py = y + (rnd('y') - 0.5) * f.g * j;
        if (!f.has(px, py) || chAtSea(R, px, py)) continue;
        const sym = draw(f.bag, 's'), k = 0.88 + rnd('z') * 0.3, need = Math.min(26, size(sym) * 0.5);
        if (geo.edge.hit(px, py, need * 0.7) || !free(px, py, need, /bigtree|kelp|house|cluster/.test(sym) ? 118 : 72) || !apart(px, py, need, big)) continue;
        put(sym, px, py, k, need, Object.assign({ wood: true }, turn(sym)));
      }
  });
  // small things, thick in some places and thin in others
  const thick = (x, y) => {
    const S = 330, a = Math.floor(x / S), b = Math.floor(y / S), u = x / S - a, v = y / S - b, q = (m, n) => chRnd('thick' + R.id, m * 97 + n + 5000), s = (t) => t * t * (3 - 2 * t);
    return (q(a, b) * (1 - s(u)) + q(a + 1, b) * s(u)) * (1 - s(v)) + (q(a, b + 1) * (1 - s(u)) + q(a + 1, b + 1) * s(u)) * s(v);
  };
  const sparse = big.slice();
  for (let G = 86, y = R.y0; y < Math.min(R.y1, R.org + 420); y += G)
    for (let x = cx - 1400; x < cx + 1400; x += G) {
      i++;
      const px = x + rnd('x') * G * 0.9, py = y + rnd('y') * G * 0.9;
      // beyond the last shore the next continent has begun
      const other = geo.dry(px, py) ? null : py < R.org - 1000 ? up : regions[R.i - 1];
      const a = other ? other.land.areas[other === up ? 0 : other.land.areas.length - 1] : chCountry(R, px, py), t = thick(px, py);
      if (rnd('p') > a.full * (t > 0.56 ? 1.7 : t > 0.42 ? 0.8 : 0.22)) continue;
      if (chIsWet(R, px, py) || woods.some((f) => f.has(px, py))) continue;
      const large = rnd('b') < a.often, sym = large ? a.big[Math.floor(rnd('s') * a.big.length)] : draw(a.bag, 's');
      const k = (large ? 0.95 : 0.85) + rnd('z') * 0.35, need = size(sym) * k * (large ? 0.75 : 0.6);
      if (geo.edge.hit(px, py, need + 6) || !free(px, py, need, high(sym, k)) || !apart(px, py, need, sparse)) continue;
      sparse.push(put(sym, px, py, k, need, turn(sym)));
    }
  // round the land
  const space = land.space;
  for (let G = space ? 130 : 215, y = R.y0 + 60; y < Math.min(R.y1, R.org + 700); y += G)
    for (let x = cx - 1550; x < cx + 1550; x += G) {
      i++;
      const px = x + rnd('x') * G * 0.8, py = y + rnd('y') * G * 0.8, sym = draw(land.adrift, 's'), k = 0.75 + rnd('z') * 0.4, need = size(sym) * k;
      if (rnd('p') > (space ? 0.5 : 0.34) || !chAtSea(R, px, py) || chNextTo(R, py).some((q) => chGeo(q).edge.hit(px, py, need + (space ? 90 : 46))) || !free(px, py, need, 60) || !apart(px, py, need, big)) continue;
      big.push(put(sym, px, py, k, need, { sea: true, flip: rnd('f') < 0.5 && sym !== 'ship' }));
    }
  return out.sort((a, b) => a.y - b.y);
}
// Lettering, clocks and light from the right: these are never turned round.
const CH_ONE_WAY = /house|castle|tower|ship|factory|lighthouse|cottage|tavern|windmill|keep|fort|citadel|station|palace|pyramid|elder|adobe|solar|mast|crane|pad/;
