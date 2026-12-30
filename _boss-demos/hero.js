// The heroes from behind, from the shared moves (docs/outfits.md; _sprites/make/hero_back.py). In place of knight.js, with the same call.
import { layer } from './pix.js';

const HERE = new URL('../_sprites/heroes/', import.meta.url).href, sheets = {};
// for the single file of the demo the pictures are put into the page
const pictures = () => globalThis.HERO_PICTURES;
export function heroSheet(name) {
  if (sheets[name]) return sheets[name];
  const mine = (sheets[name] = { ready: false, made: new Map() }), image = new Image();
  const inside = pictures()?.[name];
  Promise.all([inside ? inside.data : fetch(`${HERE}back-${name}.json`).then((r) => r.json()), new Promise((ok, no) => { image.onload = ok; image.onerror = no; image.src = inside ? inside.png : `${HERE}back-${name}.png`; })]).then(([data]) => Object.assign(mine, { data, image, ready: true }));
  return mine;
}
// what the fights call it, and which move that is. A move with u goes as far as u says, the others by the clock
const MOVES = { idle: 'ready', cut: 'swipe1', hurt: 'hurt', guard: 'guard', down: 'beaten', win: 'cheer', run: 'run', light: 'light', left: 'dodge-left', right: 'dodge-right', duck: 'beaten' };
const WHOLE = ['cut', 'hurt', 'guard', 'down', 'light', 'left', 'right', 'duck'];
// One picture at one size: made smaller once, with a clean edge, and kept.
function small(sheet, f, s, flip) {
  const step = Math.round(s * 40) / 40, key = `${f}|${step}|${flip}`;
  if (sheet.made.has(key)) return sheet.made.get(key);
  const { w, h, cols } = sheet.data, W = Math.max(1, Math.round(w * step)), H = Math.max(1, Math.round(h * step)), l = layer(W, H), c = l;
  c.imageSmoothingEnabled = step !== 1; c.imageSmoothingQuality = 'high';
  if (flip) { c.translate(W, 0); c.scale(-1, 1); }
  c.drawImage(sheet.image, (f % cols) * w, Math.floor(f / cols) * h, w, h, 0, 0, W, H);
  const im = l.getImageData(0, 0, W, H), p = im.data;
  for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i + 3] > 118 ? 255 : 0; for (let n = 0; n < 3; n++) p[i + n] = Math.round((p[i + n] - 128) * 1.08 + 128); }
  l.putImageData(im, 0, 0);
  if (sheet.made.size > 400) sheet.made.clear();
  sheet.made.set(key, l.canvas);
  return l.canvas;
}
export function hero(c, { x, y, t, name, pose = 'idle', u = 0, side = 1, s = 1 }) {
  const sheet = heroSheet(name);
  if (!sheet.ready) return;
  const { moves, foot, h, x: mid, w } = sheet.data, move = moves[pose === 'cut' && side < 0 ? 'swipe2' : MOVES[pose]] || moves.idle, all = move.ms.reduce((a, b) => a + b, 0);
  let left = WHOLE.includes(pose) ? Math.min(0.999, pose === 'duck' ? Math.min(0.42, u * 0.42) : u) * all : move.loop ? (t * 1000) % all : Math.min(all - 1, u * all || (t * 1000) % (all * 1.6)), i = 0;
  while (i < move.ms.length - 1 && left >= move.ms[i]) left -= move.ms[i++];
  const pic = small(sheet, move.f[i], s, false), k = pic.width / w;
  c.drawImage(pic, Math.round(x - mid * k), Math.round(y - (foot / h) * pic.height));
}

