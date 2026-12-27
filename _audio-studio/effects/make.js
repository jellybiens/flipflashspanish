// Turns an effect into samples, all brought to about the same loudness for their kind.
import { Sounds } from '../game/sounds.js';
import { makeKit } from '../instruments/synth.js';

// The loudest twentieth of a second, heard the way ears do: low tones count for less.
export function loudness(x, rate) {
  const n = Math.round(rate / 20), a = Math.exp((-2 * Math.PI * 250) / rate);
  let low = 0, sum = 0, most = 0;
  const past = new Float32Array(n);
  for (let i = 0; i < x.length; i++) {
    low = a * low + (1 - a) * x[i];
    const y = (x[i] - 0.75 * low) ** 2;
    sum += y - past[i % n];
    past[i % n] = y;
    if (sum > most) most = sum;
  }
  return Math.sqrt(most / n);
}
export function makeEffect([, length, level, recipe], rate) {
  let x;
  if (typeof recipe === 'string') x = Float32Array.from(Sounds.samples(recipe));
  else {
    x = new Float32Array(Math.ceil((length + 0.02) * rate));
    recipe(makeKit(x, rate));
  }
  let peak = 0;
  for (const y of x) peak = Math.max(peak, Math.abs(y));
  const gain = Math.min((0.2 * level) / (loudness(x, rate) || 1), 0.85 / (peak || 1));
  for (let i = 0; i < x.length; i++) x[i] *= gain;
  return x;
}
