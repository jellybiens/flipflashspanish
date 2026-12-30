// The picture behind the arcade lessons: the question is in its sky, the words lie in its ground. It only shows what the engine (core/session.js) has decided: it
// never judges an answer, takes a heart or gives a coin.
//
//   walk -> approach -> wait         the next thing comes nearer, slower and slower, and stands still for as long as one likes
//   right answer: ready -> win       at any of the three; one does it oneself (actions.js), and cannot lose any more. Where every
//                                    word is judged, each right one has already been a part of it (words.js)
//   wrong answer: fail               gets hurt, and gets up again while the right answer is read
//   the end:      cheer, or collapse
//
// The clock is setTimeout, the pictures are requestAnimationFrame: a page that is not being shown is never stuck.

import { chReduced } from '../../../shared/dom.js';
import { chs } from '../../../shared/language/text.js';
import { Haptics } from '../../../services/haptics.js';
import { settings } from '../../../services/settings.js';
import { chAction } from './actions.js';
import { CH_CHARACTER, chFeet, chLoadCharacter, chMakeCharacter, chPoseLasts, chPoseNoise } from './character.js';
import { CH_SHOTS, CH_SIGNS } from './challenges.js';
import { chNextChallenge } from './mix.js';
import { chHear, chPrepareNoises } from './noises.js';
import { CH_PIXEL, chFigure, chLasts, chMoves } from './sprites.js';
import { CH_STAGE, chDragon, chLayerImage, chLayerLife, chThemeOf } from './themes.js';
import { chLoadThings, chMakeThing, chThingIcon } from './things.js';
import { CH_MEETINGS } from './pirate/meetings.js';
import { chCrewLive } from './pirate/crew.js';
import { chPirateHero, chPirates } from './pirate/play.js';
import { chFingerDown, chFingerMoves } from './slashes.js';
import { CH_WORDS } from './words.js';

const CREW_SIZE = 0.88; // the pirates are seen from a little further away: they have more to do
const PACE_MS = 36, APPROACH_MS = [1800, 5400], RUNNING = 0.055, AHEAD = 20, RUSH_MS = 320, LAND_MS = 200, COAST_MS = 1300, CHEER_MS = 1500, COLLAPSE_MS = 1700, AFTER_MS = 600, BREATH_MS = 850, TAPPED_MS = 1300, STEADY = 0.68; // PACE_MS: how long the way to the next thing takes, for one unit, but not less or more than APPROACH_MS; RUNNING: units in a millisecond from which on one runs; AHEAD: how far out of sight things start; BREATH_MS: so long after the last press of an action the next words come, in every world, and TAPPED_MS after one that is tapped fast; STEADY: how much of the approach is at full speed
const FEET = 127; // where the road is walked on

// dist: how far the world has moved by. thing: what stands in the way now. ends: running steps, to end them early. shift: how far the character is ahead of where they belong
const chStage = { pace: 1, feet: null, stepped: 0, box: null, el: null, cam: null, layer: null, act: null, k: 1, sky: 0, zoom: 1, since: 0, marks: new Set(), leave: null, ground: null, width: 0, shift: 0, watch: null, state: 'stopped', dist: 0, thing: null, passed: [], beaten: {}, felledBy: null, recent: [], where: {}, press: null, run: 0, move: null, frame: 0, ends: new Set(), layers: [], knight: null };

// Sets off gently, then even, then slower and slower, down to nothing. off: how much of the time setting off takes.
const chSlowing = (off) => (u) => {
  const a = STEADY, whole = a - off / 2 + (1 - a) / 2;
  return (u < off ? (u * u) / (2 * off) : u < a ? u - off / 2 : u - off / 2 - ((u - a) * (u - a)) / (2 * (1 - a))) / whole;
};
const chGently = (u) => u * u * (3 - 2 * u);
// Goes on at the speed it has (v, in parts of the way for all of the time), and comes to a stop.
const chFrom = (v) => (u) => v * u * (1 - u) * (1 - u) + u * u * (3 - 2 * u);
// Answered on the way: the rest of it at a run, but not in a leap.
async function chCatchUp(quick, to = chStage.thing.stop) {
  const far = to - chStage.dist;
  if (far <= 0) return;
  const ms = quick ? 0 : Math.max(RUSH_MS, Math.min(1500, far * 10));
  if (!quick) chPose(far > 12 ? 'run' : 'walk');
  await chTravel(to, ms, chFrom(Math.min(2.8, (chStage.speed * ms) / far)));
}
const chEven = (u) => u;
const chPlace = () => chStage.shift + Math.max(chStage.width * 0.25, chStage.width / 2 - 70); // where the character stands: on the left, on a wide screen left of the middle

function chSetState(state) {
  chStage.state = state;
  chStage.since = performance.now();
  chStage.box.dataset.state = state;
  if (state === 'wait') chSound(chHeard('here'), chStage.thing.def.voice);
}
// What one hears. Not when it is all over in no time.
const chSound = (name, up) => name && !chStage.hurry && chHear(name, up);
const chHeard = (it) => (chStage.thing.def.hear || {})[it];
function chPose(pose) {
  const { knight } = chStage, was = knight.dataset.pose;
  if (was === pose) return;
  knight.chPose(pose);
  chSound(pose === 'attack' && chStage.state === 'win' ? 'sword-heavy' : chPoseNoise(pose, was));
  chStage.feet = chFeet(pose);
}
// The feet, by how far one has come. While one thinks and the wolves are behind, only for a while.
function chTread(dist) {
  const { feet, thing, state, since } = chStage;
  if (!feet) return;
  const n = Math.floor(dist / feet.every);
  if (n === chStage.stepped) return;
  chStage.stepped = n;
  if (!(state === 'wait' && thing && thing.def.chase && performance.now() - since > 2000)) chSound(feet.noise);
}
// What stands in the way does something else.
function chDo(it, again, hear = chHeard(it)) {
  const { el, def } = chStage.thing;
  if (el.dataset.it === it && !again) return;
  el.chDo(it);
  chSound(hear, def.voice);
}
// How far the character is above the road, and from the usual place.
const chLift = (high = 0, off = 0) => (chStage.knight.chUp.style.transform = high || off ? `translate(${off.toFixed(2)}px, ${(-high).toFixed(2)}px)` : '');
function chDraw() {
  const { dist, thing, layers } = chStage, now = performance.now(), dt = now - chStage.drawn;
  if (dt > 4) Object.assign(chStage, { speed: dt < 80 ? Math.max(0, (dist - chStage.was) / dt) : 0, was: dist, drawn: now });
  chTread(dist + chStage.shift);
  layers.forEach(({ e, l }) => (e.style.transform = `translateX(${-((((dist * l.speed) % l.w) + l.w) % l.w)}px)`));
  if (thing) thing.el.style.transform = `translateX(${thing.x - dist}px)`;
  // what lies behind goes on out of the picture
  chStage.passed = chStage.passed.filter((q) => {
    const x = q.x - dist, gone = x + q.def.size[0] < -20;
    if (gone) q.el.remove();
    else q.el.style.transform = `translateX(${x}px)`;
    return !gone;
  });
}
function chTick() {
  const m = chStage.move;
  chStage.frame = 0;
  if (!m || !chStage.box) return;
  const u = Math.min(1, (performance.now() - m.since) / m.ms);
  chStage.dist = m.from + (m.to - m.from) * m.ease(u);
  chDraw();
  if (m.each) m.each(u);
  // a long way is run, and walked at the end
  if (m.gait && ['walk', 'run'].includes(chStage.knight.dataset.pose)) chPose(chStage.speed > (chStage.knight.dataset.pose === 'run' ? RUNNING * 0.75 : RUNNING) ? 'run' : 'walk');
  if (u < 1) chStage.frame = requestAnimationFrame(chTick);
}
// Waits, but not longer than until somebody is in a hurry.
const chWait = (ms) => new Promise((done) => {
  const end = () => { clearTimeout(timer); chStage.ends.delete(end); done(); };
  const timer = setTimeout(end, ms);
  chStage.ends.add(end);
});
// Moves the world by so much. Resolves when it is there.
async function chTravel(to, ms, ease, more) {
  const move = (chStage.move = { from: chStage.dist, to, ms, ease, ...more, since: performance.now() });
  if (!chStage.quiet && ms) {
    if (!chStage.frame) chStage.frame = requestAnimationFrame(chTick);
    await chWait(ms);
  }
  if (chStage.move !== move) return false; // something else has taken over
  chStage.move = null;
  chStage.dist = to;
  chDraw();
  return true;
}
function chLeaveThing() {
  if (chStage.thing) chStage.passed.push(chStage.thing);
  chStage.thing = null;
}
function chImpact(kind) {
  Haptics[kind]();
  if (kind === 'hurt') chJolt(1.6);
}
// The steps of a win or a fail, one after the other. run: it stops when the scene has gone on to something else.
async function chSteps(steps, run) {
  const { thing } = chStage;
  for (const s of steps) {
    if (run !== chStage.run) return;
    chPose(s.pose);
    if (s.it) chDo(s.it, false, s.hear);
    if (s.buzz && !chStage.hurry) chImpact(s.buzz);
    const ms = chStage.hurry ? 0 : s.ms, lift = (u) => chLift(s.high && s.high(u), s.off && s.off(u));
    if (ms && !chStage.quiet) await chTravel(thing.stop + s.to, ms, s.way || chEven, { each: lift });
    else {
      await chTravel(thing.stop + s.to, 0, chEven);
      if (ms) await chWait(Math.min(ms, 350)); // without motion: the poses, one after the other
    }
    if (run !== chStage.run) return;
    lift(1);
    if (s.land && !chStage.hurry) {
      chImpact('hit');
      chSound('land');
    }
  }
}
// The stage keeps its own measure and is made bigger or smaller as a whole.
function chFitStage() {
  const { box, el, ground } = chStage, w = box.clientWidth, sky = ground.getBoundingClientRect().top - box.getBoundingClientRect().top;
  if (!w || sky <= 0) return;
  // as big as the sky allows, with room to see what is coming
  const above = box.clientHeight <= 480 && w >= 560 ? 115 : 256; // the question and the answer need so much; the character stays below them
  const all = Math.min(w / 185, sky * 0.0071, 2.6, Math.max(0.9, (sky - above) / 60)), k = chStage.crew ? Math.min(all, Math.max(0.8, all * CREW_SIZE)) : all;
  chStage.width = w / k;
  Object.assign(chStage, { k, sky });
  ground.style.setProperty('--hole', `${CH_STAGE.hole * all}px`); // the words begin below it, in every world at the same place
  el.style.width = `${chStage.width}px`;
  el.style.setProperty('--wide', `${chStage.width}px`);
  el.style.transform = `translateY(${sky - CH_STAGE.grass * k}px) scale(${k})`;
  chStage.knight.style.left = `${chPlace() - CH_CHARACTER.feet[0]}px`;
  // a phone that is turned: what stands in the way stays where it was before the character
  const { thing } = chStage;
  if (thing && !thing.loose) {
    thing.x = thing.stop + chPlace() + thing.def.room;
    chDraw();
  }
  if (chStage.crew) chStage.crew.draw();
  chAim(); // the zoom itself goes on as it was
  chStage.marks.forEach((m) => m.lay());
}
// ---- the camera, and what lies over the scene ----
// Where the camera looks when it comes nearer: between the character and what is in the way, along the road, so that the road
// stays where it is.
const chMiddle = () => (chPlace() + 22) * chStage.k;
const chAim = (at = chMiddle()) => (chStage.cam.style.transformOrigin = `${(chStage.focus = at)}px ${chStage.sky}px`);
function chLook(zoom, ms, at) {
  const { cam } = chStage;
  // out again more gently than in; one that is on its way already is left alone
  if (zoom === chStage.zoom && ms) return;
  cam.style.transition = ms ? `transform ${ms}ms ${zoom < chStage.zoom ? 'ease-in-out' : 'cubic-bezier(0.3, 0, 0.2, 1)'}` : 'none';
  chStage.zoom = chStage.quiet ? 1 : zoom;
  chAim(at);
  cam.style.transform = `scale(${chStage.zoom})`;
}
function chShift(by) {
  chStage.shift = by;
  chStage.knight.style.left = `${chPlace() - CH_CHARACTER.feet[0]}px`;
  chAim();
  chStage.marks.forEach((m) => m.still || m.lay());
}
// ---- what comes from behind ----
const chFrame = () => new Promise((f) => { const t = setTimeout(f, 60); requestAnimationFrame(() => { clearTimeout(t); f(); }); });
// Runs step(dt) in every picture for as long as it says so.
async function chLoop(step) {
  for (let last = performance.now(); ; ) {
    await chFrame();
    const now = performance.now(), dt = Math.min(60, now - last);
    last = now;
    if (!chStage.box || !step(dt)) return;
  }
}
// One bit further: the character on the right of the picture, and it so far behind.
// hard: how much of an effort it is, from 0 to 1
function chRun(dt, lead, speed, hard = 1) {
  const { thing } = chStage, ahead = Math.max(0, chStage.width * 0.58 - (chPlace() - chStage.shift));
  chStage.dist += dt * speed;
  chShift(chStage.shift + (ahead - chStage.shift) * Math.min(1, dt * 0.0035 * hard));
  thing.lead = lead;
  thing.x = chStage.dist + chPlace() - thing.def.past - thing.def.size[0] - lead;
  chDraw();
}
// The character walks on, hears something and looks back, and runs faster and faster to the other side, while it comes in on
// the left. So they run until there is an answer.
const CHASE = 0.12, LEAD = 8, STROLL_MS = 1100, NOTICE_MS = 780, SPURT_MS = 1500;
async function chChased(run) {
  const { thing } = chStage;
  let t = 0;
  thing.loose = true;
  thing.lead = chPlace() + 30;
  if (chStage.quiet) return chRun(1000, LEAD, 0);
  chRun(0, thing.lead, 0);
  await chLoop((dt) => {
    if (run !== chStage.run) return false;
    t += dt * chStage.pace;
    if (thing.done) t = Math.max(t, STROLL_MS + NOTICE_MS + SPURT_MS); // there is a word already: off they run
    const u = Math.max(0, Math.min(1, (t - STROLL_MS - NOTICE_MS) / SPURT_MS)), hard = u * u * (3 - 2 * u);
    if (t < STROLL_MS) chRun(dt, thing.lead, 0.04, 0);
    else if (!u) {
      if (chStage.knight.dataset.pose !== 'notice') chSound('wolf-growl');
      chPose('notice');
      chRun(dt, thing.lead, 0, 0);
    } else {
      if (chStage.knight.dataset.pose !== 'run') chSound('wolf-bark');
      chPose('run');
      // every right word is a lead
      const lead = LEAD + (chFar() - LEAD) * (thing.done || 0);
      chRun(dt, thing.lead + (lead - thing.lead) * Math.min(1, dt * 0.0035 * hard), 0.03 + 0.08 * hard, hard);
    }
    return true;
  });
}
const chFar = () => chPlace() - chStage.thing.def.past + 2; // so far behind it is out of sight
// The last word: out of sight for good.
const chAway = (run) => chLoop((dt) => {
  const { thing } = chStage;
  if (run !== chStage.run || chStage.hurry || thing.lead >= chFar()) return false;
  chPose('run');
  chRun(dt, thing.lead + (chFar() + 8 - thing.lead) * Math.min(1, dt * 0.005), CHASE);
  return true;
});
// A wrong answer: they come in, the grey one leaps over the character, turns and has the boots, and the dark one has the cape. They pull and shake, and are off.
// The places are measured from where the character was caught.
async function chMaul(run) {
  chStage.thing.el.classList.add('is-front'); // over the character, not behind
  const { thing } = chStage, here = () => run === chStage.run && !chStage.hurry, near = LEAD + 10;
  await chLoop((dt) => {
    if (!here()) return false;
    const by = thing.lead > near ? -Math.min(thing.lead - near, dt * 0.09 + (thing.lead - near) * dt * 0.006) : Math.min(near - thing.lead, dt * 0.04);
    chRun(dt, thing.lead + by, 0.11);
    return Math.abs(thing.lead - near) > 0.5;
  });
  const [dark, grey] = thing.el.chFigures, { figures } = thing.def, half = thing.def.size[0] / 2, go = 0.2 * CH_PIXEL;
  const place = (n, x) => x + thing.def.past + thing.lead + half - figures[n][1];
  const m = (f, ...l) => chMoves(f.sheet, ...l), leap = (f, up) => m(f, 'leap').map(([q, ms, y]) => [q, ms, y * up]), LEAP_MS = chLasts(m(dark, 'leap'));
  const off = (f, n, x) => f.play([], { then: m(f, 'run'), way: [[0, place(n, x)], [1700, place(n, x + 1700 * go)]] }); // away, at once
  if (here()) {
    const shake = [...chMoves.of(grey.sheet).shake.slice(0, 2), ...chMoves.of(grey.sheet).shake.slice(2), ...chMoves.of(grey.sheet).shake.slice(2)], bite = m(grey, 'bite'), growl = m(grey, 'growl')[0][0];
    const pull = [...bite, ...shake, ...bite, ...shake], PULL = chLasts(pull), turn = LEAP_MS + 230, end = turn + PULL;
    const step = chMoves.of(grey.sheet).run;
    grey.play([...leap(grey, 1.6), ...step.slice(3, 6), [growl, 230 - chLasts(step.slice(3, 6))], ...pull, [growl, 90]], { then: step, flip: [turn - 100, end + 90],
      way: [[0, place(1, -61)], [LEAP_MS, place(1, 2)], [turn - 100, place(1, 6)], [turn, place(1, -2)], [end + 90, place(1, -2)], [end + 1790, place(1, -2 + 1700 * go)]] });
    const comes = [...step.slice(5), ...step, ...step].slice(0, 13), late = turn - 40 - chLasts(comes);
    dark.play([...comes.slice(0, -1), [comes[12][0], comes[12][1] + late], ...pull.slice(4), ...pull.slice(0, 4), ...leap(dark, 1.9)], { then: step,
      way: [[0, place(0, -99)], [250, place(0, -85)], [turn - 40, place(0, -76)], [end - 40, place(0, -76)], [end - 40 + LEAP_MS, place(0, -76 + LEAP_MS * go * 1.15)], [end + 1800, place(0, -76 + (1840) * go * 1.15)]] });
    // on for as long as it takes to be caught, and then down and back, pulled to and fro
    const HURT = chPoseLasts('hurt'), from = chStage.shift, BITE = 250;
    let t = 0, hit = false, torn = false;
    await chLoop((dt) => {
      if (!here()) return false;
      t += dt;
      if (t < BITE) {
        chStage.dist += dt * 0.11;
        thing.x += dt * 0.11;
        chDraw();
        return true;
      }
      if (!hit) {
        hit = true;
        chSound('wolf-bite');
        chPose('hurt');
        chImpact('hurt');
      }
      if (t >= turn && !torn) {
        torn = true;
        chSound('wolf-maul');
      }
      if (t > BITE + HURT) chPose('kick');
      const pulled = t > turn && t < end ? [0, 1.6, -1.2, 2, -1.8, 0.8][Math.floor((t - turn) / 85) % 6] : 0;
      chShift(from - 24 * Math.min(1, (t - BITE) / HURT) + pulled);
      return t < end + 260;
    });
  }
  if (run !== chStage.run) return;
  if (chStage.hurry) {
    off(grey, 1, -2);
    off(dark, 0, -76);
  }
  thing.stop = chStage.dist;
}
// Got away: slower and slower, back to a walk and to where the character belongs.
async function chCoast(run) {
  let t = 0;
  chDo('left');
  await chLoop((dt) => {
    if (run !== chStage.run || chStage.hurry || t >= COAST_MS) return false;
    t += dt;
    const u = chGently(Math.min(1, t / COAST_MS));
    if (u > 0.8) chPose('walk');
    chStage.dist += dt * (CHASE - (CHASE - 0.045) * u);
    chShift(chStage.shift * Math.exp(-dt * 0.005 * u));
    chDraw();
    return true;
  });
  chStage.going = true; // the walk goes on without a halt
}
// Back to where the character belongs, while the walk goes on.
function chSettle() {
  if (chStage.quiet || chStage.shift < 1) return chShift(0);
  chLoop((dt) => {
    if (!chStage.thing || chStage.thing.def.chase) return false;
    chShift(chStage.shift < 1 ? 0 : chStage.shift * Math.exp(-dt * 0.0028));
    return chStage.shift > 0;
  });
}
// A jolt: the harder, the bigger.
function chJolt(hard) {
  if (chStage.quiet || chStage.hurry) return;
  const d = 4 * hard;
  chStage.cam.animate([[d, -d], [-d, d * 0.6], [d * 0.6, d * 0.4], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px, ${y}px) scale(${1 + hard * 0.05})` })), { duration: 190 + 60 * hard, composite: 'add' });
}
// An element over the scene at a place of the stage; it stays there when the phone is turned.
function chOver(e, u, v) {
  let du = u - chPlace(); // from the character, who stands elsewhere when the phone is turned
  const mark = {
    lay() {
      const { k, sky, zoom, box } = chStage, x0 = chStage.focus, x = x0 + ((chPlace() + du) * k - x0) * zoom, y = sky + (v - CH_STAGE.grass) * k * zoom, half = (e.offsetWidth || 60) / 2;
      e.style.left = `${Math.max(half + 6, Math.min(box.clientWidth - half - 6, x))}px`;
      e.style.top = `${y}px`;
    },
    to(u2, v2) { du = u2 - chPlace(); v = v2; mark.lay(); },
    away() { chStage.marks.delete(mark); e.remove(); },
  };
  chStage.marks.add(mark);
  chStage.layer.append(e);
  mark.lay();
  return mark;
}
// An element where the words were, which are away for as long as it is there. side: -1 the left of two, 1 the right.
function chOnPad(e, side) {
  const { pad, layer } = chStage;
  const mark = {
    still: true,
    lay() {
      const p = pad.getBoundingClientRect(), l = layer.getBoundingClientRect();
      e.style.left = `${p.left - l.left + p.width / 2 + side * (e.offsetWidth / 2 + 7)}px`;
      e.style.top = `${p.top - l.top + p.height / 2}px`;
    },
    away() { chStage.marks.delete(mark); e.remove(); }, // the words stay away until there are new ones
  };
  chStage.marks.add(mark);
  layer.append(e);
  pad.classList.add('is-away');
  mark.lay();
  return mark;
}
function chFleeting(name, html, u, v, ms) {
  const e = document.createElement('div');
  e.className = name;
  e.innerHTML = html;
  const mark = chOver(e, u, v);
  setTimeout(mark.away, ms);
  return e;
}
// A small picture that flies through the stage: at a place on it, for as long as it is there.
function chSprite(sheet, move, u, v, flip) {
  const e = document.createElement('div'), f = chFigure(sheet);
  e.className = 'ar-fly';
  e.append(f.e);
  f.play([], { then: chMoves(sheet, move) });
  let du = u - chPlace();
  const mark = {
    f, still: true,
    lay() { e.style.transform = `translate(${chPlace() + du}px, ${v}px)${flip ? ' scaleX(-1)' : ''}`; },
    to(u2, v2) { du = u2 - chPlace(); v = v2; mark.lay(); },
    away() { chStage.marks.delete(mark); e.remove(); },
  };
  chStage.marks.add(mark);
  chStage.el.append(e);
  mark.lay();
  return mark;
}
// Something flies from one place to another. up: how high its arc is. each: called in every picture; false ends it.
async function chFly({ sheet, move }, u, to, v, ms, here, each, up = 0, flip = false) {
  const since = performance.now(), mark = chSprite(sheet, move, u, v, flip);
  for (let q = 0; q < 1 && here(); q = (performance.now() - since) / ms) {
    mark.to(u + (to - u) * q, v - up * 4 * q * (1 - q));
    if (each && each(q) === false) break;
    await chFrame();
  }
  mark.away();
}
// What was let go at the first word, and comes nearer with the next ones (chStage.air): to(u, ms) moves it.
function chHang(u) {
  const shot = CH_SHOTS[chStage.thing.def.shot], { v } = shot, mark = chSprite(shot.sheet, shot.move, u, v), air = {
    u,
    async to(to, ms) {
      const from = air.u, since = performance.now();
      for (let q = 0; q < 1 && chStage.air === air; ) {
        q = Math.min(1, (performance.now() - since) / ms);
        mark.to((air.u = from + (to - from) * chGently(q)), v);
        await chFrame();
      }
    },
    away: mark.away,
  };
  chStage.air = air;
}
function chLand() {
  if (chStage.air) chStage.air.away();
  chStage.air = null;
}
// The middle of what stands in the way, on the stage; i: of the so-and-so-many-th of them.
const chMiddleOf = (i = 0) => { const { thing } = chStage; return chPlace() + thing.def.room + thing.def.size[0] / 2 + thing.stop - chStage.dist + (thing.def.each ? (i - 1) * thing.def.each : 0); };
// After a wrong answer: what it shoots, or has shot already, hits.
async function chHit(same) {
  const { thing, air } = chStage, shot = CH_SHOTS[thing.def.shot], to = chPlace() + 12;
  if (!shot) return;
  if (air) {
    await air.to(to, 200);
    chSound(shot.hits);
    return chLand();
  }
  chDo('shot');
  await chWait(shot.wait);
  await Promise.all(Array.from({ length: thing.def.shots || 1 }, (_, i) => {
    const u = chMiddleOf(i) + shot.from;
    return chFly(shot, u, to, shot.v, 160 + (u - to) * 2.6, () => same() && !chStage.hurry, null, thing.def.shots ? 8 + i * 5 : 0).then(() => same() && chSound(shot.hits));
  }));
  if (shot.sheet === 'mage' && same() && !chStage.hurry) chBoom(chPlace() + 14, shot.v);
}
function chBoom(u, v) {
  const mark = chSprite('mage', 'burst', u, v);
  mark.f.play(chMoves('mage', 'burst'), { then: [[-1, 1000]] });
  setTimeout(mark.away, 300);
}
// What an action (actions.js) or a word (words.js) may do.
function chMakeMove(run, gone) {
  const { thing } = chStage, here = () => run === chStage.run && !!chStage.box, shot = CH_SHOTS[thing.def.shot], middle = (i) => chMiddleOf(i) + shot.from;
  const only = (f) => (...args) => (here() ? f(...args) : undefined);
  return {
    def: thing.def, at: thing.stop, gone,
    x: () => chPlace() + thing.def.room, top: FEET - thing.def.size[1],
    // where the shield is, and from where it shoots
    shield: () => chPlace() + 22, from: (i) => middle(i),
    unit: () => chStage.k * chStage.zoom,
    pose: only(chPose),
    it: only((it) => chDo(it, true)),
    buzz: only((kind) => Haptics[kind]()),
    hear: only(chSound),
    say: only((key) => { Haptics.error(); chSound('too-early'); chFleeting('ar-say', chs(key), chPlace() - 4, 64, 700); }),
    well: only((key) => { chSound('now'); chFleeting('ar-say is-good is-small', chs(key), chPlace() + 4, 52, 900); }),
    spark: only((u, v, turn) => { Haptics.hit(); chFleeting('ar-spark', '<i></i>', u, v, 260).style.setProperty('--turn', `${turn}deg`); }),
    punch: only(chJolt),
    walk: (to, ms) => (here() ? chTravel(to, ms, chEven) : Promise.resolve()),
    frame: chFrame,
    // an arrow goes back to where it came from
    async back(u) {
      if (!here()) return;
      const to = middle() + 6;
      Haptics.blow();
      chFleeting('ar-spark', '<i></i>', u, shot.v, 260).style.setProperty('--turn', '-60deg');
      await chFly(shot, u, to, shot.v - 2, 140 + (to - u) * 3, here, null, 0, true);
    },
    // from the so-and-so-many-th of them, when it has let go
    async shoot(i, to, ms, each, up = 0) {
      await chWait(shot.wait);
      if (here()) await chFly(shot, middle(i), to, shot.v, ms, here, each, up);
    },
    clink: only(() => {
      const u = chPlace() + 22, { v } = shot;
      Haptics.hit();
      chSound('stone-shield');
      chFleeting('ar-spark is-small', '<i></i>', u, v, 220).style.setProperty('--turn', '-70deg');
      const mark = chSprite(shot.sheet, shot.move, u, v);
      mark.f.play([], { then: chMoves(shot.sheet, shot.move), way: [[0, 0, 0], [130, 9, -14], [260, 17, -16], [420, 26, 6]] });
      setTimeout(mark.away, 420);
    }),
    burst: only(() => { Haptics.hit(); chSound('fire-shield'); chBoom(chPlace() + 24, shot.v); }),
    go: only((to) => { chStage.dist = to; chDraw(); }),
    aim: only(chHang), air: () => chStage.air && chStage.air.to, land: only(chLand),
    // it runs after them: so much further, and so far behind
    // for what runs after them: how far behind it is, how far is out of sight, and on they run
    lead: () => thing.lead,
    nearer: () => chLoop((dt) => here() && thing.lead > LEAD + 12 && (chRun(dt, thing.lead + (LEAD - thing.lead) * Math.min(1, dt * 0.007), CHASE), true)),
    far: chFar,
    chase: only((dt, lead) => { chRun(dt, lead, CHASE); thing.stop = chStage.dist; }),
    rest: (ms) => new Promise((f) => setTimeout(f, ms)),
    stop: only(() => { chStage.move = null; }),
    // a cord that burns down where the words were: so long there is
    fuse: only((ms) => {
      const e = document.createElement('div');
      e.className = 'ar-fuse';
      e.innerHTML = `<i style="animation-duration:${ms}ms"></i>`;
      return Object.assign(chOnPad(e, 0), { cord: true });
    }),
    // an arrow or a stone that was not stopped
    struck: only(() => chSound(shot.hits)),
    // where to jump from: a light on the road that ends at the edge
    zone: only((w) => { thing.el.style.setProperty('--zone', `${w}px`); thing.el.classList.toggle('has-zone', w > 0); }),
    enter: (fire) => (chStage.fire = fire),
    button(hit, how) { return this.put(0, 0, thing.def.action, hit, { ...how, pad: true }); },
    put(u, v, [es, en], hit, { cut = false, swipe = false, late = 0, turn = 0, hold, fast = false, pad = false, side = 0, sign = thing.def.sign, call = thing.def.call } = {}) {
      const e = document.createElement('button'), since = performance.now();
      e.type = 'button';
      e.className = `ar-tap${cut ? ' is-cut' : ''}${swipe ? ' is-swipe' : ''}${fast ? ' is-fast' : ''}${pad ? ' is-pad' : ''}${side ? ' is-half' : ''}`;
      e.innerHTML = cut ? `<i></i>${chPicture(CH_SIGNS.hand, [16, 18])}` : chPicture(sign, [16, 16]);
      if (pad && call) e.innerHTML += `<span>${chs(call)}</span>`;
      else e.setAttribute('aria-label', settings.lang === 'es' ? es : `${es} ${en}`);
      e.style.setProperty('--turn', `${turn}deg`);
      e.style.animationDelay = `${late}ms`;
      const mark = pad ? chOnPad(e, side) : chOver(e, u, v);
      let last = 0;
      const press = () => {
        const t = performance.now();
        if (!here() || t - since < 120 || t - last < 90) return; // a press is a pointerdown and a click
        last = t;
        chStage.pressed = { at: t, fast };
        Haptics.press(); // what the press does may have a stronger one
        if (fast) chSound('press');
        hit();
      };
      if (hold) {
        // as long as the finger is down; a click without a finger (keyboard, screen reader) stands for all of it
        let finger = false;
        const up = () => hold(false);
        const down = () => { Haptics.press(); hold(true); };
        e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); finger = true; if (here()) down(); try { e.setPointerCapture(ev.pointerId); } catch { /* it has gone already */ } });
        e.addEventListener('pointerup', up);
        e.addEventListener('pointercancel', up);
        e.addEventListener('contextmenu', (ev) => ev.preventDefault());
        e.addEventListener('click', () => { if (!finger) press(); finger = false; });
      } else e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); last = 0; press(); last = performance.now() + 400; });
      if (!hold) e.addEventListener('click', press);
      e.chHit = press;
      return { e, hit: press, now: (on) => e.classList.toggle('is-now', on), off: (on) => (e.disabled = on), to: mark.to, away: mark.away };
    },
  };
}
// After an action, before the next question: a finger that is still tapping has to come to rest first.
const chBreathe = () => {
  const { pressed } = chStage, left = pressed ? pressed.at + (pressed.fast ? TAPPED_MS : BREATH_MS) - performance.now() : 0;
  chStage.pressed = null;
  return left > 0 && !chStage.hurry ? chWait(left) : undefined;
};
// The learner's move, from the first button to the last.
// pace: in an endless run a bad moment is the end of it, and there is so much less time. Says whether it is done.
async function chMove(run, pace) {
  const { thing } = chStage;
  let leave, done;
  const gone = new Promise((f) => (leave = f));
  chStage.leave = leave;
  chSound('ready');
  chStage.act({ hint: thing.def.hint || 'goOn', fire: () => chStage.fire && chStage.fire() });
  if (!chStage.crew) chLook(thing.def.zoom && thing.def.zoom[2] ? thing.def.zoom[2] : 1.22, 420);
  try {
    done = (await chAction({ ...chMakeMove(run, gone), pace: pace || 1, strict: !!pace }, chStage.quiet)) !== false;
  } finally {
    chStage.fire = chStage.leave = null;
    chStage.marks.forEach((m) => m.cord && m.away());
    if (run === chStage.run) chStage.act(null);
  }
  return done;
}
// Whatever hangs over the scene is gone, and an action that was going on is over.
function chClearOver() {
  if (chStage.leave) chStage.leave();
  chLand();
  chStage.marks.forEach((m) => m.away());
  if (chStage.pad) chStage.pad.classList.remove('is-away');
}
// It is there all at once.
function chAppear() {
  const { thing } = chStage;
  if (thing && thing.def.appears && thing.el.dataset.it === 'away') chDo('come');
}
// The parts of the action that the words have earned, one after the other; words that come in quickly are one part.
async function chParts(thing) {
  const run = thing.run || (thing.def.chase ? 0 : (thing.run = ++chStage.run)), here = () => run === chStage.run && chStage.thing === thing;
  if (thing.def.chase) return; // they see how much of it is done by themselves
  const c = chMakeMove(run, new Promise(() => {}));
  chAppear();
  await chCatchUp(false, thing.halt);
  if (here() && chStage.state === 'approach') chSetState('wait');
  while (here() && (thing.shown || 0) < thing.done) {
    const was = thing.shown || 0, at = (thing.shown = thing.done);
    await CH_WORDS[thing.def.play](c, at, was);
  }
}
// Up again, each in its own way.
async function chRise(run) {
  const { thing } = chStage;
  chStage.hurry = false; // that was for the fall
  chLook(1, 650);
  if (!thing || !thing.def.rest) return;
  if (thing.def.up) return chSteps(thing.def.up, run);
  chPose('rise');
  await chWait(chPoseLasts('up'));
}
// Where the pirates are, they play the scenes on a stage of their own (pirate/play.js); this is what they are lent.
function chCrew({ ground, coast }) {
  const never = new Promise(() => {});
  return chPirates({
    stage: chStage, ground, coast, draw: chDraw, frame: chFrame, wait: chWait, broke: chGiveUp, state: chSetState,
    tool: () => chMakeMove(chStage.run, never),
    hear: chSound, punch: chJolt, buzz: (kind) => Haptics[kind](),
    act: (hint) => { if (!hint) chStage.fire = null; chStage.act(hint && { hint, fire: () => chStage.fire && chStage.fire() }); },
    shout: (es) => chFleeting('ar-say is-good', `<span lang="es">${es}</span>`, chPlace() + 24, 56, 800),
    press: (run, pace) => chMove(run, pace), breathe: chBreathe, look: chLook,
  });
}
// Something in here went wrong: the lesson goes on without a picture.
function chGiveUp(error) {
  console.error('arcade', error);
  chScene.stop();
}
const chSafely = (fn) => async (...args) => {
  if (!chStage.box) return;
  try {
    return await fn(...args);
  } catch (error) {
    chGiveUp(error);
  }
};

const chCount = (def) => (chStage.beaten[def.key] = { def, n: (chStage.beaten[def.key] || { n: 0 }).n + 1 });
const chPicture = (draw, size) => `<svg viewBox="0 0 ${size.join(' ')}" shape-rendering="crispEdges" aria-hidden="true">${draw}</svg>`;

export const chScene = {
  // For the summary: what was got past, how often, and what was too much. As it was when the scene was last there.
  tale: () => ({
    beaten: Object.values(chStage.beaten).map(({ def, n }) => ({ n, name: def.name, picture: chThingIcon(def) })),
    felledBy: chStage.felledBy && chStage.felledBy.name,
    // who stands above the summary
    hero: ((crew) => (won) => (crew ? chCrewLive(chPirateHero(), won ? ['cheer', 'idle'] : ['beaten', 'breath'], CH_PIXEL) : chMakeCharacter(won ? 'cheer' : 'collapse')))(!!chStage.crew),
  }),
  on: () => !!chStage.box,
  state: () => chStage.state,
  // press(): Continue on the button; resolves when it is pressed
  // act({ hint, fire }): the learner's move has begun; fire is what the Enter key does. act(null): it is over
  // lesson: where it is on the map decides what the country looks like
  // along, many: how far along its road, and how many questions: what one meets (mix.js)
  // layer: an element over everything, for what can be touched in the scene
  // ground: the element that lies in the ground; the scene has its road along the top of it
  // aims: only who shoots or throws stands in the way
  // words: every word is judged, and tells the scene (word)
  look: (world, lesson) => chThemeOf(world, lesson), // dark: is it evening there? sign, hung: what the question stands on
  spares: () => !!chStage.thing && !!chStage.thing.def.spares, // what stands there does no harm: a wrong answer costs no heart
  start(box, { world, lesson, along, many, press, act, ground, layer, pad, words, aims }) {
    chScene.stop();
    try {
      const theme = chThemeOf(world, lesson);
      box.innerHTML = `<div class="ar-cam"><div class="ar-stage">${theme.layers.map(() => '<div class="ar-layer"></div>').join('')}</div></div>`;
      box.style.background = theme.sky;
      box.dataset.place = theme.place;
      Object.assign(chStage, { box, cam: box.firstChild, el: box.firstChild.firstChild, ground, layer, pad, words, air: null, where: { world, place: theme.place, road: theme.road, along, many, aims }, recent: [], hurry: false, press, act, going: false, speed: 0, was: 0, drawn: 0, crew: null, pressed: null, zoom: 1, shift: 0, dist: 0, passed: [], beaten: {}, felledBy: null, quiet: chReduced(), knight: chMakeCharacter('idle', () => chStage.dist + chStage.shift) });
      if (!theme.crew) {
        chLoadCharacter();
        chLoadThings();
      }
      chPrepareNoises();
      chStage.layers = theme.layers.map((l, i) => {
        const e = chStage.el.children[i];
        e.style.cssText = `top:${l.y}px;height:${l.deep ? CH_STAGE.deep : l.h - 2}px;right:-${l.w}px;background-size:${l.w}px ${l.h}px`;
        e.style.backgroundImage = chLayerImage(l);
        if (l.deep) e.style.backgroundRepeat = 'repeat';
        if (l.drift && !chStage.quiet) {
          // the wind moves what is in it, the walk moves the layer
          e.innerHTML = `<div class="ar-drift" style="right:-${l.w}px;background:${chLayerImage(l).replace(/"/g, '&quot;')} 0 0/${l.w}px ${l.h}px repeat-x;--w:${-l.w}px;animation-duration:${l.drift}s"></div>`;
          e.style.backgroundImage = 'none';
        }
        e.append(...chLayerLife(l, Math.max(innerWidth, innerHeight)));
        return { e, l };
      });
      if (theme.dragon && !chStage.quiet) chStage.layers.find(({ l }) => l.id === 'hills').e.before(chDragon(theme.dragon));
      chStage.knight.style.top = `${FEET - CH_CHARACTER.feet[1]}px`;
      chStage.el.append(chStage.knight);
      if (theme.crew) {
        chStage.knight.hidden = true;
        chStage.crew = chCrew(theme);
        chStage.el.append(chStage.crew.e);
        chStage.layers.find(({ l }) => l.id === theme.sea).e.before(chStage.crew.back);
      }
      box.hidden = layer.hidden = false;
      chSetState('walk');
      layer.parentNode.onpointerdown = chFingerDown; // a pull may begin anywhere, also beside the marks
      layer.parentNode.onpointermove = chFingerMoves;
      chFitStage();
      if (chStage.crew) chStage.crew.start(words);
      chStage.watch = new ResizeObserver(chFitStage);
      chStage.watch.observe(box);
      chStage.watch.observe(ground);
    } catch (error) {
      chGiveUp(error);
    }
  },
  // A new question is on the screen: the next thing comes. hard: 0 to 1, how hard it is in this lesson.
  // pace: how much faster than usual. along: how far one has come, where that changes on the way
  next: chSafely(async (hard = 0.5, { pace = 1, along } = {}) => {
    if (along !== undefined) chStage.where.along = along;
    chStage.pace = pace;
    const run = ++chStage.run;
    chClearOver();
    chStage.hurry = false;
    if (chStage.crew) {
      const { id, def } = chNextChallenge({ ...chStage.where, from: CH_MEETINGS, hard, recent: chStage.recent });
      chStage.recent = [id, ...chStage.recent].slice(0, 3);
      chStage.thing = { id, def, el: document.createElement('div'), x: 0, stop: 0, halt: 0, loose: true };
      chStage.box.dataset.meets = id;
      return chStage.crew.next(id, { pace });
    }
    chLook(1, 1200);
    chLeaveThing();
    chFitStage();
    chLift();
    const { id, def } = chNextChallenge({ ...chStage.where, hard, recent: chStage.recent }), el = chMakeThing(id, def);
    chStage.recent = [id, ...chStage.recent].slice(0, 3);
    const x = chStage.dist + chStage.width + AHEAD, stop = x - (chPlace() - chStage.shift) - def.room;
    chStage.thing = { id, def, el, x, stop, halt: stop - (def.ahead || (chStage.words ? def.runup : def.takeoff) || 0) };
    if (def.appears) chDo('away');
    chStage.el.insertBefore(el, chStage.knight);
    chDraw();
    chSetState('approach');
    chPose('walk');
    if (def.chase) {
      chChased(run);
      await chWait(chStage.quiet ? APPROACH_MS[0] : (STROLL_MS + NOTICE_MS + SPURT_MS) / pace);
      if (run === chStage.run) chSetState('wait');
      return;
    }
    chSettle();
    const going = chStage.going, { halt } = chStage.thing, ms = Math.max(APPROACH_MS[0], Math.min(APPROACH_MS[1], (halt - chStage.dist) * PACE_MS)) / pace;
    chStage.going = false;
    setTimeout(() => run === chStage.run && chAppear(), chStage.quiet ? 0 : ms * 0.6);
    if ((await chTravel(halt, ms, chSlowing(going ? 0.001 : 0.16), { gait: true })) && run === chStage.run) {
      chSetState('wait');
      chPose('idle');
    }
  }),
  // An encounter without a question: the learner's move at once, and now it counts. Says whether it was in time; then comes
  // result, with fought.
  fight: chSafely(async (pace) => {
    const { thing } = chStage, run = ++chStage.run;
    if (!thing) return false;
    if (chStage.crew) return chStage.crew.fight(run, pace);
    chAppear();
    chSetState('ready');
    await chCatchUp(false, thing.halt);
    if (!thing.def.chase) chPose('idle');
    const won = await chMove(run, pace);
    if (run === chStage.run && !won) chClearOver();
    return won;
  }),
  // Where every word is judged: a right one. left: how many are still to come. It does an equal part of what is left to do.
  word: chSafely(async (left, quick) => {
    const { thing } = chStage, was = thing.done || 0;
    thing.done = left ? was + (1 - was) / (left + 1) : 1;
    if (chStage.crew) return quick ? undefined : chStage.crew.word(thing.done);
    if (quick || chStage.quiet || thing.busy) return;
    thing.busy = chParts(thing);
    await thing.busy;
    thing.busy = null;
  }),
  // A question has been judged. Resolves when the next one may come. quick: for tests that play whole lessons.
  // lost: that was the last heart, so nobody gets up again (end comes next).
  // fought: the learner has made the move already
  // note: something will be shown afterwards, so it has to be over (pirate/play.js)
  // explain: shows what was wrong, and resolves when it has been read; without it there is Continue
  result: chSafely(async (res, { quick, explain, lost, fought, note } = {}) => {
    const { thing } = chStage;
    if (!thing) return;
    if (res.correct && thing.busy) await thing.busy; // the words have done it
    if (chStage.thing !== thing) return;
    const run = ++chStage.run, same = () => run === chStage.run;
    if (chStage.crew) {
      chStage.hurry = false;
      if (res.correct) {
        await chStage.crew.right(run, { quick, fought, note });
        if (same()) chCount(thing.def);
        return;
      }
      if (lost) chStage.felledBy = thing.def;
      const read = quick || lost || explain ? null : chStage.press().then(() => same() && chScene.hurry());
      return chStage.crew.wrong(run, { quick, lost, rest: () => (explain ? explain() : read) });
    }
    chAppear();
    chStage.hurry = !!quick;
    if (thing.def.chase) thing.stop = chStage.dist; // it is where it is
    if (res.correct) {
      if (!chStage.words && !fought) {
        chSetState('ready');
        await chCatchUp(quick, thing.halt);
        if (!same()) return;
        if (!thing.def.chase) chPose('idle');
        if (!quick) await chMove(run);
      } else if (!fought && thing.def.chase && !quick && !chStage.quiet) await chAway(run);
      if (!same()) return;
      chSetState('win');
      await chCatchUp(quick);
      if (!same()) return;
      if (!quick) {
        chLook(thing.def.zoom ? thing.def.zoom[0] : 1.34, 260);
        chFleeting('ar-say is-good', `<span lang="es">${thing.def.action[0]}</span>`, chPlace() + 24, 56, 800);
      }
      if (thing.def.chase && !quick && !chStage.quiet) await chCoast(run);
      else await chSteps(thing.def.win, run);
      if (!same()) return;
      chLook(1, 1200);
      chCount(thing.def);
      // on the move already: it goes on without a halt
      if (!thing.def.chase) chStage.going = !!thing.def.goes;
      if (!quick && !chStage.going) {
        chPose('idle'); // a moment to breathe
        await chWait(LAND_MS);
        if (same()) await chBreathe();
      }
      if (same()) chPose('walk');
      return;
    }
    chSetState('fail');
    chStage.move = null;
    // Continue is there at once. An explanation comes when it has all been seen, and a tap on the scene makes that sooner.
    if (lost) chStage.felledBy = thing.def;
    const read = quick || lost || explain ? null : chStage.press().then(() => same() && chScene.hurry());
    await chCatchUp(quick, thing.def.ahead ? thing.halt : thing.stop);
    if (same() && !quick) chLook(thing.def.zoom ? thing.def.zoom[1] : 1.12, 260);
    if (same() && !quick && !chStage.quiet && thing.def.shot && !fought) await chHit(same);
    if (same() && thing.def.ahead) {
      thing.loose = true; // it is where it is
      thing.stop = chStage.dist;
    }
    if (same() && !quick && !chStage.quiet && thing.def.chase) await chMaul(run);
    if (same()) await chSteps(thing.def.fail, run);
    if (!same() || lost) return;
    chLook(1.06, 500);
    // stays hurt while one reads, and only then gets up and walks on
    const { rest } = thing.def;
    chPose(rest);
    if (explain && !quick) {
      await chWait(AFTER_MS);
      if (same()) await explain();
    } else await read;
    if (!same() || quick) return;
    await chRise(run);
  }),
  end: chSafely(async (won, quick) => {
    const run = ++chStage.run;
    if (chStage.crew) return chStage.crew.end(won, quick, run);
    chLook(won ? 1.25 : 1.4, won ? 400 : 1100);
    chStage.hurry = !!quick;
    if (!won && !quick) await chRise(chStage.run); // up once more, but that was too much
    if (!chStage.box) return;
    chLift();
    chSetState(won ? 'cheer' : 'collapse');
    chPose(won ? 'cheer' : 'collapse');
    if (!quick) await chWait(won ? CHEER_MS : COLLAPSE_MS);
  }),
  // Whatever is moving gets there at once.
  // tap: a tap on the scene; right after a change it was still meant for the action itself
  hurry(tap) {
    if (chStage.crew && chStage.state === 'win') return; // the taps are still meant for what one does there
    if (!['win', 'fail', 'cheer', 'collapse'].includes(chStage.state) || (tap && performance.now() - chStage.since < 350)) return;
    chStage.hurry = true;
    [...chStage.ends].forEach((end) => end());
    if (chStage.crew) chStage.crew.hurry();
  },
  stop() {
    if (!chStage.box) return;
    chStage.run++;
    chClearOver();
    chStage.layer.parentNode.onpointerdown = chStage.layer.parentNode.onpointermove = null;
    [...chStage.ends].forEach((end) => end());
    cancelAnimationFrame(chStage.frame);
    if (chStage.watch) chStage.watch.disconnect();
    chStage.box.hidden = chStage.layer.hidden = true;
    if (chStage.crew) chStage.crew.stop();
    chStage.box.innerHTML = '';
    delete chStage.box.dataset.state;
    delete chStage.box.dataset.meets;
    Object.assign(chStage, { box: null, crew: null, el: null, watch: null, thing: null, passed: [], move: null, frame: 0, knight: null, layers: [], state: 'stopped' });
  },
};
