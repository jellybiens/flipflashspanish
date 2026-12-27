// Haptic feedback. When in doubt, leave it out: see docs/haptics.md.

import { settings } from './settings.js';

// ---- Haptic feedback ----
// The only place that drives the motor. Buttons, menus and screens stay silent: a buzz marks something
// that happened, once, and the rarer it is the stronger it feels. docs/haptics.md lists every use.
export const Haptics = (() => {
  const supported = typeof navigator.vibrate === 'function';
  const play = (pattern) => () => {
    if (!supported || !settings.haptics) return;
    try {
      navigator.vibrate(pattern);
    } catch (error) {} // feedback must never get in the way of the game
  };
  return {
    supported,
    // light
    select: play(12), // a word chosen, taken back or moved
    confirm: play(20), // a card swiped, an item bought or used
    // medium
    success: play([15, 50, 25]), // a right answer
    error: play(35), // refused, nothing lost
    warning: play(70), // a heart lost, or out of time
    // what one does in the arcade lessons, from a touch to a fall
    press: play(18),
    hit: play(32),
    blow: play([28, 30, 48]),
    hurt: play([60, 40, 90]),
    // strong
    complete: play([25, 60, 55]), // a lesson finished
    celebrate: play([35, 60, 35, 60, 90]), // a boss beaten (and the world it opens) or a key earned
  };
})();
