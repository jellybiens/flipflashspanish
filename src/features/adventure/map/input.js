// Fingers, mouse and wheel on the map.

import { CH_MAP, chRegionAt } from './atlas.js';
import {
  CH_GLIDE, chApplyView, chCentreOn, chGlide, chGlideZoom, chRecentre, chShowSoon, chZoomAt, chZoomRange, chZoomTo,
} from './camera.js';
import { chClosePanel, chPlacePanel, chSpotOf } from './panel.js';
import { chMapSelect } from './panels.js';
import { chHomeK, chMapEls, chMapView, chRect, chWorld } from './state.js';

const CH_HITS = '[data-node],[data-boss],[data-chest],[data-key],[data-portal],[data-endless]';
// One finger drags the map, two pinch it, the wheel and buttons zoom. A short press is a tap.
//   double tap              zooms in by a third of the whole range, round the place that was tapped
//   double tap and hold     sliding down zooms in and sliding up zooms out, as in other map apps
(function chMapInput() {
  const vp = chMapEls.vp;
  const pts = new Map();
  let moved = 0;
  let pinch = 0;
  // A tap waits a moment before it acts, as in any map app: a second one close by makes it a double
  // tap, and a drag cancels it, so moving around never opens a place by accident.
  const DOUBLE_MS = 280;
  let last = null;
  let waiting = 0;
  let trail = []; // where the dragging finger was in the last moments: [time, x, y]
  const spotAt = (x, y) => {
    const r = vp.getBoundingClientRect();
    return { x: (x - r.left - chMapView.x) / chMapView.k, y: (y - r.top - chMapView.y) / chMapView.k };
  };
  // Down to the part of the land that was tapped.
  const flyTo = (p) => {
    const R = chRegionAt(p.y);
    chCentreOn({ x: Math.max(R.ox - 100, Math.min(R.ox + 1100, p.x)), y: p.y }, chHomeK(), { ms: 900 });
  };
  const tap = (x, y) => {
    const t = document.elementFromPoint(x, y);
    const hit = t && t.closest && t.closest(CH_HITS);
    if (hit && chMapView.k >= CH_MAP.pick) chMapSelect(hit);
    else if (!chMapEls.sheet.hidden) chClosePanel();
    else if (chMapView.k < CH_MAP.far) flyTo(spotAt(x, y));
  };
  // The second press of a double tap. Until it moves or is let go it can still be either gesture.
  const SLIDE = 6; // px before a held press starts to zoom
  const QUICK_MS = 300; // let go sooner than this, without moving, it is an ordinary double tap
  let second = null;
  const near = (e) => last && performance.now() - last.t < DOUBLE_MS && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40;
  const slideZoom = (y) => {
    if (!second.zooming && Math.abs(y - second.y) < SLIDE) return;
    if (!second.zooming) Object.assign(second, { zooming: true, y, k: chMapView.k });
    // two thirds of the screen run through every zoom there is
    const k = second.k * Math.exp(((y - second.y) * Math.log(chZoomRange())) / (chRect().height * 0.66));
    chZoomTo(second.cx, second.cy, k);
    if (chMapView.k !== k) Object.assign(second, { y, k: chMapView.k }); // at a limit: turning back answers at once
    chShowSoon();
  };
  vp.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.ch-map-ui')) return;
    cancelAnimationFrame(chWorld.anim); // also stops a glide at once
    trail = [];
    const again = !pts.size && near(e);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    vp.setPointerCapture(e.pointerId);
    moved = 0;
    pinch = 0;
    second = null;
    if (again) {
      clearTimeout(waiting);
      last = null;
      chClosePanel(true);
      const r = vp.getBoundingClientRect();
      second = { t: performance.now(), y: e.clientY, cx: e.clientX - r.left, cy: e.clientY - r.top, zooming: false };
    }
  });
  vp.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (second && pts.size === 1) return slideZoom(e.clientY); // never pans
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved >= 8) clearTimeout(waiting);
    if (pts.size === 1) {
      chMapView.x += dx;
      chMapView.y += dy;
      trail.push([e.timeStamp, e.clientX, e.clientY]);
      while (e.timeStamp - trail[0][0] > CH_GLIDE.look) trail.shift();
      chShowSoon();
    } else if (pts.size === 2) {
      trail = []; // a pinch never throws the map
      const [a, b] = [...pts.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) {
        const r = vp.getBoundingClientRect();
        chZoomTo((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, chMapView.k * (dist / pinch));
        chShowSoon();
      }
      pinch = dist;
    }
  });
  const end = (e) => {
    const had = pts.has(e.pointerId), lifted = e.type === 'pointerup';
    const wasTap = had && pts.size === 1 && moved < 8 && lifted;
    pts.delete(e.pointerId);
    pinch = 0;
    if (!had) return;
    if (second) {
      const { zooming, t, cx, cy } = second;
      second = null;
      moved = 99; // what is left of this press is never a tap
      if (lifted && !zooming && !pts.size && performance.now() - t < QUICK_MS) chGlideZoom(cx, cy, chMapView.k * Math.cbrt(chZoomRange()), 380);
      return;
    }
    if (wasTap) {
      const { clientX: x, clientY: y } = e;
      clearTimeout(waiting);
      last = { t: performance.now(), x, y };
      waiting = setTimeout(() => tap(x, y), DOUBLE_MS);
    } else if (lifted && !pts.size && moved >= 8 && trail.length > 1) {
      // How fast the finger was going when it let go, not how far it had come. Held still first: no glide.
      const [t0, x0, y0] = trail[0], [t1, x1, y1] = trail[trail.length - 1];
      if (e.timeStamp - t1 < CH_GLIDE.rest && t1 > t0) chGlide((x1 - x0) / Math.max(16, t1 - t0), (y1 - y0) / Math.max(16, t1 - t0));
    }
    trail = [];
  };
  vp.addEventListener('pointerup', end);
  vp.addEventListener('pointercancel', end);
  vp.addEventListener(
    'wheel',
    (e) => {
      if (e.target.closest('.ch-map-ui')) return;
      e.preventDefault();
      const r = vp.getBoundingClientRect();
      cancelAnimationFrame(chWorld.anim);
      chZoomTo(e.clientX - r.left, e.clientY - r.top, chMapView.k * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
      chShowSoon();
    },
    { passive: false },
  );
  vp.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest) {
      const hit = e.target.closest(CH_HITS);
      if (hit) {
        e.preventDefault();
        chMapSelect(hit);
      }
    }
  });
  const centre = () => {
    const r = vp.getBoundingClientRect();
    return [r.width / 2, r.height / 2];
  };
  document.getElementById('ch-zoom-in').addEventListener('click', () => chZoomAt(...centre(), 1.3));
  document.getElementById('ch-zoom-out').addEventListener('click', () => chZoomAt(...centre(), 1 / 1.3));
  document.getElementById('ch-zoom-me').addEventListener('click', () => {
    chClosePanel(true);
    chRecentre();
  });
  // Keyboard: moving focus to a place brings it into view; Escape closes the panel.
  chMapEls.svg.addEventListener('focusin', (e) => {
    vp.scrollTop = vp.scrollLeft = 0;
    const hit = e.target.closest(CH_HITS);
    if (!hit || !hit.matches(':focus-visible') || pts.size || !chMapEls.sheet.hidden) return;
    const p = chSpotOf(hit);
    if (p) chCentreOn(p);
  });
  chMapEls.step.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !chMapEls.sheet.hidden) {
      e.preventDefault();
      chClosePanel();
    }
  });
  window.addEventListener('resize', () => {
    if (chMapEls.step.hidden) return;
    chApplyView();
    if (!chMapEls.sheet.hidden) chPlacePanel();
  });
})();
