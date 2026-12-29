// What one hears of the arcade lessons: steps, blows, goblins, arrows, wolves. Chosen in the audio studio (_audio-studio/), where
// there are other versions of each. The sounds of right and wrong answers are in services/sounds.js.

import { Sounds } from '../../../services/sounds.js';
import { chHz, chKit } from './synth.js';
const faint = 0.12, light = 0.2, quiet = 0.4, soft = 0.6, mid = 0.8, loud = 1;
const chSqueak = (k, at, up, v = 0.5) => k.voice(at, 0.13, [190 * up, 300 * up, 210 * up], [500 * up, 1300 * up, 700 * up], v);

// [length in seconds, how loud, the recipe]
const MAUL = 1.7;
export const CH_NOISES = {
  'word': [0.08, quiet, (k) => k.t(0, 0.07, [520, 660], 0.5, { w: 'tri' })],
  'word-back': [0.09, quiet, (k) => k.t(0, 0.08, [600, 400], 0.5, { w: 'tri' })],
  'word-right': [0.2, soft, (k) => k.row(0, 0.06, 0.5, 'G5 C6', { duty: 0.25, len: 0.12 })],
  'potion': [0.9, mid, (k) => { [0, 0.07, 0.13, 0.2].forEach((at, i) => k.t(at, 0.06, [300 + i * 60, 620 + i * 90], 0.4, { w: 'sin' })); k.row(0.3, 0.07, 0.45, 'C5 E5 G5', { w: 'tri', len: 0.4 }); }],
  'skip': [0.45, mid, (k) => { k.n(0, 0.32, [700, 2800], 0.6, { a: 0.05, dec: 0.3, am: [32, 0.6] }); k.knock(0.32, 500, 0.6); }],
  'spell': [0.6, mid, (k) => [0, 0.17].forEach((at, i) => { k.t(at, 0.16, [1100 + i * 250, 300], 0.4, { duty: 0.25, vib: [28, 0.08] }); k.n(at + 0.05, 0.2, [2400, 700], 0.5); })],
  'ready': [0.3, mid, (k) => [0, 0.06, 0.12].forEach((at, i) => k.thud(at, 130 + i * 25, 0.5 + i * 0.2, 0.12))],
  'press': [0.09, soft, (k) => k.t(0, 0.07, [260, 390], 0.5, { duty: 0.25, lp: 2500 })],
  'too-early': [0.2, soft, (k) => { k.t(0, 0.07, 260, 0.4, { w: 'tri' }); k.t(0.08, 0.1, 220, 0.4, { w: 'tri' }); }],
  'now': [0.3, mid, (k) => k.row(0, 0.07, 0.5, 'E5 A5', { duty: 0.25, len: 0.16 })],
  'step': [0.1, faint, (k) => { k.thud(0, 85, 0.6, 0.08); k.n(0, 0.05, 700, 0.4); }],
  'run': [0.08, light, (k) => { k.thud(0, 120, 0.7, 0.06); k.n(0, 0.04, 1100, 0.5); }],
  'jump': [0.28, mid, (k) => k.t(0, 0.26, [230, 420, 720], 0.5, { duty: 0.3, lp: 3600, dec: 0.2 })],
  'land': [0.2, mid, (k) => { k.thud(0, 75, 1, 0.16); k.n(0, 0.07, 600, 0.5); }],
  'dash': [0.3, mid, (k) => k.n(0, 0.28, [600, 3000, 1000], 0.8, { a: 0.03, dec: 0.2, q: 1.8 })],
  'fall': [0.75, mid, (k) => { k.t(0, 0.42, [900, 240], 0.4, { w: 'tri', dec: 1 }); k.thud(0.44, 65, 1, 0.24); k.n(0.44, 0.12, 500, 0.5); }],
  'climb': [0.55, mid, (k) => [0, 0.14, 0.28].forEach((at, i) => { k.n(at, 0.09, [800 + i * 200, 1500 + i * 250], 0.6); k.thud(at + 0.05, 110 + i * 20, 0.5, 0.08); })],
  'stumble': [0.35, mid, (k) => { k.thud(0, 100, 0.7, 0.1); k.n(0.02, 0.1, [1400, 700], 0.5); k.thud(0.19, 80, 0.9, 0.12); }],
  'hurt': [0.3, loud, (k) => { k.t(0, 0.26, [520, 260, 120], 0.45, { duty: 0.4, lp: 2400 }); k.s({ d: 0.12, w: 'crush', f: [4200, 1500], v: 0.3, dec: 0.04 }); }],
  'rise': [0.6, mid, (k) => { k.metal(0, 700, 0.18, 0.05); k.thud(0.12, 100, 0.5, 0.1); k.row(0.24, 0.09, 0.4, 'D4 A4', { w: 'tri', len: 0.24 }); }],
  'cheer': [0.75, mid, (k) => { k.voice(0, 0.16, [230, 330, 290], [600, 1500, 1200], 0.45); k.row(0.17, 0.09, 0.4, 'G4 C5 E5+G5', { duty: 0.3, lp: 3000, len: 0.28 }); }],
  'collapse': [1.3, loud, (k) => { [1046.5, 784, 880, 659.3, 698.5, 523.3, 587.3, 440, 392].forEach((f, i) => k.t(i * 0.085, 0.08, f, 0.4, { lp: 3800, dec: 0.07 })); k.thud(0.84, 82, 0.9, 0.2); k.thud(1.02, 65, 1, 0.24); }],
  'sword': [0.2, mid, (k) => k.n(0, 0.17, [900, 3800, 1800], 0.8, { a: 0.02, q: 2.2, dec: 0.1 })],
  'sword-heavy': [0.6, loud, (k) => { k.n(0, 0.2, [400, 2400], 0.8, { a: 0.08, q: 1.8, dec: 0.3 }); k.thud(0.17, 62, 1.1, 0.26); k.n(0.17, 0.12, [1600, 500], 0.7); }],
  'shield-up': [0.2, soft, (k) => { k.n(0, 0.08, [700, 1400], 0.4, { a: 0.03 }); k.knock(0.07, 260, 0.9); }],
  'march': [0.16, light, (k) => { k.thud(0, 70, 0.9, 0.13); k.n(0, 0.05, 600, 0.4); }],
  'stone-shield': [0.2, mid, (k) => { k.knock(0, 230, 1); k.thud(0, 115, 0.8, 0.16); }],
  'fire-shield': [0.6, mid, (k) => { k.thud(0, 85, 1, 0.2); k.n(0, 0.2, [1500, 500], 0.8); k.n(0.08, 0.45, [3000, 1800], 0.35, { am: [38, 0.7], dec: 0.18 }); }],
  'parry': [0.8, loud, (k) => { k.metal(0, 980, 0.6, 0.16); k.thud(0, 140, 0.5, 0.1); }],
  'goblin': [0.3, mid, (k) => k.voice(0, 0.26, [180, 210, 340], [600, 900, 1600], 0.55)],
  'goblin-hit': [0.4, loud, (k) => { k.voice(0, 0.18, [220, 330, 260], [800, 1700, 1000], 0.5); k.thud(0.17, 85, 1, 0.18); k.n(0.17, 0.06, 900, 0.5); }],
  'goblin-hurt': [0.2, mid, (k) => k.voice(0, 0.18, [420, 330, 220], [1500, 1000, 600], 0.55)],
  'goblin-down': [0.65, loud, (k) => { k.voice(0, 0.46, [440, 380, 150], [1700, 1100, 450], 0.5, { vib: [9, 0.05] }); k.thud(0.46, 80, 0.9, 0.16); }],
  'goblin-laugh': [0.65, mid, (k) => [0, 0.14, 0.28, 0.42].forEach((at, i) => k.voice(at, 0.1, [300 - i * 18, 220 - i * 14], [1300, 800], 0.5))],
  'sling-draw': [0.45, soft, (k) => k.t(0, 0.42, [150, 200, 330], 0.4, { w: 'saw', bp: [600, 1300], am: [31, 0.6], dec: 1, a: 0.05 })],
  'sling': [0.25, mid, (k) => { k.t(0, 0.22, [330, 250], 0.5, { duty: 0.2, vib: [38, 0.07], lp: 2600, dec: 0.07 }); k.n(0, 0.08, [1200, 2600], 0.4); }],
  'stone-hit': [0.4, mid, (k) => { k.metal(0, 700, 0.4, 0.07); k.knock(0, 420, 0.6); }],
  'gang-run': [0.8, mid, (k) => { chSqueak(k, 0, 2.1, 0.45); chSqueak(k, 0.12, 1.8, 0.45); chSqueak(k, 0.26, 2.3, 0.4); for (let i = 0; i < 9; i++) k.knock(0.1 + i * 0.07, 330 + (i % 3) * 60, 0.4 - i * 0.035); }],
  'bow-draw': [0.5, soft, (k) => { k.t(0, 0.45, [110, 150, 190], 0.4, { w: 'saw', bp: [500, 1100], q: 2, am: [23, 0.8], dec: 1, a: 0.05 }); k.n(0, 0.4, [700, 1200], 0.2, { a: 0.1, dec: 1 }); }],
  'arrow': [0.35, mid, (k) => { k.t(0, 0.16, [220, 170], 0.5, { duty: 0.2, lp: 2200, dec: 0.05, vib: [45, 0.05] }); k.n(0.01, 0.3, [2800, 1200], 0.6, { q: 2.5, a: 0.02 }); }],
  'arrow-hit': [0.4, loud, (k) => { k.knock(0, 210, 1); k.thud(0, 115, 0.9, 0.12); k.t(0.02, 0.33, 175, 0.25, { w: 'tri', am: [28, 0.8], dec: 0.1 }); }],
  'archer-down': [0.75, loud, (k) => { k.knock(0, 230, 0.9); k.voice(0.04, 0.4, [250, 270, 130], [1100, 1200, 500], 0.5); k.thud(0.5, 72, 1, 0.2); }],
  'wolf-growl': [0.95, mid, (k) => k.voice(0, 0.9, [72, 88, 70], [420, 650, 380], 0.8, { am: [24, 0.7], a: 0.12 })],
  'wolf-bark': [0.45, mid, (k) => [0, 0.22].forEach((at) => { k.voice(at, 0.13, [230, 360, 170], [700, 1400, 600], 0.65); k.n(at, 0.06, 1300, 0.35); })],
  'wolf-bite': [0.45, loud, (k) => { k.voice(0, 0.27, [110, 220], [600, 1500], 0.7, { am: [32, 0.6] }); k.knock(0.28, 520, 1); k.knock(0.3, 380, 0.8); }],
  // two of them pull and shake: snarls that go with the pictures (chMaul), snapping jaws, and cloth that tears
  'wolf-maul': [MAUL, loud, (k) => {
    for (let at = 0, i = 0; at < MAUL - 0.2; at += 0.17, i++) {
      k.voice(at, 0.17, i % 2 ? [150, 96] : [104, 168], i % 2 ? [1300, 520] : [560, 1450], 0.6, { am: [34, 0.65], a: 0.02 });
      if (i % 4 === 1) { k.knock(at + 0.05, 520, 0.9); k.knock(at + 0.07, 380, 0.7); }
      if (i % 4 === 3) k.n(at, 0.2, [1700, 3600], 0.55, { q: 1.6, a: 0.02, am: [55, 0.7], dec: 0.3 });
    }
    k.voice(0, MAUL - 0.05, [74, 92, 70, 88, 66], [420, 700, 380, 640, 360], 0.5, { am: [24, 0.7], a: 0.08 });
  }],
  'wolf-whimper': [0.6, mid, (k) => { k.t(0, 0.22, [620, 760, 480], 0.4, { w: 'tri', a: 0.03, dec: 1, r: 0.08 }); k.t(0.28, 0.28, [560, 640, 380], 0.32, { w: 'tri', a: 0.03, dec: 1, r: 0.12 }); }],
  'smoke': [0.55, mid, (k) => { k.thud(0, 75, 0.9, 0.18); k.n(0, 0.5, [500, 1600, 600], 0.9, { a: 0.015, dec: 0.17 }); }],
  'fire': [0.55, mid, (k) => k.n(0, 0.5, [400, 1500, 700], 1, { a: 0.05, dec: 0.25, am: [26, 0.4] })],
  'fire-hit': [0.7, loud, (k) => { k.thud(0, 55, 1.2, 0.35); k.n(0, 0.55, [1800, 350], 1, { dec: 0.16 }); }],
  'wizard-down': [1, loud, (k) => { ['E6', 'C6', 'A5', 'F5', 'D5', 'B4'].forEach((m, i) => k.t(i * 0.07, 0.14, chHz(m), 0.4, { duty: 0.25, vib: [24, 0.05] })); k.thud(0.46, 70, 1, 0.2); k.n(0.46, 0.45, [1500, 450], 0.8, { dec: 0.15 }); }],
  'wizard-laugh': [0.85, mid, (k) => [0, 0.19, 0.38, 0.57].forEach((at, i) => k.voice(at, 0.14, [170 - i * 12, 120 - i * 8], [950, 600], 0.65))],
  'spikes-up': [0.35, mid, (k) => { k.n(0, 0.09, [1500, 4200], 0.6, { q: 2.5, a: 0.01 }); k.metal(0.05, 1150, 0.3, 0.07); }],
  'spikes-down': [0.3, soft, (k) => { k.n(0, 0.22, [3000, 1000], 0.5, { q: 2.2, a: 0.02, dec: 0.3 }); k.knock(0.2, 230, 0.8); }],
  'trap': [0.55, loud, (k) => { k.knock(0, 480, 0.8); k.n(0.1, 0.08, [1500, 4000], 0.6); k.metal(0.13, 700, 0.5, 0.1); k.thud(0.13, 85, 0.9, 0.16); }],
  // the pirates (pirate/heard.js)
  'splash': [0.9, loud, (k) => { k.thud(0, 80, 0.8, 0.15); k.n(0, 0.35, [900, 3200, 1500], 1, { a: 0.02, dec: 0.2 }); k.n(0.2, 0.6, [2600, 900], 0.5, { a: 0.1, dec: 0.3 }); }],
  'shot': [0.6, loud, (k) => { k.n(0, 0.3, [4200, 500], 1.2, { dec: 0.09 }); k.thud(0, 95, 1.2, 0.16); k.n(0.1, 0.45, [900, 300], 0.4, { dec: 0.2 }); }],
  'boom': [1.4, loud, (k) => { k.thud(0, 46, 1.5, 0.7); k.n(0, 1, [2600, 220], 1.2, { dec: 0.35 }); k.n(0.25, 1, [700, 160], 0.6, { a: 0.1, dec: 0.5 }); [0.5, 0.62, 0.8].forEach((at, i) => k.knock(at, 380 - i * 60, 0.5)); }],
  'song': [2.2, mid, (k) => [['A5', 0], ['C6', 0.35], ['B5', 0.7], ['E6', 1.05], ['D6', 1.45]].forEach(([n, at]) => { k.t(at, 0.5, chHz(n), 0.4, { w: 'sin', vib: [6, 0.02], a: 0.06, dec: 0.4 }); k.t(at, 0.5, chHz(n) * 1.012, 0.2, { w: 'tri', vib: [5, 0.02], a: 0.06, dec: 0.4 }); })],
  'shriek': [0.7, loud, (k) => k.voice(0, 0.65, [900, 1500, 500], [2600, 3400, 1400], 0.7, { vib: [18, 0.08] })],
  'squawk': [0.5, loud, (k) => [0, 0.2].forEach((at) => k.voice(at, 0.17, [700, 1100, 600], [1800, 3000, 1600], 0.6, { am: [45, 0.5] }))],
  'kick': [0.4, loud, (k) => { k.n(0, 0.13, [600, 2600], 0.8, { a: 0.04, q: 1.6 }); k.thud(0.12, 90, 1.2, 0.18); k.knock(0.12, 300, 0.8); }],
  'glass': [0.5, mid, (k) => { [2100, 2900, 3700].forEach((f, i) => k.metal(i * 0.03, f, 0.4, 0.07)); k.n(0, 0.12, 4200, 0.7); }],
  'whirl': [0.3, soft, (k) => k.n(0, 0.28, [700, 2000, 900], 0.7, { a: 0.05, am: [22, 0.8] })],
  'fuse': [0.9, soft, (k) => k.n(0, 0.85, [3600, 5200], 0.5, { a: 0.05, dec: 1.5, am: [47, 0.6] })],
  'rope': [0.6, soft, (k) => { k.n(0, 0.5, [500, 1400, 500], 0.8, { a: 0.2, q: 1.5 }); k.t(0, 0.4, [120, 170], 0.3, { w: 'saw', am: [21, 0.8], bp: [600, 900] }); }],
  'roll': [0.9, mid, (k) => { for (let i = 0; i < 7; i++) k.thud(i * 0.12, 90 + (i % 2) * 22, 0.8, 0.1); }],
  'snap': [0.3, loud, (k) => { k.knock(0, 480, 1.2); k.thud(0, 130, 1, 0.12); k.knock(0.03, 340, 0.8); }],
  'coin': [0.5, mid, (k) => k.row(0, 0.07, 0.5, 'B5 E6', { duty: 0.25, len: 0.3 })],
};

const RATE = 44100, LEVEL = 0.16;
// The loudest twentieth of a second, heard the way ears do: low tones count for less.
function chLoudness(x) {
  const n = Math.round(RATE / 20), a = Math.exp((-2 * Math.PI * 250) / RATE), past = new Float32Array(n);
  let low = 0, sum = 0, most = 0;
  for (let i = 0; i < x.length; i++) {
    low = a * low + (1 - a) * x[i];
    const y = (x[i] - 0.75 * low) ** 2;
    sum += y - past[i % n];
    past[i % n] = y;
    if (sum > most) most = sum;
  }
  return Math.sqrt(most / n);
}
// All of a kind are brought to the same loudness.
export function chNoise(name) {
  const [length, level, recipe] = CH_NOISES[name], x = new Float32Array(Math.ceil((length + 0.02) * RATE));
  recipe(chKit(x, RATE));
  const peak = x.reduce((m, y) => Math.max(m, Math.abs(y)), 0), gain = Math.min((LEVEL * level) / (chLoudness(x) || 1), 0.7 / (peak || 1));
  return x.map((y) => y * gain);
}
const VARIES = ['step', 'run', 'march', 'word', 'word-right', 'sword', 'goblin-hurt', 'sling', 'stone-hit', 'stone-shield', 'wolf-bark', 'press']; // heard often: never quite the same twice
// up: how much higher than it is written (2: an octave)
export function chHear(name, up = 1) {
  if (CH_NOISES[name]) Sounds.noise(name, () => chNoise(name), up * (VARIES.includes(name) ? 0.94 + Math.random() * 0.12 : 1));
}
// Worked out one at a time while the walk begins, so that none is late.
export const chPrepareNoises = () => Sounds.prepareNoises(Object.keys(CH_NOISES).map((name) => [name, () => chNoise(name)]));
