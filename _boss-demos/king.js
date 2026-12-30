// The king of the ghost pirates: a skeleton with a beard of blue and violet fire, a sword as long as a man, and a pistol for the end.
import { ease } from './pix.js';
import { put } from './figure.js';

const part = (u, a, b) => ease(Math.max(0, Math.min(1, (u - a) / (b - a))));
export const KING_TALL = 308;
// swing: the great blow, 0 to 1 (wound up to 0.4, down at 0.6); open: his sword is knocked aside; draw: the pistol comes up; step: walking
export function kingPose(t, { swing = 0, open = 0, draw = 0, step = 0, hurt = 0, dead = 0, kick = [0, 0], roar = 0, worn = 0 } = {}) {
  const b = Math.sin(t * 1.2), slow = Math.sin(t * 0.6), s = Math.sin(step * Math.PI * 2), tired = worn * 5;
  const up = part(swing, 0, 0.4) - part(swing, 0.4, 0.58), dn = part(swing, 0.44, 0.6) - part(swing, 0.8, 1);
  return {
    lean: slow * 4 + s * 15 - up * 26 + dn * 24 - open * 20 + draw * 6 + kick[0] * 1.7, turn: s * 1.4 - up * 2 + dn * 2 - open * 2.5,
    grow: dn * 0.32 - up * 0.07 + roar * 0.07 + draw * 0.06 - open * 0.06, low: dn * 0.16 - up * 0.03 + dead * 0.3 + (b + 1) * 0.004 + tired * 0.004 + hurt * 0.05 - roar * 0.02 + open * 0.03, sway: 3 + Math.abs(s) * 3 + dn * 3,
    parts: {
      head: { dx: slow * 1.6 - up * 5 + dn * 6 + kick[0] * 0.4 - open * 6, dy: b * 1.3 + dn * 12 + tired + dead * 14 - roar * 4, rot: slow * 1.6 + s * 3 - up * 6 + dn * 6 - open * 9 + kick[0] * 0.7 + dead * 12, k: 1 + roar * 0.07 + dn * 0.08, wave: [-34, 3, 5] },
      sword: { dx: -up * 14 + dn * 22 - open * 26, dy: b * 1.5 - up * 24 + dn * 16 - open * 16 + dead * 30, rot: slow * 2 + s * 5 - up * 40 + dn * 128 - open * 62 + dead * 74, k: 1 + dn * 0.42 + up * 0.04 },
      pistol: { dx: -(1 - draw) * 4 - draw * 14, dy: b * 1.2 + draw * 8, rot: 66 - draw * 58 + slow * 2 - s * 4 + dead * 16, k: 1 + draw * 0.34 },
      left: { dy: -Math.max(0, s) * 13, dx: -Math.max(0, s) * 3 }, right: { dy: -Math.max(0, -s) * 13, dx: Math.max(0, -s) * 3 },
    },
  };
}
export const king = (c, x, y, t, m, s) => put(c, 'king', { x: x + (m?.kick?.[0] || 0) * 0.4 + (m?.hurt ? Math.sin(m.hurt * 20) * 3 : 0), y, s, t, ...kingPose(t, m) });
