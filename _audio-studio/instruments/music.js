// Turns the notes of a tune into one loop of samples, a little at a time so that the page stays awake.
import { hz, makeKit } from './synth.js';

const HITS = {
  low: (k, at, v) => k.thud(at, 92, 0.34 * v, 0.16),
  'soft-low': (k, at, v) => k.thud(at, 78, 0.22 * v, 0.18),
  'soft-tick': (k, at, v) => k.n(at, 0.05, 2600, 0.11 * v),
  boom: (k, at, v) => { k.thud(at, 66, 0.5 * v, 0.34); k.n(at, 0.05, 500, 0.16 * v); },
  tap: (k, at, v) => k.knock(at, 260, 0.26 * v),
  tick: (k, at, v) => k.n(at, 0.04, 4200, 0.13 * v),
  snare: (k, at, v) => { k.n(at, 0.13, [1900, 1300], 0.26 * v); k.thud(at, 180, 0.12 * v, 0.06); },
};
// carryOn: says whether it is still wanted.
export async function makeMusic(tune, rate, carryOn = () => true) {
  const beat = 60 / tune.bpm, out = new Float32Array(Math.round(tune.beats * beat * rate)), k = makeKit(out, rate, true), jobs = [];
  for (const p of tune.parts) for (const [at, long, note, v] of p.list) jobs.push(() => k.s({ at: at * beat, d: long * beat * p.hold, f: hz(note), v: p.v * v, dec: p.dec, ...p.o }));
  tune.hits.forEach(([at, what, v]) => jobs.push(() => HITS[what](k, at * beat, v)));
  let since = performance.now(), work = 0;
  for (const job of jobs) {
    job();
    if (performance.now() - since < 14) continue;
    work += performance.now() - since;
    await new Promise((f) => setTimeout(f));
    if (!carryOn()) return null;
    since = performance.now();
  }
  // a little room: what was heard three quarters of a beat ago, again and quieter; round the loop, so that there is no seam
  if (tune.echo) {
    const dry = out.slice(), far = Math.round(0.75 * beat * rate), n = out.length;
    for (let i = 0; i < n; i++) out[i] += tune.echo * dry[(i - far + n) % n] + tune.echo * 0.4 * dry[(i - 2 * far + 2 * n) % n];
  }
  // all tunes equally loud, and no peak too high
  let sum = 0;
  for (const y of out) sum += y * y;
  const gain = 0.13 / Math.sqrt(sum / out.length);
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * gain * 1.1) / 1.1;
  return { samples: out, ms: Math.round(work + performance.now() - since) };
}
