// What stands in the way, as data. A new one needs nothing but an entry here, and its looks in arcade.css.
//   worlds   where it may come; none: everywhere
//   name     what it was, for the summary: English, Spanish
//   action   what is called out: Spanish, English
//   sign     the drawing on the button for it, 16 by 16; the word is only said to who cannot see it
//   play     what one does after a right answer (actions.js); none: one press. hint: the text that says it
//   size     width and height of the drawing; top: where it starts on the stage
//   icon     another drawing for the summary, 36 by 32, where the thing alone says too little
//   room     how far before it the character stops
//   ahead    how much further before it the character stops at first, and walks up to it in the action
//   runup    the same, only where every word is judged: each right one is a part of the way
//   shot     what flies from it after a wrong answer: CH_SHOTS
//   appears  it is not there until the character stops
//   past     how far behind it the character ends up
//   view     width and height the drawing was made in, when it is shown in another size
//   kinds    several of it, from easy to hard: each has what is its own (cuts: how many the slashes are)
//   win, fail  what happens, step after step:
//     pose   of the character; it: the state of the thing itself (data-it, for arcade.css)
//     buzz   what is felt as it begins (services/haptics.js); land: and a hit as it ends
//     to     how far across by the end of the step: 0 where one stopped, 1 past it
//     y      heights on the way, down is more; ms: how long; ease: of the way across
// After every step to 1 the character stands behind it, also when it went wrong: the road always goes on.

const chRects = (list) => list.map(([fill, ...boxes]) => boxes.map((b) => { const [x, y, w, h] = b.split(' '); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`; }).join('')).join('');

// A goblin of 36 by 36: its colours, what it holds, and what it wears over the rest.
const chGoblin = (c, weapon, gear) =>
  '<g class="t-all"><g class="t-club">' + chRects(weapon) + '</g>' +
  chRects([[c.dark, '14 28 5 6', '22 28 5 6'], ['#33261a', '12 33 8 3', '21 33 8 3'], [c.cloth, '13 19 15 10'], [c.trim, '13 19 15 2'], [c.belt, '13 26 15 2'], [c.skin, '7 17 7 5', '27 19 4 8'], [c.dark, '8 7 5 4', '30 7 5 4'], [c.skin, '12 4 19 15'], [c.light, '13 4 16 3'], ['#fff3c4', '14 9 5 4', '22 9 5 4'], ['#a81e1e', '14 10 2 3', '22 10 2 3'], [c.brow, '13 7 6 2', '22 7 6 2', '15 15 10 2'], ['#ffffff', '16 15 2 2', '22 15 2 2'], ...gear]) + '</g>';
// Signs in blocks, in the colour of the button's ink.
const chSign = (...boxes) => chRects([['currentColor', ...boxes]]);
// A wolf that looks to the left, 34 by 26.
const chWolf = (x, y, fur, light, dark) => `<g transform="translate(${x} ${y})"><g class="t-wolf">` +
  chRects([[dark, '16 17 3 8', '27 16 3 9']]).replace('<rect', '<rect class="t-leg"') +
  chRects([[fur, '27 6 7 4', '10 9 19 9', '3 5 10 9', '4 1 3 5', '9 2 3 4'], [light, '10 9 17 2', '3 5 8 2', '-1 9 5 4', '12 16 14 2'], [dark, '31 6 3 2', '-1 9 2 2', '5 2 1 3'], ['#ffd84a', '4 8 2 2'], ['#ffffff', '0 13 1 2', '3 13 1 2']]) +
  `<g class="t-leg">${chRects([[fur, '11 17 3 9', '23 17 3 9']])}</g></g></g>`;
// Three little goblins, each with a slingshot (pulled back, or let go) and a hood of another colour.
const chGang = () => [['#5f7fd0', '#8ca6e8'], ['#c8553d', '#e88a5f'], ['#e0a53c', '#f3cf7c']].map(([hood, light], i) =>
  `<g transform="translate(${i * 21} ${i % 2 ? 0 : 3}) scale(0.7)"><g class="t-slinger">${chGoblin({ skin: '#8fd14a', light: '#b4e873', dark: '#5f9a2c', brow: '#3d6a1c', cloth: hood, trim: light, belt: '#4a3426' },
    [['#6b4526', '2 14 3 9', '-1 9 3 6', '5 9 3 6']],
    [[hood, '12 1 19 4', '29 4 5 3', '32 7 3 4'], [light, '12 1 19 1']])}` +
  `<g class="t-slack">${chRects([['#f1e6cf', '0 9 7 1']])}</g><g class="t-pull"><path d="M0.5 10L18 15.5L7 10" fill="none" stroke="#f1e6cf" stroke-width="1.4" shape-rendering="auto"/>${chRects([['#5f9a2c', '19 15 8 4'], ['#7d776f', '14 13 5 5'], ['#c4beb4', '14 13 2 2'], ['#b4e873', '17 14 4 5']])}</g></g></g>`).join('') +
  [0, 1, 2].map((i) => `<g class="t-stone">${chRects(CH_STONE_AT(4 + i * 21, 6 + (i % 2) * 4))}</g>`).join('');
const CH_STONE_AT = (x, y) => [['#7d776f', `${x} ${y} 4 4`], ['#c4beb4', `${x} ${y} 2 2`]];
export const CH_STONE = chRects(CH_STONE_AT(0, 0));
export const CH_ARROW = chRects([['#8a5a34', '6 3 18 2'], ['#e4eaf1', '3 2 4 4', '0 3 3 2'], ['#d8373b', '22 1 6 2', '22 5 6 2'], ['#ffffff', '22 3 5 2']]);
export const CH_FIRE = chRects([['#e2461a', '4 1 13 9', '15 0 7 3', '16 4 9 3', '15 8 7 3'], ['#ff8a24', '1 2 13 7', '3 1 9 9'], ['#ffc53a', '2 3 9 5', '4 2 5 7'], ['#fff6c4', '3 4 5 3']]);
// the drawing, its size, its class, and how high it flies
export const CH_SHOTS = { arrow: [CH_ARROW, [28, 8], 'ar-arrow', 104], fire: [CH_FIRE, [26, 11], 'ar-fire', 105] };

export const CH_SIGNS = {
  run: chSign('7 1 5 7', '7 8 8 3', '6 11 10 3', '0 3 5 2', '1 7 4 2', '0 11 4 2'),
  // a shield, and the marks of its swipe
  swipe: chSign('6 1 10 7', '7 8 8 3', '8 11 6 2', '10 13 2 2', '0 3 4 2', '1 7 4 2', '0 11 5 2'),
  shield: chSign('1 1 14 6', '2 7 12 3', '4 10 8 2', '6 12 4 2'),
  up: chSign('7 0 2 2', '5 2 6 2', '3 4 10 2', '6 6 4 5', '0 13 5 3', '11 13 5 3'),
  dash: chSign('1 2 3 2', '3 4 3 2', '5 6 3 4', '3 10 3 2', '1 12 3 2', '8 2 3 2', '10 4 3 2', '12 6 3 4', '10 10 3 2', '8 12 3 2'),
  // a hand that taps, with the tip of its finger at 5, 0
  hand: chRects([['#2a1a10', '3 0 4 9', '1 7 13 7', '2 14 11 3', '7 4 3 4', '10 5 3 3', '13 6 2 6'], ['#fff6e6', '4 1 2 9', '7 5 2 4', '10 6 2 3', '2 8 11 5', '3 13 9 3'], ['#e3c9a6', '3 14 9 2', '6 8 1 3', '9 8 1 3']]),
  cut: chSign('12 0 4 2', '10 2 4 2', '8 4 4 2', '6 6 4 2', '4 8 4 2', '1 8 2 2', '2 10 4 2', '1 12 2 3', '5 12 2 2'),
};

export const CH_CHALLENGES = {
  gap: {
    name: ['a gap in the road', 'un hueco en el camino'],
    action: ['¡Salta!', 'Jump'],
    sign: CH_SIGNS.up, play: 'leap', hint: 'jumpHint', call: 'jumpNow',
    size: [44, 29], top: 117, room: 13, past: 16, runup: 56,
    draw: chRects([['#24150e', '0 3 44 26'], ['#3a2417', '0 8 4 21', '40 8 4 21', '4 15 3 14', '37 17 3 12'], ['#120a07', '10 16 24 13'], ['#5b3820', '4 27 36 2'], ['#6e4528', '0 7 3 5', '41 7 3 5'], ['#4f9a3a', '0 3 3 5', '41 3 3 5'], ['#7cc653', '0 3 4 2', '40 3 4 2']]),
    icon: chRects([['#24150e', '11 9 14 23'], ['#120a07', '14 16 8 16'], ['#8a5a34', '0 9 11 23', '25 9 11 23'], ['#d9ae6a', '0 11 11 4', '25 11 11 4'], ['#6e4528', '2 20 5 3', '29 24 5 3'], ['#4f9a3a', '0 6 12 4', '24 6 12 4'], ['#7cc653', '0 6 12 2', '24 6 12 2']]),
    win: [{ pose: 'jump', buzz: 'press', land: true, to: 1, y: [0, -30, -38, -30, 0], ms: 720 }],
    fail: [{ pose: 'fall', to: 0.48, y: [0, -8, 0, 17], ms: 460 }, { pose: 'sunk', buzz: 'hurt', to: 0.48, y: [17, 17], ms: 380 }, { pose: 'climb', to: 1, y: [17, 6, -8, 0], ms: 560 }], rest: 'spent',
  },
  goblin: {
    action: ['¡Ataca!', 'Attack'],
    sign: CH_SIGNS.cut, play: 'slashes', hint: 'slashHint',
    room: 16, past: 8,
    // from the shortest answers of a lesson to the longest
    kinds: [
      {
        id: 'small', name: ['a little goblin', 'un duendecillo'], size: [27, 27], view: [36, 36], top: 101, cuts: 2,
        draw: chGoblin({ skin: '#8fd14a', light: '#b4e873', dark: '#5f9a2c', brow: '#3d6a1c', cloth: '#c8553d', trim: '#e88a5f', belt: '#7c2d1e' },
          [['#7a5230', '6 6 3 17'], ['#5d9a45', '4 3 4 4', '8 5 3 3']],
          [['#c8553d', '12 1 19 4', '29 4 5 3', '32 7 3 4'], ['#e88a5f', '12 1 19 1']]),
      },
      {
        id: 'middle', name: ['a goblin', 'un duende'], size: [37, 37], view: [36, 36], top: 91, cuts: 3,
        draw: chGoblin({ skin: '#4fae7a', light: '#78d09c', dark: '#357f58', brow: '#1f553a', cloth: '#8b5a2e', trim: '#a87440', belt: '#3b2a1c' },
          [['#6b4526', '5 8 4 15'], ['#8a5c34', '3 1 8 10'], ['#d5dbe3', '2 3 2 2', '10 5 2 2', '5 0 2 2']],
          [['#8d99a8', '11 1 21 5', '20 -2 3 3'], ['#c9d2dd', '11 1 21 2'], ['#5d6877', '11 5 21 1']]),
      },
      {
        id: 'big', name: ['a big goblin', 'un duende gigante'], size: [52, 52], view: [36, 36], top: 76, cuts: 4,
        draw: chGoblin({ skin: '#9a62c4', light: '#bd8be0', dark: '#6d3f94', brow: '#43225f', cloth: '#3f4654', trim: '#5d6779', belt: '#e0b03c' },
          [['#4a3426', '5 9 4 15'], ['#5d6877', '1 0 11 10'], ['#8d99a8', '1 0 11 3'], ['#e4eaf1', '-1 2 2 2', '-1 6 2 2', '12 2 2 2', '12 6 2 2', '3 -2 2 2', '8 -2 2 2']],
          [['#f3e3bd', '9 -2 3 7', '11 2 3 3', '31 -2 3 7', '29 2 3 3'], ['#cdb583', '9 3 3 2', '31 3 3 2'], ['#8d99a8', '8 19 6 4', '27 19 6 4'], ['#e4eaf1', '9 17 2 2', '30 17 2 2']]),
      },
    ],
    win: [{ pose: 'attack', buzz: 'blow', it: 'hit', to: 0.3, ms: 430 }, { pose: 'walk', to: 1, ms: 330 }],
    fail: [{ pose: 'idle', it: 'strike', to: 0, ms: 230 }, { pose: 'hurt', buzz: 'hurt', it: 'strike', to: 0, y: [0, -11, 0], ms: 320 }, { pose: 'down', it: 'flee', to: 0, ms: 850 }], rest: 'lying',
  },
  trap: {
    name: ['a spike trap', 'una trampa de pinchos'],
    action: ['¡Esquiva!', 'Dodge'],
    sign: CH_SIGNS.dash, play: 'dash', hint: 'dashHint', call: 'dashNow',
    size: [40, 26], top: 104, room: 14, past: 14, runup: 56,
    draw:
      '<g class="t-spikes">' + [2, 9, 16, 23, 30].map((x) => chRects([['#8d99a8', `${x} 14 7 10`, `${x + 1} 9 5 5`, `${x + 2} 4 3 5`], ['#dfe6ee', `${x + 1} 12 2 10`, `${x + 2} 6 1 6`], ['#ffffff', `${x + 3} 1 1 3`]])).join('') + '</g>' +
      chRects([['#4d4740', '0 20 40 6'], ['#7a7268', '0 20 40 2'], ['#2f2a26', '3 22 5 1', '10 22 5 1', '17 22 5 1', '24 22 5 1', '31 22 5 1']]),
    win: [{ pose: 'dash', buzz: 'press', land: true, it: 'low', to: 0.8, y: [0, -5, -6, -4, 0], ms: 430 }, { pose: 'walk', it: 'up', to: 1, ms: 120 }],
    fail: [{ pose: 'walk', to: 0.5, ms: 230 }, { pose: 'hurt', buzz: 'hurt', it: 'up', to: 0.55, y: [0, -24, -20], ms: 330 }, { pose: 'fall', it: 'up', to: 1, y: [-20, -22, 0], ms: 330 }, { pose: 'down', to: 1, ms: 360 }], rest: 'kneel',
  },
  archer: {
    name: ['an archer', 'un arquero'],
    action: ['¡Devuélvela!', 'Parry'],
    sign: CH_SIGNS.swipe, play: 'parry', hint: 'parryHint', call: 'parryNow',
    size: [34, 44], top: 84, room: 80, past: 8, shot: 'arrow',
    draw:
      chRects([['#3a2c1e', '13 34 5 8', '21 34 5 8', '11 41 7 3', '20 41 7 3'], ['#7b5a34', '12 19 15 16'], ['#9c7646', '12 19 15 3'], ['#3a2c1e', '12 29 15 3'], ['#5a3a22', '26 15 5 16'], ['#d8373b', '26 11 2 4', '29 12 2 3'], ['#2f5a3c', '10 3 18 15', '13 1 12 3', '25 15 5 6'], ['#46805a', '11 3 14 3'], ['#e8b98c', '10 8 11 8'], ['#2f5a3c', '10 13 11 5'], ['#1c2430', '11 9 3 2', '17 9 3 2']]) +
      '<g class="t-string">' + chRects([['#f1e6cf', '8 11 1 25']]) + '</g>' +
      '<g class="t-drawn"><path d="M8.5 11.5L21 25L8.5 35.5" fill="none" stroke="#f1e6cf" stroke-width="1" shape-rendering="auto"/>' +
      `<g transform="translate(-6 21)">${CH_ARROW}</g>${chRects([['#7b5a34', '21 23 9 4'], ['#e8b98c', '19 22 4 5']])}</g>` +
      chRects([['#e8b98c', '1 22 5 4'], ['#7b5a34', '6 23 8 3'], ['#8a4f24', '6 9 3 3', '3 12 3 5', '1 17 3 14', '3 31 3 5', '6 36 3 3']]),
    win: [{ pose: 'cheer', it: 'hit', to: 0, ms: 700 }],
    fail: [{ pose: 'hurt', buzz: 'hurt', to: 0, y: [0, -11, 0], ms: 320 }, { pose: 'down', it: 'flee', to: 0, ms: 850 }], rest: 'lying',
  },
  wolves: {
    name: ['a pack of wolves', 'una manada de lobos'],
    action: ['¡Corre!', 'Run'],
    sign: CH_SIGNS.run, play: 'sprint', hint: 'runHint', call: 'tapNow',
    size: [70, 42], top: 86, room: 18, past: 14,
    chase: true, // comes from behind, and runs after the character for as long as one thinks
    draw: `<g transform="scale(1.3)">${chWolf(19, 0, '#474c5c', '#6a7184', '#2b2f3a')}${chWolf(2, 6, '#8f98aa', '#dde2ea', '#434959')}</g>`,
    win: [{ pose: 'run', it: 'left', to: 0, ms: 420 }],
    fail: [{ pose: 'run', it: 'lunge', to: 0, ms: 260 }, { pose: 'hurt', buzz: 'hurt', to: 0, y: [0, -14, 0], ms: 360 }, { pose: 'down', it: 'flee', to: 0, ms: 850 }], rest: 'kneel',
  },
  wizard: {
    name: ['a fire wizard', 'un mago de fuego'],
    action: ['¡Ataca!', 'Attack'],
    sign: CH_SIGNS.shield, play: 'duel', hint: 'duelHint', call: 'marchNow',
    size: [38, 48], top: 80, room: 20, past: 8, ahead: 60, shot: 'fire', appears: true,
    draw:
      `<g class="t-mage">${chRects([
        ['#5a3a22', '31 8 2 38'], ['#7a5230', '31 8 1 38'], ['#ffb52e', '29 2 6 6'], ['#fff1a8', '30 3 2 2'], // the staff
        ['#8f1f2b', '13 25 15 21', '11 38 19 8'], ['#c2323a', '13 25 12 13', '12 38 13 6'], ['#ffb52e', '11 44 19 2', '13 33 15 2'],
        ['#e8b98c', '13 13 13 9'], ['#1c2430', '15 15 2 3', '20 15 2 3'], ['#f4f1ea', '14 14 4 1', '19 14 4 1', '12 19 13 5', '13 24 10 5', '15 29 6 3'], ['#d5cfc2', '21 20 4 4', '18 25 5 4'],
        ['#8f1f2b', '8 11 23 3', '13 6 14 5', '17 2 10 4', '22 -1 8 3'], ['#c2323a', '13 6 9 5', '17 2 5 4'], ['#ffb52e', '13 9 14 2'],
        ['#c2323a', '27 24 6 6'], ['#e8b98c', '30 24 4 4'],
      ])}<g class="t-cast">${chRects([['#c2323a', '6 24 9 6'], ['#e8b98c', '2 25 5 4']])}<g class="t-ball">${chRects([['#ff7a1f', '-6 19 10 10', '-4 17 6 14', '-8 21 14 6'], ['#ffc53a', '-4 21 7 6', '-3 19 4 10'], ['#fff6c4', '-3 22 4 4']])}</g></g></g>` +
      `<g class="t-puff">${chRects([['#6f6a78', '4 14 12 12', '18 8 13 13', '10 26 14 14', '24 26 10 10'], ['#a29cad', '6 16 7 7', '20 10 8 8', '12 28 8 8', '26 28 5 5'], ['#ffb52e', '2 30 3 3', '33 18 3 3', '15 4 3 3']])}</g>`,
    win: [{ pose: 'attack', buzz: 'blow', it: 'hit', to: 0.1, ms: 430 }, { pose: 'walk', to: 1, ms: 420 }],
    fail: [{ pose: 'hurt', buzz: 'hurt', to: 0, y: [0, -11, 0], ms: 320 }, { pose: 'down', it: 'flee', to: 0, ms: 850 }], rest: 'kneel',
  },
  slingers: {
    name: ['a gang of little goblins', 'una banda de duendecillos'],
    action: ['¡Cúbrete!', 'Shield up'],
    sign: CH_SIGNS.shield, play: 'cover', hint: 'coverHint', call: 'blockNow',
    size: [68, 28], top: 100, room: 50, past: 8,
    draw: chGang(),
    win: [{ pose: 'cover', it: 'flee', to: 0, ms: 750 }],
    fail: [{ pose: 'idle', it: 'pelt', to: 0, ms: 420 }, { pose: 'hurt', buzz: 'hurt', to: 0, y: [0, -7, 0], ms: 340 }, { pose: 'stumble', to: 0, ms: 260 }, { pose: 'spent', it: 'flee', to: 0, ms: 800 }], rest: 'spent',
  },
};
// One that may come in this world, not the same twice in a row when there is another.
export function chNextChallenge(world, last) {
  const all = Object.keys(CH_CHALLENGES).filter((id) => !CH_CHALLENGES[id].worlds || CH_CHALLENGES[id].worlds.includes(world));
  const fresh = all.filter((id) => id !== last);
  const from = fresh.length ? fresh : all;
  return from[Math.floor(Math.random() * from.length)];
}
// The kind of it for this question. hard: 0 the easiest of the lesson, 1 the hardest.
export function chKindOf(id, hard) {
  const def = CH_CHALLENGES[id];
  if (!def.kinds) return { ...def, key: id };
  const kind = def.kinds[Math.min(def.kinds.length - 1, Math.floor(hard * def.kinds.length))];
  return { ...def, ...kind, key: `${id}:${kind.id}` };
}
