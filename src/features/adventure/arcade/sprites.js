// Pixel figures: pictures from a sheet (sprite-data.js), one after the other, on a small canvas that the style makes bigger. One clock moves them all; a figure that
// is no longer in the page is forgotten. Without motion a figure only shows one picture of what it does.

import { chShuffle } from '../../../core/text.js';
import { chReduced } from '../../../shared/dom.js';
import { chDust } from './dust.js';
import { CH_SHEETS } from './sprite-data.js';

export const CH_PIXEL = 68 / 94; // so many units of the stage is one pixel

// ---- the sheets ----
const chLoaded = {};
export function chLoadSheet(name) {
  if (!chLoaded[name]) {
    const img = new Image();
    chLoaded[name] = { img, ready: false };
    img.onload = () => { chLoaded[name].ready = true; chFigures.forEach((f) => f.sheet === name && f.redraw()); };
    img.onerror = () => { delete chLoaded[name]; }; // the lesson goes on, and next time it is tried again
    img.src = CH_SHEETS[name].src;
  }
  return chLoaded[name];
}
// The pictures of these moves of a sheet, one after the other: [frame, milliseconds, how far up]
export const chMoves = (sheet, ...names) => names.flatMap((n) => (Array.isArray(n) ? n : CH_SHEETS[sheet].moves[n]));
chMoves.of = (sheet) => CH_SHEETS[sheet].moves;
export const chLasts = (list) => list.reduce((ms, q) => ms + q[1], 0);
// Standing there: they breathe, and after every five seconds they do something to pass the time, each time something else (only the heroes can: hero_moves.py)
export const CH_RESTS = ['gaze', 'stretch', 'tap', 'twirl'], CH_REST_AFTER = 5000;
export function chIdle(sheet) {
  const idle = chMoves(sheet, 'idle');
  if (!CH_SHEETS[sheet].moves[CH_RESTS[0]]) return idle;
  const wait = Array(Math.ceil(CH_REST_AFTER / chLasts(idle))).fill(idle).flat();
  return chShuffle(CH_RESTS).flatMap((r) => [...wait, ...chMoves(sheet, r)]);
}

// ---- the clock ----
const chFigures = new Set();
let chClock = 0;
function chTurn(now) {
  chFigures.forEach((f) => (f.e.isConnected ? f.step(now) : chFigures.delete(f)));
  chClock = chFigures.size ? requestAnimationFrame(chTurn) : 0;
}

// Between the points of a way, [milliseconds, x, y]: where it is at a time.
function chOnWay(way, t) {
  let i = 0;
  while (i < way.length - 2 && t >= way[i + 1][0]) i++;
  const a = way[i], b = way[i + 1] || a, u = b === a ? 1 : Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
  return [1, 2].map((n) => (a[n] || 0) + ((b[n] || 0) - (a[n] || 0)) * u);
}

// A figure. Its middle, between the feet, is at the left top corner of what it is put into.
export function chFigure(sheet) {
  const S = CH_SHEETS[sheet], left = Math.min(...S.frames.map((f) => f[4])), top = Math.min(...S.frames.map((f) => f[5]));
  const e = document.createElement('canvas');
  e.className = 'ar-figure';
  e.width = Math.max(...S.frames.map((f) => f[4] + f[2])) - left;
  e.height = Math.max(...S.frames.map((f) => f[5] + f[3])) - top;
  e.style.cssText = `left:${left * CH_PIXEL}px;top:${top * CH_PIXEL}px;width:${e.width * CH_PIXEL}px;height:${e.height * CH_PIXEL}px;transform-origin:${-left * CH_PIXEL}px 100%`;
  const pen = e.getContext('2d');
  chLoadSheet(sheet);
  let list = [], after = null, how = {}, since = 0, all = 0, shown = -1, place = '', dust = null;
  const f = {
    e, sheet,
    // list: pictures, then: what goes round after them. steps: { size, at() }: the picture goes with the way, so that the feet do not slide.
    // lead: with steps, the pictures it begins with, before the others come round from number `into`
    // way: [[ms, x, y], …] in units; go: it runs off, so many pixels in a millisecond; flip: [from, till]
    // still: which picture stands for it without motion
    // dust: { after }: so many milliseconds later it falls apart and crumbles into the floor
    play(pictures, more = {}) {
      list = pictures.length ? pictures : more.then;
      after = pictures.length ? more.then || null : null;
      how = more;
      if (dust) dust.e.remove();
      dust = null;
      e.style.visibility = '';
      all = chLasts(list);
      since = performance.now();
      shown = null; // not -1, which is a picture as well: nothing to be seen
      place = '';
      if (pictures.length === 0) after = list;
      if (how.steps) how.from = how.steps.at();
      f.step(since);
      if (chReduced()) return;
      chFigures.add(f);
      if (!chClock) chClock = requestAnimationFrame(chTurn);
    },
    step(now) {
      if (!list || !list.length) return;
      let q, t = now - since;
      if (chReduced()) q = how.still === undefined ? (after || list)[0] : list[how.still];
      else if (how.steps) {
        const n = list.length, lead = how.lead || [], i = Math.floor((how.steps.at() - how.from) / how.steps.size);
        q = i >= 0 && i < lead.length ? lead[i] : list[(((i - lead.length + (how.into || 0)) % n) + n) % n];
      } else {
        let l = list, u = t;
        if (u >= all && after) {
          l = after;
          u = (u - (after === list ? 0 : all)) % chLasts(after);
        }
        let i = 0;
        while (i < l.length - 1 && u >= l[i][1]) u -= l[i++][1];
        q = l[i];
      }
      if (q[0] !== shown) {
        shown = q[0];
        f.redraw();
      }
      if (chReduced()) t = 1e6;
      const [x, y] = how.way ? chOnWay(how.way, t) : [how.go && t > (how.wait || 0) ? (t - (how.wait || 0)) * how.go * CH_PIXEL : 0, 0];
      const p = `translate(${x.toFixed(2)}px, ${(y - (q[2] || 0) * CH_PIXEL).toFixed(2)}px)${how.flip && t >= how.flip[0] && t < how.flip[1] ? ' scaleX(-1)' : ''}`;
      if (p !== place) e.style.transform = place = p;
      if (how.dust && t >= how.dust.after && !chReduced()) {
        if (!dust) {
          dust = chDust(e, CH_PIXEL);
          e.after(dust.e);
          e.style.visibility = 'hidden';
        }
        dust.step(t - how.dust.after);
      }
    },
    redraw() {
      const { img, ready } = chLoadSheet(sheet), [x, y, w, h, ox, oy] = S.frames[shown] || [];
      pen.clearRect(0, 0, e.width, e.height);
      if (ready && w) pen.drawImage(img, x, y, w, h, ox - left, oy - top, w, h);
      else if (!ready) chFigures.add(f); // it is drawn when the sheet is there
    },
  };
  return f;
}
// One picture as a piece of page, no higher and no wider than this.
export function chStill(sheet, move, wide, high) {
  const S = CH_SHEETS[sheet], [x, y, w, h] = S.frames[S.moves[move][0][0]], k = Math.min(wide / w, high / h);
  return `<span class="ar-still" style="width:${w * k}px;height:${h * k}px;background:url(&quot;${S.src}&quot;) ${-x * k}px ${-y * k}px/${S.w * k}px ${S.h * k}px no-repeat" aria-hidden="true"></span>`;
}
