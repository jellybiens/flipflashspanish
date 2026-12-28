// The figures of the ship, from the side. Everyone has the same joints; what they wear and what head they have makes the difference.
// They look to the right; flip turns them. x, y: between the feet.
import { C, blob, limb, more, oval, poly, shape } from '../_boss-demos/pix.js';

more({ sea1: '#123a5c', sea2: '#1d5f86', sea3: '#2f8fb0', sea4: '#6cc6cf', foam: '#d8f3ec', sky1: '#4f9fd8', sky2: '#8fcdea', sky3: '#cfeef0', sand: '#ecd59a', aq1: '#1c4a52', aq2: '#2f7a7a', aq3: '#4fae9e', aq4: '#9be0c4', cor1: '#8a2f3c', cor2: '#d8584a', cor3: '#f59a72', weed: '#3f6a3a', weed2: '#6f9a4a', cloth: '#f3ead2', cloth2: '#c9b998', navy: '#26305c', navy2: '#3d4f8c' });

// ---- poses: [upper, lower] for arms and legs, from straight down; more is forward. lean: the back ----
const P = (lean, aF, aB, lF, lB, head = 0) => [lean, ...aF, ...aB, ...lF, ...lB, head];
const wave = Math.sin;
export const POSES = {
  idle: (t) => P(0.03 + wave(t * 2.3) * 0.015, [0.3 + wave(t * 2.3) * 0.05, 0.6], [-0.25, 0.5], [0.13, 0.08], [-0.13, 0.08], wave(t * 2.3) * 0.03),
  walk: (t) => { const a = t * 8.5; return P(0.07, [-0.55 * wave(a), 0.45], [0.55 * wave(a), 0.45], [0.5 * wave(a), 0.12 + 0.7 * Math.max(0, wave(a + 1.9))], [-0.5 * wave(a), 0.12 + 0.7 * Math.max(0, -wave(a + 1.9))]); },
  run: (t) => { const a = t * 13; return P(0.24, [-1.1 * wave(a), 1.3], [1.1 * wave(a), 1.3], [0.95 * wave(a) + 0.15, 0.25 + 1.25 * Math.max(0, wave(a + 2))], [-0.95 * wave(a) + 0.15, 0.25 + 1.25 * Math.max(0, -wave(a + 2))]); },
  jump: () => P(0.18, [2.1, 0.4], [-1.1, 0.4], [1.2, 1.1], [-0.5, 1.1]),
  fall: (t) => P(-0.1, [2.7 + wave(t * 20) * 0.3, 0.4], [2.2 - wave(t * 20) * 0.3, 0.5], [0.7, 0.6], [-0.3, 0.7], -0.2),
  hang: () => P(0, [3.05, 0.1], [2.95, 0.15], [0.45, 0.5], [-0.1, 0.8]),
  climb: (t) => P(0.3, [2.4 + wave(t * 9) * 0.3, 0.7], [2.1 - wave(t * 9) * 0.3, 0.9], [1.3 + wave(t * 9) * 0.3, 1.7], [0.2, 0.9]),
  up: () => P(-0.2, [3.2, 0.7], [-0.6, 0.7], [0.4, 0.2], [-0.35, 0.3]),
  cut: () => P(0.38, [1.15, 0], [-0.9, 0.6], [0.75, 0.35], [-0.7, 0.15]),
  cutUp: () => P(0.1, [2.3, 0.1], [-0.7, 0.5], [0.4, 0.2], [-0.45, 0.2]),
  ready: (t) => P(0.02, [-0.35, 1.25 + wave(t * 6) * 0.08], [-0.3, 0.7], [0.32, 0.12], [-0.32, 0.12]),
  aim: () => P(-0.05, [1.57, 0], [-0.4, 1.2], [0.35, 0.15], [-0.35, 0.12]),
  back: () => P(-0.28, [-2.5, 0.5], [0.9, 0.5], [0.35, 0.2], [-0.4, 0.3]),
  throw: () => P(0.35, [1.3, 0.1], [-0.9, 0.5], [0.6, 0.25], [-0.6, 0.2]),
  ears: (t) => P(0.12 + wave(t * 22) * 0.02, [2.35, 2.25], [2.2, 2.3], [0.3, 0.5], [-0.1, 0.5], 0.12),
  kick: () => P(-0.62, [0.9, 1.2], [-1.4, 0.5], [1.85, 0.03], [-0.02, 0.12]),
  tuck: () => P(0.3, [1.2, 1.5], [0.9, 1.6], [1.4, 1.9], [0.7, 1.7]),
  hurt: () => P(-0.42, [1.7, 0.6], [2, 0.5], [0.65, 0.2], [-0.05, 0.6], -0.2),
  lie: () => P(0, [0.7, 0.3], [-0.8, 0.2], [0.18, 0.2], [-0.1, 0.1]),
  rise: () => P(0.55, [0.9, 0.4], [0.2, 0.5], [1.35, 1.6], [0.1, 1.5]),
  sway: (t) => P(wave(t * 3) * 0.12, [1.35 + wave(t * 3) * 0.1, 0.15], [1.2 + wave(t * 3) * 0.1, 0.2], [0.3 * wave(t * 5), 0.25], [-0.3 * wave(t * 5), 0.25], wave(t * 3) * 0.12),
  cling: (t) => P(0.16, [1.75, 0.45], [1.45, 0.6 + wave(t * 25) * 0.05], [0.5, 0.7], [-0.3, 0.5], 0.15),
  win: () => P(-0.08, [2.75, 0.15], [-0.5, 1.4], [0.3, 0.1], [-0.3, 0.1], -0.1),
  laugh: (t) => P(-0.16 + wave(t * 16) * 0.05, [0.7, 1.9], [0.6, 1.9], [0.25, 0.1], [-0.25, 0.1], -0.25 + wave(t * 16) * 0.05),
  handsup: (t) => P(-0.15, [2.7 + wave(t * 14) * 0.08, 0.2], [2.5, 0.3], [0.3, 0.15], [-0.25, 0.2]),
  hops: (t) => P(0.12, [0.7 + wave(t * 9) * 0.3, 0.9], [0.5 - wave(t * 9) * 0.3, 0.9], [0.45, 0.8 + wave(t * 9) * 0.25], [-0.1, 0.8 + wave(t * 9) * 0.25]),
};
// goes from one pose to the next, not at once
export function pose(f, t, dt) {
  const to = POSES[f.pose](t + (f.no || 0) * 0.7);
  if (!f.cur) return (f.cur = to);
  const k = Math.min(1, dt * (f.quick || 17));
  return (f.cur = f.cur.map((v, i) => v + (to[i] - v) * k));
}
const tip = (p, a, l) => [p[0] + Math.sin(a) * l, p[1] + Math.cos(a) * l];

export function person(c, f, look, t) {
  if (f.hidden) return;
  const [lean, a1, a2, b1, b2, l1, l2, m1, m2, nod] = f.cur || POSES.idle(t), k = look.thick || 1, hip = [0, 0];
  const legs = [[l1, l2], [m1, m2]].map(([u, v]) => { const knee = tip(hip, u, 13), foot = tip(knee, u - v, 12); return { knee, foot, a: u - v }; });
  const low = f.air ? 25 : Math.max(legs[0].foot[1], legs[1].foot[1]);
  c.save();
  c.translate(f.x, f.y);
  c.scale((f.flip ? -1 : 1) * (f.s || 1), f.s || 1);
  if (f.rot) { c.translate(0, -26); c.rotate(f.rot); c.translate(0, 26); }
  c.translate(0, -low - 2);
  const sh = [Math.sin(lean) * 19, -Math.cos(lean) * 19], arm = (u, v) => { const el = tip(sh, u, 9.5), ha = tip(el, u + v, 9); return { el, ha, a: u + v }; }, F = arm(a1, a2), B = arm(b1, b2);
  const L = 2 / Math.min(1.2, Math.max(0.7, f.s || 1));
  const drawArm = (a, dark) => { limb(c, [sh, a.el], 6.5 * k, dark ? look.sleeve2 : look.sleeve, L); limb(c, [a.el, a.ha], 5 * k, dark ? look.arm2 : look.arm, L); shape(c, oval(...a.ha, 3.2 * k, 3.2 * k), look.skin, L); };
  const drawLeg = (l, dark) => { limb(c, [hip, l.knee], 7.5 * k, dark ? look.legs2 : look.legs, L); limb(c, [l.knee, l.foot], 6 * k, dark ? look.boots2 : look.boots, L); const b = l.a * 0.5; limb(c, [[l.foot[0] - 0.5, l.foot[1]], [l.foot[0] + Math.cos(b) * 5, l.foot[1] - Math.sin(b) * 5 + 0.3]], 5 * k, dark ? look.boots2 : look.boots, L); if (look.cuff) limb(c, [[l.knee[0] - 3, l.knee[1] + 1], [l.knee[0] + 3, l.knee[1] + 1]], 3, look.cuff, L); };
  if (f.hold2) held(c, f.hold2, B, L);
  drawArm(B, true);
  look.behind?.(c, sh, t, f, L);
  drawLeg(legs[1], true); drawLeg(legs[0], false);
  look.body(c, sh, lean, t, f, L);
  c.save(); c.translate(sh[0] + Math.sin(lean) * 3, sh[1] - 2); c.rotate(lean * 0.4 + nod); look.head(c, t, f, L); c.restore();
  if (f.hold) held(c, f.hold, F, L);
  drawArm(F, false);
  c.restore();
}
function held(c, what, { ha, a }, L) {
  c.save(); c.translate(...ha); c.rotate(-a);
  if (what === 'cutlass') { shape(c, (p) => { p.moveTo(0, 2); p.quadraticCurveTo(14, 1, 25, -9); p.quadraticCurveTo(17, 5, 1, 6); p.closePath(); }, C.s3, L); shape(c, (p) => { p.moveTo(3, 3); p.quadraticCurveTo(14, 2, 22, -5); p.quadraticCurveTo(14, 3, 3, 4.5); p.closePath(); }, C.s4, 0); limb(c, [[-2, 0], [0, 6]], 3, C.gold, L); }
  if (what === 'pistol') { limb(c, [[-1, 1], [1, 5]], 3.4, C.n3, L); limb(c, [[1, 5], [4, 13]], 3, C.s1, L); limb(c, [[1, 4], [1, 7]], 3, C.gold, 0); }
  if (what === 'bottle') { c.translate(0, 3); bottle(c, 0); }
  if (what === 'cracker') { c.translate(0, 3); cracker(c); }
  if (what === 'torch') { limb(c, [[-3, 0], [12, 3]], 2.6, C.n3, L); shape(c, blob([10, 0], [15, -5], [19, 2], [15, 7], [11, 6]), C.f3, L); shape(c, oval(14, 2, 2.4, 2.4), C.f5, 0); }
  if (what === 'hook') { limb(c, [[-6, 1], [20, 1]], 2.6, C.n3, L); c.beginPath(); c.arc(20, 6, 5, -1.57, 1.8); c.lineWidth = 2.6 + L; c.strokeStyle = C.black; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = C.s3; c.stroke(); }
  if (what === 'anchor') { limb(c, [[-6, 1], [30, 1]], 3.4, C.s2, L); c.beginPath(); c.arc(20, 1, 13, -1.2, 1.2); c.lineWidth = 4 + L; c.strokeStyle = C.black; c.stroke(); c.lineWidth = 4; c.strokeStyle = C.s3; c.stroke(); shape(c, oval(-8, 1, 3.4, 3.4), C.s3, L); }
  c.restore();
}
export function bottle(c, turn) { c.save(); c.rotate(turn); shape(c, blob([-3.4, -2], [3.4, -2], [3.8, 6], [-3.8, 6]), C.weed2); shape(c, poly([-1.500, -7], [1.500, -7], [1.900, -1], [-1.900, -1]), C.weed2); shape(c, poly([-3, 0], [3, 0], [3, 4], [-3, 4]), C.cloth, 0); shape(c, oval(0, -7.500, 1.8, 1.4), C.n3, 1.2); c.restore(); }
export function cracker(c) { shape(c, oval(0, 0, 4, 4), C.d4); [[-1, -1], [1.500, 0], [-0.500, 1.800]].forEach(([x, y]) => shape(c, oval(x, y, 0.6, 0.6), C.d1, 0)); }

// ---- the hat, also when it flies about on its own ----
export function hat(c, L = 2, wind = 0) {
  const plume = (px, py, col, col2) => { shape(c, blob([-3, -4], [px * 0.5, py - 3], [px, py - 1], [px - 1 + wind, py + 6], [px * 0.5, py + 3]), col, L); limb(c, [[-3, -4], [px * 0.6, py], [px, py + 2]], 1.2, col2, 0); };
  plume(-15, -13, C.p4, C.pale); plume(-18, -5, C.pale, C.gold2);
  shape(c, blob([-9, -1], [-7, -9], [1, -11], [7, -8], [8, -1]), C.p3, L);
  shape(c, blob([-14, 1], [-15, -5], [-6, -4], [2, -7], [9, -4], [15, -6], [14, 1], [0, 3]), C.p2, L);
  shape(c, blob([-11, -1], [-6, -3], [2, -5], [9, -3], [12, -3], [10, 0], [0, 1]), C.p3, 0);
  c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(-5, -4, 2, -6.500); c.quadraticCurveTo(8, -4, 14, -4.500); c.lineWidth = 1.5; c.strokeStyle = C.gold; c.stroke();
}
export const HERO = (who) => {
  const [h1, h2] = who === 'woman' ? [C.y1, C.y2] : [C.h1, C.h2];
  return {
    skin: C.skin, sleeve: C.cloth, sleeve2: C.cloth2, arm: C.cloth, arm2: C.cloth2, legs: C.navy2, legs2: C.navy, boots: C.n3, boots2: C.n2, cuff: C.n4,
    behind(c, sh, t, f, L) { const w = Math.sin(t * 3) * 1.5 + (f.pose === 'run' ? -5 : 0); shape(c, blob([sh[0] - 4, sh[1] + 2], [sh[0] + 4, sh[1] + 2], [5, 3], [0, 13], [-12 + w, 14], [-9, -2]), C.p2, L); },
    body(c, sh, lean, t, f, L) {
      const w = Math.sin(t * 3 + 1) * 1.2;
      shape(c, blob([sh[0] - 6, sh[1] - 2], [sh[0] + 6, sh[1] - 2], [7, -3], [5, 3], [-6, 3], [-8, -4]), C.p3, L);
      shape(c, blob([sh[0] + 1, sh[1] - 1], [sh[0] + 6, sh[1]], [6.500, -5], [2, -4]), C.cloth, 0); // the open shirt
      limb(c, [[sh[0] + 1, sh[1]], [2, -4]], 1.5, C.gold, 0);
      limb(c, [[-6, -1], [6, -1]], 4.4, C.red, L); shape(c, blob([-6, 0], [-3, 1], [-6 + w, 11], [-10 + w, 9]), C.red, L);
      shape(c, oval(2, -1, 2.2, 2.2), C.gold, 1);
      limb(c, [[sh[0] - 4, sh[1] + 1], [6, -3]], 2, C.n3, 0);
      if (f.hold !== 'cutlass') limb(c, [[-3, 1], [-13, 9]], 3, C.n2, L);
    },
    head(c, t, f, L) {
      const w = Math.sin(t * 3) * 1;
      shape(c, blob([-6, 0], [5, 0], [5, 4], [-6, 4]), C.red, L);
      if (who === 'woman') { shape(c, blob([-6, -9], [-2, -8], [-6, 2], [-12 + w, 9], [-12 + w, -1]), h2, L); limb(c, [[-7, -6], [-9 + w, 3]], 1.4, h1, 0); }
      shape(c, oval(0, -7.500, 7.6, 7.8), C.skin, L);
      shape(c, blob([-8, -10], [-1, -13], [0, -8], [-3, -4], [-4, -1], [-8, -3]), h1, 0); shape(c, blob([-7, -10], [-3, -12], [-3, -7], [-6, -5]), h2, 0);
      if (f.soot) { shape(c, blob([-1, -11], [6, -11], [6, -4], [1, -2], [-2, -6]), C.t2, 0); }
      shape(c, oval(7.800, -6.500, 1.6, 1.5), C.skin, 1.2);
      if (f.love) { [[2, -9], [6, -9]].forEach(([x, y]) => shape(c, poly([x - 2, y - 1], [x - 1, y - 2], [x, y - 1], [x + 1, y - 2], [x + 2, y - 1], [x, y + 2]), C.cor2, 0)); } else if (f.shut || t % 3.900 < 0.12) limb(c, [[3, -8], [5.500, -8]], 1.2, C.black, 0); else shape(c, oval(4.200, -8.200, 1.1, 1.7), C.black, 0);
      limb(c, f.glad ? [[3, -3.600], [5, -2.600], [6.500, -4]] : [[3.500, -3], [6, -3.200]], 1.1, C.n1, 0);
      if (!f.bare) { c.save(); c.translate(0, -14); hat(c, L, w); c.restore(); } else shape(c, blob([-8, -9], [-6, -15], [2, -16], [6, -12], [2, -11], [-3, -9]), h1, L);
    },
  };
};
// ---- the swashbuckler with the pistol ----
export const RIVAL = {
  skin: C.skin2, sleeve: C.red2, sleeve2: C.f1, arm: C.red2, arm2: C.f1, legs: C.cloth2, legs2: C.d4, boots: C.t1, boots2: C.black, cuff: C.t3,
  behind(c, sh, t, f, L) { const w = Math.sin(t * 2.7) * 1.5; shape(c, blob([sh[0] - 5, sh[1]], [sh[0] + 4, sh[1] + 2], [5, 3], [1, 17], [-13 + w, 18], [-9, -2]), C.red2, L); },
  body(c, sh, lean, t, f, L) { shape(c, blob([sh[0] - 7, sh[1] - 2], [sh[0] + 6, sh[1] - 2], [7, -3], [6, 4], [-7, 4], [-8, -4]), C.red, L); shape(c, blob([sh[0] + 1, sh[1]], [sh[0] + 6, sh[1]], [6, -4], [2, -4]), C.t1, 0); [0, 5, 10].forEach((k) => shape(c, oval(sh[0] + 1.500, sh[1] + 3 + k, 0.9, 0.9), C.gold, 0)); limb(c, [[-7, -1], [7, -1]], 3.6, C.t1, L); shape(c, oval(3, -1, 2.2, 2), C.gold, 1); },
  head(c, t, f, L) {
    shape(c, blob([-6, -1], [5, -1], [6, 4], [-6, 4]), C.cloth, L); shape(c, blob([-8, -10], [-2, -10], [-5, 4], [-10, 6]), C.black, L);
    shape(c, oval(0, -7.500, 7.4, 7.8), C.skin2, L); shape(c, blob([1, -4], [8, -4.500], [7, 2], [2, 5], [-3, 0]), C.black, 0); shape(c, blob([-8, -12], [-1, -13], [-3, -5], [-7, -3]), C.black, 0);
    limb(c, [[-1, -10], [7, -8]], 1.4, C.black, 0); shape(c, oval(4.500, -8, 2.2, 2.2), C.black, 0); shape(c, oval(8, -6.500, 1.7, 1.5), C.skin2, 1.2);
    if (f.pose === 'laugh') shape(c, oval(5, -2, 2, 1.8), C.cloth, 0);
    if (!f.bare) { c.save(); c.translate(0, -13); rivalHat(c, L); c.restore(); } else shape(c, oval(-1, -13, 6.500, 3), C.skin2, L);
  },
};
export function rivalHat(c, L = 2) { shape(c, blob([-16, 0], [-11, -10], [0, -14], [11, -10], [16, 0], [0, 3]), C.t1, L); c.beginPath(); c.moveTo(-14, -1); c.quadraticCurveTo(0, 2, 14, -1); c.lineWidth = 1.5; c.strokeStyle = C.gold; c.stroke(); shape(c, oval(1, -7, 2.8, 2.6), C.cloth, 0); limb(c, [[-2, -3], [4, -4]], 1.2, C.cloth, 0); }

// ---- the fish people: 0 small, 1 middle, 2 big ----
const eye = (c, x, y, r, angry) => { shape(c, oval(x, y, r, r), C.f4, 1.4); shape(c, oval(x + r * 0.3, y, r * 0.35, r * 0.7), C.black, 0); if (angry) limb(c, [[x - r, y - r], [x + r + 1, y - r * 0.4]], 1.8, C.black, 0); };
const teeth = (c, pts, up, size = 2.4) => pts.forEach(([x, y]) => shape(c, poly([x - size / 2, y], [x + size / 2, y], [x, y + (up ? -size * 1.3 : size * 1.3)]), C.white, 0));
export const FISH = [
  { // a goby with a big mouth and a bandana
    thick: 0.95, skin: C.cor2, sleeve: C.cor2, sleeve2: C.cor1, arm: C.cor2, arm2: C.cor1, legs: C.weed, legs2: C.aq1, boots: C.cor3, boots2: C.cor1,
    body(c, sh, lean, t, f, L) { shape(c, blob([sh[0] - 6, sh[1]], [sh[0] + 6, sh[1]], [9, -4], [5, 4], [-6, 4], [-9, -5]), C.cor2, L); shape(c, blob([sh[0] + 1, sh[1] + 2], [sh[0] + 6, sh[1] + 2], [7, -3], [2, 0]), C.cor3, 0); limb(c, [[-7, 0], [7, 0]], 3, C.n3, L); },
    head(c, t, f, L) { const w = Math.sin(t * 5) * 2; shape(c, blob([-9, -10], [-20 + w, -20], [-22 + w, -8], [-10, -1]), C.cor3, L); limb(c, [[-9, -7], [-19 + w, -14]], 1.2, C.cor1, 0); shape(c, blob([-11, -8], [-4, -18], [8, -16], [15, -8], [12, 3], [-3, 5], [-11, 0]), C.cor2, L); shape(c, blob([-6, -13], [4, -15], [5, -10], [-5, -7]), C.cor3, 0); shape(c, blob([3, -4], [15, -6], [13, 2], [3, 2]), C.t1, 1); teeth(c, [[6, -4.500], [9.500, -5], [13, -5.500]], false); teeth(c, [[7.500, 2], [11, 2]], true); eye(c, 4, -11, 4, true); limb(c, [[-4, -1], [-6, -5]], 1.4, C.cor1, 0); limb(c, [[-1, 0], [-3, -5]], 1.4, C.cor1, 0); },
  },
  { // tall and smooth, long fins from the head and the arms, in what is left of a sailor's coat
    skin: C.aq3, sleeve: C.navy2, sleeve2: C.navy, arm: C.aq3, arm2: C.aq2, legs: C.d3, legs2: C.d2, boots: C.aq3, boots2: C.aq2,
    behind(c, sh, t, f, L) { const w = Math.sin(t * 3.200) * 2; shape(c, blob([sh[0] - 5, sh[1]], [4, 2], [2, 13], [-3, 10], [-8 + w, 16], [-10, -2]), C.navy, L); },
    body(c, sh, lean, t, f, L) { shape(c, blob([sh[0] - 6, sh[1] - 1], [sh[0] + 6, sh[1] - 1], [6, -3], [5, 4], [-6, 4], [-7, -4]), C.navy2, L); shape(c, blob([sh[0] + 1, sh[1]], [sh[0] + 6, sh[1] + 1], [6, -3], [1, -2]), C.aq4, 0); limb(c, [[-6, 0], [6, 0]], 3, C.n2, L); [[-3, -8], [-1, -14], [-4, -4]].forEach(([x, y]) => shape(c, oval(x, y, 1.2, 1.2), C.cloth2, 0)); },
    head(c, t, f, L) { const w = Math.sin(t * 3) * 2.500; shape(c, blob([-4, -14], [-20, -13 + w], [-30, -2 + w], [-19, -5 + w], [-6, -3]), C.aq2, L); shape(c, blob([-6, -12], [-19, -11 + w], [-24, -6 + w], [-8, -8]), C.cor2, 0); shape(c, blob([-7, -14], [2, -18], [11, -12], [15, -5], [9, 1], [-3, 3], [-9, -4]), C.aq3, L); shape(c, blob([-3, -15], [4, -16], [9, -11], [2, -10]), C.aq4, 0); limb(c, [[4, -2.500], [14, -4.500]], 1.4, C.black, 0); teeth(c, [[7, -3], [10, -3.700], [12.500, -4.200]], false, 2); eye(c, 5, -9.500, 3.200, true); [0, 3, 6].forEach((k) => limb(c, [[-5 + k * 0.600, 0 - k * 0.1], [-7 + k, -5]], 1.2, C.aq1, 0)); },
  },
  { // a hammerhead, all shoulders
    thick: 1.35, skin: C.sea3, sleeve: C.sea2, sleeve2: C.sea1, arm: C.sea2, arm2: C.sea1, legs: C.n3, legs2: C.n2, boots: C.sea2, boots2: C.sea1,
    body(c, sh, lean, t, f, L) { shape(c, blob([sh[0] - 11, sh[1] - 3], [sh[0] + 11, sh[1] - 3], [12, -4], [8, 5], [-8, 5], [-13, -6]), C.sea2, L); shape(c, blob([sh[0] + 2, sh[1]], [sh[0] + 10, sh[1] + 1], [10, -3], [3, 1]), C.foam, 0); limb(c, [[sh[0] - 8, sh[1]], [8, -1]], 3, C.n3, L); limb(c, [[-9, 1], [9, 1]], 4.500, C.n2, L); shape(c, oval(3, 1, 3, 2.800), C.gold, 1); shape(c, blob([sh[0] - 9, sh[1]], [sh[0] - 21, sh[1] - 7], [sh[0] - 12, sh[1] + 9]), C.sea1, L); },
    head(c, t, f, L) { shape(c, blob([-6, -8], [6, -9], [15, -4], [11, 5], [-4, 6], [-9, 0]), C.sea2, L); shape(c, blob([2, -3], [16, -4], [12, 5], [4, 4]), C.cor1, 1); teeth(c, [[5, -3], [8.500, -3.500], [12, -3.800]], false, 3); teeth(c, [[6, 4.500], [10, 4.500]], true, 3); shape(c, blob([-9, -17], [18, -17], [21, -11], [16, -6], [-6, -6], [-12, -11]), C.sea2, L); shape(c, blob([-7, -15.500], [15, -15.500], [12, -12], [-6, -11.500]), C.sea3, 0); eye(c, 15, -11.500, 3.400, true); shape(c, oval(-7, -11.500, 1.8, 1.8), C.f4, 1); limb(c, [[-9, -17], [17, -17]], 3.4, C.cor2, L); },
  },
];
// ---- the one at the cannon: a lantern fish, old and fat ----
export const GUNNER = { ...FISH[0], skin: C.weed2, sleeve: C.weed2, sleeve2: C.weed, arm: C.weed2, arm2: C.weed, legs: C.navy, legs2: C.t1, boots: C.weed2, boots2: C.weed, thick: 1.1,
  body(c, sh, lean, t, f, L) { shape(c, blob([sh[0] - 8, sh[1]], [sh[0] + 8, sh[1]], [13, -4], [7, 5], [-8, 5], [-11, -5]), f.soot ? C.t2 : C.weed2, L); limb(c, [[-9, 1], [9, 1]], 3.4, C.n3, L); },
  head(c, t, f, L) { const g = f.soot ? C.t2 : C.weed2, lx = 17 + Math.sin(t * 3) * 1.500; limb(c, [[-1, -16], [5, -27], [lx, -24]], 1.8, g, L); shape(c, oval(lx, -22, 3.200, 3.200), f.soot ? C.t4 : C.f4, L); shape(c, blob([-12, -8], [-5, -19], [8, -18], [16, -7], [14, 5], [-3, 7], [-12, 1]), g, L); shape(c, blob([0, -5], [16, -8], [15, 4], [2, 4]), C.t1, 1); teeth(c, [[4, -5.500], [8, -6.200], [12.500, -7]], false, 3.400); teeth(c, [[6, 4], [10.500, 4]], true, 3.400); eye(c, 5, -12, f.soot ? 4.600 : 3.600, !f.soot); } };

// ---- the mermaid: open is her mouth, up is how far she has risen on her arms ----
export function mermaid(c, { x, y, t, open = 0, rot = 0, up = 1, flap = 0 }) {
  c.save(); c.translate(x, y); if (rot) { c.translate(0, -18); c.rotate(rot); c.translate(0, 18); }
  const sw = Math.sin(t * 2.600) * 2, fl = Math.sin(t * 4) * 5 + flap * 12, top = -14 - 22 * up;
  // the tail lies behind her and beats
  const tail = [[4, -9], [18, -7], [32, -9 - fl * 0.200], [43, -16 - fl * 0.600]];
  shape(c, blob([42, -15 - fl * 0.6], [56, -30 - fl], [62, -18 - fl], [50, -14 - fl * 0.7], [60, -4 - fl * 0.600], [48, -6 - fl * 0.500]), C.cor2);
  limb(c, tail, 9, C.aq2); limb(c, tail.slice(0, 3), 15, C.aq2); limb(c, tail.slice(0, 2), 19, C.aq2); limb(c, tail, 6, C.aq3, 0); limb(c, tail.slice(0, 2), 14, C.aq3, 0);
  for (let i = 0; i < 8; i++) shape(c, oval(1 + i * 4.500, -10 + (i % 2) * 5, 1.4, 1), C.aq4, 0);
  shape(c, blob([14, -15], [22, -25], [30, -13]), C.cor2);
  // hair of weed behind, body, arms
  shape(c, blob([-9, top - 16], [6, top - 21], [15, top - 8], [16 + sw, top + 14], [11 + sw, -5], [4, top + 12], [2, top]), C.weed);
  limb(c, [[8, top - 10], [12 + sw, top + 10], [9 + sw, -8]], 2.2, C.weed2, 0);
  limb(c, [[4, top + 9], [7, (top - 4) / 2], [8, -1]], 4.500, C.aq2);
  shape(c, blob([-5, top + 3], [6, top + 3], [6, top + 15], [11, -8], [0, -3], [-7, -8], [-5, top + 14]), C.aq3);
  shape(c, blob([-5.500, top + 5], [6, top + 5], [6, top + 17], [-5, top + 17]), C.cor1, 0); limb(c, [[-5, top + 8], [6, top + 9]], 1.2, C.cor3, 0); limb(c, [[-5, top + 13], [6, top + 14]], 1.2, C.cor3, 0);
  limb(c, [[-3, top + 6], [-12, (top - 2) / 2], [-9, -1]], 4.500, C.aq3); [-12, -9, -6].forEach((k) => limb(c, [[k, -1], [k - 1.500, 1]], 1.6, C.cloth, 0));
  // head: a face that is nearly fair, until the mouth opens
  const hy = top - 8;
  shape(c, oval(-2, hy, 9, 10), C.aq4);
  shape(c, blob([-4, hy - 12], [9, hy - 11], [12, hy + 6], [5, hy + 2], [4, hy - 5], [-10, hy - 6]), C.weed); limb(c, [[-6, hy - 8], [4, hy - 9], [9, hy]], 2, C.weed2, 0);
  shape(c, poly([8, hy - 1], [16, hy - 6], [14, hy + 4]), C.cor2, 1.6);
  shape(c, oval(-6, hy - 1.500, 2.400, 2.800), C.f4, 1.4); shape(c, oval(-6.600, hy - 1.500, 0.9, 2), C.black, 0); limb(c, [[-9, hy - 5], [-3, hy - 4]], 1.6, C.weed, 0);
  const o = open * 8; shape(c, blob([-11, hy + 3], [-1, hy + 3], [0, hy + 6 + o], [-6, hy + 8 + o], [-11, hy + 5 + o]), C.t1, 1.4); teeth(c, [[-9, hy + 3], [-6, hy + 3], [-3, hy + 3]], false, 2.600); if (o > 2) teeth(c, [[-8, hy + 7 + o], [-5, hy + 7 + o], [-2.500, hy + 6 + o]], true, 2.600);
  shape(c, blob([3, hy - 13], [7, hy - 17], [10, hy - 12], [6, hy - 9]), C.cor3, 1.4); // a starfish in the hair
  c.restore();
}
export function parrot(c, { x, y, t, fly = 0, flip = false, hat: has = false }) {
  c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
  const w = fly ? Math.sin(t * 22) : 0;
  shape(c, blob([-4, -6], [-16, 3], [-13, 6], [-2, -1]), C.sea3); shape(c, blob([-7, -13], [3, -17], [7, -9], [2, -1], [-6, -3]), C.red); shape(c, blob([1, -10], [6, -9], [2, -2]), C.f4, 0);
  shape(c, oval(5, -18, 6, 6), C.red); shape(c, oval(7.500, -18, 2.800, 3), C.white, 0); shape(c, oval(8, -18.500, 1.100, 1.300), C.black, 0); shape(c, blob([10, -21], [16, -18], [13, -12], [10, -15]), C.t2);
  if (fly) shape(c, blob([-4, -12], [2, -12], [-4, -14 - w * 15], [-14, -12 - w * 17], [-10, -9]), C.sea3); else shape(c, blob([-7, -12], [0, -13], [0, -5], [-8, -1]), C.sea3);
  limb(c, [[0, -2], [0, 2]], 1.6, C.f4, 1); limb(c, [[3, -2], [3, 2]], 1.6, C.f4, 1);
  if (has) { c.translate(4, 12); hat(c, 2, 0); }
  c.restore();
}
