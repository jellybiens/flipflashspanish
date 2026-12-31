// Who walks through the arcade lessons: a man or a woman, in the clothes they chose (outfits.js). Everything outside this file only knows the names of the poses, so
// another character can take over: a sheet with the same moves, made by _sprites/make/pack.py.

import { chHeroSheet } from './outfits.js';
import { chFigure, chIdle, chLasts, chLoadSheet, chMoves } from './sprites.js';
import { CH_SHEETS } from './sprite-data.js';

export const CH_CHARACTER = { width: 40, height: 68, feet: [20, 68] };

const HOP = [0, 8, 12, 8, 0]; // how high the hop of the cheer is, in pixels
// once: the moves it begins with; then: what goes round after that (standing still and breathing, if nothing is said); steps: goes with the way, so many units a picture;
// lead: the first pictures of that, for who stood still before, and into: with which picture the rest comes round then (only the outfits from the rig have them)
const CH_DOES = {
  idle: { then: ['idle'], still: 0 },
  walk: { steps: 1.6277, then: ['walk'] },
  run: { steps: 3.5165, then: ['run'], lead: 'start', into: 7 },
  march: { steps: 2.2363, then: ['march'] },
  jump: { once: ['jump'], still: 4 },
  // the jump that falls short: off the ground, against the far edge, hanging there, and up
  fall: { once: [(m) => m.jump.slice(0, 4), 'fall'], stay: true, still: 5 },
  sunk: { once: ['edge'], then: ['hang'] },
  hang: { then: ['hang'] },
  climb: { once: ['climb'], stay: true },
  dash: { once: ['dash'], still: 3 },
  attack: { once: ['one'], still: 3 },
  attack2: { once: ['two'], still: 3 },
  ready: { then: ['ready'] }, // the sword is held for the next blow
  guard: { once: ['raise'], then: ['hold'] },
  cover: { once: ['raise'], then: ['hold'] },
  shielded: { once: ['hit'], then: ['hold'] },
  parry: { once: [(m) => m.parry.slice(1)], still: 1 },
  stumble: { once: [(m) => m.beaten.slice(0, 2)] },
  notice: { once: ['look'], still: 2 },
  hurt: { once: ['hurt'], then: ['dazed'] },
  // on the back, kicking at what has the boots
  kick: { then: [(m) => [[m.hurt[3][0], 190], [m.hurt[4][0], 80], [m.hurt[3][0], 240], [m.hurt[4][0], 70]]] },
  lying: { then: ['dazed'] },
  rise: { once: ['up'] },
  cheer: { then: [(m) => [...m.hop, ...m.hop].map(([f, ms], i) => [f, ms, HOP[i % 5]]), 'wave', 'wave', 'wave'] },
  collapse: { once: ['beaten'], then: ['breath'] },
};
// what one hears as a pose begins (noises.js); the feet are heard by the way: how far it is from one step to the next
const NOISES = { jump: 'jump', fall: 'fall', sunk: 'hurt', climb: 'climb', dash: 'dash', attack: 'sword', parry: 'parry', stumble: 'stumble', hurt: 'hurt', rise: 'rise', cheer: 'cheer', collapse: 'collapse' };
const FEET = { walk: 'step', run: 'run', march: 'march' };
const SHIELD = ['guard', 'cover', 'shielded', 'march'];
export const chPoseNoise = (pose, before) => (SHIELD.includes(pose) && !SHIELD.includes(before) ? 'shield-up' : NOISES[pose]);
export const chFeet = (pose) => FEET[pose] && { noise: FEET[pose], every: (stepOf(chWho(), pose) * chMoves(chWho(), pose).length) / 2 };
export const CH_POSES = Object.keys(CH_DOES);
export const chWho = () => chHeroSheet();
// how far a picture of a move takes one; an outfit that walks in its own way has it in its sheet
const stepOf = (sheet, move) => (CH_SHEETS[sheet].steps || {})[move] || CH_DOES[move].steps;

// way(): how far the world has moved; the feet go with it
export function chMakeCharacter(pose = 'idle', way = () => 0) {
  const e = document.createElement('div'), up = document.createElement('div'), sheet = chWho(), fig = chFigure(sheet);
  e.className = 'ar-knight';
  up.className = 'ar-lift';
  up.append(fig.e);
  e.append(up);
  const list = (names) => chMoves(sheet, ...names.map((n) => (typeof n === 'function' ? n(chMoves.of(sheet)) : n)));
  let blow = 0;
  e.chPose = (name) => {
    const up = SHIELD.includes(e.dataset.pose) && name === 'cover'; // the shield is up already
    const stood = ['idle', 'ready', 'notice'].includes(e.dataset.pose);
    e.dataset.pose = name;
    const d = CH_DOES[name === 'attack' && blow++ % 2 ? 'attack2' : name] || CH_DOES.idle;
    const lead = d.lead && stood && chMoves.of(sheet)[d.lead];
    fig.play(d.once && !up ? list(d.once) : [], { then: d.stay ? null : d.then && d.then[0] !== 'idle' ? list(d.then) : chIdle(sheet), still: d.still, steps: d.steps && { size: stepOf(sheet, name), at: way }, ...(lead && { lead, into: d.into }) });
  };
  e.chUp = up;
  e.chPose(pose);
  return e;
}
export const chLoadCharacter = () => chLoadSheet(chWho());
export const chPoseLasts = (...moves) => chLasts(chMoves(chWho(), ...moves));
