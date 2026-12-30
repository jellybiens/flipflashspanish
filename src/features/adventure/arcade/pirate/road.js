// What the road itself has: holes and gaps, the rope over them, the light where one jumps, and the sight when one aims. All in squares, like the figures.

import { GROUND } from './crew.js';

// by what the road is made of (themes.js): the rim that catches the light, the side of the pit, its shade, and what is down there; boards: it is made of them; from: how high above the feet a gap that the sea runs through begins; sea: its colours, from the shore to the front
const DAY = ['#effcff', '#62bfe8', '#3f92dc', '#2a6cc8'];
const DUG = {
  sand: { rim: '#fbe3a8', side: '#d9ab68', dark: '#a8743c', line: '#7a552f', pit: ['#6a4526', '#4a2d1a'], sea: DAY, from: 10 },
  earth: { rim: '#a4c93e', side: '#94683c', dark: '#623f24', line: '#3a2114', pit: ['#3a2114', '#241410'], sea: DAY, from: 10 },
  dusk: { rim: '#9a8872', side: '#6a5a4e', dark: '#4a3d3c', line: '#2a222a', pit: ['#2a212a', '#18131e'], sea: ['#b9b2e6', '#5c58b4', '#44409a', '#322f80'], from: 10 },
  planks: { rim: '#c08a58', side: '#a06c42', dark: '#6a4024', line: '#20120e', pit: ['#16365f', '#102848'], sea: ['#9be4ee', '#2f78c4', '#2563b8', '#1a47ab'], boards: true, wet: true, from: 10 },
  deck: { rim: '#bd8a5a', side: '#8c5c36', dark: '#523322', line: '#20120e', pit: ['#2a1712', '#180d0c'], sea: DAY, boards: true, ship: true, from: 45 },
  night: { rim: '#5a4c56', side: '#453a48', dark: '#2a2536', line: '#100e1c', pit: ['#15121f', '#0c0a15'], sea: ['#8fb4cc', '#284e88', '#1a366e', '#12265a'], boards: true, ship: true, from: 45 },
};
const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const wave = (i, k) => 3 + ((i * 5 + k * 3) % 5) + (i % 3);
const ROUND = 13; // sand has no edge: it goes down in a curve so wide

// g: { x0, x1, sea }; sea: a gap that the sea runs through, from the shore to the front; between two ships, if one is on board. Otherwise it is a pit
export function chHole(c, g, cam, ground, depth) {
  if (g.sea) return chGap(c, g, cam, DUG[ground], depth);
  const d = DUG[ground], { x0, x1, back, front } = pit(g, cam, d);
  for (let x = x0; x < x1; x++) {
    const y0 = back(x), y1 = front(x), wall = Math.min(y1 - y0, d.boards ? 4 : 5);
    if (y1 <= y0) continue;
    // the far side of it is lit, then it goes down into the dark
    box(c, x, y0 - 1, 1, 1, d.line);
    box(c, x, y0, 1, wall, d.boards ? d.dark : d.side);
    if (!d.boards) box(c, x, y0 + wall - 2, 1, 2, d.dark);
    box(c, x, y0 + wall, 1, y1 - y0 - wall, d.pit[0]);
    if (y1 - y0 - wall > 5) box(c, x, y0 + wall + 4, 1, y1 - y0 - wall - 4, d.pit[1]);
  }
  // under a jetty there is the sea
  if (d.wet) for (let i = 0; i < 5; i++) box(c, x0 + 10 + ((i * 23) % (x1 - x0 - 26)), GROUND + ((i * 5) % 7) - 1, 7, 1, d.sea[1]);
  chRim(c, g, cam, ground);
}
// A pit is seen a little from above: round in the ground, broken out of boards. back, front: where its two edges are, at every x
const RY = 9;
function pit(g, cam, d) {
  const x0 = Math.round(g.x0 - cam), x1 = Math.round(g.x1 - cam), mid = (x0 + x1) / 2, rx = (x1 - x0) / 2;
  const round = (x) => RY * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - mid) / rx) ** 2));
  if (!d.boards) return { x0, x1, back: (x) => GROUND - Math.round(round(x)), front: (x) => GROUND + Math.round(round(x)) };
  // the ends of the boards are splintered: each has its own
  const splinter = (x, seed) => ((((x - x0) * 7 + seed) % 11) + (((x - x0) * 3 + seed) % 5)) >> 2, near = (x) => Math.min(x - x0, x1 - 1 - x);
  return { x0, x1, back: (x) => GROUND - RY + (near(x) < 5 ? 5 - near(x) + (splinter(x, 3) >> 1) : 0), front: (x) => GROUND + 6 - (near(x) < 4 ? 4 - near(x) : 0) - splinter(x, 5) };
}
// The front edge of a pit, over whoever is in it: what is below it is not to be seen
export function chRim(c, g, cam, ground) {
  const d = DUG[ground], { x0, x1, front } = pit(g, cam, d);
  if (!d.boards) {
    for (let x = x0; x < x1; x++) {
      const y = front(x);
      box(c, x, y - 1, 1, 1, d.line);
      box(c, x, y, 1, 2, d.rim);
      box(c, x, y + 2, 1, 1, d.side);
    }
    return;
  }
  // a broken board lies across, and what holds it below
  const low = GROUND + 13;
  for (let x = x0 - 5; x < x1 + 5; x++) {
    const y = x < x0 || x >= x1 ? GROUND + 5 : front(x);
    box(c, x, y - 1, 1, 1, d.line);
    box(c, x, y, 1, 2, d.rim);
    box(c, x, y + 2, 1, low - y - 2, (x * 5 + 3) % 17 < 3 ? d.dark : d.side);
    box(c, x, low - 1, 1, 1, d.dark);
    box(c, x, low, 1, 1, d.line);
  }
  box(c, x0 - 6, GROUND + 4, 1, 10, d.line);
  box(c, x1 + 5, GROUND + 4, 1, 10, d.line);
  [x0 - 2, x1 + 1].forEach((x) => { box(c, x - 1, GROUND + 8, 3, 2, d.line); box(c, x - 1, GROUND + 8, 2, 1, d.rim); });
}
// Whoever is in it is seen down to its front edge
export function chInto(c, g, cam, wide) {
  const x0 = Math.round(g.x0 - cam), x1 = Math.round(g.x1 - cam), rx = (x1 - x0) / 2;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(wide, 0);
  c.lineTo(wide, GROUND + 30);
  c.lineTo(x1, GROUND + 30);
  for (let x = x1; x >= x0; x -= 2) c.lineTo(x, GROUND + RY * Math.sqrt(Math.max(0, 1 - ((x - x0 - rx) / rx) ** 2)));
  c.lineTo(x0, GROUND + 30);
  c.lineTo(0, GROUND + 30);
  c.clip();
}
// Where somebody is in the water: the ring round them
export function chFoam(c, x, y, now) {
  const by = Math.floor(now * 5) % 2, v = GROUND + y;
  [[-24 - by, 0, 12, 2], [-14, -1, 28, 2], [12 + by, 0, 13, 2], [-18, 3, 9 + by, 1], [6, 3, 14, 1]].forEach(([a, b, w, h], i) => box(c, x + a, v + b, w, h, i < 3 ? '#effcff' : '#9be4ee'));
}
function chGap(c, g, cam, d, depth) {
  const x0 = Math.round(g.x0 - cam), x1 = Math.round(g.x1 - cam), top = GROUND - d.from, end = GROUND + depth, SEEN = d.from + 60;
  // how far the opening reaches over its side in this row (below 0: how far the side reaches into it), and how thick the side is that one sees
  const over = (y, k) => {
    const u = Math.min(y - top, SEEN);
    if (d.ship) return -Math.round((u / SEEN) ** 2 * 14);
    if (d.boards) return 0;
    return Math.round(ROUND * (1 - Math.sqrt(1 - (1 - Math.min(1, u / ROUND)) ** 2)) - u * 0.3 - Math.sin((y + k * 9) / 5));
  };
  const water = (y) => { const u = (y - top) / SEEN; return d.sea[u < 0.3 ? 1 : u < 0.62 ? 2 : 3]; };
  for (let y = top; y < end; y++) {
    const u = y - top, a = x0 - over(y, 0), b = x1 + over(y, 1);
    box(c, a, y, b - a, 1, !u && !d.ship ? d.line : u === 1 && !d.ship ? d.sea[0] : water(y));
    [[a, 1], [b, -1]].forEach(([x, s], k) => {
      const on = (from, l, col) => box(c, s > 0 ? x + from : x - from - l, y, l, 1, col);
      if (d.boards) {
        const i = Math.floor(u / 9), n = d.ship ? 7 : wave(i, k), seam = u % 9 === 8;
        on(0, n, seam || !u ? d.line : u % 9 === 1 || u < 4 ? d.rim : y < GROUND + 8 ? d.side : d.dark);
        on(n, 1, d.line);
        if (y > GROUND + 4 && u % 5 === k) on(n + 1, 3, d.sea[0]);
      } else {
        const n = 4 + Math.min(8, Math.round(u / 9));
        on(0, 2, d.rim);
        on(2, n - 2, y < GROUND + 10 ? d.side : d.dark);
        if ((y + k * 2) % 7 < 5) on(n, 2, d.sea[0]);
      }
    });
  }
  // the waves: the nearer, the further apart
  for (let i = 0; i < 46; i++) {
    const y = top + 5 + Math.round(((i * 23) % 97) / 97 * (end - top - 8)), room = x1 - x0 - 46;
    box(c, x0 + 18 + ((i * i * 31 + i * 17) % Math.max(1, room)), y, 5 + (i % 3) * 3, 1, d.sea[i % 3 ? 1 : 0]);
  }
}
// The crane it hangs from, and the rope down to a hand
export function chRope(c, r, cam) {
  const [fx, fy] = r.from, x0 = fx - cam, y0 = GROUND + fy, x1 = x0 + Math.sin(r.a) * r.long, y1 = y0 + Math.cos(r.a) * r.long, n = Math.ceil(r.long);
  const wood = (x, y, w, h) => { box(c, x - 1, y - 1, w + 2, h + 2, '#2a1610'); box(c, x, y, w, h, '#8a5a34'); box(c, x, y, w > h ? w : 2, w > h ? 2 : h, '#b98250'); };
  if (r.mast) {
    const m = r.mast - cam;
    for (let i = 0; i < 40; i += 2) box(c, m - i, y0 + 40 - i, 5, 3, '#5e3a22');
    wood(m, y0 - 10, 8, GROUND - y0 + 6);
    wood(x0 - 12, y0 - 7, m - x0 + 24, 6);
  }
  for (const [w, col] of [[5, '#2c1a10'], [3, '#b88a50']]) {
    for (let i = 0; i <= n; i++) box(c, x0 + ((x1 - x0) * i) / n - (w >> 1), y0 + ((y1 - y0) * i) / n, w, w === 5 ? 2 : 1, w === 3 && i % 6 < 2 ? '#8a5c30' : col);
  }
  box(c, x1 - 5, y1 - 1, 11, 9, '#2c1a10');
  box(c, x1 - 4, y1, 9, 7, '#d8ac68');
  box(c, x1 - 4, y1 + 4, 9, 3, '#a87840');
}
export function chZone(c, [from, to], cam, now) {
  for (let x = from; x < to; x += 8) box(c, x - cam, GROUND - 2, 5, 6, Math.floor(now * 6) % 2 ? '#fff2a0' : '#ffe14d');
}
// The sight: it comes quickly from the left to the grey one, which is where it has to be, and stays. s: { at: [x, y], x: where the sight is now, on }
export function chSight(c, { at: [gx, y], x, on }, cam) {
  const v = GROUND + y;
  const ring = (u, ink, col, r = 11) => {
    for (const [w, q] of [[3, ink], [1, col]]) {
      const o = w >> 1;
      [[-15, 0, 8, 0], [8, 0, 8, 0], [0, -15, 0, 8], [0, 8, 0, 8]].forEach(([a, b, l, h]) => box(c, u + a - o, v + b - o, (l || 1) + o * 2, (h || 1) + o * 2, q));
      for (let i = 0; i < 24; i++) box(c, u + Math.cos((i / 12) * Math.PI) * r - o, v + Math.sin((i / 12) * Math.PI) * r - o, w, w, q);
    }
  };
  if (!on) {
    c.globalAlpha = 0.75;
    ring(gx - cam, '#3c3c46', '#b4b4bc');
    c.globalAlpha = 1;
  }
  ring(x - cam, '#20120e', on ? '#54f08a' : '#fff6e6');
  if (on) box(c, gx - cam - 1, v - 1, 3, 3, '#54f08a');
}
