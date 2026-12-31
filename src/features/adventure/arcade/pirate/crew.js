// Who is there in the pirate world, one by one: figures and things, each a move of its sheet (crew-data.js), drawn on one canvas (world.js).
// One unit is one pixel. x goes to the right, y down; y 0 is where the feet stand.

import { chShuffle } from '../../../../core/text.js';
import { chReduced } from '../../../../shared/dom.js';
import { chDust } from '../dust.js';
import { CH_REST_AFTER, CH_RESTS } from '../sprites.js';
import { CH_CREW } from './crew-data.js';

export const GROUND = 300; // so much of the canvas is above the feet
// From standing to running: the first pictures, before the run comes round with its picture `into` (hero_moves.py, start)
const STARTS = { run: 'start', runsword: 'startsword' }, STANDS = ['idle', 'ready'];
const ROAD = 4; // so far below the feet the dust of whoever is felled comes to lie, however they fell
const sum = (list) => list.reduce((a, b) => a + b, 0);
export const lerp = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);
export const any = (list) => list[Math.floor(Math.random() * list.length)];
export const chLooks = (who) => Object.keys(CH_CREW[who].looks);

// ---- the sheets ----
const pics = new Map();
const srcOf = Object.assign({}, ...Object.values(CH_CREW).map((c) => c.looks));
export function chPic(look) {
  if (!pics.has(look)) {
    const img = new Image();
    pics.set(look, img);
    img.onerror = () => pics.delete(look); // next time it is tried again
    img.src = srcOf[look];
  }
  return pics.get(look);
}
// One picture as a piece of page, no higher and no wider than this.
export function chCrewStill(who, move, wide, high, at = 0) {
  const C = CH_CREW[who], [x, y, w, h] = C.frames[C.moves[move].f[at]], k = Math.min(wide / w, high / h), look = chLooks(who)[0];
  return `<span class="ar-still is-crew" style="width:${w * k}px;height:${h * k}px" aria-hidden="true"><img src="${srcOf[look]}" alt="" style="transform:scale(${k}) translate(${-x}px, ${-y}px)"></span>`;
}

// One of them who goes on moving, as a piece of page: these moves, and the last one for good. size: how many units a pixel is
export function chCrewLive(who, moves, size) {
  const e = document.createElement('div'), canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), a = new Actor(who, 60), list = [...moves];
  e.className = 'ar-crew';
  canvas.width = 120;
  canvas.height = 140;
  canvas.style.cssText = `width:${120 * size}px;height:${140 * size}px`;
  e.append(canvas);
  a.set(list.shift());
  let last = performance.now();
  const step = (now) => {
    if (!e.isConnected && a.t) return;
    a.t += now - last;
    last = now;
    if (list.length && a.t >= a.length() * 1000) a.set(list.shift());
    pen.clearRect(0, 0, 120, 140);
    pen.save();
    pen.translate(0, 130 - GROUND);
    a.draw(pen, 0);
    pen.restore();
    requestAnimationFrame(step);
  };
  if (chReduced()) a.set(moves[moves.length - 1]);
  requestAnimationFrame(step);
  return e;
}

class Figure {
  constructor(who, look, x, y, move, more) {
    Object.assign(this, { who, look, x, y, move, back: false, size: 1, layer: 1, hidden: false, rate: 1, t: 0, ...more });
    this.crew = CH_CREW[who];
  }
  get m() { return this.crew.moves[this.move]; }
  // the move whose picture is seen, and which picture: a hero who stands there does something else now and then, as in the first world
  get seen() {
    const { ms, loop } = this.m, all = sum(ms);
    let t = loop ? ((this.t % all) + all) % all : this.t, i = 0, move = this.move, times = ms;
    if (move === 'idle' && this.crew.moves[CH_RESTS[0]] && !chReduced()) {
      if (!this.rests) this.rests = chShuffle(CH_RESTS);
      const wait = Math.ceil(CH_REST_AFTER / all) * all;
      let u = this.t % (CH_RESTS.length * wait + sum(CH_RESTS.flatMap((r) => this.crew.moves[r].ms)));
      for (const r of this.rests) {
        const lasts = sum(this.crew.moves[r].ms);
        if (u >= wait && u < wait + lasts) {
          [move, times, t] = [r, this.crew.moves[r].ms, u - wait];
          break;
        }
        if (u < wait) {
          t = u % all;
          break;
        }
        u -= wait + lasts;
      }
    }
    if (this.lead) {
      const lead = this.crew.moves[this.lead], lasts = sum(lead.ms);
      if (this.t < lasts) [move, times, t] = [this.lead, lead.ms, this.t];
      else t = (this.t - lasts + sum(ms.slice(0, lead.into))) % all;
    }
    while (i < times.length - 1 && t >= times[i]) t -= times[i++];
    return [move, i];
  }
  length(move = this.move) { return sum(this.crew.moves[move].ms) / 1000; }
  until(i, move = this.move) { return sum(this.crew.moves[move].ms.slice(0, i)) / 1000; }
  get frame() { const [move, i] = this.seen; return this.crew.frames[this.crew.moves[move].f[i]]; }
  draw(c, cam) {
    const img = chPic(this.look), f = this.frame;
    if (!img.complete || !img.naturalWidth || !f) return;
    c.save();
    c.translate(this.x - cam, GROUND + this.y);
    c.scale(this.back ? -this.size : this.size, this.size); // size: the further away, the smaller
    if (this.crumbs !== undefined) this.crumble(c, img, f);
    else c.drawImage(img, f[0], f[1], f[2], f[3], f[4], f[5], f[2], f[3]);
    c.restore();
  }
  // felled: it falls to dust, with the very dust of the first world
  crumble(c, img, [x, y, w, h, ox, oy]) {
    if (!this.dust) {
      const still = document.createElement('canvas');
      still.width = w;
      still.height = h;
      still.getContext('2d', { willReadFrequently: true }).drawImage(img, x, y, w, h, 0, 0, w, h);
      still.style.left = '0px';
      this.dust = chDust(still, 1, Math.max(4, ROAD - oy));
    }
    this.dust.step(this.crumbs);
    c.drawImage(this.dust.e, ox - (this.dust.e.width - w) / 2, oy);
  }
}
export class Actor extends Figure {
  constructor(who, x, { look = who, y = 0, move = 'idle', ...more } = {}) { super(who, look, x, y, move, more); }
  // heard: what one hears of it, set by the world
  set(move, rate = 1) {
    const was = this.move;
    const lead = STANDS.includes(was) && this.crew.moves[STARTS[move]] ? STARTS[move] : '';
    Object.assign(this, { move, t: 0, rate, lead });
    if (this.heard) this.heard(this, move, was);
    return this;
  }
  // where a hand is: 0 the near one, 1 the far one
  hand(n) {
    const [move, i] = this.seen, h = this.crew.hands[move][i];
    return [this.x + h[n * 2] * (this.back ? -1 : 1), this.y + h[n * 2 + 1]];
  }
  // so many pixels in a second, that the feet do not slide
  speed(move = this.move) { const m = this.crew.moves[move]; return ((m.step * m.f.length) / sum(m.ms)) * 1000; }
}
export class Prop extends Figure {
  constructor(name, x, y, { loop, ...more } = {}) {
    super('props', 'props', x, y, name, more);
    this.loop = loop ?? this.m.loop;
  }
  get name() { return this.move; }
  get over() { return !this.loop && this.m.ms.length > 1 && this.t >= sum(this.m.ms); }
}
