// A flat figure on a skeleton in space: 17 drawn views, one skeleton, one body.
// Limbs are sausages round a bent line, joints are balls; every pixel is looked up in the drawing (never blended).
(function (root) {
  const CH = '.0123456789abcdefghijklmnop', rad = Math.PI / 180;
  const LINE = 5, GREY = [12, 13, 14, 15], INK = 17;
  const TORSO = 0, HEAD = 1, PELVIS = 2, ARM = { R: 3, L: 4 }, LEG = { R: 5, L: 6 }, FOOT = { R: 7, L: 8 };
  const NAMES = ['body', 'head', 'hips', 'right arm', 'left arm', 'right leg', 'left leg', 'right foot', 'left foot'];
  // the one skeleton, in pixels: x = his left, y = up, z = forwards
  const B = { shX: 6.5, shY: 44.5, neckY: 49, chestY: 41, waistY: 33, hipX: 4.3, hipY: 30, kneeY: 15.5, ankY: 6, up: 7.8, fore: 6.1, hand: 4.6, head: 15 };
  const other = { R: 'L', L: 'R' };
  const REST = { view: 0, yaw: 0, x: 0, y: 0, side: 0, ahead: 0,      // yaw: he turns round himself; side, ahead: steps to his left, forwards
    pitch: 0, roll: 0, twist: 0, turn: 0, nod: 0, tilt: 0, ground: 1,
    R: { a: 0, f: 0, h: 0, e: 0, w: 0, v: 0, hf: 0, ha: 0, k: 0, p: 0 }, L: { a: 0, f: 0, h: 0, e: 0, w: 0, v: 0, hf: 0, ha: 0, k: 0, p: 0 } };
  const LIMITS = { a: [-90, 80], f: [-60, 170], h: [-25, 110], e: [0, 145], w: [-60, 60], v: [-90, 90], hf: [-50, 110], ha: [-8, 75], k: [0, 140], p: [-45, 45], pitch: [-52, 62], roll: [-30, 30], twist: [-45, 45], turn: [-80, 80], nod: [-35, 35], tilt: [-30, 30] };
  const WIDE = { ...LIMITS, a: [-90, 90], h: [-180, 180], e: [0, 150], v: [-180, 180], k: [0, 145], hf: [-60, 140], ha: [-8, 100], p: [-78, 60] };      // for poses4.js, which works its angles out from places
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function full(p = {}) {
    const o = { ...REST, ...p, R: { ...REST.R, ...p.R }, L: { ...REST.L, ...p.L } };
    for (const k of ['pitch', 'roll', 'twist', 'turn', 'nod', 'tilt']) o[k] = clamp(o[k], ...LIMITS[k]);
    const A = o.wide ? WIDE : LIMITS; for (const s of 'RL') for (const k in A) if (k in o[s]) o[s][k] = clamp(o[s][k], ...A[k]);
    return o;
  }
  const mix = (a, b, t) => { a = full(a); b = full(b); const o = { R: {}, L: {} }; for (const k in a) if (k !== 'R' && k !== 'L') o[k] = a[k] + (b[k] - a[k]) * t; for (const s of 'RL') for (const k in a[s]) o[s][k] = a[s][k] + (b[s][k] - a[s][k]) * t; o.view = t < .5 ? a.view : b.view; return o; };

  // ---- space
  const rx = ([x, y, z], d) => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [x, y * c - z * s, y * s + z * c]; };   // + : the top comes forwards
  const ry = ([x, y, z], d) => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [x * c + z * s, y, -x * s + z * c]; };
  const rz = ([x, y, z], d) => { const c = Math.cos(d * rad), s = Math.sin(d * rad); return [x * c - y * s, x * s + y * c, z]; };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const len = (a) => Math.hypot(...a);

  function space(p) {          // the joints of a pose in space
    const J = {}, up = (v) => rz(rx(ry(v, p.twist), p.pitch), -p.roll), half = (v) => rz(rx(ry(v, p.twist * .5), p.pitch * .5), -p.roll * .5);
    J.pelvis = [0, 29, 0]; J.waist = [0, B.waistY, 0];
    J.chest = add(J.waist, half([0, B.chestY - B.waistY, 0])); J.neck = add(J.chest, up([0, B.neckY - B.chestY, 0]));
    const hd = (v) => up(rz(rx(ry(v, p.turn), p.nod), -p.tilt)); J.head = add(J.neck, hd([0, B.head - 4, 0]));
    for (const s of 'RL') {
      const q = p[s], m = s === 'R' ? -1 : 1, lift = Math.sin(q.a * rad) * Math.cos(q.f * rad);
      const turn = (v) => up(ry(rx(rz(v, m * q.a), q.f * clamp(q.a / 12, -1, 1)), -m * q.h));
      const sh = add(J.chest, up([m * B.shX, B.shY - B.chestY + (lift > 0 ? 1.6 : .6) * lift, 0]));
      const d = [m, 0, 0], b = [0, Math.sin(q.v * rad), Math.cos(q.v * rad)], at = (e) => turn(add(d.map((x) => x * Math.cos(e * rad)), b, Math.sin(e * rad)));
      J['sh' + s] = sh; J['el' + s] = add(sh, at(0), B.up); J['wr' + s] = add(J['el' + s], at(q.e), B.fore); J['ti' + s] = add(J['wr' + s], at(q.e + q.w), B.hand);
      const hip = [m * B.hipX, B.hipY - (p.wide ? 4.5 * clamp((q.hf - 50) / 35, 0, 1) : 0), 0], leg = (v) => rz(rx(v, -q.hf), m * q.ha);      // thigh forwards, then out
      const th = leg([0, -1, 0]), sn = leg([0, -Math.cos(q.k * rad), -Math.sin(q.k * rad)]);
      J['hi' + s] = hip; J['kn' + s] = add(hip, th, B.hipY - B.kneeY); J['an' + s] = add(J['kn' + s], sn, B.kneeY - B.ankY);
      const fo = leg(rx([0, 0, 1], q.p + q.k)); J['to' + s] = add(add(J['an' + s], fo, 7), sn, 3); J['he' + s] = add(add(J['an' + s], fo, -2), sn, 5);
    }
    return J;
  }

  // ---- no part through another: turn the limb out until it is free
  function clear(p0) {
    const p = full(p0), note = [];
    for (const s of 'RL') {
      for (let n = 0; n < 60; n++) {
        const J = space(p), hit = (() => {
          for (const [a, b, r] of [['sh', 'el', 0], ['el', 'wr', .2], ['wr', 'ti', .5]]) for (const t of [.35, .7, 1]) {
            if (a === 'sh' && t < .5) continue;
            const q = add(J[a + s], add(J[b + s], J[a + s], -1), t), c = q[1] > B.waistY - 1 ? add(J.chest, [0, 0, 0]) : [0, 0, 0];
            const lo = q[1] < B.waistY - 1, w = lo ? 7.9 : 6.2, d = 4.6;
            if (q[1] > 22 && q[1] < J.neck[1] && ((q[0] - c[0]) / (w + r)) ** 2 + ((q[2] - c[2]) / (d + r)) ** 2 < 1) return 'body';
            if (len(add(q, J.head, -1)) < 10.5 + r) return 'head';
          } return null;
        })();
        if (!hit) break; if (!n) note.push(NAMES[ARM[s]] + ' kept out of the ' + hit);
        const q = p[s]; if (Math.abs(q.a) > 1.5) q.a -= Math.sign(q.a) * 1.5; else if (q.h > 2) q.h -= 2; else break;
      }
    }
    for (let n = 0; n < 40; n++) {
      const J = space(p), near = ['kn', 'an'].some((k) => len(add(J[k + 'R'], J[k + 'L'], -1)) < 6.2); if (!near) break;
      if (!n) note.push('legs kept apart'); p.R.ha += 1; p.L.ha += 1;
    }
    return { p, note };
  }

  // ---- a view: the drawing cut into parts by its own joints
  const grid = (w, h) => new Int8Array(w * h).fill(-1);
  function epx(g, w, h) {      // doubles a picture without new colours (Scale2x)
    const o = new Int8Array(w * h * 4), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? -1 : g[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const e = at(x, y), b = at(x, y - 1), d = at(x - 1, y), f = at(x + 1, y), n = at(x, y + 1), i = (y * 2 * w + x) * 2, diff = b !== n && d !== f;
      o[i] = diff && d === b ? d : e; o[i + 1] = diff && b === f ? f : e; o[i + 2 * w] = diff && d === n ? d : e; o[i + 2 * w + 1] = diff && n === f ? f : e;
    } return o;
  }
  const big = (g, w, h) => ({ g: epx(epx(g, w, h), w * 2, h * 2), w: w * 4, h: h * 4, one: g, W: w, H: h });
  const look = (b, x, y) => { const i = Math.floor(x * 4), j = Math.floor(y * 4); return i < 0 || j < 0 || i >= b.w || j >= b.h ? -1 : b.g[j * b.w + i]; };

  function bind(D, i, J) {
    const W = D.w, H = D.h, v = D.views[i], src = grid(W, H), own = new Int8Array(W * H).fill(-1), P = NAMES.map(() => grid(W, H)), front = i < 8;
    v.px.forEach((r, y) => { for (let x = 0; x < W; x++) src[y * W + x] = CH.indexOf(r[x]) - 1; });
    const side = { R: front ? -1 : 1, L: front ? 1 : -1 }, near = 'R';
    const neckY = Math.round(J.neck[1]), hipY = Math.round((J.hiR[1] + J.hiL[1]) / 2), waist = Math.round(J.waist[1]);
    const fist = i === 8;
    const row = (y) => { let a = -1, b = -1; for (let x = 0; x < W; x++) if (src[y * W + x] >= 0) { if (a < 0) a = x; b = x; } return [a, b]; };
    const chest = row(neckY + 10);
    for (let y = 0; y < H; y++) {
      const c0 = v.split[y - 72], moved = (J.knR[0] + J.knL[0] - v.j.knR[0] - v.j.knL[0]) / 2;
      for (let x = 0; x < W; x++) {
        const k = y * W + x, c = src[k]; if (c < 0) continue; const X = x + .5; let q;
        if (y < neckY) q = HEAD;
        else if (y < hipY) {
          q = y >= waist ? PELVIS : TORSO;
          if (y < neckY + 11) {
            for (const s of 'LR') {
              const sh = J['sh' + s], ti = J['ti' + s];
              if (!fist && (X - sh[0]) * side[s] > 0) q = ARM[s];
              if (fist && s === near && Math.hypot((X - 45.5 - (sh[0] - v.j['sh' + s][0])) / 4, (y + .5 - sh[1] + .2) / 4.2) < 1) q = ARM[s];
              void ti;
            }
            
          }
        } else if (c0 === -1 || c0 === undefined) q = y >= Math.round(J.anR[1]) ? FOOT.R : LEG.R;
        else { const s = (X - c0 - moved) * side.R > 0 ? 'R' : 'L'; q = y >= Math.round(J['an' + s][1]) ? FOOT[s] : LEG[s]; }
        own[k] = q; P[q][k] = c;
      }
    }
    // what lies hidden in the drawing: the body behind the arms, the hips between the legs, the far leg
    const body = P[TORSO];
    for (let y = neckY + 2; y < neckY + 10; y++) for (let x = chest[0]; x <= chest[1]; x++) {
      const k = y * W + x; if (body[k] >= 0) continue;
      let c = -1; for (let d = 1; d < 9 && c < 0; d++) { const a = x - d >= chest[0] ? body[k - d] : -1, b = x + d <= chest[1] ? body[k + d] : -1; c = b >= 0 && b < 5 ? b : a >= 0 && a < 5 ? a : -1; }
      body[k] = c < 0 ? (src[(neckY + 11) * W + x] >= 0 && src[(neckY + 11) * W + x] < 5 ? src[(neckY + 11) * W + x] : 1) : c;
    }
    for (let y = waist - 3; y < waist; y++) for (let x = 0; x < W; x++) if (body[y * W + x] >= 0) for (let n = 1; n < 5; n++) if (body[(y + 3) * W + x] < 0) body[(y + 3) * W + x] = body[y * W + x];
    const a = Math.min(J.hiR[0], J.hiL[0]), b = Math.max(J.hiR[0], J.hiL[0]);
    for (let y = hipY; y < hipY + 5; y++) for (let x = Math.floor(a); x < b; x++) { const c = src[y * W + x]; P[PELVIS][y * W + x] = GREY.includes(c) ? c : 13; }
    // the far leg: where the near one covers it, the near one's own drawing
    const far = { leg: grid(W, H), dx: 0 }, hidden = i >= 5 && i <= 10;
    const soft = P.map((g, q) => {
      if (q === LEG.R || q === LEG.L) { const o = g.slice(), grey = (c) => c > 11 && c < 16; for (let x = 0; x < W; x++) for (let y = hipY + 3; y < hipY + 12; y++) { const k = y * W + x; if (o[k] >= 0 || !grey(g[k - W]) ) continue; if (g[k + W] >= 0 || g[k + W - 1] >= 0 || g[k + W + 1] >= 0) { o[k] = INK; } }
        return o; }
      if (q === PELVIS) { const o = g.slice(); for (const p of [LEG.R, LEG.L]) for (let y = hipY - 2; y < hipY + 3; y++) for (let x = 0; x < W; x++) { const k = y * W + x, c = P[p][k]; if (o[k] < 0 && c > 11 && c < 16) o[k] = c; } return o; }      // the band round the hips stays on the hips when a leg goes
      return g;
    });
    return { i, J, src, own, side, hidden, parts: P.map((g) => big(g, W, H)), soft: soft.map((g) => big(g, W, H)), base: big(src, W, H), extra: v.extra, far };
  }

  // ---- lines
  function curve(pts, r) {     // rounds the corners; every point knows which bone it is on, and how far along
    const o = []; const n = pts.length - 1;
    const on = (b, t) => [pts[b][0] + (pts[b + 1][0] - pts[b][0]) * t, pts[b][1] + (pts[b + 1][1] - pts[b][1]) * t, (pts[b][2] || 0) + ((pts[b + 1][2] || 0) - (pts[b][2] || 0)) * t];
    const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
    const cut = L.map((l, i) => Math.min(r / (l || 1), .45)); void n;
    for (let b = 0; b < L.length; b++) {
      const N = Math.max(4, Math.ceil(L[b] * 3));
      for (let k = 0; k <= N; k++) {
        const t = k / N; let q = on(b, t);
        const bend = (c, u) => { const A = on(c, 1 - cut[c]), C = pts[c + 1], D = on(c + 1, cut[c + 1]); return [0, 1, 2].map((m) => (1 - u) ** 2 * A[m] + 2 * u * (1 - u) * (C[m] || 0) + u * u * D[m]); };
        if (b && t < cut[b]) q = bend(b - 1, .5 + t / cut[b] / 2); else if (b < L.length - 1 && t > 1 - cut[b]) q = bend(b, (t - 1 + cut[b]) / cut[b] / 2);
        o.push({ x: q[0], y: q[1], z: q[2], b, t });
      }
    }
    for (let k = 0; k < o.length; k++) { const a = o[Math.max(0, k - 2)], c = o[Math.min(o.length - 1, k + 2)], l = Math.hypot(c.x - a.x, c.y - a.y) || 1; o[k].dx = (c.x - a.x) / l; o[k].dy = (c.y - a.y) / l; }
    return o;
  }

  function make(D, edits = {}) {
    const W = D.w, H = D.h, V = [], S = 1;
    const joints = (i) => { const o = {}; for (const k in D.views[i].j) o[k] = (edits[i] && edits[i][k]) || D.views[i].j[k]; return o; };
    const view = (i) => V[i] || (V[i] = bind(D, i, joints(i)));
    const pick = (deg) => { let n = ((Math.round(deg / D.step) % 32) + 32) % 32; if (n === 7 || n === 25) n += n === 7 ? 1 : -1; return n > 16 ? { i: 32 - n, flip: true, deg: n * D.step } : { i: n, flip: false, deg: n * D.step }; };
    const fx = (x, f) => f ? W - x : x;

    const sole = (g) => { for (let y = H - 1; y > 0; y--) for (let x = 0; x < W; x++) if (g[y * W + x] >= 0) return y; return 0; };
    function render(pose, opt = {}) {
      if (pose.land) { const f = draw(pose, opt), d = sole(f.inner) - sole(view(f.view.i).src); if (d) { for (const k of ['px', 'inner', 'who', 'made']) { const a = f[k], b = a.slice().fill(k === 'made' ? 0 : -1); if (d > 0) b.set(a.subarray(d * W)); else b.set(a.subarray(0, a.length + d * W), -d * W); f[k] = b; } for (const k in f.J) if (Array.isArray(f.J[k])) f.J[k] = [f.J[k][0], f.J[k][1] - d, f.J[k][2]]; f.pins = f.pins.map((k) => k - d * W); f.dy -= d; } return f; }
      return draw(pose, opt);
    }
    function draw(pose, opt = {}) {
      const { p, note } = opt.free ? { p: full(pose), note: [] } : clear(pose);
      const low = pick(p.view + p.yaw), J3 = space(p), R3 = space(full({}));
      const th = low.deg * rad, co = Math.cos(th), si = Math.sin(th), pr = (q) => [q[0] * co + q[2] * si, -q[1], q[2] * co - q[0] * si];
      // the lowest sole stands on the ground
      let dy = 0; if (p.ground) { const lo = (J) => Math.min(J.toR[1], J.toL[1], J.heR[1], J.heL[1]); dy = Math.round(lo(J3) - lo(R3)); } dy -= Math.round(p.y); const dx = Math.round(p.x + p.side * co + p.ahead * si);
      const A = view(low.i), name = (s, f) => f ? other[s] : s, at = (v, k, f) => { const s = k.slice(-1), q = v.J[/[RL]$/.test(k) ? k.slice(0, -1) + name(s, f) : k]; return [fx(q[0], f), q[1]]; };
      const Pj = {}, put = (k, v, f) => { const a = at(v, k, f), n = pr(J3[k]), o = pr(R3[k]); return [a[0] + n[0] - o[0] + dx, a[1] + n[1] - o[1] + dy, n[2]]; };
      const still = (o, ks) => ks.every((k) => Math.abs(o[k]) < .01);
      const bodyStill = still(p, ['pitch', 'roll', 'twist']), up = bodyStill ? low : pick(low.deg + p.twist), U = view(up.i), hd = pick(low.deg + p.twist + p.turn), Hd = view(hd.i), headStill = bodyStill && still(p, ['turn', 'nod', 'tilt']);
      const out = new Int8Array(W * H).fill(-1), who = new Int8Array(W * H).fill(-1), dep = new Float32Array(W * H).fill(-99), soft = new Uint8Array(W * H), made = new Uint8Array(W * H), fore = new Uint8Array(W * H);
      const set = (x, y, c, q, z, link, m, b = 0) => { const k = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || c < 0) return; if (z > dep[k] || who[k] < 0) { dep[k] = z; out[k] = c; who[k] = q; soft[k] = link; made[k] = m; fore[k] = b; } };
      const stamp = (v, q, f, z, pure) => { const sx = dx, sy = dy; const g = ((q === TORSO || q === PELVIS) && !pure ? v.soft : v.parts)[q].one; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g[y * W + x]; if (c >= 0) { const X = f ? W - 1 - x : x; const vis = v.own[y * W + x] === q; if (vis || !pure) set(X + sx, y + sy, c, lab(q, f), vis && z.rest ? z.rest : z.z, 0, vis ? 0 : 1); } } };
      const lab = (q, f) => !f || q < 3 ? q : q % 2 ? q + 1 : q - 1;
      // a sausage: every pixel looks for the nearest place on the line and takes its colour from that place in the drawing
      const tube = (v, q, f, rest, pts, z, o = {}) => {
        const C = curve(pts, o.bend ?? 3), w = o.w ?? 5, src = v.soft[o.src ?? q], L = rest.length - 1;
        const xs = pts.map((a) => a[0]), ys = pts.map((a) => a[1]), x0 = Math.floor(Math.min(...xs) - w - 2), x1 = Math.ceil(Math.max(...xs) + w + 2), y0 = Math.floor(Math.min(...ys) - w - 2), y1 = Math.ceil(Math.max(...ys) + w + 2);
        for (const half of o.two ? [0, 1] : [-1]) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const X = x + .5, Y = y + .5; let m = 1e9, c = null;
          for (const e of C) { if (half >= 0 && (e.b > 0) !== (half > 0)) continue; const d = (e.x - X) ** 2 + (e.y - Y) ** 2; if (d < m) { m = d; c = e; } }
          const d = Math.sqrt(m), s = (X - c.x) * -c.dy + (Y - c.y) * c.dx, ahead = (X - c.x) * c.dx + (Y - c.y) * c.dy; if (d > w + 1) continue;
          const first = c === C[0], last = c === C[C.length - 1], A0 = rest[c.b], A1 = rest[c.b + 1], l = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]) || 1, ux = (A1[0] - A0[0]) / l, uy = (A1[1] - A0[1]) / l;
          let along = c.t * l; if ((first && ahead < 0) || (last && ahead > 0)) along += ahead; void L;
          const sx = A0[0] + ux * along - uy * s, sy = A0[1] + uy * along + ux * s;
          let col = -1, m2 = 0; if (!(first && ahead < -(o.back ?? 0))) col = look(src, fx(sx, f), sy); if (o.lim && Math.abs(s) > o.lim) col = -1;
          if (col < 0) {       // balls in the joints, and the sausage never thinner than it was
            const r = o.r[c.b] + (o.r[c.b + 1] - o.r[c.b]) * c.t;
            if (d < r && !(first && o.open)) { col = look(src, fx(A0[0] + ux * along - uy * s * .6, f), A0[1] + uy * along + ux * s * .6); if (col < 0 || col > 15) col = o.fill(s / r, c); m2 = 1; }
          }
          if (col < 0 || (o.top !== undefined && c.b === 0 && c.t < .45 && Y < o.top)) continue;
          const link = o.link && Math.hypot(X - pts[0][0], Y - pts[0][1]) < o.link ? 1 : 0;
          set(x, y, o.tint ? o.tint(col) : col, lab(q, f), z(c), link, m2 ? 1 : 2, half > 0 ? 1 : 0);
        }
        return C;
      };
      const fronts = p.wide && Math.abs(co) > .9 && Math.min(p.R.hf, p.L.hf) > 45 && Math.max(p.R.hf, p.L.hf) > 58;      // he sits, seen from the front or from behind: dark specks between arms and legs become shorts
      const flesh = (u) => u < -.35 ? 0 : u < .45 ? 0 : u < .8 ? 1 : 2;

      // hips
      const calmLegs = ['hf', 'ha', 'k', 'p'].every((k) => !p.R[k] && !p.L[k]), calmArms = ['a', 'f', 'h', 'e', 'w'].every((k) => !p.R[k] && !p.L[k]) && bodyStill;
      stamp(A, PELVIS, low.flip, { z: .2 }, calmLegs);
      // body
      for (const k of ['pelvis', 'waist', 'chest', 'neck']) Pj[k] = put(k, A, low.flip);
      const mid = at(A, 'waist', low.flip);
      if (bodyStill) stamp(U, TORSO, up.flip, { z: 0 }, calmArms);
      else {
        const r = ['waist', 'chest', 'neck'].map((k) => at(U, k, up.flip)), pw = pr(J3.waist), q = ['waist', 'chest', 'neck'].map((k) => { const n = pr(J3[k]); return [mid[0] + n[0] - pw[0] + dx, mid[1] + n[1] - pw[1] + dy, 0]; });
        ['waist', 'chest', 'neck'].forEach((k, n) => { Pj[k] = q[n]; });
        tube(U, TORSO, up.flip, r, q, () => 0, { w: 16, r: [4, 4, 2.4], fill: flesh, bend: 4, back: 4 });
      }
      // head: turned as a whole, from the drawing of its own direction
      {
        const rn = at(Hd, 'neck', hd.flip), pn = Pj.neck = bodyStill ? [at(A, 'neck', low.flip)[0] + dx, at(A, 'neck', low.flip)[1] + dy] : Pj.neck;
        if (headStill) stamp(Hd, HEAD, hd.flip, { z: .6 });
        else {
          const a = pr(J3.neck), b = pr(J3.head), ang = Math.atan2(b[0] - a[0], Math.max(4, a[1] - b[1])) * clamp(1, 0, 1), c = Math.cos(ang), s = Math.sin(ang), sink = Math.round((B.head - 4) - Math.hypot(b[0] - a[0], b[1] - a[1]));
          const ox = Math.round(pn[0] - rn[0]) + rn[0], oy = Math.round(pn[1] - rn[1]) + rn[1] + clamp(sink, 0, 2);
          const g = Hd.parts[HEAD].one, sh = Math.tan(ang / 2); void c;
          for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const col = g[y * W + x]; if (col < 0) continue;
            let X = (hd.flip ? W - 1 - x : x) + .5 - rn[0], Y = y + .5 - rn[1]; X -= Math.round(Y * sh); Y += Math.round(X * s); X -= Math.round(Y * sh); set(Math.floor(X + ox), Math.floor(Y + oy), col, HEAD, .6, 0, 0); }
          // the neck: a ball between head and body
          for (let y = Math.floor(oy) - 4; y <= oy + 2; y++) for (let x = Math.floor(ox) - 4; x <= ox + 4; x++) if (Math.hypot((x + .5 - ox) / 3.1, (y + .5 - oy + 1) / 3) < 1) set(x, y, y < oy - .5 ? 3 : 2, TORSO, .1, 1, 1);
        }
        if (!headStill || !still(p.R, ['a', 'f', 'h']) || !still(p.L, ['a', 'f', 'h'])) { const ox = pn[0], oy = pn[1]; for (let y = Math.floor(oy) - 3; y <= oy + 3; y++) for (let x = Math.floor(ox) - 4; x <= ox + 4; x++) if (Math.hypot((x + .5 - ox) / 3.1, (y + .5 - oy) / 3.4) < 1) set(x, y, y < oy ? 3 : 2, TORSO, -.5, 1, 1); }
        let hn = 0; for (const q of who) if (q === HEAD) hn++; Pj.size = hn;
        const h = pr(J3.head), g = pr(J3.neck); Pj.head = [pn[0] + h[0] - g[0], pn[1] + h[1] - g[1]];
      }
      // arms
      for (const s of 'RL') {
        const q = p[s], f = up.flip, n = name(s, f), calm = bodyStill && still(q, ['a', 'f', 'h', 'e', 'w']);
        const sh = bodyStill ? put('sh' + s, A, low.flip) : (() => { const c = pr(J3.chest), t = pr(J3['sh' + s]); return [Pj.chest[0] + t[0] - c[0], Pj.chest[1] + t[1] - c[1], t[2]]; })();
        const o = pr(J3['sh' + s]), P = [sh], m0 = s === 'R' ? -1 : 1, ba = at(U, 'sh' + s, f), dirs = ['sh', 'el', 'wr', 'ti'];
        for (let b = 1; b < 4; b++) { const A3 = J3[dirs[b - 1] + s], B3 = J3[dirs[b] + s], a2 = pr(A3), b2 = pr(B3), l = len(add(B3, A3, -1)), lt = (B3[0] - A3[0]) / l * m0, t0 = pr([m0 * l, 0, 0]), q0 = at(U, dirs[b - 1] + s, f), q1 = at(U, dirs[b] + s, f), w = Math.max(0, lt); P.push([P[b - 1][0] + b2[0] - a2[0] + (q1[0] - q0[0] - t0[0]) * w, P[b - 1][1] + b2[1] - a2[1] + (q1[1] - q0[1] - t0[1]) * w, b2[2]]); } void ba; void o;
        ['sh', 'el', 'wr', 'ti'].forEach((k, m) => { Pj[k + s] = calm ? [at(A, k + s, f)[0] + dx, at(A, k + s, f)[1] + dy, P[m][2]] : P[m]; });
        if (calm) { stamp(U, ARM[n], f, { rest: 2, z: 2 }); continue; }
        // a view in which the arm is drawn at its full length
        const k = up.i, from = k <= 3 || k >= 13 ? k : k < 8 ? 3 : 13, T = view(from), ss = ((from < 8) === (k < 8)) ? n : n;
        const rest = ['sh', 'el', 'wr', 'ti'].map((m) => at(T, m + s, f));
        // the hand keeps its size, also when it points at us
        const hl = Math.hypot(P[3][0] - P[2][0], P[3][1] - P[2][1]); if (hl < 2.2) { const e = [P[2][0] - P[1][0], P[2][1] - P[1][1]], l = Math.hypot(...e); const u = l > .5 ? [e[0] / l, e[1] / l] : [0, 1]; P[3] = [P[2][0] + u[0] * 2.2, P[2][1] + u[1] * 2.2, P[3][2]]; }
        tube(T, ARM[ss], f, rest, P, (c) => (c.z > 5 ? 1 + c.z * .02 : c.z > -2.6 ? .5 + c.z * .005 : -1 + c.z * .02), { w: 5, r: [2.9, 2.5, 2.3, 2.6], fill: flesh, link: 4.6, bend: 2.6, two: p.wide });
      }
      // legs and feet
      for (const s of 'RL') {
        const q = p[s], f = low.flip, n = name(s, f), calm = still(q, ['hf', 'ha', 'k', 'p']), nearSide = pr(R3['hi' + s])[2];
        const P = ['hi', 'kn', 'an'].map((k) => { const t = pr(J3[k + s]), o = pr(J3['hi' + s]), a = put('hi' + s, A, f); return [a[0] + t[0] - o[0], a[1] + t[1] - o[1], t[2]]; });
        const rz0 = nearSide * .02 + (n === 'R' ? .05 : 0), depth = (c) => p.wide && c.z - nearSide < -7 ? -.3 + c.z * .004 : .25 + rz0 + (c.z - nearSide) * .004;
        const far = A.hidden && n === 'L', src = far ? 'R' : n, shift = far ? 0 : 0; void shift;
        const jj = (k) => { const a = A.J[k + src]; return [fx(a[0], f), a[1]]; }, rest = ['hi', 'kn', 'an'].map(jj);
        // correct the drawn slant of the leg at rest, as far as the leg still hangs
        const dr = ['hi', 'kn', 'an'].map((k) => { const a = at(A, k + s, f), h = at(A, 'hi' + s, f), t = pr(R3[k + s]), o = pr(R3['hi' + s]); return [a[0] - h[0] - t[0] + o[0], a[1] - h[1] - t[1] + o[1]]; });
        const hang = clamp(1 - (Math.abs(q.hf) + Math.abs(q.ha) + Math.abs(q.k)) / 60, 0, 1); P.forEach((a, m) => { a[0] += dr[m][0] * hang; a[1] += dr[m][1] * hang; });
        // heel up, seen from the front or from behind: on his toes the foot reaches further down than flat, lying on its back less far
        let low3 = 0; if (p.wide && !calm) { const T0 = q.p + q.k - q.hf, T = T0 * rad, a = Math.sin(T), b = Math.cos(T), lies = clamp((T0 - 80) / 35, 0, 1), m = Math.abs(co);
          P[2][1] += low3 = clamp(Math.max(8 * a + 5 * b, 5 * b - 2.5 * a, 2.8) - 5, 0, 4) * (1 - lies) * m * clamp(Math.abs(T) * 3, 0, 1); const up3 = 4.6 * lies * m * m; P[1][1] -= up3; P[2][1] -= up3; P[1][1] -= Math.max(0, P[1][1] - P[2][1] + 3.5) * m ** 6 * clamp((T0 - 40) / 25, 0, 1); }
        ['hi', 'kn', 'an'].forEach((k, m) => { Pj[k + s] = P[m]; });
        const cs = (calm && far) ? null : calm;
        if (calm && (!far || calmLegs)) { stamp(A, LEG[n], f, { rest: .25 + rz0, z: .25 + rz0 }); stamp(A, FOOT[n], f, { rest: .25 + rz0, z: .25 + rz0 }); const a = at(A, 'to' + s, f); Pj['to' + s] = [a[0] + dx, a[1] + dy]; continue; } void cs;
        const sc = far ? (c) => (c === 0 ? 1 : c) : null;
        const grey = (c) => c.b === 0 && c.t < .53, sh2 = (u, c) => grey(c) ? (Math.abs(u) < .6 ? 12 : 13) : flesh(Math.abs(u));
        const zz = calm ? () => .24 + rz0 : depth;
        const C = tube(A, LEG[n], f, rest, P, zz, { w: 7.5, lim: 6, r: [3.6, 2.9, 2.6], fill: sh2, link: 6.5, bend: 3.4, back: 0, tint: sc, src: LEG[src], top: at(A, 'waist', f)[1] + dy + 1 });
        void C;
        // the thigh points away from us: what we see is the seat of the shorts
        const away = P[0][2] - P[1][2], sr = clamp((away - 7) / 7, 0, 1) * 4.8; if (sr > 2) { const cx = P[0][0], cy = P[0][1] + 2; for (let y = Math.floor(cy - 7); y <= cy + 7; y++) for (let x = Math.floor(cx - 7); x <= cx + 7; x++) { const u = (x + .5 - cx) / sr, v = (y + .5 - cy) / (sr + .6); if (u * u + v * v < 1 && y > P[0][1] - 1) set(x, y, v > .55 ? 13 : 12, lab(LEG[n], f), .3, 0, 1); } }
        // the thigh points at us: what we see is the knee
        const near = P[1][2] - P[0][2], kr = p.wide ? clamp((near - 8) / 5, 0, 1) * 4.1 : 0; if (kr > 2.4) { const cx = P[1][0], cy = P[1][1] + .6; for (let y = Math.floor(cy - 6); y <= cy + 6; y++) for (let x = Math.floor(cx - 6); x <= cx + 6; x++) { const u = (x + .5 - cx) / kr, v = (y + .5 - cy) / (kr + .5); if (u * u + v * v < 1) set(x, y, v > .62 && Math.abs(u) < .6 ? 2 : flesh(Math.abs(u) * .9), lab(LEG[n], f), depth({ z: P[1][2] }) + .002, 0, 1); } }
        // the foot: whole, turned at the ankle
        const a = P[1], b = [P[2][0], P[2][1] - low3, P[2][2]], ra = rest[1], rb = rest[2], l2 = Math.hypot(b[0] - a[0], b[1] - a[1]), l3 = Math.hypot(rb[0] - ra[0], rb[1] - ra[1]), w = clamp((l2 / l3 - .25) / .35, 0, 1);
        let an = (Math.atan2(rb[0] - ra[0], rb[1] - ra[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])); an = Math.atan2(Math.sin(an), Math.cos(an)) * w; an += q.p * rad * si; if (p.wide) { const m = .3 + 4 * (1 - Math.abs(co)); an = clamp(an, -m, m); }      // seen from the front a foot does not roll sideways
        if (Math.abs(an) < .04) an = 0; const c = Math.cos(an), d = Math.sin(an), g = A.parts[FOOT[src]], ox = an ? b[0] : Math.round(b[0] - rb[0]) + rb[0], oy = an ? b[1] + low3 : Math.round(b[1] + low3 - rb[1]) + rb[1], zf = calm ? .24 + rz0 : depth({ z: b[2] }) + .001;
        for (let y = Math.floor(oy) - 13; y < oy + 14; y++) for (let x = Math.floor(ox) - 14; x < ox + 15; x++) {
          const X = x + .5 - ox, Y = y + .5 - oy, sx = X * c + Y * d + rb[0], sy = -X * d + Y * c + rb[1]; let col = an ? look(g, fx(sx, f), sy) : g.one[Math.floor(sy) * W + Math.floor(fx(sx, f) - (f ? .01 : 0))] ?? -1, m = 0;
          if (col < 0 && Math.hypot(X, Y) < 2.9) { col = flesh(X / 3); m = 1; }
          set(x, y, col >= 0 && sc ? sc(col) : col, lab(FOOT[n], f), zf, 0, m ? 1 : an ? 2 : 0);
        }
        const t = [fx(A.J['to' + src][0], f) - rb[0], A.J['to' + src][1] - rb[1]]; Pj['to' + s] = [ox + t[0] * c - t[1] * d, oy + t[0] * d + t[1] * c];
      }
      const allStill = bodyStill && headStill && still(p.R, Object.keys(REST.R).filter((k) => k !== 'v')) && still(p.L, Object.keys(REST.L).filter((k) => k !== 'v'));
      const legsStill = ['hf', 'ha', 'k', 'p'].every((k) => !p.R[k] && !p.L[k]);
      if (!allStill) { if (!calmLegs) spikes(out, who, made, W, H); tidy(out, who, made, W, H); gaps(out, who, made, W, H); dents(out, who, made, W, H, calmLegs); corners(out, who, made, W, H); tidy(out, who, made, W, H); corners(out, who, made, W, H); crumbs(out, who, W, H); hem(out, who, made, W, H); specks(out, who, made, W, H); }
      // behind a hand or forearm the body is plain skin with a shadow under the arm: the folds that are drawn there belong to arms that hang down
      if (p.wide) { const skin = (c) => c >= 0 && c < 6, L = []; for (let y = 5; y < H - 5; y++) for (let x = 5; x < W - 5; x++) { const k = y * W + x; if (!skin(out[k]) || fore[k] || (who[k] !== TORSO && who[k] !== ARM.R && who[k] !== ARM.L)) continue; let near = false, rim = false, under = false;
        for (let v = -5; v < 6; v++) for (let u = -5; u < 6; u++) { const m = k + v * W + u; if (fore[m] && dep[m] > dep[k] + .012) { near = true; if (!u && (v === -2)) under = true; } if (out[m] < 0 && Math.abs(u) + Math.abs(v) < 3) rim = true; }
        if (near) L.push([k, under ? 2 : rim ? Math.min(out[k], 2) : 0]); } for (const [k, c] of L) out[k] = c; }
      // flecks of the shorts that show through beside a leg or under the belly take the colour of the skin round them
      if (p.wide) { const grey = (k) => out[k] > 11 && out[k] < 16, seen = new Uint8Array(W * H); let most = 0; const L = []; for (let q = W; q < W * H - W; q++) if (grey(q) && !seen[q]) { const st = [q], a = []; seen[q] = 1; while (st.length) { const k = st.pop(); a.push(k); for (const d of [1, -1, W, -W]) if (grey(k + d) && !seen[k + d]) { seen[k + d] = 1; st.push(k + d); } } L.push(a); most = Math.max(most, a.length); }
        for (const a of L) if (a.length < (fronts ? 5 : 14) && a.length < most) { const S = new Set(a); for (let n = 0; n < 8 && S.size; n++) for (const k of [...S]) { const m = [k + W, k - W, k - 1, k + 1].find((m) => out[m] >= 0 && out[m] < 6 && !S.has(m)); if (m !== undefined) { out[k] = Math.min(out[m], 2); who[k] = who[m]; S.delete(k); } } } }
      // a gap of a few pixels between belly, arm and thigh is no window: it closes, in the shade
      if (p.wide) { const seen = new Uint8Array(W * H); for (let q = W; q < W * H - W; q++) if (out[q] < 0 && !seen[q]) { const st = [q], a = []; seen[q] = 1; while (st.length) { const k = st.pop(); a.push(k); for (const d of [1, -1, W, -W]) if (k + d >= 0 && k + d < W * H && out[k + d] < 0 && !seen[k + d]) { seen[k + d] = 1; st.push(k + d); } } if (a.length < 22) for (const k of a) { const m = [k - W, k - 1, k + 1, k + W].find((m) => out[m] >= 0) ?? a.map((z) => z - W).find((m) => out[m] >= 0); if (m === undefined) continue; out[k] = out[m] > 11 && out[m] < 16 ? 14 : 3; who[k] = who[m]; made[k] = 1; } } }
      // what hangs on nothing goes
      if (p.wide) { const seen = new Uint8Array(W * H), L = []; for (let q = 0; q < W * H; q++) if (out[q] >= 0 && !seen[q]) { const st = [q], a = []; seen[q] = 1; while (st.length) { const k = st.pop(); a.push(k); for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) if (out[k + d] >= 0 && !seen[k + d]) { seen[k + d] = 1; st.push(k + d); } } L.push(a); } if (L.length > 1) for (const a of L) if (a.length < 10) for (const k of a) { out[k] = -1; who[k] = -1; } corners(out, who, made, W, H); }
      const inn = out.slice(), edge = [];
      // one outline round the whole body; dark lines only where one part lies over another
      const res = out.slice(), n4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const kin = (a, b) => a === b || (a > 4 && b > 4 && a % 2 === b % 2) || (a === HEAD && b === TORSO) || (a === TORSO && b === HEAD) || (a <= 2 && b <= 2);
      const turned = (a) => a === ARM.R || a === ARM.L || a > 4;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const k = y * W + x; if (out[k] < 0) continue;
        for (const [u, v] of n4) { const m = k + v * W + u; if (out[m] < 0 || who[m] === who[k] || kin(who[m], who[k]) || ((soft[m] || soft[k]) && !fore[m]) || dep[m] <= dep[k] || !(turned(who[m]) || (who[m] === HEAD && (who[k] === ARM.R || who[k] === ARM.L)))) continue; if (isStill(who[m]) && isStill(who[k])) continue; const gg = out[k] > 11 && out[k] < 16 && out[m] > 11 && out[m] < 16; if (gg && (who[k] === PELVIS || who[m] === PELVIS)) continue; edge.push(k); res[k] = gg || (out[k] > 11 && out[k] < 16) ? 15 : (who[m] === HEAD && !p.wide) || (p.wide && who[k] === HEAD && out[k] > 5 && out[k] < 12) || (who[m] > 4 && who[k] > 4) ? INK : LINE; break; }
      }
      // a forearm in front of its own upper arm has a line too, away from the elbow
      const bent = {}; for (const s of 'RL') { const a = Pj['sh' + s], e = Pj['el' + s], h = Pj['ti' + s], u = [e[0] - a[0], e[1] - a[1]], v = [h[0] - e[0], h[1] - e[1]], l = Math.hypot(...v), n = Math.hypot(...u); bent[s] = l < 4.5 || n < 2.5 || (u[0] * v[0] + u[1] * v[1]) / (l * n) < .45; }
      if (p.wide) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const k = y * W + x, q = who[k]; if (out[k] < 0 || fore[k] || (q !== ARM.R && q !== ARM.L)) continue; const sd = q === ARM.R !== low.flip ? 'R' : 'L', e = Pj['el' + sd]; if (!bent[sd]) continue;
        if (n4.some(([u, v]) => { const m = k + v * W + u; return who[m] === q && fore[m] && dep[m] - dep[k] > .012 && Math.hypot(x + .5 - e[0], y + .5 - e[1]) > 3.2; })) { edge.push(k); res[k] = LINE; }
      }
      // a line of one or two pixels is a speck, not a line
      { const E = new Set(edge), seen = new Set(); for (const s of edge) { if (seen.has(s)) continue; const st = [s], a = []; seen.add(s); while (st.length) { const k = st.pop(); a.push(k); for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) if (E.has(k + d) && !seen.has(k + d)) { seen.add(k + d); st.push(k + d); } } if (a.length < 4) for (const k of a) res[k] = out[k]; } }
      if (!allStill) polish(res, out, who, made, W, H);
      // dark dots inside the body, below the face: gone; where he sits also the remains of the dark hem
      if (p.wide && !allStill) { const c = Pj.head[1] + 5, most = Math.max(p.R.hf, p.L.hf) > 58 ? (fronts ? 26 : 9) : 2, seen = new Uint8Array(W * H), D8 = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1], dark = (k) => out[k] >= 0 && (who[k] !== HEAD || k > c * W) && (res[k] === INK || (who[k] === HEAD && res[k] > 5 && res[k] < 12));
        for (let q = W * 2; q < W * (H - 2); q++) { if (seen[q] || !dark(q)) continue; const st = [q], a = []; seen[q] = 1; while (st.length) { const k = st.pop(); a.push(k); for (const d of D8) if (dark(k + d) && !seen[k + d]) { seen[k + d] = 1; st.push(k + d); } }
          if (a.length > most || a.some((k) => [1, -1, W, -W].some((d) => out[k + d] < 0 || (who[k + d] === HEAD && k < c * W)))) continue;
          for (let n = 0; n < 4; n++) for (const k of a) { if (!dark(k)) continue; const t = {}; let b = -1; for (const d of D8) { const m = k + d, r = res[m]; if (r < 0 || dark(m)) continue; t[r] = (t[r] || 0) + (fronts && r > 11 && r < 16 ? 4 : 1); if (b < 0 || t[r] > t[b]) b = r; } if (b >= 0) res[k] = b; } } }
      // what is left of black lines between his arms and legs, seated and seen from the front: soft lines like the other folds
      if (fronts && !allStill) for (let q = W * Math.floor(Pj.head[1] + 7); q < W * (H - 2); q++) if (res[q] === INK && who[q] !== HEAD) { let rim = false, g = 0; for (const d of [1, -1, W, -W, W + 1, W - 1, 1 - W, -1 - W]) { if (out[q + d] < 0) rim = true; else if (res[q + d] > 11 && res[q + d] < 16) g++; } if (!rim) res[q] = g > (co < 0 ? 0 : 2) ? 14 : 5; }
      // one lone fleck in plain cloth
      if (p.wide && !allStill) for (let q = W; q < W * (H - 1); q++) { const c = res[q + 1]; if (res[q] > 11 && res[q] < 16 && c > 11 && c < 16 && c !== res[q] && res[q - 1] === c && res[q + W] === c && res[q - W] === c) res[q] = c; }
      function isStill(w) { const s = low.flip ? { R: 'L', L: 'R' } : { R: 'R', L: 'L' }; if (w === PELVIS) return true; if (w === HEAD) return headStill; if (w < 2) return bodyStill; const real = w % 2 ? 'R' : 'L'; void s; const q = p[real]; return w < 5 ? bodyStill && still(q, ['a', 'f', 'h', 'e', 'w']) : still(q, ['hf', 'ha', 'k', 'p']); }
      if (legsStill) for (const [x, y] of A.extra) { const X = (low.flip ? W - 1 - x : x) + dx, k = (y + dy) * W + X; if (res[k] < 0 || who[k] >= 5) { if (inn[k] < 0) res[k] = INK; } }
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (inn[k] >= 0) continue; let t = false; for (let v = -1; v < 2 && !t; v++) for (let u = -1; u < 2; u++) if (inn[k + v * W + u] >= 0) { t = true; break; } if (t) res[k] = INK; }
      const pins = allStill ? [] : pin(res, W, H);
      return { px: res, inner: inn, who, made, J: Pj, J3, pose: p, note, view: low, body: up, head: hd, dy, pins, still: allStill };
    }
    const turn = D.views.flatMap((v, i) => v ? [i * D.step] : []); for (let i = D.views.length - 2; i > 0; i--) if (D.views[i]) turn.push(360 - i * D.step);
    return { turn, render, view, pick, joints, drop: () => { V.length = 0; }, W, H, S };
  }

  function tidy(out, who, made, W, H) {       // loose corners and pinholes
    for (let n = 0; n < 2; n++) {
      const ch = [];
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const k = y * W + x, N = [k - 1, k + 1, k - W, k + W], c = N.filter((m) => out[m] >= 0);
        if (out[k] >= 0 && c.length < 2 && who[k] !== HEAD) ch.push([k, -1, -1]);
        else if (out[k] < 0 && c.length > 2) { const m = c.find((q) => who[q] !== HEAD) ?? c[0]; ch.push([k, out[m], who[m]]); }
      }
      for (const [k, c, w] of ch) { out[k] = c; who[k] = w; made[k] = 1; }
    }
    // a part that is in two pieces keeps only the large one where the small one is a few pixels
  }
  function gaps(out, who, made, W, H) {       // a slit that is shut in on all sides belongs to the body
    const seen = new Uint8Array(W * H), go = (s) => { const st = [s], a = []; seen[s] = 1; while (st.length) { const k = st.pop(), x = k % W; a.push(k); for (const m of [x ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) if (m >= 0 && m < W * H && !seen[m] && out[m] < 0) { seen[m] = 1; st.push(m); } } return a; };
    go(0); for (let k = 0; k < W * H; k++) if (out[k] < 0 && !seen[k]) { const a = go(k); const free = a.filter((m) => [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1].every((d) => out[m + d] < 0)).length; if (free > 3) continue; const arm = a.some((m) => [1, -1, W, -W].some((d) => who[m + d] === ARM.R || who[m + d] === ARM.L)); for (const m of a) { const N = [m - 1, m + 1, m - W, m + W].filter((q) => out[q] >= 0 && !a.includes(q)); const q = N.find((n) => who[n] < 5 && who[n] !== HEAD) ?? N[0]; if (q === undefined) continue; if (!arm && who[q] > 4 && !(out[q] > 11 && out[q] < 16)) { out[m] = INK; who[m] = who[q]; made[m] = 3; continue; } out[m] = out[q] > 11 && out[q] < 16 ? 14 : 3; who[m] = who[q]; made[m] = 1; } for (const m of a) if (out[m] < 0) { out[m] = 3; who[m] = 0; made[m] = 1; } }
  }
  function spikes(out, who, made, W, H) {     // cloth that sticks out where a square of 4 by 4 no longer fits in goes
    const f = (k) => out[k] >= 0, core = new Uint8Array(W * H), cut = [];
    for (let y = 1; y < H - 5; y++) for (let x = 1; x < W - 5; x++) { let t = true; for (let b = 0; b < 4 && t; b++) for (let a = 0; a < 4; a++) if (!f((y + b) * W + x + a)) { t = false; break; } if (t) for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) core[(y + b) * W + x + a] = 1; }
    for (let k = 0; k < W * H; k++) if (out[k] > 11 && out[k] < 16 && !core[k]) cut.push(k); for (const k of cut) { out[k] = -1; who[k] = -1; }
  }
  function dents(out, who, made, W, H, calm) {      // a shallow dent of one to three pixels in a straight edge is filled, a bump of one or two goes
    const f = (k) => out[k] >= 0, limb = (k) => (who[k] > 2 && who[k] < 7) || (who[k] === PELVIS && !calm), ok = (k) => (made[k] || who[k] === PELVIS) && limb(k);
    for (const [a, b] of [[W, 1], [W, -1], [1, W], [1, -W]]) {     // along the edge, and from the body outwards
      const put = []; for (let y = 5; y < H - 5; y++) for (let x = 5; x < W - 5; x++) { const k = y * W + x;
        if (!f(k) && f(k - a) && f(k - b) && !f(k + b) && ok(k - b)) { let n = 1; while (n < 4 && !f(k + a * n) && f(k + a * n - b)) n++; if (n < 4 && f(k + a * n) && f(k + a * n - b) && who[k - a] !== HEAD && who[k + a * n] !== HEAD) for (let i = 0; i < n; i++) put.push([k + a * i, out[k + a * i - b], who[k + a * i - b]]); }
        if (f(k) && !f(k - a) && f(k - b) && !f(k + b) && ok(k) && limb(k)) { let n = 1; while (n < 3 && f(k + a * n) && !f(k + a * n + b) && f(k + a * n - b)) n++; if (n < 3 && !f(k + a * n) && f(k + a * n - b) && f(k - a - b) && f(k - a * 2 - b) && f(k + a * n + a - b)) for (let i = 0; i < n; i++) put.push([k + a * i, -1, -1]); } }
      for (const [k, c, w] of put) { out[k] = c; who[k] = w; made[k] = 1; }
    }
    const put = []; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const k = y * W + x; if (f(k)) continue; const N = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1].map((d) => k + d).filter(f); if (N.length > 5 && N.some((m) => limb(m) && made[m])) { const m = N.find((q) => who[q] !== HEAD) ?? N[0]; put.push([k, out[m] === INK ? 3 : out[m], who[m]]); } } for (const [k, c, w] of put) { out[k] = c; who[k] = w; made[k] = 1; }
  }
  function hem(out, who, made, W, H) {        // where the shorts end there is a dark line, whatever way the thigh points
    const grey = (k) => out[k] > 11 && out[k] < 16, low = (k) => who[k] === PELVIS || who[k] === LEG.R || who[k] === LEG.L, skin = (k) => out[k] >= 0 && out[k] < 6 && who[k] > 4;
    for (let n = 0; n < 3; n++) for (let y = H - 2; y > 0; y--) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (!grey(k) || !low(k) || grey(k - 1)) continue; let m = 1; while (grey(k + m)) m++; if (m < 5 && skin(k - 1) && skin(k + m) && !grey(k + W) && !grey(k + W + m - 1)) for (let i = 0; i < m; i++) { out[k + i] = 4; who[k + i] = who[k - 1]; made[k + i] = 1; } }
    const E = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (!skin(k)) continue; const N = [k - 1, k + 1, k - W, k + W]; if (N.some((m) => grey(m) && low(m) && (made[m] || made[k]))) E.push(k); } for (const k of E) { out[k] = INK; made[k] = 3; }
  }
  function crumbs(out, who, W, H) {           // a few pixels of one leg that peep out beside the other are a crumb, not a leg
    const side = (k) => (who[k] > 4 ? who[k] % 2 : -1), seen = new Uint8Array(W * H), all = [[], []];
    for (let s = 0; s < W * H; s++) { const q = side(s); if (q < 0 || seen[s]) continue; const st = [s], a = []; seen[s] = 1; while (st.length) { const k = st.pop(); a.push(k); for (const m of [k - 1, k + 1, k - W, k + W]) if (!seen[m] && side(m) === q) { seen[m] = 1; st.push(m); } } all[q].push(a); }
    for (const q of [0, 1]) { all[q].sort((a, b) => b.length - a.length); for (const a of all[q].slice(1)) { if (a.length > 30) continue; const t = a.flatMap((k) => [k - 1, k + 1, k - W, k + W]).find((m) => side(m) === 1 - q); if (t !== undefined) for (const k of a) who[k] = out[k] > 11 && who[t] > 6 ? who[t] - 2 : who[t]; } }
    const skin = (k) => (out[k] >= 0 && out[k] < 6 ? side(k) : -1), did = new Uint8Array(W * H);   // the same for a sliver of bare thigh under the shorts
    for (let s = 0; s < W * H; s++) { const q = skin(s); if (q < 0 || did[s]) continue; const st = [s], a = []; did[s] = 1; while (st.length) { const k = st.pop(); a.push(k); for (const m of [k - 1, k + 1, k - W, k + W]) if (!did[m] && skin(m) === q) { did[m] = 1; st.push(m); } }
      if (a.length > 14) continue; const t = a.flatMap((k) => [k - 1, k + 1, k - W, k + W]).find((m) => skin(m) === 1 - q); if (t !== undefined) for (const k of a) who[k] = who[t]; }
  }
  function corners(out, who, made, W, H) {    // a square corner with two long straight sides loses its point
    const cut = [], full = (x, y) => x >= 0 && y >= 0 && x < W && y < H && out[y * W + x] >= 0;
    for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const k = y * W + x; if (out[k] < 0 || !made[k] || made[k] === 3) continue;
      for (const u of [1, -1]) for (const v of [1, -1]) { if (full(x + u, y) || full(x, y + v) || full(x + u, y + v)) continue; let a = 1, b = 1; while (a < 4 && full(x - u * a, y) && !full(x - u * a, y + v)) a++; while (b < 4 && full(x, y - v * b) && !full(x + u, y - v * b)) b++; if (a > 2 && b > 2) cut.push(k); } }
    for (const k of cut) { out[k] = -1; who[k] = -1; }
  }
  function specks(out, who, made, W, H) {     // one pixel of another colour in the middle of a surface takes the colour round it
    for (let n = 0; n < 2; n++) { const ch = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (out[k] < 0 || made[k] === 0 || made[k] === 3 || who[k] === HEAD || out[k] < 12 || out[k] > 15) continue;
      const c = out[k], N = [k - 1, k + 1, k - W, k + W].filter((m) => out[m] >= 0 && who[m] === who[k]); if (N.length < 2 || N.some((m) => out[m] === c)) continue; if (who[k] === HEAD && (c === 16 || c === INK)) continue;
      const t = new Map(); let b = c, q = 0; for (const m of N) { const z = (t.get(out[m]) || 0) + 1; t.set(out[m], z); if (z > q) { q = z; b = out[m]; } } if (q > 1) ch.push([k, b]); } for (const [k, c] of ch) out[k] = c; }
  }
  function polish(res, out, who, made, W, H) {    // the last look: no dark spot of one or two pixels, no lone colour, inside a surface
    const dark = (k) => res[k] === INK, D8 = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1], seen = new Uint8Array(W * H);
    const round = (a) => { const t = new Map(); let b = -1, q = 0; for (const k of a) for (const d of D8) { const m = k + d; if (a.includes(m) || out[m] < 0 || who[m] === HEAD || dark(m)) continue; const mat = (out[m] > 11) === (out[k] > 11 && out[k] < 16) ? 2 : 1, z = (t.get(res[m]) || 0) + mat; t.set(res[m], z); if (z > q) { q = z; b = res[m]; } } return b; };
    for (let n = 0; n < 2; n++) { seen.fill(0);
      for (let s = W + 1; s < W * H - W - 1; s++) { if (out[s] < 0 || seen[s] || !dark(s)) continue; const st = [s], a = []; seen[s] = 1; while (st.length) { const k = st.pop(); a.push(k); for (const d of D8) { const m = k + d; if (out[m] >= 0 && dark(m) && !seen[m]) { seen[m] = 1; st.push(m); } } }
        if (a.length > 2 || a.some((k) => who[k] === HEAD || !made[k] && res[k] === out[k] || D8.some((d) => out[k + d] < 0))) continue; const b = round(a); if (b >= 0) for (const k of a) res[k] = b; }
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (out[k] < 12 || out[k] > 15 || !made[k]) continue; const c = res[k - 1]; if (c !== res[k] && c === res[k + 1] && c === res[k - W] && c === res[k + W] && [1, -1, W, -W].every((d) => out[k + d] >= 0)) res[k] = c; }
    }
  }
  function pin(res, W, H) {     // a hole of a few pixels inside the body is not background
    const seen = new Uint8Array(W * H), go = (s) => { const st = [s], a = []; seen[s] = 1; while (st.length) { const k = st.pop(); a.push(k); const x = k % W; for (const m of [x ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) if (m >= 0 && m < W * H && !seen[m] && res[m] < 0) { seen[m] = 1; st.push(m); } } return a; };
    const fill = []; go(0); for (let k = 0; k < W * H; k++) if (res[k] < 0 && !seen[k]) { const a = go(k); if (a.length < 5) for (const m of a) { res[m] = INK; fill.push(m); } } return fill;
  }

  root.Rig = { detail: true, make, space, clear, full, mix, REST, LIMITS, NAMES, B, INK, ARM, LEG, FOOT, HEAD, TORSO, PELVIS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
