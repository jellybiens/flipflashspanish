// Tunes are written as a melody in bars and a chord for each bar; the rest of the band is worked out from the chords.
//   a note   C D E F G A B with # or b, then ' (an octave up) or , (down), then how long: w 4 beats, t 3, h 2, d 1.5, q 1, z .75, e .5, s .25; '-' is a rest
//   ~A       a grace note before it, from the next step of the tune's own scale
//   form     which parts (a, b, c) one after the other; a small letter is the part alone, a capital has the second voice with it
//   chords   one for each bar, or two with a comma between them; in: { b: { lead: 'horn' } } gives a part a band of its own
const LONG = { w: 4, t: 3, h: 2, d: 1.5, q: 1, z: 0.75, e: 0.5, s: 0.25 };
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, NAME = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const pitch = (n) => STEP[n[0]] + (n[1] === '#') - (n[1] === 'b');
const name = (m) => NAME[m % 12] + (Math.floor(m / 12) - 1);
const chordOf = (c) => { const [, root, kind] = c.match(/^([A-G][#b]?)(.*)$/), r = pitch(root); return { r, tones: (kind === 'm' ? [0, 3, 7] : kind === 'o' ? [0, 3, 6] : kind === '5' ? [0, 7, 12] : kind === '7' ? [0, 4, 10] : [0, 4, 7]).map((x) => x + r) }; };
export const read = (text, m, id) => text.trim().split('|').map((bar, i) => {
  const l = bar.trim().split(/\s+/).map((w) => { const [, n, o, d] = w.match(/^~?([A-G][#b]?|-)([,']*)([whtdqzes])$/) || (() => { throw new Error(`${id}: ${w}`); })(); return [n === '-' ? null : 72 + pitch(n) + 12 * (o.split("'").length - o.split(',').length), LONG[d], w[0] === '~']; });
  const all = l.reduce((s, x) => s + x[1], 0);
  if (Math.abs(all - m) > 1e-6) throw new Error(`${id}: bar ${i + 1} has ${all} beats, not ${m}: ${bar}`);
  return l;
});

export const BAND = {
  flute: { o: { w: 'tri', a: 0.025, r: 0.06, vib: [5, 0.006] }, v: 0.3, hold: 0.95, dec: 1.6, air: 0.05 },
  whistle: { o: { w: 'sin', a: 0.015, r: 0.05, vib: [6, 0.008] }, v: 0.27, hold: 0.9, dec: 1.4, air: 0.07 },
  chip: { o: { duty: 0.25, a: 0.006, r: 0.03, lp: [3600, 2400] }, v: 0.15, hold: 0.9, dec: 0.7 },
  reed: { o: { duty: 0.12, a: 0.02, r: 0.04, lp: [2600, 2200], vib: [5.5, 0.005] }, v: 0.17, hold: 0.95, dec: 1.4 },
  fiddle: { o: { w: 'saw', a: 0.03, r: 0.05, lp: [2400, 1900], vib: [5.6, 0.007] }, v: 0.2, hold: 0.96, dec: 1.8 },
  horn: { o: { w: 'saw', a: 0.035, r: 0.06, lp: [700, 1300, 900] }, v: 0.24, hold: 0.92, dec: 1.6 },
  lead: { o: { duty: 0.5, a: 0.004, r: 0.03, lp: [3200, 2000], vib: [6, 0.004] }, v: 0.17, hold: 0.88, dec: 0.9 },
  // plucked: a string that is let go, and dies away by itself. dull: 0 a hard pick, 1 a soft finger; ring: seconds
  lute: { pluck: { dull: 0.35, ring: 0.9 }, v: 0.34, hold: 2 },
  harp: { pluck: { dull: 0.75, ring: 1.8 }, v: 0.33, hold: 3 },
  mandolin: { pluck: { dull: 0.1, ring: 0.5 }, v: 0.36, hold: 1.4 },
  guitar: { pluck: { dull: 0.5, ring: 1.2 }, v: 0.9, hold: 1.6 }, // plays the melody
  bell: { o: { w: 'sin', r: 0.1 }, v: 0.2, hold: 2.4, dec: 0.4 },
  pad: { o: { w: 'saw', a: 0.18, r: 0.2, lp: [500, 800, 500] }, v: 0.07, hold: 1, dec: 6 },
  organ: { o: { duty: 0.5, a: 0.02, r: 0.05, lp: 1500 }, v: 0.06, hold: 0.98, dec: 6 },
  bass: { o: { w: 'tri' }, v: 0.3, hold: 0.95, dec: 0.6 },
  growl: { o: { w: 'saw', lp: [900, 260], a: 0.004 }, v: 0.24, hold: 0.85, dec: 0.3 },
};
// How a chord of a bar is played: [beat, which tone, how long]. h: half the bar.
const CHORDS = {
  broken: (m) => Array.from({ length: m * 2 }, (_, i) => [i / 2, [0, 1, 2, 1][i % 4], 0.5]),
  roll: (m) => Array.from({ length: m * 2 }, (_, i) => [i / 2, (m === 3 ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3, 4, 3, 2, 1])[i], 0.5]),
  off: (m) => Array.from({ length: m }, (_, i) => [0, 1, 2].map((n) => [i + 0.5, n, 0.35])).flat(),
  lilt: () => [[0, 0, 1], [0.5, 1, 0.5], [1, 2, 0.5], [1.5, 3, 1], [2, 2, 0.5], [2.5, 1, 0.5]], // six in a bar, rocking
  strum6: () => [0, 1, 2].flatMap((n) => [[0, n, 0.9], [1, n, 0.4], [1.5, n, 0.9], [2.5, n, 0.4]]),
  waltz: (m) => Array.from({ length: m - 1 }, (_, i) => [0, 1, 2].map((n) => [i + 1, n, 0.6])).flat(),
  long: (m) => [0, 1, 2].map((n) => [0, n, m]),
  pulse: (m) => Array.from({ length: m * 2 }, (_, i) => [0, 1, 2].map((n) => [i / 2, n, 0.3])).flat(),
  gallop: (m) => Array.from({ length: m }, (_, i) => [[i, 0, 0.4], [i, 2, 0.4], [i + 0.5, 1, 0.2], [i + 0.75, 1, 0.2]]).flat(),
  stab: () => [0, 1, 2].flatMap((n) => [[0, n, 0.4], [1.5, n, 0.4]]),
};
const BASS = {
  half: (m) => (m === 3 ? [[0, 0, 2], [2, 7, 1]] : [[0, 0, 2], [2, 7, 2]]),
  long: (m) => [[0, 0, m]],
  lilt: () => [[0, 0, 1.4], [1.5, 7, 1.4]],
  ride: () => [[0, 0, 0.9], [1, 0, 0.45], [1.5, 7, 0.9], [2.5, 0, 0.45]],
  walk: (m) => [0, 7, 12, 7].slice(0, m).map((s, i) => [i, s, 1]),
  drive: (m) => Array.from({ length: m * 2 }, (_, i) => [i / 2, i % 4 === 3 ? 12 : 0, 0.5]),
  gallop: (m) => Array.from({ length: m }, (_, i) => [[i, 0, 0.5], [i + 0.5, 0, 0.25], [i + 0.75, 0, 0.25]]).flat(),
  creep: (m) => (m === 3 ? [[0, 0, 1.5], [1.5, 1, 1.5]] : [[0, 0, 1.5], [1.5, 0, 0.5], [2, 1, 1], [3, 0, 1]]),
  drone: (m) => [[0, 0, m], [0, 7, m]],
};
// [beat, what, how loud]
const DRUMS = {
  none: () => [],
  tabor: () => [[0, 'low', 1], [1.5, 'low', 0.5], [2, 'tap', 0.7], [3, 'low', 0.6], [3.5, 'tap', 0.5]],
  stroll: () => [[0, 'low', 0.8], [1, 'tick', 0.7], [2.5, 'low', 0.8], [3, 'tick', 0.7]],
  walk: () => [[0, 'low', 0.8], [1, 'tick', 0.6], [2, 'low', 0.6], [3, 'tick', 0.6], [3.5, 'tick', 0.35]],
  march: () => [[0, 'low', 1], [1, 'snare', 0.5], [2, 'low', 0.8], [2.5, 'low', 0.4], [3, 'snare', 0.6], [3.5, 'snare', 0.3], [3.75, 'snare', 0.3]],
  jig: () => [[0, 'low', 1], [0.5, 'tick', 0.35], [1, 'tap', 0.5], [1.5, 'low', 0.7], [2, 'tick', 0.35], [2.5, 'tap', 0.5]],
  lilt: () => [[0, 'soft-low', 1], [1, 'soft-tick', 0.7], [1.5, 'tap', 0.3], [2.5, 'soft-tick', 0.8]],
  ride: () => [[0, 'low', 1], [0.5, 'tick', 0.4], [1, 'tick', 0.5], [1.5, 'snare', 0.6], [2, 'tick', 0.4], [2.5, 'low', 0.6]],
  dance: () => [[0, 'low', 0.8], [1, 'jingle', 0.6], [1.5, 'low', 0.4], [2, 'low', 0.6], [3, 'jingle', 0.7], [3.5, 'jingle', 0.35]],
  waltz: () => [[0, 'low', 0.8], [1, 'tick', 0.5], [2, 'tick', 0.5]],
  drive: () => [0, 1, 2, 3].flatMap((i) => [[i, i % 2 ? 'snare' : 'low', i % 2 ? 0.7 : 1], [i + 0.5, 'tick', 0.45]]).concat([[2.5, 'low', 0.7]]),
  war: () => [[0, 'boom', 1], [0.75, 'low', 0.6], [1.5, 'low', 0.8], [2, 'boom', 0.8], [3, 'low', 0.7], [3.25, 'low', 0.5], [3.5, 'low', 0.7]],
  creep: () => [[0, 'boom', 0.8], [2.5, 'tap', 0.4], [3, 'tap', 0.5]],
};
const FILL = { 3: [1.5, 2, 2.5], 4: [2.5, 3, 3.25, 3.5, 3.75] };
export function tune(t) {
  const { m = 4, form, up = 0 } = t, parts = {}, hits = [], loud = (x) => (x % (m === 3 ? 1.5 : 2) === 0 ? 1 : x % 1 === 0 ? 0.92 : 0.84);
  const add = (who, note) => (parts[who] = parts[who] || []).push(note);
  let at = 0, bars = 0;
  const song = Object.fromEntries(['a', 'b', 'c'].filter((k) => t[k]).map((k) => [k, [read(t[k], m, `${t.id} ${k}`), t[`c${k}`].split(' ').map((c) => c.split(',').map(chordOf))]]));
  for (const [k, [mel, ch]] of Object.entries(song)) if (mel.length !== ch.length) throw new Error(`${t.id} ${k}: ${mel.length} bars, ${ch.length} chords`);
  const scale = new Set(Object.values(song).flatMap(([mel]) => mel.flat().filter((n) => n[0]).map((n) => n[0] % 12)));
  const above = (n) => { let q = n + 1; while (!scale.has(q % 12)) q++; return q; };
  [...form].forEach((f, turn) => {
    const k = f.toLowerCase(), [mel, ch] = song[k], both = f !== k;
    const { lead, second, chords, strum, bass, low = 'bass', drums = 'none' } = { ...t, ...t.in?.[k] };
    mel.forEach((bar, i) => {
      const now = (x) => ch[i][Math.min(ch[i].length - 1, Math.floor((x / m) * ch[i].length))];
      const starts = (x) => ch[i].length > 1 && x === m / ch[i].length;
      let b = 0;
      for (const [n, d, grace] of bar) {
        if (n) {
          const v = loud(b);
          if (grace) { add(lead, [at + b, 0.12, above(n) + up, 0.7]); add(lead, [at + b + 0.12, d - 0.12, n + up, v]); } else add(lead, [at + b, d, n + up, v]);
          // the second voice: the next tone of the chord, a third or more below
          if (both && d >= 0.5) for (let q = n - 3; q > n - 11; q--) if (now(b).tones.some((x) => (((x - q) % 12) + 12) % 12 === 0)) { add(second || lead, [at + b, d, q + up, 0.55 * v]); break; }
        }
        b += d;
      }
      CHORDS[chords](m).forEach(([x, n, d]) => { const c = now(x), base = 60 + ((((c.r + up + 5) % 12) + 12) % 12) - 5; add(strum, [at + x, d, base + c.tones[n % 3] - c.r + 12 * Math.floor(n / 3), loud(x)]); });
      BASS[bass](m).forEach(([x, s, d]) => { const c = now(x), root = 48 + ((((c.r + up + 8) % 12) + 12) % 12) - 8; add(low, [at + x, d, root + (starts(x) ? 0 : s), 1]); }); // not lower: a phone has no bass
      DRUMS[drums]().forEach(([x, what, v]) => x < m && hits.push([at + x, what, v]));
      if (i === mel.length - 1 && turn < form.length - 1 && !['none', 'stroll', 'lilt', 'waltz'].includes(drums)) FILL[m].forEach((x, j) => hits.push([at + x, 'low', 0.35 + j * 0.1]));
      at += m;
      bars++;
    });
  });
  return { ...t, beats: at, bars, parts: Object.entries(parts).map(([who, notes]) => ({ ...BAND[who], who, list: notes.map(([b, d, n, v]) => [b, d, name(n), v]) })), hits };
}
