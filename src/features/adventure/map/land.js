// The layers of the land: sea, coasts, ground, roads and scenery.

import { chRnd } from '../../../core/random.js';
import { chCurriculum } from '../rules/lessons.js';
import { chChest } from '../rules/treasure.js';
import { chData } from '../save.js';
import { chArrows } from './arrows.js';
import { chAlong, chAtlas, chAtSea, chCountry, chGeo, chIsWet, chProps, chReach, chRegion } from './atlas.js';
import { chAt, chBlob, chBoxOf, chCurve, chDown, chN, chOp, chProp, chPts, chRoad, chSeg, chWander } from './geometry.js';
import { chPutTogether } from './picture.js';
import { chPlaceKnown, chWalkedTo } from './progress.js';
import { chLife } from './sprites.js';
import { chDiscovered, chWorld } from './state.js';
import { chArt } from './tiles.js';
import { CH_ART, chArtOf, chArtState, chHiddenLand, chRoadName } from './world-pictures.js';

// How far past the end of a land the mist begins and closes; beside a painted world at once, so that nothing of the next
// one is seen until it opens. (A drawn land reaches a little further down than a painted one.)
const CH_MIST = { from: 520, full: 1750 }, CH_MIST_PAINTED = { from: 40, full: 740 }, CH_MIST_AFTER = { from: -360, full: 340 };
export const chMistOver = (R) => (chArtOf(R) ? CH_MIST_PAINTED : chHiddenLand(R) ? CH_MIST_AFTER : CH_MIST);
// Has the land painted, unless it is painted just so already.
export function chDrawLand() {
  const A = chAtlas(), S = chWorld.state;
  chLife.set(A.regions.slice(0, S.open + 1));
  chLoadArt();
  // The picture depends on how far the learner is: walked roads, open side paths, land discovered.
  const at = (x) => (x.state || '-')[0];
  const key = JSON.stringify([S.shown, S.open, A.regions.map((R) => (chArtOf(R) ? 1 : 0)).join(''), chCurriculum().order.map((id) => at(S.st[id])).join(''), Object.values(S.bosses).map((b) => (b.defeated ? 'd' : b.appears ? 'a' : '-')).join(''), A.regions.map((R) => (R.w && S.info[R.id].unlocked ? 1 : 0)).join(''), Object.keys(chData.chests).join()]);
  chArt.set(key, () => chArtLayers(S), chWorld.bounds.y0 - 900, 1900);
}
export function chLoadArt() {
  const open = chDiscovered().open;
  Object.keys(CH_ART).forEach((id) => {
    if (chArtState[id] || chRegion(id).i > open) return; // nothing of a world that is still behind the clouds
    chArtState[id] = 'loading';
    const art = CH_ART[id], R = chRegion(id);
    const load = (src) => new Promise((done, fail) => { const img = new Image(); img.onload = () => done(img); img.onerror = fail; img.src = src; });
    Promise.all([art.src, ...art.bridges.map((b) => b.src)].map(load)).then(([land, ...bridges]) => {
      const c = chPutTogether(art, R.stops.concat(R.sides).filter((s) => s.id && !s.id.startsWith('bonus:')), land, bridges, Object.fromEntries(R.edges.map((e) => [chRoadName(e), e.kind])));
      return window.createImageBitmap ? createImageBitmap(c) : c;
    }).then((b) => {
      chArtState[id] = 'ready';
      chArt.picture(id, b);
      chLife.tick(true);
    }).catch(() => {
      chArtState[id] = 'failed';
      if (chWorld.state) chDrawLand();
    });
  });
}
// The land ends in mist on both sides, along an uneven edge that follows the journey.
function chShores() {
  const A = chAtlas(), out = [];
  [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]].forEach(([side, layer]) => {
    const pts = [];
    for (let y = 3120; y > A.top - 3000; y -= 260) {
      const wob = Math.sin(y / 610 + side) * 170 + Math.sin(y / 233 + layer + side * 2) * 90 + (chRnd('sh' + side, Math.round(y / 260)) - 0.5) * 220;
      const { mid, half } = chReach(y);
      pts.push({ x: mid + side * (half + layer * 190 + wob), y });
    }
    // the same curve in stretches, so a tile only draws the part it shows
    const curve = chCurve(pts);
    // (the first land in one stretch: where two meet, a line would show on its dark sea)
    for (let n = 0, size = 24; n < curve.length; n += size, size = 6) {
      const part = curve.slice(n, n + size), from = part[0][0], to = part[part.length - 1][3];
      out.push({ x0: -9e4, x1: 9e4, y0: to.y - 60, y1: from.y + 60, svg: `<path d="${chRoad(part)}V${chN(to.y - 0.5)}H${side * 40000}V${chN(from.y + 0.5)}H${chN(from.x)}Z" fill="#e4ecf1" opacity="${[0.45, 0.6, 1][layer]}"/>` });
    }
  });
  // Below the start and above the last land the ground fades out under a bank of clouds, like the sides.
  const bank = (id, from, to) => {
    const up = to < from, clouds = [];
    for (let row = 0; row < 3; row++)
      for (let i = -9; i <= 9; i++) clouds.push([500 + i * 250 + chRnd(id + row, i + 10) * 170, from + (to - from) * (0.3 + row * 0.3 + chRnd(id + 'y' + row, i + 10) * 0.14), 1 + chRnd(id + 'k' + row, i + 10) * 0.8, [0.6, 0.8, 0.95][row]]);
    return { y0: Math.min(from, to) - (up ? 9e4 : 200), y1: Math.max(from, to) + (up ? 200 : 9e4), bank: { from, to, clouds } };
  };
  return [{ y0: -9e4, y1: 9e4, items: chArt.ready(out) }, bank('foot', ...((chArtOf(A.regions[0]) || {}).foot || [1050, 1650])), bank('head', A.top + 500, A.top - 100)];
}
function chArtLayers(S) {
  const A = chAtlas(), all = A.regions.slice(0, Math.min(A.regions.length, S.shown + 2)), o = [];
  const add = (box, ops, clip) => o.push(Object.assign({}, box, { ops: [].concat(ops) }, clip ? { clip } : {}));
  // colours that change from land to land, as one gradient
  const grad = (lands, colour) => {
    const from = lands[0].y1 + 700, to = lands[lands.length - 1].y0 - 700, stops = [];
    lands.forEach((R) => colour(R).forEach(([y, c]) => stops.push([Math.min(1, Math.max(0, (from - y) / (from - to))), c])));
    return { from, to, stops };
  };
  const both = (R, c) => [[R.y1 - 130, c], [R.y0 + 130, c]];
  const sea = grad(A.regions, (R) => { const c = (chArtOf(R) || R.land).sea; return [[R.y1 - 200, c[0]], [(R.y1 + R.y0) / 2, c[1]], [R.y0 + 200, c[2]]]; });
  // the sea itself: deeper places, waves, stars
  all.forEach((R) => {
    const rnd = (c, i) => chRnd(R.id + c, i), tall = Math.min(R.y1, R.org + 900) - R.y0;
    for (let i = 0; i < tall / 170 && !chArtOf(R); i++) {
      const x = R.cx - 1700 + rnd('dx', i) * 3400, y = R.y0 + rnd('dy', i) * tall, w = 180 + rnd('dw', i) * 260, h = w * 0.5;
      add({ x0: x - w * 1.3, x1: x + w * 1.3, y0: y - h * 1.3, y1: y + h * 1.3 }, chOp(chBlob(x, y, w, R.id + 'd' + i, h), { fill: i % 2 ? '#ffffff' : '#0a2a44', a: 0.07 }));
    }
    const n = Math.round(tall / (R.land.space ? 12 : 22));
    for (let i = 0; i < n; i++) {
      const x = R.cx - 1650 + rnd('wx', i) * 3300, y = R.y0 + rnd('wy', i) * tall, r = 1.5 + rnd('wr', i) * 3.5;
      if (chArtOf(R)) add({ x0: x - 40, x1: x + 60, y0: y - 6, y1: y + 6 }, chOp(`M${Math.round(x)} ${Math.round(y)}h${12 + 12 * Math.round(r)}`, { stroke: '#0a63c4', w: 6, cap: 'butt', a: 0.7 }));
      else if (R.land.space) add({ x0: x - 6, x1: x + 6, y0: y - 6, y1: y + 6 }, chOp(`M${chN(x - r)} ${chN(y)}a${chN(r)} ${chN(r)} 0 1 0 ${chN(r * 2)} 0a${chN(r)} ${chN(r)} 0 1 0 ${chN(-r * 2)} 0Z`, { fill: '#fff', a: 0.35 + rnd('wa', i) * 0.6 }));
      else add({ x0: x - 6, x1: x + 54, y0: y - 12, y1: y + 12 }, chOp(`M${chN(x)} ${chN(y)}q12 -9 24 0t24 0`, { stroke: '#fff', w: 4, a: R.land.under ? 0.2 : 0.5 }));
    }
  });
  // every piece of land: continents once, islands one by one; a painted world brings its own
  const masses = [], drawn = all.filter((R) => !chArtOf(R));
  drawn.forEach((R) => {
    const geo = chGeo(R);
    if (geo.coast && !masses.some((m) => m.shape === geo.coast)) masses.push({ shape: geo.coast, lands: geo.coast.lands });
    geo.isles.forEach((shape) => masses.push({ shape, lands: [R], ground: chCountry(R, (shape.box.x0 + shape.box.x1) / 2, (shape.box.y0 + shape.box.y1) / 2).ground }));
  });
  // a coast is drawn in stretches, so a tile only draws its own
  const coast = (m, ops, wide, clip) => {
    const step = m.lands.length > 1 || m.shape.segs.length > 60 ? 9 : 99; // an island in one piece
    for (let i = 0; i < m.shape.segs.length; i += step) {
      const part = m.shape.segs.slice(i, i + step);
      add(chBoxOf(part.flat(), wide), ops.map((x) => chOp(chRoad(part) + (step === 99 ? 'Z' : ''), x)), clip);
    }
  };
  const tint = (m, k) => (m.lands.length > 1 ? grad(m.lands, (R) => both(R, [].concat(R.land[k]).pop())) : [].concat(m.lands[0].land[k]).pop());
  masses.filter((m) => m.lands.length > 1 || m.shape === chGeo(m.lands[0]).coast).forEach((m) => coast(m, [{ stroke: tint(m, 'shoal'), w: 190, a: 0.3, cap: 'butt' }, { stroke: tint(m, 'shoal'), w: 110, a: 0.55, cap: 'butt' }], 100));
  // round the islands of a land it is one shape, so that it doesn't grow darker where two of them are close
  drawn.forEach((R) => {
    const isles = chGeo(R).isles, d = isles.map((s) => s.d).join('');
    if (d) add(chBoxOf(isles.flatMap((s) => s.edge), 100), [[190, 0.3], [110, 0.55]].map(([w, a]) => chOp(d, { stroke: R.land.shoal, w, a })));
  });
  masses.forEach((m) => !m.lands[0].land.space && coast(m, [{ stroke: '#fff', w: 26, a: 0.75, m: chDown(6) }], 24));
  masses.forEach((m) => {
    const drop = Math.max(...m.lands.map((R) => R.land.drop)), box = Object.assign({}, m.shape.box, { y1: m.shape.box.y1 + drop + 4 }), low = tint(m, 'cliff'), mid = m.lands.length > 1 ? grad(m.lands, (R) => both(R, R.land.cliff[0])) : m.lands[0].land.cliff[0];
    add(box, [chOp(m.shape.d, { fill: low, m: chDown(drop) }), chOp(m.shape.d, { fill: low, m: chDown(drop * 0.72) }), chOp(m.shape.d, { fill: mid, m: chDown(drop * 0.5) }), chOp(m.shape.d, { fill: mid, m: chDown(drop * 0.25) }), chOp(m.shape.d, { fill: m.ground || grad(m.lands, (R) => both(R, R.land.areas[0].ground)) })]);
  });
  // the areas of each land, from south to north, with soft uneven borders
  const clipOf = (R) => { const g = chGeo(R); return (g.coast ? g.coast.d : '') + g.isles.map((s) => s.d).join(''); };
  drawn.forEach((R) => {
    const land = R.land, clip = clipOf(R), next = R.exit && !land.end ? A.regions[R.i + 1].land : null, top = R.y0 - (next ? 320 : 700);
    land.split.forEach((l, k) => {
      const line = chCurve(chWander(chPts(R, l), 20, R.id + 's' + k)), a = land.areas[k + 1], d = chRoad(line), end = line[line.length - 1][3];
      const fill = k === land.split.length - 1 && next && next.L ? { from: R.y0 + 420, to: R.y0 - 260, stops: [[0, a.ground], [1, next.areas[0].ground]] } : a.ground;
      const box = chBoxOf(line.flat(), 80);
      add(box, [chOp(d, { stroke: a.ground, w: 130, a: 0.3 }), chOp(d, { stroke: a.ground, w: 66, a: 0.4 })], clip);
      add(Object.assign({}, box, { y0: top }), chOp(`${d}L${chN(end.x)} ${chN(top)}L${chN(line[0][0].x)} ${chN(top)}Z`, { fill }), clip);
    });
  });
  // beaches lie on top, along the inside of the coast
  masses.forEach((m) => coast(m, [{ stroke: tint(m, 'shore'), w: m.lands[0].land.L ? 46 : 62 }, { stroke: '#fff', w: 7, a: 0.45 }], 36, m.shape.d));
  return [{ y0: -9e4, y1: 9e4, ground: sea }, { y0: -9e4, y1: 9e4, items: o }, ...A.regions.slice(0, S.shown + 1).reverse().map((R) => ({ y0: R.y0 - 700, y1: R.y1 + 700 + (chArtOf(R) ? 700 : 0), items: chRegionArt(R, S) })), ...chShores()];
}
// Water, cliffs, woods and what else the plan of a land has, as shapes for the picture.
function chFormArt(R, f, add) {
  const land = R.land, geo = chGeo(R), dry = [geo.coast ? geo.coast.d : '', ...geo.isles.map((s) => s.d)].join('');
  const lines = (ops, wide, clip) => {
    add(chBoxOf(f.segs ? f.segs.flat() : f.pts, wide), ops.map((x) => chOp(f.d, x)), clip);
  };
  const under = (p) => chCountry(R, p.x, p.y);
  if (f.is === 'wood' || f.is === 'zone') add(chBoxOf(f.edge, 30), [chOp(f.d, { stroke: f.floor || f.c, w: 44, a: 0.35 }), chOp(f.d, { fill: f.floor || f.c, a: 0.92 })], dry);
  if (f.is === 'river') {
    if (f.current) lines([{ stroke: f.c, w: f.w + 34, a: 0.3 }, { stroke: f.c, w: f.w, a: 0.5 }, { stroke: '#fff', w: 7, a: 0.7, dash: [60, 70] }], f.w);
    else if (f.lava) lines([{ stroke: '#4a3d38', w: f.w + 26 }, { stroke: f.c, w: f.w }, { stroke: '#ffb53f', w: f.w * 0.36, dash: [60, 52] }], f.w, dry);
    else if (f.void) lines([{ stroke: land.shore, w: f.w + 14 }, { stroke: land.cliff[0], w: f.w }], f.w, dry), lines([{ stroke: land.cliff[1], w: f.w - 10, m: chDown(5) }, { stroke: f.c, w: f.w - 34, m: chDown(14) }], f.w, dry);
    else lines([...(f.bank ? [{ stroke: f.bank, w: f.w + 120, a: 0.45 }, { stroke: f.bank, w: f.w + 78 }] : []), { stroke: f.bank ? '#7fa552' : land.shore, w: f.w + 16 }, { stroke: '#00000022', w: f.w + 2 }, { stroke: f.c, w: f.w - 2, m: chDown(4) }, { stroke: '#fff', w: 5, a: 0.4, dash: [34, 66] }], f.w + 60, dry);
  }
  if (f.is === 'lake') {
    const box = chBoxOf(f.edge, 70), inner = f.lava ? '#4a3d38' : f.void ? land.cliff[0] : f.bank ? '#7fa552' : '#a8895c';
    add(box, [...(f.bank ? [chOp(f.d, { stroke: f.bank, w: 110, a: 0.45 }), chOp(f.d, { stroke: f.bank, w: 70 })] : []), chOp(f.d, { stroke: f.lava ? '#5b4c46' : land.shore, w: f.void ? 12 : 22 }), chOp(f.d, { fill: inner })]);
    add(box, [chOp(f.d, { fill: f.c, m: chDown(f.void ? 24 : 12) }), ...(f.void ? [] : [chOp(f.d, { stroke: f.lava ? '#ffb53f' : '#fff', w: 7, a: f.lava ? 0.8 : 0.45, m: chDown(14) })])], f.d);
    if (!f.void)
      for (let i = 0; i < 40; i++) {
        const x = f.box.x0 + chRnd(R.id + f.x + 'l', i) * (f.box.x1 - f.box.x0), y = f.box.y0 + chRnd(R.id + 'm', i) * (f.box.y1 - f.box.y0);
        if (![[-26, 0], [60, 0], [0, -34], [0, 12]].every(([dx, dy]) => f.has(x + dx, y + dy)) || f.isles.some((s) => s.has(x, y) || s.has(x + 40, y))) continue;
        add({ x0: x - 40, x1: x + 60, y0: y - 30, y1: y + 30 }, f.lava ? chOp(chBlob(x, y, 24, R.id + i, 10), { fill: '#ffb53f' }) : chOp(`M${chN(x)} ${chN(y)}q10 -8 20 0t20 0`, { stroke: '#fff', w: 4, a: 0.55 }));
      }
    f.isles.forEach((s) => {
      const g = f.lava ? '#75645d' : under({ x: (s.box.x0 + s.box.x1) / 2, y: (s.box.y0 + s.box.y1) / 2 }).ground;
      add(chBoxOf(s.edge, 34), [chOp(s.d, { stroke: f.lava ? '#ffb53f' : land.shoal, w: 26, a: 0.6 }), chOp(s.d, { fill: f.lava ? '#3f3430' : land.cliff[1], m: chDown(14) }), chOp(s.d, { fill: g }), chOp(s.d, { stroke: f.lava ? '#5b4c46' : land.shore, w: 9 })]);
    });
  }
  if (f.is === 'high') {
    const face = [], n = f.edge.length;
    f.edge.forEach((p, i) => {
      const q = f.edge[(i + 1) % n], m = Math.max(1, Math.round(Math.hypot(q.x - p.x, q.y - p.y) / 21));
      for (let k = 0; k < m; k++) {
        const x = p.x + ((q.x - p.x) * k) / m, y = p.y + ((q.y - p.y) * k) / m;
        if (!f.has(x, y + 9) && f.has(x, y - 9)) face.push(`M${chN(x)} ${chN(y + 6)}V${chN(y + f.h * (0.55 + 0.4 * chRnd(R.id + 'k', i * 9 + k)))}`);
      }
    });
    add(Object.assign(chBoxOf(f.edge, 14), { y1: f.box.y1 + f.h + 30 }), [chOp(f.d, { fill: '#000', a: 0.12, m: chDown(f.h + 14, 10) }), ...[1, 0.75, 0.5, 0.25].map((t) => chOp(f.d, { fill: f.side, m: chDown(f.h * t) })), ...(face.length ? [chOp(face.join(''), { stroke: '#000', w: 4, a: 0.16 })] : []), chOp(f.d, { fill: f.top }), chOp(f.d, { stroke: '#fff', w: 5, a: 0.4 })]);
  }
  if (f.is === 'gear') {
    const x = R.cx + f.x, y = R.org - f.n, pt = (r, a) => `${chN(x + Math.cos(a) * r)} ${chN(y + Math.sin(a) * r)}`, T = 12, teeth = [];
    for (let i = 0; i < T; i++) [[0.86, -0.3], [1, -0.17], [1, 0.17], [0.86, 0.3]].forEach(([r, a]) => teeth.push(pt(f.r * r, ((i + a) / T) * Math.PI * 2)));
    const ring = (r) => `M${chN(x - r)} ${chN(y)}a${chN(r)} ${chN(r)} 0 1 0 ${chN(r * 2)} 0a${chN(r)} ${chN(r)} 0 1 0 ${chN(-r * 2)} 0Z`, body = `M${teeth.join('L')}Z`;
    const holes = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i + 0.5) * (Math.PI / 3), q = (r, da) => pt(f.r * r, a + da); return `M${q(0.36, -0.3)}L${q(0.66, -0.4)}A${chN(f.r * 0.66)} ${chN(f.r * 0.66)} 0 0 1 ${q(0.66, 0.4)}L${q(0.36, 0.3)}Z`; }).join('');
    add({ x0: x - f.r - 20, x1: x + f.r + 20, y0: y - f.r - 20, y1: y + f.r + 60 }, [chOp(body, { fill: '#000', a: 0.14, m: chDown(48, 10) }), chOp(body, { fill: '#6b4a2c', m: chDown(34) }), chOp(body, { fill: '#7d5733', m: chDown(17) }), chOp(body, { fill: '#c08a4b' }), chOp(ring(f.r * 0.8), { fill: '#cf9c5b' }), chOp(holes, { fill: '#7d5733' }), chOp(holes, { fill: '#a58d70', m: chDown(9), a: 0.9 }), chOp(ring(f.r * 0.27), { fill: '#a9742f' }), chOp(ring(f.r * 0.2), { fill: '#e0b173' })]);
  }
  if (f.is === 'dent') {
    const x = R.cx + f.x, y = R.org - f.n, oval = (r, dy) => `M${chN(x - r)} ${chN(y + dy)}a${chN(r)} ${chN(r * 0.72)} 0 1 0 ${chN(r * 2)} 0a${chN(r)} ${chN(r * 0.72)} 0 1 0 ${chN(-r * 2)} 0Z`;
    add({ x0: x - f.r - 10, x1: x + f.r + 10, y0: y - f.r, y1: y + f.r }, [chOp(oval(f.r, 0), { fill: land.shore }), chOp(oval(f.r * 0.9, 4), { fill: f.c[2] }), chOp(oval(f.r * 0.84, 14), { fill: f.c[1] }), chOp(oval(f.r * 0.62, 24), { fill: f.c[0] })]);
  }
  if (f.is === 'line') lines([{ stroke: '#000', w: f.w, a: 0.15, m: chDown(12, 5) }, { stroke: f.c[0], w: f.w }, { stroke: f.c[1], w: f.w * 0.6, m: chDown(-f.w * 0.12) }], f.w + 20);
}
// A painted world: its picture, and the arrows on its paths.
function chPictureArt(R, S) {
  const art = chArtOf(R), w = art.w * art.s, h = art.h * art.s;
  return [{ pic: R.id, x: art.x, y: art.y, w, h, x0: art.x, x1: art.x + w, y0: art.y, y1: art.y + h }, ...chArrows(R, S)];
}
// What a region looks like, as parts for the picture. Each says where it lies, so a tile draws only its own.
function chRegionArt(R, S) {
  if (chArtOf(R)) return chPictureArt(R, S);
  const land = R.land, geo = chGeo(R), th = R.theme, o = [], props = chProps(R);
  const part = (svg, y0, y1, x0 = -9e4, x1 = 9e4) => o.push({ y0, y1, x0, x1, svg });
  const add = (box, ops, clip) => o.push({ x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1, ops: [].concat(ops), ...(clip ? { clip } : {}) });
  // patches of ground, only where they lie wholly on land
  for (let i = 0; i < (R.y1 - R.y0) / 48; i++) {
    const x = R.cx - 1050 + chRnd(R.id + 'g', i) * 2100, y = R.y0 + chRnd(R.id + 'gy', i) * (Math.min(R.y1, R.org + 250) - R.y0), w = 70 + chRnd(R.id + 'h', i) * 120, h = w * (0.45 + chRnd(R.id + 'j', i) * 0.25), k = R.areaAt(x, y);
    if ([[0, 0], [w, 0], [-w, 0], [0, h], [0, -h], [w * 0.7, h * 0.7], [-w * 0.7, h * 0.7], [w * 0.7, -h * 0.7], [-w * 0.7, -h * 0.7]].every(([dx, dy]) => R.areaAt(x + dx * 1.15, y + dy * 1.15) === k && !chAtSea(R, x + dx * 1.3, y + dy * 1.3)))
      add({ x0: x - w * 1.4, x1: x + w * 1.4, y0: y - h * 1.4, y1: y + h * 1.4 }, chOp(chBlob(x, y, w, R.id + 'b' + i, h), { fill: land.areas[Math.min(k, land.areas.length - 1)].patch, a: 0.75 }));
  }
  const flat = (f) => f.is === 'wood' || f.is === 'zone';
  geo.forms.filter(flat).concat(geo.forms.filter((f) => !flat(f) && f.is !== 'rail')).forEach((f) => chFormArt(R, f, add));
  // roads: the trips first, then the shortcuts, the roads of the forks and the main road on top
  const box = (seg, m) => chBoxOf(seg, m);
  const known = (q) => chPlaceKnown(R, S, q), walked = (q) => chWalkedTo(R, S, q);
  const cut = chArtOf(R.before); // from a painted world no road leads into the next
  const seen = R.edges.filter((e) => known(e.a) && known(e.b) && !(cut && e.a.type === 'pass'));
  const draw = (e, svg, m) => { const b = box(e.seg, m); part(svg, b.y0, b.y1, b.x0, b.x1); };
  // where a road runs over water, over lava or over nothing at all, it needs a bridge
  const spans = (e) => {
    if (e.spans) return e.spans;
    const pts = chAlong(e, 13), wet = pts.map((p) => chIsWet(R, p.x, p.y)), out = [];
    wet.forEach((w, i) => {
      if (!w || wet[i - 1]) return;
      let j = i;
      while (wet[j + 1]) j++;
      const from = Math.max(0, i - 2), last = out[out.length - 1];
      if (last && last.j >= from - 2) last.j = Math.min(pts.length - 1, j + 2);
      else out.push({ i: from, j: Math.min(pts.length - 1, j + 2) });
    });
    return (e.spans = out.map(({ i, j }) => pts.slice(i, j + 1)));
  };
  const deck = land.deck || ['#6d4a26', '#c1935e', '#94683b'];
  const bridge = (e, w) => spans(e).forEach((pts) => {
    const d = `M${pts.map((p) => `${chN(p.x)} ${chN(p.y)}`).join('L')}`, flat = { cap: 'butt' };
    add(chBoxOf(pts, 50), [chOp(d, { stroke: '#000', w, a: 0.16, m: chDown(16, 5), ...flat }), chOp(d, { stroke: deck[0], w: w + 12, ...flat }), chOp(d, { stroke: deck[1], w, ...flat }), chOp(d, { stroke: deck[2], w, dash: [3.5, 12], ...flat })]);
  });
  const trips = seen.filter((e) => e.kind === 'trip' || e.kind === 'back'), cuts = seen.filter((e) => e.kind === 'cut'), main = seen.filter((e) => e.kind === 'road' || e.kind === 'lane');
  trips.forEach((e) => {
    const open = e.b.type === 'lesson' ? S.st[e.b.id].state !== 'locked' : e.b.type === 'chest' ? chChest(e.b.id).open : S.bosses[e.b.id].appears;
    draw(e, `<path class="ch-lane${(e.kind === 'back' ? walked(e.a) : open) ? ' is-open' : ''}" d="${chSeg(e.seg)}"/>`, 16);
  });
  cuts.forEach((e) => {
    const open = e.a.cut ? walked(e.a) : S.st[e.b.id].state !== 'locked', d = chSeg(e.seg);
    if (land.stones) return draw(e, `<path d="${d}" fill="none" stroke="#7d8a92" stroke-width="40" stroke-linecap="round" stroke-dasharray="0.1 50"/><path d="${d}" fill="none" stroke="${open ? '#f4f1e6' : '#b9c2c5'}" stroke-width="30" stroke-linecap="round" stroke-dasharray="0.1 50"/>`, 30); // stones in the water
    draw(e, `<path d="${d}" fill="none" stroke="${th.edge}" stroke-width="25" stroke-linecap="round" stroke-opacity="0.75"/>`, 26);
    bridge(e, 26);
    draw(e, `<path class="ch-cutroad${open ? ' is-open' : ''}" d="${d}"/>`, 26);
  });
  const line = (e, stroke, w) => draw(e, `<path d="${chSeg(e.seg)}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, 30);
  main.forEach((e) => line(e, th.edge, 42));
  main.forEach((e) => line(e, th.path, 32));
  main.forEach((e) => bridge(e, 38));
  main.forEach((e) => {
    const done = walked(e.a), n = Math.max(2, Math.round(chAlong(e).length / 5));
    if (done) draw(e, `<path d="${chSeg(e.seg)}" class="ch-walked"/>`, 20);
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), a = chAt(e.seg, t), b = chAt(e.seg, Math.min(1, t + 0.02));
      part(`<path class="ch-arrow${done ? ' is-done' : ''}" d="M-6 -8L6 0L-6 8" transform="translate(${chN(a.x)} ${chN(a.y)}) rotate(${((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toFixed(0)})"/>`, a.y - 14, a.y + 14, a.x - 14, a.x + 14);
    }
  });
  // a railway runs over the roads it crosses
  geo.forms.filter((f) => f.is === 'rail').forEach((f) => part(`<path d="${f.d}" fill="none" stroke="#a8916c" stroke-width="44" opacity="0.8"/><path d="${f.d}" fill="none" stroke="#6b4a2c" stroke-width="38" stroke-dasharray="9 15"/><path d="${f.d}" fill="none" stroke="#50565f" stroke-width="25"/><path d="${f.d}" fill="none" stroke="#b9a27c" stroke-width="15"/><path d="${f.d}" fill="none" stroke="#6b4a2c" stroke-width="15" stroke-dasharray="9 15"/>`, chBoxOf(f.pts, 60).y0, chBoxOf(f.pts, 60).y1));
  // scenery
  props.forEach((p) => o.push(chProp(p)));
  return chArt.ready(o);
}
