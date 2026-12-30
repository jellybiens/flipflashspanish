// The big ones of the fights: how each is drawn, where its head is, where the words are and where a blade may land.
import { C, more } from './pix.js';
import * as wyrm from './wyrm.js';
import { ogre, ogrePose, OGRE_TALL } from './ogre.js';
import { king, kingPose, KING_TALL } from './king.js';

more({ z1: '#0f3a2c', z2: '#1f7a4c', z3: '#3fc46c', z4: '#8df29a', z5: '#dcffd0' }); // the green of the ghosts, and of their smoke
// Two and two, an odd one below, on the boss itself. Where the screen is wide they float beside it: then all of it is to be seen.
export const wideStage = (W) => W >= 470;
export function places(W, y, gap) {
  const m = W / 2, a = 114, b = Math.min(206, m - 44);
  return wideStage(W) ? [[m - a, y], [m + a, y], [m - a, y + gap], [m + a, y + gap], [m, y + gap * 2], [m - b, y + gap / 2], [m + b, y + gap / 2]] : [[m - 52, y], [m + 52, y], [m - 52, y + gap], [m + 52, y + gap], [m, y + gap * 2], [m - 52, y + gap * 2], [m + 52, y + gap * 2]];
}
const gapOf = (S, W) => Math.max(wideStage(W) ? 44 : 35, 48 * S);
// for the two that stand on their feet: head and words are measured from the ground
const stands = (pose, head, first) => (W, G, t, m = {}, S = 1) => {
  const x = W / 2, at = (a, b) => [x + a * S, G + b * S], p = pose(t, m), hx = head[0] + p.lean * 0.75 + (p.parts.head.dx || 0), hy = (head[1] + (p.parts.head.dy || 0)) * (1 - p.low);
  return { x, G, S, s: S, at, local: [hx, hy], big: 1, head: at(hx, hy), words: places(W, G + first * S, gapOf(S, W)) };
};
export const CAST = {
  dragon: {
    tall: wyrm.HIGH + 22, most: 1.25, flesh: wyrm.dragonFlesh, draw: wyrm.dragon,
    where: (W, G, t, m, S) => { const p = wyrm.where(W, G, t, m, S); return { ...p, words: places(W, G - 172 * S, gapOf(S, W)) }; },
    scar: [C.w1, C.f3, C.b2, C.g2], bits: [C.g3, C.g4, C.g5, C.b2], glow: [C.white, C.f5, C.f3, C.f2],
    open: [[1, -26, -22], [1, 24, 22], [0, -98, -120], [1, 30, -28], [0, 92, -150], [0, 14, -70], [1, -22, 34], [0, 96, -70], [0, -92, -176], [1, 6, 4], [0, -70, -44], [0, 78, -186]],
    cry: 'roar', hurt: ['roar', 1], blow: 'hit', part: 'head',
  },
  ogre: {
    tall: OGRE_TALL + 4, most: 1, flesh: { head: [0, 4, 24, 22], body: [0, -108, 50, 56] }, draw: (c, W, G, t, m, S) => ogre(c, W / 2, G, t, m, S), where: stands(ogrePose, [0, -196], -148),
    scar: [C.l1, C.black, C.l4, C.black], bits: [C.l3, C.l4, C.n3, C.s2], glow: [C.white, C.l4, C.l2],
    open: [[0, -34, -128], [1, 10, 4], [0, 36, -84], [0, -10, -88], [1, -14, -8], [0, 42, -136], [0, -46, -72], [0, 14, -118], [1, 4, 14]],
    cry: 'goblin', hurt: ['goblin-hurt', 0.5], blow: 'hit',
  },
  king: {
    tall: KING_TALL + 2, most: 1, flesh: { head: [0, 4, 22, 26], body: [0, -130, 46, 66] }, draw: (c, W, G, t, m, S) => king(c, W / 2, G, t, m, S), where: stands(kingPose, [0, -240], -172),
    scar: [C.black, C.z4, C.p1, C.z3], bits: [C.o3, C.p2, C.p3, C.gold], glow: [C.white, C.z5, C.z4, C.z3],
    open: [[0, -36, -158], [1, 12, 10], [0, 40, -104], [0, -8, -112], [1, -16, 34], [0, 44, -168], [0, -44, -92], [0, 14, -140], [1, 6, 30]],
    cry: 'ghost-king', hurt: ['ghost-king', 1.3], blow: 'swing',
  },
};
