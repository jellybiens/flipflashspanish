// The game's own effects, and some for the sea. [length, loudness, recipe]
import { playEffect } from '../_audio-studio/audio-engine.js';
import { chHz } from '../src/features/adventure/arcade/synth.js';
import { CH_NOISES } from '../src/features/adventure/arcade/noises.js';

const NEW = {
  splash: [0.9, 0.9, (k) => { k.thud(0, 80, 0.8, 0.15); k.n(0, 0.35, [900, 3200, 1500], 1, { a: 0.02, dec: 0.2 }); k.n(0.2, 0.6, [2600, 900], 0.5, { a: 0.1, dec: 0.3 }); }],
  shot: [0.6, 1, (k) => { k.n(0, 0.3, [4200, 500], 1.2, { dec: 0.09 }); k.thud(0, 95, 1.2, 0.16); k.n(0.1, 0.45, [900, 300], 0.4, { dec: 0.2 }); }],
  boom: [1.4, 1, (k) => { k.thud(0, 46, 1.5, 0.7); k.n(0, 1, [2600, 220], 1.2, { dec: 0.35 }); k.n(0.25, 1, [700, 160], 0.6, { a: 0.1, dec: 0.5 }); [0.5, 0.62, 0.8].forEach((at, i) => k.knock(at, 380 - i * 60, 0.5)); }],
  song: [2.2, 0.7, (k) => [['A5', 0], ['C6', 0.35], ['B5', 0.7], ['E6', 1.05], ['D6', 1.45]].forEach(([n, at]) => { k.t(at, 0.5, chHz(n), 0.4, { w: 'sin', vib: [6, 0.02], a: 0.06, dec: 0.4 }); k.t(at, 0.5, chHz(n) * 1.012, 0.2, { w: 'tri', vib: [5, 0.02], a: 0.06, dec: 0.4 }); })],
  shriek: [0.7, 1, (k) => k.voice(0, 0.65, [900, 1500, 500], [2600, 3400, 1400], 0.7, { vib: [18, 0.08] })],
  squawk: [0.5, 0.9, (k) => [0, 0.2].forEach((at) => k.voice(at, 0.17, [700, 1100, 600], [1800, 3000, 1600], 0.6, { am: [45, 0.5] }))],
  kick: [0.4, 1, (k) => { k.n(0, 0.13, [600, 2600], 0.8, { a: 0.04, q: 1.6 }); k.thud(0.12, 90, 1.2, 0.18); k.knock(0.12, 300, 0.8); }],
  glass: [0.5, 0.8, (k) => { [2100, 2900, 3700].forEach((f, i) => k.metal(i * 0.03, f, 0.4, 0.07)); k.n(0, 0.12, 4200, 0.7); }],
  whirl: [0.3, 0.6, (k) => k.n(0, 0.28, [700, 2000, 900], 0.7, { a: 0.05, am: [22, 0.8] })],
  fuse: [0.9, 0.5, (k) => k.n(0, 0.85, [3600, 5200], 0.5, { a: 0.05, dec: 1.5, am: [47, 0.6] })],
  rope: [0.6, 0.6, (k) => { k.n(0, 0.5, [500, 1400, 500], 0.8, { a: 0.2, q: 1.5 }); k.t(0, 0.4, [120, 170], 0.3, { w: 'saw', am: [21, 0.8], bp: [600, 900] }); }],
  roll: [0.9, 0.7, (k) => { for (let i = 0; i < 7; i++) k.thud(i * 0.12, 90 + (i % 2) * 22, 0.8, 0.1); }],
  snap: [0.3, 1, (k) => { k.knock(0, 480, 1.2); k.thud(0, 130, 1, 0.12); k.knock(0.03, 340, 0.8); }],
  coin: [0.5, 0.7, (k) => k.row(0, 0.07, 0.5, 'B5 E6', { duty: 0.25, len: 0.3 })],
};
export const sound = { on: true };
export function hear(name, o) { const v = NEW[name] || CH_NOISES[name]; if (sound.on && v) playEffect(name, [name, ...v], o); }
