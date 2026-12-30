// Every sound of the app, worked out here; there are no audio files. See docs/sounds.md.

import { settings } from './settings.js';

// ---- Sounds ----
// Every sound is worked out here as samples, so there are no files to load and they play offline.
export const Sounds = (() => {
  const RATE = 44100, TAU = Math.PI * 2;
  const pitch = (n) => 440 * Math.pow(2, ({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[n[0]] - (n[1] === 'b' ? 1 : 0)) / 12 + (+n.slice(-1) - 4)); // C5, Eb4
  // The instruments, writing into `out`. at and dur are in seconds, v is how loud.
  const band = (out) => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const add = (at, dur, fn) => {
      const from = Math.round(at * RATE), n = Math.min(out.length - from, Math.round(dur * RATE));
      for (let i = 0; i < n; i++) out[from + i] += fn(i / RATE);
    };
    const hiss = (at, dur, v, hz, fade) => {
      const a = Math.exp((-TAU * hz) / RATE);
      let low = 0;
      add(at, dur, (t) => {
        const x = rnd();
        low = a * low + (1 - a) * x;
        return v * (x - low) * Math.exp(-t / fade) * Math.min(1, t / 0.001);
      });
    };
    const b = {
      buzzer: (at, dur, f, v) =>
        add(at, dur, (t) => {
          let x = 0;
          for (let h = 1; h < 14; h++) x += (Math.sin(h * TAU * f * (t + 1 / RATE)) / h) * Math.exp(-h / 4);
          return v * x * Math.min(1, t / 0.012) * Math.min(1, (dur - t) / 0.05);
        }),
      arcade: (at, f, v, dur, ring = dur * 1.6, end = 0.012) =>
        add(at, dur, (t) => {
          let x = 0;
          for (let h = 1; h < 12 && h * f < 14000; h += 2) x += (Math.sin(h * TAU * f * (t + 1 / RATE)) / h) * Math.exp(-h / 7);
          return v * 0.5 * x * Math.min(1, t / 0.003) * Math.exp(-t / ring) * Math.min(1, (dur - t) / end);
        }),
      // one voice whose pitch follows hz(t); `soft`: the higher, the brighter
      voice: (at, dur, hz, v, soft, a, r, fade) => {
        let ph = 0;
        add(at, dur, (t) => {
          const f0 = hz(t);
          ph += (TAU * f0) / RATE;
          let x = 0;
          for (let h = 1; h < 14 && h * f0 < 12000; h += 2) x += (Math.sin(h * ph) / h) * Math.exp(-h / soft);
          return v * x * Math.exp(-t / fade) * Math.min(1, t / a) * Math.min(1, (dur - t) / r);
        });
      },
      // a small bell, for treasure
      bell: (at, f, v, ring) => add(at, ring * 4, (t) => v * (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 2.756 * t) * Math.exp(-t / (ring * 0.35))) * Math.min(1, t / 0.002) * Math.exp(-t / ring)),
      shaker: (at, v) => hiss(at, 0.07, v * 0.16, 6000, 0.018),
      drum: (at, v) => {
        let ph = 0;
        add(at, 0.25, (t) => {
          ph += (TAU * (150 + 170 * Math.exp(-t / 0.02))) / RATE;
          return v * 0.6 * Math.sin(ph) * Math.exp(-t / 0.06);
        });
        hiss(at, 0.05, v * 0.12, 1500, 0.012);
      },
      // "beat/length:C5+E5 ..." with `beat` seconds to the beat
      tune: (beat, v, notes) =>
        notes.split(' ').forEach((w) => {
          const [when, names] = w.split(':'), [at, dur] = when.split('/'), all = names.split('+');
          all.forEach((n) => b.arcade(at * beat, pitch(n), v / Math.sqrt(all.length), dur * beat));
        }),
      hits: (what, beat, v, beats) => beats.split(' ').forEach((at) => b[what](at * beat, v)),
    };
    return b;
  };
  // A little room round the fanfares.
  const room = (x) => {
    const wet = new Float32Array(x.length);
    [[1557, 0.62], [1867, 0.6], [2205, 0.57]].forEach(([d, g]) => {
      const c = new Float32Array(x.length);
      for (let i = 0; i < x.length; i++) {
        c[i] = x[i] + (i >= d ? g * c[i - d] : 0);
        if (i >= d) wet[i] += c[i - d] / 3;
      }
    });
    for (let i = 0; i < x.length; i++) x[i] += 0.13 * wet[i];
  };
  // [length in samples, loudness, fanfare?, the notes]
  const recipes = {
    // three quick notes stepping up, dying away like a marimba's
    right: [19812, 0.92284, false, (b) => [392, 493.9, 587.3].forEach((f, i) => b.arcade(i * 0.075, f, 0.6 + i * 0.12, i < 2 ? 0.1 : 0.3, i < 2 ? 0.07 : 0.11, 0.015))],
    wrong: [13651, 0.97695, false, (b) => {
      b.buzzer(0, 0.1, 185, 0.5);
      b.buzzer(0.14, 0.17, 165, 0.5);
    }],
    // five, ten and fifteen right answers in a row, a little grander each time
    streak5: [23337, 0.93192, true, (b) => b.tune(0.07, 0.6, '0/.9:C5 1/.9:G5 2/.9:E5 3/2.6:C6')],
    streak10: [40829, 0.93812, true, (b) => b.tune(0.07, 0.65, '0/.9:C5 1/.9:E5 2/.9:G5 3/1.4:C6 4.6/.9:D5 5.6/.9:G5 6.6/.9:B5 7.6/3:D6+G5')],
    streak15: [58790, 0.90431, true, (b) => {
      b.tune(0.07, 0.7, '0/.9:C5 1/.9:E5 2/.9:G5 3/1.4:C6 4.6/.9:D5 5.6/.9:G5 6.6/.9:B5 7.6/1.4:D6 9.2/.6:E5 9.8/.6:G5 10.4/.6:C6 11/.6:E6 11.6/1:G6+C6 12.8/3.4:C5+E6+C7');
      b.hits('shaker', 0.07, 0.9, '0 1 2 3 4.6 5.6 6.6 7.6 9.2 10.4 11.6 12.8');
    }],
    lesson: [95918, 0.84357, true, (b) => {
      b.tune(0.075, 0.7, '0/.9:C5 1/.9:E5 2/.9:G5 3/.9:C6 4/1.5:E6 6/.9:D5 7/.9:F5 8/.9:A5 9/.9:D6 10/1.5:F6 12/.9:G5 13/.9:B5 14/.9:D6 15/.9:G6 16/1.4:E6+C6 18/.9:E6+C6 19.2/.9:E6+C6 20.4/6:C5+G5+E6+C7');
      b.hits('shaker', 0.075, 0.9, '0 2 4 6 8 10 12 14 16 18 19.2 20.4');
      b.hits('drum', 0.075, 0.5, '0 4 6 10 12 16 18 19.2 20.4');
    }],
    // a lost lesson: four even steps in two voices, each half a step lower, then a low chord with a drum
    fail: [41895, 0.835, true, (b) => {
      ['E4+G4', 'Eb4+Gb4', 'D4+F4', 'Db4+E4', 'A3+C4+E4'].forEach((names, i) => {
        const all = names.split('+'), last = i === 4;
        all.forEach((n) => b.arcade(i * 0.1, pitch(n), 0.75 / Math.sqrt(all.length), last ? 0.5 : 0.085, last ? 0.3 : 0.11, last ? 0.06 : 0.02));
      });
      b.voice(0.4, 0.48, () => pitch('A2'), 0.34, 3, 0.008, 0.1, 0.336);
      [[0, 0.5], [0.2, 0.5], [0.4, 0.8]].forEach(([at, v]) => b.drum(at, v));
    }],
    // beaten by a boss: a short sad tune, soft and slow
    failBoss: [77175, 1.26, false, (b) => {
      [[0, 659.3, 0.2], [0.2, 523.3, 0.2], [0.4, 440, 0.34], [0.8, 493.9, 0.2], [1, 415.3, 0.7]].forEach(([at, f, d]) => b.arcade(at, f, 0.5, d, d * 1.5, 0.04));
      [[0, 220, 0.38], [0.4, 174.6, 0.38], [0.8, 164.8, 0.85]].forEach(([at, f, d]) => b.voice(at, d, () => f, 0.3, 2, 0.015, 0.12, d * 1.3));
    }],
    // beaten by the boss of a world: a slow march down in two voices, with a drum
    failWorld: [83790, 0.85, false, (b) => {
      [[0, 440, 523.3], [0.24, 392, 493.9], [0.48, 349.2, 440], [0.72, 329.6, 392], [0.98, 293.7, 349.2], [1.22, 220, 329.6]].forEach(([at, low, high], i) => {
        const d = i < 5 ? 0.2 : 0.62;
        [low, high].forEach((f) => b.arcade(at, f, 0.42, d, d * 1.6, 0.03));
        if (i % 2 === 0 || i === 5) b.drum(at, 0.6);
      });
      b.voice(1.22, 0.62, () => 110, 0.32, 3, 0.01, 0.2, 9);
    }],
    // a chest opens: a run up a scale of its own, little bells above it, and a chord to rest on
    treasure: [63945, 0.92, true, (b) => {
      b.tune(0.062, 0.6, '0/.9:F5 1/.9:A5 2/.9:B5 3/.9:C6 4/.9:E6 5/.9:G6 6.6/1.5:A6+D6 8.4/1.5:B6+E6 10.4/7:C7+G6+E6+C6');
      /** @type {[number, string][]} */ ([[0.5, 'E7'], [2.5, 'G7'], [4.5, 'B7'], [10.4, 'G7'], [11.6, 'C8'], [12.8, 'E8']]).forEach(([at, n]) => b.bell(at * 0.062, pitch(n), 0.16, 0.12));
      b.hits('shaker', 0.062, 0.7, '0 2 4 6.6 8.4 10.4');
    }],
  };
  const made = {};
  const samples = (name) => {
    if (made[name]) return made[name];
    const [length, gain, fanfare, write] = recipes[name];
    const out = new Float32Array(length);
    write(band(out));
    if (fanfare) room(out);
    for (let i = 0; i < length; i++) out[i] *= gain * Math.min(1, (length - i) / (RATE * (fanfare ? 0.05 : 0.02)));
    return (made[name] = out);
  };
  const buffers = {};
  let ctx = null, playing = null, until = 0, later = 0; // until: when a lesson's fanfare is over
  const LOW = 0.2; // how loud everything is while a question is spoken (1: as always)
  let mix = null, low = false; // mix: what all sounds go through
  const start = (name, level) => {
    if (!buffers[name]) {
      const data = samples(name);
      buffers[name] = ctx.createBuffer(1, data.length, RATE);
      buffers[name].getChannelData(0).set(data);
    }
    clearTimeout(later);
    if (playing) playing.stop(); // a new result cuts off the last one
    until = name === 'lesson' ? Date.now() + (recipes[name][0] / RATE) * 1000 : 0;
    playing = ctx.createBufferSource();
    playing.buffer = buffers[name];
    playing.playbackRate.value = Math.pow(2, level / 12); // the same sound, `level` semitones higher
    playing.connect(mix);
    playing.start();
  };
  const awake = (go) => {
    if (!settings.sounds) return;
    try {
      if (!ctx) {
        const own = /** @type {any} */ (window), phone = own.navigator; // iPhones have names of their own
        if (phone.audioSession) phone.audioSession.type = 'ambient'; // mix with music, obey the silent switch
        ctx = new (own.AudioContext || own.webkitAudioContext)();
        mix = ctx.createGain();
        mix.gain.value = low ? LOW : 1;
        mix.connect(ctx.destination);
      }
      if (ctx.state === 'running') return go();
      const asked = Date.now();
      // the phone put audio to sleep: wake it, but never play a result long after it happened
      ctx.resume().then(() => settings.sounds && Date.now() - asked < 400 && go()).catch(() => {});
    } catch (error) {} // sound must never get in the way of the game
  };
  const play = (name, level = 0) => awake(() => start(name, level));
  // The noises of the arcade lessons (adventure/arcade/noises.js): short, and many at once; none cuts off another.
  const noises = {}; // the samples of each, and its buffer once it has been heard
  return {
    samples,
    // Pitch follows the streak: every right answer in a row sounds a little higher than the last, by about a third
    // of a semitone, up to half an octave after twenty. Every fifth is a fanfare, at the height the streak has
    // reached, and the climb goes on after it. A wrong answer empties the streak, so it starts again at the bottom.
    correct(streak) {
      const level = Math.min(6, (Math.max(1, streak) - 1) * 0.3);
      if (streak && streak % 5 === 0) play('streak' + Math.min(streak, 15), level); // 20 repeats the grandest, higher
      else play('right', level);
    },
    right: () => play('right'),
    // Everything steps back while a voice says something that has to be understood: quickly down, gently up again.
    hushed(on) {
      if (on === low) return;
      low = on;
      if (mix) mix.gain.setTargetAtTime(on ? LOW : 1, ctx.currentTime, on ? 0.03 : 0.15);
    },
    wrong: () => play('wrong'),
    lesson: () => play('lesson'), // in place of the last answer's sound
    // The summary of a session that was lost: against the boss of a world, any other boss, or in a lesson.
    fail: (boss) => play(boss === 'final' ? 'failWorld' : boss ? 'failBoss' : 'fail'),
    // Something was opened and holds a reward: once, however much is in it. It waits for a fanfare to end.
    treasure() {
      clearTimeout(later);
      const wait = until - Date.now();
      if (wait > 0 && playing) later = setTimeout(() => play('treasure'), wait);
      else play('treasure');
    },
    // make(): its samples. rate: how much higher and faster
    noise: (name, make, rate = 1) => awake(() => {
      const n = noises[name] || (noises[name] = { data: make(), buffer: null });
      if (!n.buffer) {
        n.buffer = ctx.createBuffer(1, n.data.length, RATE);
        n.buffer.getChannelData(0).set(n.data);
      }
      const src = ctx.createBufferSource();
      src.buffer = n.buffer;
      src.playbackRate.value = rate;
      src.connect(mix);
      src.start();
    }),
    prepareNoises(list) {
      const todo = settings.sounds ? list.filter(([name]) => !noises[name]) : [];
      const next = () => {
        const one = todo.shift();
        if (!one) return;
        noises[one[0]] = noises[one[0]] || { data: one[1](), buffer: null };
        setTimeout(next, 25);
      };
      if (todo.length) setTimeout(next, 500);
    },
    // Works the sounds out one at a time while a lesson opens, so the first one isn't late.
    prepare() {
      const todo = settings.sounds ? Object.keys(recipes).filter((name) => !made[name]) : [];
      const next = () => {
        const name = todo.shift();
        if (!name) return;
        samples(name);
        setTimeout(next, 40);
      };
      if (todo.length) setTimeout(next, 300);
    },
  };
})();
