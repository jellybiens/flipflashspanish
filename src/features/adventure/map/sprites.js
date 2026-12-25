// What moves in a painted world.

import { chReduced } from '../../../shared/dom.js';
import { chChest } from '../rules/treasure.js';
import { chN } from './geometry.js';
import { chMapEls, chMapView } from './state.js';
import { chArtOf, chArtState } from './world-pictures.js';

// ---- What moves in a painted world ----
// All of it is drawn on one small canvas in the size of the picture, which the browser enlarges with hard pixels. So
// a river costs no more than a flag, and moving or zooming the map costs nothing.
// One clock for all: it sleeps until the next picture is due, and stops while nothing that moves can be seen
// (another screen, far away, out of view, the app in the background, reduced motion).
export const chLife = (() => {
  const FROM = 0.15; // further out it keeps still
  const REST = 60; // ms between two drawings at least
  const pictures = new Map();
  let lands = [], timer = 0;
  const awake = () => !document.hidden && !chMapEls.step.hidden && !chReduced() && chMapView.k >= FROM;
  const load = (src) => {
    if (pictures.has(src)) return;
    const img = new Image();
    pictures.set(src, null);
    img.onload = () => (pictures.set(src, img), tick(true));
    img.onerror = () => pictures.delete(src); // asked for again the next time the map opens
    img.src = src;
  };
  const last = (q) => (pictures.get(q.src) ? pictures.get(q.src).width / q.w : 1) - 1;
  // Which frame is due; -1: not there at all
  const due = (q, now, moving) => {
    if (q.gift && !(chChest(q.gift).open && !chChest(q.gift).opened)) return -1;
    if (q.shut) return q.opened === null ? 0 : moving ? Math.min(last(q), Math.floor((now - q.opened) / q.ms)) : last(q);
    const all = q.show ? q.show.length : last(q) + 1, at = moving ? (Math.floor(now / q.ms) + (q.from || 0)) % all : 0;
    return q.show ? q.show[at] : at;
  };
  function draw(L) {
    const { g, art } = L, put = (q) => { const p = pictures.get(q.src); if (p && q.n >= 0) g.drawImage(p, q.n * q.w, 0, q.w, q.h, q.x, q.y, q.w, q.h); };
    g.clearRect(0, 0, art.w, art.h);
    L.list.filter((q) => q.low).forEach(put);
    // the bridges are on the picture below: the water leaves them free
    g.globalCompositeOperation = 'destination-out';
    art.bridges.forEach((b) => pictures.get(b.src) && g.drawImage(pictures.get(b.src), b.x, b.y));
    g.globalCompositeOperation = 'source-over';
    L.list.filter((q) => !q.low).forEach(put);
  }
  function tick(anew) {
    clearTimeout(timer);
    timer = 0;
    const now = performance.now(), moving = awake();
    let next = Infinity;
    lands.forEach((L) => {
      if (chArtState[L.id] !== 'ready') return;
      let changed = anew === true;
      L.list.forEach((q) => {
        if (!q.on && !changed) return;
        const n = due(q, now, moving);
        if (n !== q.n) (q.n = n), (changed = true);
      });
      if (changed) draw(L);
      if (moving) L.list.forEach((q) => { if (q.on && q.n >= 0 && !(q.shut && (q.opened === null || q.n === last(q)))) next = Math.min(next, q.ms - ((now - (q.opened || 0)) % q.ms)); });
    });
    if (next < Infinity) timer = setTimeout(tick, Math.max(REST, next + 1));
  }
  document.addEventListener('visibilitychange', () => tick());
  const all = () => lands.flatMap((L) => L.list);
  return {
    tick,
    state: () => ({ all: all().length, on: all().filter((q) => q.on).length, running: !!timer, frames: Object.fromEntries(all().map((q) => [q.id, q.n])) }),
    // the ones on the lands that can be seen
    set(regions) {
      const want = regions.filter((R) => (chArtOf(R) || { sprites: [] }).sprites.length);
      if (String(want.map((R) => R.id)) !== String(lands.map((L) => L.id))) {
        chMapEls.life.innerHTML = '';
        lands = want.map((R) => {
          const art = chArtOf(R), c = Object.assign(document.createElement('canvas'), { width: art.w, height: art.h, className: 'ch-sprites' });
          c.dataset.life = R.id;
          c.style.cssText = `left:${chN(art.x)}px;top:${chN(art.y)}px;width:${chN(art.w * art.s)}px;height:${chN(art.h * art.s)}px`;
          chMapEls.life.appendChild(c);
          return { id: R.id, art, g: c.getContext('2d'), list: art.sprites.map((q) => Object.assign({ on: true, n: -1, opened: null }, q)) };
        });
      }
      lands.forEach((L) => {
        L.list.concat(L.art.bridges).forEach((q) => load(q.src));
        // what is open already stands open; what has just been opened is played once
        L.list.forEach((q) => { if (q.shut) q.opened = !chChest(q.shut).opened ? null : q.opened !== null ? q.opened : q.seen ? performance.now() : -1e6; q.seen = true; });
      });
      tick(true);
    },
    // called with every movement of the map
    view(left, top, right, bottom) {
      let woken = false;
      lands.forEach(({ art, list }) => list.forEach((q) => {
        const x = art.x + q.x * art.s, y = art.y + q.y * art.s, on = x < right && x + q.w * art.s > left && y < bottom && y + q.h * art.s > top;
        woken = woken || (on && !q.on);
        q.on = on;
      }));
      if (woken || (!timer && awake())) tick();
    },
  };
})();
