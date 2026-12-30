// The buttons, tiles and keys of a session, tied to the page.

import { CH } from '../../../core/session.js';
import { showScreen } from '../../../shared/navigation.js';
import { chSpreadRows } from '../arcade/rows.js';
import { chScene } from '../arcade/scene.js';
import { chOpenLearn } from '../learn-offer.js';
import { chFitNotes, chHideMarkTip } from './marks.js';
import { chCheck, chEdited, chExit, chPickTile, chRetry, chUnpick, chUseItem } from './play.js';
import { chEl, chIsArcade, chState } from './state.js';
import { chFitTiles, chMoreBelow, chRenderTiles } from './tiles.js';
import { chCloseTip, chSetReminder } from './tips.js';

chEl.back.addEventListener('click', chExit);
chEl.tiles.addEventListener('click', (e) => {
  const b = e.target.closest('button.ch-tile');
  if (b && !b.disabled) chPickTile(b.dataset.id);
});
// Placed tiles: tap to take back, drag sideways to reorder, or use the arrow keys.
const chDrag = { id: null, el: null, x: 0, y: 0, on: false, justDragged: false };
chEl.built.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('button.ch-tile');
  chDrag.justDragged = false;
  if (!b || b.disabled || chState.session.q.answerMode === 'immediate') return;
  Object.assign(chDrag, { id: b.dataset.id, el: b, x: e.clientX, y: e.clientY, on: false });
});
window.addEventListener('pointermove', (e) => {
  if (!chDrag.id) return;
  const dx = e.clientX - chDrag.x, dy = e.clientY - chDrag.y;
  if (!chDrag.on && Math.hypot(dx, dy) < 8) return;
  chDrag.on = true;
  chDrag.el.classList.add('is-dragging');
  chDrag.el.style.transform = `translate(${dx}px, ${dy}px)`;
});
const chDrop = (e) => {
  const d = chDrag;
  if (!d.id) return;
  const { id, on } = d;
  d.id = null;
  if (!on) return;
  d.justDragged = true;
  d.el.classList.remove('is-dragging');
  if (e.type === 'pointerup' && !chState.locked) {
    // how many other tiles come before the drop point, reading row by row
    const to = [...chEl.built.querySelectorAll('button.ch-tile')].filter((b) => {
      if (b.dataset.id === id) return false;
      const r = b.getBoundingClientRect();
      return r.bottom < e.clientY || (r.top <= e.clientY && r.left + r.width / 2 < e.clientX);
    }).length;
    if (CH.move(chState.session, id, to)) return chEdited();
  }
  chRenderTiles();
};
window.addEventListener('pointerup', chDrop);
window.addEventListener('pointercancel', chDrop);
chEl.built.addEventListener('click', (e) => {
  if (chDrag.justDragged) return (chDrag.justDragged = false);
  const b = e.target.closest('button.ch-tile');
  if (b && !b.disabled) chUnpick(b.dataset.id);
});
chEl.built.addEventListener('keydown', (e) => {
  const b = e.target.closest('button.ch-tile');
  if (!b || !/^Arrow(Left|Right)$/.test(e.key)) return;
  e.preventDefault();
  const id = b.dataset.id;
  if (CH.move(chState.session, id, chState.session.q.built.indexOf(id) + (e.key === 'ArrowLeft' ? -1 : 1))) {
    chEdited();
    const moved = chEl.built.querySelector(`button[data-id="${id}"]:not(:disabled)`);
    if (moved) moved.focus();
  }
});
chEl.check.addEventListener('click', chCheck);
chEl.check.addEventListener('keydown', (e) => e.repeat && e.preventDefault()); // a key that is held down presses once
chEl.play.addEventListener('click', (e) => !e.target.closest('button') && chScene.hurry(true)); // a tap anywhere on the scene
chEl.tiles.addEventListener('scroll', chMoreBelow, { passive: true });
const chFitAll = () => {
  if (chEl.play.hidden || chEl.screen.hidden) return;
  chFitNotes();
  chFitTiles();
  if (chIsArcade()) chSpreadRows(chEl.tiles);
  chMoreBelow();
};
window.addEventListener('resize', chFitAll);
if (document.fonts) document.fonts.addEventListener('loadingdone', chFitAll); // words may be wider in the real letters
chEl.items.addEventListener('click', (e) => {
  const b = e.target.closest('.ch-item');
  if (b && !b.disabled) chUseItem(b.dataset.item);
});
chEl.tip.addEventListener('click', (e) => {
  const off = e.target.closest('[data-tip-off]');
  if (off) {
    if (Date.now() - chState.tipSince < 250) return;
    chSetReminder(off.dataset.tipOff);
    return chCloseTip();
  }
  if (e.target.closest('[data-tip-close]') || (e.target === chEl.tip && !chEl.tip.classList.contains('is-note'))) chCloseTip(); // an explanation waits for its button
});
chEl.end.addEventListener('click', (e) => {
  const learn = e.target.closest('[data-learn]');
  if (learn) {
    showScreen('setup');
    return chOpenLearn(learn.dataset.learn, () => showScreen('challenge')); // back to this summary, as it was
  }
  const b = e.target.closest('button[data-act]');
  if (b && !b.disabled) (b.dataset.act === 'retry' ? chRetry : chExit)();
});
document.addEventListener('keydown', (e) => {
  if (chEl.screen.hidden || chEl.play.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!chEl.tip.hidden) {
    if (e.key === 'Escape') chCloseTip();
    return;
  }
  if (e.key === 'Escape' && !chEl.markTip.hidden) return chHideMarkTip();
  if (/^[1-9]$/.test(e.key)) {
    const b = chEl.tiles.querySelector(`button[data-n="${e.key}"]`);
    if (b && !b.disabled) {
      e.preventDefault();
      chPickTile(b.dataset.id);
    }
  } else if (e.key === 'Backspace' && !chState.locked) {
    e.preventDefault();
    if (CH.undo(chState.session)) chEdited();
  } else if (e.key === 'Enter' && !e.repeat && (chState.press || (!chEl.check.hidden && !chEl.check.disabled)) && document.activeElement === document.body) {
    e.preventDefault();
    chCheck();
  }
});
