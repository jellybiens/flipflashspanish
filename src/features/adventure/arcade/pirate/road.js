// What the road itself has: holes and gaps, the rope over them, the light where one jumps, and the sight when one aims. All in squares, like the figures.

import { GROUND } from './crew.js';

const EDGE = -10; // where the road begins, above the feet
// by what the road is made of (themes.js): the rim that catches the light, the side of the pit, its shade, and what is down there; boards: it is made of them; from: how high above the feet a gap that the sea runs through begins; sea: its colours, from the shore to the front
const DAY = ['#effcff', '#62bfe8', '#3f92dc', '#2a6cc8'];
const DUG = {
  sand: { rim: '#fbe3a8', side: '#d9ab68', dark: '#a8743c', line: '#7a552f', pit: ['#6a4526', '#4a2d1a'], sea: DAY, from: 10 },
  earth: { rim: '#a4c93e', side: '#94683c', dark: '#623f24', line: '#3a2114', pit: ['#3a2114', '#241410'], sea: DAY, from: 10 },
  dusk: { rim: '#9a8872', side: '#6a5a4e', dark: '#4a3d3c', line: '#2a222a', pit: ['#2a212a', '#18131e'], sea: ['#b9b2e6', '#5c58b4', '#44409a', '#322f80'], from: 10 },
  planks: { rim: '#c08a58', side: '#a06c42', dark: '#6a4024', line: '#20120e', pit: ['#16365f', '#102848'], sea: ['#9be4ee', '#2f78c4', '#2563b8', '#1a47ab'], boards: true, from: 10 },
  deck: { rim: '#bd8a5a', side: '#8c5c36', dark: '#523322', line: '#20120e', pit: ['#2a1712', '#180d0c'], sea: DAY, boards: true, ship: true, from: 45 },
  night: { rim: '#5a4c56', side: '#453a48', dark: '#2a2536', line: '#100e1c', pit: ['#15121f', '#0c0a15'], sea: ['#8fb4cc', '#284e88', '#1a366e', '#12265a'], boards: true, ship: true, from: 45 },
};
const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const wave = (i, k) => 3 + ((i * 5 + k * 3) % 5) + (i % 3);
const ROUND = 13; // sand has no edge: it goes down in a curve so wide

// g: { x0, x1, sea }; sea: a gap that the sea runs through, from the shore to the front; between two ships, if one is on board
export function chHole(c, g, cam, ground, depth) {
  const d = DUG[ground], x0 = Math.round(g.x0 - cam), x1 = Math.round(g.x1 - cam), top = GROUND - (g.sea ? d.from : -EDGE), end = GROUND + depth;
  // how far the opening reaches over its side in this row (below 0: how far the side reaches into it), and how thick the side is that one sees
  const over = (y, k) => {
    const u = y - top;
    if (d.ship && g.sea) return -Math.round((u / (end - top)) ** 2 * 9);
    if (d.boards) return 0;
    return Math.round(ROUND * (1 - Math.sqrt(1 - (1 - Math.min(1, u / ROUND)) ** 2)) - u * (g.sea ? 0.3 : 0.12) - Math.sin((y + k * 9) / 5));
  };
  const water = (y) => { const u = (y - top) / (end - top); return d.sea[u < 0.36 ? 1 : u < 0.7 ? 2 : 3]; };
  for (let y = top; y < end; y++) {
    const u = y - top, a = x0 - over(y, 0), b = x1 + over(y, 1);
    box(c, a, y, b - a, 1, !u && !d.ship ? d.line : u === 1 && g.sea && !d.ship ? d.sea[0] : g.sea ? water(y) : d.pit[u < 12 ? 0 : 1]);
    [[a, 1], [b, -1]].forEach(([x, s], k) => {
      const on = (from, l, col) => box(c, s > 0 ? x + from : x - from - l, y, l, 1, col);
      if (d.boards) {
        const i = Math.floor(u / 9), n = d.ship && g.sea ? 7 : wave(i, k), seam = u % 9 === 8;
        on(0, n, seam || !u ? d.line : u % 9 === 1 || u < 4 ? d.rim : y < GROUND + 8 ? d.side : d.dark);
        on(n, 1, d.line);
        if (g.sea && y > GROUND + 4 && u % 5 === k) on(n + 1, 3, d.sea[0]);
      } else {
        const n = g.sea ? 4 + Math.round(u / 9) : 5 + Math.round(u / 5);
        on(0, 2, d.rim);
        on(2, n - 2, y < GROUND + 10 ? d.side : d.dark);
        if (g.sea) { if ((y + k * 2) % 7 < 5) on(n, 2, d.sea[0]); } else on(n, 1, d.line);
      }
    });
  }
  if (g.sea) for (let i = 0; i < (x1 - x0) / 8; i++) box(c, x0 + 14 + ((i * i * 31 + i * 17) % Math.max(1, x1 - x0 - 38)), top + 5 + ((i * 23) % (end - top - 8)), 5 + (i % 3) * 3, 1, d.sea[i % 3 ? 1 : 0]);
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
// s: [x, y, is it on]
export function chSight(c, [x, y, on], cam) {
  const u = x - cam, v = GROUND + y, col = on ? '#54f08a' : '#fff6e6';
  for (const [w, q] of [[3, '#20120e'], [1, col]]) {
    const o = w >> 1;
    [[-15, 0, 8, 0], [8, 0, 8, 0], [0, -15, 0, 8], [0, 8, 0, 8]].forEach(([a, b, l, h]) => box(c, u + a - o, v + b - o, (l || 1) + o * 2, (h || 1) + o * 2, q));
    for (let i = 0; i < 24; i++) box(c, u + Math.cos((i / 12) * Math.PI) * 11 - o, v + Math.sin((i / 12) * Math.PI) * 11 - o, w, w, q);
  }
}
