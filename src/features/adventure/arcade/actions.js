// What the learner does after a right answer, with a finger beside the character. The question is already won: a bad moment
// costs nothing, one simply goes again, and after two of them it gets easier.
//
// Each gets the stage (c, made in scene.js) and resolves when it is done or when the stage has gone on (c.gone):
//   button(hit)            the button of this encounter, in the ground where the words were; gives the same as put
//   put(u, v, label, hit)  a button at this place of the stage; hit is called at every press. Gives { e, now(on), away() }
//   pose, it, say, spark, punch, walk, rest, at, stop, enter, and a few that only one of them needs

import { CH_SIGNS } from './challenges.js';

// Where the cuts lie, in parts of its size from its middle, and how they are turned.
export const CUTS = [
  [[-0.52, -0.5, -38], [0.62, 0.3, 34]],
  [[-0.42, -0.47, -38], [0.44, -0.12, 34], [-0.2, 0.42, -12]],
  [[-0.34, -0.42, -38], [0.32, -0.3, 34], [-0.24, 0.12, 22], [0.28, 0.36, -20]],
];
const EASIER = 2; // after so many bad moments

// Cuts around it, more for a bigger one: tap them, or pull a finger through.
async function chSlashes(c) {
  const [w, h] = c.def.size, x = c.x() + w / 2, y = c.def.top + h / 2;
  await new Promise((done) => {
    const left = CUTS[(c.def.cuts || 3) - 2].map(([a, b, turn], i) => {
      const dx = a * w, dy = b * h;
      const cut = c.put(x + dx, y + dy, c.def.action, () => {
        if (!left.includes(cut)) return;
        left.splice(left.indexOf(cut), 1);
        cut.away();
        c.pose('idle');
        c.pose('attack');
        c.it('ouch');
        c.spark(x + dx, y + dy, turn);
        c.punch(left.length ? 1 : 2);
        if (!left.length) done();
      }, { cut: true, swipe: true, late: i * 110, turn });
      cut.now(true);
      return cut;
    });
    c.enter(() => left[0].hit());
    c.gone.then(done);
  });
}
// It goes up and down: across while it is down.
async function chDash(c) {
  let down = false, missed = 0, over = false, done;
  const b = c.button(() => {
    if (down) return done();
    missed++;
    c.pose('idle');
    c.pose('stumble');
    c.say('waitForIt');
    c.punch(0.5);
  });
  const pressed = new Promise((f) => (done = () => { over = true; f(); }));
  c.enter(() => b.hit());
  c.gone.then(done);
  while (!over) {
    down = false;
    b.now(false);
    c.it('up');
    await Promise.race([c.rest(700), pressed]);
    if (over) break;
    c.it('low');
    await Promise.race([c.rest(130), pressed]); // seen to go down first
    if (over) break;
    down = true;
    b.now(true);
    await Promise.race([c.rest(missed < EASIER ? 850 : 1900), pressed]);
  }
  b.away();
}
// A run-up: off at the edge.
async function chLeap(c) {
  const RUN = 46, ZONE = 19, OVER = 7, MS = 1250;
  let missed = 0, over = false, near = false, running = false, done;
  const b = c.button(() => {
    if (near) return done();
    if (!running) return;
    missed++;
    c.say('tooEarly');
    c.punch(0.5);
  });
  const pressed = new Promise((f) => (done = () => { over = true; f(); }));
  c.enter(() => b.hit());
  c.gone.then(done);
  while (!over) {
    b.now(false);
    c.pose('walk');
    await Promise.race([c.walk(c.at - RUN, 420), pressed]);
    if (over) break;
    c.pose('run');
    running = true;
    const zone = missed < EASIER ? ZONE : RUN - 6, whole = RUN + OVER, before = ((whole - zone - OVER) / whole) * MS;
    c.zone(zone + OVER);
    const there = c.walk(c.at + OVER, MS);
    await c.rest(before);
    if (over) break;
    near = true;
    b.now(true);
    await Promise.race([there, pressed]);
    near = running = false;
    if (over) break;
    missed++;
    b.now(false);
    c.pose('stumble');
    c.say('tooLate');
    await Promise.race([c.rest(520), pressed]);
  }
  c.zone(0);
  c.stop();
  b.away();
}
// An arrow: a swipe of the shield when it is near sends it back. One that hits only makes one stagger, and there is another.
async function chParry(c) {
  let missed = 0, over = false, near = false, hit = false, first = true;
  c.gone.then(() => (over = true));
  const b = c.button(() => {
    if (near) return void (hit = true);
    c.say('tooEarly');
    c.punch(0.5);
  });
  c.enter(() => b.hit());
  while (!over) {
    // the bow is drawn for as long as one thinks: the first arrow only has to be let go
    c.pose('guard');
    if (!first) c.it('draw');
    await c.rest(first ? 350 : 520);
    first = false;
    if (over) return;
    c.it('shot');
    const from = c.x(), to = c.x() - c.def.room + 14, v = 104, easy = missed >= EASIER;
    let u = from;
    await c.arrow(from, to, v, easy ? 2000 : 1150, (q) => {
      u = from + (to - from) * q;
      if (!near && q > (easy ? 0.25 : 0.5)) b.now((near = true));
      return !hit;
    });
    if (over) return;
    b.now((near = false));
    if (hit) {
      b.away();
      c.pose('parry');
      c.punch(1);
      return c.back(u, from + 12, v);
    }
    missed++;
    c.pose('stumble');
    c.say('tooLate');
    await c.rest(520);
  }
}
// They are already after the character: every tap gives a lead, until they are out of the picture. They never bite.
async function chSprint(c) {
  c.pose('run');
  await c.nearer(); // answered before they were there: they hurry
  let lead = c.lead(), seen = lead, over = false, last = performance.now();
  const least = lead, since = last;
  c.gone.then(() => (over = true));
  const b = c.button(() => { lead += 8; c.punch(0.25); }, { fast: true });
  b.now(true);
  c.enter(() => b.hit());
  while (seen < c.far() && !over) {
    await c.frame();
    const now = performance.now(), dt = Math.min(60, now - last);
    last = now;
    if (now - since < 6000) lead = Math.max(least, lead - dt * 0.006);
    seen += (Math.min(lead, c.far() + 8) - seen) * Math.min(1, dt * 0.008);
    c.chase(dt, seen);
  }
  b.away();
}
// Fire flies at one all the way: with the shield up one walks on, and the fire bursts on it. Close enough, one blow is left.
// Two buttons, side by side: only the one that is of use can be pressed.
async function chDuel(c) {
  const WAY = c.def.ahead;
  let held = false, all = false, over = false, singed = false, way = 0, last = performance.now(), struck;
  c.gone.then(() => (over = true));
  const up = () => held || all, b = c.button(() => (all = true), { hold: (on) => (held = on), side: -1 });
  const blow = new Promise((f) => (struck = f)), cut = c.button(() => struck(), { sign: CH_SIGNS.cut, call: 'slashNow', side: 1 });
  b.now(true);
  cut.off(true);
  c.enter(() => (all = true));
  const fire = async () => {
    for (let ms = 1250; !over && way < WAY - 12; ms = 520) { // time to get the shield up for the first
      c.it('cast');
      await c.fire(WAY - way, ms);
      if (over) return;
      if (up()) {
        c.burst();
        c.punch(0.5);
      } else {
        singed = true;
        c.pose('stumble');
        c.say('coverHint');
        await c.rest(480);
        singed = false;
        while (!up() && !over) await c.frame();
      }
      c.it('');
      await c.rest(420);
    }
  };
  const burning = fire();
  while (way < WAY && !over) {
    await c.frame();
    const now = performance.now(), dt = Math.min(60, now - last);
    last = now;
    if (!singed) c.pose(up() ? 'march' : 'idle', true);
    if (singed || !up()) continue;
    way = Math.min(WAY, way + dt * 0.03);
    c.go(c.at - WAY + way);
  }
  b.now(false);
  b.off(true);
  c.pose('guard');
  await burning;
  if (over) return;
  c.it('');
  cut.off(false);
  cut.now(true);
  c.buzz('select'); // now it can be pressed
  c.enter(() => cut.hit());
  await Promise.race([blow, c.gone]);
  b.away();
  cut.away();
}
// The slings were drawn all the time, and now they let go: three stones have to land on the shield, which stays up for as long
// as the finger is down. One that gets past only makes one stagger, and then they wait with the next until the shield is up.
async function chCover(c) {
  let left = 3, held = false, all = false, over = false, ms = 1250; // time to get the shield up for the first
  c.gone.then(() => (over = true));
  const b = c.button(() => (all = true), { hold: (on) => (held = on) });
  const up = () => held || all;
  b.now(true);
  c.enter(() => (all = true));
  while (left && !over) {
    let raised = up();
    c.pose(raised ? 'cover' : 'idle');
    c.it(`fire${3 - left}`);
    await c.shoot(c.x() + 4 + (3 - left) * 21, c.x() - c.def.room + 17, 104, ms, () => {
      if (raised === up()) return;
      raised = up();
      c.pose(raised ? 'cover' : 'idle');
    });
    ms = 480;
    if (over) return;
    if (up()) {
      left--;
      c.clink(c.x() - c.def.room + 17, 104);
      c.punch(0.5);
      await c.rest(110);
    } else {
      c.pose('stumble');
      c.say('coverHint');
      c.it('');
      await c.rest(480);
      while (!up() && !over) await c.frame();
    }
  }
  b.away();
}
// Without motion there is nothing to time: one press.
async function chOnePress(c) {
  await new Promise((done) => {
    const b = c.button(done);
    b.now(true);
    c.enter(done);
    c.gone.then(done);
  });
}
const CH_ACTIONS = { slashes: chSlashes, dash: chDash, leap: chLeap, parry: chParry, sprint: chSprint, cover: chCover, duel: chDuel };
export const chAction = (c, still) => (still ? chOnePress : CH_ACTIONS[c.def.play] || chOnePress)(c);
