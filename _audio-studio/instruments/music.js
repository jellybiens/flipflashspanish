// Turns the notes of a tune into one loop of samples, a little at a time so that the page stays awake.
import { hz, makeKit } from './synth.js';

export async function makeMusic(tune, rate, carryOn = () => true) {
  const beat = 60 / tune.bpm, out = new Float32Array(Math.round(tune.beats * beat * rate)), k = makeKit(out, rate, true), jobs = [];
  for (const p of tune.parts) {
    let at = 0;
    for (const w of p.notes.trim().split(/\s+/)) {
      const [name, long] = w.split(':'), from = at * beat, d = +long * beat * p.hold;
      if (name !== '-') jobs.push(() => k.s({ at: from, d, f: hz(name), v: p.v, dec: p.dec, ...p.o }));
      at += +long;
    }
    if (Math.abs(at - tune.beats) > 0.001) throw new Error(`${tune.id}: a part has ${at} beats, not ${tune.beats}`);
  }
  const { v, bar, low, high } = tune.drums;
  for (let b = 0; b < tune.beats; b += bar) {
    low.forEach((x) => jobs.push(() => k.thud((b + x) * beat, 78, v, 0.18)));
    high.forEach((x) => jobs.push(() => k.n((b + x) * beat, 0.05, 2600, v * 0.5)));
  }
  let since = performance.now(), work = 0;
  for (const job of jobs) {
    job();
    if (performance.now() - since < 14) continue;
    work += performance.now() - since;
    await new Promise((f) => setTimeout(f));
    if (!carryOn()) return null;
    since = performance.now();
  }
  let peak = 0;
  for (const y of out) peak = Math.max(peak, Math.abs(y));
  for (let i = 0; i < out.length; i++) out[i] *= 0.6 / peak;
  return { samples: out, ms: Math.round(work + performance.now() - since) };
}
