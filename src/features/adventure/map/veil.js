// The mist over what is still to come.

import { chRnd } from '../../../core/random.js';
import { chReduced } from '../../../shared/dom.js';
import { chAtlas } from './atlas.js';
import { chN, chProp } from './geometry.js';
import { chMistOver } from './land.js';
import { chMapEls, chWorld } from './state.js';
import { chArt } from './tiles.js';

// Mist over undiscovered land: it thickens past the next gateway, with clouds along its edge and
// the outlines of what lies further on.
// The mist hangs in front of the places, so it has its own few pieces: a fade, a solid part, the
// outlines and three rows of drifting clouds. The browser moves them without redrawing.
export function chVeil(S) {
  if (chMapEls.veil.dataset.at === String(S.mist)) return; // unchanged since the last visit
  chMapEls.veil.dataset.at = S.mist;
  chMapEls.veil.innerHTML = '';
  if (S.mist === null) return;
  const A = chAtlas(), over = chMistOver(A.regions[S.shown]), y0 = S.mist - over.from, y1 = S.mist - over.full, cx = A.regions[S.shown].ox + 500;
  const mist = document.createElement('div');
  mist.className = 'ch-mist';
  const box = (tag, cls, x, y, w, h) => {
    const e = document.createElement(tag);
    e.className = cls;
    e.style.cssText = `left:${x}px;top:${chN(y)}px;width:${w}px;height:${chN(h)}px`;
    mist.appendChild(e);
    return e;
  };
  const sheet = (cls, x, y, w, h, q) => {
    const c = box('canvas', cls, x, y, w, h), g = c.getContext('2d');
    c.width = Math.round(w * q);
    c.height = Math.round(h * q);
    g.setTransform(q, 0, 0, q, -x * q, -y * q);
    return g;
  };
  box('div', 'ch-mist-fade', -5500, y1, 12000, y0 - y1);
  box('div', 'ch-mist-full', -5500, y1 - 6000, 12000, 6001);
  const later = A.regions[Math.min(A.regions.length - 1, S.shown + 1)].theme;
  const shapes = [-3, -2, -1, 0, 1, 2, 3].map((i) => {
    const big = (i % 2 ? later : A.regions[S.shown].theme).big;
    return chProp({ sym: big[(i + 4) % big.length], x: cx + i * 330 + chRnd('sl', i + 4) * 120, y: y1 + 210 + chRnd('sm', i + 4) * 240, k: 1.7 + chRnd('sn', i + 4) * 0.9 });
  });
  const o = sheet('ch-outline', cx - 1500, y1 - 360, 3000, 900, 0.8);
  chArt.items(o, shapes);
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'source-in';
  o.fillStyle = 'rgba(87, 97, 103, 0.16)';
  o.fillRect(0, 0, 4000, 2000);
  [0, 1, 2].forEach((lane) => {
    const g = sheet(`ch-drift ch-drift-${lane}`, cx - 2600, y1 - 250, 5400, y0 - y1 + 400, 0.45);
    const list = [];
    for (let i = -8; i <= 8; i++) list.push([cx + i * 270 + chRnd('cl' + lane, i + 9) * 170, y0 + (y1 - y0) * (0.12 + lane * 0.27 + chRnd('cm' + lane, i + 9) * 0.16), 0.9 + chRnd('cn' + lane, i + 9) * 0.9, [0.55, 0.75, 0.95][lane]]);
    chArt.clouds(g, list);
  });
  chMapEls.veil.appendChild(mist);
}
// When a new world opens, the mist rolls back from where it was. Says whether one has opened.
let chMistAt = null;
export function chLiftMist() {
  const S = chWorld.state, was = chMistAt, m = chMapEls.veil.querySelector('.ch-mist');
  chMistAt = S.mist;
  if (was === null || (S.mist !== null && S.mist >= was)) return false;
  if (!m || chReduced()) return true;
  m.style.transform = `translateY(${chN(was - S.mist)}px)`;
  void m.getBoundingClientRect();
  m.style.transition = 'transform 2.6s ease-in-out';
  m.style.transform = '';
  return true;
}

export const chForgetMist = () => (chMistAt = null);
