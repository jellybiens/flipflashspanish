// The learner's move in a pirate scene. A scene asks for it on its way (scenes.js) and goes on when it is made. While a button is green the clock of
// the stage almost stands still, so there is time; pressed too early it only says so.
//   auto     nothing is asked: the words have done it already, or it has to be over quickly
//   strict   in an endless battle a bad moment, or none in time, is the end of the scene: it breaks off with CH_MISSED

import { CH_SIGNS } from '../challenges.js';
import { chMarksOn } from '../slashes.js';
import { CH_PIXEL } from '../sprites.js';

export const CH_MISSED = new Error('missed');
const SLOW = 0.05; // the clock, while one may press
const SWEEP = 0.45, EASIER = 2; // so long the sight needs to get to the mark; after so many bad moments it is easier
const BODY = { small: [50, 62], big: [80, 96] }; // width and height of what is cut

export class Cues {
  // lend(): what is on the page (put, button, fuse, say … of scene.js), for this meeting; at(x, y): a place of the stage on the page
  constructor(world, { lend, at, hint, won }) {
    Object.assign(this, { w: world, lend, at, hint, won, auto: false, strict: 0, hung: new Set() });
  }
  // Every picture: what hangs over the scene goes with it.
  step() { this.hung.forEach(({ b, where }) => b.to(...this.at(...where()))); }
  clear() {
    this.hung.clear();
    this.w.slow = 1;
    this.w.sight = this.w.zone = null;
  }
  // Resolves when it is pressed; where it counts, only for so long.
  inTime(pressed, secs) {
    if (!this.strict) return pressed;
    const c = this.lend(), ms = (secs * 1000) / this.strict, cord = c.fuse(ms);
    return Promise.race([pressed.then(() => true), c.rest(ms).then(() => false)]).then((good) => {
      if (cord) cord.away();
      if (!good) this.miss();
    });
  }
  miss() {
    this.clear();
    throw CH_MISSED;
  }
  // A button that is there already, but only counts from now() on. side: one of two, -1 is the left one; off: it cannot be pressed until then
  button(call, sign, hint, { side = 0, off = false } = {}) {
    if (this.auto) return { now: async ({ last } = {}) => { if (last) this.won(); }, away() {} };
    const c = this.lend();
    let open = false, early = false, press;
    const pressed = new Promise((f) => (press = f));
    const b = c.button(() => {
      if (open) return press();
      if (this.strict) return void (early = true);
      c.say('tooEarly');
    }, { call, sign: CH_SIGNS[sign], side });
    b.off(off);
    this.hint(hint);
    if (!off) c.enter(() => b.hit());
    return {
      now: async ({ last } = {}) => {
        if (early) { b.away(); this.miss(); }
        open = true;
        b.off(false);
        b.now(true);
        c.enter(() => b.hit());
        this.w.slow = SLOW;
        c.buzz('select');
        try {
          await this.inTime(pressed, 0.95);
        } finally {
          this.w.slow = 1;
          if (side) { b.now(false); b.off(true); } else b.away(); // of two, the other one stays where it is
        }
        if (last) this.won();
      },
      away: b.away,
    };
  }
  // So many cuts on an enemy, all there at once: tap them, or pull a finger through. hit(where): each of them lands at once
  marks(e, n, last, hit) {
    const [wide, high] = BODY[e.crew.big ? 'big' : 'small'], c = this.auto ? null : this.lend();
    const at = chMarksOn(n, [wide, high], c ? c.unit() * CH_PIXEL : 9), up = Math.max(high / 2, 18 + Math.max(...at.map(([, dy]) => dy))); // all of them above the road
    const list = at.map(([dx, dy, turn]) => {
      const where = () => [e.x + dx, e.y - up + dy];
      return { where, turn, hit: () => hit(where()) };
    });
    return this.each(list, last);
  }
  // list: { where(), turn, hit() }, each a mark that goes where it belongs; they can be tapped in any order
  async each(list, last) {
    if (this.auto) {
      for (const m of list) {
        m.hit();
        await this.w.wait(0.2);
      }
    } else {
      const c = this.lend(), left = new Set();
      let done;
      const all = new Promise((f) => (done = f));
      list.forEach((m, i) => {
        const cut = { where: m.where };
        cut.b = c.put(...this.at(...m.where()), c.def.action, () => {
          if (!left.delete(cut)) return;
          this.hung.delete(cut);
          cut.b.away();
          m.hit();
          if (!left.size) done();
        }, { cut: true, swipe: true, late: i * 70, turn: m.turn });
        cut.b.now(true);
        left.add(cut);
        this.hung.add(cut);
      });
      this.hint('slashHint');
      c.enter(() => left.size && [...left][0].b.hit());
      try {
        await this.inTime(all, 0.9 + 0.42 * list.length);
      } finally {
        left.forEach((cut) => { this.hung.delete(cut); cut.b.away(); });
      }
    }
    if (last) this.won();
  }
  // A button that is right again and again, for a moment each time: lit(on) says when, taken() whether it has been pressed then.
  beat(call, sign, hint) {
    if (this.auto) {
      let on = false;
      return { lit: (v) => (on = v), taken: () => on, missed() {}, away() {} };
    }
    const c = this.lend();
    let on = false, hit = false, early = false;
    const b = c.button(() => {
      if (on) return void (hit = true);
      if (this.strict) return void (early = true);
      c.say('tooEarly');
    }, { call, sign: CH_SIGNS[sign] });
    this.hint(hint);
    c.enter(() => b.hit());
    return {
      lit: (v) => { if (v !== on) b.now((on = v)); },
      taken: () => {
        if (early) { b.away(); this.miss(); }
        const was = hit;
        hit = false;
        return was;
      },
      // it went by: that costs nothing, but where it counts it is the end
      missed: (say) => { if (this.strict) { b.away(); this.miss(); } if (say) c.well(say); },
      away: b.away,
    };
  }
  // The sight comes over from the left, quickly, to the grey one on the target, and stays on it until one presses. Pressed on the way, it goes off as it gets there.
  async aim(call, hint, target, { last } = {}) {
    if (!this.auto) {
      const { w } = this, c = this.lend(), t0 = w.now;
      let on = false, over = false, early = false, press;
      const pressed = new Promise((f) => (press = f));
      const b = c.button(() => { if (on) press(); else early = true; }, { call, sign: CH_SIGNS.sight });
      this.hint(hint);
      c.enter(() => b.hit());
      const there = w.until(() => {
        if (over) return true;
        const u = Math.min(1, (w.now - t0) / SWEEP), at = target(), was = on;
        on = u >= 1;
        if (on !== was) { b.now(on); c.buzz('select'); if (early) press(); }
        w.sight = { at, x: at[0] - 96 * (1 - u), on };
        return false;
      });
      try {
        await this.inTime(pressed, SWEEP + 1.3);
      } finally {
        over = true;
        w.sight = null;
        b.away();
      }
      await there;
    }
    if (last) this.won();
  }
  // Held down for so long altogether. on, off: what is seen while it is, and while it is not
  async hold(call, hint, secs, on, off) {
    const { w } = this;
    if (this.auto) {
      on();
      return w.wait(secs * 0.7);
    }
    const c = this.lend();
    let held = false, all = false, left = secs, over = false;
    const b = c.button(() => (all = true), { call, sign: CH_SIGNS.ears, hold: (down) => (held = down) });
    this.hint(hint);
    b.now(true);
    c.enter(() => (all = true));
    const done = w.until((dt) => {
      if (over) return true;
      const down = held || all;
      if (down) left -= dt;
      (down ? on : off)();
      return left <= 0;
    });
    try {
      await this.inTime(done, secs + 1.6);
    } finally {
      over = true;
      b.away();
    }
  }
  // Tapped so many times, as fast as one can; the last one wins.
  async taps(call, hint, n, each) {
    if (this.auto) {
      for (let i = 0; i < 3; i++) await each(i);
      return this.won();
    }
    const c = this.lend();
    let left = n, done;
    const all = new Promise((f) => (done = f)), b = c.button(() => {
      if (left <= 0) return;
      each(n - left);
      c.punch(0.25);
      if (!--left) done();
    }, { call, sign: CH_SIGNS.stamp, fast: true });
    this.hint(hint);
    b.now(true);
    c.enter(() => b.hit());
    try {
      await this.inTime(all, 3.4);
    } finally {
      b.away();
    }
    this.won();
    await this.w.wait(0.12);
  }
  // Runs up to the edge: off while the road is lit. After a miss it is back to where one stood, and again.
  async leap(h, from, to) {
    const { w } = this;
    if (this.auto) {
      this.won();
      return w.go(h, (from + to) / 2);
    }
    const c = this.lend(), start = h.x;
    let missed = 0, near = false, running = false, off = false, early = false;
    const b = c.button(() => {
      if (near) off = true;
      else if (this.strict) early = true;
      else if (running) { missed++; c.say('tooEarly'); }
    }, { call: 'jumpNow', sign: CH_SIGNS.up });
    this.hint('jumpHint');
    c.enter(() => b.hit());
    try {
      while (!off) {
        const first = from - (missed >= EASIER ? 26 : 0);
        w.zone = [first, to + 4];
        h.back = false;
        h.set('run', 0.85);
        running = true;
        let step = 0;
        await w.until((dt) => {
          h.x += dt * h.speed() * 0.85;
          if (Math.floor(h.x / 34) > step) { step = Math.floor(h.x / 34); w.hear('run'); }
          near = h.x >= first && h.x < to;
          b.now(near);
          w.slow = near ? 0.34 * (this.strict || 1) : 1;
          return off || h.x >= to;
        });
        w.slow = 1;
        near = running = false;
        b.now(false);
        if (off) break;
        if (this.strict) this.miss();
        missed++;
        c.say('tooLate');
        await w.go(h, start, 'walk', 3);
      }
      if (early) this.miss();
    } finally {
      this.clear();
      b.away();
    }
    this.won();
  }
}
