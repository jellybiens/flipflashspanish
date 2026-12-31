// The small ones that come in rows: the trolls of the mine and the ghosts of Skull Island, six of each kind (_sprites/bosses/trolls.png, ghosts.png).
// Each has two pictures: at the ready, and with both arms in the air, to strike or to run for its life.
import { ease, layer } from './pix.js';
import { figure } from './figure.js';

function small(sheet, i, s) {
  const k = Math.round(s * 40) / 40, key = `${i}|${k}`;
  if (sheet.sizes.has(key)) return sheet.sizes.get(key);
  // smaller, and still clean pixels: each takes the colour that is most like all the others of its cell, never a mixture; then one dark line round the whole
  const { w, h } = sheet.data, W = Math.max(2, Math.round((w * k) / 2) * 2), H = Math.round(h * k), l = layer(W, H), from = layer(w, h);
  from.drawImage(sheet.image, (i % 6) * w, Math.floor(i / 6) * h, w, h, 0, 0, w, h);
  const src = from.getImageData(0, 0, w, h).data, im = l.createImageData(W, H), p = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const x0 = Math.floor((x * w) / W), y0 = Math.floor((y * h) / H), x1 = Math.max(x0 + 1, Math.round(((x + 1) * w) / W)), y1 = Math.max(y0 + 1, Math.round(((y + 1) * h) / H));
    let cell = [];
    for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) if (src[(v * w + u) * 4 + 3] > 127) cell.push((v * w + u) * 4);
    if (cell.length * 2 < (x1 - x0) * (y1 - y0)) continue;
    const dark = cell.filter((q) => src[q] + src[q + 1] + src[q + 2] < 120);
    if (dark.length * 2 >= cell.length) cell = dark;
    let best = cell[0], least = Infinity;
    for (const a of cell) { let d = 0; for (const b of cell) d += Math.abs(src[a] - src[b]) + Math.abs(src[a + 1] - src[b + 1]) + Math.abs(src[a + 2] - src[b + 2]); if (d < least) { least = d; best = a; } }
    p.set([src[best], src[best + 1], src[best + 2], 255], (y * W + x) * 4);
  }
  const on = Uint8Array.from({ length: W * H }, (_, q) => p[q * 4 + 3] && 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!on[y * W + x] && ((x && on[y * W + x - 1]) || (x < W - 1 && on[y * W + x + 1]) || (y && on[(y - 1) * W + x]) || (y < H - 1 && on[(y + 1) * W + x]))) p.set([13, 6, 20, 255], (y * W + x) * 4);
  if (sheet === figure('ghosts-flat')) for (let y = Math.round(H * 0.68); y < H; y++) for (let x = 0; x < W; x++) if (GRAIN[(x & 3) + (y & 3) * 4] < ((y / H - 0.68) / 0.3) * 17) p[(y * W + x) * 4 + 3] = 0; // it ends in smoke, not in feet
  l.putImageData(im, 0, 0);
  sheet.sizes.set(key, l.canvas);
  return l.canvas;
}
const GRAIN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// the same picture in one colour: struck
const plain = new Map();
function inOne(pic, colour) {
  let all = plain.get(pic);
  if (!all) plain.set(pic, (all = {}));
  if (!all[colour]) { const l = layer(pic.width, pic.height); l.drawImage(pic, 0, 0); l.globalCompositeOperation = 'source-in'; l.fillStyle = colour; l.fillRect(0, 0, pic.width, pic.height); all[colour] = l.canvas; }
  return all[colour];
}
// a green light all round it, three rings of pixels that get thinner
function glow(pic) {
  let all = plain.get(pic);
  if (!all) plain.set(pic, (all = {}));
  if (all.glow) return all.glow;
  const R = 5, w = pic.width + R * 2, h = pic.height + R * 2, src = pic.getContext('2d').getImageData(0, 0, pic.width, pic.height).data, l = layer(w, h), im = l.createImageData(w, h), solid = (x, y) => x >= 0 && y >= 0 && x < pic.width && y < pic.height && src[(y * pic.width + x) * 4 + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let d = 9;
    for (let j = -R; j <= R && d > 1; j++) for (let i = -R; i <= R; i++) if (solid(x - R + i, y - R + j)) d = Math.min(d, Math.hypot(i, j));
    if (d > R) continue;
    const q = (y * w + x) * 4;
    im.data.set([70, 255, 140, d <= 1.5 ? 190 : d <= 3 ? 95 : 42], q);
  }
  l.putImageData(im, 0, 0);
  return (all.glow = l.canvas);
}
// smoke that hangs about it and is left behind when it moves
const COLS = ['#0f5a45', '#1f8a5a', '#46d07a'];
function smoke(c, x, y, s, t, no, many) {
  const f = Math.floor(t * 10) / 10;
  for (let i = 0; i < many; i++) {
    const u = (f * (0.32 + (i % 3) * 0.07) + i * 0.37 + no * 0.21) % 1, a = i * 2.4 + no, r = Math.max(1, Math.round((9 - u * 6) * s * (0.8 + (i % 3) * 0.25))), px = Math.round(x + Math.sin(a + u * 3) * (15 + u * 13) * s), py = Math.round(y - u * (i % 2 ? 92 : 34) * s);
    c.globalAlpha = (1 - u) * (i % 2 ? 0.34 : 0.6); c.fillStyle = COLS[(i + (u < 0.4 ? 1 : 0)) % 3];
    for (let q = -r; q <= r; q++) { const w = Math.round(Math.sqrt(r * r - q * q)); c.fillRect(px - w, py + Math.round(q * 0.7), w * 2 + 1, 1); }
  }
  c.globalAlpha = 1;
}
// hurt: 0 to 1, it has been struck: a white flash, a jerk back with its arms thrown up, a red one
// x, y: its feet; s: how big (1 is close by); run: how fast it runs on the spot; hit: 0 to 1, it strikes; fear: it runs away; no: which one of them
export function mate(c, kind, { x, y, s, t, run = 0, hit = 0, no = 0, fear = 0, hurt = 0, side = 1, floor = 0 }) {
  const sheet = figure(`${kind}-flat`);
  if (!sheet.ready) return;
  const ghost = kind === 'ghosts', who = Math.abs(Math.round(no)) % 6, up = hit > 0 || fear || hurt > 0, blow = hit > 0.45 ? ease((hit - 0.45) / 0.2) * (hit > 0.8 ? 1 - ease((hit - 0.8) / 0.2) : 1) : 0;
  const pic = small(sheet, who + (up ? 6 : 0), s * 1.06 * (1 + blow * 0.22)), W = pic.width, H = pic.height, legs = Math.round((sheet.data.legs * H) / sheet.data.h);
  const w = t * (ghost ? 2.6 : fear ? 15 : 9) + no * 1.7, st = run ? 1 : 0.12, X = Math.round(x - W / 2 + Math.sin(w) * (ghost ? 3 : 1.6) * s * (run ? 1.4 : 1)), lift = (k) => Math.round(Math.max(0, Math.sin(w + (k ? Math.PI : 0))) * 9 * st * s);
  const bob = ghost ? Math.round((Math.sin(w * 0.9) * 3 + 5) * s) : Math.round(Math.abs(Math.sin(w)) * 4 * st * s), Y = Math.round(y - H + blow * 9 * s), now = !hurt ? pic : hurt < 0.3 ? inOne(pic, '#fff6e0') : hurt < 0.45 ? inOne(pic, ghost ? '#46d07a' : '#c43a1c') : pic;
  if (ghost) {
    const a = c.globalAlpha;
    // its light on the ground, far below it
    if (floor) { c.fillStyle = '#46d07a'; [[20, 0.1], [13, 0.12], [7, 0.12]].forEach(([r, q]) => { c.globalAlpha = a * q; for (let j = -2; j <= 2; j++) { const w2 = Math.round(r * s * 1.3 * Math.sqrt(1 - (j / 3) ** 2)); c.fillRect(Math.round(x) - w2, Math.round(floor + j), w2 * 2, 1); } }); }
    smoke(c, x, y - 4 * s, s, t, no, s < 0.42 ? 4 : 9);
    c.globalAlpha = a * (0.75 + Math.sin(t * 3 + no) * 0.25); if (s >= 0.3) c.drawImage(glow(pic), X - 5, Y - bob - 5); c.globalAlpha = a;
  }
  // the legs go on their own, a little; a ghost trails them
  const half = W / 2, cut = H - legs;
  if (ghost) { const drift = Math.round(Math.sin(w * 0.8 + 1) * 2 * s); c.drawImage(now, 0, cut, W, legs, X - drift, Y + cut - bob, W, legs); }
  else [0, 1].forEach((k) => c.drawImage(now, k * half, cut, half, legs, X + k * half, Y + cut - lift(k), half, legs));
  c.drawImage(now, 0, 0, W, cut + 1, X, Y - bob, W, cut + 1);
}
