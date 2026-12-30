// The foreman of the mine: an ogre with a gear pick as heavy as a troll. hit: his pick comes down on you (0 to 1).
import { ease } from './pix.js';
import { put } from './figure.js';

const part = (u, a, b) => ease(Math.max(0, Math.min(1, (u - a) / (b - a))));
// how he stands, from what he is doing. S: 1 is as large as he was drawn
export function ogrePose(t, { hit = 0, hurt = 0, dead = 0, kick = [0, 0], step = 0, roar = 0, worn = 0 } = {}) {
  const b = Math.sin(t * 1.4), slow = Math.sin(t * 0.7), s = Math.sin(step * Math.PI * 2), tired = worn * 5;
  const up = part(hit, 0, 0.38) - part(hit, 0.38, 0.56), dn = part(hit, 0.42, 0.58) - part(hit, 0.76, 1);
  return {
    lean: slow * 3 + s * 13 + up * 16 - dn * 10 + kick[0] * 1.6, turn: s * 1.5,
    grow: dn * 0.3 - up * 0.05 + roar * 0.07, low: dn * 0.2 - up * 0.035 + dead * 0.16 + (b + 1) * 0.004 + tired * 0.004 + hurt * 0.05 - roar * 0.02, sway: 2 + Math.abs(s) * 3,
    parts: {
      head: { dx: slow * 1.5 - up * 3 + kick[0] * 0.4, dy: b * 1.2 + dn * 12 + up * -3 + tired + dead * 10 - roar * 4, rot: slow * 1.5 + s * 3 + up * 6 - dn * 4 + kick[0] * 0.7 + dead * 10, k: 1 + roar * 0.08 + dn * 0.1 },
      fist: { dx: -up * 5 + dn * 12, dy: b * 1.6 - up * 12 + dn * 14, rot: slow * 2 - s * 6 + up * 15 - dn * 14 + roar * 13 },
      weapon: { dx: up * 2 + dn * 14, dy: b * 1.4 - up * 24 - dn * 2 + dead * 22, rot: slow * 1.5 + s * 4 + up * 20 - dn * 152 + dead * 26, k: 1 + dn * 0.6 + up * 0.06 },
      left: { dy: -Math.max(0, s) * 11, dx: -Math.max(0, s) * 3 }, right: { dy: -Math.max(0, -s) * 11, dx: Math.max(0, -s) * 3 },
    },
  };
}
export const OGRE_TALL = 258;
export const ogre = (c, x, y, t, m, s) => put(c, 'ogre', { x: x + (m?.kick?.[0] || 0) * 0.4 + (m?.hurt ? Math.sin(m.hurt * 20) * 3 : 0), y, s, t, ...ogrePose(t, m) });
