// The instruments: everything is worked out as samples, so there are no files. Used by the effects and the music.
const TAU = Math.PI * 2;
export const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const hz = (n) => (typeof n === 'number' ? n : 440 * 2 ** ((NOTE[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) - 9) / 12 + +n.slice(-1) - 4));

// A value that moves through a list of points, by equal ratios.
const glide = (p, x) => {
  if (!Array.isArray(p)) return p;
  const at = Math.max(0, Math.min(0.99999, x)) * (p.length - 1), i = Math.floor(at);
  return p[i] * (p[i + 1] / p[i]) ** (at - i);
};
// Takes the corners off the jumps of a square or a saw, which would sound harsh.
const blep = (p, dp) => (p < dp ? (p /= dp, p + p - p * p - 1) : p > 1 - dp ? (p = (p - 1) / dp, p * p + p + p + 1) : 0);

// out: the samples. loop: what goes past the end is laid over the beginning.
export function makeKit(out, rate, loop) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  /* One sound. at, d: seconds. f: pitch, or a list it glides through. w: sq, saw, tri, sin, noise, or crush (noise in steps of pitch f).
     v loudness, a attack, dec dying away, r release, duty of the square, vib [hz, share], am [hz, depth],
     bp/lp: filter pitch or list, q its sharpness, drive: rougher. */
  const s = ({ at = 0, d, f = 440, w = 'sq', v = 0.5, a = 0.003, dec = 9, r = 0.02, duty = 0.5, vib, am, bp, lp, q = 1.2, drive }) => {
    const from = Math.round(at * rate), n = Math.round(d * rate), damp = 1 / q;
    let p = 0, low = 0, band = 0, held = rnd();
    for (let i = 0; i < n; i++) {
      const t = i / rate, x = t / d;
      let hzNow = w === 'noise' ? 0 : glide(f, x);
      if (vib) hzNow *= 1 + vib[1] * Math.sin(TAU * vib[0] * t);
      const dp = hzNow / rate;
      p += dp;
      if (p >= 1) { p -= Math.floor(p); if (w === 'crush') held = rnd(); }
      let y;
      if (w === 'sin') y = Math.sin(TAU * p);
      else if (w === 'tri') y = 1 - 4 * Math.abs(p - 0.5);
      else if (w === 'saw') y = 2 * p - 1 - blep(p, dp);
      else if (w === 'noise') y = rnd();
      else if (w === 'crush') y = held;
      else { const o = (p + 1 - duty) % 1; y = (p < duty ? 1 : -1) + blep(p, dp) - blep(o, dp) + 1 - 2 * duty; }
      if (bp || lp) {
        const g = Math.tan(Math.PI * Math.min(0.45, glide(bp || lp, x) / rate)), h = 1 / (1 + g * (g + damp));
        const v1 = h * (band + g * (y - low)), v2 = low + g * v1;
        band = 2 * v1 - band;
        low = 2 * v2 - low;
        y = bp ? v1 * damp * 1.6 : v2;
      }
      if (drive) y = Math.tanh(y * drive) / Math.tanh(drive);
      let e = Math.min(1, t / a) * Math.exp(-t / dec) * Math.min(1, (d - t) / r);
      if (am) e *= 1 - am[1] * (0.5 + 0.5 * Math.sin(TAU * am[0] * t));
      const k = from + i;
      if (loop) out[k % out.length] += v * e * y;
      else if (k < out.length) out[k] += v * e * y;
      else return;
    }
  };
  const k = {
    s,
    // a tone, noise through a moving filter
    t: (at, d, f, v, o) => s({ at, d, f, v, dec: d * 0.6, ...o }),
    n: (at, d, bp, v, o) => s({ at, d, bp, v, w: 'noise', dec: d * 0.4, ...o }),
    // a row of notes, `step` seconds apart; '-' is a rest, 'C5+E5' together
    row: (at, step, v, names, o = {}) => names.split(' ').forEach((name, i) => name !== '-' && name.split('+').forEach((m, _, all) => s({ at: at + i * step, d: o.len || step * 1.6, f: hz(m) * (o.up || 1), v: v / Math.sqrt(all.length), dec: (o.len || step * 1.6) * 0.45, ...o }))),
    // a dull blow, a wooden knock, ringing metal
    thud: (at, f, v, d = 0.16) => s({ at, d, f: [f * 2.4, f * 1.1, f], w: 'sin', v, dec: d * 0.45 }),
    knock: (at, f, v) => { s({ at, d: 0.07, f: [f * 1.15, f], w: 'tri', v, dec: 0.02 }); s({ at, d: 0.02, w: 'noise', bp: f * 2.5, v: v * 0.6, dec: 0.006 }); },
    metal: (at, f, v, ring) => { [1, 2.32, 3.87, 5.21].forEach((m, i) => f * m < 9000 && s({ at, d: ring * 3, f: f * m, w: i ? 'sin' : 'tri', v: v / (1 + i * 0.9), a: 0.001, dec: ring / (1 + i * 0.6) })); s({ at, d: 0.03, w: 'noise', bp: 4200, v: v * 0.6, dec: 0.008 }); },
    // a throat: a rough tone through a mouth that opens and closes
    voice: (at, d, f, mouth, v, o) => { s({ at, d, f, w: 'saw', bp: mouth, q: 2.2, v: v * 1.6, a: 0.012, dec: d * 1.4, r: d * 0.3, ...o }); s({ at, d, f, w: 'sq', duty: 0.3, lp: 900, v: v * 0.28, a: 0.012, dec: d * 1.4, r: d * 0.3, ...o }); },
  };
  return k;
}
