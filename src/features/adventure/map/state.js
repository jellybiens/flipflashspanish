// What the map is showing now, and the size of the screen it shows it on.

import { chWorldOpen, chWorlds } from '../rules/lessons.js';
import { chDev } from '../save.js';
import { CH_MAP, chAtlas, chReach } from './atlas.js';

// ---- Camera ----
export const chWorld = { bounds: { x0: 0, y0: 0, x1: 1000, y1: 1000 }, anim: 0, current: null, currentId: null, spots: {}, before: null, state: null, drawn: {}, here: null };
export const chMapEls = {
  step: document.getElementById('step-ch-map'),
  vp: document.getElementById('ch-map-vp'),
  scene: document.getElementById('ch-map-scene'),
  art: document.getElementById('ch-map-art'),
  life: document.getElementById('ch-map-life'),
  svg: document.getElementById('ch-map-svg'),
  veil: document.getElementById('ch-map-veil'),
  names: document.getElementById('ch-map-names'),
  world: document.getElementById('ch-map-world'),
  sheet: document.getElementById('ch-sheet'),
  title: document.getElementById('ch-map-title'),
};
export const chMapView = { k: 1, x: 0, y: 0 };
// The size of the map window. Asking the browser makes it lay out the page again, so it is asked once
// and again only when the window changes or the map was hidden.
let chRectKnown = null;
export const chRect = () => (chRectKnown && chRectKnown.width ? chRectKnown : (chRectKnown = chMapEls.vp.getBoundingClientRect()));
window.addEventListener('resize', () => (chRectKnown = null));
export const chWide = () => chRect().width >= 720;
// The overview is the furthest the map zooms out: the whole width of the land with its clouds on a wide screen, and on
// a phone as much of it as can be seen well. Everything is still drawn, and moves, at that size. Up and down, the journey is longer than the screen, so it is dragged.
export const chMinK = () => Math.max(CH_MAP.least, Math.min(0.26, chRect().width / CH_MAP.land));
export const chClampK = (k) => Math.min(2.2, Math.max(chMinK(), k));
// Keeps the middle of the screen between lo and hi, and the screen itself inside the edges of the
// land while it fits there; if it doesn't, the land is centred.
function chHold(pos, size, k, lo, hi, edgeLo, edgeHi) {
  const half = size / 2 / k, min = Math.max(lo, edgeLo + half), max = Math.min(hi, edgeHi - half);
  const mid = min > max ? (edgeLo + edgeHi) / 2 : Math.min(max, Math.max(min, (size / 2 - pos) / k));
  return size / 2 - mid * k;
}
// Where the land is wider, there is further to go sideways. y: the height that counts, else the middle of the screen
export function chHoldX(pos, size, k, y = (chRect().height / 2 - chMapView.y) / chMapView.k) {
  const { mid, more } = chReach(y), shift = more > 0 ? mid - 500 : 0, b = chWorld.bounds;
  return chHold(pos, size, k, b.x0 - more + shift, b.x1 + more + shift, 500 - CH_MAP.land / 2 - more + shift, 500 + CH_MAP.land / 2 + more + shift);
}
export const chHoldY = (pos, size, k) => chHold(pos, size, k, chWorld.bounds.y0, chWorld.bounds.y1, chWorld.bounds.y0 - 500, CH_MAP.foot);
// How close the map opens: near enough to read the names, far enough to see what lies ahead.
export const chHomeK = () => Math.max(0.42, Math.min(0.72, chRect().width / 930));
// Discovery: everything up to the furthest open world, plus the entrance of the one after it.
// Beyond that the land is under mist. Returns indexes into chAtlas().regions.
export function chDiscovered() {
  const all = chAtlas().regions;
  if (chDev()) return { open: all.length - 1, shown: all.length - 1 };
  const open = Math.max(...chWorlds().filter(chWorldOpen).map((w) => w.n - 1));
  return { open, shown: Math.min(all.length - 1, open + 1) };
}

export const chForgetRect = () => (chRectKnown = null);
