// Plays: several effects at once, one piece of music, three volumes, and a limit so that nothing gets too loud.
import { makeEffect } from './effects/make.js';
import { makeMusic } from './instruments/music.js';

const RATE = 44100, AT_ONCE = 8;
let ctx, master, fx, music, song = null, wanted = 0;
const made = new Map(), playing = new Set();
export const level = { master: 0.8, music: 0.5, effects: 0.9, mute: false };

export function setLevels() {
  if (!ctx) return;
  const to = (g, v) => g.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
  to(master, level.mute ? 0 : level.master ** 2 * 1.5);
  to(fx, level.effects ** 2 * 1.2);
  to(music, level.music ** 2 * 0.5);
}
function wake() { // only ever from a touch
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const guard = ctx.createDynamicsCompressor();
    Object.entries({ threshold: -8, knee: 4, ratio: 14, attack: 0.002, release: 0.12 }).forEach(([k, v]) => (guard[k].value = v));
    [master, fx, music] = [0, 0, 0].map(() => ctx.createGain());
    fx.connect(master); music.connect(master); master.connect(guard); guard.connect(ctx.destination);
    [master, fx, music].forEach((g) => (g.gain.value = 0));
    setLevels();
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
const buffer = (samples) => { const b = ctx.createBuffer(1, samples.length, RATE); b.getChannelData(0).set(samples); return b; };

// key: 'SWORD-02'. up: a little higher or lower, for what is heard often. Gives how long it lasts.
export function playEffect(key, version, { up = 1, after = 0 } = {}) {
  wake();
  if (!made.has(key)) made.set(key, buffer(makeEffect(version, RATE)));
  const n = ctx.createBufferSource();
  n.buffer = made.get(key);
  n.playbackRate.value = up;
  n.connect(fx);
  if (playing.size >= AT_ONCE) [...playing][0].stop();
  playing.add(n);
  n.onended = () => { playing.delete(n); n.disconnect(); };
  n.start(ctx.currentTime + after);
  return n.buffer.duration / up;
}
export const lengthOf = (version) => makeEffect(version, RATE).length / RATE;
export function stopEffects() { playing.forEach((n) => n.stop()); }
export const busy = () => playing.size;

// ---- Music ----
const now = () => (song.paused ? song.at : song.loop ? (song.at + ctx.currentTime - song.since) % song.buffer.duration : Math.min(song.buffer.duration, song.at + ctx.currentTime - song.since));
export const musicState = () => (song ? { id: song.id, at: now(), of: song.buffer.duration, paused: song.paused, loop: song.loop } : null);
function run(at) {
  const n = ctx.createBufferSource(), g = ctx.createGain();
  n.buffer = song.buffer;
  n.loop = song.loop;
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.03);
  n.connect(g).connect(music);
  n.start(0, at);
  n.onended = () => { n.disconnect(); g.disconnect(); if (song && song.node === n) song = null; };
  Object.assign(song, { node: n, gain: g, at, since: ctx.currentTime, paused: false });
}
function hush(s, fade) {
  const n = s.node;
  s.node = null;
  if (!n) return;
  s.gain.gain.cancelScheduledValues(ctx.currentTime);
  s.gain.gain.setTargetAtTime(0, ctx.currentTime, fade / 4);
  n.stop(ctx.currentTime + fade);
}
export async function playMusic(tune, loop) {
  wake();
  const mine = ++wanted, r = await makeMusic(tune, RATE, () => mine === wanted);
  if (!r || mine !== wanted) return null;
  if (song) hush(song, 0.4);
  song = { id: tune.id, buffer: buffer(r.samples), loop };
  run(0);
  return r.ms;
}
export function pauseMusic() {
  if (!song) return;
  wake();
  if (song.paused) return run(song.at);
  const at = now();
  hush(song, 0.05);
  Object.assign(song, { at, paused: true });
}
export function restartMusic() { if (song) { wake(); hush(song, 0.05); run(0); } }
export function stopMusic() { wanted++; if (song) hush(song, 0.25); song = null; }
export function setLoop(on) {
  if (!song || song.loop === on) return;
  const at = now(), was = song.paused;
  hush(song, 0.05);
  song.loop = on;
  if (was) Object.assign(song, { at, paused: true });
  else run(at);
}
// Nothing plays, and nothing is worked out, while the page is not looked at.
document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
