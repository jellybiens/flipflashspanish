// What one hears: the game's own effects from the audio studio, and some for the bosses. [name, length, loudness, recipe]
import { level, musicState, playEffect, playMusic, pauseMusic, stopMusic } from '../_audio-studio/audio-engine.js';
import { CH_NOISES } from '../src/features/adventure/arcade/noises.js';

const NEW = {
  roar: [1.5, 1, (k) => { k.voice(0, 1.4, [90, 150, 120, 60], [500, 1200, 900, 350], 0.9, { am: [27, 0.6], a: 0.12 }); k.n(0.05, 1.3, [500, 1500, 400], 0.7, { a: 0.15, dec: 0.8 }); k.thud(0.05, 48, 0.9, 0.7); }],
  breath: [1.3, 1, (k) => { k.n(0, 1.25, [500, 2200, 900], 1, { a: 0.12, dec: 0.9, am: [34, 0.4] }); k.thud(0.05, 52, 0.8, 0.6); }],
  claw: [0.6, 1, (k) => { k.n(0, 0.2, [500, 2600], 0.8, { a: 0.05, q: 1.6 }); k.thud(0.2, 58, 1.2, 0.3); k.n(0.2, 0.14, [1800, 500], 0.8); }],
  struck: [0.35, 0.9, (k) => { k.n(0, 0.13, [900, 3600, 1800], 0.8, { a: 0.015, q: 2 }); k.thud(0.08, 105, 1, 0.14); k.metal(0.08, 1250, 0.25, 0.05); }],
  // into something thick: a dull blow, a crunch, and what breaks off
  bite: [0.5, 1, (k) => { k.thud(0, 82, 1.3, 0.22); k.n(0, 0.09, [2600, 500], 0.9, { a: 0.004 }); k.n(0.03, 0.2, [700, 260], 0.8, { a: 0.01, dec: 0.16 }); [0.09, 0.15, 0.24].forEach((at, i) => k.knock(at, 420 + i * 170, 0.4 - i * 0.1)); }],
  bones: [0.5, 0.9, (k) => [0, 0.05, 0.09, 0.15, 0.21, 0.3].forEach((at, i) => k.knock(at, 620 + ((i * 7) % 5) * 130, 0.9 - i * 0.1))],
  sweep: [0.8, 1, (k) => { k.n(0, 0.4, [400, 4200, 1500], 1, { a: 0.05, q: 1.6, dec: 0.4 }); k.metal(0.12, 900, 0.5, 0.2); k.thud(0.22, 70, 1, 0.3); }],
  // the Kraken: it comes out of the deep, and it hits wood
  deep: [2, 1, (k) => { k.voice(0, 1.9, [60, 95, 80, 42], [320, 800, 600, 220], 0.9, { am: [19, 0.55], a: 0.2 }); k.n(0.1, 1.7, [300, 900, 260], 0.6, { a: 0.3, dec: 1 }); k.thud(0.05, 38, 1, 0.9); }],
  rises: [1.6, 0.9, (k) => { k.n(0, 1.5, [300, 1800, 700], 0.8, { a: 0.4, dec: 0.9 }); k.thud(0.3, 44, 0.8, 0.8); [0.5, 0.75, 1].forEach((at) => k.n(at, 0.25, [2600, 900], 0.35, { a: 0.03 })); }],
  chop: [0.45, 1, (k) => { k.n(0, 0.08, [3400, 1100], 0.9, { a: 0.004 }); k.thud(0.02, 120, 0.9, 0.12); k.n(0.05, 0.25, [900, 300], 0.7, { a: 0.01, dec: 0.16 }); }],
  lash: [0.5, 1, (k) => { k.n(0, 0.24, [300, 2800, 1200], 0.9, { a: 0.09, q: 1.5 }); k.n(0.22, 0.08, [3800, 1500], 1, { a: 0.003 }); k.thud(0.23, 90, 1, 0.16); }],
  slam: [0.9, 1, (k) => { k.thud(0, 46, 1.4, 0.45); k.n(0, 0.18, [1400, 300], 1, { a: 0.004 }); [0.05, 0.12, 0.22, 0.3].forEach((at, i) => k.knock(at, 300 + ((i * 7) % 5) * 90, 0.8 - i * 0.12)); }],
  ink: [0.8, 0.9, (k) => { k.n(0, 0.35, [400, 1500, 700], 0.9, { a: 0.03, am: [40, 0.4] }); k.n(0.34, 0.35, [1800, 500], 0.8, { a: 0.01, dec: 0.2 }); k.thud(0.34, 85, 0.7, 0.16); }],
  creak: [0.9, 0.8, (k) => { k.voice(0, 0.8, [150, 210, 170, 130], [700, 1300, 900], 0.35, { am: [31, 0.85], a: 0.1 }); [0.5, 0.62].forEach((at) => k.knock(at, 260, 0.5)); }],
  planks: [0.8, 1, (k) => { [0, 0.04, 0.1, 0.17, 0.27, 0.4].forEach((at, i) => k.knock(at, 240 + ((i * 11) % 7) * 80, 1 - i * 0.13)); k.n(0, 0.2, [2200, 600], 0.8, { a: 0.004 }); k.thud(0, 70, 0.9, 0.2); }],
  ready: [0.6, 0.7, (k) => { k.knock(0, 520, 0.7); k.metal(0.06, 1500, 0.35, 0.14); k.metal(0.2, 2000, 0.3, 0.2); }],
  cannon: [1.3, 1, (k) => { k.thud(0, 40, 1.6, 0.6); k.n(0, 0.16, [4200, 700], 1, { a: 0.002 }); k.n(0.04, 1.1, [900, 160], 0.9, { a: 0.01, dec: 0.5 }); }],
  flies: [0.5, 0.5, (k) => k.n(0, 0.45, [2600, 1100, 500], 0.6, { a: 0.05, q: 4 })],
  sinks: [1.8, 1, (k) => { k.voice(0, 1.5, [70, 60, 44, 30], [600, 500, 300, 160], 0.7, { am: [15, 0.6], a: 0.1 }); k.n(0.5, 1.2, [1600, 400], 0.8, { a: 0.3, dec: 0.6 }); k.thud(0.6, 42, 1, 0.6); }],
  // Skull Island
  'ghost-king': [1.5, 1, (k) => { k.voice(0, 1.35, [110, 170, 140, 70], [700, 1700, 1100, 400], 0.8, { am: [13, 0.5], a: 0.14 }); k.voice(0.06, 1.3, [165, 250, 205, 100], [900, 2100, 1300, 500], 0.35, { am: [17, 0.6], a: 0.2 }); k.n(0.05, 1.2, [900, 2600, 700], 0.35, { a: 0.3, dec: 0.8 }); }],
  ghosts: [1.1, 0.7, (k) => { k.voice(0, 1, [260, 380, 300], [800, 1500, 900], 0.4, { am: [7, 0.4], a: 0.25 }); k.n(0, 0.9, [1200, 3000, 1000], 0.3, { a: 0.3, dec: 0.6 }); }],
  poof: [0.7, 0.9, (k) => { k.n(0, 0.5, [2600, 700, 300], 0.9, { a: 0.012, dec: 0.3 }); k.thud(0, 95, 0.6, 0.14); k.voice(0.02, 0.45, [320, 560], [1200, 2400], 0.18, { a: 0.05 }); }],
  clash: [0.7, 1, (k) => { k.metal(0, 1700, 0.9, 0.26); k.metal(0.01, 2350, 0.6, 0.2); k.n(0, 0.06, [5200, 2200], 0.8, { a: 0.002 }); k.thud(0, 140, 0.6, 0.1); }],
  pistol: [0.8, 1, (k) => { k.thud(0, 80, 1.3, 0.2); k.n(0, 0.1, [6000, 1500], 1, { a: 0.001 }); k.n(0.03, 0.6, [1500, 300], 0.6, { a: 0.01, dec: 0.3 }); }],
  won: [1.6, 0.9, (k) => k.row(0, 0.12, 0.45, 'D4+A4 F4+A4 A4+D5 D5+A5', { duty: 0.3, lp: 3000, len: 0.5 })],
};
const key = 'flip-flash-boss-demos';
let on = {}; try { on = JSON.parse(localStorage.getItem(key)) || {}; } catch { /* nothing kept */ }
export const sound = { effects: on.effects !== false, music: on.music !== false, voice: on.voice !== false };
const keep = () => { try { localStorage.setItem(key, JSON.stringify(sound)); } catch { /* fine without */ } };
level.music = 0.42;
export function hear(name, o) {
  if (!sound.effects) return;
  const v = NEW[name] || CH_NOISES[name];
  if (v) playEffect(name, [name, ...v], o);
}
let song = null;
export function music(tune) { song = tune; if (sound.music && tune) playMusic(tune, true); else stopMusic(); }
export function turn(what) { sound[what] = !sound[what]; keep(); if (what === 'music') { if (!sound.music) stopMusic(); else if (song) playMusic(song, true); } }
export { musicState, pauseMusic };
