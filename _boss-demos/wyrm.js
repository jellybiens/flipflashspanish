// The dragon, so close that only its head and its two front legs find room; its wings are far wider than one can see.
// It keeps its head low and stares one down. The rules know it by: where() for the words and the wounds, dragon() and paw() to draw.
import { ease, mix } from './pix.js';
import { put } from './figure.js';

export const HIGH = 262; // from its feet up to the highest word, at size 1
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
function face(t, m) {
  const [hx, hy, big] = headGoes(t, m), dead = m.dead || 0, tilt = Math.sin(t * 0.47) * 2.4 + (m.hit || 0) * 7, wide = [2, 26, Math.round((m.jaw || 0) * 20)];
  // the jaw hangs on the head: it goes and turns with it
  const a = tilt * (Math.PI / 180), down = 26 * big;
  return {
    jaw: { dx: hx - Math.sin(a) * down, dy: hy + (big - 1) * 26 + dead * 10, long: wide, rot: tilt, k: big },
    head: { dx: hx, dy: hy + dead * 10, rot: tilt, k: big, long: [186, 212, wide[2]], gone: broken(m.worn) },
  };
}
export function dragon(c, W, G, t, m = {}, S = 1) {
  const s = scaleOf(S), [hx] = headGoes(t, m), br = Math.sin(t * 1.6), flap = Math.sin(t * 0.9) * 2.5 + (m.wing || 0) * 13, dead = m.dead || 0;
  const claw = m.claw && m.claw[1] > STRIKES ? m.claw[0] : 0, raised = m.claw && !claw ? m.claw[0] : 0, arm = raised ? reach(m.claw) : {}, rise = (m.rear || 0) * 10;
  put(c, 'dragon', { x: W / 2 + (m.kick?.[0] || 0) * 0.45 + (m.hurt ? Math.sin(m.hurt * 20) * 4 : 0), y: G, s, t, low: (br + 1) * 0.004 + dead * 0.03,
    parts: {
      wing: { rot: -flap, dy: br * 1.5 - rise }, wing2: { rot: flap, dy: br * 1.5 - rise },
      body: { dx: hx * 0.22, dy: br * 1.5 - rise },
      leg: { hide: claw > 0, dy: br * 1.5 - rise, ...(raised > 0 ? arm : 0) }, leg2: { hide: claw < 0, dy: br * 1.5 - rise, ...(raised < 0 ? arm : 0) },
      ...face(t, m),
    } });
  return where(W, G, t, m, S);
}
// Where a place of its picture is now (dx, dy: from its middle and from the ground).
export const spotOf = (P, part, [dx, dy]) => (part === 'head' ? [P.head[0] + dx * P.big * P.s, P.head[1] + (dy + NOSE) * P.big * P.s] : [P.x + dx * P.s, P.G + dy * P.s]);
// The leg that strikes. It turns about its shoulder and never leaves it: back and up, then forward and down on the knight. Its shoulder stays as large as it
// was and behind the head; only towards the claws it gets larger, for they are what comes near.
const STRIKES = 0.36; // from then on it is before the knight
function reach([side, u], far = 0.4) {
  const up = Math.min(1, ease(u / 0.35)), blow = u > 0.35 ? ease((u - 0.35) / 0.17) : 0, back = u > 0.74 ? ease((u - 0.74) / 0.26) : 0, go = (high, low) => mix(mix(mix(0, high, up), low, blow), 0, back);
  return { k: 1 + go(-0.12, 0), taper: go(0, far), rot: side * go(-168, 17), dx: side * go(0, 6) };
}
export function paw(c, W, G, t, m, S, down) {
  if (!m.claw || m.claw[1] <= STRIKES) return;
  const s = scaleOf(S), key = m.claw[0] > 0 ? 'leg' : 'leg2', hide = {}, far = Math.max(0.3, Math.min(1, (((down - G) / s + 204) / 204 - 1) * 2));
  for (const q of ['wing', 'wing2', 'body', 'leg', 'leg2']) if (q !== key) hide[q] = { hide: true };
  put(c, 'dragon', { x: W / 2 + (m.kick?.[0] || 0) * 0.45, y: G, s, t, low: (Math.sin(t * 1.6) + 1) * 0.004, parts: { ...hide, ...face(t, m), [key]: { ...reach(m.claw, far), dy: Math.sin(t * 1.6) * 1.5 } } });
}
