// What stands in the way, as data. A new one needs nothing but an entry here, and its sheet (sprites.js).
//   worlds   where it may come; none: everywhere
//   most     how far along the road of a world it is at home: 0 at its first lesson, 1 at its boss; none: everywhere alike (mix.js)
//   never    places of the map (themes.js) where it does not come
//   name     what it was, for the summary: English, Spanish
//   action   what is called out: Spanish, English
//   sign     the drawing on the button for it, 16 by 16; the word is only said to who cannot see it
//   play     what one does after a right answer (actions.js); none: one press. hint: the text that says it
//   size     width and height of what one sees of it; it stands on the road
//   figures  who is there: the sheet of each, and how far from its middle
//   does     what they do in each state (data-it), see things.js
//   icon     the sheet and the move that stand for it in the summary
//   room     how far before it the character stops
//   ahead    how much further before it the character stops at first, and walks up to it in the action
//   takeoff  so far before it one stops where the action comes after the answer: the run-up starts there
//   runup    the same, only where every word is judged: each right one is a part of the way
//   shot     what flies from it after a wrong answer: CH_SHOTS
//   appears  it is not there until the character stops
//   past     chased only: how far behind the character it is
//   kinds    several of it, from easy to hard: each has what is its own (cuts: how many the slashes are)
//   win, fail, up  what happens, step after step; up: how one gets out of it again when one has read
//     pose   of the character; it: the state of the thing itself
//     buzz   what is felt as it begins (services/haptics.js); land: and a hit as it ends
//     to     how far on by the end of the step, in units from where one stopped; ms: how long
//     way    how much of that at a time (0 to 1); high: how far up; off: how far from the usual place
//   rest     the pose while one reads what was wrong
//   hear     what one hears of it (noises.js), by what it does; here: when one stands before it. voice: how high, 2 is an octave up
//     hear   of a step: in place of that
//   zoom     how near the camera comes for the win, the fail and the learner's move, where that is not as usual: one jumps high, or they are many
//   goes     after the win one walks on without a halt

const chRects = (list) => list.map(([fill, ...boxes]) => boxes.map((b) => { const [x, y, w, h] = b.split(' '); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`; }).join('')).join('');

// Signs in blocks, in the colour of the button's ink.
const chSign = (...boxes) => chRects([['currentColor', ...boxes]]);

// ... or drawn letter by letter: a line for each row
const CH_INKS = { k: '#2a1a10', w: '#fff6e6', s: '#e3c9a6', b: '#a8683a', y: '#e8bd74', o: '#a8743c' };
const chArt = (rows) => rows.trim().split('\n').flatMap((row, y) => [...row.matchAll(/([a-z])\1*/g)].map((m) => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1" fill="${CH_INKS[m[1]]}"/>`)).join('');

export const CH_SIGNS = {
  run: chSign('7 1 5 7', '7 8 8 3', '6 11 10 3', '0 3 5 2', '1 7 4 2', '0 11 4 2'),
  // a shield, and the marks of its swipe
  swipe: chSign('6 1 10 7', '7 8 8 3', '8 11 6 2', '10 13 2 2', '0 3 4 2', '1 7 4 2', '0 11 5 2'),
  shield: chSign('1 1 14 6', '2 7 12 3', '4 10 8 2', '6 12 4 2'),
  up: chSign('7 0 2 2', '5 2 6 2', '3 4 10 2', '6 6 4 5', '0 13 5 3', '11 13 5 3'),
  // two blades that cross
  clash: chSign('1 1 3 2', '3 3 3 2', '5 5 3 2', '7 7 3 2', '9 9 3 2', '11 11 4 3', '12 1 3 2', '10 3 3 2', '8 5 3 2', '5 9 3 2', '3 11 3 3'),
  back: chSign('6 1 3 2', '4 3 4 2', '2 5 4 2', '0 7 16 3', '2 10 4 2', '4 12 4 2', '6 14 3 2'),
  dash: chSign('1 2 3 2', '3 4 3 2', '5 6 3 4', '3 10 3 2', '1 12 3 2', '8 2 3 2', '10 4 3 2', '12 6 3 4', '10 10 3 2', '8 12 3 2'),
  // a hand that taps, with the tip of its finger at 5, 0
  hand: chRects([['#2a1a10', '3 0 4 9', '1 7 13 7', '2 14 11 3', '7 4 3 4', '10 5 3 3', '13 6 2 6'], ['#fff6e6', '4 1 2 9', '7 5 2 4', '10 6 2 3', '2 8 11 5', '3 13 9 3'], ['#e3c9a6', '3 14 9 2', '6 8 1 3', '9 8 1 3']]),
  sight: chSign('7 0 2 5', '7 11 2 5', '0 7 5 2', '11 7 5 2', '4 3 8 1', '4 12 8 1', '3 4 1 8', '12 4 1 8', '7 7 2 2'),
  ears: chSign('4 2 8 2', '3 4 10 7', '5 11 6 3', '0 5 3 5', '13 5 3 5', '1 10 2 3', '13 10 2 3'),
  // a fist round a rope
  rope: chArt(`
......kyok......
......koyk......
......kyok......
..kkkkkkkkkk....
.kwwwwwwwwwwkk..
.kwwwwwwwwwwwwk.
.kkkkkkkkwwwwwk.
.kwwwwwwwkwwwsk.
.kkkkkkkkkwwwsk.
.kwwwwwwwkwwwsk.
.kkkkkkkkwwwssk.
..kwwwwwkwwssk..
..kkkkkkkkkkk...
......koyk......
......kyok......
......koyk......`),
  // a boot that comes down, and one that kicks
  stamp: chArt(`
....kkkkkkk.....
.k..kwwwwwk...k.
.k..kkkkkkk...k.
.k..kbbbbbk...k.
.k..kbbbbbk...k.
....kbbbbbk.....
....kbbbbbkkkk..
....kbbbbbbbbbk.
....kbbbbbbbbbk.
....kkkkkkkkkkk.
....kwwwwwwwwwk.
....kkkkkkkkkkk.
................
.kk...k...k..kk.
...k..k...k.k...
................`),
  kick: chArt(`
................
...kkkkkkk......
...kwwwwwk....k.
...kkkkkkk...k..
kk.kbbbbbk......
...kbbbbbk......
...kbbbbbkkkk...
kk.kbbbbbbbbbk.k
...kbbbbbbbbbk.k
...kkkkkkkkkkk..
kk.kwwwwwwwwwk..
...kkkkkkkkkkk..
.............k..
..............k.
................
................`),
  cracker: chSign('3 1 10 1', '2 2 12 12', '3 14 10 1'),
  cut: chSign('12 0 4 2', '10 2 4 2', '8 4 4 2', '6 6 4 2', '4 8 4 2', '1 8 2 2', '2 10 4 2', '1 12 2 3', '5 12 2 2'),
};

// Between points that lie equally far apart in time.
const chLine = (points) => (u) => {
  const n = Math.min(points.length - 2, Math.floor(u * (points.length - 1))), v = u * (points.length - 1) - n;
  return points[n] + (points[n + 1] - points[n]) * v;
};
const chPart = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
const chArc = (u) => 4 * u * (1 - u);

// What flies: its picture, how far from the middle of who sends it, how high on the stage, how long until it is let go, and what one hears when it hits
export const CH_SHOTS = {
  arrow: { hits: 'arrow-hit', sheet: 'archer', move: 'arrow', from: -16, v: 88, wait: 50 },
  fire: { hits: 'fire-hit', sheet: 'mage', move: 'fire', from: -27, v: 99.5, wait: 240 },
  stone: { hits: 'stone-hit', sheet: 'slinger-blue', move: 'stone', from: -16, v: 104.5, wait: 60 },
};
const CH_GANG = 31; // from one with a slingshot to the next

// The jump, in milliseconds: down, through the air, and on
const LEAP = { off: 130, land: 670, ms: 880, before: 11, over: 77, after: 8 };
const leapt = LEAP.before + LEAP.over + LEAP.after;
// The one that falls short: against the far edge, and then the arms have to do it.
const FALL = { ms: 540, before: 11, reach: 55.4, climb: 19.5 }, sunk = FALL.before + FALL.reach;
const DASH = 74;

const ran = (go) => ({ then: ['run'], go }); // so many pixels in a millisecond
export const CH_CHALLENGES = {
  gap: {
    name: ['a gap in the road', 'un hueco en el camino'],
    action: ['¡Salta!', 'Jump'],
    sign: CH_SIGNS.up, play: 'leap', hint: 'jumpHint', call: 'jumpNow',
    size: [53.5, 14], room: 30, runup: 56, takeoff: 46, zoom: [1, 1], icon: ['traps', 'hole'],
    figures: [['traps', 0]], does: { '': { then: ['hole'] } },
    win: [{
      pose: 'jump', buzz: 'press', land: true, to: leapt, ms: LEAP.ms,
      way: (u) => (LEAP.before * chPart(u * LEAP.ms, 0, LEAP.off) + LEAP.over * chPart(u * LEAP.ms, LEAP.off, LEAP.land) + LEAP.after * chPart(u * LEAP.ms, LEAP.land, LEAP.ms)) / leapt,
      high: (u) => 38 * chArc(chPart(u * LEAP.ms, LEAP.off, LEAP.land)),
    }], goes: true,
    fail: [{
      pose: 'fall', to: sunk, ms: FALL.ms,
      way: (u) => (FALL.before * chPart(u * FALL.ms, 0, LEAP.off) + FALL.reach * chPart(u * FALL.ms, LEAP.off, FALL.ms)) / sunk,
      high: (u) => { const v = chPart(u * FALL.ms, LEAP.off, FALL.ms); return v < 1 ? 17 * chArc(v) - 30 * v * v : 0; },
    }, { pose: 'sunk', buzz: 'hurt', to: sunk, ms: 600 }], rest: 'hang',
    // the pictures climb by themselves: the place of the character goes back as the world comes on
    up: [{ pose: 'climb', to: sunk + FALL.climb, ms: 780, way: (u) => u * u * (3 - 2 * u), off: (u) => (u < 1 ? -FALL.climb * u * u * (3 - 2 * u) : 0) }],
  },
  goblin: {
    action: ['¡Ataca!', 'Attack'],
    sign: CH_SIGNS.cut, play: 'slashes', hint: 'slashHint',
    // from the shortest answers of a lesson to the longest
    kinds: [
      // speed: how fast it runs off; lands: after how long its blow is there
      { id: 'small', most: 0, voice: 1.4, name: ['a little goblin', 'un duendecillo'], size: [30, 36], room: 37, cuts: 2, figures: [['goblin-small', 0]], icon: ['goblin-small', 'idle'], speed: 0.0958, lands: 430 },
      { id: 'middle', most: 0.5, name: ['a goblin', 'un duende'], size: [38, 47], room: 39, cuts: 3, figures: [['goblin-middle', 0]], icon: ['goblin-middle', 'idle'], speed: 0.127, lands: 480 },
      { id: 'big', most: 1, voice: 0.68, name: ['a big goblin', 'un duende gigante'], size: [54, 62], room: 44, cuts: 4, figures: [['goblin-big', 0]], icon: ['goblin-big', 'idle'], speed: 0.1237, lands: 580 },
    ].map((kind) => ({
      ...kind,
      does: {
        '': { then: ['idle'] },
        strike: { once: ['strike'] },
        // the blade needs a moment to get there
        ouch: { once: [(m) => [[m.idle[0][0], 80]], 'ouch'] },
        hit: { once: [(m) => [[m.idle[0][0], 100]], 'fall'], stay: true, dust: true },
        flee: ran(kind.speed),
      },
      fail: [{ pose: 'idle', it: 'strike', to: 0, ms: kind.lands }, { pose: 'hurt', buzz: 'hurt', to: 0, ms: 460 }, { pose: 'lying', it: 'flee', to: 0, ms: 500 }],
    })),
    hear: { here: 'goblin', strike: 'goblin-hit', ouch: 'goblin-hurt', hit: 'goblin-down', flee: 'goblin-laugh' },
    win: [{ pose: 'attack', buzz: 'blow', it: 'hit', to: 0, ms: 650 }],
    rest: 'lying',
  },
  trap: {
    most: 0.45, never: ['village'],
    name: ['a spike trap', 'una trampa de pinchos'],
    action: ['¡Esquiva!', 'Dodge'],
    sign: CH_SIGNS.dash, play: 'dash', hint: 'dashHint', call: 'dashNow',
    size: [42, 26], room: 16, runup: 56, zoom: [1.22, 1], icon: ['traps', 'up'],
    figures: [['traps', 0]],
    does: { '': { then: ['peek'] }, up: { once: [(m) => m.up.slice(0, 2)], then: [(m) => m.up.slice(2)] }, low: { once: [(m) => m.down.slice(0, 1)], then: ['flat'] } },
    hear: { up: 'spikes-up', low: 'spikes-down' },
    win: [{ pose: 'dash', buzz: 'press', land: true, it: 'low', to: DASH, ms: 590, way: chLine([0, 0, 0.12, 0.45, 0.8, 0.95, 1, 1]) }, { pose: 'idle', it: 'up', to: DASH, ms: 60 }], goes: true,
    fail: [
      { pose: 'run', to: 33, ms: 440 },
      { pose: 'hurt', buzz: 'hurt', it: 'up', hear: 'trap', to: 101, ms: 280, high: (u) => 30 * chArc(u) },
      { pose: 'hurt', to: 101, ms: 180 }, { pose: 'lying', to: 101, ms: 300 },
    ], rest: 'lying',
  },
  archer: {
    aims: true,
    most: 0.5,
    name: ['an archer', 'un arquero'],
    action: ['¡Devuélvela!', 'Parry'],
    sign: CH_SIGNS.swipe, play: 'parry', hint: 'parryHint', call: 'parryNow',
    size: [34, 50], room: 74, shot: 'arrow', icon: ['archer', 'aim'],
    figures: [['archer', 0]],
    // the bow stays drawn until the arrow is let go
    does: { '': { then: ['aim'] }, draw: { once: ['draw'], then: ['aim'] }, shot: { once: ['shoot'], stay: true }, hit: { once: ['hit', 'lie'], stay: true, dust: true }, flee: ran(0.1439) },
    hear: { here: 'bow-draw', draw: 'bow-draw', shot: 'arrow', hit: 'archer-down' },
    win: [{ pose: 'parry', it: 'hit', to: 0, ms: 650 }],
    fail: [{ pose: 'hurt', buzz: 'hurt', to: 0, ms: 460 }, { pose: 'lying', it: 'flee', to: 0, ms: 600 }], rest: 'lying',
  },
  wolves: {
    most: 0.55, never: ['village', 'castle'],
    name: ['a pack of wolves', 'una manada de lobos'],
    action: ['¡Corre!', 'Run'],
    sign: CH_SIGNS.run, play: 'sprint', hint: 'runHint', call: 'tapNow',
    size: [112, 48], room: 18, past: 14, icon: ['wolf-grey', 'run'],
    chase: true, // comes from behind, and runs after the character for as long as one thinks
    figures: [['wolf-dark', -11], ['wolf-grey', 27]],
    does: { '': { then: ['run'], turn: 3 }, left: { then: ['growl'], turn: 1 } },
    hear: { left: 'wolf-whimper' },
    win: [{ pose: 'run', it: 'left', to: 0, ms: 420 }],
    fail: [{ pose: 'lying', to: 0, ms: 400 }], rest: 'lying', // before that they have the character: chMaul in scene.js
  },
  wizard: {
    aims: true,
    most: 0.85,
    name: ['a fire wizard', 'un mago de fuego'],
    action: ['¡Ataca!', 'Attack'],
    sign: CH_SIGNS.shield, play: 'duel', hint: 'duelHint', call: 'marchNow',
    size: [38, 52], room: 26, ahead: 54, shot: 'fire', appears: true, icon: ['mage', 'idle'],
    figures: [['mage', 0]],
    does: {
      '': { then: ['idle'] }, away: { gone: true }, come: { once: ['come'], then: ['idle'] }, cast: { once: ['cast'], then: ['idle'] }, shot: { once: ['cast'], then: ['idle'] },
      hit: { once: [(m) => [[m.idle[0][0], 100]], 'ouch'], stay: true, dust: true }, flee: { once: [(m) => [[m.idle[0][0], 350]], 'gone'], gone: true },
    },
    hear: { come: 'smoke', cast: 'fire', shot: 'fire', hit: 'wizard-down', flee: 'wizard-laugh' },
    win: [{ pose: 'attack', buzz: 'blow', it: 'hit', to: 0, ms: 800 }],
    fail: [{ pose: 'hurt', buzz: 'hurt', to: 0, ms: 460 }, { pose: 'lying', it: 'flee', to: 0, ms: 900 }], rest: 'lying',
  },
  slingers: {
    aims: true,
    most: 0.08,
    name: ['a gang of little goblins', 'una banda de duendecillos'],
    action: ['¡Cúbrete!', 'Shield up'],
    sign: CH_SIGNS.shield, play: 'cover', hint: 'coverHint', call: 'blockNow',
    size: [92, 38], room: 42, each: CH_GANG, shot: 'stone', shots: 3, zoom: [1.12, 1, 1], icon: ['slinger-violet', 'aim'],
    figures: [['slinger-blue', -CH_GANG], ['slinger-orange', 0], ['slinger-violet', CH_GANG]],
    does: {
      '': { then: ['aim'], turn: 1 },
      ...Object.fromEntries([0, 1, 2].map((i) => [`fire${i}`, { only: i, once: ['shoot', 'load'], then: ['aim'] }])),
      shot: { once: ['shoot'], stay: true },
      flee: { then: ['run'], go: 0.1042, wait: [0, 140, 70] },
    },
    hear: { here: 'sling-draw', fire0: 'sling', fire1: 'sling', fire2: 'sling', shot: 'sling', flee: 'goblin-laugh' }, voice: 1.4,
    win: [{ pose: 'cover', it: 'flee', hear: 'gang-run', to: 0, ms: 750 }],
    fail: [{ pose: 'hurt', buzz: 'hurt', to: 0, ms: 460 }, { pose: 'lying', it: 'flee', to: 0, ms: 700 }], rest: 'lying',
  },
};
