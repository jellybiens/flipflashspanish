// The stage of the pirate world: who is there, on a clock of its own, on one canvas that lies over the scenery. What happens is written
// in scenes.js as one step after the other; play.js says when. x 0 is where the character stands before what is in the way.

import { CH_DUST_MS } from '../dust.js';
import { Actor, GROUND, Prop, any, ease, lerp } from './crew.js';
import { chHeardOf } from './heard.js';
import { IN_HOLE, chFoam, chHole, chInto, chRim, chRope, chSight, chZone } from './road.js';

const SEA = 23; // so high above the feet the sea begins, unless the coast says something else
const WET = 5; // so many eighths of pixels wide one needs it to be
const HIGH = GROUND + 40; // how high the picture is
const DOWN = ['hurt', 'hurtsword', 'shot', 'blasted', 'lie', 'liesword'];
const HEAP_MS = 640; // so long after it began to crumble it is a heap
const CLOSE = 5; // how fast the camera comes along

const along = (list, v) => list[((Math.floor(v / 8) % list.length) + list.length) % list.length];

export class World {
  // host: what the lesson lends it (scene.js): hear, punch, buzz and the buttons
  constructor(hero, host) {
    Object.assign(this, { hero, host, now: 0, pace: 1, slow: 1, things: [], waits: [], holes: [], ropes: [], cam: 0, wide: 256, left: 60, shaking: 0, zone: null, sight: null, ways: 0, along: 0.5, coast: { at: [SEA], speed: 1, near: [0] } });
    this.h = this.add(hero, 0);
  }
  get shake() { return this.shaking; }
  set shake(v) {
    this.shaking = v;
    if (v) this.host.punch(v);
  }
  hear(name, up) { this.host.hear(name, up); }
  add(who, x, more) {
    const a = new Actor(who, x, more);
    a.heard = (q, move) => { const [name, up] = chHeardOf(who, move); if (name && !q.hidden) this.hear(name, up); };
    this.things.push(a);
    return a;
  }
  prop(name, x, y, more) {
    const p = new Prop(name, x, y, more), [noise, up] = chHeardOf('props', name);
    this.things.push(p);
    if (noise) this.hear(noise, up);
    return p;
  }
  drop(p) { this.things = this.things.filter((q) => q !== p); }
  // A new meeting begins at `by`: that is x 0 from now on. What lies about stays where it is on the road, and whoever is felled goes on falling.
  rebase(by) {
    this.waits = this.waits.filter((x) => x.alone);
    this.things = this.things.filter((a) => a === this.h || a.felled || (!a.hidden && a.layer === 1 && a.y === 0));
    this.things.forEach((a) => (a.x -= by));
    this.holes = this.holes.map((g) => ({ ...g, x0: g.x0 - by, x1: g.x1 - by }));
    this.ropes.forEach((r) => (r.from[0] -= by));
    this.cam -= by;
    this.ways += by;
    this.sway = this.song = this.carry = this.hover = false;
    this.zone = this.sight = this.within = this.foam = null;
    this.slow = 1;
    Object.assign(this.h, { y: 0, layer: 1, under: undefined, hidden: false, back: false });
  }
  tick(dt) {
    const t = dt * this.pace * this.slow;
    this.now += t;
    this.shaking = Math.max(0, this.shaking - dt * 3);
    for (const a of this.things) a.t += t * 1000 * a.rate;
    this.things = this.things.filter((a) => !(a instanceof Prop && a.over));
    for (const w of [...this.waits]) {
      let u;
      try {
        u = w.till ? Number(!!w.till(t)) : Math.min(1, (this.now - w.from) / w.secs);
      } catch (error) { // a bad moment (cues.js): that is for the scene
        this.waits = this.waits.filter((q) => q !== w);
        w.fail(error);
        continue;
      }
      if (w.fn) w.fn(u);
      if (u < 1) continue;
      this.waits = this.waits.filter((q) => q !== w);
      w.done();
    }
    this.follow(dt);
  }
  follow(dt) {
    const { h, left, wide } = this, want = h.x < -8 && !this.walking ? h.x - Math.max(left, 64) : this.walking ? h.x - left : Math.max(-left, h.x - wide * 0.46);
    const lies = !this.walking && DOWN.includes(h.move) ? Math.min(want, h.x - 92) : want; // whoever lies on his back needs room behind him
    this.cam += (lies - this.cam) * Math.min(1, dt * CLOSE);
    // what lies far behind is forgotten
    if (this.walking) {
      this.things = this.things.filter((a) => a === h || a.x > this.cam - 200);
      this.holes = this.holes.filter((g) => g.x1 > this.cam - 20);
      this.ropes = this.ropes.filter((r) => r.from[0] > this.cam - 200);
    }
  }
  // how far the country has moved by, since the lesson began
  get way() { return this.ways + this.cam; }

  // ---- what a scene is made of ----
  // alone: it goes on whatever comes next
  over(secs, fn, alone) { return new Promise((done) => this.waits.push({ from: this.now, secs: Math.max(secs, 0.001), fn, done, alone })); }
  wait(secs) { return this.over(secs); }
  // fn(seconds since the last time), until it says that it is over
  until(till) { return new Promise((done, fail) => this.waits.push({ till, done, fail })); }
  read() { return this.host.read(); }
  // plays a move to its end, or up to one of its pictures
  play(a, move, upTo, rate = 1) { a.set(move, rate); return this.wait((upTo === undefined ? a.length() : a.until(upTo)) / rate); }
  rest(a) { return this.wait(Math.max(0, a.length() - a.t / 1000) / (a.rate || 1)); }
  async go(a, x, move = 'run', rate = 1) {
    if (Math.abs(x - a.x) < 1) return;
    a.set(move, rate);
    const from = a.x, hero = a === this.h, far = Math.abs(x - from), pace = hero && a.crew.moves[move].step * a.m.f.length / 2;
    let step = 0;
    a.back = hero ? x < from : x > from;
    await this.over(far / (a.speed() * rate), (u) => {
      a.x = lerp(from, x, u);
      if (hero && Math.floor((far * u) / pace) > step) { step++; this.hear(move.includes('walk') ? 'step' : 'run'); }
    });
  }
  // off the ground from the first to the last picture in the air
  async jump(a, x, up, { move = 'jump', y = 0 } = {}) {
    a.set(move);
    const [i, j] = a.m.air, from = a.x, y0 = a.y;
    await this.wait(a.until(i));
    await this.over(a.until(j + 1) - a.until(i), (u) => { a.x = lerp(from, x, u); a.y = lerp(y0, y, u) - up * 4 * u * (1 - u); });
  }
  // Where the sea begins at x, so many pixels above the feet; 0 where a house, a rock or a palm stands before it. The shore goes slower than the road.
  sea(x) {
    const { at, speed } = this.coast;
    return along(at, this.way * speed + x - this.cam);
  }
  // The nearest open water to where somebody wants to leap, on the picture still, and not over the character
  water(e, side, far) {
    const open = (x) => this.sea(x) && !along(this.coast.near, this.way + x - this.cam);
    let best = side * far, least = Infinity;
    for (let d = -90; d <= 110; d += 4) {
      const x = e.x + d, sx = x - this.cam;
      if (Math.abs(d) < 12 || sx < 24 || x < this.h.x + 24) continue;
      let shut = 0;
      for (let i = -WET >> 1; i <= WET >> 1; i++) shut += open(x + i * 8) ? 0 : 1;
      const cost = shut * 40 + Math.abs(d - side * far) + (d * side < 0 ? 24 : 0) + Math.max(0, sx - this.wide + 24) * 2;
      if (cost < least) { least = cost; best = d; }
    }
    return best;
  }
  splash(x, big) {
    const top = 3 - (this.sea(x) || SEA), size = this.coast.far;
    this.fx('splash', x, top, { layer: 0, size });
    if (big) { this.shake = 0.6; [-34, -16, 18, 36].forEach((i) => this.fx('splash', x + i * size, top + 2, { layer: 0, size })); }
  }
  // Off the road and into the sea, smaller and smaller on the way: coast.far is how big somebody still is out there
  async overboard(e, side = 1, far = 26, move = 'jump', big = e.crew.big) {
    const by = this.water(e, side, far);
    e.back = by > 0;
    e.set(move, 1.3);
    await this.wait(e.until((e.m.air || [0])[0]) / 1.3);
    const x = e.x, high = 64, low = 130, { far: small } = this.coast;
    let wet = false;
    await this.over(0.75, (u) => {
      e.x = x + by * u;
      e.size = lerp(1, small, u);
      e.y = -high * Math.sin((Math.min(1, u * 1.7) * Math.PI) / 2) + (u > 0.55 ? (low + high) * ((u - 0.55) / 0.45) ** 2 : 0);
      if (u > 0.5) e.layer = 0;
      if (u < 0.8 || wet) return;
      wet = true;
      this.splash(e.x, big);
    });
    e.hidden = true;
  }
  fx(name, x, y, more) { return this.prop(name, x, y, { loop: false, ...more }); }
  fly(p, to, secs, up, turn = 1) {
    const { x, y } = p;
    p.rate = turn;
    return this.over(secs, (u) => { p.x = lerp(x, to[0], u); p.y = lerp(y, to[1], u) - up * 4 * u * (1 - u); });
  }
  // the sword slips out of his hand, turns over his head and sticks in the ground behind him
  async lost(f) {
    const s = this.prop('sword', f.x - 26, -84, { layer: 2 });
    await this.fly(s, [f.x + 62, -24], 0.95, 62, 1.5);
    Object.assign(s, { rate: 0, t: 130, layer: 1 });
    this.fx('puff', s.x + 6, 2, { layer: 2 });
    return s;
  }
  // the cannon breaks open at the back: one great bang and two small ones
  bang(c) {
    this.shake = 1.2;
    this.fx('bang', c.x + 34, -44, { layer: 2 });
    this.wait(0.16).then(() => this.fx('blast', c.x + 4, -78, { layer: 2 }));
    this.wait(0.3).then(() => this.fx('boom', c.x + 52, -34, { layer: 2 }));
    this.wait(c.until(8, 'burst')).then(() => { this.shake = 0.7; this.fx('puff', c.x - 62, 2, { layer: 2 }); });
  }
  // falls and crumbles; nobody has to wait for that
  async vanish(e, move = 'fall') {
    e.felled = true;
    e.set(move, 1.4);
    await this.over(e.until(e.m.f.length - 1) / 1.4, null, true);
    await this.crumble(e);
  }
  async crumble(e) {
    e.felled = true;
    await this.over(CH_DUST_MS / 1000, (u) => (e.crumbs = u * CH_DUST_MS), true);
    e.felled = false;
    e.hidden = true;
  }
  // until whoever was felled lies there as a heap of dust; whole: until that has blown away too
  gone(whole) { return this.until(() => !this.things.some((a) => a.felled && (whole || !(a.crumbs > HEAP_MS)))); }
  async knocked(h, far, move = 'shot') {
    if (h.armed) move = 'hurtsword';
    const { x } = h;
    h.set(move);
    this.host.buzz('hurt');
    this.shake = 0.7;
    await this.over(h.length(), (u) => (h.x = x - far * (1 - (1 - u) ** 2)));
    this.fx('puff', h.x - 20, 2);
    h.set(h.armed ? 'liesword' : 'lie');
  }
  // gets up again; when everything has come to rest one reads what was wrong
  async up(h) {
    await this.play(h, h.armed ? 'upsword' : 'getup', undefined, 1.3);
    h.set(h.armed ? 'ready' : 'idle');
    await this.read();
    if (h.armed) await this.sheathe(h);
  }
  // the cutlass comes out when an enemy is met who is beaten with it, and goes back when he is gone
  async unsheathe(h, rate = 1.6) { await this.play(h, 'drawsword', undefined, rate); h.armed = true; h.set('ready'); }
  async sheathe(h) { h.armed = false; await this.play(h, 'sheathe', undefined, 2.4); }

  // ---- the picture ----
  // foam: [x, y], where somebody is up to the body in the sea
  // within: the hole somebody is in; its front edge is before them
  // c: the pens of two canvases that show `wide` by `high` pixels, k times as big. The hindmost lies behind the road and what stands by it: whoever
  // falls into the sea is there (layer 0), and what they leap into needs no edge. ground: what a hole is dug in
  draw([back, c], k, ground) {
    const { wide, h } = this, cam = this.cam + (this.shaking ? Math.sin(this.now * 70) * 2 * this.shaking : 0);
    const layer = (n, pen) => this.things.filter((a) => !a.hidden && a.layer === n).sort((a, b) => (a === h) - (b === h)).forEach((a) => {
      const under = n === 0 ? -(this.sea(a.x) || SEA) : a.under;
      pen.save();
      if (under !== undefined) { pen.beginPath(); pen.rect(0, 0, wide, GROUND + under); pen.clip(); }
      if ((a === h || n === IN_HOLE) && this.within) chInto(pen, this.within, cam, wide);
      a.draw(pen, cam);
      pen.restore();
    });
    for (const pen of [back, c]) {
      pen.setTransform(k, 0, 0, k, 0, 0);
      pen.imageSmoothingEnabled = false;
      pen.clearRect(0, 0, wide, HIGH);
    }
    layer(0, back);
    this.holes.forEach((g) => chHole(c, g, cam, ground, this.now));
    if (this.zone) chZone(c, this.zone, cam, this.now);
    this.ropes.forEach((r) => chRope(c, r, cam));
    layer(1, c);
    layer(IN_HOLE, c);
    if (this.foam) {
      c.save();
      if (this.within) chInto(c, this.within, cam, wide);
      chFoam(c, this.foam[0] - cam, this.foam[1], this.now);
      c.restore();
    }
    if (this.within) chRim(c, this.within, cam, ground);
    layer(2, c);
    if (this.sight) chSight(c, this.sight, cam);
  }
}
export { GROUND, HIGH, any, ease, lerp };
