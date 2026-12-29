// The deck on which the pirate moves are tried: loads the sheets, plays them, and runs the scenes in scenes.js on a clock of its own,
// so that everything can be slowed down, stopped and stepped. One unit is one pixel of a sprite. x goes to the right, y down; y 0 is where the feet stand.
import { CH_DUST_MS, chDust } from './dust.js';
export const GROUND = 212, SEA = 188; // rows of the picture: the feet, and where somebody behind the rail goes under
export const data = await (await fetch('moves.json')).json();
const pics = new Map();
export function pic(name) {
  if (!pics.has(name)) { const i = new Image(); i.src = `img/${name}.webp`; pics.set(name, i); }
  return pics.get(name);
}
export const ready = (...names) => Promise.all(names.map((n) => pic(n).decode().catch(() => {})));
export const lerp = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);
const sum = (l) => l.reduce((a, b) => a + b, 0);

// a felled figure falls to dust, with the very dust of the first world
function crumbles(a, c) {
  if (!a.dust) { const d = a.d, still = document.createElement('canvas'), [img, x, y] = a.cell; still.width = d.w; still.height = d.h; still.getContext('2d', { willReadFrequently: true }).drawImage(img, x, y, d.w, d.h, 0, 0, d.w, d.h); still.style.left = '0px'; a.dust = chDust(still, 1); }
  a.dust.step(a.crumbs); c.drawImage(a.dust.e, -a.d.x - (a.dust.e.width - a.d.w) / 2, -a.d.foot);
}
class Actor {
  constructor(who, x, o = {}) { Object.assign(this, { who, x, y: 0, look: who, back: false, layer: 1, hidden: false, rate: 1, move: 'idle', t: 0, ...o }); this.d = data[who]; }
  get m() { return this.d.moves[this.move]; }
  get index() {
    const m = this.m, all = sum(m.ms); let t = m.loop ? this.t % all : this.t, i = 0;
    while (i < m.ms.length - 1 && t >= m.ms[i]) t -= m.ms[i++];
    return i;
  }
  set(move, rate = 1) { this.move = move; this.t = 0; this.rate = rate; return this; }
  length(move = this.move) { return sum(this.d.moves[move].ms) / 1000; }
  until(i, move = this.move) { return sum(this.d.moves[move].ms.slice(0, i)) / 1000; }
  // where a hand is: 0 the near one, 1 the far one
  hand(n) { const h = this.d.hands[this.m.f[this.index]]; return [this.x + h[n * 2] * (this.back ? -1 : 1), this.y + h[n * 2 + 1]]; }
  get cell() { const d = this.d, n = this.m.f[this.index]; return [pic(this.look), (n % d.cols) * d.w, Math.floor(n / d.cols) * d.h]; }
  draw(c, cam) {
    const d = this.d, [img, sx, sy] = this.cell;
    if (!img.complete) return;
    const x = Math.round(this.x - cam), y = Math.round(GROUND + this.y);
    c.save(); c.translate(x, y); if (this.back) c.scale(-1, 1);
    if (this.crumbs !== undefined) crumbles(this, c); else c.drawImage(img, sx, sy, d.w, d.h, -d.x, -d.foot, d.w, d.h); c.restore();
  }
}
class Prop {
  constructor(name, x, y, o = {}) { Object.assign(this, { name, x, y, back: false, layer: 1, loop: data.props[name].loop, t: 0, rate: 1, ...o }); this.d = data.props[name]; }
  get over() { return !this.loop && this.d.ms.length > 1 && this.t >= sum(this.d.ms); }
  get cell() { return [pic('props'), ...this.d.f[0]]; }
  draw(c, cam) {
    const d = this.d, all = sum(d.ms), img = pic('props'); let t = this.loop ? ((this.t % all) + all) % all : this.t, i = 0;
    while (i < d.ms.length - 1 && t >= d.ms[i]) t -= d.ms[i++];
    if (!img.complete) return;
    c.save(); c.translate(Math.round(this.x - cam), Math.round(GROUND + this.y)); if (this.back) c.scale(-1, 1);
    if (this.crumbs !== undefined) crumbles(this, c); else c.drawImage(img, ...d.f[i], d.w, d.h, -d.x, -d.foot, d.w, d.h); c.restore();
  }
}

export class World {
  constructor({ hero = 'man', wide = 380, high = 248, plain = false } = {}) { Object.assign(this, { hero, wide, high, plain, now: 0, things: [], waits: [], cam: 0, aim: null, shake: 0, holes: [], ropes: [], roll: 0 }); }
  add(who, x, o) { const a = new Actor(who, x, o); this.things.push(a); return a; }
  prop(name, x, y, o) { const p = new Prop(name, x, y, o); this.things.push(p); return p; }
  drop(p) { this.things = this.things.filter((q) => q !== p); }
  tick(dt) {
    this.now += dt; this.shake = Math.max(0, this.shake - dt * 3);
    for (const a of this.things) a.t += dt * 1000 * a.rate;
    this.things = this.things.filter((a) => !(a instanceof Prop && a.over));
    for (const w of [...this.waits]) { const u = Math.min(1, (this.now - w.from) / w.secs); w.fn?.(u); if (u >= 1) { this.waits.splice(this.waits.indexOf(w), 1); w.done(); } }
    if (this.aim) { const want = this.aim(); this.cam += (want - this.cam) * Math.min(1, dt * 5); }
  }
  over(secs, fn) { return new Promise((done) => this.waits.push({ from: this.now, secs: Math.max(secs, 0.001), fn, done })); }
  wait(secs) { return this.over(secs); }
  // plays a move to its end, or up to one of its pictures
  play(a, move, upTo) { a.set(move); return this.wait(upTo === undefined ? a.length() : a.until(upTo)); }
  rest(a) { return this.wait(Math.max(0, a.length() - a.t / 1000)); }
  // the feet stay in place: how fast one goes comes from the move
  async go(a, x, move = 'run', rate = 1) {
    if (Math.abs(x - a.x) < 1) return;
    a.set(move, rate); const from = a.x, m = a.m, v = (m.step * m.f.length) / sum(m.ms) * 1000 * rate;
    a.back = a.d.hands ? x < from : x > from;
    await this.over(Math.abs(x - from) / v, (u) => (a.x = lerp(from, x, u)));
  }
  // off the ground from the first to the last picture in the air
  async jump(a, x, up, { move = 'jump', y = 0 } = {}) {
    a.set(move); const [i, j] = a.m.air, from = a.x, y0 = a.y; await this.wait(a.until(i));
    await this.over(a.until(j + 1) - a.until(i), (u) => { a.x = lerp(from, x, u); a.y = lerp(y0, y, u) - up * 4 * u * (1 - u); });
  }
  // over the rail and into the sea
  async overboard(e, side = 1, far = 26, move = 'jump', big = e.d.w > 230) {
    e.back = side > 0; const air = e.d.moves[move].air || [0, e.d.moves[move].f.length]; e.set(move); await this.wait(e.until(air[0]));
    const x = e.x, high = 64, low = Math.min(150, e.d.foot); let wet = false;
    await this.over(0.85, (u) => { e.x = x + side * far * u; e.y = -high * Math.sin(Math.min(1, u * 1.7) * Math.PI / 2) + (u > 0.55 ? (low + high) * ((u - 0.55) / 0.45) ** 2 : 0); if (u > 0.5) e.layer = 0; if (u > 0.8 && !wet) { wet = true; this.fx('splash', e.x, SEA - GROUND, { layer: 0 }); if (big) { this.shake = 0.6; for (const i of [-34, -16, 18, 36]) this.fx('splash', e.x + i, SEA - GROUND + 5, { layer: 0 }); } } });
    e.hidden = true;
  }
  fx(name, x, y, o) { return this.prop(name, x, y, { loop: false, ...o }); }
  // thrown in a curve
  // the sword slips out of his hand, turns over his head and sticks in the deck behind him
  async lost(f) { const s = this.prop('sword', f.x - 26, -84, { layer: 2 }); await this.fly(s, [f.x + 62, -24], 0.95, 62, 1.5); s.rate = 0; s.t = 130; s.layer = 1; this.fx('puff', s.x + 6, 2, { layer: 2 }); return s; }
  // the cannon breaks open at the back: one great bang and two small ones
  bang(c) { this.shake = 1.2; this.fx('bang', c.x + 34, -44, { layer: 2 }); this.wait(0.16).then(() => this.fx('blast', c.x + 4, -78, { layer: 2 })); this.wait(0.3).then(() => this.fx('boom', c.x + 52, -34, { layer: 2 })); this.wait(c.until(8, 'burst')).then(() => { this.shake = 0.7; this.fx('puff', c.x - 62, 2, { layer: 2 }); }); }
  fly(p, to, secs, up, turn = 1) { const x = p.x, y = p.y; p.rate = turn; return this.over(secs, (u) => { p.x = lerp(x, to[0], u); p.y = lerp(y, to[1], u) - up * 4 * u * (1 - u); }); }
  // falls, lies there for a moment, and crumbles
  async vanish(e, move = 'fall') { await this.play(e, move, e.d.moves[move].f.length - 1); await this.wait(0.15); await this.crumble(e); }
  async crumble(e) { await this.over(CH_DUST_MS / 1000, (u) => (e.crumbs = u * CH_DUST_MS)); e.hidden = true; }
  async knocked(h, far, move = 'shot') { if (h.armed) move = 'hurtsword'; const x = h.x; h.set(move); this.shake = 0.7; await this.over(h.length(), (u) => (h.x = x - far * (1 - (1 - u) ** 2))); this.fx('puff', h.x - 20, 2); h.set(h.armed ? 'liesword' : 'lie'); }
  async up(h) { await this.play(h, h.armed ? 'upsword' : 'getup'); if (h.armed) await this.sheathe(h); h.set('idle'); }
  // the cutlass comes out when an enemy is met who is beaten with it, and goes back when he is gone
  async unsheathe(h) { await this.play(h, 'drawsword'); h.armed = true; h.set('ready'); }
  async sheathe(h) { await this.play(h, 'sheathe'); h.armed = false; h.set('idle'); }

  draw(c) {
    const { wide, high } = this, cam = Math.round(this.cam + (this.shake ? Math.sin(this.now * 70) * 4 * this.shake : 0)), top = 248 - high;
    c.imageSmoothingEnabled = false; c.save(); c.translate(0, -top);
    const back = (img, k) => { if (!img.complete || !img.width) return; const s = (((Math.round(k) % img.width) + img.width) % img.width); for (let x = -s; x < wide; x += img.width) c.drawImage(img, x, 0); };
    if (this.plain) { c.fillStyle = '#6eaabe'; c.fillRect(0, -200, wide, 448); } else back(pic('sky'), cam * 0.35);
    const layer = (n) => this.things.filter((a) => !a.hidden && a.layer === n).sort((a, b) => (a === this.h) - (b === this.h)).forEach((a) => {
      const lip = a.under; c.save(); if (lip !== undefined || n === 0) { c.beginPath(); c.rect(0, -400, wide, 400 + (n === 0 ? SEA : lip)); c.clip(); } a.draw(c, cam); c.restore();
    });
    if (!this.plain) layer(0);
    c.save(); c.beginPath(); c.rect(0, this.plain ? 196 : 0, wide, 248);
    for (const g of this.holes) if (g.sea) c.rect(g.x0 - cam, 140, g.x1 - g.x0, g.lip - 140);
    c.clip('evenodd'); back(pic('deck'), cam + this.roll); c.restore();
    for (const g of this.holes) hole(c, g, cam, wide);
    for (const r of this.ropes) rope(c, r, cam);
    layer(1); layer(2); c.restore();
  }
}
// an opening in the deck with broken planks around it: dark below, or the sea
function hole(c, g, cam) {
  const x0 = Math.round(g.x0 - cam), x1 = Math.round(g.x1 - cam), top = 197, wood = ['#a06c42', '#6a4024'];
  if (g.sea) { const sky = pic('sky'); if (sky.complete && sky.width) { c.save(); c.beginPath(); c.rect(x0, 196, x1 - x0, g.lip - 196); c.clip(); for (let y = 196; y < g.lip; y += 40) c.drawImage(sky, 0, 156, x1 - x0, 40, x0, y, x1 - x0, 40); c.restore(); } }
  else { c.fillStyle = '#1a0c0a'; c.fillRect(x0, top, x1 - x0, g.lip - top); c.fillStyle = '#2c1610'; c.fillRect(x0, top, x1 - x0, 4); }
  const rows = g.sea ? [[150, 10], [184, 12], [197, 8], [205, 9], [214, 11], [225, 13]] : [[197, 6], [203, 9], [212, 11]];
  rows.forEach(([y, h], i) => { // splinters on both sides, each plank broken off at another place
    const h1 = Math.min(h, g.lip - y); if (h1 < 3) return;
    [[x0, 1], [x1, -1]].forEach(([x, s], k) => { const n = 3 + ((i * 5 + k * 3) % 7); for (let j = 0; j < h1; j++) { const l = n + ((j * 3 + i) % 4) - (j % 5 === 0 ? 2 : 0); c.fillStyle = j === 0 || j === h1 - 1 ? '#20120e' : wood[j < h1 / 2 ? 0 : 1]; c.fillRect(s > 0 ? x : x - l, y + j, l, 1); c.fillStyle = '#20120e'; c.fillRect(s > 0 ? x + l : x - l - 1, y + j, 1, 1); } });
  });
  c.fillStyle = '#20120e'; c.fillRect(x0, g.lip - 1, x1 - x0, 1);
}
// from a point high above to a hand, drawn in squares so that it stays pixel art
function rope(c, r, cam) {
  const [x0, y0] = r.from, x1 = x0 + Math.sin(r.a) * r.long, y1 = y0 + Math.cos(r.a) * r.long, n = Math.ceil(r.long);
  for (const [w, col] of [[5, '#2c1a10'], [3, '#b88a50']]) for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n) - cam), y = Math.round(lerp(y0, y1, i / n) + GROUND); c.fillStyle = w === 3 && i % 6 < 2 ? '#8a5c30' : col; c.fillRect(x - (w >> 1), y, w, w === 5 ? 2 : 1); }
  const x = Math.round(x1 - cam), y = Math.round(y1 + GROUND); c.fillStyle = '#2c1a10'; c.fillRect(x - 5, y - 1, 11, 9); c.fillStyle = '#d8ac68'; c.fillRect(x - 4, y, 9, 7); c.fillStyle = '#a87840'; c.fillRect(x - 4, y + 4, 9, 3);
}
