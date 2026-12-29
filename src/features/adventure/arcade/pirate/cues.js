// The learner's move in a pirate scene. A scene asks for it on its way (scenes.js) and goes on when it is made. While a button is green the clock of
// the stage almost stands still, so there is time; pressed too early it only says so.
//   auto     nothing is asked: the words have done it already, or it has to be over quickly
//   strict   in an endless battle a bad moment, or none in time, is the end of the scene: it breaks off with CH_MISSED

import { CH_SIGNS } from '../challenges.js';

export const CH_MISSED = new Error('missed');
const SLOW = 0.05; // the clock, while one may press
const SURE = 16, EASIER = 2; // so near to the mark counts, in pixels; and after so many bad moments nearly twice as much
const MARKS = { slash1: [-4, 0.62, -38], slash2: [2, 0.36, 30], slash3: [-6, 0.5, -12] }; // where a cut lies: x, how far up, how it is turned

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
  // A button that is there already, but only counts from now() on.
  button(call, sign, hint) {
    if (this.auto) return { now: async ({ last } = {}) => { if (last) this.won(); }, away() {} };
    const c = this.lend();
    let open = false, early = false, press;
    const pressed = new Promise((f) => (press = f));
    const b = c.button(() => {
      if (open) return press();
      if (this.strict) return void (early = true);
      c.say('tooEarly');
    }, { call, sign: CH_SIGNS[sign] });
    this.hint(hint);
    c.enter(() => b.hit());
    return {
      now: async ({ last } = {}) => {
        if (early) { b.away(); this.miss(); }
        open = true;
        b.now(true);
        this.w.slow = SLOW;
        c.buzz('select');
        try {
          await this.inTime(pressed, 0.95);
        } finally {
          this.w.slow = 1;
          b.away();
        }
        if (last) this.won();
      },
      away: b.away,
    };
  }
  // A cut on an enemy: tap it, or pull a finger through.
  async mark(e, slash, last) {
    if (!this.auto) {
      const c = this.lend(), [dx, up, turn] = MARKS[slash], where = () => [e.x + dx, -up * (e.crew.big ? 100 : 74)];
      let press;
      const pressed = new Promise((f) => (press = f)), b = c.put(...this.at(...where()), c.def.action, () => press(), { cut: true, swipe: true, turn });
      const hung = { b, where };
      this.hung.add(hung);
      b.now(true);
      this.hint('slashHint');
      c.enter(() => b.hit());
      try {
        await this.inTime(pressed, 1.1);
      } finally {
        this.hung.delete(hung);
        b.away();
      }
    }
    if (last === true) this.won();
  }
  // The sight sways over the target: press while it is on it.
  async aim(call, hint, target, { last } = {}) {
    if (!this.auto) {
      const { w } = this, c = this.lend(), t0 = w.now;
      let on = false, missed = 0, press, wrong = false;
      const pressed = new Promise((f) => (press = f));
      const b = c.button(() => {
        if (on) return press();
        missed++;
        if (this.strict) { wrong = true; return press(); }
        c.say('notOnIt');
      }, { call, sign: CH_SIGNS.sight });
      this.hint(hint);
      c.enter(() => b.hit());
      let over = false;
      w.until(() => {
        if (over) return true;
        const t = w.now - t0, [x, y] = target(), dx = 54 * Math.cos(t * 1.15), dy = 20 * Math.sin(t * 2.3);
        on = Math.hypot(dx, dy) < SURE * (missed >= EASIER ? 1.8 : 1);
        b.now(on);
        w.sight = [x + dx, y + dy, on];
        return false;
      });
      try {
        await this.inTime(pressed, 7);
      } finally {
        over = true;
        w.sight = null;
        b.away();
      }
      if (wrong) this.miss();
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
    }, { call, sign: CH_SIGNS.hand, fast: true });
    this.hint(hint);
    b.now(true);
    c.enter(() => b.hit());
    try {
      await this.inTime(all, 3.4);
    } finally {
      b.away();
    }
    this.won();
    await this.w.wait(0.3);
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
    }, { call: 'jumpNow' });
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
