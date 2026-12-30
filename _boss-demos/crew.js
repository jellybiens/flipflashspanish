// The small ones that come in rows: the trolls of the mine and the ghosts of Skull Island, six of each kind (_sprites/bosses/trolls.png, ghosts.png).
// Each has two pictures: at the ready, and with both arms in the air, to strike or to run for its life.
import { ease, layer } from './pix.js';
import { figure } from './figure.js';

function small(sheet, i, s) {
  const k = Math.round(s * 40) / 40, key = `${i}|${k}`;
  if (sheet.sizes.has(key)) return sheet.sizes.get(key);
  const { w, h } = sheet.data, W = Math.max(2, Math.round((w * k) / 2) * 2), H = Math.round(h * k), l = layer(W, H);
  l.imageSmoothingEnabled = k !== 1; l.imageSmoothingQuality = 'high';
  l.drawImage(sheet.image, (i % 6) * w, Math.floor(i / 6) * h, w, h, 0, 0, W, H);
  const im = l.getImageData(0, 0, W, H), p = im.data;
  for (let q = 0; q < p.length; q += 4) { p[q + 3] = p[q + 3] > 112 ? 255 : 0; for (let n = 0; n < 3; n++) p[q + n] = (p[q + n] - 128) * 1.12 + 132; }
  l.putImageData(im, 0, 0);
  sheet.sizes.set(key, l.canvas);
  return l.canvas;
}
// x, y: its feet; s: how big (1 is close by); run: how fast it runs on the spot; hit: 0 to 1, it strikes; fear: it runs away; no: which one of them
export function mate(c, kind, { x, y, s, t, run = 0, hit = 0, no = 0, fear = 0 }) {
  const sheet = figure(kind);
  if (!sheet.ready) return;
  const ghost = kind === 'ghosts', who = Math.abs(Math.round(no)) % 6, up = hit > 0 || fear, blow = hit > 0.45 ? ease((hit - 0.45) / 0.2) * (hit > 0.8 ? 1 - ease((hit - 0.8) / 0.2) : 1) : 0;
  const pic = small(sheet, who + (up ? 6 : 0), s * 1.06 * (1 + blow * 0.22)), W = pic.width, H = pic.height, legs = Math.round((sheet.data.legs * H) / sheet.data.h);
  const w = t * (ghost ? 2.6 : fear ? 15 : 9) + no * 1.7, st = run ? 1 : 0.12, X = Math.round(x - W / 2 + Math.sin(w) * (ghost ? 3 : 1.6) * s * (run ? 1.4 : 1)), lift = (k) => Math.round(Math.max(0, Math.sin(w + (k ? Math.PI : 0))) * 9 * st * s);
  const bob = ghost ? Math.round((Math.sin(w * 0.9) * 3 + 5) * s) : Math.round(Math.abs(Math.sin(w)) * 4 * st * s), Y = Math.round(y - H + blow * 9 * s);
  // the legs go on their own, a little; a ghost trails them
  const half = W / 2, cut = H - legs;
  if (ghost) { const drift = Math.round(Math.sin(w * 0.8 + 1) * 2 * s); c.drawImage(pic, 0, cut, W, legs, X - drift, Y + cut - bob, W, legs); }
  else [0, 1].forEach((k) => c.drawImage(pic, k * half, cut, half, legs, X + k * half, Y + cut - lift(k), half, legs));
  c.drawImage(pic, 0, 0, W, cut + 1, X, Y - bob, W, cut + 1);
}
