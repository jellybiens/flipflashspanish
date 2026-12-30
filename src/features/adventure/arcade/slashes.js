// Where the marks of a slash lie, for every enemy of every world: around its body, but never so near to each other that a finger could be on two of them.
// And how a finger is pulled through them: a tap is one mark, however much the thumb slides; only a real pull across takes the next ones along.

export const CH_MARK = 60; // how big a mark is to the finger, in pixels of the page (arcade.css: .is-cut)
const APART = CH_MARK + 8, PULLED = 40; // so far apart at least; so far has a finger to go before it is a pull
// [across, down, how it is turned], in parts of the size of the body, from its middle
const LAID = [
  [[0, 0, -38]],
  [[-0.42, -0.36, -38], [0.46, 0.28, 34]],
  [[-0.44, -0.4, -38], [0.46, -0.1, 34], [-0.3, 0.42, -12]],
  [[-0.46, -0.42, -38], [0.42, -0.34, 34], [-0.38, 0.34, 22], [0.5, 0.42, -20]],
];
// n marks on a body of this size, in units of the stage; unit: how many pixels of the page one is. Gives [across, down, how it is turned].
export function chMarksOn(n, [wide, high], unit) {
  const at = LAID[n - 1].map(([a, b, turn]) => [a * wide, b * high, turn]), least = APART / unit;
  // two that are too near push each other away
  for (let round = 0, moved = true; moved && round < 60; round++) {
    moved = false;
    at.forEach((p, i) => at.slice(i + 1).forEach((q) => {
      const x = q[0] - p[0], y = q[1] - p[1], far = Math.hypot(x, y) || 1, by = (least - far) / 2;
      if (by <= 0.01) return;
      moved = true;
      p[0] -= (x / far) * by;
      p[1] -= (y / far) * by;
      q[0] += (x / far) * by;
      q[1] += (y / far) * by;
    }));
  }
  return at;
}

// What a finger does while the scene is there (scene.js)
let from = null;
export function chFingerDown(ev) {
  from = [ev.clientX, ev.clientY];
}
export function chFingerMoves(ev) {
  if ((!ev.buttons && ev.pointerType === 'mouse') || !from || Math.hypot(ev.clientX - from[0], ev.clientY - from[1]) < PULLED) return;
  const e = document.elementFromPoint(ev.clientX, ev.clientY), b = e && e.closest('.ar-tap.is-swipe');
  if (!b) return;
  from = [ev.clientX, ev.clientY]; // and as far again to the next one
  b.chHit();
}
