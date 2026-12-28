// Turns the notes of a tune into one loop of samples, a little at a time so that the page stays awake.
import { hz, makeKit } from './synth.js';

const HITS = {
  low: (k, at, v) => k.thud(at, 92, 0.34 * v, 0.16),
  'soft-low': (k, at, v) => k.thud(at, 78, 0.22 * v, 0.18),
  'soft-tick': (k, at, v) => k.n(at, 0.05, 2600, 0.11 * v),
  boom: (k, at, v) => { k.thud(at, 66, 0.5 * v, 0.34); k.n(at, 0.05, 500, 0.16 * v); },
  tap: (k, at, v) => k.knock(at, 260, 0.26 * v),
  tick: (k, at, v) => k.n(at, 0.04, 4200, 0.13 * v),
  jingle: (k, at, v) => { k.n(at, 0.09, 7200, 0.2 * v, { q: 2 }); k.n(at + 0.03, 0.06, 8800, 0.1 * v, { q: 2 }); },
  snare: (k, at, v) => { k.n(at, 0.13, [1900, 1300], 0.26 * v); k.thud(at, 180, 0.12 * v, 0.06); },
};
// A plucked string: a short burst of noise goes round and round, a little duller each time. It wraps round the end of the loop.
function pluck(out, rate, at, f, v, { dull, ring }, long) {
  const far = rate / f - 0.5, whole = Math.floor(far), part = far - whole, line = new Float32Array(whole + 2), size = line.length;
  const keep = 10 ** (-3 / (f * ring * (440 / f) ** 0.4)), n = Math.min(Math.round(long * rate), Math.round(ring * 1.6 * rate)), end = Math.round(0.03 * rate), from = Math.round(at * rate);
  let seed = 11 + Math.round(f), soft = 0, sum = 0, last = 0;
  for (let i = 0; i < size; i++) { seed = (seed * 16807) % 2147483647; soft += (1 - dull * 0.85) * ((seed / 2147483647) * 2 - 1 - soft); line[i] = soft; sum += soft; }
  let power = 0;
  for (let i = 0; i < size; i++) { line[i] -= sum / size; power += line[i] ** 2; }
  const loud = (0.5 * v) / Math.sqrt(power / size || 1);
  for (let i = 0, w = 0; i < n; i++) {
    const a = line[(w + size - whole) % size], b = line[(w + size - whole - 1) % size], y = a + part * (b - a);
    line[w] = keep * 0.5 * (y + last);
    last = y;
    w = (w + 1) % size;
    out[(from + i) % out.length] += y * loud * Math.min(1, i / 40, (n - i) / end);
  }
}
// carryOn: says whether it is still wanted.
export async function makeMusic(tune, rate, carryOn = () => true) {
  const beat = 60 / tune.bpm, out = new Float32Array(Math.round(tune.beats * beat * rate)), k = makeKit(out, rate, true), jobs = [];
  for (const p of tune.parts) for (const [at, long, note, v = 1] of p.list) jobs.push(() => {
    const f = hz(note), d = long * beat * p.hold;
    if (p.pluck) return pluck(out, rate, at * beat, f, p.v * v, p.pluck, d);
    k.s({ at: at * beat, d, f, v: p.v * v, dec: p.dec, ...p.o });
    if (p.air) k.s({ at: at * beat, d, w: 'noise', bp: f * 2, q: 3, v: p.air * v, a: 0.01, dec: 0.12, r: 0.03 }); // breath
  });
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
