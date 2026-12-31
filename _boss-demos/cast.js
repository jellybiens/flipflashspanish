// The big ones of the fights: how each is drawn, where its head is, where the words are, and where a place of its picture is now (spot).
import { C, more } from './pix.js';
import * as wyrm from './wyrm.js';
import { ogre, ogreNow, OGRE_TALL } from './ogre.js';
import { king, kingNow, KING_TALL } from './king.js';

more({ z1: '#0f3a2c', z2: '#1f7a4c', z3: '#3fc46c', z4: '#8df29a', z5: '#dcffd0' }); // the green of the ghosts, and of their smoke
// Two and two, an odd one below, on the boss itself. Where the screen is wide they float beside it: then all of it is to be seen.
export const wideStage = (W) => W >= 470;
export function places(W, y, gap) {
  const m = W / 2, a = 114, b = Math.min(206, m - 44);
  return wideStage(W) ? [[m - a, y], [m + a, y], [m - a, y + gap], [m + a, y + gap], [m, y + gap * 2], [m - b, y + gap / 2], [m + b, y + gap / 2]] : [[m - 52, y], [m + 52, y], [m - 52, y + gap], [m + 52, y + gap], [m, y + gap * 2], [m - 52, y + gap * 2], [m + 52, y + gap * 2]];
}
// Those two are narrower than the stage: the words float at their sides, and the body is free for the blade. An odd one lies on the belt.
const beside = (W, y, gap) => { const m = W / 2, a = Math.min(132, m - 33); return [[m - a, y], [m + a, y], [m - a, y + gap], [m + a, y + gap], [m, y + gap * 2.35], [m - a, y + gap * 2], [m + a, y + gap * 2]]; };
const gapOf = (S, W) => Math.max(wideStage(W) ? 44 : 35, 48 * S);
// for the two that stand on their feet: head and words are measured from the ground, and every frame knows where its head and its weak places are
const stands = (now, first) => (W, G, t, m = {}, S = 1) => {
  const x = W / 2, at = (a, b) => [x + a * S, G + b * S], n = now(t, m), [hx, hy] = n ? n.f.head : [0, -190];
  return { x, G, S, s: S, at, now: n, big: 1, head: at(hx + (n?.x || 0), hy), words: beside(W, G + first * S, 50 * S) };
};
const spotOf = (P, i) => { const o = P.now?.f.spots[i] || [0, -100]; return P.at(o[0] + (P.now?.x || 0), o[1]); }, bare = (P, i) => !!P.now?.f.spots[i][2];
export const CAST = {
  dragon: {
    sheet: 'dragon', spot: wyrm.spotOf, tall: wyrm.HIGH + 22, most: 1.25, draw: wyrm.dragon,
    where: (W, G, t, m, S) => { const p = wyrm.where(W, G, t, m, S); return { ...p, words: places(W, G - 172 * S, gapOf(S, W)) }; },
    bits: [C.g3, C.g4, C.g5, C.b2], glow: [C.white, C.f5, C.f3, C.f2],
    cry: 'roar', hurt: ['roar', 1], blow: 'hit', part: 'head',
  },
  ogre: {
    sheet: 'ogre-moves', frames: true, spotOf, bare, tall: OGRE_TALL + 4, most: 1, draw: (c, W, G, t, m, S) => ogre(c, W / 2, G, t, m, S), where: stands(ogreNow, -158),
    bits: [C.l3, C.l4, C.n3, C.s2], glow: [C.white, C.l4, C.l2],
    cry: 'goblin', hurt: ['goblin-hurt', 0.5], blow: 'hit',
  },
  king: {
    sheet: 'king-moves', frames: true, spotOf, bare, tall: KING_TALL + 2, most: 1, draw: (c, W, G, t, m, S) => king(c, W / 2, G, t, m, S), where: stands(kingNow, -172),
    bits: [C.o3, C.p2, C.p3, C.gold], glow: [C.white, C.z5, C.z4, C.z3],
    cry: 'ghost-king', hurt: ['ghost-king', 1.3], blow: 'swing',
  },
};
