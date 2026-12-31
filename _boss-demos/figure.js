// The big ones, put together from their parts (_sprites/bosses, made by _sprites/make/bosses.py). A pose turns and moves parts, and then bends
// the whole body: it leans, crouches, and its upper half comes nearer. The feet stay where they are, so there is weight in it.
import { layer } from './pix.js';

const HERE = new URL('../_sprites/bosses/', import.meta.url).href, sheets = {};
export function figure(name) {
  if (sheets[name]) return sheets[name];
  const mine = (sheets[name] = { ready: false, sizes: new Map() }), image = new Image(), inside = globalThis.BOSS_PICTURES?.[name];
  mine.loaded = Promise.all([inside ? inside.data : fetch(`${HERE}${name}.json`).then((r) => r.json()), new Promise((ok, no) => { image.onload = ok; image.onerror = no; image.src = inside ? inside.png : `${HERE}${name}.png`; })]).then(([data]) => Object.assign(mine, { data, image, ready: true }));
  return mine;
}
// The sheet at one size, made once: smaller with a clean edge, and never larger than it was drawn. Pixels as whole numbers, so that they are quick to move.
function sized(sheet, s) {
  const k = Math.min(1, Math.round(s * 20) / 20);
  if (sheet.sizes.has(k)) return sheet.sizes.get(k);
  const w = Math.round(sheet.image.width * k), h = Math.round(sheet.image.height * k), l = layer(w, h);
  l.imageSmoothingEnabled = k !== 1; l.imageSmoothingQuality = 'high';
  l.drawImage(sheet.worn || sheet.image, 0, 0, w, h);
  const im = l.getImageData(0, 0, w, h), p = im.data;
  for (let i = 3; i < p.length; i += 4) p[i] = p[i] > 118 ? 255 : 0;
  const made = { k, w, h, px: new Uint32Array(p.buffer), canvas: l.canvas };
  l.putImageData(im, 0, 0);
  sheet.sizes.set(k, made);
  return made;
}
// the picture of a place, with its ground on line 300
const lands = {};
export function place(name) {
  if (lands[name]) return lands[name];
  const mine = (lands[name] = { ready: false, image: new Image() });
  mine.loaded = new Promise((ok, no) => { mine.image.onload = () => { mine.ready = true; ok(); }; mine.image.onerror = no; mine.image.src = globalThis.BOSS_PICTURES?.[name]?.png || `${HERE}${name}.png`; });
  return mine;
}
// What the blade has done is part of its picture (_sprites/bosses/<name>-hurt.png, made by _sprites/make/boss_hurt.py), so it moves, bends and grows
// with the body. levels: for each place of `hurt` 0 whole, 1 struck, 2 struck deep. Pure magenta: that pixel is gone, it has broken off.
export function harm(name, levels = []) {
  const sheet = figure(name), marks = place(`${name}-hurt`), key = levels.join('');
  if (!sheet.ready || !marks.ready || (sheet.harmed || '') === key) return;
  sheet.harmed = key; sheet.worn = null; sheet.sizes.clear();
  if (!levels.some(Boolean)) return;
  const { width: w, height: h } = sheet.image, l = layer(w, h);
  l.drawImage(sheet.image, 0, 0);
  sheet.data.hurt.forEach((s, i) => { if (!levels[i]) return; const [x, y, a, b, X, Y] = levels[i] > 1 ? s.b : s.a; l.drawImage(marks.image, x, y, a, b, X, Y, a, b); });
  const im = l.getImageData(0, 0, w, h), px = new Uint32Array(im.data.buffer);
  for (let i = 0; i < px.length; i++) if (px[i] === 0xffff00ff) px[i] = 0;
  l.putImageData(im, 0, 0);
  sheet.worn = l.canvas;
}
let room = null; // where it is put together before it is bent
const TURN = Math.PI / 180;
// Puts the figure on the canvas. x, y: where its feet are; s: how large (1: as drawn; more only when it comes nearer).
// parts: for each { rot (degrees), dx, dy, k (size), hide, flip, long: [from, to, more]: a band of it is drawn out by so many pixels }; lean: how far the top goes to the side; grow: how much larger the top gets;
// taper: how much larger its end is than where it hangs on; low: how much it crouches (0 to 1); sway: how far what hangs down moves; pick(px): for a part of the picture only
export function put(c, name, { x, y, s = 1, parts = {}, lean = 0, grow = 0, low = 0, sway = 0, t = 0, turn = 0 }) {
  const sheet = figure(name);
  if (!sheet.ready) return;
  const d = sheet.data, own = sized(sheet, s), k = own.k, near = s / k, over = d.over || 110;
  const rw = Math.round((d.w + over * 2) * k), rh = Math.round((d.h + over * 2) * k), O = over * k;
  if (!room || room.length !== rw * rh) room = new Uint32Array(rw * rh); else room.fill(0);
  // what lies beyond the edges of the stage is not worth the time
  const seen = (px) => (px - x) / near + d.middle * k + O, bend = Math.abs(lean) * k * 2.2 + Math.abs(turn) * 8 + 12, L0 = Math.max(0, Math.floor(seen(0) - bend)), R0 = Math.min(rw - 1, Math.ceil(seen(c.canvas.width) + bend));
  for (const key of d.order) {
    const p = d.parts[key], m = parts[key] || {};
    if (m.hide) continue;
    const pic = d.parts[p.of || key], size = m.k || 1, taper = m.taper || 0, a = (m.rot || 0) * TURN, cos = Math.cos(a) / size, sin = Math.sin(a) / size, flip = p.flip ? -1 : 1;
    // the point it turns around, in the room; and in its own picture
    const ax = (p.at[0] + (m.dx || 0)) * k + O, ay = (p.at[1] + (m.dy || 0)) * k + O, bx = (p.at[0] - p.left) * k, by = (p.at[1] - p.top) * k, w = pic.w * k, h = (pic.h + (m.long?.[2] || 0)) * k, reach = h - by, sx = Math.round(pic.x * k);
    // how far it reaches
    const cs = [[0, 0], [w, 0], [0, h], [w, h]].map(([u, v]) => { const X = (u - bx) * size * (1 + taper), Y = (v - by) * size * (v > by ? 1 + taper / 2 : 1); return [ax + X * Math.cos(a) - Y * Math.sin(a), ay + X * Math.sin(a) + Y * Math.cos(a)]; });
    const x0 = Math.max(L0, Math.floor(Math.min(...cs.map((q) => q[0])))), x1 = Math.min(R0, Math.ceil(Math.max(...cs.map((q) => q[0])))), y0 = Math.max(0, Math.floor(Math.min(...cs.map((q) => q[1])))), y1 = Math.min(rh - 1, Math.ceil(Math.max(...cs.map((q) => q[1]))));
    const still = !a && size === 1, W = Math.floor(w), Hh = Math.floor(pic.h * k), band = m.long && m.long.map((q) => q * k);
    for (let Y = y0; Y <= y1; Y++) {
      const dy = Y + 0.5 - ay, wind = m.wave && dy > m.wave[0] * k ? Math.round(Math.sin(t * m.wave[2] + dy * 0.09) * m.wave[1] * k * Math.max(0, Math.min(1, (dy / k - m.wave[0]) / 40))) : 0;
      for (let X = x0; X <= x1; X++) {
        const dx = X + 0.5 - ax + wind;
        let u = still ? dx + bx : dx * cos + dy * sin + bx;
        let v = still ? dy + by : dy * cos - dx * sin + by;
        if (taper && v > by) { const z = (reach * (Math.sqrt(1 + (2 * taper * (v - by)) / reach) - 1)) / taper; u = bx + (u - bx) / (1 + (taper * z) / reach); v = by + z; } // nearer and nearer towards its end
        if (band && v > band[0]) v = v < band[1] + band[2] ? band[0] + ((v - band[0]) * (band[1] - band[0])) / (band[1] - band[0] + band[2]) : v - band[2];
        if (flip < 0) u = w - u;
        if (m.gone && m.gone.some(([a0, b0, a1, b1]) => u > a0 * k && u < a1 * k && v > b0 * k && v < (b1 + ((Math.floor(u / k) * 7) % 5)) * k)) continue;
        const U = Math.floor(u), V = Math.floor(v);
        if (U < 0 || V < 0 || U >= W || V >= Hh) continue;
        const q = own.px[V * own.w + sx + U];
        if (q) room[Y * rw + X] = q;
      }
    }
  }
  // bent, and onto the stage
  const cw = c.canvas.width, ch = c.canvas.height, foot = d.foot * k + O, mid = d.middle * k + O, tall = d.foot * k, tallNow = tall * near * (1 - low), hang = (d.wave?.[0] || 1e9) * k + O;
  const top = Math.max(0, Math.floor(y - (foot * near * (1 - low)))), end = Math.min(ch, Math.ceil(y + (rh - foot) * near));
  if (end <= top) return;
  const im = c.getImageData(0, top, cw, end - top), px = new Uint32Array(im.data.buffer), cosT = Math.cos(turn * TURN), sinT = Math.sin(turn * TURN);
  for (let Y = top; Y < end; Y++) {
    const up = (y - Y - 0.5) / tallNow, h = Math.max(0, up), V0 = foot - up * tall;
    if (V0 < 0 || V0 >= rh) continue;
    const row = near * (1 + grow * h), shift = lean * k * h ** 1.5, wave = V0 > hang && sway ? Math.round(Math.sin(t * 2.2 + V0 * 0.05) * sway * Math.min(1, (V0 - hang) / 40)) : 0;
    const from = Math.max(0, Math.floor(x + shift - mid * row)), to = Math.min(cw, Math.ceil(x + shift + (rw - mid) * row));
    for (let X = from; X < to; X++) {
      let u = (X + 0.5 - x - shift) / row + mid, v = V0;
      if (turn) { const a = u - mid, b = v - foot; u = a * cosT + b * sinT + mid; v = b * cosT - a * sinT + foot; }
      const U = Math.floor(u + (V0 > hang && Math.abs(u - mid) > 20 * k ? wave : 0)), Vv = Math.floor(v);
      if (U < 0 || U >= rw || Vv < 0 || Vv >= rh) continue;
      const q = room[Vv * rw + U];
      if (q) px[(Y - top) * cw + X] = q;
    }
  }
  c.putImageData(im, 0, top);
}
