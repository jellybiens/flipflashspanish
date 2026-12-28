// What stands in the way, as a piece of the stage: its figures side by side, and what they do in each state.
//   once   the moves it begins with; then: what goes round after them (what it does otherwise, if nothing is said)
//   sinks  felled: then it turns black and sinks into the ground
//   stay   it stays at the last picture; gone: after that there is nothing to see
//   go     it runs off to the right, so many pixels in a millisecond; wait: each so much later
//   only   just this one of them does it; turn: they are not in step, each so many pictures later than the one before

import { chFigure, chLasts, chLoadSheet, chMoves, chStill } from './sprites.js';
import { CH_CHALLENGES } from './challenges.js';

const FEET = 127; // where the road is walked on
const LIES_MS = 150; // how long it lies there before it sinks
const foot = (f) => f.e.parentElement;

export function chMakeThing(id, def) {
  const e = document.createElement('div'), [w, h] = def.size;
  e.className = 'ar-thing';
  e.dataset.thing = id;
  e.dataset.kind = def.key;
  e.style.cssText = `top:${FEET - h}px;width:${w}px;height:${h}px`;
  const figures = def.figures.map(([sheet, x]) => {
    const at = document.createElement('div'), f = chFigure(sheet);
    at.className = 'ar-foot';
    at.style.left = `${w / 2 + x}px`;
    at.append(f.e);
    e.append(at);
    return f;
  });
  e.chFigures = figures;
  e.chDo = (it) => {
    e.dataset.it = it;
    const d = def.does[it] || def.does[''];
    figures.forEach((f, i) => {
      if (d.only !== undefined && d.only !== i) return;
      const list = (names) => chMoves(f.sheet, ...names.map((n) => (typeof n === 'function' ? n(chMoves.of(f.sheet)) : n)));
      let then = d.stay ? null : d.gone ? [[-1, 1000]] : list(d.then || def.does[''].then);
      if (then && d.turn) then = then.map((q, n) => then[(n + i * d.turn) % then.length]);
      const once = d.once ? list(d.once) : [];
      foot(f).classList.toggle('is-felled', !!d.sinks);
      if (d.sinks) foot(f).style.animationDelay = `${chLasts(once.slice(0, -1)) + LIES_MS}ms`; // the last picture is how it lies there
      f.play(once, { then, go: d.go, wait: d.wait && d.wait[i] });
    });
  };
  e.chDo('');
  return e;
}
export const chThingIcon = (def) => chStill(...def.icon, 36, 32);
// All there is, so that nothing has to be waited for.
export const chLoadThings = () => Object.values(CH_CHALLENGES).forEach((c) => (c.kinds || [c]).forEach((k) => k.figures.forEach(([sheet]) => chLoadSheet(sheet))));
