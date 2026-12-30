// The dragon, so close that only its head and its two front legs find room; its wings are far wider than one can see.
// It keeps its head low and stares one down. The rules know it by: where() for the words and the wounds, dragon() and paw() to draw.
import { ease, mix } from './pix.js';
import { put } from './figure.js';

export const HIGH = 262; // from its feet up to the highest word, at size 1
export const dragonFlesh = { head: [0, 2, 38, 36], body: [0, -116, 88, 74] }; // the middle, and how far from it a blow may land
const NOSE = 189, scaleOf = (S) => Math.min(1, S / 1.02);
// how far its head is from where it rests, in points of the drawing
function headGoes(t, m) {
  const rear = m.rear || 0, lean = Math.max(0, Math.sin(t * 0.31)) ** 6;
  let x = Math.sin(t * 0.47) * 13 + Math.sin(t * 1.1) * 2, y = Math.sin(t * 0.73) * 5 - rear * 22 + lean * 6;
  if (m.to) { x = mix(x, m.to[0], m.near); y = mix(y, m.to[1] + 180 + 14, m.near); }
  if (m.kick) { x += m.kick[0]; y += m.kick[1]; }
  return [x, y, 1 + lean * 0.04 + (m.near || 0) * 0.1 - rear * 0.05];
}
export function where(W, G, t, m = {}, S = 1) {
  const x = W / 2, s = scaleOf(S), at = (a, b) => [x + a * S, G + b * S], [hx, hy, big] = headGoes(t, m), head = [x + hx * s, G + (hy - NOSE) * s];
  return { x, G, S, s, at, local: [hx, hy], big, head, mouth: [head[0], head[1] + 78 * big * s], words: [[-52, -172], [52, -172], [-52, -124], [52, -124], [0, -78], [-52, -76], [52, -76]].map(([dx, y]) => [at(0, y)[0] + dx, at(0, y)[1]]) };
}
// The longer the fight, the more of its horns are broken off: first the small left one, then the great right one, then the small right one.
const broken = (worn = 0) => [worn > 0.3 && [0, 60, 24, 88], worn > 0.55 && [150, 0, 184, 40], worn > 0.8 && [168, 60, 192, 88]].filter(Boolean);
export function dragon(c, W, G, t, m = {}, S = 1) {
  const s = scaleOf(S), [hx, hy, big] = headGoes(t, m), br = Math.sin(t * 1.6), flap = Math.sin(t * 0.9) * 2.5 + (m.wing || 0) * 13, jaw = m.jaw || 0, dead = m.dead || 0;
  const tilt = Math.sin(t * 0.47) * 2.4 + (m.hit || 0) * 7, claw = m.claw ? m.claw[0] : 0, rise = (m.rear || 0) * 10, hd = { dx: hx, dy: hy + dead * 10, rot: tilt, k: big };
  // the jaw hangs on the head: it goes and turns with it
  const a = tilt * (Math.PI / 180), down = 26 * big;
  put(c, 'dragon', { x: W / 2 + (m.kick?.[0] || 0) * 0.45 + (m.hurt ? Math.sin(m.hurt * 20) * 4 : 0), y: G, s, t, low: (br + 1) * 0.004 + dead * 0.03,
    parts: {
      wing: { rot: -flap, dy: br * 1.5 - rise }, wing2: { rot: flap, dy: br * 1.5 - rise },
      body: { dx: hx * 0.22, dy: br * 1.5 - rise },
      leg: { hide: claw > 0, dy: br * 0.8 }, leg2: { hide: claw < 0, dy: br * 0.8 },
      jaw: { dx: hx - Math.sin(a) * down, dy: hy + (big - 1) * 26 + dead * 10 + jaw * 15, rot: tilt, k: big },
      head: { ...hd, dy: hd.dy - jaw * 3, gone: broken(m.worn) },
    } });
  return where(W, G, t, m, S);
}
// the leg that strikes, over the knight: up at its shoulder, then down on them, and back
export function paw(c, W, G, t, m, S, down) {
  if (!m.claw) return;
  const [side, u] = m.claw, s = scaleOf(S), up = u < 0.35 ? ease(u / 0.35) : 1, blow = u > 0.35 ? ease((u - 0.35) / 0.2) : 0, back = u > 0.74 ? ease((u - 0.74) / 0.26) : 0;
  const go = (high, low) => mix(mix(mix(0, high, up), low, blow), 0, back), k = 1 + go(0.12, 0.42), key = side > 0 ? 'leg' : 'leg2', hide = {};
  for (const q of ['wing', 'wing2', 'body', 'leg', 'leg2', 'jaw', 'head']) if (q !== key) hide[q] = { hide: true };
  put(c, 'dragon', { x: W / 2, y: G, s, t, parts: { ...hide, [key]: { k, rot: side * go(-34, 6), dx: side * go(6, -72), dy: go(-128, (down - G) / s - 204 * 0.42) } } });
}
