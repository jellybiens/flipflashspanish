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
