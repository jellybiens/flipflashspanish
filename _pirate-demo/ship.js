// The ship: sky and islands far off, the sea, the rail with masts and ropes, the deck, and the hull in front. D: where the feet are.
import { C, blob, limb, oval, poly, shape } from '../_boss-demos/pix.js';

// how many pixels the picture is wide; more on a wide screen
export let WIDE = 240;
export const setWide = (w) => { WIDE = w; };
const rnd = (n) => { const s = Math.sin(n * 63.7) * 7919.3; return s - Math.floor(s); };
const each = (cam, share, step, go) => { const from = cam * share; for (let i = Math.floor(from / step) - 1; i <= (from + WIDE) / step + 1; i++) go(i * step - from, i); };

export function sea(c, cam, H, D, t) {
  const line = D - 44;
  [C.sky1, C.sky2, C.sky3].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, (line * i) / 3, WIDE, line / 3 + 1); if (i) for (let x = 0; x < WIDE; x += 2) { c.fillStyle = [C.sky1, C.sky2][i - 1]; c.fillRect(x, (line * i) / 3, 1, 2); c.fillRect(x + 1, (line * i) / 3 + 3, 1, 1); } });
  shape(c, oval(192, 26, 11, 11), C.f5, 0);
  each(cam + t * 6, 0.05, 90, (x, i) => { const y = 16 + rnd(i) * (line * 0.45); [[0, 0, 15], [12, 3, 11], [-12, 4, 10], [22, 6, 7]].forEach(([a, b, r]) => shape(c, oval(x + a, y + b, r, r * 0.55), '#fff6e0', 0)); });
  // islands
  each(cam, 0.12, 210, (x, i) => { const w = 40 + rnd(i) * 30, h = 14 + rnd(i + 0.4) * 14; shape(c, blob([x, line + 3], [x + w * 0.3, line - h], [x + w * 0.6, line - h * 0.7], [x + w, line + 3]), C.weed2, 0); shape(c, blob([x + w * 0.4, line + 3], [x + w * 0.62, line - h * 0.6], [x + w, line + 3]), C.weed, 0); shape(c, oval(x + w / 2, line + 1, w * 0.62, 2.4), C.sand, 0); [0.25, 0.7].forEach((u) => { const px = x + w * u, py = line - h * 0.8; limb(c, [[px, line - 2], [px + 3, py - 8]], 1.6, C.n4, 0); [-1, -0.4, 0.5, 1].forEach((a) => limb(c, [[px + 3, py - 8], [px + 3 + a * 7, py - 9 + Math.abs(a) * 4]], 1.8, C.weed, 0)); }); });
  // a ship far away
  each(cam - t * 3, 0.16, 520, (x) => { shape(c, blob([x, line - 2], [x + 26, line - 3], [x + 22, line + 4], [x + 4, line + 4]), C.n2, 0); limb(c, [[x + 13, line - 2], [x + 13, line - 24]], 1.2, C.n2, 0); shape(c, blob([x + 6, line - 21], [x + 21, line - 20], [x + 19, line - 7], [x + 8, line - 7]), C.cloth, 0); });
  c.fillStyle = C.sea3; c.fillRect(0, line, WIDE, H - line);
  [[0.25, 5, C.sea4, 26], [0.4, 13, C.sea2, 34], [0.55, 24, C.sea2, 40]].forEach(([s, y, k, gap], n) => { if (n) { c.fillStyle = [C.sea3, C.sea2, C.sea1][n]; c.fillRect(0, line + y + 4, WIDE, H); } each(cam + t * (4 + n * 5), s, gap, (x, i) => { limb(c, [[x, line + y + rnd(i) * 3], [x + 8 + rnd(i) * 9, line + y + rnd(i) * 3]], 1.4, n ? C.sea4 : C.foam, 0); }); });
}
export function rigging(c, cam, H, D, t) {
  each(cam, 1, 330, (x, i) => {
    // a mast with a sail that the wind fills
    const w = Math.sin(t * 1.3 + i) * 3;
    limb(c, [[x + 200, D], [x + 200, -5]], 9, C.n3); limb(c, [[x + 198, D], [x + 198, -5]], 2.4, C.n4, 0);
    const y = Math.max(Math.min(20, D - 138), D - 208); // on a low picture the sail hangs higher
    limb(c, [[x + 150, y], [x + 250, y]], 5, C.n3);
    shape(c, blob([x + 150, y + 2], [x + 250, y + 2], [x + 262 + w, y + 28], [x + 246, D - 92], [x + 200, D - 98 + w], [x + 154, D - 92], [x + 162 + w, y + 28]), i % 2 ? C.cloth : C.red2); limb(c, [[x + 176, y + 4], [x + 184 + w, y + 30], [x + 177, D - 96]], 1.4, i % 2 ? C.cloth2 : C.f1, 0); limb(c, [[x + 226, y + 4], [x + 236 + w, y + 30], [x + 226, D - 96]], 1.4, i % 2 ? C.cloth2 : C.f1, 0);
    [60, 90, 120].forEach((k) => shape(c, oval(x + 200, D - k * 0.35, 6, 2), C.d3, 1.4));
    // ropes to climb
    for (let k = 0; k < 4; k++) limb(c, [[x + 40 + k * 14, D - 16], [x + 82 + k * 2, -4]], 1.3, C.d2, 0);
    for (let y = 8; y < D - 20; y += 12) { const u = (D - 16 - y) / (D - 12); limb(c, [[x + 40 + 42 * u, y], [x + 82 + 6 * u, y]], 1.2, C.d2, 0); }
  });
  // the rail
  each(cam, 1, 26, (x) => { limb(c, [[x, D - 1], [x, D - 15]], 4, C.n3); });
  c.fillStyle = C.black; c.fillRect(0, D - 20, WIDE, 7); c.fillStyle = C.n4; c.fillRect(0, D - 19, WIDE, 5); c.fillStyle = C.d4; c.fillRect(0, D - 19, WIDE, 1);
}
// holes: [from, to] in the ship; through a wide one there is water
export function deck(c, cam, H, D, holes) {
  c.fillStyle = C.black; c.fillRect(0, D - 5, WIDE, H);
  c.fillStyle = C.d3; c.fillRect(0, D - 4, WIDE, 9); c.fillStyle = C.d4; c.fillRect(0, D - 4, WIDE, 2);
  each(cam, 1, 37, (x) => { c.fillStyle = C.d1; c.fillRect(Math.round(x), D - 4, 1, 9); });
  holes.forEach(([a, b]) => { c.clearRect(a - cam, D - 6, b - a, H); });
}
export function hull(c, cam, H, D, holes) {
  const top = D + 5, open = (x) => holes.some(([a, b]) => x > a - cam && x < b - cam);
  const part = (a, b) => {
    c.save(); c.beginPath(); c.rect(a, top, b - a, H - top); c.clip();
    c.fillStyle = C.n2; c.fillRect(a, top, b - a, H); c.fillStyle = C.black; c.fillRect(a, top, b - a, 2);
    for (let y = top + 2, n = 0; y < H; y += 11, n++) { c.fillStyle = n % 2 ? C.n2 : C.n3; c.fillRect(a, y, b - a, 10); c.fillStyle = C.n1; c.fillRect(a, y + 10, b - a, 1); each(cam, 1, 53, (x) => { c.fillStyle = C.n1; c.fillRect(Math.round(x + (n % 2) * 24), y, 1, 10); c.fillStyle = C.gold2; c.fillRect(Math.round(x + (n % 2) * 24) + 3, y + 3, 1, 1); }); }
    c.fillStyle = C.gold; c.fillRect(a, top + 13, b - a, 2);
    each(cam, 1, 118, (x) => { if (!open(x + 40)) { shape(c, oval(x + 40, top + 30, 9, 9), C.gold2); shape(c, oval(x + 40, top + 30, 6, 6), C.t1, 0); } });
    c.restore();
  };
  let x = 0;
  [...holes].sort((p, q) => p[0] - q[0]).forEach(([a, b, wide]) => {
    const l = a - cam, r = b - cam;
    if (r < 0 || l > WIDE) return;
    if (l > x) part(x, l);
    // splintered ends
    [[l, 1], [r, -1]].forEach(([k, s]) => [[0, 7], [4, 4], [8, 6]].forEach(([y, n]) => shape(c, poly([k - s * 3, D - 4 + y], [k + s * n, D - 3 + y], [k - s * 3, D - 1 + y]), C.d3, 1.2)));
    if (!wide) { shape(c, poly([l, H], [l, top], [r, top], [r, H]), null, 0); }
    x = Math.max(x, r);
  });
  if (x < WIDE) part(x, WIDE);
}
export function water(c, cam, H, D, holes, t) { holes.filter((h) => h[2]).forEach(([a, b]) => { const l = a - cam, w = b - a, y = Math.min(H - 14, D + 34); c.fillStyle = C.sea2; c.fillRect(l, y, w, H); for (let i = 0; i < 6; i++) limb(c, [[l + ((i * 17 + t * 9) % w), y + (i % 3) * 5], [Math.min(l + w, l + ((i * 17 + t * 9) % w) + 9), y + (i % 3) * 5]], 1.6, i % 2 ? C.sea4 : C.foam, 0); }); }
export function below(c, cam, H, D, holes) { holes.filter((h) => !h[2]).forEach(([a, b]) => { c.fillStyle = C.t1; c.fillRect(a - cam, D - 6, b - a, H); c.fillStyle = C.black; c.fillRect(a - cam + 5, D + 4, b - a - 10, H); }); }
