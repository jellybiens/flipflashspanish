// The moves of the game, made anew for the skeleton from the words in ../moves.md. A pose says where hands and feet are (places with names, or [out from the middle, up, forwards] in pixels),
// how the body leans and how deep the hips are; hands() and leg() work out the joints. A foot that stands somewhere stays there while the body moves.
(function (root) {
  const rad = Math.PI / 180, { sin, cos, atan2, acos, hypot, round, max, min, abs, PI } = Math, clamp = (x, a, b) => max(a, min(b, x));
  const B = { shX: 6.5, shY: 44.5, chest: 41, waist: 33, hipX: 4.3, hip: 30, ank: 6, thigh: 14.5, shin: 9.5, up: 7.8, low: 10.7 };      // as in the rig
  const rx = ([x, y, z], d) => [x, y * cos(d * rad) - z * sin(d * rad), y * sin(d * rad) + z * cos(d * rad)], ry = ([x, y, z], d) => [x * cos(d * rad) + z * sin(d * rad), y, -x * sin(d * rad) + z * cos(d * rad)], rz = ([x, y, z], d) => [x * cos(d * rad) - y * sin(d * rad), x * sin(d * rad) + y * cos(d * rad), z];
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); };

  // ---- where a hand can be: the hand, and where the elbow likes to be
  const PLACE = {
    hang: [[8.5, 26.4, 2], [9.5, 37, -2]], loose: [[9.5, 28, 6], [10, 37, -2]], guard: [[3.5, 36, 13], [10, 37, 1]], ready: [[11.5, 33, 3], [13, 38, -5]], heart: [[2.6, 45, 9], [9.5, 35.5, 3]],
    hip: [[8.6, 32, 2], [16, 40, -4]], belt: [[-5, 33, 8.5], [7, 37, 5]], ownbelt: [[3, 32, 9], [11, 38, -1]], brow: [[3.5, 60, 11], [15, 51, 7]], nape: [[7, 58, -9], [15, 55, -3]], ear: [[11.5, 58, 2], [15, 48, 3]], crown: [[8.5, 61, 7], [14, 50, 8]],
    cock: [[14, 57, -8], [15, 46, -6]], high: [[9, 63, 3], [10, 53, 4]], highback: [[9, 61, -5], [13, 53, 1]], wide: [[22, 50, 2], [14, 47, 0]], out: [[20, 38, 3], [14, 41, 0]], front: [[5.5, 47, 18], [8, 43, 8]], back: [[11, 33, -12], [10, 38, -7]], cover: [[-.5, 51, 12.5], [9, 41, 9]],
    low: [[12, 29, -9], [13, 38, -7]], farup: [[-7, 57, 13], [3, 49, 9]], farlow: [[-9, 33, 10], [3, 39, 9]], chin: [[3, 49, 10.5], [9, 38, 5]], face: [[2, 55, 12], [12, 46, 8]], down: [[4, 30, 14], [7, 38, 6]], chest: [[3, 42, 10], [11, 37, 2]], far: [[-9, 45, 14], [3, 44, 9]], flat: [[19, 45, 7], [14, 44, 1]],
  };
  const unturn = (v, p) => ry(rx(rz(v, p.roll), -p.pitch), -p.twist);
  const chestAt = (p) => add([0, B.waist, 0], rz(rx([0, B.chest - B.waist, 0], p.pitch / 2), -p.roll / 2));
  // two bones from the shoulder to the hand; `w` in front of the place: given in the room, whatever the body does
  function hands(at, side, p) {
    const room = typeof at !== 'string' && at[0] === 'w'; let [h, e] = room ? at.slice(1) : typeof at === 'string' ? PLACE[at] : at; const m = side === 'R' ? -1 : 1; if (!h) throw new Error('no such place: ' + at);
    const bring = (q) => { q = [q[0] * m, q[1], q[2]]; return room ? add(unturn(add(q, chestAt(p), -1), p), [0, B.chest, 0]) : q; }; h = bring(h); e = bring(e);
    const s = [B.shX * m, B.shY, 0], v = add(h, s, -1), l = clamp(hypot(...v), 3.2, B.up + B.low - .15), d = unit(v), c = clamp((B.up ** 2 + l * l - B.low ** 2) / (2 * B.up * l), -1, 1), g = add(e, s, -1); let n = add(g, d, -dot(g, d)); if (hypot(...n) < .3) n = [m, 0, -.5]; n = unit(n);
    const u = add(d.map((x) => x * c), n, Math.sqrt(1 - c * c)), wr = add(add(s, d, l), add(s, u, B.up), -1); return { u: unit(u), l: unit(wr) };
  }
  const slerp = (a, b, t) => { const w = acos(clamp(dot(a, b), -1, 1)); if (w < .01) return b; if (w > 3.0) { const c = unit([b[2] - a[2] + .01, 1, a[0] - b[0]]); return t < .5 ? slerp(a, c, t * 2) : slerp(c, b, t * 2 - 1); } return add(a.map((x) => x * sin((1 - t) * w) / sin(w)), b, sin(t * w) / sin(w)); };
  function bones({ u, l, w }, side) {        // directions as angles of the rig
    const m = side === 'R' ? -1 : 1, a = Math.asin(clamp(u[1], -.9998, .9998)) / rad, h = atan2(u[2], m * u[0]) / rad, q = rz(ry(l, m * h), -m * a); return { a, h, f: 0, e: acos(clamp(q[0] * m, -1, 1)) / rad, v: atan2(q[1], q[2]) / rad, w: w || 0 };
  }

  // ---- a foot: [forwards, height of the sole, heel up, outwards]
  function leg([z, up, heel = 0, out = 0], side, p, hip0) {
    let y = B.ank + up, r; for (let n = 0; n < 7; n++) {
      // (one who sits: the thigh leaves the body at the seat, as in the rig)
      const hipUp = hip0 - (r ? 4.5 * clamp((r.hf - 50) / 35, 0, 1) : 0), dz = z - p.ahead, V = hipUp - y, aside = out > 8, dy = aside ? hypot(V, out) : V < 0 ? -hypot(V, out) : hypot(V, out), ha = (aside ? atan2(out, V) : atan2(out, max(abs(V), 10))) / rad, d = clamp(hypot(dz, dy), 6.5, B.thigh + B.shin - .02), k = acos(clamp((d * d - B.thigh ** 2 - B.shin ** 2) / (2 * B.thigh * B.shin), -1, 1)), hf = (atan2(dz, dy) + atan2(B.shin * sin(k), B.thigh + B.shin * cos(k))) / rad, K = k / rad;
      const P = clamp(heel - K + hf, -42, 60), T = (P + K - hf) * rad, an = hipUp - (B.thigh * cos(hf * rad) + B.shin * cos(hf * rad - k)) * cos(ha * rad), sole = min(an - 5 * cos(T) - max(8 * sin(T), -2.5 * sin(T)), an - 2.8);
      r = { hf, k: K, p: P, ha }; r.sole = sole; r.knee = hipUp - B.thigh * cos(hf * rad) - 2.8; y += up + 1 - sole;
    } return r;
  }
  const NUM = ['pitch', 'roll', 'twist', 'turn', 'nod', 'tilt', 'yaw', 'side', 'ahead', 'drop', 'air', 'x'];
  const BASE = { pitch: 0, roll: 0, twist: 0, turn: 0, nod: 0, tilt: 0, yaw: 0, side: 0, ahead: 0, drop: 0, air: 0, x: 0, Rw: 0, Lw: 0, R: 'hang', L: 'hang', RF: [0, 0, 0, 0], LF: [0, 0, 0, 0] };
  const four = (f) => [f[0], f[1] || 0, f[2] || 0, f[3] || 0];
  function pose(w) {          // words -> the rig's pose (land: in every view the lowest pixel stands on the ground)
    const o = { ground: 0, wide: true, view: 0, land: w.air < 1 ? 1 : 0 }; for (const k of NUM) if (k !== 'drop' && k !== 'air') o[k] = w[k];
    // legs cannot grow: the hips come down until both feet reach the ground
    let drop = w.drop; for (const f of [w.RF, w.LF]) if (f[1] < .6 && w.air < 1) { const d = hypot(f[0] - w.ahead, f[3]), heel = f[2] > 0 ? 5 * sin(min(f[2], 60) * rad) : 0; drop = max(drop, B.hip - B.ank - heel - Math.sqrt(max(0, 23.9 ** 2 - d * d))); }
    const hipUp = B.hip - drop, R = leg(w.RF, 'R', w, hipUp), L = leg(w.LF, 'L', w, hipUp), under = min(R.sole, L.sole, R.knee, L.knee, hipUp - 4.5); o.y = w.air - drop + max(0, 1 - under) * (w.air < 1 ? 1 : 0);
    o.R = { ...bones({ ...w.R, w: w.Rw }, 'R'), hf: R.hf, k: R.k, p: R.p, ha: R.ha }; o.L = { ...bones({ ...w.L, w: w.Lw }, 'L'), hf: L.hf, k: L.k, p: L.p, ha: L.ha }; return o;
  }
  const words = (w) => { const q = { ...BASE, ...w, RF: four(w.RF || BASE.RF), LF: four(w.LF || BASE.LF) }; for (const s of 'RL') q[s] = hands(q[s], s, q); return q; };
  const between = (a, b, t) => { const o = {}; for (const k of [...NUM, 'Rw', 'Lw']) o[k] = a[k] + (b[k] - a[k]) * t; for (const k of ['RF', 'LF']) o[k] = a[k].map((v, i) => v + (b[k][i] - v) * t); for (const s of 'RL') o[s] = { u: slerp(a[s].u, b[s].u, t), l: slerp(a[s].l, b[s].l, t) }; return o; };
  const EASE = { io: (u) => u * u * (3 - 2 * u), out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2, lin: (u) => u, hit: (u) => u ** 1.5 };

  const MOVES = {};
  // a move in keys: [how long it takes to get there, what changes, in which way]; what is not named stays as it was; `new: 1` starts again from the first pose
  function keys(id, group, name, text, first, K, o = {}) {
    const P = []; let w = { ...first }, t = 0; const start = words(w); P.push({ t: 0, p: start });
    for (const [ms, c, e] of K) { w = c.new ? { ...first, ...c } : { ...w, ...c }; P.push({ t: (t += ms), p: words(w), e: EASE[e || 'io'] }); }
    if (o.back) P.push({ t: (t += o.back), p: start, e: EASE.io }); if (o.rest) P.push({ t: (t += o.rest), p: P[P.length - 1].p, e: EASE.lin });
    const ms = o.ms || 60, n = max(2, round(t / ms)), all = t;
    MOVES[id] = { name, group, text, n, ms, once: !o.loop, f: (u) => { const T = (((u % 1) + 1) % 1) * all; let i = 1; while (i < P.length - 1 && P[i].t < T) i++; const a = P[i - 1], b = P[i]; return pose(between(a.p, b.p, b.e(clamp((T - a.t) / max(1, b.t - a.t), 0, 1)))); } };
  }
  // a move that comes round: the words for every moment
  const round_ = (id, group, name, text, n, ms, f) => { MOVES[id] = { name, group, text, n, ms, f: (t) => pose(words(f(((t % 1) + 1) % 1))) }; };
  const wave = (t) => sin(t * 2 * PI), up = (a, b, t) => a + (b - a) * (1 - cos(t * 2 * PI)) / 2;
  // one foot in its round: on the ground from front to back, then through the air
  const step = (t, { front, back, lift, on = .6, heel = 30, toe = 12 }) => { t = ((t % 1) + 1) % 1; if (t < on) { const u = t / on; return [front + (back - front) * u, 0, u < .2 ? -toe * (1 - u / .2) : u > .6 ? heel * ((u - .6) / .4) ** 1.5 : 0]; } const u = (t - on) / (1 - on), e = EASE.io(u); return [back + (front - back) * e, lift * sin(PI * min(1, u * 1.08)), heel * (1 - u) + (heel * .8) * sin(PI * u) * (u < .6 ? 1 : 0) * (1 - u / .6) - toe * u * u]; };

  // the ways he stands
  const STAND = {}, FIRM = { RF: [-5, 0, 0, 1], LF: [6, 0, 0, 1], drop: 1.5 }, ON = { RF: [-9, 0, 0, 1], LF: [8, 0, 0, 1], drop: 2.6, pitch: 5, nod: -4, twist: 10, turn: -10, R: 'guard', L: 'ready' };
  const SIT = { ahead: -6, drop: 24, pitch: -34, nod: 14, RF: [16, 0, -20, 3], LF: [13, 0, -12, 3], R: ['w', [10, 3.5, -16], [12, 12, -18]], L: ['w', [9, 12, 1], [13, 16, -8]] };
  const KNEEL = { ahead: -1, drop: 12.4, pitch: 20, nod: 12, RF: [-11, 0, 145, 1], LF: [8, 0, 0, 1], R: 'down', L: ['w', [5, 20, 11], [11, 27, 3]] };
  const COVER = { RF: [-14, 0, 0, 1], LF: [9, 0, 0, 1], drop: 5.6, pitch: 14, nod: 2, twist: -14, turn: 8, L: 'cover', R: 'low' };
  const CROUCH = { RF: [-5, 0, 0, 1], LF: [5, 0, 0, 1], drop: 8, pitch: 28, nod: -20, R: 'back', L: 'back' };
  const AIR = { air: 12, drop: 0, pitch: 10, nod: -8, RF: [-13, 5, 40], LF: [13, 6, -5], R: 'front', L: 'wide' };
  const LAND = [[90, { ...CROUCH, air: 0, drop: 11, twist: 0, R: 'out', L: 'out', yaw: 0 }, 'in'], [120, { drop: 10 }], [240, { new: 1 }]];

  root.Words = { PLACE, BASE, STAND, FIRM, ON, SIT, KNEEL, COVER, CROUCH, AIR, LAND, MOVES, keys, round_, pose, words, wave, up, step, clamp, EASE };
})(typeof globalThis !== 'undefined' ? globalThis : this);
