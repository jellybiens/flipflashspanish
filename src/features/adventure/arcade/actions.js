// What the learner does after a right answer, with a finger beside the character. The question is already won: a bad moment
// costs nothing, one simply goes again, and after two of them it gets easier.
//
// Each gets the stage (c, made in scene.js) and resolves when it is done or when the stage has gone on (c.gone):
//   button(hit)            the button of this encounter, in the ground where the words were; gives the same as put
//   put(u, v, label, hit)  a button at this place of the stage; hit is called at every press. Gives { e, now(on), away() }
//   strict, pace           in an endless run (lessons/endless.js) it counts: a bad moment is false, and one gets hurt; and all
//                          of it is so much faster
//   pose, it, say, spark, punch, walk, rest, at, stop, enter, and a few that only one of them needs

import { CH_SIGNS } from './challenges.js';

// Where the cuts lie, in parts of its size from its middle, and how they are turned.
export const CUTS = [
  [[-0.52, -0.5, -38], [0.62, 0.3, 34]],
  [[-0.42, -0.47, -38], [0.44, -0.12, 34], [-0.2, 0.42, -12]],
  [[-0.34, -0.42, -38], [0.32, -0.3, 34], [-0.24, 0.12, 22], [0.28, 0.36, -20]],
];
const EASIER = 2; // after so many bad moments
// How long there is to be done with it where it counts. Resolves to false when that is over, or the stage has gone on.
function chInTime(c, ms) {
  if (!c.strict) return new Promise(() => {});
  const cord = c.fuse(ms);
  return Promise.race([c.rest(ms), c.gone]).then(() => { if (cord) cord.away(); return false; });
}

// Cuts around it, more for a bigger one: tap them, or pull a finger through.
async function chSlashes(c) {
  const [w, h] = c.def.size, x = c.x() + w / 2, y = c.top + h / 2;
  const cut = new Promise((done) => {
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
    c.enter(() => left[0] && left[0].hit());
    c.gone.then(done);
  });
  return Promise.race([cut, chInTime(c, (900 + 420 * (c.def.cuts || 3)) / c.pace)]);
}
// It goes up and down: across while it is down.
async function chDash(c) {
  let down = false, missed = 0, over = false, hurt = false, done;
  const b = c.button(() => {
    if (down) return done();
    if (c.strict) return done((hurt = true));
    missed++;
    c.pose('idle');
    c.pose('stumble');
    c.say('waitForIt');
    c.punch(0.5);
  });
  const pressed = new Promise((f) => (done = () => { over = true; f(); }));
  c.enter(() => b.hit());
  c.gone.then(done);
  for (let round = 0; !over; round++) {
    if (c.strict && round === 3) hurt = over = true; // it was open three times
    if (over) break;
    down = false;
    b.now(false);
    c.it('up');
    await Promise.race([c.rest(c.strict ? (450 + Math.random() * 700) / c.pace : 700), pressed]);
    if (over) break;
    c.it('low');
    await Promise.race([c.rest(130), pressed]); // seen to go down first
    if (over) break;
    down = true;
    b.now(true);
    await Promise.race([c.rest(c.strict ? 750 / c.pace : missed < EASIER ? 850 : 1900), pressed]);
  }
  b.away();
  return !hurt;
}
// A run-up from where one stands: off at the edge. After one that failed it is back to there, step by step.
async function chLeap(c) {
  const RUN = c.def.takeoff, BACK_MS = 1500, ZONE = 19, OVER = 7, MS = 1250 / c.pace;
  let missed = 0, over = false, hurt = false, near = false, running = false, edge = false, done;
  const b = c.button(() => {
    if (near) return done();
    if (!running) return;
    if (c.strict) return done((hurt = true));
    missed++;
    c.say('tooEarly');
    c.punch(0.5);
  });
  const pressed = new Promise((f) => (done = () => { over = true; f(); }));
  c.enter(() => b.hit());
  c.gone.then(done);
  while (!over) {
    b.now(false);
    if (edge) {
      c.pose('walk');
      await Promise.race([c.walk(c.at - RUN, BACK_MS), pressed]);
      if (over) break;
    }
    edge = true;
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
    if (c.strict) {
      hurt = true;
      break;
    }
    missed++;
    b.now(false);
    c.pose('stumble');
    c.say('tooLate');
    await Promise.race([c.rest(520), pressed]);
  }
  c.zone(0);
  c.stop();
  b.away();
  return !hurt;
}
// An arrow: a swipe of the shield when it is near sends it back. One that hits only makes one stagger, and there is another.
async function chParry(c) {
  let missed = 0, over = false, near = false, hit = false, first = true, early = false;
  c.gone.then(() => (over = true));
  const b = c.button(() => {
    if (near) return void (hit = true);
    if (c.strict) return void (early = true); // the shield is down again when it comes
    c.say('tooEarly');
    c.punch(0.5);
  });
  c.enter(() => b.hit());
  while (!over) {
    // the bow is drawn for as long as one thinks: the first arrow only has to be let go
    c.pose('guard');
    if (!first) c.it('draw');
    await c.rest(c.strict ? (200 + Math.random() * 700) / c.pace : first ? 350 : 520);
    first = false;
    if (over) return;
    c.it('shot');
    const from = c.from(), to = c.shield(), easy = missed >= EASIER;
    let u = from;
    await c.shoot(0, to, (easy ? 1500 : c.strict ? 1000 : 780) / c.pace, (q) => {
      u = from + (to - from) * q;
      if (!near && !early && q > (easy ? 0.25 : c.strict ? 0.6 : 0.4)) b.now((near = true));
      return !hit;
    });
    if (over) return;
    b.now((near = false));
    if (hit) {
      b.away();
      c.pose('parry');
      c.punch(1);
      return c.back(u);
    }
    if (c.strict) {
      b.away();
      c.struck();
      return false;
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
  chInTime(c, Math.max(1900, 4200 / c.pace)).then(() => (over = true));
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
  return seen >= c.far();
}
// Fire flies at one all the way: with the shield up one walks on, and the fire bursts on it. Close enough, one blow is left.
// Two buttons, side by side: only the one that is of use can be pressed.
async function chDuel(c) {
  const WAY = c.def.ahead;
  let held = false, all = false, over = false, singed = false, hurt = false, way = 0, last = performance.now(), struck;
  c.gone.then(() => (over = true));
  const up = () => held || all, b = c.button(() => (all = true), { hold: (on) => (held = on), side: -1 });
  const blow = new Promise((f) => (struck = f)), cut = c.button(() => struck(), { sign: CH_SIGNS.cut, call: 'slashNow', side: 1 });
  b.now(true);
  cut.off(true);
  c.enter(() => (all = true));
  const fire = async () => {
    for (let ms = 900 / c.pace; !over && way < WAY - 12; ms = 520 / c.pace) { // time to get the shield up for the first
      c.it('cast');
      await c.shoot(0, c.shield(), ms);
      if (over) return;
      if (up()) {
        c.burst();
        c.punch(0.5);
      } else if (c.strict) {
        c.struck();
        hurt = over = true;
        return;
      } else {
        singed = true;
        c.pose('stumble');
        c.say('coverHint');
        await c.rest(480);
        singed = false;
        while (!up() && !over) await c.frame();
      }
      await c.rest(300 / c.pace);
    }
  };
  const burning = fire();
  while (way < WAY && !over) {
    await c.frame();
    const now = performance.now(), dt = Math.min(60, now - last);
    last = now;
    if (!singed) c.pose(up() ? 'march' : 'idle', true);
    if (singed || !up()) continue;
    way = Math.min(WAY, way + dt * 0.026 * c.pace);
    c.go(c.at - WAY + way);
  }
  b.now(false);
  b.off(true);
  c.pose('cover');
  await burning;
  if (over) return !hurt;
  cut.off(false);
  cut.now(true);
  c.buzz('select'); // now it can be pressed
  c.hear('now');
  c.enter(() => cut.hit());
  const struckIt = await Promise.race([blow.then(() => true), c.gone, chInTime(c, 1100 / c.pace)]);
  b.away();
  cut.away();
  return struckIt;
}
// The slings were drawn all the time, and now they let go: three stones have to land on the shield, which stays up for as long
// as the finger is down. One that gets past only makes one stagger, and then they wait with the next until the shield is up.
async function chCover(c) {
  let left = 3, held = false, all = false, over = false, ms = 1250 / c.pace; // time to get the shield up for the first
  c.gone.then(() => (over = true));
  const b = c.button(() => (all = true), { hold: (on) => (held = on) });
  const up = () => held || all;
  b.now(true);
  c.enter(() => (all = true));
  while (left && !over) {
    let raised = up();
    c.pose(raised ? 'cover' : 'idle');
    c.it(`fire${3 - left}`);
    await c.shoot(3 - left, c.shield(), ms, () => {
      if (raised === up()) return;
      raised = up();
      c.pose(raised ? 'cover' : 'idle');
    }, 12 + ms / 80);
    ms = 480 / c.pace;
    if (over) return;
    if (up()) {
      left--;
      c.clink();
      c.pose('shielded');
      c.punch(0.5);
      await c.rest(c.strict ? (110 + Math.random() * 500) / c.pace : 110);
    } else if (c.strict) {
      b.away();
      c.struck();
      return false;
    } else {
      c.pose('stumble');
      c.say('coverHint');
      await c.rest(480);
      while (!up() && !over) await c.frame();
    }
  }
  b.away();
}
// Without motion there is nothing to time: one press.
async function chOnePress(c) {
  const pressed = new Promise((done) => {
    const b = c.button(done);
    b.now(true);
    c.enter(done);
    c.gone.then(done);
  });
  return Promise.race([pressed, chInTime(c, 3000 / c.pace)]);
}
const CH_ACTIONS = { slashes: chSlashes, dash: chDash, leap: chLeap, parry: chParry, sprint: chSprint, cover: chCover, duel: chDuel };
export const chAction = (c, still) => (still ? chOnePress : CH_ACTIONS[c.def.play] || chOnePress)(c);
