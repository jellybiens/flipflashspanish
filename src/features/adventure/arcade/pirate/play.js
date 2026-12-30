// The pirate world plays its lessons on a stage of its own (world.js). This is the part that knows how a lesson goes: the next one comes nearer, the answer
// decides which scene is played, the learner's move is asked for on the way, and one gets up again when what was wrong has been read.
// scene.js hands over to it, and keeps the scenery, the buttons and the noises.

import { chReduced } from '../../../../shared/dom.js';
import { settings } from '../../../../services/settings.js';
import { CH_PIXEL } from '../sprites.js';
import { chPic } from './crew.js';
import { CH_MISSED, Cues } from './cues.js';
import { CH_MEETINGS } from './meetings.js';
import { CH_SCENES } from './scenes.js';
import { GROUND, World } from './world.js';

const FEET = 127, AHEAD = 110; // units: where the road is walked on; pixels: how far out of sight things start, so that one is over long before the next one is seen
const RUNUP = 44; // where every word is judged one stands so far away at first, and each right one brings one nearer
const TEMPO = 1.2; // the scenes are a little faster than on the page where they were judged
const HURRY = 2.6; // and so fast where the next answer has been given already
const CHEER_MS = 1500, LAND_MS = 200, READ_MS = 350;
const NEAR = 1.24, HURT = 1.12, BESIDE = 36; // how near the camera comes for the learner's move, and for a wrong answer, if all of it can still be seen; pixels: so much room there is behind the character
export const chPirateHero = () => (settings.knight === 'woman' ? 'woman' : 'man');

// lent by scene.js: stage (chStage), draw(), tool() for the buttons, hear, punch, buzz, state(name), act, shout, wait(ms), look(zoom, ms, at), breathe()
export function chPirates(lent) {
  const { stage, ground } = lent, hero = chPirateHero(), quiet = chReduced();
  // two canvases: the hindmost lies behind the shore or the rail (scene.js), for what falls into the sea
  const e = document.createElement('div'), back = document.createElement('div'), sheets = [back, e].map((q) => q.appendChild(document.createElement('canvas'))), pens = sheets.map((q) => q.getContext('2d'));
  let meeting = null, scene = null, tail = null, coming = null, aim = 0, rush = false, skipping = false, dead = false, words = false, broken = false;
  let begun = Promise.resolve(), begin = null, gate = null, victory = null, k = 1, high = 0; // gate: { reached, open } while one reads; victory: called when nothing can go wrong any more; begun: the next one is on the stage
  e.className = 'ar-crew';
  back.className = 'ar-behind';

  const w = new World(hero, {
    hear: (name, up) => !skipping && lent.hear(name, up),
    punch: (hard) => !skipping && lent.punch(hard),
    buzz: (kind) => !skipping && lent.buzz(kind),
    read: () => new Promise((open) => { if (gate) { gate.open = open; gate.reach(); } else open(); }),
  });
  w.cue = new Cues(w, {
    lend: lent.tool,
    at: (x, y) => [(x - w.cam) * CH_PIXEL, FEET + y * CH_PIXEL],
    hint: (key) => lent.act(key),
    won: () => victory && victory(),
  });
  w.coast = lent.coast;
  const { h, cue } = w;

  // ---- the picture ----
  function fit() {
    const wide = stage.width / CH_PIXEL, size = Math.max(1, Math.min(4, Math.round(stage.k * CH_PIXEL * Math.min(devicePixelRatio || 1, 3))));
    if (Math.abs(wide - w.wide) > 0.5 || size !== k || high !== w.high) {
      w.wide = wide;
      high = w.high;
      k = size;
      sheets.forEach((canvas) => {
        canvas.width = Math.ceil(wide * k);
        canvas.height = high * k;
        canvas.style.cssText = `width:${wide * CH_PIXEL}px;height:${high * CH_PIXEL}px`;
        canvas.parentElement.style.top = `${FEET - GROUND * CH_PIXEL}px`;
      });
    }
    // All of a meeting has to be seen: the camera goes on so far that the character is on the left of the picture. A fight at close quarters is in the middle of it.
    const usual = Math.max(wide * 0.25, wide / 2 - 97), { reach = 0, middle, behind = BESIDE } = meeting || {};
    w.left = Math.max(behind, Math.min(middle === undefined ? usual : wide / 2 - middle, wide - reach - 8));
  }
  // The camera comes nearer, as in the first world, but only so far that nobody is cut off. most: 1 is the whole picture again
  function near(most, ms) {
    const { reach, zoom = 1, behind = BESIDE } = meeting, from = Math.max(0, w.left - behind), to = w.left + reach, z = Math.min(zoom ? most : 1, w.wide / (to - from));
    if (z < 1.03) return lent.look(1, 900);
    const half = ((to - from) / 2) * z, mid = (from + to) / 2, goal = Math.max(half, Math.min(w.wide - half, mid)); // what is in the middle of it, and where that comes to be
    lent.look(z, ms, Math.max(0, Math.min(w.wide, (goal - mid * z) / (1 - z))) * CH_PIXEL * stage.k);
  }
  // Between two ships there is no rail either, and nothing that stands on it
  function part() {
    const g = (ground === 'deck' || ground === 'night') && w.holes.find((x) => x.sea);
    stage.layers.forEach(({ e: layer, l }) => {
      if (l.speed !== 1 || !['forest', 'roadside'].includes(l.id)) return;
      const off = ((stage.dist % l.w) + l.w) % l.w, [a, b] = g ? [g.x0, g.x1].map((x) => `${(x - w.cam) * CH_PIXEL + off}px`) : [];
      const mask = g && g.x1 > w.cam ? `linear-gradient(90deg, #000 ${a}, transparent ${a}, transparent ${b}, #000 ${b})` : '';
      if (mask !== layer.dataset.mask) layer.style.maskImage = layer.dataset.mask = mask;
    });
  }
  function draw() {
    stage.dist = w.way * CH_PIXEL;
    stage.shift = (h.x - w.cam) * CH_PIXEL - Math.max(stage.width * 0.25, stage.width / 2 - 70); // where the character is, for what hangs over it
    lent.draw();
    part();
    w.draw(pens, k, ground);
    cue.step();
    if (e.dataset.pose !== h.move) e.dataset.pose = h.move;
  }
  const snap = () => { w.cam = Math.max(-w.left, h.x - w.wide * 0.46); draw(); };
  async function clock() {
    for (let last = performance.now(); !dead; ) {
      await lent.frame();
      const now = performance.now(), gone = now - last;
      last = now;
      if (dead || skipping || quiet) continue;
      // a page that nobody looks at goes on all the same
      for (let left = Math.min(gone, document.hidden ? 1500 : 60); left > 0; left -= 50) w.tick(Math.min(left, 50) / 1000);
      if (!document.hidden) draw();
    }
  }
  // All of it at once, up to where one reads or to its end.
  async function skip(until) {
    let over = false;
    skipping = true;
    Promise.resolve(until).then(() => (over = true), () => (over = true));
    for (let i = 0; i < 4000 && !over && !dead; i++) {
      w.tick(0.05);
      for (let n = 0; n < 8; n++) await null;
    }
    skipping = false;
    if (!dead) snap();
  }
  const settled = (until) => (quiet || skipping ? skip(until) : until);

  // ---- on the way ----
  // Runs, and walks the last bit, to where one waits (aim), which every right word brings nearer.
  const come = () => {
    let gait = '', feet = 0;
    return w.until((dt) => {
      const left = aim - h.x, fast = left > (words && w.walking === false ? 14 : 62) || rush, rate = fast ? (rush ? 1.5 : 0.9) : 1.75;
      if (left <= 0.5) return true;
      if (gait !== (fast ? 'run' : 'walk') + rate) {
        gait = (fast ? 'run' : 'walk') + rate;
        h.back = false;
        h.set(fast ? 'run' : 'walk', rate);
      }
      const by = Math.min(left, dt * h.speed() * rate);
      h.x += by;
      feet += by / ((h.crew.moves[h.move].step * h.m.f.length) / 2);
      if (feet >= 1) { feet -= 1; w.hear(fast ? 'run' : 'step'); }
      return false;
    }).then(() => {
      if (h.armed || !scene.armed || aim < 0) return void h.set(h.armed ? 'ready' : 'idle');
      return w.unsheathe(h);
    });
  };
  const go = () => (coming = coming || come().then(() => { coming = null; w.walking = false; }));
  const arrive = async (at = 0) => {
    rush = true;
    if (begin) w.pace = HURRY; // answered while the last scene is still being played to its end
    await settled(begun);
    aim = at;
    await settled(go());
    rush = false;
  };
  const here = (run) => run === stage.run && !dead;
  // Plays one of the two scenes. Whatever breaks off, the lesson goes on; a real error is for scene.js.
  function play(how) {
    const it = how === 'broken' ? knockedDown : () => scene[how](w, h);
    tail = Promise.resolve().then(it).catch((error) => { if (error !== CH_MISSED) { lent.broke(error); throw error; } broken = true; });
    return tail;
  }
  // A bad moment in an endless battle: from wherever one is.
  async function knockedDown() {
    const y = h.y, foes = w.things.filter((a) => a !== h && a.who !== 'props' && !a.hidden && a.crumbs === undefined);
    Object.assign(h, { layer: 1, under: undefined, back: false });
    foes.forEach((f) => { if (f.crew.moves.laugh) f.set('laugh'); });
    if (y) await w.over(0.18, (u) => (h.y = y * (1 - u)));
    await w.knocked(h, 34, 'hurt');
    await w.wait(0.5);
    for (const f of foes) if (f.crew.moves.jump) await w.overboard(f, 1, 40);
    await w.up(h);
  }
  const release = () => { if (gate && gate.open) { gate.read = true; gate.open(); } };
  const halt = () => { w.waits = w.waits.filter((x) => x.alone); w.song = w.sway = w.carry = w.hover = false; cue.clear(); };

  return {
    e,
    back,
    world: w,
    draw: () => { fit(); if (quiet) snap(); },
    start(byWords) {
      words = byWords;
      fit();
      chPic(hero);
      chPic('props');
      w.cam = -w.left;
      w.ways = w.left; // the country begins where its pictures begin
      clock();
    },
    stop: () => { dead = true; },
    // The next one comes. What is left of the last one is played to its end first.
    async next(id, { pace }) {
      lent.state('approach');
      cue.auto = quiet;
      cue.strict = 0;
      begun = new Promise((f) => (begin = f));
      if (tail) await settled(tail);
      if (dead) return;
      tail = gate = victory = null;
      broken = false;
      lent.look(1, 1200);
      w.pace = TEMPO * pace;
      meeting = CH_MEETINGS[id];
      scene = CH_SCENES[meeting.scene];
      w.rebase(Math.max(h.x + 120, w.cam + w.wide + AHEAD - meeting.first));
      h.armed = false;
      h.set('idle');
      fit();
      scene.set(w);
      fit(); // a gap goes down all the way
      if (scene.enters) scene.enters(w, h);
      w.things.forEach((a) => chPic(a.look));
      aim = words ? -RUNUP : 0;
      w.walking = true;
      begin();
      begin = null;
      await settled(go());
      if (!dead && stage.state === 'approach') lent.state('wait');
    },
    // A right word: nearer. all: from 0 to 1, how much of it is done
    async word(all) {
      await settled(begun);
      aim = Math.max(aim, -RUNUP * (1 - all));
      return settled(go());
    },
    // The learner's move at once, and it counts. Says whether it was in time.
    async fight(run, pace) {
      await arrive();
      if (!here(run)) return false;
      cue.auto = quiet;
      cue.strict = pace;
      lent.state('ready');
      near(NEAR, 420);
      const won = new Promise((f) => (victory = () => f(true)));
      if (quiet) { if (!(await lent.press(run, pace))) return !(broken = true); }
      const good = await Promise.race([won, play('right').then(() => !broken)]);
      lent.act(null);
      if (!good) halt();
      return good;
    },
    // note: something will be shown when it is over, so all of it is waited for
    async right(run, { quick, fought, note }) {
      if (!fought) {
        skipping = !!quick;
        await arrive();
        if (!here(run)) return;
        cue.auto = words || !!quick || quiet;
        cue.strict = 0;
        lent.state('ready');
        if (!quick) near(NEAR, 420);
        if (quiet && !quick && !words) await lent.press(run);
        if (!here(run)) return;
        const won = new Promise((f) => (victory = f));
        play('right');
        if (quick || quiet) await skip(tail);
        else await Promise.race([won, tail]);
        lent.act(null);
      }
      if (!here(run)) return;
      lent.state('win');
      if (!quick) {
        lent.shout(meeting.action[0]);
        // it is over before there are new words; and a finger that still taps comes to rest
        await tail;
        if (!quiet) await w.gone(note);
        lent.look(1, 1200);
        await lent.wait(LAND_MS);
        await lent.breathe();
      }
    },
    // rest(): resolves when what was wrong has been read
    async wrong(run, { quick, lost, rest }) {
      const fell = broken; // it was a bad moment, not a wrong word
      if (!fell) {
        skipping = !!quick;
        if (h.x < -1 || coming || begin) await arrive();
      }
      if (!here(run)) return;
      cue.auto = true;
      lent.state('fail');
      if (!quick) near(HURT, 260);
      const reached = new Promise((reach) => (gate = { reach, open: null }));
      play(fell && !scene.missed ? 'broken' : 'wrong');
      const until = Promise.race([reached, tail]);
      if (quick || quiet) await skip(until);
      else await until;
      if (!here(run) || lost) return;
      if (!quick) {
        lent.look(1, 900);
        await lent.wait(READ_MS);
        await rest();
      }
      if (!here(run)) return;
      release();
      if (quick) await skip(tail);
    },
    // to where one reads, or to the end
    hurry() {
      if (!tail || skipping || quiet) return;
      if (!gate || gate.read) return void skip(tail);
      if (gate.open) return; // one is reading
      const before = gate.reach;
      skip(Promise.race([new Promise((f) => (gate.reach = () => { f(); before(); })), tail]));
    },
    async end(won, quick, run) {
      release();
      if (tail) await (quick || quiet ? skip(tail) : tail);
      if (!here(run)) return;
      Object.assign(h, { y: 0, hidden: false });
      lent.state(won ? 'cheer' : 'collapse');
      if (won) h.set('cheer');
      else {
        h.set('beaten');
        w.wait(h.length()).then(() => h.set('breath'));
      }
      if (quiet) snap();
      if (!quick) await lent.wait(won ? CHEER_MS : h.length() * 1000 + 500);
    },
  };
}
