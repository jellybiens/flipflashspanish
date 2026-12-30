// The word tiles of a sentence: tap to place, tap again to take back, drag or use the arrow keys to move.

import { Haptics } from '../../services/haptics.js';
import { Speech } from '../../services/speech.js';
import { make } from './parts.js';

// words: the tiles; placed: the words that lie in the answer already. changed(words) is called after every change. silent: the tiles say nothing
export function wordTiles(root, words, placed, changed, silent) {
  const answer = make('<div class="ln-answer" role="group" aria-label="Your sentence" data-no-i18n></div>'), bank = make('<div class="ln-bank" role="group" aria-label="Words" data-no-i18n></div>');
  root.append(answer, bank);
  const inAnswer = () => [...answer.children].map((t) => t.textContent), left = placed.slice();
  const tiles = words.map((word) => {
    const tile = make('<button type="button" class="ln-tile" lang="es"></button>');
    tile.textContent = word;
    return tile;
  });
  bank.append(...tiles);
  left.forEach((word) => { const t = tiles.find((x) => x.textContent === word && x.parentNode === bank); if (t) answer.append(t); });
  const say = () => { answer.querySelectorAll('.is-wrong').forEach((t) => t.classList.remove('is-wrong')); Haptics.select(); changed(inAnswer()); };
  let drag = null, moved = false;

  root.addEventListener('click', (event) => {
    const tile = event.target.closest('.ln-tile');
    if (!tile || root.classList.contains('is-done')) return;
    if (moved) return void (moved = false); // the end of a drag, not a tap
    if (tile.parentNode === bank && !silent) Speech.lesson(tile.textContent);
    (tile.parentNode === answer ? bank : answer).append(tile);
    tile.focus();
    say();
  });
  answer.addEventListener('keydown', (event) => {
    const tile = event.target.closest('.ln-tile'), back = event.key === 'ArrowLeft';
    if (!tile || (!back && event.key !== 'ArrowRight') || root.classList.contains('is-done')) return;
    const beside = back ? tile.previousElementSibling : tile.nextElementSibling;
    event.preventDefault();
    if (!beside) return;
    beside[back ? 'before' : 'after'](tile);
    tile.focus();
    say();
  });
  answer.addEventListener('pointerdown', (event) => {
    const tile = event.target.closest('.ln-tile');
    moved = false;
    if (tile && !root.classList.contains('is-done')) drag = { tile, x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  answer.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 8) return;
    if (!moved) (moved = true), answer.setPointerCapture(event.pointerId), drag.tile.classList.add('is-moving');
    const over = [...answer.children].find((t) => { const r = t.getBoundingClientRect(); return t !== drag.tile && event.clientX > r.left && event.clientX < r.right && event.clientY > r.top - 6 && event.clientY < r.bottom + 6; });
    if (!over) return;
    const r = over.getBoundingClientRect();
    over[event.clientX < r.left + r.width / 2 ? 'before' : 'after'](drag.tile);
  });
  const drop = () => {
    if (!drag) return;
    drag.tile.classList.remove('is-moving');
    drag = null;
    if (moved) say();
  };
  answer.addEventListener('pointerup', drop);
  answer.addEventListener('pointercancel', () => { drop(); moved = false; });
  return {
    words: inAnswer,
    mark(word) { const t = [...answer.children].find((x) => x.textContent === word); if (t) t.classList.add('is-wrong'); },
    show(list) { [...answer.children].forEach((t) => bank.append(t)); list.forEach((w) => answer.append([...bank.children].find((t) => t.textContent === w))); },
  };
}
