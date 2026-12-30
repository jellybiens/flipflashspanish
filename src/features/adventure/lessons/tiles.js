// The word tiles: showing them, making them fit, and letting them slide.

import { chReduced, escapeHtml } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { chSpreadRows } from '../arcade/rows.js';
import { chRenderItems } from './hud.js';
import { chEl, chIsArcade, chState } from './state.js';

// Shows the answer built so far and the tiles still available.
export function chRenderTiles() {
  const s = chState.session;
  const q = s && s.q;
  if (!q) return;
  const before = chSlide.q === q && !chReduced() ? chTileSpots() : null;
  const wide = (t) => (t.wide ? ' is-wide' : '');
  const tile = (t, cls, extra) => `<button type="button" class="ch-tile ${cls}${wide(t)}" data-id="${t.id}"${extra || ''} data-no-i18n>${escapeHtml(t.text)}</button>`;
  chEl.built.innerHTML = q.built.length
    ? q.built.map((id) => tile(q.tiles.find((t) => t.id === id), 'is-placed', chState.locked ? ' disabled' : '')).join('')
    : '';
  let n = 0;
  chEl.tiles.innerHTML = q.tiles
    .map((t) => {
      if (t.removed) return `<span class="ch-tile is-removed" aria-hidden="true"></span>`;
      if (q.built.includes(t.id)) return `<span class="ch-tile is-ghost${wide(t)}" aria-hidden="true">${escapeHtml(t.text)}</span>`;
      if (t.out) return tile(t, 'is-out', ` disabled aria-label="${escapeHtml(t.text)}: ${escapeHtml(chs('notInIt'))}"`);
      n++;
      return tile(t, '', `${chState.locked ? ' disabled' : ''} data-n="${n}"`); // data-n: keys 1 to 9 pick the tiles in order
    })
    .join('');
  if (chIsArcade()) chSpreadRows(chEl.tiles);
  const empty = !q.built.length;
  if (!chState.press) {
    chEl.check.textContent = chs('checkAnswer');
    chEl.check.disabled = chState.locked || empty;
  }
  chRenderItems();
  // a long answer scrolls inside its own box: keep the newest word in view
  chEl.built.scrollTop = chEl.built.scrollHeight;
  chMoreBelow();
  chSlideTiles(before);
  chSlide.q = q;
}
// Words stay on one line. Only a word that is wider than the narrower of the two areas ("opposite/across the
// street" on a small phone held sideways) may break, between its words and in the same way in both.
export function chFitTiles() {
  const q = chState.session && chState.session.q;
  if (!q) return;
  const inner = (e) => { const c = getComputedStyle(e); return e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
  const max = Math.floor(Math.min(inner(chEl.built), inner(chEl.tiles))), was = q.tiles.map((t) => !!t.wide).join();
  chEl.screen.style.setProperty('--tile-max', `${max}px`);
  const probe = document.createElement('span');
  probe.className = 'ch-tile';
  probe.style.cssText = 'position:absolute;visibility:hidden;max-width:none';
  chEl.screen.appendChild(probe);
  q.tiles.forEach((t) => {
    probe.textContent = t.text;
    t.wide = probe.offsetWidth > max;
  });
  probe.remove();
  if (q.tiles.map((t) => !!t.wide).join() !== was) chRenderTiles();
  chPackTiles();
}
// Arcade lessons: more words than the tray holds lie closer, and in the end are written smaller, so that nobody has to scroll.
const PACKED = 3;
function chPackTiles() {
  // drawn anew each time, so that no word is measured while it is still getting smaller, and none slides
  const pack = (n) => {
    if (n) chEl.screen.dataset.packed = String(n);
    else delete chEl.screen.dataset.packed;
    chSlide.q = null;
    chRenderTiles();
  };
  if (chEl.screen.dataset.packed) pack(0);
  if (!chIsArcade()) return;
  for (let n = 1; n <= PACKED && chEl.tiles.scrollHeight > chEl.tiles.clientHeight + 1; n++) pack(n);
}
// Words slide between the tiles and the answer. A word that changes area travels as a copy above
// both (each area scrolls, so it would be cut off inside them); its neighbours close the gap.
const chSlide = { q: null, flying: new Map(), ms: 240, ease: 'cubic-bezier(0.25, 0.8, 0.35, 1)' };
function chTileSpots() {
  const spots = new Map();
  [chEl.built, chEl.tiles].forEach((area) =>
    area.querySelectorAll('button.ch-tile').forEach((b) => {
      const copy = chSlide.flying.get(b.dataset.id); // still on its way: carry on from there
      spots.set(b.dataset.id, { area, flying: !!copy, r: (copy || b).getBoundingClientRect() });
    }),
  );
  return spots;
}
export function chSlideTiles(before) {
  chSlide.flying.forEach((copy) => copy.remove());
  chSlide.flying.clear();
  if (!before) return;
  const moves = [];
  [chEl.built, chEl.tiles].forEach((area) =>
    area.querySelectorAll('button.ch-tile').forEach((b) => {
      const from = before.get(b.dataset.id);
      if (from) moves.push({ b, area, from, to: b.getBoundingClientRect(), box: area.getBoundingClientRect() });
    }),
  );
  moves.forEach(({ b, area, from, to, box }) => {
    const timing = { duration: chSlide.ms, easing: chSlide.ease };
    if (from.area === area && !from.flying) {
      const dx = from.r.left - to.left, dy = from.r.top - to.top;
      if (Math.hypot(dx, dy) > 1) b.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], timing);
      return;
    }
    // a place that is scrolled out of sight is entered at the edge of its area
    const top = Math.max(box.top, Math.min(box.bottom - to.height, to.top));
    const copy = document.createElement('span');
    copy.className = `${b.className} ch-flyer`;
    copy.setAttribute('aria-hidden', 'true');
    copy.textContent = b.textContent;
    copy.style.cssText = `left:${to.left}px;top:${top}px;width:${to.width}px;height:${to.height}px`;
    chEl.screen.appendChild(copy);
    chSlide.flying.set(b.dataset.id, copy);
    b.style.opacity = '0'; // invisible but still there to tap
    const land = () => {
      if (chSlide.flying.get(b.dataset.id) !== copy) return;
      copy.remove();
      chSlide.flying.delete(b.dataset.id);
      b.style.opacity = '';
    };
    copy.animate([{ transform: `translate(${from.r.left - to.left}px, ${from.r.top - top}px)` }, { transform: 'none' }], timing).onfinish = land;
  });
}
// Against the clock a wrong word goes up, shakes, and comes back: crossed out if the answer has no place for it,
// as it was if it belongs further on. The next word can be tapped meanwhile.
export function chRefuse(id) {
  const from = chEl.tiles.querySelector(`[data-id="${id}"]`).getBoundingClientRect(), box = chEl.built.getBoundingClientRect(), last = chEl.built.querySelector('.ch-tile:last-of-type');
  const l = last && last.getBoundingClientRect(), row = l && l.right + 6 + from.width > box.right - 8;
  const x = !l || row ? box.left + 8 : l.right + 6, y = Math.min(box.bottom - from.height - 4, !l ? box.top + 8 : row ? l.bottom + 6 : l.top);
  chRenderTiles();
  const b = chEl.tiles.querySelector(`[data-id="${id}"]`);
  if (chReduced()) {
    b.classList.add('is-wrong');
    return void setTimeout(() => b.classList.remove('is-wrong'), 450);
  }
  const copy = document.createElement('span'), at = (dx) => `translate(${x - from.left + dx}px, ${y - from.top}px)`;
  copy.className = `${b.className.replace('is-out', '')} is-wrong ch-flyer`;
  copy.setAttribute('aria-hidden', 'true');
  copy.textContent = b.textContent;
  copy.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;animation:none`;
  chEl.screen.appendChild(copy);
  const old = chSlide.flying.get(id);
  if (old) old.remove();
  chSlide.flying.set(id, copy);
  b.style.opacity = '0';
  copy.animate([{ transform: 'none' }, { transform: at(0), offset: 0.3 }, { transform: at(-5), offset: 0.4 }, { transform: at(5), offset: 0.5 }, { transform: at(-4), offset: 0.6 }, { transform: at(0), offset: 0.68 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }).onfinish = () => {
    if (chSlide.flying.get(id) !== copy) return;
    copy.remove();
    chSlide.flying.delete(id);
    b.style.opacity = '';
  };
}
// Shows a soft edge while there are more tiles below.
export function chMoreBelow() {
  const t = chEl.tiles;
  t.classList.toggle('has-more', t.scrollTop + t.clientHeight < t.scrollHeight - 4);
}
