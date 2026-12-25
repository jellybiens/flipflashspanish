// What moves in a painted world.

import { chReduced } from '../../../shared/dom.js';
import { chN } from './geometry.js';
import { chMapEls, chMapView } from './state.js';
import { chArtOf } from './world-pictures.js';

// ---- What moves in a painted world ----
// One clock for all of it: it sleeps until the next picture is due, and stops while nothing that moves can be seen
// (another screen, far away, out of view, the app in the background, reduced motion).
export const chLife = (() => {
  let list = [], timer = 0;
  const awake = () => !document.hidden && !chMapEls.step.hidden && !chReduced();
  const frame = (q, n) => {
    if (q.n === n) return;
    q.n = n;
    q.el.style.backgroundPositionX = `${-n * q.w * q.s}px`;
  };
  function tick() {
    clearTimeout(timer);
    timer = 0;
    const run = awake() ? list.filter((q) => q.on && chMapView.k >= q.from) : [], now = performance.now();
    let next = Infinity;
    run.forEach((q) => {
      let t = (now + q.phase) % q.long, i = 0;
      while (t >= q.show[i][1]) t -= q.show[i++][1];
      frame(q, q.show[i][0]);
      next = Math.min(next, q.show[i][1] - t);
    });
    if (next < Infinity) timer = setTimeout(tick, next + 4);
  }
  document.addEventListener('visibilitychange', tick);
  return {
    tick,
    state: () => ({ all: list.length, on: list.filter((q) => q.on).length, running: !!timer, frames: list.map((q) => q.n) }),
    // the ones on the lands that can be seen
    set(regions) {
      const want = regions.flatMap((R) => ((chArtOf(R) || {}).sprites || []));
      if (want.length === list.length && want.every((w, i) => w.id === list[i].id)) return;
      chMapEls.life.innerHTML = '';
      list = want.map((w, i) => {
        const el = document.createElement('div'), W = w.w * w.s, H = w.h * w.s, x = w.at[0] - w.foot[0] * W, y = w.at[1] - w.foot[1] * H, frames = Math.max(w.still, ...w.show.map((q) => q[0])) + 1;
        el.className = 'ch-sprite';
        el.dataset.sprite = w.id;
        el.style.cssText = `left:${chN(x)}px;top:${chN(y)}px;width:${chN(W)}px;height:${chN(H)}px;background-image:url("${w.src}");background-size:${chN(W * frames)}px ${chN(H)}px`;
        chMapEls.life.appendChild(el);
        const long = w.show.reduce((n, q) => n + q[1], 0), q = Object.assign({}, w, { el, x, y, W, H, long, on: true, n: -1, phase: (i * 0.37 * long) % long }); // they don't move in step
        frame(q, w.still);
        return q;
      });
    },
    // called with every movement of the map: only what is in view is there at all
    view(left, top, right, bottom) {
      let woken = false;
      list.forEach((q) => {
        const on = q.x < right && q.x + q.W > left && q.y < bottom && q.y + q.H > top;
        if (on !== q.on) (q.on = on), (q.el.hidden = !on);
        woken = woken || (on && chMapView.k >= q.from);
      });
      if (woken && !timer) tick();
    },
  };
})();
