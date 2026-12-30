// What moves in a painted world.

import { chReduced } from '../../../shared/dom.js';
import { chChest } from '../rules/treasure.js';
import { chN } from './geometry.js';
import { chMapEls } from './state.js';
import { chArtOf, chArtState } from './world-pictures.js';

// ---- What moves in a painted world ----
// All of it is drawn on one small canvas in the size of the picture, which the browser enlarges with hard pixels. So
// a river costs no more than a flag, and moving or zooming the map costs nothing.
// One clock for all: it sleeps until the next picture is due, and stops while nothing that moves can be seen
// (another screen, out of view, the app in the background, reduced motion).
export const chLife = (() => {
  const REST = 60; // ms between two drawings at least
  const pictures = new Map();
  let lands = [], timer = 0;
  const awake = () => !document.hidden && !chMapEls.step.hidden && !chReduced();
  const load = (src) => {
    if (pictures.has(src)) return;
    const img = new Image();
    pictures.set(src, null);
    img.onload = () => (pictures.set(src, img), tick(true));
    img.onerror = () => pictures.delete(src); // asked for again the next time the map opens
    img.src = src;
  };
  const last = (q) => (q.n0 || (pictures.get(q.src) ? pictures.get(q.src).width / q.w : 1)) - 1;
  // Which frame is due; -1: not there at all
  const due = (q, now, moving) => {
    if (q.gift && !(chChest(q.gift).open && !chChest(q.gift).opened)) return -1;
    if (q.shut) return q.opened === null ? 0 : moving ? Math.min(last(q), Math.floor((now - q.opened) / q.ms)) : last(q);
    const all = q.show ? q.show.length : last(q) + 1, at = moving ? (Math.floor(now / q.ms) + (q.from || 0)) % all : 0;
    return q.show ? q.show[at] : at;
  };
  // small waves on the open sea: one square of water again and again, but not on land and along the shores
  function waves(g, { w, h, tile }) {
    const p = pictures.get(tile.src), not = pictures.get(tile.not);
    if (!p || !not) return;
    const at = awake() ? Math.floor(performance.now() / tile.ms) % (p.width / tile.size) : 0;
    for (let y = 0; y < h; y += tile.size) for (let x = 0; x < w; x += tile.size) g.drawImage(p, at * tile.size, 0, tile.size, tile.size, x, y, tile.size, tile.size);
    g.globalCompositeOperation = 'destination-out';
    g.drawImage(not, 0, 0);
    g.globalCompositeOperation = 'source-over';
  }
  function draw(L) {
    const { g, art } = L, put = (q) => { const p = pictures.get(q.src), c = q.cols || 1e9; if (p && q.n >= 0) g.drawImage(p, (q.n % c) * q.w, Math.floor(q.n / c) * q.h, q.w, q.h, q.x, q.y, q.w, q.h); };
    g.clearRect(0, 0, art.w, art.h);
    if (art.tile) waves(g, art);
    L.list.filter((q) => q.low).forEach(put);
    // bridges and dashed paths are on the picture below: the water leaves them free
    g.globalCompositeOperation = 'destination-out';
    art.bridges.forEach((b) => pictures.get(b.src) && g.drawImage(pictures.get(b.src), b.x, b.y));
    if (art.paths) g.drawImage(art.paths, 0, 0);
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
    // of the pictures that were asked for: those that are there; one that can't be had is not waited for
    loaded: () => ({ there: [...pictures.values()].filter(Boolean).length, all: pictures.size }),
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
          return { id: R.id, art, g: c.getContext('2d'), list: art.sprites.map((q) => Object.assign({ on: true, opened: null }, q, { n: -1, n0: q.n })) };
        });
      }
      lands.forEach((L) => {
        L.list.concat(L.art.bridges).forEach((q) => load(q.src));
        if (L.art.tile) [L.art.tile.src, L.art.tile.not].forEach(load);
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
