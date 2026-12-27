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
import { CH_CHARACTER, chMakeCharacter } from './character.js';
import { CH_ARROW, CH_SHOTS, CH_SIGNS, CH_STONE, chKindOf, chNextChallenge } from './challenges.js';
import { CH_STAGE, chLayerImage, chThemeOf } from './themes.js';
import { CH_WORDS } from './words.js';

const APPROACH_MS = 2700, AHEAD = 120, RUSH_MS = 320, LAND_MS = 200, COAST_MS = 1300, CHEER_MS = 1100, COLLAPSE_MS = 1500, AFTER_MS = 600, RISE_MS = 650, STEADY = 0.42; // AHEAD: how far out of sight things start; STEADY: how much of the approach is at full speed
const FEET = 127; // where the road is walked on

// dist: how far the world has moved by. thing: what stands in the way now. ends: running steps, to end them early. shift: how far the character is ahead of where they belong
const chStage = { box: null, el: null, cam: null, layer: null, act: null, k: 1, sky: 0, zoom: 1, since: 0, marks: new Set(), leave: null, ground: null, width: 0, shift: 0, watch: null, state: 'stopped', dist: 0, thing: null, passed: [], beaten: {}, felledBy: null, last: '', world: '', press: null, run: 0, move: null, frame: 0, ends: new Set(), layers: [], knight: null };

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
  const ms = quick ? 0 : Math.max(RUSH_MS, Math.min(1100, far * 7));
  if (!quick && far > 40) chPose('run');
  await chTravel(to, ms, chFrom(Math.min(2.8, (chStage.speed * ms) / far)));
}
const chEven = (u) => u;
const chPlace = () => chStage.shift + Math.max(chStage.width * 0.25, chStage.width / 2 - 70); // where the character stands: on the left, on a wide screen left of the middle

function chSetState(state) {
  chStage.state = state;
  chStage.since = performance.now();
  chStage.box.dataset.state = state;
}
// Changes something, and lets every part glide from where it is now into what it does next, also from one animation into another.
function chBlend(parts, ms, change) {
  if (chStage.quiet || chStage.hurry) return change();
  const was = [...parts].map((e) => { const s = getComputedStyle(e); return [e, { transform: s.transform, transformOrigin: s.transformOrigin }]; });
  change();
  was.forEach(([e, from]) => {
    if (e.chGlide) e.chGlide.cancel();
    e.chGlide = e.animate([from, {}], { duration: ms, easing: 'ease-out' }); // to nothing: to whatever the style says by then
  });
}
const GLIDE = { attack: 90, parry: 70, hurt: 130, jump: 150, dash: 130, stumble: 130, fall: 180, lying: 450, spent: 450, kneel: 450, rise: 550, collapse: 200 }, GLIDE_MS = 240;
function chPose(pose) {
  const { knight } = chStage;
  if (knight.dataset.pose !== pose) chBlend(knight.querySelectorAll('g'), GLIDE[pose] || GLIDE_MS, () => (knight.dataset.pose = pose));
}
// What stands in the way does something else.
function chDo(it, again) {
  const { el } = chStage.thing;
  if (el.dataset.it === it && !again) return;
  chBlend(el.querySelectorAll('svg, [class^="t-"]'), 130, () => {
    if (again) { el.dataset.it = ''; void el.offsetWidth; }
    el.dataset.it = it;
  });
}
function chDraw() {
  const { dist, thing, layers } = chStage, now = performance.now(), dt = now - chStage.drawn;
  if (dt > 4) Object.assign(chStage, { speed: dt < 80 ? Math.max(0, (dist - chStage.was) / dt) : 0, was: dist, drawn: now });
  layers.forEach(({ e, l }) => (e.style.transform = `translateX(${-((dist * l.speed) % l.w)}px)`));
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
  // the steps grow slower with the world
  if (m.pace) {
    const pace = u < STEADY ? 1 : Math.max(0.35, Math.round((1 - (u - STEADY) / (1 - STEADY)) * 5) / 5);
    if (pace !== m.paced) chStage.knight.getAnimations({ subtree: true }).forEach((a) => (a.playbackRate = pace));
    m.paced = pace;
  }
  if (u < 1) chStage.frame = requestAnimationFrame(chTick);
}
// Waits, but not longer than until somebody is in a hurry.
const chWait = (ms) => new Promise((done) => {
  const end = () => { clearTimeout(timer); chStage.ends.delete(end); done(); };
  const timer = setTimeout(end, ms);
  chStage.ends.add(end);
});
// Moves the world by so much. Resolves when it is there.
async function chTravel(to, ms, ease, pace) {
  const move = (chStage.move = { from: chStage.dist, to, ms, ease, pace, since: performance.now() });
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
  const { thing, knight } = chStage, across = thing.def.room + thing.def.size[0] + thing.def.past;
  for (const s of steps) {
    if (run !== chStage.run) return;
    chPose(s.pose);
    if (s.it) chDo(s.it);
    if (s.buzz && !chStage.hurry) chImpact(s.buzz);
    const y = s.y || [0], ms = chStage.hurry ? 0 : s.ms;
    if (ms && !chStage.quiet) {
      const up = knight.animate(y.map((v) => ({ transform: `translateY(${v}px)` })), { duration: ms, easing: 'linear', fill: 'forwards' });
      await Promise.all([chTravel(thing.stop + across * s.to, ms, chEven), chWait(ms)]);
      up.cancel();
    } else {
      await chTravel(thing.stop + across * s.to, 0, chEven);
      if (ms) await chWait(Math.min(ms, 350)); // without motion: the poses, one after the other
    }
    if (run !== chStage.run) return;
    knight.style.transform = `translateY(${y[y.length - 1]}px)`;
    if (s.land && !chStage.hurry) chImpact('hit');
  }
}
// The stage keeps its own measure and is made bigger or smaller as a whole.
function chFitStage() {
  const { box, el, ground } = chStage, w = box.clientWidth, sky = ground.getBoundingClientRect().top - box.getBoundingClientRect().top;
  if (!w || sky <= 0) return;
  // as big as the sky allows, with room to see what is coming
  const k = Math.min(w / 185, sky * 0.0071, 2.6);
  chStage.width = w / k;
  Object.assign(chStage, { k, sky });
  ground.style.setProperty('--hole', `${CH_STAGE.hole * k}px`); // the words begin below it
  el.style.width = `${chStage.width}px`;
  el.style.transform = `translateY(${sky - CH_STAGE.grass * k}px) scale(${k})`;
  chStage.knight.style.left = `${chPlace() - CH_CHARACTER.feet[0]}px`;
  // a phone that is turned: what stands in the way stays where it was before the character
  const { thing } = chStage;
  if (thing && !thing.loose) {
    thing.x = thing.stop + chPlace() + thing.def.room;
    chDraw();
  }
  chAim(); // the zoom itself goes on as it was
  chStage.marks.forEach((m) => m.lay());
}
// ---- the camera, and what lies over the scene ----
// Where the camera looks when it comes nearer: between the character and what is in the way, along the road, so that the road
// stays where it is.
const chMiddle = () => (chPlace() + 22) * chStage.k;
const chAim = () => (chStage.cam.style.transformOrigin = `${chMiddle()}px ${chStage.sky}px`);
function chLook(zoom, ms) {
  const { cam } = chStage;
  // out again more gently than in; one that is on its way already is left alone
  if (zoom === chStage.zoom && ms) return;
  cam.style.transition = ms ? `transform ${ms}ms ${zoom < chStage.zoom ? 'ease-in-out' : 'cubic-bezier(0.3, 0, 0.2, 1)'}` : 'none';
  chStage.zoom = chStage.quiet ? 1 : zoom;
  chAim();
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
const LEAD = 8, STROLL_MS = 1100, NOTICE_MS = 550, SPURT_MS = 1500;
async function chChased(run) {
  const { thing } = chStage;
  let t = 0, paced = 0;
  thing.loose = true;
  thing.lead = chPlace() + 30;
  thing.el.dataset.it = 'chase';
  if (chStage.quiet) return chRun(1000, LEAD, 0);
  chRun(0, thing.lead, 0);
  await chLoop((dt) => {
    if (run !== chStage.run) return false;
    t += dt;
    if (thing.done) t = Math.max(t, STROLL_MS + NOTICE_MS + SPURT_MS); // there is a word already: off they run
    const u = Math.max(0, Math.min(1, (t - STROLL_MS - NOTICE_MS) / SPURT_MS)), hard = u * u * (3 - 2 * u);
    if (t < STROLL_MS) chRun(dt, thing.lead, 0.065, 0);
    else if (!u) {
      chPose('notice');
      chRun(dt, thing.lead, 0, 0);
    } else {
      chPose('run');
      const pace = 0.5 + Math.round(hard * 4) / 8;
      if (pace !== paced) chStage.knight.getAnimations({ subtree: true }).forEach((a) => (a.playbackRate = pace));
      paced = pace;
      // every right word is a lead
      const lead = LEAD + (chFar() - LEAD) * (thing.done || 0);
      chRun(dt, thing.lead + (lead - thing.lead) * Math.min(1, dt * 0.0035 * hard), 0.03 + 0.11 * hard, hard);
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
  chRun(dt, thing.lead + (chFar() + 8 - thing.lead) * Math.min(1, dt * 0.005), 0.17);
  return true;
});
// A wrong answer: it catches up.
const chCaught = (run) => chLoop((dt) => {
  if (run !== chStage.run || chStage.hurry) return false;
  chRun(dt, chStage.thing.lead - dt * 0.09 - Math.max(0, chStage.thing.lead) * dt * 0.006, 0.12);
  return chStage.thing.lead > -16;
});
// Got away: slower and slower, back to a walk and to where the character belongs.
async function chCoast(run) {
  let t = 0;
  chDo('left');
  await chLoop((dt) => {
    if (run !== chStage.run || chStage.hurry || t >= COAST_MS) return false;
    t += dt;
    const u = chGently(Math.min(1, t / COAST_MS));
    if (u > 0.7) chPose('walk');
    chStage.dist += dt * (0.17 - 0.05 * u);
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
      const { k, sky, zoom, box } = chStage, x0 = chMiddle(), x = x0 + ((chPlace() + du) * k - x0) * zoom, y = sky + (v - CH_STAGE.grass) * k * zoom, half = (e.offsetWidth || 60) / 2;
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
// Something flies from one place to another. up: how high its arc is. each: called in every picture; false ends it.
async function chFly(name, html, u, to, v, ms, here, each, up = 0) {
  const e = document.createElement('div'), since = performance.now();
  e.className = name;
  e.innerHTML = html;
  const mark = chOver(e, u, v);
  for (let q = 0; q < 1 && here(); q = (performance.now() - since) / ms) {
    mark.to(u + (to - u) * q, v - up * 4 * q * (1 - q));
    if (each && each(q) === false) break;
    await chFrame();
  }
  mark.away();
}
// What was let go at the first word, and comes nearer with the next ones (chStage.air): to(u, ms) moves it.
function chHang(u) {
  const [draw, size, name, v] = CH_SHOTS[chStage.thing.def.shot], e = document.createElement('div');
  e.className = `${name} is-near`;
  e.innerHTML = chPicture(draw, size);
  const mark = chOver(e, u, v), air = {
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
// After a wrong answer: what it shoots, or has shot already, hits.
async function chHit(same) {
  const { thing, air } = chStage, shot = CH_SHOTS[thing.def.shot], to = chPlace() + 12;
  if (!shot) return;
  if (air) {
    await air.to(to, 200);
    return chLand();
  }
  chDo('shot');
  const u = chPlace() + thing.def.room + thing.stop - chStage.dist;
  await chFly(shot[2], chPicture(shot[0], shot[1]), u, to, shot[3], 300, same);
}
// What an action (actions.js) or a word (words.js) may do.
function chMakeMove(run, gone) {
  const { thing, knight } = chStage, here = () => run === chStage.run && !!chStage.box;
  const only = (f) => (...args) => (here() ? f(...args) : undefined);
  return {
    def: thing.def, at: thing.stop, gone,
    x: () => chPlace() + thing.def.room,
    // so that the same one can start again
    pose: only((pose, calm) => { chPose(pose); if (!calm) void knight.offsetWidth; }),
    it: only((it) => chDo(it, true)),
    buzz: only((kind) => Haptics[kind]()),
    say: only((key) => { Haptics.error(); chFleeting('ar-say', chs(key), chPlace() - 4, 64, 700); }),
    spark: only((u, v, turn) => { Haptics.hit(); chFleeting('ar-spark', '<i></i>', u, v, 260).style.setProperty('--turn', `${turn}deg`); }),
    punch: only(chJolt),
    walk: (to, ms) => (here() ? chTravel(to, ms, chEven) : Promise.resolve()),
    frame: chFrame,
    hop: only((y, ms) => { knight.animate(y.map((v) => ({ transform: `translateY(${v}px)` })), { duration: ms, easing: 'ease-in-out' }); knight.style.transform = `translateY(${y[y.length - 1]}px)`; }),
    // an arrow goes back to where it came from
    async back(u, to, v) {
      if (!here()) return;
      Haptics.blow();
      chFleeting('ar-spark', '<i></i>', u, v, 260).style.setProperty('--turn', '-60deg');
      await chFly('ar-back', chPicture(CH_ARROW, [28, 8]), u, to, v, 140 + (to - u) * 3, here);
    },
    arrow: (u, to, v, ms, each) => chFly('ar-arrow', chPicture(CH_ARROW, [28, 8]), u, to, v, ms, here, each),
    // a stone comes flying
    shoot: (u, to, v, ms, each) => chFly('ar-stone', chPicture(CH_STONE, [4, 4]), u, to, v, ms, here, each, 12 + ms / 80),
    clink: only((u, v) => {
      Haptics.hit();
      chFleeting('ar-spark is-small', '<i></i>', u, v, 220).style.setProperty('--turn', '-70deg');
      chFleeting('ar-stone is-off', chPicture(CH_STONE, [4, 4]), u, v, 420);
    }),
    // fire from so far away bursts on the shield
    fire: (far, ms) => { const [draw, size, name, v] = CH_SHOTS.fire; return chFly(name, chPicture(draw, size), chPlace() + thing.def.room + far - 4, chPlace() + 17, v, ms, here); },
    burst: only(() => { Haptics.hit(); chFleeting('ar-burst', '<i></i>', chPlace() + 16, 105, 260); }),
    go: only((to) => { chStage.dist = to; chDraw(); }),
    aim: only(chHang), air: () => chStage.air && chStage.air.to, land: only(chLand),
    // it runs after them: so much further, and so far behind
    // for what runs after them: how far behind it is, how far is out of sight, and on they run
    lead: () => thing.lead,
    nearer: () => chLoop((dt) => here() && thing.lead > LEAD + 12 && (chRun(dt, thing.lead + (LEAD - thing.lead) * Math.min(1, dt * 0.007), 0.14), true)),
    far: chFar,
    chase: only((dt, lead) => { chRun(dt, lead, 0.17); thing.stop = chStage.dist; }),
    rest: (ms) => new Promise((f) => setTimeout(f, ms)),
    stop: only(() => { chStage.move = null; }),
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
        Haptics.press(); // what the press does may have a stronger one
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
// A finger that is pulled through the cuts.
function chSwipe(ev) {
  if (!ev.buttons && ev.pointerType === 'mouse') return;
  const e = document.elementFromPoint(ev.clientX, ev.clientY), b = e && e.closest('.ar-tap.is-swipe');
  if (b) b.chHit();
}
// The learner's move, from the first button to the last.
async function chMove(run) {
  const { thing } = chStage;
  let leave;
  const gone = new Promise((f) => (leave = f));
  chStage.leave = leave;
  chStage.act({ hint: thing.def.hint || 'goOn', fire: () => chStage.fire && chStage.fire() });
  chLook(1.22, 420);
  try {
    await chAction(chMakeMove(run, gone), chStage.quiet);
  } finally {
    chStage.fire = chStage.leave = null;
    if (run === chStage.run) chStage.act(null);
  }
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
// Something in here went wrong: the lesson goes on without a picture.
function chGiveUp(error) {
  console.error('arcade', error);
  chScene.stop();
}
const chSafely = (fn) => async (...args) => {
  if (!chStage.box) return;
  try {
    await fn(...args);
  } catch (error) {
    chGiveUp(error);
  }
};

const chCount = (def) => (chStage.beaten[def.key] = { def, n: (chStage.beaten[def.key] || { n: 0 }).n + 1 });
const chPicture = (draw, size) => `<svg viewBox="0 0 ${size.join(' ')}" shape-rendering="crispEdges" aria-hidden="true">${draw}</svg>`;
const chIcon = (def) => (def.icon ? chPicture(def.icon, [36, 32]) : chPicture(def.draw, def.view || def.size));

export const chScene = {
  // For the summary: what was got past, how often, and what was too much. As it was when the scene was last there.
  tale: () => ({
    beaten: Object.values(chStage.beaten).map(({ def, n }) => ({ n, name: def.name, picture: chIcon(def) })),
    felledBy: chStage.felledBy && chStage.felledBy.name,
  }),
  on: () => !!chStage.box,
  state: () => chStage.state,
  // press(): Continue on the button; resolves when it is pressed
  // act({ hint, fire }): the learner's move has begun; fire is what the Enter key does. act(null): it is over
  // layer: an element over everything, for what can be touched in the scene
  // ground: the element that lies in the ground; the scene has its road along the top of it
  // words: every word is judged, and tells the scene (word)
  start(box, { world, press, act, ground, layer, pad, words }) {
    chScene.stop();
    try {
      const theme = chThemeOf(world);
      box.innerHTML = `<div class="ar-cam"><div class="ar-stage">${theme.layers.map(() => '<div class="ar-layer"></div>').join('')}</div></div>`;
      box.style.background = theme.sky;
      Object.assign(chStage, { box, cam: box.firstChild, el: box.firstChild.firstChild, ground, layer, pad, words, air: null, world, press, act, going: false, speed: 0, was: 0, drawn: 0, zoom: 1, shift: 0, dist: 0, last: '', passed: [], beaten: {}, felledBy: null, hurry: false, quiet: chReduced(), knight: chMakeCharacter() });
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
        return { e, l };
      });
      chStage.knight.style.top = `${FEET - CH_CHARACTER.feet[1]}px`;
      chStage.el.append(chStage.knight);
      box.hidden = layer.hidden = false;
      chSetState('walk');
      layer.onpointermove = chSwipe;
      chStage.watch = new ResizeObserver(chFitStage);
      chStage.watch.observe(box);
      chStage.watch.observe(ground);
    } catch (error) {
      chGiveUp(error);
    }
  },
  // A new question is on the screen: the next thing comes. hard: 0 to 1, how hard it is in this lesson.
  next: chSafely(async (hard = 0.5) => {
    const run = ++chStage.run;
    chClearOver();
    chLook(1, 1200);
    chLeaveThing();
    chFitStage();
    chStage.hurry = false;
    chStage.knight.style.transform = '';
    const id = chNextChallenge(chStage.world, chStage.last), def = chKindOf(id, hard), el = document.createElement('div');
    chStage.last = id;
    el.className = 'ar-thing';
    el.dataset.thing = id;
    el.dataset.kind = def.key;
    el.style.cssText = `top:${def.top}px;width:${def.size[0]}px;height:${def.size[1]}px`;
    el.innerHTML = chPicture(def.draw, def.view || def.size);
    const x = chStage.dist + chStage.width + AHEAD, stop = x - (chPlace() - chStage.shift) - def.room;
    chStage.thing = { id, def, el, x, stop, halt: stop - (def.ahead || (chStage.words && def.runup) || 0) };
    if (def.appears) el.dataset.it = 'away';
    chStage.el.insertBefore(el, chStage.knight);
    chDraw();
    chSetState('approach');
    chPose('walk');
    if (def.chase) {
      chChased(run);
      await chWait(chStage.quiet ? APPROACH_MS : STROLL_MS + NOTICE_MS + SPURT_MS);
      if (run === chStage.run) chSetState('wait');
      return;
    }
    chSettle();
    const going = chStage.going, { halt } = chStage.thing, ms = APPROACH_MS * Math.max(1, (halt - chStage.dist) / 260);
    chStage.going = false;
    setTimeout(() => run === chStage.run && chAppear(), chStage.quiet ? 0 : ms * 0.6);
    if ((await chTravel(halt, ms, chSlowing(going ? 0.001 : 0.16), true)) && run === chStage.run) {
      chSetState('wait');
      chPose('idle');
    }
  }),
  // Where every word is judged: a right one. left: how many are still to come. It does an equal part of what is left to do.
  word: chSafely(async (left, quick) => {
    const { thing } = chStage, was = thing.done || 0;
    thing.done = left ? was + (1 - was) / (left + 1) : 1;
    if (quick || chStage.quiet || thing.busy) return;
    thing.busy = chParts(thing);
    await thing.busy;
    thing.busy = null;
  }),
  // A question has been judged. Resolves when the next one may come. quick: for tests that play whole lessons.
  // lost: that was the last heart, so nobody gets up again (end comes next).
  // explain: shows what was wrong, and resolves when it has been read; without it there is Continue
  result: chSafely(async (res, { quick, explain, lost } = {}) => {
    const { thing } = chStage;
    if (!thing) return;
    if (res.correct && thing.busy) await thing.busy; // the words have done it
    if (chStage.thing !== thing) return;
    const run = ++chStage.run, same = () => run === chStage.run;
    chAppear();
    chStage.hurry = !!quick;
    if (thing.def.chase) thing.stop = chStage.dist; // it is where it is
    if (res.correct) {
      if (!chStage.words) {
        chSetState('ready');
        await chCatchUp(quick, thing.halt);
        if (!same()) return;
        if (!thing.def.chase) chPose('idle');
        if (!quick) await chMove(run);
      } else if (thing.def.chase && !quick && !chStage.quiet) await chAway(run);
      if (same() && (thing.def.ahead || chStage.words)) await chCatchUp(quick);
      if (!same()) return;
      chSetState('win');
      if (!quick) {
        chLook(1.34, 260);
        chFleeting('ar-say is-good', `<span lang="es">${thing.def.action[0]}</span>`, chPlace() + 24, 56, 800);
      }
      if (thing.def.chase && !quick && !chStage.quiet) await chCoast(run);
      else await chSteps(thing.def.win, run);
      if (!same()) return;
      chLook(1, 1200);
      chCount(thing.def);
      // on the move already: it goes on without a halt
      if (!thing.def.chase) chStage.going = thing.def.win[thing.def.win.length - 1].to === 1;
      if (!quick && !chStage.going) {
        chPose('idle'); // a moment to breathe
        await chWait(LAND_MS);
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
    if (same() && !quick) chLook(1.2, 260);
    if (same() && !quick && !chStage.quiet && thing.def.shot) await chHit(same);
    if (same() && thing.def.ahead) {
      thing.loose = true; // it is where it is
      thing.stop = chStage.dist;
    }
    if (same() && !quick && !chStage.quiet && thing.def.chase) {
      await chCaught(run);
      if (same()) thing.stop = chStage.dist;
    }
    if (same()) await chSteps(thing.def.fail, run);
    if (!same() || lost) return;
    chLook(1.1, 500);
    // stays hurt while one reads, and only then gets up and walks on
    const { rest } = thing.def;
    chPose(rest || 'recover');
    if (explain && !quick) {
      await chWait(AFTER_MS);
      if (same()) await explain();
    } else await read;
    if (!same() || quick || !rest) return;
    chStage.hurry = false; // that was for the fall
    chPose('rise');
    chLook(1, RISE_MS);
    await chWait(RISE_MS);
  }),
  end: chSafely(async (won, quick) => {
    chStage.run++;
    chLook(won ? 1.25 : 1.4, won ? 400 : 1100);
    chSetState(won ? 'cheer' : 'collapse');
    chPose(won ? 'cheer' : 'collapse');
    chStage.hurry = !!quick;
    if (!quick) await chWait(won ? CHEER_MS : COLLAPSE_MS);
  }),
  // Whatever is moving gets there at once.
  // tap: a tap on the scene; right after a change it was still meant for the action itself
  hurry(tap) {
    if (!['win', 'fail', 'cheer', 'collapse'].includes(chStage.state) || (tap && performance.now() - chStage.since < 350)) return;
    chStage.hurry = true;
    [...chStage.ends].forEach((end) => end());
  },
  stop() {
    if (!chStage.box) return;
    chStage.run++;
    chClearOver();
    chStage.layer.onpointermove = null;
    [...chStage.ends].forEach((end) => end());
    cancelAnimationFrame(chStage.frame);
    if (chStage.watch) chStage.watch.disconnect();
    chStage.box.hidden = chStage.layer.hidden = true;
    chStage.box.innerHTML = '';
    delete chStage.box.dataset.state;
    Object.assign(chStage, { box: null, el: null, watch: null, thing: null, passed: [], move: null, frame: 0, knight: null, layers: [], state: 'stopped' });
  },
};
