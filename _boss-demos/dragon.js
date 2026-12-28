// The dragon, so close that only its head and its two front feet find room. It keeps its head low and stares one down.
import { C, blob, ease, limb, mix, oval, poly, shape, wounds } from './pix.js';

export const HIGH = 262; // from its feet up to the highest word, at size 1
const sides = (go) => [-1, 1].forEach(go);
// S: how big. The words lie on its parts. m: what it is doing, { to: [x, y], near, jaw, glow, claw: [side, how far], rear, wing, hit, hurt, dead }
export function where(W, G, t, m = {}, S = 1) {
  const x = W / 2, at = (a, b) => [x + a * S, G + b * S], rear = m.rear || 0;
  // it sways like a snake; now and then it comes nearer
  const lean = Math.max(0, Math.sin(t * 0.31)) ** 6;
  let hx = Math.sin(t * 0.47) * 14 + Math.sin(t * 1.1) * 3, hy = -180 + Math.sin(t * 0.73) * 6 - rear * 26 + lean * 5;
  if (m.to) { hx = mix(hx, m.to[0], m.near); hy = mix(hy, m.to[1], m.near); }
  if (m.kick) { hx += m.kick[0]; hy += m.kick[1]; } // struck: it is thrown back
  const big = 1 + lean * 0.05 + (m.near || 0) * 0.1 - rear * 0.06;
  return { x, G, S, at, local: [hx, hy], big, head: at(hx, hy), mouth: at(hx, hy + 60 * big), words: [[hx, hy - 32], [-86, -238], [86, -238], [-90, -188], [90, -188], [hx * 0.6, -84], [-88, -136], [88, -136], [-84, -82], [84, -82], [-78, -30], [78, -30], [0, -44]].map((p) => at(...p)) };
}
// a horn or a neck: rings that get smaller along a curve
function taper(c, a, b, e, r0, r1, col, light, bands) {
  const n = 22, ring = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), v = 1 - u; return [v * v * a[0] + 2 * u * v * b[0] + u * u * e[0], v * v * a[1] + 2 * u * v * b[1] + u * u * e[1], mix(r0, r1, u)]; });
  ring.forEach(([p, q, r]) => shape(c, oval(p, q, r + 1.4, r + 1.4), C.black, 0));
  ring.forEach(([p, q, r], i) => shape(c, oval(p, q, r, r), bands && i % 5 === 3 ? bands : col, 0));
  ring.forEach(([p, q, r]) => shape(c, oval(p - r * 0.35, q - r * 0.2, r * 0.4, r * 0.4), light, 0));
}
const scale = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0.3, 2.84); c.lineWidth = 1.8; c.strokeStyle = col; c.stroke(); };
// a foot with four claws. k: how big; up: lifted, so that one sees its palm
function foot(c, x, y, k, s, up = 0) {
  c.save(); c.translate(x, y); c.scale(k * s, k);
  shape(c, blob([-24, -8], [-20, -30], [18, -32], [27, -10], [22, 4], [-20, 4]), C.g3, 2.6);
  shape(c, blob([-14, -12], [-12, -26], [6, -28], [8, -16]), C.g4, 0);
  if (up > 0.2) shape(c, oval(0, -8, 15, 8), C.b2, 0);
  [[-25, 1], [-9, 6], [9, 7], [25, 2]].forEach(([a, b], i) => {
    shape(c, oval(a, b - 6, 10.5, 9), C.g3, 2.6); shape(c, oval(a - 2.5, b - 9, 5.5, 4), i % 2 ? C.g4 : C.g5, 0);
    shape(c, blob([a - 6.5, b - 3], [a + 6.5, b - 3], [a + 5 - up * 3, b + 9 + up * 9], [a + 1.5 - up * 6, b + 15 + up * 13], [a - 4 - up * 3, b + 8 + up * 9]), C.horn, 2.2); limb(c, [[a - 2, b + 1], [a - 1 - up * 3, b + 7 + up * 7]], 1.8, C.white, 0);
  });
  c.restore();
}
// where the lifted foot is while it strikes: up at its shoulder, then down on the knight, and back
function strike(side, u, down) {
  const up = u < 0.35 ? ease(u / 0.35) : 1, blow = u > 0.35 ? ease((u - 0.35) / 0.2) : 0, back = u > 0.74 ? ease((u - 0.74) / 0.26) : 0;
  const go = (rest, high, low) => mix(mix(mix(rest, high, up), low, blow), rest, back);
  return { at: [go(side * 80, side * 92, -side * 6), go(0, -176, down)], big: go(1, 1.25, 1.55), up: Math.max(0, up - back) };
}
function leg(c, s, foot_, br) {
  const sh = [s * 118, -168 + br], el = [s * 122 + (foot_[0] - s * 80) * 0.35, (sh[1] + foot_[1]) / 2 - 6], wrist = [foot_[0] + s * 5, foot_[1] - 24];
  limb(c, [sh, el, wrist], 42, C.g3, 3); limb(c, [[sh[0] - 9, sh[1]], [el[0] - 11, el[1]], [wrist[0] - 9, wrist[1] - 6]], 10, C.g4, 0); limb(c, [[el[0] + 14, el[1]], [wrist[0] + 13, wrist[1]]], 7, C.g2, 0);
  for (let i = 0; i < 6; i++) { const u = i / 6, a = u < 0.5 ? sh : el, b = u < 0.5 ? el : wrist, v = (u * 2) % 1; scale(c, mix(a[0], b[0], v) + (i % 2) * 9 - 3, mix(a[1], b[1], v) + 14, 5, C.g2); }
}
// what of it can be cut: no wound hangs in the air beside it
const BODY = blob([-124, -60], [-122, -178], [-64, -214], [64, -214], [122, -178], [124, -60], [70, -14], [-70, -14]);
const SKULL = blob([-40, -46], [40, -46], [62, -22], [56, 8], [42, 24], [38, 50], [0, 60], [-38, 50], [-42, 24], [-56, 8], [-62, -22]);
export const dragonFlesh = { head: [0, 2, 38, 36], body: [0, -116, 100, 78] }; // the middle, and how far from it a blow may land
export function dragon(c, W, G, t, m = {}, S = 1) {
  const P = where(W, G, t, m, S), [hx, hy] = P.local, br = Math.sin(t * 1.6) * 2, flap = Math.sin(t * 0.9) * 5 + (m.wing || 0) * 14;
  const kick = m.kick || [0, 0], worn = m.worn || 0, scar = [C.g1, C.f3, C.g5, C.f2];
  c.save(); c.translate(P.x + kick[0] * 0.45 + (m.hurt ? Math.sin(m.hurt * 20) * 4 : 0), G + kick[1] * 0.25); c.scale(S, S);
  // the wings, dark behind it, far wider than one can see
  sides((s) => {
    const q = (a, b) => [s * a, -b], root = q(40, 170), top = q(74, 292 + flap), tips = [q(150, 330 + flap), q(190, 230 + flap * 0.6), q(178, 120), q(130, 70)];
    shape(c, (k) => { k.moveTo(...root); k.lineTo(...top); k.lineTo(...tips[0]); tips.forEach((p, i) => { if (!i) return; const a = tips[i - 1]; k.quadraticCurveTo(mix((a[0] + p[0]) / 2, top[0], 0.25), mix((a[1] + p[1]) / 2, top[1], 0.25), ...p); }); k.closePath(); }, C.w2, 3);
    shape(c, poly(top, [mix(top[0], tips[1][0], 0.9), mix(top[1], tips[1][1], 0.9)], [mix(top[0], tips[2][0], 0.75), mix(top[1], tips[2][1], 0.75)]), C.w3, 0);
    if (worn > (s > 0 ? 0.2 : 0.45)) [[0.42, 0.5, 9], [0.7, 0.62, 7], [0.55, 0.78, 6]].slice(0, worn > 0.7 ? 3 : 2).forEach(([u, v, r]) => { const a = mix(top[0], tips[1][0], u), b = mix(top[1], tips[2][1], v); shape(c, poly([a - r, b - r * 0.7], [a + r * 0.3, b - r * 1.2], [a + r, b], [a + r * 0.2, b + r * 1.5], [a - r * 0.6, b + r * 0.5]), C.k4, 2); });
    tips.slice(1).forEach((p) => limb(c, [top, p], 4, C.g2, 2)); limb(c, [root, top, tips[0]], 10, C.g2, 3); shape(c, poly([top[0] - 5, top[1] - 2], [top[0] + s * 2, top[1] - 20], [top[0] + 6, top[1]]), C.horn);
  });
  // its back behind the head, with spikes, and the chest between the feet
  shape(c, blob([-124, -60], [-122, -178 + br], [-64, -214 + br], [64, -214 + br], [122, -178 + br], [124, -60], [70, -14], [-70, -14]), C.g2, 3);
  shape(c, blob([-112, -90], [-108, -168 + br], [-62, -198 + br], [-40, -150], [-52, -60]), C.g3, 0);
  [[-58, 16], [-30, 21], [0, 24], [30, 21], [58, 16]].forEach(([a, h]) => shape(c, poly([a - 10, -204 + br], [a, -206 - h + br], [a + 10, -204 + br]), C.b2));
  c.save(); blobClip(c, [[-38, -190], [38, -190], [50, -110], [40, -26], [0, -10], [-40, -26], [-50, -110]]);
  for (let i = 0; i < 9; i++) { const y = -170 + i * 19 + br * (1 - i / 9); shape(c, oval(-6, y - 5, 40, 6), C.b3, 0); limb(c, [[-54, y - 2], [0, y + 7], [54, y - 2]], 2.6, C.b1, 0); }
  c.restore();
  // the feet: one of them can come down on you, and then it is drawn over the knight, by paw()
  sides((s) => { if (m.claw && m.claw[0] === s) return; leg(c, s, [s * 80, 0], br); foot(c, s * 80, 0, 1, s); });
  c.save(); c.beginPath(); BODY(c); c.clip(); wounds(c, m.wounds, 'body', scar, t); c.restore();
  // the neck comes from behind
  taper(c, [0, -150 + br], [-hx * 0.8, -206], [hx, hy - 6], 44, 34, C.g2, C.g3);
  c.save(); c.translate(hx, hy); c.scale(P.big, P.big); c.rotate(Math.sin(t * 0.47) * 0.05 + (m.hit || 0) * 0.12); head(c, t, m, hx); c.beginPath(); SKULL(c); c.clip(); wounds(c, m.wounds, 'head', scar, t); c.restore();
  c.restore();
  return P;
}
export function paw(c, W, G, t, m, S, down) {
  if (!m.claw) return;
  const [s, u] = m.claw, q = strike(s, u, (down - G) / S);
  c.save(); c.translate(W / 2, G); c.scale(S, S); leg(c, s, q.at, 0); foot(c, ...q.at, q.big, s, q.up); c.restore();
}
function blobClip(c, pts) { c.beginPath(); blob(...pts)(c); c.lineWidth = 5; c.strokeStyle = C.black; c.stroke(); c.fillStyle = C.b2; c.fill(); c.clip(); }
// 0, 0 is the bridge of its nose
function head(c, t, { jaw = 0, glow = 0, hit = 0, dead = 0, worn = 0 }, hx) {
  const open = jaw * 30, blink = dead || hit > 0.3 || t % 5.3 < 0.12, snort = Math.max(0, Math.sin(t * 1.9)) * 1.4;
  // horns: two great ones, two small ones
  // The longer the fight, the more of them are broken off: first the small left one, then the great right one, then the small right one.
  sides((s) => {
    const great = s > 0 && worn > 0.55, small = worn > (s < 0 ? 0.3 : 0.8);
    taper(c, [s * 34, -34], great ? [s * 58, -38] : [s * 80, -44], great ? [s * 68, -52] : [s * 66, -104], 13, great ? 8.5 : 2.5, C.horn, C.white, C.horn2);
    if (great) shape(c, poly([s * 60, -58], [s * 66, -66], [s * 69, -59], [s * 75, -62], [s * 78, -48], [s * 66, -46]), C.horn2, 2);
    taper(c, [s * 48, -18], small ? [s * 58, -19] : [s * 78, -20], small ? [s * 64, -22] : [s * 88, -44], 8, small ? 5.5 : 1.5, C.horn, C.white, C.horn2);
    if (small) shape(c, poly([s * 62, -28], [s * 70, -31], [s * 67, -23], [s * 72, -18], [s * 62, -16]), C.horn2, 1.6);
  });
  // spikes behind its cheeks
  sides((s) => [[46, 0, 82, -4], [46, 14, 78, 20], [40, 28, 64, 42]].forEach(([p, q, e, f], i) => { shape(c, poly([s * p, q - 9], [s * e, f], [s * p, q + 9]), i % 2 ? C.g3 : C.g4, 2.4); limb(c, [[s * p, q - 1], [s * mix(p, e, 0.7), mix(q, f, 0.7)]], 2, C.g2, 0); }));
  // lower jaw
  shape(c, blob([-33, 34], [33, 34], [30, 58 + open], [14, 74 + open], [-14, 74 + open], [-30, 58 + open]), C.g2, 3);
  shape(c, blob([-20, 60 + open], [4, 62 + open], [0, 71 + open], [-14, 70 + open]), C.g3, 0);
  sides((s) => shape(c, poly([s * 8 - 4, 70 + open], [s * 8 + 4, 70 + open], [s * 9, 82 + open]), C.horn, 2));
  if (open > 2) {
    shape(c, blob([-29, 38], [29, 38], [25, 52 + open], [12, 60 + open], [-12, 60 + open], [-25, 52 + open]), C.g1, 0);
    if (glow) { shape(c, oval(0, 46 + open * 0.5, 23 * glow, (8 + open * 0.5) * glow), C.f2, 0); shape(c, oval(0, 47 + open * 0.5, 17 * glow, (6 + open * 0.4) * glow), C.f4, 0); shape(c, oval(0, 48 + open * 0.5, 10 * glow, (4 + open * 0.28) * glow), C.f5, 0); }
    else { shape(c, blob([-13, 50 + open * 0.3], [13, 50 + open * 0.3], [11, 56 + open], [-11, 56 + open]), C.tongue, 0); limb(c, [[0, 52 + open * 0.3], [0, 52 + open]], 1.6, C.mouth, 0); }
    [-22, -13, 13, 22].forEach((k) => shape(c, poly([k - 4, 58 + open], [k + 4, 58 + open], [k, 45 + open]), C.white, 1.6));
  }
  // skull: broad at the brow, narrow at the snout
  shape(c, blob([-40, -46], [40, -46], [62, -22], [56, 8], [42, 24], [38, 50], [0, 60], [-38, 50], [-42, 24], [-56, 8], [-62, -22]), C.g3, 3);
  shape(c, blob([-34, -42], [2, -44], [0, -14], [-26, -8], [-52, -14], [-52, -26]), C.g4, 0); shape(c, blob([36, -8], [54, -10], [50, 8], [38, 22], [34, 8]), C.g2, 0);
  [[-44, 6], [-36, 14], [-46, 14], [42, 8], [48, 0], [-24, -34], [-12, -38], [22, -36], [12, -30], [-34, -28], [32, -26]].forEach(([a, b]) => scale(c, a, b, 4, C.g2));
  // snout
  shape(c, blob([-17, -16], [17, -16], [31, 14], [38, 34], [34, 50], [0, 58], [-34, 50], [-38, 34], [-31, 14]), C.g4, 1.6);
  shape(c, blob([-14, -12], [4, -13], [2, 16], [-8, 24], [-26, 20], [-24, 10]), C.g5, 0); shape(c, blob([16, 6], [28, 16], [34, 36], [28, 48], [18, 40]), C.g3, 0);
  // plates down its nose
  [[-40, 9], [-27, 8], [-15, 7], [-4, 6], [6, 5]].forEach(([y, r]) => shape(c, poly([-r, y], [0, y - r * 1.1], [r, y], [0, y + r]), C.b2, 1.8));
  sides((s) => {
    // nostrils, smoking
    shape(c, blob([s * 8, 30], [s * 17, 21], [s * 25, 27], [s * 20, 35], [s * 11, 36]), C.g1, 0); limb(c, [[s * 7, 25], [s * 16, 17], [s * 26, 22]], 4 + snort, C.g5, 0);
    if (glow || hit) shape(c, oval(s * 17, 29, 4.500, 3.500), C.f3, 0);
    // eyes, and the brow that makes them angry
    shape(c, poly([s * 13, -2], [s * 24, -14], [s * 50, -25], [s * 50, -9], [s * 32, 3]), C.g1, 0);
    if (blink) limb(c, [[s * 18, -3], [s * 46, -14]], 4, C.g3, 0);
    else if (worn > 0.7 && s < 0) { shape(c, poly([s * 20, -3], [s * 30, -8], [s * 45, -13], [s * 44, -9], [s * 32, -1]), C.eye, 0); shape(c, oval(s * 33, -6, 2.4, 2.6), C.black, 0); } // it can hardly keep this one open
    else {
      shape(c, poly([s * 17, -3], [s * 27, -13], [s * 47, -20], [s * 46, -10], [s * 32, -0.500]), dead ? C.grey : C.eye, 0); shape(c, poly([s * 20, -4], [s * 28, -11], [s * 40, -15], [s * 32, -6]), C.f5, 0);
      const look = s * 32 - hx * 0.14; shape(c, oval(look, -9.500, 2.600, 7), C.black, 0);
    }
    limb(c, [[s * 9, -9], [s * 27, -22], [s * 56, -35]], 9, C.g2, 2.4); limb(c, [[s * 11, -12], [s * 27, -24.500], [s * 54, -37]], 3.400, C.g4, 0);
    [[34, -28], [46, -33], [57, -36]].forEach(([a, b]) => shape(c, poly([s * a - 4, b], [s * a + s * 5, b - 12], [s * a + 4, b]), C.b3, 1.8));
  });
  // lip and teeth
  limb(c, [[-37, 40], [-24, 47], [0, 52], [24, 47], [37, 40]], 3, C.g1, 0);
  [[29, 43, 16, 5], [19, 47, 9, 3.6], [9, 50, 8, 3.4]].forEach(([a, b, l, r]) => sides((s) => shape(c, poly([s * a - r, b], [s * a + r, b], [s * a - s, b + l]), C.white, 1.8)));
}
