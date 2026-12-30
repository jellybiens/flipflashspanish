// Where every word is judged there is no button: each right word is a part of the action, and the last one is the end of it.
//
// Each gets the stage (c, made in scene.js), how much is done with this word and how much was before it (0 to 1), and resolves
// when that part is over. What the last word leads to is the win in challenges.js.

import { chMarksOn } from './slashes.js';

const EPS = 1e-6;
const chDue = (n, at, was) => [Math.floor(was * n + EPS), Math.floor(at * n + EPS)];

// The cuts are spread over the words: two cuts and four words are a cut at the second and one at the fourth.
async function chCuts(c, at, was) {
  const n = c.def.cuts || 3, [from, to] = chDue(n, at, was), [w, h] = c.def.size;
  if (from === to) {
    c.buzz('press');
    c.pose('ready'); // raises the sword for the next one
    return c.rest(180);
  }
  for (let i = from; i < to; i++) {
    const [dx, dy, turn] = chMarksOn(n, [w, h], c.unit())[i];
    c.pose('idle');
    c.pose('attack');
    c.it('ouch');
    c.spark(c.x() + w / 2 + dx, c.top + h / 2 + dy, turn);
    c.punch(i === n - 1 ? 2 : 1);
    await c.rest(300);
  }
}
// Nearer and nearer to the edge.
async function chRunUp(c, at, was) {
  c.pose('run');
  await c.walk(c.at - c.def.runup * (1 - at), Math.max(260, c.def.runup * (at - was) * 11));
  if (at === 1) return;
  c.buzz('press');
  c.pose('idle');
}
// The arrow hangs in the air and comes nearer with every word; the last one sends it back.
async function chNear(c, at) {
  const from = c.from(), way = from - c.shield();
  c.pose('guard');
  if (!c.air()) {
    c.it('shot');
    c.aim(from);
  }
  await c.air()(from - way * at * 0.82, 280);
  if (at < 1) return c.buzz('press');
  const u = from - way * 0.82;
  c.pose('parry');
  c.punch(1);
  c.land();
  await c.back(u);
}
// Three stones, spread over the words like the cuts.
async function chShield(c, at, was) {
  const [from, to] = chDue(3, at, was);
  c.pose('cover');
  if (from === to) {
    c.buzz('press');
    return c.rest(180);
  }
  for (let i = from; i < to; i++) {
    c.it(`fire${i}`);
    await c.shoot(i, c.shield(), 340, null, 14);
    c.clink();
    c.pose('shielded');
    c.punch(0.5);
    await c.rest(90);
  }
}
// Behind the shield through the fire, a bit further with every word.
async function chMarch(c, at, was) {
  const way = c.def.ahead;
  c.it('cast');
  c.pose('march');
  await Promise.all([c.walk(c.at - way * (1 - at), Math.max(420, way * (at - was) * 15)), c.shoot(0, c.shield(), 400).then(() => { c.burst(); c.punch(0.5); })]);
  if (at < 1) c.pose('cover');
}
export const CH_WORDS = { slashes: chCuts, leap: chRunUp, dash: chRunUp, parry: chNear, cover: chShield, duel: chMarch };
