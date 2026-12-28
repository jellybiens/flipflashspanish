import { hz } from '../instruments/synth.js';
// The effects of the medieval Adventure tests. Every entry: id, what happens, how often it may repeat, and its versions:
// [what it is like, length in seconds, how loud, the recipe]. A recipe of text is a sound the game has already.
// A version keeps its number for good: a new one goes to the end.
const quiet = 0.4, soft = 0.6, mid = 0.8, loud = 1;
const goblin = (k, at, up, v = 0.5) => k.voice(at, 0.13, [190 * up, 300 * up, 210 * up], [500 * up, 1300 * up, 700 * up], v);

export const GROUPS = [
  { id: 'words', name: 'Words and answers', items: [
    { id: 'WORD', name: 'Word chosen', fast: 8, v: [
      ['Wooden tile', 0.09, quiet, (k) => k.knock(0, 620, 0.8)],
      ['Soft blip', 0.08, quiet, (k) => k.t(0, 0.07, [520, 660], 0.5, { w: 'tri' })],
      ['Plucked string', 0.16, quiet, (k) => k.t(0, 0.15, hz('G4'), 0.5, { duty: 0.25, lp: [2600, 700], dec: 0.05 })],
      ['Stone tap', 0.07, quiet, (k) => { k.n(0, 0.03, 1700, 0.8); k.t(0, 0.06, [330, 260], 0.5, { w: 'sin' }); }],
    ] },
    { id: 'WORD-BACK', name: 'Word taken back', fast: 6, v: [
      ['Wooden tile, lower', 0.09, quiet, (k) => k.knock(0, 430, 0.8)],
      ['Blip going down', 0.09, quiet, (k) => k.t(0, 0.08, [600, 400], 0.5, { w: 'tri' })],
      ['Low string', 0.16, quiet, (k) => k.t(0, 0.15, hz('D4'), 0.5, { duty: 0.25, lp: [2000, 500], dec: 0.05 })],
    ] },
    { id: 'WORD-MOVE', name: 'Word moved to another place', fast: 5, v: [
      ['Slides into place', 0.12, quiet, (k) => { k.n(0, 0.06, [900, 1500], 0.4, { a: 0.02 }); k.knock(0.06, 560, 0.7); }],
      ['Two small taps', 0.12, quiet, (k) => { k.knock(0, 480, 0.5); k.knock(0.055, 640, 0.7); }],
      ['Card pushed over a table', 0.16, quiet, (k) => { k.n(0, 0.13, [500, 1100, 800], 0.6, { a: 0.03, dec: 0.1, q: 1.6 }); k.t(0.11, 0.045, [260, 220], 0.4, { w: 'tri' }); }],
      ['Little hop, up and down', 0.17, quiet, (k) => { k.t(0, 0.07, [420, 640], 0.45, { w: 'tri' }); k.t(0.08, 0.08, [640, 500], 0.5, { w: 'tri' }); }],
      ['Two strings, sliding', 0.2, quiet, (k) => { k.t(0, 0.1, [330, 440], 0.5, { duty: 0.25, lp: [2200, 900], dec: 0.06 }); k.t(0.08, 0.11, 440, 0.45, { duty: 0.25, lp: [2600, 700], dec: 0.05 }); }],
      ['Swish and click', 0.15, quiet, (k) => { k.n(0, 0.09, [1800, 3600], 0.35, { a: 0.03, q: 2 }); k.metal(0.09, 1500, 0.14, 0.02); }],
      ['Blip there and back, to go with word taken back', 0.13, quiet, (k) => { k.t(0, 0.05, [600, 460], 0.45, { w: 'tri' }); k.t(0.055, 0.07, [460, 620], 0.5, { w: 'tri' }); }],
      ['One round pop', 0.09, quiet, (k) => k.t(0, 0.08, [340, 720], 0.55, { w: 'sin' })],
      ['Two pops, left and right', 0.14, quiet, (k) => { k.t(0, 0.055, [380, 620], 0.45, { w: 'sin' }); k.t(0.07, 0.065, [500, 820], 0.5, { w: 'sin' }); }],
      ['Cork on wood', 0.12, quiet, (k) => { k.t(0, 0.05, [520, 900], 0.35, { w: 'sin' }); k.knock(0.05, 520, 0.8); }],
    ] },
    { id: 'WORD-RIGHT', name: 'Right word (judged word by word)', fast: 5, v: [
      ['Two bright notes', 0.2, soft, (k) => k.row(0, 0.06, 0.5, 'G5 C6', { duty: 0.25, len: 0.12 })],
      ['Small bell', 0.4, soft, (k) => { k.t(0, 0.38, hz('E6'), 0.5, { w: 'sin', dec: 0.09 }); k.t(0, 0.1, hz('E6') * 2.76, 0.15, { w: 'sin', dec: 0.02 }); }],
      ['Harp pluck', 0.3, soft, (k) => k.row(0, 0.045, 0.5, 'C5 G5', { w: 'tri', len: 0.24 })],
    ] },
    { id: 'WORD-WRONG', name: 'Wrong word (judged word by word)', v: [
      ['As in the game now', 0, mid, 'wrong'],
      ['Low double knock', 0.25, mid, (k) => { k.t(0, 0.09, [170, 140], 0.6, { duty: 0.4, lp: 1200 }); k.t(0.11, 0.13, [140, 105], 0.6, { duty: 0.4, lp: 1100 }); }],
      ['Dull string', 0.3, mid, (k) => { k.t(0, 0.28, [hz('Eb4'), hz('D4')], 0.5, { w: 'saw', lp: [1600, 400], dec: 0.1 }); k.thud(0, 95, 0.5); }],
    ] },
    { id: 'RIGHT', name: 'Right answer', v: [
      ['As in the game now', 0, mid, 'right'],
      ['Little horn call', 0.5, mid, (k) => k.row(0, 0.085, 0.5, 'G4 C5 E5', { duty: 0.35, lp: 2600, len: 0.2, a: 0.012, dec: 0.16 })],
      ['Harp run', 0.6, mid, (k) => k.row(0, 0.05, 0.5, 'C5 E5 G5 C6', { w: 'tri', len: 0.36 })],
      ['Bells', 0.8, mid, (k) => ['G5', 'D6'].forEach((m, i) => { k.t(i * 0.1, 0.6, hz(m), 0.5, { w: 'sin', dec: 0.15 }); k.t(i * 0.1, 0.2, hz(m) * 2.4, 0.16, { w: 'sin', dec: 0.04 }); })],
    ] },
    { id: 'WRONG', name: 'Wrong answer', v: [
      ['As in the game now', 0, mid, 'wrong'],
      ['Horn sinks', 0.5, mid, (k) => { k.t(0, 0.17, hz('E4'), 0.5, { w: 'saw', lp: 1400, dec: 0.2 }); k.t(0.17, 0.3, [hz('Eb4'), hz('B3')], 0.5, { w: 'saw', lp: [1400, 500], dec: 0.2 }); }],
      ['Drum and low note', 0.4, mid, (k) => { k.thud(0, 80, 0.9, 0.25); k.t(0, 0.35, hz('Ab3'), 0.35, { duty: 0.4, lp: [1300, 400], dec: 0.12 }); k.t(0, 0.35, hz('D3'), 0.35, { duty: 0.4, lp: 900, dec: 0.14 }); }],
    ] },
    { id: 'STREAK', name: 'Five, ten or fifteen right in a row', v: [
      ['As in the game now (five)', 0, mid, 'streak5'],
      ['Castle trumpets', 0.8, mid, (k) => { k.row(0, 0.09, 0.5, 'C5 C5 G5', { duty: 0.3, lp: 3200, len: 0.09, a: 0.008 }); k.row(0.27, 0.1, 0.55, 'C5+G5+E5', { duty: 0.3, lp: 3000, len: 0.5, dec: 0.25, a: 0.01 }); }],
      ['Lute flourish', 0.8, mid, (k) => k.row(0, 0.05, 0.5, 'D5 E5 F#5 A5 D6 A5 D6', { duty: 0.2, lp: [3800, 1200], len: 0.3 })],
    ] },
    { id: 'NOTE', name: 'Correction or explanation opens', v: [
      ['Page turns', 0.25, soft, (k) => { k.n(0, 0.2, [1200, 3200, 1600], 0.6, { a: 0.05, dec: 0.1 }); k.knock(0.17, 420, 0.3); }],
      ['Two calm notes', 0.45, soft, (k) => k.row(0, 0.11, 0.5, 'E5 G4', { w: 'tri', len: 0.3 })],
      ['Parchment unrolled', 0.5, soft, (k) => { k.n(0, 0.34, [900, 2600, 1700], 0.7, { a: 0.05, dec: 0.3, am: [38, 0.6], q: 1.5 }); k.knock(0.36, 340, 0.6); k.t(0.38, 0.1, hz('D4'), 0.25, { w: 'tri' }); }],
      ['Two harp notes, a question', 0.55, soft, (k) => { k.t(0, 0.3, hz('D5'), 0.5, { w: 'tri', dec: 0.12 }); k.t(0.13, 0.4, hz('G5'), 0.5, { w: 'tri', dec: 0.16 }); }],
      ['Book opened', 0.45, soft, (k) => { k.thud(0, 150, 0.6, 0.08); k.n(0.04, 0.2, [700, 1900], 0.5, { a: 0.04, dec: 0.12 }); k.n(0.24, 0.16, [2200, 1200], 0.35, { a: 0.02, dec: 0.08 }); }],
      ['Low bell, kind', 0.8, soft, (k) => { k.t(0, 0.75, hz('A4'), 0.5, { w: 'sin', dec: 0.22 }); k.t(0, 0.4, hz('A4') * 2.4, 0.12, { w: 'sin', dec: 0.08 }); k.t(0.1, 0.6, hz('E5'), 0.25, { w: 'sin', dec: 0.18 }); }],
      ['Three small steps up, a hint', 0.5, soft, (k) => k.row(0, 0.08, 0.45, 'D5 F5 A5', { w: 'tri', len: 0.28 })],
      ['Quill scratches, then a dot', 0.42, soft, (k) => { [0, 0.09, 0.17].forEach((at, i) => k.n(at, 0.07, [2600 + i * 300, 3600, 2400], 0.4, { a: 0.015, q: 1.8 })); k.t(0.29, 0.12, hz('A5'), 0.35, { w: 'sin' }); }],
      ['Soft blip pair, like the word sounds', 0.3, soft, (k) => { k.t(0, 0.09, [500, 620], 0.45, { w: 'tri' }); k.t(0.12, 0.16, [620, 740], 0.45, { w: 'tri', dec: 0.08 }); }],
      ['Lantern lit: a breath and a glow', 0.7, soft, (k) => { k.n(0, 0.16, [700, 2000], 0.3, { a: 0.06, dec: 0.1 }); k.t(0.1, 0.55, hz('F5'), 0.35, { w: 'sin', a: 0.03, dec: 0.2 }); k.t(0.16, 0.5, hz('A5'), 0.25, { w: 'sin', a: 0.03, dec: 0.18 }); }],
    ] },
    { id: 'NOTE-CLOSE', name: 'Correction closed, on we go', v: [
      ['Page falls shut', 0.16, soft, (k) => { k.n(0, 0.09, [2600, 1000], 0.5, { a: 0.02 }); k.knock(0.07, 340, 0.6); }],
      ['Two notes up', 0.35, soft, (k) => k.row(0, 0.08, 0.5, 'G4 C5', { w: 'tri', len: 0.24 })],
    ] },
  ] },
  { id: 'items', name: 'Items and action buttons', items: [
    { id: 'POTION', name: 'Potion: a heart comes back', v: [
      ['Bubbles and a glow', 0.9, mid, (k) => { [0, 0.07, 0.13, 0.2].forEach((at, i) => k.t(at, 0.06, [300 + i * 60, 620 + i * 90], 0.4, { w: 'sin' })); k.row(0.3, 0.07, 0.45, 'C5 E5 G5', { w: 'tri', len: 0.4 }); }],
      ['Gulp, then a heartbeat', 0.8, mid, (k) => { k.t(0, 0.1, [420, 180], 0.6, { w: 'sin' }); k.t(0.13, 0.1, [380, 160], 0.6, { w: 'sin' }); k.thud(0.34, 75, 0.9); k.thud(0.48, 85, 1); k.t(0.48, 0.3, hz('G5'), 0.25, { w: 'tri' }); }],
      ['Rising sparkle', 0.8, mid, (k) => k.row(0, 0.045, 0.4, 'G4 C5 E5 G5 C6 E6', { duty: 0.25, len: 0.28 })],
    ] },
    { id: 'SKIP', name: 'Skip scroll: another sentence', v: [
      ['Scroll unrolls', 0.45, mid, (k) => { k.n(0, 0.32, [700, 2800], 0.6, { a: 0.05, dec: 0.3, am: [32, 0.6] }); k.knock(0.32, 500, 0.6); }],
      ['Whoosh past', 0.4, mid, (k) => { k.n(0, 0.34, [500, 2600, 700], 0.7, { a: 0.1, dec: 0.3, q: 2 }); k.t(0.05, 0.25, [330, 880], 0.2, { w: 'tri' }); }],
    ] },
    { id: 'SPELL', name: 'Elimination spell: two words vanish', v: [
      ['Two puffs of magic', 0.6, mid, (k) => [0, 0.17].forEach((at, i) => { k.t(at, 0.16, [1100 + i * 250, 300], 0.4, { duty: 0.25, vib: [28, 0.08] }); k.n(at + 0.05, 0.2, [2400, 700], 0.5); })],
      ['Wand and glitter', 0.8, mid, (k) => { k.t(0, 0.25, [300, 1300], 0.35, { w: 'tri', vib: [18, 0.05], dec: 0.4 }); ['E6', 'B5', 'G5', 'E5'].forEach((m, i) => k.t(0.24 + i * 0.06, 0.25, hz(m), 0.35, { w: 'sin', dec: 0.07 })); }],
    ] },
    { id: 'READY', name: 'Your move: the action button appears', v: [
      ['Quick drum roll', 0.3, mid, (k) => [0, 0.06, 0.12].forEach((at, i) => k.thud(at, 130 + i * 25, 0.5 + i * 0.2, 0.12))],
      ['Short horn', 0.35, mid, (k) => k.row(0, 0.08, 0.5, 'C5 G5', { duty: 0.35, lp: 2600, len: 0.22, a: 0.01 })],
      ['Steel glint', 0.5, soft, (k) => k.metal(0, 1250, 0.4, 0.12)],
    ] },
    { id: 'PRESS', name: 'Action button pressed', fast: 8, v: [
      ['Firm click', 0.07, soft, (k) => { k.knock(0, 300, 0.9); }],
      ['Arcade button', 0.09, soft, (k) => k.t(0, 0.07, [260, 390], 0.5, { duty: 0.25, lp: 2500 })],
    ] },
    { id: 'TOO-EARLY', name: 'Pressed at the wrong moment (costs nothing)', v: [
      ['Soft "nope"', 0.2, soft, (k) => { k.t(0, 0.07, 260, 0.4, { w: 'tri' }); k.t(0.08, 0.1, 220, 0.4, { w: 'tri' }); }],
      ['Empty swish', 0.2, soft, (k) => k.n(0, 0.17, [1500, 600], 0.6, { a: 0.03 })],
    ] },
    { id: 'NOW', name: 'Close enough: Slash lights up', v: [
      ['Two quick pings', 0.3, mid, (k) => k.row(0, 0.07, 0.5, 'E5 A5', { duty: 0.25, len: 0.16 })],
      ['Blade glint', 0.5, mid, (k) => { k.n(0, 0.12, [2000, 4200], 0.35, { a: 0.05 }); k.metal(0.08, 1500, 0.4, 0.1); }],
    ] },
  ] },
  { id: 'knight', name: 'The knight', items: [
    { id: 'STEP', name: 'Footsteps', fast: 6, gap: 0.3, v: [
      ['Soft earth', 0.1, quiet, (k) => { k.thud(0, 85, 0.6, 0.08); k.n(0, 0.05, 700, 0.4); }],
      ['Gravel road', 0.12, quiet, (k) => { k.n(0, 0.04, 1300, 0.7); k.n(0.03, 0.07, 1900, 0.4); }],
      ['Light armour', 0.16, quiet, (k) => { k.thud(0, 95, 0.6, 0.08); k.metal(0.015, 900, 0.12, 0.03); }],
    ] },
    { id: 'RUN', name: 'Running', fast: 8, gap: 0.15, v: [
      ['Quick and light', 0.08, soft, (k) => { k.thud(0, 120, 0.7, 0.06); k.n(0, 0.04, 1100, 0.5); }],
      ['Boots and armour', 0.13, soft, (k) => { k.thud(0, 95, 0.8, 0.08); k.metal(0.01, 1100, 0.16, 0.025); }],
    ] },
    { id: 'JUMP', name: 'Jump', v: [
      ['Classic arcade', 0.28, mid, (k) => k.t(0, 0.26, [230, 420, 720], 0.5, { duty: 0.3, lp: 3600, dec: 0.2 })],
      ['Springy', 0.35, mid, (k) => k.t(0, 0.33, [180, 560], 0.55, { w: 'tri', vib: [22, 0.09], dec: 0.2 })],
      ['Leap with a cape', 0.35, mid, (k) => { k.n(0, 0.3, [500, 1800, 900], 0.7, { a: 0.05, dec: 0.2 }); k.t(0, 0.16, [200, 380], 0.35, { w: 'tri' }); }],
    ] },
    { id: 'LAND', name: 'Landing', v: [
      ['Two feet on earth', 0.2, mid, (k) => { k.thud(0, 75, 1, 0.16); k.n(0, 0.07, 600, 0.5); }],
      ['With a clink of armour', 0.3, mid, (k) => { k.thud(0, 85, 0.9, 0.14); k.metal(0.02, 820, 0.22, 0.05); }],
    ] },
    { id: 'DASH', name: 'Dash through the spikes', v: [
      ['Rush of air', 0.3, mid, (k) => k.n(0, 0.28, [600, 3000, 1000], 0.8, { a: 0.03, dec: 0.2, q: 1.8 })],
      ['Arcade zip', 0.25, mid, (k) => { k.t(0, 0.2, [900, 260], 0.4, { duty: 0.25, lp: 3000 }); k.n(0, 0.2, [2200, 800], 0.4); }],
      ['Three quick steps', 0.32, mid, (k) => [0, 0.09, 0.18].forEach((at, i) => { k.thud(at, 110 + i * 15, 0.7, 0.07); k.n(at, 0.08, [1000, 2000], 0.4); })],
    ] },
    { id: 'FALL', name: 'Falls into the gap', v: [
      ['Whistle down, bump', 0.75, mid, (k) => { k.t(0, 0.42, [900, 240], 0.4, { w: 'tri', dec: 1 }); k.thud(0.44, 65, 1, 0.24); k.n(0.44, 0.12, 500, 0.5); }],
      ['Arcade tumble', 0.7, mid, (k) => { [660, 550, 440, 330].forEach((f, i) => k.t(i * 0.085, 0.08, [f, f * 0.8], 0.4, { duty: 0.3, lp: 2600 })); k.thud(0.38, 70, 1, 0.25); }],
    ] },
    { id: 'CLIMB', name: 'Climbs out of the gap', v: [
      ['Scrambling', 0.55, mid, (k) => [0, 0.14, 0.28].forEach((at, i) => { k.n(at, 0.09, [800 + i * 200, 1500 + i * 250], 0.6); k.thud(at + 0.05, 110 + i * 20, 0.5, 0.08); })],
      ['Three steps up', 0.5, mid, (k) => [220, 294, 392].forEach((f, i) => k.t(i * 0.13, 0.11, [f, f * 1.15], 0.45, { duty: 0.35, lp: 1900 }))],
    ] },
    { id: 'STUMBLE', name: 'Stumbles', v: [
      ['Two uneven steps', 0.35, mid, (k) => { k.thud(0, 100, 0.7, 0.1); k.n(0.02, 0.1, [1400, 700], 0.5); k.thud(0.19, 80, 0.9, 0.12); }],
      ['Wobble', 0.35, mid, (k) => k.t(0, 0.32, [380, 300, 340, 230], 0.45, { w: 'tri', vib: [13, 0.1] })],
    ] },
    { id: 'HURT', name: 'The knight is hurt', v: [
      ['Classic arcade hit', 0.3, loud, (k) => { k.t(0, 0.26, [520, 260, 120], 0.45, { duty: 0.4, lp: 2400 }); k.s({ d: 0.12, w: 'crush', f: [4200, 1500], v: 0.3, dec: 0.04 }); }],
      ['Blow on armour', 0.4, loud, (k) => { k.thud(0, 75, 1, 0.2); k.metal(0, 480, 0.3, 0.07); k.n(0, 0.07, 1000, 0.5); }],
      ['"Oof"', 0.32, loud, (k) => { k.voice(0.02, 0.24, [210, 180, 110], [750, 480, 300], 0.6); k.thud(0, 85, 0.8, 0.14); }],
    ] },
    { id: 'RISE', name: 'Gets up again', v: [
      ['Armour, then two notes', 0.6, mid, (k) => { k.metal(0, 700, 0.18, 0.05); k.thud(0.12, 100, 0.5, 0.1); k.row(0.24, 0.09, 0.4, 'D4 A4', { w: 'tri', len: 0.24 }); }],
      ['Slowly upwards', 0.5, mid, (k) => k.t(0, 0.46, [150, 190, 330], 0.5, { w: 'tri', dec: 1, a: 0.04, r: 0.12 })],
    ] },
    { id: 'CHEER', name: 'Cheers after the last question', v: [
      ['"Hey!" and trumpets', 0.75, mid, (k) => { k.voice(0, 0.16, [230, 330, 290], [600, 1500, 1200], 0.45); k.row(0.17, 0.09, 0.4, 'G4 C5 E5+G5', { duty: 0.3, lp: 3000, len: 0.28 }); }],
      ['Sword raised', 0.7, mid, (k) => { k.n(0, 0.16, [1200, 3600], 0.45, { a: 0.07 }); k.metal(0.13, 1050, 0.45, 0.17); }],
    ] },
    { id: 'COLLAPSE', name: 'Out of hearts: falls down', v: [
      ['Tumbles down the stairs', 1.3, loud, (k) => { [1046.5, 784, 880, 659.3, 698.5, 523.3, 587.3, 440, 392].forEach((f, i) => k.t(i * 0.085, 0.08, f, 0.4, { lp: 3800, dec: 0.07 })); k.thud(0.84, 82, 0.9, 0.2); k.thud(1.02, 65, 1, 0.24); }],
      ['Knees, then armour', 1, loud, (k) => { k.thud(0, 80, 0.8, 0.18); k.metal(0.02, 620, 0.14, 0.05); k.thud(0.42, 58, 1, 0.3); [0.42, 0.5, 0.57].forEach((at, i) => k.metal(at, 760 - i * 120, 0.26 - i * 0.06, 0.07)); }],
      ['Slow fall of a horn', 1.15, mid, (k) => { k.t(0, 0.85, [hz('A4'), hz('G4'), hz('D4'), hz('D3')], 0.45, { duty: 0.35, lp: [2200, 500], dec: 1.2, r: 0.2 }); k.thud(0.86, 60, 1, 0.26); }],
    ] },
  ] },
  { id: 'sword', name: 'Sword and shield', items: [
    { id: 'SWORD', name: 'Sword slash, each cut', fast: 4, gap: 0.22, v: [
      ['Clean swish', 0.2, mid, (k) => k.n(0, 0.17, [900, 3800, 1800], 0.8, { a: 0.02, q: 2.2, dec: 0.1 })],
      ['Swish with steel', 0.35, mid, (k) => { k.n(0, 0.14, [1200, 3600], 0.7, { a: 0.02, q: 2 }); k.metal(0.06, 1350, 0.2, 0.06); }],
      ['Arcade slash', 0.17, mid, (k) => { k.s({ d: 0.15, w: 'crush', f: [9000, 2200], v: 0.5, dec: 0.06, lp: 5000 }); k.t(0, 0.1, [780, 260], 0.25, { duty: 0.25 }); }],
    ] },
    { id: 'SWORD-HEAVY', name: 'The last, heavy blow', v: [
      ['Wide swing and hit', 0.6, loud, (k) => { k.n(0, 0.2, [400, 2400], 0.8, { a: 0.08, q: 1.8, dec: 0.3 }); k.thud(0.17, 62, 1.1, 0.26); k.n(0.17, 0.12, [1600, 500], 0.7); }],
      ['Ringing steel', 0.8, loud, (k) => { k.n(0, 0.14, [800, 3200], 0.6, { a: 0.05 }); k.metal(0.12, 620, 0.55, 0.16); k.thud(0.12, 80, 0.8, 0.2); }],
      ['Arcade finish', 0.55, loud, (k) => { k.s({ d: 0.4, w: 'crush', f: [7000, 900], v: 0.5, dec: 0.13, lp: 4200 }); k.t(0, 0.35, [600, 80], 0.45, { duty: 0.4, lp: 2200 }); }],
    ] },
    { id: 'SWORD-HIT', name: 'Sword lands on something', fast: 3, gap: 0.25, v: [
      ['Dull cut', 0.16, mid, (k) => { k.n(0, 0.08, [2200, 700], 0.7); k.thud(0, 120, 0.8, 0.12); }],
      ['Crunchy', 0.16, mid, (k) => { k.s({ d: 0.12, w: 'crush', f: [3200, 900], v: 0.6, dec: 0.045 }); k.thud(0, 105, 0.7, 0.12); }],
    ] },
    { id: 'SHIELD-UP', name: 'Shield goes up', v: [
      ['Strap and wood', 0.2, soft, (k) => { k.n(0, 0.08, [700, 1400], 0.4, { a: 0.03 }); k.knock(0.07, 260, 0.9); }],
      ['Metal rim', 0.35, soft, (k) => { k.knock(0, 240, 0.6); k.metal(0.02, 760, 0.25, 0.06); }],
    ] },
    { id: 'MARCH', name: 'Walks on behind the shield', fast: 5, gap: 0.32, v: [
      ['Heavy steps', 0.16, soft, (k) => { k.thud(0, 70, 0.9, 0.13); k.n(0, 0.05, 600, 0.4); }],
      ['Steps and shield', 0.2, soft, (k) => { k.thud(0, 80, 0.8, 0.12); k.knock(0.05, 210, 0.4); }],
    ] },
    { id: 'STONE-SHIELD', name: 'Stone hits the shield', fast: 3, gap: 0.3, v: [
      ['Hollow wood', 0.2, mid, (k) => { k.knock(0, 230, 1); k.thud(0, 115, 0.8, 0.16); }],
      ['Metal clonk', 0.45, mid, (k) => { k.metal(0, 540, 0.45, 0.09); k.knock(0, 300, 0.6); }],
      ['Bounces off', 0.4, mid, (k) => { k.knock(0, 270, 1); k.thud(0, 125, 0.6, 0.12); [0.14, 0.23, 0.29].forEach((at, i) => k.knock(at, 700 + i * 90, 0.3 - i * 0.08)); }],
    ] },
    { id: 'FIRE-SHIELD', name: 'Fireball bursts on the shield', fast: 3, gap: 0.5, v: [
      ['Burst and sizzle', 0.6, mid, (k) => { k.thud(0, 85, 1, 0.2); k.n(0, 0.2, [1500, 500], 0.8); k.n(0.08, 0.45, [3000, 1800], 0.35, { am: [38, 0.7], dec: 0.18 }); }],
      ['Arcade burst', 0.45, mid, (k) => { k.s({ d: 0.38, w: 'crush', f: [3800, 500], v: 0.6, dec: 0.12, lp: 3000 }); k.metal(0, 430, 0.25, 0.06); }],
    ] },
    { id: 'PARRY', name: 'Shield sends the arrow back', v: [
      ['Bright clang', 0.8, loud, (k) => { k.metal(0, 980, 0.6, 0.16); k.thud(0, 140, 0.5, 0.1); }],
      ['Swipe, tick, whizz', 0.5, loud, (k) => { k.n(0, 0.1, [700, 2200], 0.6, { a: 0.03 }); k.metal(0.08, 1250, 0.45, 0.05); k.n(0.13, 0.28, [1600, 3400], 0.45, { q: 3, dec: 0.2 }); }],
      ['Arcade deflect', 0.45, loud, (k) => { k.t(0, 0.1, [1400, 700], 0.4, { duty: 0.25 }); k.t(0.08, 0.3, [500, 1500], 0.4, { duty: 0.25, lp: 3800 }); k.knock(0, 320, 0.7); }],
    ] },
  ] },
  { id: 'enemies', name: 'Enemies in general', items: [
    { id: 'ENEMY-HIT', name: 'An enemy is hit', fast: 4, gap: 0.22, v: [
      ['Classic arcade', 0.16, mid, (k) => { k.t(0, 0.13, [420, 180], 0.45, { duty: 0.35, lp: 2600 }); k.s({ d: 0.07, w: 'crush', f: 3500, v: 0.35, dec: 0.025 }); }],
      ['Dull blow', 0.18, mid, (k) => { k.thud(0, 110, 1, 0.14); k.n(0, 0.05, 1200, 0.5); }],
      ['Slap', 0.12, mid, (k) => { k.n(0, 0.08, [2600, 1100], 0.9, { dec: 0.025 }); k.thud(0, 170, 0.5, 0.08); }],
    ] },
    { id: 'ENEMY-DOWN', name: 'An enemy is beaten', v: [
      ['Classic arcade', 0.5, loud, (k) => { [523, 415, 330, 196].forEach((f, i) => k.t(i * 0.07, 0.09, [f, f * 0.75], 0.45, { duty: 0.35, lp: 3000 })); k.s({ at: 0.28, d: 0.2, w: 'crush', f: [2400, 600], v: 0.4, dec: 0.07 }); }],
      ['Puff of smoke', 0.5, mid, (k) => { k.thud(0, 90, 0.8, 0.14); k.n(0.03, 0.42, [900, 2200, 700], 0.7, { a: 0.03, dec: 0.16 }); }],
      ['Falls, then a small jingle', 0.75, loud, (k) => { k.thud(0, 75, 1, 0.2); k.n(0, 0.08, 700, 0.5); k.row(0.2, 0.065, 0.4, 'G5 B5 D6', { duty: 0.25, len: 0.24 }); }],
    ] },
  ] },
  { id: 'goblins', name: 'Goblins', items: [
    { id: 'GOBLIN', name: 'A goblin sees you', v: [
      ['"Heh?"', 0.3, mid, (k) => k.voice(0, 0.26, [180, 210, 340], [600, 900, 1600], 0.55)],
      ['Croaky growl', 0.45, mid, (k) => k.voice(0, 0.4, [130, 160, 120], [500, 1000, 600], 0.6, { am: [27, 0.6] })],
      ['Two cheeky squeaks', 0.35, mid, (k) => { goblin(k, 0, 1.7); goblin(k, 0.17, 2.1); }],
    ] },
    { id: 'GOBLIN-HIT', name: 'A goblin strikes', v: [
      ['Shout and club', 0.4, loud, (k) => { k.voice(0, 0.18, [220, 330, 260], [800, 1700, 1000], 0.5); k.thud(0.17, 85, 1, 0.18); k.n(0.17, 0.06, 900, 0.5); }],
      ['Heavy swing', 0.4, loud, (k) => { k.n(0, 0.17, [400, 1500], 0.6, { a: 0.07 }); k.knock(0.16, 200, 1); k.thud(0.16, 80, 0.9, 0.18); }],
    ] },
    { id: 'GOBLIN-HURT', name: 'A goblin is hurt', fast: 3, gap: 0.3, v: [
      ['"Ow!"', 0.2, mid, (k) => k.voice(0, 0.18, [420, 330, 220], [1500, 1000, 600], 0.55)],
      ['Squeal', 0.2, mid, (k) => k.t(0, 0.18, [620, 880, 520], 0.4, { duty: 0.25, bp: [1500, 2400, 1200], q: 1.4 })],
      ['Grunt', 0.18, mid, (k) => k.voice(0, 0.16, [190, 130], [700, 420], 0.6, { am: [35, 0.4] })],
    ] },
    { id: 'GOBLIN-DOWN', name: 'A goblin is beaten', v: [
      ['Wail going down', 0.65, loud, (k) => { k.voice(0, 0.46, [440, 380, 150], [1700, 1100, 450], 0.5, { vib: [9, 0.05] }); k.thud(0.46, 80, 0.9, 0.16); }],
      ['Three yelps', 0.5, loud, (k) => [1.9, 1.5, 1.1].forEach((up, i) => goblin(k, i * 0.13, up, 0.55 - i * 0.08))],
      ['Dizzy, then falls', 0.75, loud, (k) => { k.t(0, 0.5, [520, 400, 460, 300], 0.35, { w: 'tri', vib: [11, 0.12], dec: 1 }); k.thud(0.53, 75, 1, 0.2); }],
    ] },
    { id: 'GOBLIN-LAUGH', name: 'A goblin runs off laughing', v: [
      ['"Heh heh heh"', 0.65, mid, (k) => [0, 0.14, 0.28, 0.42].forEach((at, i) => k.voice(at, 0.1, [300 - i * 18, 220 - i * 14], [1300, 800], 0.5))],
      ['High giggle', 0.6, mid, (k) => [0, 0.09, 0.18, 0.27, 0.36].forEach((at, i) => k.voice(at, 0.075, [470 + (i % 2) * 90, 390], [1700, 1200], 0.45))],
    ] },
    { id: 'SLING-DRAW', name: 'Slingshots pulled back', v: [
      ['Stretching rubber', 0.45, soft, (k) => k.t(0, 0.42, [150, 200, 330], 0.4, { w: 'saw', bp: [600, 1300], am: [31, 0.6], dec: 1, a: 0.05 })],
      ['Creak', 0.4, soft, (k) => [0, 0.07, 0.13, 0.18, 0.22, 0.26].forEach((at, i) => k.knock(at, 520 + i * 60, 0.4 + i * 0.05))],
    ] },
    { id: 'SLING', name: 'Slingshot lets go', fast: 3, gap: 0.3, v: [
      ['Twang', 0.25, mid, (k) => { k.t(0, 0.22, [330, 250], 0.5, { duty: 0.2, vib: [38, 0.07], lp: 2600, dec: 0.07 }); k.n(0, 0.08, [1200, 2600], 0.4); }],
      ['Snap and whizz', 0.3, mid, (k) => { k.knock(0, 700, 0.9); k.n(0.02, 0.24, [1800, 900], 0.5, { q: 3, a: 0.02 }); }],
    ] },
    { id: 'STONE-HIT', name: 'A stone hits the knight', fast: 3, gap: 0.3, v: [
      ['Tonk on the helmet', 0.4, mid, (k) => { k.metal(0, 700, 0.4, 0.07); k.knock(0, 420, 0.6); }],
      ['Dull bump', 0.18, mid, (k) => { k.thud(0, 125, 1, 0.13); k.n(0, 0.04, 900, 0.5); }],
    ] },
    { id: 'GANG-RUN', name: 'The three little goblins run away', v: [
      ['Squeaks and patter', 0.8, mid, (k) => { goblin(k, 0, 2.1, 0.45); goblin(k, 0.12, 1.8, 0.45); goblin(k, 0.26, 2.3, 0.4); for (let i = 0; i < 9; i++) k.knock(0.1 + i * 0.07, 330 + (i % 3) * 60, 0.4 - i * 0.035); }],
      ['Cartoon scurry', 0.6, mid, (k) => { for (let i = 0; i < 9; i++) k.t(i * 0.055, 0.045, [380 + i * 45, 520 + i * 45], 0.4 - i * 0.03, { duty: 0.3, lp: 2800 }); }],
    ] },
  ] },
  { id: 'archer', name: 'Archer', items: [
    { id: 'BOW-DRAW', name: 'Bow drawn', v: [
      ['Wood creaks', 0.5, soft, (k) => { k.t(0, 0.45, [110, 150, 190], 0.4, { w: 'saw', bp: [500, 1100], q: 2, am: [23, 0.8], dec: 1, a: 0.05 }); k.n(0, 0.4, [700, 1200], 0.2, { a: 0.1, dec: 1 }); }],
      ['String tightens', 0.4, soft, (k) => k.t(0, 0.38, [160, 240, 420], 0.4, { w: 'tri', dec: 1, a: 0.06, r: 0.06, vib: [15, 0.03] })],
    ] },
    { id: 'ARROW', name: 'Arrow shot', v: [
      ['String and whoosh', 0.35, mid, (k) => { k.t(0, 0.16, [220, 170], 0.5, { duty: 0.2, lp: 2200, dec: 0.05, vib: [45, 0.05] }); k.n(0.01, 0.3, [2800, 1200], 0.6, { q: 2.5, a: 0.02 }); }],
      ['Sharp thwip', 0.2, mid, (k) => { k.knock(0, 520, 0.8); k.n(0, 0.17, [1500, 4000], 0.6, { q: 2.5, a: 0.01 }); }],
      ['Arcade shot', 0.22, mid, (k) => k.t(0, 0.19, [1300, 380], 0.45, { duty: 0.25, lp: 3600 })],
    ] },
    { id: 'ARROW-FLY', name: 'Arrow comes nearer', v: [
      ['Thin whistle', 0.45, quiet, (k) => { k.t(0, 0.42, [1050, 1250], 0.3, { w: 'sin', a: 0.12, dec: 1, r: 0.1, vib: [30, 0.02] }); k.n(0, 0.42, [2200, 2800], 0.25, { q: 3, a: 0.12, dec: 1, r: 0.1 }); }],
      ['Fluttering feathers', 0.45, quiet, (k) => k.n(0, 0.42, [1300, 2000], 0.6, { a: 0.12, dec: 1, r: 0.1, am: [36, 0.8] })],
    ] },
    { id: 'ARROW-HIT', name: 'Arrow hits', v: [
      ['Thock, and it shakes', 0.4, loud, (k) => { k.knock(0, 210, 1); k.thud(0, 115, 0.9, 0.12); k.t(0.02, 0.33, 175, 0.25, { w: 'tri', am: [28, 0.8], dec: 0.1 }); }],
      ['Arcade hit', 0.2, loud, (k) => { k.s({ d: 0.09, w: 'crush', f: [5200, 1500], v: 0.5, dec: 0.03 }); k.t(0, 0.17, [360, 110], 0.5, { duty: 0.35, lp: 2200 }); }],
    ] },
    { id: 'ARCHER-DOWN', name: 'Archer hit by their own arrow', v: [
      ['"Argh!" and a fall', 0.75, loud, (k) => { k.knock(0, 230, 0.9); k.voice(0.04, 0.4, [250, 270, 130], [1100, 1200, 500], 0.5); k.thud(0.5, 72, 1, 0.2); }],
      ['Hat flies off', 0.7, loud, (k) => { k.knock(0, 260, 1); k.t(0.05, 0.4, [420, 900, 500], 0.4, { w: 'tri', dec: 1 }); k.thud(0.48, 100, 0.8, 0.15); }],
    ] },
  ] },
  { id: 'wolves', name: 'Wolves', items: [
    { id: 'WOLF-GROWL', name: 'Growling behind you', v: [
      ['Deep growl', 0.95, mid, (k) => k.voice(0, 0.9, [72, 88, 70], [420, 650, 380], 0.8, { am: [24, 0.7], a: 0.12 })],
      ['Snarl', 0.7, mid, (k) => { k.voice(0, 0.65, [95, 130, 110], [600, 1200, 800], 0.65, { am: [33, 0.7], a: 0.06 }); k.n(0.1, 0.5, [1200, 2000], 0.25, { am: [33, 0.8], a: 0.1, dec: 1 }); }],
      ['Far howl', 1.3, mid, (k) => { k.t(0, 1.25, [260, 420, 440, 430, 300], 0.45, { w: 'tri', a: 0.12, dec: 2, r: 0.35, vib: [5, 0.012] }); }],
    ] },
    { id: 'WOLF-BARK', name: 'Wolves bark in the chase', fast: 3, gap: 0.4, v: [
      ['Two barks', 0.45, mid, (k) => [0, 0.22].forEach((at) => { k.voice(at, 0.13, [230, 360, 170], [700, 1400, 600], 0.65); k.n(at, 0.06, 1300, 0.35); })],
      ['Deep single bark', 0.22, mid, (k) => { k.voice(0, 0.18, [150, 230, 110], [500, 1000, 420], 0.8); k.n(0, 0.07, 900, 0.4); }],
      ['Arcade yap', 0.3, mid, (k) => [0, 0.13].forEach((at) => k.t(at, 0.09, [380, 620, 300], 0.45, { duty: 0.35, lp: 2400 }))],
    ] },
    { id: 'WOLF-BITE', name: 'Wolves leap', v: [
      ['Snarl and snap', 0.45, loud, (k) => { k.voice(0, 0.27, [110, 220], [600, 1500], 0.7, { am: [32, 0.6] }); k.knock(0.28, 520, 1); k.knock(0.3, 380, 0.8); }],
      ['Snap, snap', 0.3, loud, (k) => [0, 0.14].forEach((at) => { k.knock(at, 460, 1); k.n(at, 0.06, 1500, 0.5); k.thud(at, 130, 0.6, 0.1); })],
    ] },
    { id: 'WOLF-WHIMPER', name: 'Wolves give up', v: [
      ['Whimper', 0.6, mid, (k) => { k.t(0, 0.22, [620, 760, 480], 0.4, { w: 'tri', a: 0.03, dec: 1, r: 0.08 }); k.t(0.28, 0.28, [560, 640, 380], 0.32, { w: 'tri', a: 0.03, dec: 1, r: 0.12 }); }],
      ['Yelp, then panting', 0.8, mid, (k) => { k.t(0, 0.14, [520, 900, 500], 0.4, { duty: 0.35, lp: 2600 }); [0.25, 0.4, 0.55].forEach((at) => k.n(at, 0.1, [1100, 800], 0.45, { a: 0.03 })); }],
    ] },
  ] },
  { id: 'wizard', name: 'Fire wizard', items: [
    { id: 'SMOKE', name: 'Appears out of smoke', v: [
      ['Poof', 0.55, mid, (k) => { k.thud(0, 75, 0.9, 0.18); k.n(0, 0.5, [500, 1600, 600], 0.9, { a: 0.015, dec: 0.17 }); }],
      ['Magic, then poof', 0.85, mid, (k) => { k.t(0, 0.36, [250, 1000], 0.35, { duty: 0.25, vib: [20, 0.07], dec: 1, a: 0.04, lp: 2800 }); k.thud(0.34, 80, 0.9, 0.16); k.n(0.34, 0.45, [1700, 500], 0.8, { dec: 0.15 }); }],
    ] },
    { id: 'FIRE', name: 'Fireball thrown', fast: 2, gap: 0.6, v: [
      ['Whoosh of flame', 0.55, mid, (k) => k.n(0, 0.5, [400, 1500, 700], 1, { a: 0.05, dec: 0.25, am: [26, 0.4] })],
      ['Arcade fireball', 0.35, mid, (k) => { k.t(0, 0.3, [220, 520, 160], 0.4, { w: 'saw', lp: [1200, 2600, 700] }); k.s({ d: 0.28, w: 'crush', f: [1500, 3800, 1100], v: 0.4, dec: 0.12, lp: 3000 }); }],
      ['Spark, then roar', 0.65, mid, (k) => { k.t(0, 0.12, [700, 1500], 0.35, { duty: 0.25 }); k.n(0.09, 0.5, [600, 1800, 500], 0.9, { a: 0.03, dec: 0.2 }); k.thud(0.09, 90, 0.6, 0.2); }],
    ] },
    { id: 'FIRE-FLY', name: 'Fireball comes nearer', v: [
      ['Crackling', 0.55, quiet, (k) => { k.n(0, 0.52, [600, 1100], 0.6, { a: 0.12, dec: 1, r: 0.1, am: [29, 0.7] }); [0.1, 0.19, 0.31, 0.4].forEach((at) => k.knock(at, 1500, 0.25)); }],
      ['Low humming flame', 0.55, quiet, (k) => { k.t(0, 0.52, [120, 170], 0.4, { w: 'saw', lp: 900, a: 0.12, dec: 1, r: 0.1, am: [22, 0.5] }); k.n(0, 0.52, [700, 1200], 0.25, { a: 0.12, dec: 1, r: 0.1 }); }],
    ] },
    { id: 'FIRE-HIT', name: 'Fireball hits the knight', v: [
      ['Blast', 0.7, loud, (k) => { k.thud(0, 55, 1.2, 0.35); k.n(0, 0.55, [1800, 350], 1, { dec: 0.16 }); }],
      ['Arcade blast', 0.55, loud, (k) => { k.s({ d: 0.5, w: 'crush', f: [5000, 350], v: 0.7, dec: 0.16, lp: 3400 }); k.t(0, 0.35, [260, 50], 0.4, { duty: 0.5, lp: 1200 }); }],
    ] },
    { id: 'WIZARD-DOWN', name: 'The wizard is beaten', v: [
      ['Magic falls apart', 1, loud, (k) => { ['E6', 'C6', 'A5', 'F5', 'D5', 'B4'].forEach((m, i) => k.t(i * 0.07, 0.14, hz(m), 0.4, { duty: 0.25, vib: [24, 0.05] })); k.thud(0.46, 70, 1, 0.2); k.n(0.46, 0.45, [1500, 450], 0.8, { dec: 0.15 }); }],
      ['"Nooo" and gone', 0.95, loud, (k) => { k.voice(0, 0.6, [230, 260, 110], [750, 600, 350], 0.6, { vib: [7, 0.03] }); k.n(0.55, 0.36, [700, 2200], 0.6, { a: 0.1, dec: 0.2 }); }],
    ] },
    { id: 'WIZARD-LAUGH', name: 'The wizard wins', v: [
      ['Deep "ha ha ha"', 0.85, mid, (k) => [0, 0.19, 0.38, 0.57].forEach((at, i) => k.voice(at, 0.14, [170 - i * 12, 120 - i * 8], [950, 600], 0.65))],
      ['Old cackle', 0.8, mid, (k) => [0, 0.1, 0.2, 0.3, 0.42, 0.55].forEach((at, i) => k.voice(at, 0.085, [390 - i * 28, 290 - i * 20], [1500, 1000], 0.5, { am: [42, 0.3] }))],
    ] },
  ] },
  { id: 'spikes', name: 'Spike trap', items: [
    { id: 'SPIKES-UP', name: 'Spikes shoot up', v: [
      ['Steel scrape', 0.35, mid, (k) => { k.n(0, 0.09, [1500, 4200], 0.6, { q: 2.5, a: 0.01 }); k.metal(0.05, 1150, 0.3, 0.07); }],
      ['Clank', 0.25, mid, (k) => { k.knock(0, 330, 0.8); k.metal(0.02, 640, 0.35, 0.05); }],
    ] },
    { id: 'SPIKES-DOWN', name: 'Spikes go down', v: [
      ['Slides back', 0.3, soft, (k) => { k.n(0, 0.22, [3000, 1000], 0.5, { q: 2.2, a: 0.02, dec: 0.3 }); k.knock(0.2, 230, 0.8); }],
      ['Two ratchet clicks', 0.2, soft, (k) => { k.knock(0, 420, 0.8); k.knock(0.09, 300, 0.9); }],
    ] },
    { id: 'TRAP', name: 'The trap catches you', v: [
      ['Click, then steel', 0.55, loud, (k) => { k.knock(0, 480, 0.8); k.n(0.1, 0.08, [1500, 4000], 0.6); k.metal(0.13, 700, 0.5, 0.1); k.thud(0.13, 85, 0.9, 0.16); }],
      ['Arcade trap', 0.4, loud, (k) => { k.t(0, 0.08, 880, 0.3, { duty: 0.25 }); k.t(0.1, 0.26, [700, 130], 0.45, { duty: 0.4, lp: 2600 }); k.s({ at: 0.1, d: 0.16, w: 'crush', f: [4500, 1400], v: 0.4, dec: 0.05 }); }],
    ] },
  ] },
  { id: 'end', name: 'End of the test', items: [
    { id: 'LESSON', name: 'Lesson won', v: [
      ['As in the game now', 0, loud, 'lesson'],
      ['Royal trumpets', 2.3, loud, (k) => { const o = { duty: 0.3, lp: 3200, a: 0.01 }; k.row(0, 0.12, 0.45, 'C5 C5 C5 G5+E5 - E5+C5 G5+E5', { ...o, len: 0.16 }); k.row(0.9, 0.1, 0.55, 'C6+G5+E5+C5', { ...o, len: 1.2, dec: 0.6, r: 0.4 }); [0, 0.36, 0.72, 0.9].forEach((at) => k.thud(at, 82, 0.6, 0.2)); }],
      ['Village dance', 2.2, loud, (k) => { k.row(0, 0.1, 0.45, 'D5 F#5 A5 D6 B5 A5 F#5 A5 B5 A5 F#5 E5', { duty: 0.2, lp: [3600, 1500], len: 0.2 }); k.row(1.2, 0.1, 0.5, 'D5+A5+D6', { w: 'tri', len: 0.9 }); [0, 0.3, 0.6, 0.9, 1.2].forEach((at) => { k.thud(at, 95, 0.6, 0.14); k.n(at + 0.15, 0.05, 3000, 0.2); }); }],
    ] },
    { id: 'LOST', name: 'Lesson lost', v: [
      ['As in the game now', 0, loud, 'fail'],
      ['Sad lute', 1.9, mid, (k) => k.row(0, 0.24, 0.5, 'A4 G4 F4 E4 D4+A3', { duty: 0.2, lp: [2600, 700], len: 0.6 })],
      ['Horn in the distance', 1.7, mid, (k) => { k.t(0, 0.42, hz('A4'), 0.4, { w: 'saw', lp: 1300, a: 0.04, dec: 1 }); k.t(0.42, 0.42, hz('F4'), 0.4, { w: 'saw', lp: 1200, a: 0.04, dec: 1 }); k.t(0.84, 0.8, hz('D4'), 0.45, { w: 'saw', lp: [1200, 500], a: 0.04, dec: 0.6, r: 0.4 }); }],
    ] },
  ] },
];
