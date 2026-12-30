// The Kraken: far off beyond the bow, so that nobody thinks of hitting it. What one fights is its arms, which come over the rails.
// Everything is measured from one plan of the stage (plan), so that it fits every screen: tall ones, wide ones, tablets.
import { C, blob, ease, limb, mix, more, oval, poly, shape } from './pix.js';

export const SEA = {
  a0: '#0a1a26', a1: '#12303f', a2: '#1c4b5a', a3: '#2b6d78', a4: '#469a98', a5: '#86c9b4', u1: '#6b4f7d', u2: '#a07a9c', u3: '#d3aebb', scar: '#e6dccb', scar2: '#a79a94',
  lime: '#d8ef4a', lime2: '#8fae2a', q1: '#0b1c33', q2: '#12304f', q3: '#1b476b', q4: '#2c6b8c', q5: '#5aa3b4', foam: '#c4e6e0',
  y0: '#1b1936', y1b: '#2d2852', y2b: '#4a3a6c', y3: '#74507f', y4: '#ab6a80', y5: '#e0987a', y6: '#f4cf96', i1: '#23262f', i2: '#3b404c', i3: '#5d6472', i4: '#8d95a2', ink: '#0d0b1c', ink2: '#2a2344',
};
more(SEA, true);
const rnd = (n) => { const s = Math.sin(n * 78.2) * 4375.8; return s - Math.floor(s); };

// Where everything is. top: how far down the box with the sentence reaches; k: how many points of the screen one pixel of the stage has
export function plan(W, H, top, k) {
  const wide = W / H > 1.1, row = 49 / k, area = Math.min(W, (wide ? 940 : 560) / k), left = (W - area) / 2, first = Math.max(top + row / 2 + 1, H * 0.3);
  const cols = (wide ? [0.13, 0.375, 0.625, 0.87] : [0.26, 0.74]).map((u) => left + area * u), rows = Array.from({ length: wide ? 2 : 4 }, (_, i) => first + row * i);
  const slots = wide ? [0, 1, 2, 3].flatMap((i) => [[cols[i], rows[0], i], [cols[i], rows[1], i]]) : [[cols[0], rows[0], 0], [cols[0], rows[1], 0], [cols[0], rows[2], 1], [cols[0], rows[3], 1], [cols[1], rows[2], 2], [cols[1], rows[3], 2], [cols[1], rows[0], 3], [cols[1], rows[1], 3]];
  const last = rows[rows.length - 1], bow = Math.max(H * 0.6, Math.min(H * 0.66, last + row * 0.3));
  // few words: one on each arm first, the lower place; then the upper ones
  const order = wide ? [3, 5, 1, 7, 2, 4, 0, 6] : [1, 7, 3, 5, 0, 6, 2, 4];
  const size = Math.max(0.5, Math.min(0.74, (H * 0.19) / 112));
  return { W, H, wide, row, slots, order, bow, horizon: H * 0.45, water: H * 0.545, x: W / 2, big: Math.min(H * 0.225, W * 0.42) / 112, guns: [0.18, 0.39, 0.77].map((u) => [W * u, H * 0.83]), gun: Math.min(1.15, H / 400), size, home: { x: W / 2 + (wide ? W * 0.04 : 10), y: H * 0.975, s: size } };
}

// ---- the sky, the sea ----
export function sea(c, L) {
  const { W, H, horizon: h } = L, sky = [C.y0, C.y1b, C.y2b, C.y3, C.y4, C.y5, C.y6], at = [0, 0.22, 0.42, 0.6, 0.76, 0.88, 0.96];
  sky.forEach((k, i) => { c.fillStyle = k; const y = Math.round(h * at[i]); c.fillRect(0, y, W, h - y + 1); if (i) for (let x = 0; x < W; x += 2) { c.fillStyle = sky[i - 1]; c.fillRect(x + (i % 2), y, 1, 2); c.fillRect(x, y + 3, (x / 2) % 2, 1); } });
  // heavy clouds, lit from below
  for (let i = 0; i < Math.round(W / 34); i++) { const x = (rnd(i + 0.2) * 1.1 - 0.05) * W, y = h * (0.12 + rnd(i + 0.6) * 0.55), r = 16 + rnd(i + 0.9) * 20; [[-1, 2, 0.62], [0, 0, 1], [1.05, 3, 0.7]].forEach(([d, e, q]) => shape(c, oval(x + d * r * 0.75, y + e + 3, r * q, r * q * 0.24), C.y3, 0)); [[-1, 2, 0.62], [0, 0, 1], [1.05, 3, 0.7]].forEach(([d, e, q]) => shape(c, oval(x + d * r * 0.75, y + e, r * q, r * q * 0.24), C.y1b, 0)); }
  const deep = [C.q4, C.q3, C.q2, C.q1], from = [0, 0.1, 0.34, 0.7];
  deep.forEach((k, i) => { c.fillStyle = k; const y = Math.round(mix(h, H, from[i])); c.fillRect(0, y, W, H - y); if (i) for (let x = 0; x < W; x += 2) { c.fillStyle = deep[i - 1]; c.fillRect(x + (i % 2), y, 1, 1); } });
  c.fillStyle = C.y5; for (let i = 0; i < 26; i++) { const u = rnd(i + 7.7), y = h + 2 + u * u * (H * 0.13); c.fillRect(Math.round(W / 2 + (rnd(i + 1.3) - 0.5) * W * (0.3 + u * 0.5)), Math.round(y), 3 + Math.round(u * 8), 1); }
  for (let i = 0; i < W / 2.4; i++) { const u = rnd(i + 0.13) ** 1.5, y = Math.round(h + 3 + u * (H - h)), w = 2 + u * 13, x = Math.round(rnd(i + 0.55) * W); c.fillStyle = u < 0.3 ? C.q5 : i % 3 ? C.q4 : C.q3; c.fillRect(x, y, Math.round(w), 1); if (u > 0.3) c.fillRect(x + 2, y - 1, Math.round(w * 0.5), 1); }
}
// foam where something stands in the water
const foam = (c, x, y, r, t) => { for (let i = 0; i < 7; i++) { const a = i / 6 - 0.5; shape(c, oval(x + a * r * 2, y + Math.sin(t * 2.1 + i * 1.7) * 1.2 + Math.abs(a) * -3, r * 0.22, 2.6), i % 2 ? C.foam : C.q5, 0); } };

// ---- the ship ----
const edge = (L, y, s) => { const u = (y - L.bow) / (L.H - L.bow); return L.x + s * mix(L.W * (L.wide ? 0.3 : 0.36), L.W * 0.56, u); };
// broken: 0 to 3, how much it has been through. It never gives way under one's feet
export function ship(c, L, broken = 0) {
  const { W, H, x, bow } = L, tip = bow - H * 0.028, wall = Math.max(9, H * 0.032);
  const rim = (o) => (k) => { k.moveTo(edge(L, H, -1) - o, H + 4); k.lineTo(edge(L, bow, -1) - o, bow); k.quadraticCurveTo(x - W * 0.17, tip - o * 0.4, x, tip - o * 0.6); k.quadraticCurveTo(x + W * 0.17, tip - o * 0.4, edge(L, bow, 1) + o, bow); k.lineTo(edge(L, H, 1) + o, H + 4); };
  // the bowsprit, with its ropes
  limb(c, [[x, tip + 2], [x, tip - H * 0.055]], 5, C.n3, 2.4); limb(c, [[x - 1.2, tip], [x - 1.2, tip - H * 0.05]], 1.4, C.n4, 0);
  shape(c, (k) => { rim(5)(k); k.closePath(); }, C.n2, 3);
  // boards that run towards the bow
  c.save(); c.beginPath(); rim(0)(c); c.closePath(); c.clip();
  c.fillStyle = C.n3; c.fillRect(0, tip - 4, W, H);
  const n = Math.max(12, Math.round(W / 17));
  for (let i = 0; i <= n; i++) {
    const u = i / n - 0.5, a = [x + u * W * 0.86, tip - 6], b = [x + u * W * 1.7, H + 4];
    if (i % 3 === 1) shape(c, poly(a, [a[0] + (W * 0.86) / n, a[1]], [b[0] + (W * 1.7) / n, b[1]], b), i % 2 ? '#96744c' : C.d2, 0);
    limb(c, [a, b], 1.5, C.n1, 0);
    for (let j = 0; j < 3; j++) { const v = (rnd(i * 3 + j) * 0.8 + 0.1) ** 0.8, p = [mix(a[0], b[0], v), mix(a[1], b[1], v)], q = mix((W * 0.86) / n, (W * 1.7) / n, v); limb(c, [p, [p[0] + q, p[1]]], 1.4, C.n1, 0); c.fillStyle = C.n1; c.fillRect(Math.round(p[0] + 2), Math.round(p[1] - 3), 1, 1); c.fillRect(Math.round(p[0] + q - 3), Math.round(p[1] - 3), 1, 1); }
  }
  // cracks and holes; always between the cannons and never under the hero
  const hurt = [[0.3, 0.9, 1], [0.62, 0.77, 1], [0.27, 0.72, 2], [0.66, 0.93, 2], [0.55, 0.71, 2], [0.88, 0.95, 3], [0.1, 0.94, 3], [0.6, 0.85, 3]].filter((q) => q[2] <= broken);
  hurt.forEach(([u, v, since], i) => {
    const p = [W * u, H * v], r = (since > 1 ? 8 : 6) * (H / 430);
    if (since > 1) { shape(c, blob([p[0] - r, p[1]], [p[0] - r * 0.4, p[1] - r * 0.5], [p[0] + r * 0.7, p[1] - r * 0.6], [p[0] + r, p[1] + r * 0.2], [p[0] + r * 0.1, p[1] + r * 0.6]), C.ink, 2); limb(c, [[p[0] - r * 1.2, p[1] + 1], [p[0] - r * 0.2, p[1] - r * 0.1]], 2, C.n4, 1); }
    limb(c, [[p[0] - r * 1.6, p[1] + r * 0.8], [p[0] - r * 0.5, p[1] + r * 0.1], [p[0] + r * 0.6, p[1] - r * 0.7], [p[0] + r * 1.7, p[1] - r * (i % 2 ? 0.6 : 1.3)]], 1.6, C.n1, 0);
  });
  c.restore();
  // the rail: posts, and a beam on them. Pieces go missing with time
  const post = (px, py, big, gone) => { limb(c, [[px, py + 1], [px, py - wall * big * (gone ? 0.45 : 1)]], 3.4 * big, C.n3, 2); };
  const beam = (a, b) => { limb(c, [a, b], 4.4, C.n3, 2.4); limb(c, [[a[0], a[1] - 1.2], [b[0], b[1] - 1.2]], 1.5, C.n4, 0); };
  const line = []; for (let i = 0; i <= 14; i++) { const u = i / 14, side = edge(L, bow, 1) - x, q = Math.abs(u * 2 - 1); line.push([x + (u * 2 - 1) * side, mix(tip, bow, q ** 2.2)]); }
  const out = { 1: [3], 2: [3, 10, 11], 3: [2, 3, 10, 11, 6] }[broken] || [];
  line.forEach((p, i) => post(...p, 0.8, out.includes(i)));
  line.slice(1).forEach((p, i) => { const q = line[i]; if (!out.includes(i)) beam([q[0], q[1] - wall * 0.8], [p[0], p[1] - wall * 0.8]); else { limb(c, [[q[0], q[1] - wall * 0.8], [mix(q[0], p[0], 0.35), q[1] - wall * 0.55]], 3, C.n3, 2); } });
  [-1, 1].forEach((s) => {
    const p = Array.from({ length: 7 }, (_, i) => { const y = mix(bow, H * 1.02, (i / 6) ** 1.3); return [edge(L, y, s), y, mix(0.8, 1.9, i / 6)]; }), lost = broken > 1 ? (s < 0 ? [2] : broken > 2 ? [3] : []) : [];
    p.slice(1).forEach((b, i) => { const a = p[i]; if (!lost.includes(i)) { limb(c, [[a[0], a[1] - wall * a[2]], [b[0], b[1] - wall * b[2]]], 3 + b[2] * 1.6, C.n3, 2.4); limb(c, [[a[0], a[1] - wall * a[2] - 1.4], [b[0], b[1] - wall * b[2] - 1.4]], 1.6, C.n4, 0); } });
    p.forEach((q, i) => post(q[0], q[1], q[2], lost.includes(i)));
  });
}
// A cannon from behind: it looks at the Kraken. lit: whether its lantern burns; kick: thrown back by its shot
export function cannon(c, [x, y], s, lit, kick = 0, t = 0) {
  c.save(); c.translate(x, y + kick * 5 * s); c.scale(s, s);
  shape(c, oval(0, 1, 22, 4), C.n1, 0);
  // the barrel goes away from us, up to its mouth
  shape(c, poly([-8, -14], [-6.5, -40], [6.5, -40], [8, -14]), C.i2, 2.4); shape(c, poly([-5.5, -14], [-4.5, -40], [-1, -40], [-1.5, -14]), C.i3, 0);
  shape(c, oval(0, -41, 8.4, 3.4), C.i2, 2.4); shape(c, oval(-1, -41.6, 6, 1.6), C.i3, 0); shape(c, poly([-8.6, -29], [8.6, -29], [8.8, -25], [-8.8, -25]), C.i3, 1.8);
  // its carriage and four wheels
  [-1, 1].forEach((q) => { shape(c, poly([q * 8, -22], [q * 14, -20], [q * 16, -4], [q * 7, -4]), C.n3, 2.2); shape(c, poly([q * 9.500, -19], [q * 11.5, -18.500], [q * 12, -7], [q * 9.5, -7]), C.n4, 0); shape(c, oval(q * 14, -2, 5, 5.5), C.n2, 2.2); shape(c, oval(q * 14, -2, 1.8, 2), C.i4, 0); });
  shape(c, poly([-9, -9], [9, -9], [10, -2], [-10, -2]), C.n3, 2);
  // its round end, with the knob
  shape(c, oval(0, -15, 10.5, 9.5), C.i2, 2.4); shape(c, oval(-3, -18, 4.6, 3.6), C.i3, 0); shape(c, oval(-4, -19.5, 1.8, 1.2), C.i4, 0); shape(c, oval(0, -13, 3.6, 3.6), C.i1, 1.6); shape(c, oval(-0.8, -14, 1.3, 1.1), C.i3, 0);
  // ready: a lantern beside it
  shape(c, poly([17, -20], [25, -20], [25, -9], [17, -9]), C.i1, 1.8); shape(c, poly([18.4, -18.5], [23.6, -18.500], [23.6, -10.500], [18.4, -10.5]), lit ? (Math.sin(t * 7 + x) > -0.3 ? C.f4 : C.f3) : C.i2, 0); if (lit) shape(c, oval(21, -14.5, 1.5, 2.6), C.f5, 0); limb(c, [[18.5, -22], [23.5, -22]], 1.8, C.i3, 1);
  c.restore();
}

// ---- its arms ----
// points along a soft line through some places
function along(pts, n) {
  const out = [], p = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 0; i <= n; i++) {
    const v = (i / n) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(v)), u = v - k, [a, b, e, f] = [p[k], p[k + 1], p[k + 2], p[k + 3]];
    const q = [0, 1].map((d) => 0.5 * (2 * b[d] + (e[d] - a[d]) * u + (2 * a[d] - 5 * b[d] + 4 * e[d] - f[d]) * u * u + (3 * b[d] - a[d] - 3 * e[d] + f[d]) * u ** 3)), last = out[i - 1];
    out.push([...q, last ? Math.atan2(q[1] - last[1], q[0] - last[0]) : 0]);
  }
  out[0][2] = out[1][2];
  return out;
}
const dots = (c, list, col) => { c.beginPath(); list.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, Math.max(0.3, r), 0, 7); }); c.fillStyle = col; c.fill(); };
// side: where its suckers are, 1 or -1. tone: 0 near, 1 far away and hazy
export function tube(c, line, r0, r1, side = 1, tone = 0) {
  const n = line.length - 1, at = (d, k) => line.map(([x, y, a], i) => { const r = mix(r0, r1, (i / n) ** 0.9); return [x - Math.sin(a) * r * d * side, y + Math.cos(a) * r * d * side, r * k]; });
  const [dark, base, light, high, soft] = tone ? [C.a0, C.a1, C.a2, C.a2, C.a2] : [C.black, C.a2, C.a3, C.a4, C.u1];
  c.beginPath(); at(0, 1).forEach(([x, y, r]) => { c.moveTo(x + r + 1.8, y); c.arc(x, y, r + 1.8, 0, 7); }); c.fillStyle = dark; c.fill();
  dots(c, at(0, 1), base); dots(c, at(0.62, 0.42), soft); dots(c, at(-0.3, 0.55), light); dots(c, at(-0.52, 0.2), high);
  if (tone) return;
  // rings of a darker hide, and suckers that get smaller towards the tip
  const body = at(0, 1); body.forEach(([x, y, r], i) => { if (i % 6 !== 3 || r < 3) return; const a = line[i][2]; limb(c, [[x + Math.sin(a) * r * 0.85 * side, y - Math.cos(a) * r * 0.85 * side], [x, y]], 1.6, C.a1, 0); });
  at(0.6, 1).forEach(([x, y, r], i) => { if (i % 3 || r < 2.2) return; shape(c, oval(x, y, r * 0.34, r * 0.3, line[i][2]), C.u3, 0); if (r > 5) shape(c, oval(x, y, r * 0.15, r * 0.13), C.u1, 0); });
}
const LEFT = [0, 1];
// The places an arm runs through. out: 0 under water, 1 all of it over the rail; it sways by a few pixels, and never its words
function path(L, i, t, out, calm) {
  const { W, H, slots, row } = L, s = LEFT.includes(i) ? 1 : -1, x = (u) => (s > 0 ? u : W - u), mine = slots.filter((q) => q[2] === i), top = mine[0][1], low = mine[1][1], col = s > 0 ? mine[0][0] : W - mine[0][0];
  const outer = i === 0 || i === 3, w = calm ? 0 : 1, sway = (n) => Math.sin(t * 1.1 + n + i * 1.9) * 3 * w, d = Math.max(20, Math.min(46, L.wide ? W * 0.055 : col * 0.62)), free = W / 2 - 60 * L.big; // free: beside the face, so that the eyes stay in sight
  const p = outer
    ? [[Math.max(-24, col - W * 0.3), H * 0.74], [Math.max(2, col - d * 1.5), low + row * 0.55], [Math.max(6, col - d * 1.25), low - row * 0.4], [Math.max(8, col - d), top - row * 0.1], [col - d * 0.2, top - row * 0.42], [col + d * 0.7, top - row * 0.32]]
    : [[Math.min(free, col + d * (L.wide ? 0.9 : 0.25)), L.bow + 16], [Math.min(free + 4, col + d * (L.wide ? 0.85 : 0.5)), low + row * 0.3], [col + d * 0.1, low - row * 0.35], [col - d * 0.75, low - row * 0.75], [col - d * 0.8, top - row * 0.2], [col - d * 0.05, top - row * 0.45], [col + d * 0.65, top - row * 0.2]];
  const away = (1 - ease(out)) * (H * 0.5);
  return p.map(([a, b], n) => { const f = n / (p.length - 1); return [x(a + sway(n) * f - (outer ? away * 0.35 : 0)), b + sway(n + 2) * f * 0.8 + away * (0.35 + f * 0.9)]; });
}
export const armAt = (L, i, u, t = 0) => { const l = along(path(L, i, t, 1, true), 30); return l[Math.round(u * 30)]; };
// one that strikes: how far it is with it (0 to 1), and from which side. it: 'slam', 'grab' or 'lash'
function blow(L, { it, side, u, to }) {
  const { W, H } = L, s = side, e = (v) => ease(v), foot = [L.x + s * (W * 0.5 + 14), H * 0.7], up = e(u / 0.36), hit = u > 0.36 ? e((u - 0.36) / 0.2) : 0, back = u > 0.76 ? e((u - 0.76) / 0.24) : 0, go = (a, b, d) => [0, 1].map((k) => mix(mix(mix(a[k], b[k], up), d[k], hit), a[k], back)), [hx, hy] = to;
  const rest = [[W * 0.5 * s + L.x + s * 20, H * 0.7], [L.x + s * W * 0.56, H * 0.6], [L.x + s * W * 0.6, H * 0.62], [L.x + s * W * 0.62, H * 0.7]];
  const high = it === 'grab' ? [[L.x + s * W * 0.4, H * 0.62], [L.x + s * W * 0.2, H * 0.56], [L.x + s * W * 0.02, H * 0.62], [L.x + s * W * 0.1, H * 0.7]] : [[L.x + s * W * 0.42, H * 0.56], [L.x + s * W * 0.3, H * 0.38], [L.x + s * W * 0.08, H * 0.34], [L.x - s * W * 0.03, H * 0.42]];
  const down = it === 'grab' ? [[hx + s * 60, hy - 24], [hx + s * 14, hy - 12], [hx - s * 22, hy - 26], [hx + s * 12, hy - 42]] : [[L.x + s * W * 0.4, H * 0.62], [hx + s * 52, hy - 48], [hx + s * 18, hy - 20], [hx - s * 24, hy - 5]];
  return [foot, ...rest.map((r, i) => go(r, high[i], down[i]))];
}
export function strike(c, L, m) { if (m.blow) tube(c, along(blow(L, m.blow), Math.round(Math.max(36, L.W * 0.16))), 15 * L.gun + 3, 4.5, -m.blow.side); }
// scars: a pale cut across it
function mark(c, line, u, r0, r1, bow = 1) { const i = Math.max(1, Math.min(line.length - 1, Math.round(u * (line.length - 1)))), [x, y, a] = line[i], r = mix(r0, r1, u ** 0.9); [[-1.200, C.a0, 3.2], [0, C.scar, 1.9]].forEach(([d, col, w]) => limb(c, [[x + Math.sin(a) * r * 0.95 + Math.cos(a) * d, y - Math.cos(a) * r * 0.95], [x + Math.cos(a) * 3 * bow, y + Math.sin(a) * 3 * bow], [x - Math.sin(a) * r * 0.8, y + Math.cos(a) * r * 0.8]], w, col, 0)); }
// m.arms: for each { out, scars: [how far along], cut: the places whose branch is gone, lash }
// which: the inner ones come up beyond the bow, behind the rail; the outer ones reach over the sides
export const INNER = [1, 2], OUTER = [0, 3];
export function arms(c, L, t, m, calm, which) {
  const thick = Math.max(9, Math.min(15, L.H * 0.031));
  which.forEach((i) => {
    const a = m.arms[i];
    if (a.out <= 0.01) return;
    const line = along(path(L, i, t, a.out, calm), Math.round(Math.max(40, L.W * 0.1))), s = LEFT.includes(i) ? 1 : -1, down = (1 - ease(a.out)) * L.H * 0.5;
    // the branches that hold the words: from the arm to behind the word, and a little curl beyond it
    L.slots.forEach(([x, y, arm], n) => {
      if (arm !== i) return;
      const near = line.reduce((b, p, k) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2 * 1.6; return d < b[0] ? [d, k] : b; }, [1e9, 0])[1], [bx, by] = line[Math.max(4, near)], gone = a.cut.has(n), yy = y + down;
      if (gone) { shape(c, oval(mix(bx, x, 0.22), mix(by, yy, 0.22), 6, 5), C.black, 0); shape(c, oval(mix(bx, x, 0.22), mix(by, yy, 0.22), 4.600, 3.6), C.scar, 0); shape(c, oval(mix(bx, x, 0.22), mix(by, yy, 0.22), 2, 1.5), C.scar2, 0); return; }
      const w = calm ? 0 : Math.sin(t * 1.3 + n) * 2;
      tube(c, along([[bx, by], [mix(bx, x, 0.5), yy + 5], [x + s * 6, yy + 3], [x + s * 26, yy - 3 + w], [x + s * 33, yy - 11 + w], [x + s * 27, yy - 14 + w]], 20), thick * 0.52, 2, -s);
    });
    tube(c, line, thick, 3, s);
    a.scars.forEach((u, k) => mark(c, line, u, thick, 3, k % 2 ? 1 : -1));
  });
}

// ---- its head ----
// m: { rise: 0 to 1 out of the water, jaw, kick: [x, y], lean, worn: 0 to 3, cuts: how many small ones, squint, dead }
export function head(c, L, t, m, calm) {
  const { big: S, water } = L, tired = m.worn > 2 ? 0.35 : m.worn > 1 ? 0.6 : 1, w = calm ? 0 : tired, br = Math.sin(t * 1.3) * 1.6 * w, sink = (1 - (m.rise ?? 1)) * 130 + (m.worn > 2 ? 7 : 0);
  const kick = m.kick || [0, 0], lean = m.lean || 0;
  c.save();
  c.beginPath(); c.rect(-20, -20, L.W + 40, water + 22); c.clip(); // what is under the water is not seen
  // far arms round about it: they are never within reach
  [-1, 1].forEach((s) => [[0.31, 60, 6, 0.4], [0.42, 38, 5, 1.9], [0.2, 26, 4, 3.3]].forEach(([u, high, r, o], n) => { const x = L.x + s * L.W * u * (L.wide ? 0.8 : 1), y = water + 6 + sink * 0.6, q = (k) => Math.sin(t * 0.8 + o + k) * 4 * w; tube(c, along([[x, y + 12], [x + s * 5, y - high * 0.45 * S], [x + s * (2 + n * 3) + q(0), y - high * 0.85 * S], [x - s * 9 + q(1), y - high * S], [x - s * 14 + q(1), y - high * 0.86 * S]], 18), r * S + 1, 1.6, s, 1); }));
  c.translate(L.x + kick[0], water + sink * S + kick[1]); c.scale(S, S); c.rotate(Math.sin(t * 0.5) * 0.025 * w + lean * 0.1);
  // the mantle: a great skull-like dome that leans over the ship
  const dome = blob([-46, 14], [-54, -22 + br], [-60, -58 + br], [-46, -96 + br], [-16, -118 + br], [16, -118 + br], [46, -96 + br], [60, -58 + br], [54, -22 + br], [46, 14]);
  [-1, 1].forEach((s) => { shape(c, poly([s * 48, -84 + br], [s * 90, -112 + br * 2], [s * 76, -88 + br], [s * 98, -84 + br * 2], [s * 74, -68 + br], [s * 88, -56 + br], [s * 54, -44]), C.a1, 3); [[84, -106], [90, -83], [80, -58]].forEach(([a, b]) => limb(c, [[s * 54, -68 + br], [s * a, b + br * 1.6]], 2.4, C.a3, 0)); });
  shape(c, dome, C.a2, 3.4);
  c.save(); c.beginPath(); dome(c); c.clip();
  shape(c, blob([-60, -40], [-56, -92], [-20, -122], [8, -120], [-14, -88], [-26, -50], [-34, 0]), C.a3, 0);
  shape(c, blob([-50, -64], [-42, -94], [-18, -110], [-16, -96], [-34, -74]), C.a4, 0); shape(c, oval(-32, -94, 6, 4, -0.7), C.a5, 0);
  shape(c, blob([62, -70], [44, -100], [40, -60], [44, -20], [40, 14], [64, 14]), C.a1, 0);
  // folds up the middle, spots, warts
  [-14, 0, 14].forEach((x, i) => limb(c, [[x, -112 + br + Math.abs(x) * 0.3], [x * 1.25, -84 + br], [x * 0.9, -62]], 2.4, i === 1 ? C.a1 : C.a2, 0));
  [[-26, -84, 5, 4], [-38, -52, 4, 3], [22, -96, 5, 4], [34, -78, 4, 3], [30, -58, 3, 2.4], [-14, -100, 3, 2.4], [48, -46, 3.4, 3]].forEach(([x, y, a, b]) => { shape(c, oval(x, y + br, a, b), C.a1, 0); shape(c, oval(x - 1, y - 1 + br, a * 0.5, b * 0.5), C.u1, 0); });
  c.restore();
  const jaw = (m.jaw || 0) * 15 + (m.worn > 2 ? 4 : 0);
  // the mouth: a beak in a dark hole, between arms that hang like a beard
  shape(c, blob([-20, -14], [0, -20], [20, -14], [18, 2 + jaw], [0, 9 + jaw], [-18, 2 + jaw]), C.ink, 2.4);
  if (jaw > 2) shape(c, oval(0, 0 + jaw * 0.5, 9, jaw * 0.5), C.u1, 0);
  shape(c, poly([-11, -15], [11, -15], [5, -2], [0, 4], [-5, -2]), C.i3, 2); shape(c, poly([-7, -14], [0, -14], [-1, -1]), C.i4, 0); shape(c, poly([-8, 6 + jaw], [8, 6 + jaw], [2, -1 + jaw], [0, -4 + jaw]), C.i2, 1.8);
  // eyes: deep in, with a brow like a cliff
  [-1, 1].forEach((s) => {
    const shut = m.dead || (m.squint && s < 0) || (m.worn > 2 && s > 0) ? 0.45 : !calm && t % 6.1 < 0.12 ? 0.15 : 1, look = (m.look || 0) * 2;
    shape(c, oval(s * 27, -38, 17, 13, s * -0.35), C.a0, 2);
    shape(c, oval(s * 26.500, -36.5, 12.5, 9.4 * shut, s * -0.35), m.dead ? C.grey : C.lime2, 0); shape(c, oval(s * 26.500 - 1, -38, 9.5, 6.4 * shut, s * -0.35), m.dead ? C.i4 : C.lime, 0);
    shape(c, oval(s * 25.500 + look, -36.500, 2.500, 7.6 * shut), C.black, 0); if (!m.dead) shape(c, oval(s * 25.500 + look - 3, -40.500, 1.600, 1.600), C.white, 0);
    limb(c, [[s * 7, -36], [s * 22, -49], [s * 47, -56]], 9, C.a2, 3); limb(c, [[s * 9, -39], [s * 22, -51], [s * 45, -58]], 3, C.a4, 0); limb(c, [[s * 14, -23], [s * 28, -23], [s * 40, -29]], 3, C.a3, 0);
    [[30, -57], [42, -61]].forEach(([a, b]) => shape(c, poly([s * a - 3.5, b], [s * a + s * 4, b - 11], [s * a + 3.5, b]), C.u3, 1.8));
  });
  // what the cannons have done: pale scars, torn skin
  const scars = [[-46, -74, 0.7, 20], [34, -88, -0.6, 22], [2, -72, 1.2, 18], [-34, -18, -0.3, 18], [46, -40, 1, 20], [-18, -104, 0.2, 22], [38, -14, 0.5, 16], [16, -56, -0.9, 16], [-54, -48, 1.3, 18]].slice(0, Math.min(3, m.worn || 0) * 3);
  scars.forEach(([x, y, a, l], i) => { const p = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + br + Math.sin(a) * u + Math.cos(a) * v]; shape(c, poly(p(-l / 2, 0), p(-l / 6, -3.6), p(l / 2, 0), p(l / 6, 3.6)), C.a0, 1); shape(c, poly(p(-l / 2 + 2, 0), p(-l / 6, -2), p(l / 2 - 2, 0), p(l / 6, 2)), i % 3 === 2 ? C.scar2 : C.scar, 0); limb(c, [p(-2, -5), p(2, 5)], 1.4, C.scar2, 0); });
  // its beard of arms, over the water
  for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5, q = Math.sin(t * 1.5 + i * 1.3) * 3 * w; tube(c, along([[u * 62, -8 + Math.abs(u) * 8], [u * 78 + q * 0.4, 6 + jaw * 0.4], [u * 88 + q, 22 + jaw * 0.3], [u * 96 + q * 1.4, 30]], 9), 6.4 - Math.abs(u) * 3, 2.4, u < 0 ? 1 : -1); }
  c.restore();
  if ((m.rise ?? 1) > 0.05) { foam(c, L.x, water + 1, 62 * S, t * (calm ? 0 : 1)); [-1, 1].forEach((s) => [0.31, 0.42, 0.2].forEach((u) => foam(c, L.x + s * L.W * u * (L.wide ? 0.8 : 1), water + 2, 9, t * (calm ? 0 : 1) + u * 9))); }
}
export const mouth = (L) => [L.x, L.water - 2 * L.big];
export const face = (L) => [L.x, L.water - 52 * L.big];
// ink: a cloud of drops from its mouth to where one stood
export function ink(c, { from, to, u }) {
  const p = (v) => [mix(from[0], to[0], v), mix(from[1], to[1], v) - Math.sin(v * Math.PI) * 26];
  for (let i = 0; i < 14; i++) { const v = u - i * 0.035; if (v < 0 || v > 1) continue; const [x, y] = p(v), r = mix(3, 15, v) * (1 - i * 0.045); shape(c, oval(x + (rnd(i) - 0.5) * r * 1.4, y + (rnd(i + 3) - 0.5) * r, r, r * 0.8), i < 5 ? C.ink : C.ink2, i ? 0 : 2); }
}
export function stain(c, { x, y, u }) { const k = 1 - ease(u); if (k <= 0.02) return; [[0, 0, 22, 7], [-22, 3, 9, 3.500], [24, -2, 8, 3], [12, 8, 7, 2.600], [-12, -7, 6, 2.2]].forEach(([a, b, r, q]) => shape(c, oval(x + a, y + b, r * k, q * k), C.ink, 0)); shape(c, oval(x - 6, y - 2, 7 * k, 1.6 * k), C.ink2, 0); }
// what is left of a branch: it tumbles into the sea
export function chunk(c, k) { c.save(); c.translate(k.x, k.y); c.rotate(k.a); tube(c, along([[-16, 2], [-4, -2], [8, 2], [17, -4], [15, -10]], 12), 6.5, 2, 1); shape(c, oval(-17, 2, 2.6, 5.600), C.scar, 1.6); c.restore(); }
