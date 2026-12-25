// The two cards on the table: the one in play and the one underneath.

import { el } from '../../shared/dom.js';
import { colorForIndex, renderEnglishSide, renderSpanishSide } from './card-faces.js';
import { activeSlot, nextSlot, state } from './state.js';

// Re-renders the Spanish side of the visible and upcoming verb cards
// after the pronoun changes, without touching which side is facing up.
export function refreshVerbTables() {
  [
    [activeSlot(), state.deck[state.index]],
    [nextSlot(), state.deck[state.index + 1]],
  ].forEach(([slot, card]) => {
    if (!card || card.type !== 'verb' || card.mode !== 'all') return;
    const target = card.startSide === 'spanish' ? slot.front : slot.back;
    target.innerHTML = renderSpanishSide(card);
  });
}

export function applyCardToSlot(slot, card, colorHex) {
  slot.inner.style.setProperty('--word-color', colorHex);
  const frontIsSpanish = card.startSide === 'spanish';
  slot.front.innerHTML = frontIsSpanish
    ? renderSpanishSide(card)
    : renderEnglishSide(card);
  slot.back.innerHTML = frontIsSpanish
    ? renderEnglishSide(card)
    : renderSpanishSide(card);
  slot.inner.classList.remove('is-flipped');
}

export function updateProgressAndAria() {
  const card = state.deck[state.index];
  el.progress.textContent = `Card ${state.index + 1} of ${state.deck.length}`;
  const frontIsSpanish = card.startSide === 'spanish';
  activeSlot().root.setAttribute(
    'aria-label',
    `Flashcard ${state.index + 1} of ${state.deck.length}. Showing the ${frontIsSpanish ? 'Spanish' : 'English'} side. Press space or click to flip, an arrow key or a swipe to continue.`,
  );
}

// Renders the upcoming card into the "next" slot, already sitting in the
// stack position underneath the active card, so its content is visible the
// instant the active card starts moving rather than popping in afterwards.
export function renderNextPreview() {
  const slot = nextSlot();
  const nextCard = state.deck[state.index + 1];

  slot.root.classList.add('no-anim');
  slot.root.classList.remove('flying', 'snap-back', 'dragging');
  slot.root.style.transform = '';
  // Clear rather than hard-set opacity, so the CSS class below (not a
  // leftover inline style from a throw) decides how visible this slot is.
  slot.root.style.opacity = '';
  setGlow(slot.root, 0, 0);
  slot.root.setAttribute('tabindex', '-1');
  slot.root.setAttribute('aria-hidden', 'true');

  if (nextCard) {
    slot.root.classList.remove('is-empty');
    slot.root.classList.add('is-next');
    applyCardToSlot(slot, nextCard, colorForIndex(state.index + 1));
  } else {
    // No card left after the active one - hide this slot entirely
    // instead of showing an empty card shape underneath it.
    slot.root.classList.remove('is-next');
    slot.root.classList.add('is-empty');
    slot.front.innerHTML = '';
    slot.back.innerHTML = '';
  }

  // The furthest-back decorative card implies "there's more beyond the
  // next one" - hide it once that's no longer true.
  el.stackCard.classList.toggle('is-empty', !nextCard);

  requestAnimationFrame(() =>
    requestAnimationFrame(() => slot.root.classList.remove('no-anim')),
  );
}

export function flipCard() {
  if (state.busy) return;
  // Toggle straight off the DOM class rather than a separately tracked
  // boolean - a stale boolean (e.g. left over "flipped" from the
  // previous card, which never gets un-set on advance) is what used to
  // make the first flip after a swipe silently no-op.
  activeSlot().inner.classList.toggle('is-flipped');
}

// Swipe feedback glow: --glow-l (red, left edge) and --glow-r (green,
// right edge) are 0..1 opacities read by the .swipe-glow elements.
export function setGlow(cardEl, left, right) {
  cardEl.style.setProperty('--glow-l', String(left));
  cardEl.style.setProperty('--glow-r', String(right));
}

export function isSessionActive() {
  return !el.sessionScreen.hidden;
}
