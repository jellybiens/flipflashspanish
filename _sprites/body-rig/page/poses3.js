(function (root) {
  const s = Math.sin, PI = Math.PI, both = (o) => ({ R: { ...o }, L: { ...o } });
  const hang = { a: -78, e: 12 };
  const TESTS = {
    'T-pose': {}, 'Arms slightly lowered': both({ a: -18 }), 'Arms 45° down': both({ a: -45 }), 'Arms hanging': both(hang), 'Arms slightly raised': both({ a: 18 }), 'Arms 45° up': both({ a: 45 }), 'Arms fully raised': both({ a: 80 }),
    'Elbows half bent': both({ a: -35, e: 60, v: 60 }), 'Elbows fully bent': both({ a: -20, e: 130, v: 90 }), 'Head turned': { turn: 45, ...both(hang) }, 'Body turned': { twist: 34, ...both(hang) },
    'One leg raised': { R: { ...hang, hf: 70, k: 20 }, L: hang }, 'One knee bent': { R: { ...hang, hf: 30, k: 90 }, L: hang }, 'Legs apart': { R: { ...hang, hf: 30, ha: 6 }, L: { ...hang, hf: -25, ha: 6, k: 15 } },
  };
  const wave = (t) => s(t * 2 * PI), cyc = (t) => ((t % 1) + 1) % 1;
  const key = (t, K) => { t = cyc(t) * K.length; const i = Math.floor(t), a = K[i], b = K[(i + 1) % K.length], u = t - i, e = u * u * (3 - 2 * u); return a + (b - a) * e; };
  const MOVES = {
    stand: { name: 'Standing', n: 16, ms: 110, f: (t) => ({ R: { ...hang, a: -76 - 2 * wave(t) }, L: { ...hang, a: -76 - 2 * wave(t) }, nod: 0 }) },
    walk: { name: 'Walking', n: 12, ms: 75, f: (t) => { const g = (o) => ({ hf: key(o, [26, 8, -14, -22, 4, 30]), k: key(o, [6, 12, 6, 26, 58, 30]), p: key(o, [-8, 0, 4, 20, 8, -6]) }); return { pitch: 3, nod: -3, twist: 5 * wave(t), turn: -5 * wave(t), R: { a: -78, f: -28 * Math.cos(t * 2 * PI), e: 22, ...g(t) }, L: { a: -78, f: 28 * Math.cos(t * 2 * PI), e: 22, ...g(t + .5) } }; } },
    run: { name: 'Running', n: 10, ms: 60, f: (t) => { const g = (o) => ({ hf: key(o, [48, 18, -22, -34, 12, 58]), k: key(o, [30, 26, 18, 78, 112, 84]), p: key(o, [-4, 0, 18, 30, 12, 0]) }); return { pitch: 13, nod: -13, y: 1.6 + 1.8 * s(t * 4 * PI), R: { a: -72, f: -6 - 50 * Math.cos(t * 2 * PI), e: 84, ...g(t) }, L: { a: -72, f: -6 + 50 * Math.cos(t * 2 * PI), e: 84, ...g(t + .5) } }; } },
    arms: { name: 'Arms down and up', n: 28, ms: 75, f: (t) => both({ a: t < .5 ? -80 * (1 - Math.cos(t * 4 * PI)) / 2 : 80 * (1 - Math.cos(t * 4 * PI)) / 2 }) },
    wave: { name: 'Waving', n: 12, ms: 80, f: (t) => ({ tilt: 4, R: hang, L: { a: 28, e: 58 + 24 * wave(t), v: 90, w: 12 * wave(t) } }) },
    flex: { name: 'Bending the elbows', n: 20, ms: 75, f: (t) => both({ a: -12, e: 65 * (1 - Math.cos(t * 2 * PI)), v: 90 }) },
    punch: { name: 'Punching', n: 12, ms: 65, f: (t) => { const u = key(t, [0, .1, 1, .7]); return { twist: -22 * u + 6, turn: 22 * u - 6, pitch: 4 + 5 * u, nod: -4 - 5 * u, R: { a: -70, f: 20 + 62 * u, e: 120 - 112 * u, hf: -14, k: 8 }, L: { a: -66, f: 24, e: 112, hf: 22, k: 20 } }; } },
    kick: { name: 'Kicking', n: 16, ms: 70, f: (t) => { const u = key(t, [0, .45, 1, .4]), v = key(t, [0, 1, .1, .8]); return { pitch: -9 * u, nod: 9 * u, R: { ...hang, a: -50, f: -20 * u, hf: 88 * u, k: 92 * v }, L: { ...hang, a: -44 + 40 * u, k: 10 * u, hf: 5 * u } }; } },
    squat: { name: 'Squatting', n: 20, ms: 75, f: (t) => { const u = (1 - Math.cos(t * 2 * PI)) / 2; return { pitch: 24 * u, nod: -24 * u, ...both({ a: -78, f: 82 * u, e: 10, hf: 82 * u, k: 112 * u, p: -30 * u, ha: 5 * u }) }; } },
    jump: { name: 'Jumping', n: 18, ms: 65, f: (t) => { const c = key(t, [0, 1, 0, 0, 0, .7]), h = Math.max(0, s(Math.max(0, Math.min(1, (t - .25) / .5)) * PI)); return { pitch: 16 * c, nod: -16 * c, y: 15 * h, ...both({ a: -76 + 120 * h, f: 30 * c, e: 14, hf: 56 * c + 26 * h, k: 84 * c + 44 * h, p: -24 * c + 20 * h }) }; } },
    look: { name: 'Looking round', n: 24, ms: 85, f: (t) => ({ turn: 58 * wave(t), twist: 12 * wave(t), nod: 0, R: hang, L: hang }) },
    bend: { name: 'Bending the body', n: 24, ms: 80, f: (t) => ({ roll: 22 * wave(t), tilt: -10 * wave(t), pitch: 10 * (1 - Math.cos(t * 4 * PI)) / 2, R: { a: -60 + 20 * wave(t), e: 14 }, L: { a: -60 - 20 * wave(t), e: 14 } }) },
    turn: { name: 'Turning round', n: 30, ms: 90, spin: true, f: (t) => ({ view: (Math.round(t * 30) + (Math.round(t * 30) > 6 ? 1 : 0) + (Math.round(t * 30) > 22 ? 1 : 0)) * 11.25 }) },
  };
  root.Poses = { TESTS, MOVES, hang, both };
})(typeof globalThis !== 'undefined' ? globalThis : this);
