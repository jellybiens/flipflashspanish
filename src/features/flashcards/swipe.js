// Tap to turn a card, swipe it left or right; the keyboard does the same.

import { Haptics } from '../../services/haptics.js';
import { flipCard, isSessionActive, renderNextPreview, setGlow, updateProgressAndAria } from './cards.js';
import { showCompletion } from './results.js';
import { recordResult } from './scores.js';
import { activeSlot, nextCard, state, swapSlots, throwEnded, throwStarted } from './state.js';

let drag = null; // { id, startX, startY, dx, dy, moved, lastX, lastTime, velocityX }
const TAP_TOLERANCE = 8; // px of total movement below which a release counts as a tap
const FLICK_VELOCITY = 0.5; // px/ms (~500px/s) - a quick flick counts as a swipe even if it barely moved

function getSwipeThreshold() {
  const rect = activeSlot().root.getBoundingClientRect();
  return Math.max(70, rect.width * 0.22);
}

function onPointerDown(event) {
  if (state.busy) return;
  if (event.currentTarget !== activeSlot().root) return; // the "next" card ignores pointer input via CSS too
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const cardEl = event.currentTarget;
  const now = performance.now();
  drag = {
    id: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    dx: 0,
    dy: 0,
    moved: false,
    lastX: event.clientX,
    lastTime: now,
    velocityX: 0,
  };
  cardEl.classList.add('dragging');
  cardEl.classList.remove('snap-back', 'flying');
  if (cardEl.setPointerCapture) cardEl.setPointerCapture(event.pointerId);
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.id) return;
  drag.dx = event.clientX - drag.startX;
  drag.dy = event.clientY - drag.startY;
  if (
    !drag.moved &&
    Math.abs(drag.dx) + Math.abs(drag.dy) > TAP_TOLERANCE
  )
    drag.moved = true;

  // Velocity from the most recent sample (not the whole gesture) so a
  // slow start followed by a quick flick at release is still measured
  // as fast - mobile swipes are usually short, quick flicks rather than
  // long deliberate drags.
  const now = performance.now();
  const dt = now - drag.lastTime;
  if (dt > 0) {
    drag.velocityX = (event.clientX - drag.lastX) / dt;
    drag.lastX = event.clientX;
    drag.lastTime = now;
  }

  // Rotation grows naturally with horizontal distance, clamped so it never
  // flips upside down. Vertical movement is heavily damped so it can never
  // accidentally trigger a swipe on its own.
  const rotate = Math.max(-22, Math.min(22, drag.dx / 12));
  const dampedY = drag.dy * 0.15;
  activeSlot().root.style.transform = `translate(${drag.dx}px, ${dampedY}px) rotate(${rotate}deg)`;

  // The glow strengthens as the swipe approaches the point of no return.
  const strength = Math.min(1, Math.abs(drag.dx) / getSwipeThreshold());
  setGlow(activeSlot().root, drag.dx < 0 ? strength : 0, drag.dx > 0 ? strength : 0);
}

function onPointerUp(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const finished = drag;
  drag = null;
  activeSlot().root.classList.remove('dragging');

  if (!finished.moved) {
    activeSlot().root.style.transform = '';
    flipCard();
    return;
  }

  // A deliberate drag past the distance threshold, or a quick flick
  // that was still moving fast when released (even if it only covered
  // a short distance), both count as a swipe.
  const isFlick = Math.abs(finished.velocityX) > FLICK_VELOCITY;
  if (Math.abs(finished.dx) > getSwipeThreshold() || isFlick) {
    const direction =
      finished.dx !== 0
        ? Math.sign(finished.dx)
        : Math.sign(finished.velocityX) || 1;
    throwCard(direction);
  } else {
    snapBack();
  }
}

function onPointerCancel(event) {
  if (!drag || event.pointerId !== drag.id) return;
  drag = null;
  snapBack();
}

function snapBack() {
  const cardEl = activeSlot().root;
  cardEl.classList.remove('dragging');
  cardEl.classList.add('snap-back');
  cardEl.style.transform = '';
  setGlow(cardEl, 0, 0);
  // Only the card's own transform transition counts - transitionend
  // also bubbles up from the swipe-glow children, which finish sooner.
  const handler = (event) => {
    if (event.target !== cardEl) return;
    cardEl.classList.remove('snap-back');
    cardEl.removeEventListener('transitionend', handler);
  };
  cardEl.addEventListener('transitionend', handler);
}

function throwCard(direction) {
  if (state.busy) return;
  Haptics.confirm();
  const cardEl = activeSlot().root;

  // Left = needs more practice, right = confident. Recorded once per
  // card, and saved straight away so progress survives closing the tab.
  const card = state.deck[state.index];
  const confident = direction > 0;
  throwStarted(card, confident);
  recordResult(card, confident);
  setGlow(cardEl, confident ? 0 : 1, confident ? 1 : 0);

  cardEl.classList.remove('dragging', 'snap-back');
  cardEl.classList.add('flying');
  const flyX = direction * (window.innerWidth * 0.9 + 200);
  cardEl.style.transform = `translate(${flyX}px, -40px) rotate(${direction * 30}deg)`;
  cardEl.style.opacity = '0';

  // Advance when the card's own fly-off transition ends. A fallback timer
  // covers the case where no transition runs at all (for example a swipe
  // in the first frames after a deck loads, or a backgrounded tab), which
  // would otherwise leave the app waiting forever. The session id stops
  // either path from touching a newer session started in the meantime.
  const sessionId = state.sessionId;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(fallback);
    cardEl.removeEventListener('transitionend', handler);
    if (sessionId === state.sessionId) advanceCard();
  };
  const handler = (event) => {
    if (event.target === cardEl) finish(); // ignore the swipe-glow's own transition
  };
  const fallback = setTimeout(finish, 650);
  cardEl.addEventListener('transitionend', handler);
}

function advanceCard() {
  nextCard();
  if (state.index >= state.deck.length) {
    showCompletion();
    return;
  }
  promoteNextToActive();
  throwEnded();
}

// The "next" card is already sitting underneath with its real content
// loaded (see renderNextPreview), so becoming active is just removing the
// stacked styling and letting it animate forward into place. The card that
// just flew off resets instantly into the (now) "next" slot and is loaded
// with the following card so the same trick works again.
function promoteNextToActive() {
  swapSlots();
  const promoted = activeSlot();

  promoted.root.classList.remove(
    'is-next',
    'flying',
    'snap-back',
    'dragging',
  );
  promoted.root.style.transform = '';
  promoted.root.style.opacity = '1';
  promoted.root.setAttribute('tabindex', '0');
  promoted.root.setAttribute('aria-hidden', 'false');
  promoted.root.focus();

  updateProgressAndAria();
  renderNextPreview();
}

document.addEventListener('keydown', (event) => {
  if (!isSessionActive()) return; // never interferes with the setup screen
  // While a pronoun button has focus, its own keys (Space/Enter to
  // choose it, arrows to move along the group) must not flip or swipe.
  if (event.target.closest && event.target.closest('#pronoun-group')) return;

  if (event.code === 'Space' || event.code === 'Enter') {
    event.preventDefault();
    flipCard();
  } else if (event.code === 'ArrowLeft') {
    event.preventDefault();
    throwCard(-1);
  } else if (event.code === 'ArrowRight') {
    event.preventDefault();
    throwCard(1);
  }
});

state.slots.forEach((slot) => {
  slot.root.addEventListener('pointerdown', onPointerDown);
  slot.root.addEventListener('pointermove', onPointerMove);
  slot.root.addEventListener('pointerup', onPointerUp);
  slot.root.addEventListener('pointercancel', onPointerCancel);
});
