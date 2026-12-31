// The ogre and the king. Every frame of their moves is a picture (_sprites/bosses/<name>-moves.png), made by _sprites/bosses-rig from the owner's
// drawings with a skeleton. Here it is only chosen which one is shown, from what happens in the fight; nothing is bent or turned any more.
// m: the blow (0 to 1), open (its guard is down), stuck (its weapon is), pain { at, side, big }, roar, draw and shot (the pistol), lost (the pistol flies), step, dead.
import { figure, place } from './figure.js';
import { layer } from './pix.js';

const CALM = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches; // then nothing flashes
const at = (u, steps) => steps.findIndex((s) => u < s); // which of the steps u is in
export function moving(name, { blow, meet }) {
  const sheet = figure(name), marks = place(`${name}-hurt`);
  // which move, and which frame of it
  function pick(t, m) {
    const u = m[blow] || 0, loop = (many, fast) => Math.floor(t * fast) % many, P = m.pain, since = P ? t - P.at : 9;
    if (m.dead) return ['fall', at(Math.min(0.999, m.dead), [0.14, 0.32, 0.55, 0.8, 1])];
    if (m.shot) return ['fire', at(Math.min(0.999, m.shot), [0.25, 0.6, 1])];
    if (m.lost) return ['disarm', m.lost >= 1 ? 3 : at(m.lost, [0.25, 0.6, 1])];
    if (m.draw) return m.draw < 0.75 ? ['draw', at(m.draw, [0.1, 0.25, 0.45, 0.75])] : ['aim', loop(2, 5)];
    const blowing = u && !(m.stuck && u > 0.66);
    if (since < 0.44 && since >= 0 && !(blowing && u < meet)) {
      const deep = P.no % 3 === 2 && !m.stuck, kind = deep ? 'gut' : (m.stuck ? 'pin' : 'hurt') + (P.side > 0 ? 'R' : 'L');
      return [kind, m.stuck ? at(since, [0.18, 9]) : at(since, [0.12, 0.28, 9])];
    }
    if (m.open && m.open !== m.seen) { m.down = m.open < (m.seen || 0); m.seen = m.open; }
    if (m.open) return m.open > 0.96 ? ['open', loop(4, 4.5)] : m.down ? ['parry', 2] : ['parry', at(m.open, [0.35, 0.72, 1])];
    m.seen = 0;
    if (m.stuck && !blowing) return m.stuck < 1 ? ['back', m.stuck > 0.5 ? 0 : 1] : ['open', loop(4, 4.5)];
    if (u) return u < 0.1 ? ['wind', 0] : u < 0.22 ? ['wind', 1] : u < meet ? ['wind', 2 + loop(2, 11)] : u < 0.8 ? ['slash', at(u, [meet + 0.04, meet + 0.1, meet + 0.2, 0.8])] : ['back', u < 0.91 ? 0 : 1];
    if (m.roar) return ['roar', m.roar < 0.3 ? 0 : m.roar < 0.7 ? 1 : 2 + loop(2, 13)];
    if (m.step) return ['walk', Math.floor((m.step % 1) * 4)];
    return ['idle', loop(8, 5.5)];
  }
  const now = (t, m = {}) => { const [set, i] = pick(t, m); return { set, i, f: sheet.data.frames[set][i], x: Math.round((m.kick?.[0] || 0) * 0.35), flash: !CALM && !!m.pain && performance.now() - m.pain.real < 50 && !m.dead }; };
  // the frame with its wounds; pure magenta in them: that is gone. flash: for one moment all of it is bright, but for its lines.
  let made = null, key = '';
  function picture({ set, i, f, flash }, harm = [], s) {
    const k = [set, i, harm.join(''), flash, s].join();
    if (k === key) return made;
    const [sx, sy, w, h, X, Y] = f.at, l = layer(w, h);
    l.drawImage(sheet.image, sx, sy, w, h, 0, 0, w, h);
    if (marks.ready) f.spots.forEach((o, n) => { const p = harm[n] && (o[2 + harm[n]] || o[3]); if (p) l.drawImage(marks.image, p[0], p[1], p[2], p[3], p[4] - X, p[5] - Y, p[2], p[3]); });
    const im = l.getImageData(0, 0, w, h), p = im.data;
    for (let q = 0; q < p.length; q += 4) {
      if (!p[q + 3]) continue;
      if (p[q] === 255 && !p[q + 1] && p[q + 2] === 255) p[q + 3] = 0;
      else if (flash && p[q] + p[q + 1] + p[q + 2] > 150) for (let j = 0; j < 3; j++) p[q + j] = 255 - (255 - p[q + j]) * 0.5;
    }
    l.putImageData(im, 0, 0);
    key = k; made = { canvas: l.canvas, X, Y };
    if (s < 1) { // smaller, with a clean edge
      const a = Math.round(w * s), b = Math.round(h * s), r = layer(a, b);
      r.imageSmoothingEnabled = true; r.imageSmoothingQuality = 'high'; r.drawImage(l.canvas, 0, 0, a, b);
      const q = r.getImageData(0, 0, a, b); for (let j = 3; j < q.data.length; j += 4) q.data[j] = q.data[j] > 118 ? 255 : 0;
      r.putImageData(q, 0, 0); made = { canvas: r.canvas, X: X * s, Y: Y * s };
    }
    return made;
  }
  return {
    now: (t, m) => (sheet.ready ? now(t, m) : null),
    draw(c, x, y, t, m, s) {
      if (!sheet.ready) return;
      const n = now(t, m), k = Math.min(1, Math.round(s * 40) / 40), p = picture(n, m.harm, k), big = s / k;
      c.imageSmoothingEnabled = false;
      c.drawImage(p.canvas, Math.round(x + n.x * s + p.X * big), Math.round(y + p.Y * big), Math.round(p.canvas.width * big), Math.round(p.canvas.height * big));
    },
  };
}
