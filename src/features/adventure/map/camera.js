// Moving the map: zoom, travel and gliding to a stop.

import { chReduced } from '../../../shared/dom.js';
import { chName } from '../../../shared/language/text.js';
import { CH_MAP, chAtlas, chRegionAt } from './atlas.js';
import { chPaintRegion } from './places.js';
import { chLife } from './sprites.js';
import { chClampK, chForgetRect, chHoldX, chHoldY, chHomeK, chMapEls, chMapView, chMinK, chRect, chWorld } from './state.js';
import { chArt } from './tiles.js';

// Keeps the land under the screen, then moves the drawing. Regions are drawn the first time they
// come into view, and scenery far off screen is not painted.
export function chApplyView() {
  const r = chRect(), v = chMapView;
  // The one place every zoom passes through: never further out than the overview (turning the phone
  // changes what that is), never closer than 2.2.
  const k = chClampK(v.k);
  if (k !== v.k) {
    v.x = r.width / 2 - ((r.width / 2 - v.x) / v.k) * k;
    v.y = r.height / 2 - ((r.height / 2 - v.y) / v.k) * k;
    v.k = k;
  }
  v.x = chHoldX(v.x, r.width, v.k);
  v.y = chHoldY(v.y, r.height, v.k);
  document.getElementById('ch-zoom-out').classList.toggle('is-limit', v.k <= chMinK() * 1.001);
  const g = chMapEls.world;
  chMapEls.art.style.transform = chMapEls.life.style.transform = chMapEls.svg.style.transform = chMapEls.veil.style.transform = `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px) scale(${v.k.toFixed(5)})`;
  chArt.show(v);
  const far = v.k < CH_MAP.far;
  if (far !== chWorld.far) [g, chMapEls.names].forEach((e) => e.classList.toggle('is-far', (chWorld.far = far)));
  if (far) {
    // Names and the flag live on the screen, not on the land, so they keep their size by themselves.
    // The name of a long land stays in view while any good part of the land is.
    chWorld.names.forEach((n) => {
      let y = n.y * v.k + v.y;
      if (n.from !== undefined) y = Math.max(n.from * v.k + v.y, Math.min(n.to * v.k + v.y, Math.max(120, Math.min(r.height - 70, y))));
      n.el.setAttribute('transform', `translate(${(n.x * v.k + v.x).toFixed(1)} ${y.toFixed(1)})`);
    });
  }
  // Places grow a little when far away, in a few steps, so most frames change nothing inside the drawing.
  const grow = Math.round(Math.min(2, Math.max(1, 0.17 / v.k)) * 4) - 4; // 0 to 4 quarters bigger
  if (grow !== chWorld.grow) g.dataset.grow = chWorld.grow = grow;
  const top = -v.y / v.k, bottom = (r.height - v.y) / v.k;
  chLife.view(-v.x / v.k, top, (r.width - v.x) / v.k, bottom);
  if (chWorld.state)
    chAtlas().regions.forEach((R) => {
      if (R.i > chWorld.state.shown) return;
      // a region is put in place the first time it comes near, and left out of the drawing while it is far
      const near = R.y1 > top - 300 && R.y0 < bottom + 300;
      if (near && !chWorld.drawn[R.id]) chPaintRegion(R);
      const g = chWorld.drawn[R.id];
      if (g && g.near !== near) {
        g.near = near;
        g.el.style.display = near ? '' : 'none';
      }
    });
  const here = chRegionAt((top + bottom) / 2);
  if (chWorld.state && here && here.id !== chWorld.here) {
    chWorld.here = here.id;
    chMapEls.title.textContent = `${here.theme.emoji} ${chName(here.theme)}\u00a0\u25BE`;
  }
}
// Moves a world point to a place on screen (ax, ay: 0..1), smoothly unless motion is reduced.
export function chCentreOn(p, k, opt) {
  const o = Object.assign({ ax: 0.5, ay: 0.5, instant: false, ms: 520 }, opt || {});
  const r = chRect();
  const nk = chClampK(k || chMapView.k);
  const to = { k: nk, x: r.width * o.ax - p.x * nk, y: r.height * o.ay - p.y * nk };
  cancelAnimationFrame(chWorld.anim);
  if (o.instant || chReduced()) {
    Object.assign(chMapView, to);
    return chApplyView();
  }
  // glide in map units, so a change of zoom does not swing the view sideways
  const v = chMapView;
  const mid = (q) => ({ x: (r.width / 2 - q.x) / q.k, y: (r.height / 2 - q.y) / q.k });
  const s = { k: v.k }, a = mid(v), z = mid(to), t0 = performance.now();
  const step = (now) => {
    const u = Math.min(1, Math.max(0, (now - t0) / o.ms)), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    v.k = s.k * Math.pow(nk / s.k, e);
    v.x = r.width / 2 - (a.x + (z.x - a.x) * e) * v.k;
    v.y = r.height / 2 - (a.y + (z.y - a.y) * e) * v.k;
    chApplyView();
    if (u < 1) chWorld.anim = requestAnimationFrame(step);
  };
  chWorld.anim = requestAnimationFrame(step);
}
// Fingers and wheels report more often than the screen draws: the view moves at once, and is shown
// with the next frame.
let chViewDue = 0;
export function chShowSoon() {
  if (!chViewDue)
    chViewDue = requestAnimationFrame(() => {
      chViewDue = 0;
      chApplyView();
    });
}
// Zooms round a point on the screen, which stays where it is.
export function chZoomTo(cx, cy, k) {
  const nk = chClampK(k), f = nk / chMapView.k;
  chMapView.x = cx - (cx - chMapView.x) * f;
  chMapView.y = cy - (cy - chMapView.y) * f;
  chMapView.k = nk;
}
export function chZoomAt(cx, cy, factor) {
  cancelAnimationFrame(chWorld.anim);
  chZoomTo(cx, cy, chMapView.k * factor);
  chApplyView();
}
export function chGlideZoom(cx, cy, k, ms) {
  cancelAnimationFrame(chWorld.anim);
  const from = chMapView.k, to = chClampK(k), t0 = performance.now();
  const step = (now) => {
    const u = chReduced() ? 1 : Math.min(1, Math.max(0, (now - t0) / ms));
    chZoomTo(cx, cy, from * Math.pow(to / from, 1 - Math.pow(1 - u, 3)));
    chApplyView();
    if (u < 1) chWorld.anim = requestAnimationFrame(step);
  };
  chWorld.anim = requestAnimationFrame(step);
}
// How far apart the closest and the furthest view are, as a factor.
export const chZoomRange = () => 2.2 / chMinK();
export const chRecentre = (opt) => chCentreOn(chWorld.current, chHomeK(), Object.assign({ ay: 0.62 }, opt));
// Longer trips take a little longer, up to two seconds.
const chTripMs = (a, b) => Math.min(2000, 500 + Math.hypot(a.x - b.x, a.y - b.y) * 0.9);
const chMiddle = () => {
  const r = chRect(), v = chMapView;
  return { x: (r.width / 2 - v.x) / v.k, y: (r.height / 2 - v.y) / v.k };
};
export function chGoTo(p, opt) {
  chCentreOn(p, chHomeK(), Object.assign({ ay: 0.62, ms: chTripMs(chMiddle(), p) }, opt));
}

// Let go while moving and the map glides on a little. Speeds in px per ms, times in ms.
//   look  the last moments of the drag that count      rest  held still for this long: no glide
//   slow  a drag this slow stops where it is           fast  nothing glides faster than this
//   fade  the speed drops to a third in this time, so the furthest glide is about fast x fade px
export const CH_GLIDE = { look: 90, rest: 50, slow: 0.15, fast: 1.4, fade: 140 };
export function chGlide(vx, vy) {
  const speed = Math.hypot(vx, vy), go = Math.min(CH_GLIDE.fast, speed) - CH_GLIDE.slow;
  cancelAnimationFrame(chWorld.anim);
  if (go <= 0 || chReduced()) return;
  // what is still to go, in px; every frame takes its share by the time that has passed, whatever the frame rate
  let x = (vx / speed) * go * CH_GLIDE.fade, y = (vy / speed) * go * CH_GLIDE.fade, then = performance.now();
  const step = (now) => {
    if (chMapEls.step.hidden) return;
    const share = 1 - Math.exp(-Math.min(50, Math.max(0, now - then)) / CH_GLIDE.fade), v = chMapView; // after a hitch it goes on, it doesn't jump
    then = now;
    const wantX = v.x + x * share, wantY = v.y + y * share;
    x -= x * share;
    y -= y * share;
    v.x = wantX;
    v.y = wantY;
    chApplyView();
    // the edge of the land stops it, and only in that direction
    if (Math.abs(v.x - wantX) > 0.01) x = 0;
    if (Math.abs(v.y - wantY) > 0.01) y = 0;
    if (Math.hypot(x, y) > 0.5) chWorld.anim = requestAnimationFrame(step);
  };
  chWorld.anim = requestAnimationFrame(step);
}
if (window.ResizeObserver) new ResizeObserver(() => chForgetRect()).observe(chMapEls.vp);
