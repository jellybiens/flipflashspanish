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

// Where everything is. top: how far down the box with the sentence reaches; k: how many points of the screen one pixel of the stage has.
// The deck is the narrow one of the levels. One stands right at the rail, and every word is on an arm of its own that comes up behind it.
const DEEP = 62; // of the deck, in pixels: see _sprites/make/boss_deck.py
export const RAIL = 40;
export function plan(W, H, top, k) {
  const wide = W / H > 1.1, row = 46 / k, size = Math.max(0.62, Math.min(0.9, H / 540)), floor = Math.round(H - DEEP - (wide ? 8 : 44)), rail = floor - RAIL;
  const n = wide ? 8 : 6, area = Math.min(W, (wide ? 1000 : 560) / k), left = (W - area) / 2;
  // two lines of words, one a little higher; the arms come up side by side
  const slots = Array.from({ length: n }, (_, i) => { const up = i % 2, c = wide ? (i + 0.5) / n : (Math.floor(i / 2) + 0.5) / 3; return [left + area * c, rail - 14 - row * (up ? 1.75 : 0.65), wide ? 0 : up ? 11 : -13]; });
  const high = slots[1][1], room = high - row * 0.7 - top, big = Math.max(0.45, Math.min(W * 0.47, room * 1.02, 135) / 118), water = Math.min(high - row * 0.35, top + 122 * big + 4);
  return { W, H, wide, row, slots, order: wide ? [3, 4, 2, 5, 1, 6, 0, 7] : [2, 0, 4, 3, 1, 5], rail, floor, water, horizon: water - 42 * big, x: W / 2, big, guns: [0.15, 0.36, 0.85].map((u) => [Math.round(W * u), floor + 12]), gun: Math.min(1, size * 1.05), size, home: { x: W / 2 + (wide ? 8 : 12), y: floor + 44, s: size } };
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
// picture: the deck of the levels. broken: 0 to 3, how much it has been through. It never gives way under one's feet
export function ship(c, L, broken = 0, picture = null) {
  const { W, rail, floor } = L, off = 15;
  if (picture) for (let x = -off; x < W; x += picture.width) c.drawImage(picture, x, rail);
  // pieces of the rail go missing with time: jagged ends are left
  const gone = [[0.26, 26, 1], [0.7, 34, 2], [0.05, 20, 3], [0.93, 26, 3]].filter((q) => q[2] <= broken);
  gone.forEach(([u, w, no]) => { const x0 = Math.round(W * u - w / 2); for (let i = 0; i < w; i++) { const end = Math.min(i, w - 1 - i), low = end < 5 ? 26 - end * 5 - ((i * 7 + no) % 3) * 2 : 0; c.clearRect(x0 + i, rail - 2, 1, RAIL - 4 - Math.max(0, low)); } });
  // cracks and holes; always between the cannons and never under the hero
  [[0.24, 0.62, 1], [0.7, 0.35, 1], [0.66, 0.78, 2], [0.08, 0.7, 2], [0.93, 0.8, 3], [0.29, 0.3, 3]].filter((q) => q[2] <= broken).forEach(([u, v, no], i) => {
    const x = Math.round(W * u), y = Math.round(floor + v * DEEP), w = 7 + no * 2;
    for (let j = -3; j <= 3; j++) { const half = Math.round(w * (1 - Math.abs(j) / 4.5) + ((i * 5 + j * 3 + 20) % 3)); c.fillStyle = Math.abs(j) === 3 ? '#20120e' : j < -1 ? '#0d0b1c' : '#180d0c'; c.fillRect(x - half, y + j, half * 2, 1); }
    c.fillStyle = '#9a683f'; c.fillRect(x - w + 2, y + 2, 5, 1); c.fillRect(x + 1, y - 2, 4, 1);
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
// Its arms are drawn anew ten times a second, each time as a whole: a wave runs through them from the rail to the tip.
const FPS = 10, beat = (t) => Math.floor(t * FPS) / FPS;
// where an arm comes over the rail, how far up it is cut
export const root = (L, i) => { const [x, , off] = L.slots[i], [w] = [L.W]; return Math.max(12, Math.min(w - 12, x + off)); };
export const neck = (L, i) => [root(L, i), L.rail - 9];
const ways = (L, i) => (root(L, i) < L.x ? 1 : -1);
// out: 0 under water, 1 up; back: 0 to 1, it bends back to strike
function stands(L, i, t, out, calm, back = 0) {
  const [x, y] = L.slots[i], bx = root(L, i), s = ways(L, i), low = L.rail + 22, high = low - y + L.row * 0.62, w = calm ? 0 : 1, wave = (n) => Math.sin(t * 2.6 - n * 0.95 + i * 1.7) * (1.5 + n * 1.25) * w, b = back * 16 * s;
  const p = [[bx, low], [bx + s * 1.5, low - high * 0.3], [bx - s * 7, low - high * 0.55], [bx - s * 5, low - high * 0.82], [mix(bx, x, 0.6) + s * 3, low - high * 1.02], [mix(bx, x, 0.7) + s * 16, low - high * 1.03], [mix(bx, x, 0.7) + s * 19, low - high * 0.92]], down = (1 - ease(out)) * (high + 40);
  return p.map(([a, q], n) => [a + wave(n) - b * (n / 6) ** 1.4 * 2, q + wave(n + 2) * 0.35 + down - back * n * 1.5]);
}
const THICK = (L) => Math.max(7, Math.min(10.5, L.H * 0.02));
// The blow over the rail, picture by picture: [how long, the places it runs through]. x: where it comes up, to: where it lands
// (0, 0 is where it lands; e is how far beside that it comes up)
const POSES = {
  up1: (e, r) => [[e, r + 24], [e * 1.03, r - 6], [e * 1.1, r - 34], [e * 1.02, r - 60], [e * 0.8, r - 70], [e * 0.66, r - 60]],
  up2: (e, r) => [[e, r + 24], [e * 1.05, r - 14], [e * 1.22, r - 52], [e * 1.3, r - 86], [e * 1.12, r - 108], [e * 0.86, r - 104]],
  up3: (e, r) => [[e, r + 24], [e * 1.04, r - 16], [e * 1.2, r - 58], [e * 1.42, r - 92], [e * 1.5, r - 116], [e * 1.28, r - 128]],
  high: (e, r) => [[e, r + 24], [e * 1.0, r - 20], [e * 0.94, r - 66], [e * 0.72, r - 104], [e * 0.3, r - 118], [-e * 0.1, r - 104]],
  fall: (e, r) => [[e, r + 24], [e * 0.96, r - 18], [e * 0.78, r - 46], [e * 0.4, r - 52], [-e * 0.05, r - 34], [-e * 0.42, r - 6]],
  flat: (e, r) => [[e, r + 24], [e * 0.98, r - 9], [e * 0.8, r + 6], [e * 0.5, -5], [0, -2], [-e * 0.52, -3]],
  jump: (e, r) => [[e, r + 24], [e * 0.98, r - 12], [e * 0.8, r + 2], [e * 0.48, -13], [0, -6], [-e * 0.5, -17]],
  lie1: (e, r) => [[e, r + 24], [e * 0.98, r - 8], [e * 0.8, r + 8], [e * 0.52, -4], [e * 0.04, -5], [-e * 0.5, -9]],
  lie2: (e, r) => [[e, r + 24], [e * 0.98, r - 8], [e * 0.82, r + 7], [e * 0.48, -6], [-e * 0.02, -2], [-e * 0.52, -4]],
  drag: (e, r) => [[e, r + 24], [e * 1.0, r - 10], [e * 0.9, r - 6], [e * 0.72, r + 18], [e * 0.5, -8], [e * 0.3, -14]],
  gone: (e, r) => [[e, r + 40], [e * 1.02, r + 20], [e * 1.04, r + 4], [e * 0.98, r - 8], [e * 0.9, r - 6], [e * 0.86, r + 4]],
};
const FILM = [[0.06, 'up1'], [0.14, 'up1', 'up2', 0.5], [0.2, 'up2'], [0.28, 'up3'], [0.4, 'up3', 'high', 0.12], [0.45, 'high'], [0.5, 'fall'], [0.56, 'flat'], [0.62, 'jump'], [0.68, 'lie1'], [0.74, 'lie2'], [0.8, 'lie1'], [0.88, 'drag'], [1.01, 'gone']];
export const LANDS = 0.5; // that is when it is on the deck
function blow(L, { from, to, u, held }) {
  const e = from - to[0], r = L.rail - to[1], f = held !== undefined ? [0, Math.floor(held * 5) % 2 ? 'lie1' : 'lie2'] : FILM.find((q) => u < q[0]), a = POSES[f[1]](e, r), b = f[2] ? POSES[f[2]](e, r) : a, v = f[3] || 0;
  return a.map((p, i) => [Math.round(to[0] + mix(p[0], b[i][0], v)), Math.round(to[1] + mix(p[1], b[i][1], v))]);
}
export function strike(c, L, m) { if (!m.blow) return; const line = along(blow(L, m.blow), 60), s = m.blow.from > m.blow.to[0] ? 1 : -1; tube(c, line, THICK(L) * 1.25, 3.5, -s); (m.blow.scars || []).forEach((u, k) => mark(c, line, u, THICK(L) * 1.25, 3.5, k % 2 ? 1 : -1)); }
export const lying = (L, b, u) => along(blow(L, { ...b, held: 0 }), 60)[Math.round(u * 60)].slice(0, 2);
// scars: a pale cut across it
function mark(c, line, u, r0, r1, bow = 1) { const i = Math.max(1, Math.min(line.length - 1, Math.round(u * (line.length - 1)))), [x, y, a] = line[i], r = mix(r0, r1, u ** 0.9); [[-1.200, C.a0, 3.2], [0, C.scar, 1.9]].forEach(([d, col, w]) => limb(c, [[x + Math.sin(a) * r * 0.95 + Math.cos(a) * d, y - Math.cos(a) * r * 0.95], [x + Math.cos(a) * 3 * bow, y + Math.sin(a) * 3 * bow], [x - Math.sin(a) * r * 0.8, y + Math.cos(a) * r * 0.8]], w, col, 0)); }
// m.arms: for each { out, cut, hide: it is the one that strikes }
export function arms(c, L, time, m, calm) {
  const t = beat(time), thick = THICK(L);
  m.arms.forEach((a, i) => {
    if (a.hide || a.out <= 0.01) return;
    const line = along(stands(L, i, t + (i % 3) * 0.03, a.out, calm, a.back), 46);
    if (!a.cut) return tube(c, line, thick, 2.4, -ways(L, i));
    // what is left of it stands behind the rail, and twitches
    const end = line.findIndex((p) => p[1] < L.rail - 9), [x, y] = line[Math.max(2, end)];
    tube(c, line.slice(0, Math.max(3, end)), thick, thick * 0.86, -ways(L, i));
    shape(c, oval(x, y, thick * 0.9, thick * 0.5), C.scar, 1.8); shape(c, oval(x, y, thick * 0.52, thick * 0.27), C.u2, 0); shape(c, oval(x, y, thick * 0.2, thick * 0.13), C.scar, 0);
  });
}
// The two at the sides lie over the rail all the time. Now and then one rises and slams down again.
const SIDE = [['lie1', 4], ['lie2', 4], ['lie1', 4], ['lie2', 4], ['lie1', 4], ['lie2', 3], ['up1', 1], ['up2', 2], ['up3', 4], ['high', 1], ['fall', 1], ['flat', 1], ['jump', 1]], ROUND = SIDE.reduce((n, q) => n + q[1], 0);
export function sides(c, L, time, m, calm) {
  if (!m.sides) return 0;
  let slams = 0;
  [-1, 1].forEach((s, k) => {
    let n = calm ? 0 : (Math.floor(time * FPS) + k * 19) % ROUND, i = 0;
    while (n >= SIDE[i][1]) n -= SIDE[i++][1];
    if (SIDE[i][0] === 'flat') slams = s;
    const e = s * 24, to = [L.x + s * (L.W / 2 - 30), L.floor + 14 + k * 8], pose = POSES[SIDE[i][0]](e, L.rail - to[1]), down = (1 - ease(m.sides)) * 150;
    tube(c, along(pose.map(([x, y], j) => [to[0] + x, to[1] + (y < -40 ? -40 + (y + 40) * 0.72 : y) + down * (j ? 1 : 0)]), 40), THICK(L) * 0.95, 2.6, -s);
  });
  return slams;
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
// what has been cut off: it topples, and drops into the sea behind the rail
export function chunk(c, L, q) {
  const f = Math.floor(q.t * 12), long = q.long, bend = [6, 11, 15, 10, 4, -5, -10][Math.min(6, f)] * q.side, pts = [[0, 0], [bend * 0.5, -long * 0.3], [bend, -long * 0.6], [bend * 0.4 + q.side * 5, -long * 0.88], [q.side * 17, -long * 0.94], [q.side * 20, -long * 0.8]], a = [0, 0.1, 0.26, 0.5, 0.82, 1.15, 1.45, 1.7][Math.min(7, f)] * q.side;
  const line = along(pts.map(([x, y]) => [q.x + x * Math.cos(a) - y * Math.sin(a), q.y + x * Math.sin(a) + y * Math.cos(a)]), 34);
  tube(c, line, THICK(L) * 0.9, 2.4, -q.side); shape(c, oval(line[0][0], line[0][1], THICK(L) * 0.85, THICK(L) * 0.45, a), C.scar, 1.6);
}
