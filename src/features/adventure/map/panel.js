// The panel beside a place: opening, placing and closing it.

import { escapeHtml } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { moved } from '../../../shared/navigation.js';
import { chCentreOn } from './camera.js';
import { chHoldX, chHoldY, chMapEls, chMapView, chRect, chWide, chWorld } from './state.js';

// ---- Panel inside the map: what a place is, and the button that starts it ----
export const chSpotOf = (hit) => {
  const d = hit.dataset;
  return chWorld.spots[d.node || d.boss || d.chest || d.endless || (d.portal ? 'to:' + d.portal : '') || (d.key ? 'key:' + d.key : '')] || null;
};
export let chPanelSpot = null;
export function chOpenPanel(html, spot, hit) {
  const wasOpen = !chMapEls.sheet.hidden;
  if (!wasOpen) chWorld.before = Object.assign({}, chMapView); // the view to go back to on close
  chMapEls.world.querySelectorAll('.is-selected').forEach((n) => n.classList.remove('is-selected'));
  if (hit) hit.classList.add('is-selected');
  chMapEls.sheet.innerHTML = `<button type="button" class="ch-panel-x" data-sheet-close aria-label="${escapeHtml(chs('close'))}">\u00d7</button>${html}`;
  chMapEls.sheet.hidden = false;
  chMapEls.step.classList.add('has-panel');
  chPanelSpot = spot;
  chPlacePanel();
  moved();
  const go = chMapEls.sheet.querySelector('.primary-button') || chMapEls.sheet.querySelector('button');
  go.focus({ preventScroll: true });
}
// Wide screens: beside the place. Phones: a compact card at the bottom. The zoom stays as it is, and the map only
// moves as far as it must to keep the place in sight.
export function chPlacePanel() {
  const sh = chMapEls.sheet, r = chRect(), wide = chWide(), p = chPanelSpot, v = chMapView;
  sh.classList.toggle('is-side', wide && !!p);
  sh.style.left = sh.style.top = '';
  if (!p) return;
  const into = (x, lo, hi) => Math.max(lo, Math.min(Math.max(lo, hi), x)), half = 60 * Math.min(1.2, v.k);
  const at = { x: p.x * v.k + v.x, y: p.y * v.k + v.y }; // where the place is on the screen now
  const move = (x, y) => (Math.hypot(x - at.x, y - at.y) > 1 ? chCentreOn(p, v.k, { ax: x / r.width, ay: y / r.height, ms: 320 }) : 0);
  if (!wide) return move(into(at.x, 50, r.width - 50), into(at.y, 80 + half, r.height - sh.offsetHeight - half - 34));
  const w = sh.offsetWidth, h = sh.offsetHeight, gap = 20 + (p.type === 'pass' ? 115 : 62) * v.k; // gateways are wider than lessons
  // the camera stops at the edge of the land, so work out where the place really ends up
  const x = chHoldX(into(at.x, 80, r.width - 80) - p.x * v.k, r.width, v.k, p.y) + p.x * v.k, y = chHoldY(into(at.y, 90 + half, r.height - half - 40) - p.y * v.k, r.height, v.k) + p.y * v.k;
  move(x, y);
  sh.style.left = `${x + gap + w <= r.width - 10 ? x + gap : Math.max(12, x - gap - w)}px`;
  sh.style.top = `${Math.max(72, Math.min(r.height - h - 16, y - h / 2))}px`;
}
// Into a lesson: the map waits as it was before the panel moved it.
export function chLeaveMap() {
  cancelAnimationFrame(chWorld.anim);
  if (chWorld.before) Object.assign(chMapView, chWorld.before);
  chClosePanel(true);
}
// still: close without moving the camera
export function chClosePanel(still) {
  if (chMapEls.sheet.hidden) return;
  chMapEls.sheet.hidden = true;
  chMapEls.step.classList.remove('has-panel');
  chMapEls.world.querySelectorAll('.is-selected').forEach((n) => n.classList.remove('is-selected'));
  const v = chWorld.before;
  chWorld.before = chPanelSpot = null;
  if (v && !still) {
    const r = chRect();
    chCentreOn({ x: (r.width / 2 - v.x) / v.k, y: (r.height / 2 - v.y) / v.k }, v.k);
  }
  moved();
}
