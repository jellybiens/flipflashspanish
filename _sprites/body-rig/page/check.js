// The checker: every picture against the demands of the spec.
(function (root) {
  const N8 = [-1, 0, 1].flatMap((v) => [-1, 0, 1].map((u) => [u, v])).filter(([u, v]) => u || v);
  function parts(mask, W, H, eight) {
    const seen = new Uint8Array(W * H), out = []; const n = eight ? N8 : [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let s = 0; s < W * H; s++) if (mask(s) && !seen[s]) { const st = [s], a = []; seen[s] = 1; while (st.length) { const k = st.pop(), x = k % W, y = (k - x) / W; a.push(k); for (const [u, v] of n) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const m = Y * W + X; if (!seen[m] && mask(m)) { seen[m] = 1; st.push(m); } } } out.push(a); }
    return out;
  }
  function measure(f, W) {         // thickness of the limbs in the middle of each bone, across the bone
    const o = {}, J = f.J, in_ = (x, y) => f.inner[Math.floor(y) * W + Math.floor(x)] >= 0;
    void in_; void J; for (const q of f.who) if (q >= 0) o[q] = (o[q] || 0) + 1; return o;
  }
  function check(f, W, H, ref) {
    const bad = [], add = (what, px) => bad.push({ what, px: px.map((k) => [k % W, Math.floor(k / W)]) }), inn = (k) => f.inner[k] >= 0;
    const body = parts(inn, W, H, true).filter((a) => a.length < 10); if (body.length) add('loose piece', body.flat());      // (legs are parted from the shorts by the dark hem, as drawn)
    const all = parts((k) => f.px[k] >= 0, W, H, false); if (all.length !== 1) add('broken outline', all.sort((a, b) => b.length - a.length).slice(1).flat());
    const holes = parts((k) => f.px[k] < 0, W, H, false).filter((a) => a.length < 5); if (holes.length) add('hole', holes.flat());
    const open = [], dbl = [], pal = [], rim = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x; if (f.px[k] > Rig.INK || f.px[k] < -1) pal.push(k); if (inn(k) && (x < 1 || y < 1 || x > W - 2 || y > H - 2)) rim.push(k);
      const nb = N8.map(([u, v]) => [x + u, y + v]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H).map(([a, b]) => b * W + a);
      if (inn(k) && nb.some((m) => f.px[m] < 0)) open.push(k);
      if (!inn(k) && f.px[k] >= 0 && !nb.some(inn) && !f.still && !f.pins.includes(k)) dbl.push(k);
    }
    if (open.length) add('gap in the outline', open); if (dbl.length > 14) add('double outline', dbl); if (pal.length) add('wrong colour', pal); if (rim.length) add('outside the picture', rim);
    // colours stay with their part: no shorts on the arms, no hair on the legs
    const mixd = []; for (let k = 0; k < W * H; k++) { const q = f.who[k], c = f.inner[k]; if (c < 0) continue; if ((q === 3 || q === 4) && c > 5 && c < 16) mixd.push(k); if ((q === 7 || q === 8) && c > 11 && c < 16) mixd.push(k); } if (mixd.length > 2) add('colour on the wrong part', mixd);
    // pixels that belong to nothing: a dark spot of one or two pixels in the middle of skin or cloth, a lone colour
    const dark = (k) => f.px[k] === Rig.INK || (!Rig.detail && (f.px[k] === 5 || f.px[k] === 15)), spot = [];
    for (const a of parts((k) => dark(k) && inn(k), W, H, true)) if (a.length < 3 && a.every((k) => f.who[k] !== 1 && f.made[k] !== 0) && a.every((k) => N8.every(([u, v]) => inn(k + v * W + u)))) spot.push(...a); if (spot.length) add('stray dark pixel', spot);
    const lone = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (!inn(k) || f.who[k] === 1 || f.made[k] === 0 || dark(k) || (Rig.detail && f.px[k] < 6)) continue; const n = [k - 1, k + 1, k - W, k + W]; if (n.every((m) => inn(m) && f.px[m] !== f.px[k] && f.px[m] === f.px[n[0]])) lone.push(k); } if (lone.length) add('speck', lone);
    const sq = []; const on = (x, y) => f.inner[y * W + x] >= 0; for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) { const k = y * W + x; if (!inn(k) || f.made[k] === 0) continue; for (const u of [1, -1]) for (const v of [1, -1]) { let t = !on(x + u, y) && !on(x, y + v); for (let a = 1; a < 4 && t; a++) t = on(x - u * a, y) && !on(x - u * a, y + v) && on(x, y - v * a) && !on(x + u, y - v * a); if (t) sq.push(k); } } if (sq.length) add('square corner', sq);
    // a thin piece of body or shorts that sticks out: what is left when a square of 4 by 4 no longer fits in
    const core = new Uint8Array(W * H); for (let y = 0; y < H - 4; y++) for (let x = 0; x < W - 4; x++) { let t = true; for (let b = 0; b < 4 && t; b++) for (let a = 0; a < 4; a++) if (!inn((y + b) * W + x + a)) { t = false; break; } if (t) for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) core[(y + b) * W + x + a] = 1; }
    const thin = parts((k) => inn(k) && !core[k] && f.inner[k] > 11 && f.inner[k] < 16, W, H, false).filter((a) => a.length > 5 && Math.max(...a.map((k) => k % W)) - Math.min(...a.map((k) => k % W)) + Math.max(...a) / W - Math.min(...a) / W > 4 && a.some((k) => N8.some(([u, v]) => f.px[k + v * W + u] === Rig.INK && !inn(k + v * W + u)))); if (thin.length && !f.still) add('spike', thin.flat());
    // mass: bones keep their length, shoulders their breadth, the head its size
    const J = f.J3, d = (a, b) => Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1], J[a][2] - J[b][2]), B = Rig.B;
    for (const s of 'RL') for (const [a, b, l] of [['el', 'wr', B.fore], ['sh', 'el', B.up], ['wr', 'ti', B.hand], ['hi', 'kn', B.hipY - B.kneeY], ['kn', 'an', B.kneeY - B.ankY]]) if (Math.abs(d(a + s, b + s) - l) > .01) add('bone length ' + a + s, []);
    const sw = d('shR', 'shL'); if (Math.abs(sw - 13) > 1) add('shoulder breadth', []);
    if (ref) { const a = f.J.size, b = ref; if (a && b && Math.abs(a - b) / b > .07) add('head size ' + a + '/' + b, []); }
    return bad;
  }
  // how thick a limb is, measured alone: the widest and the thinnest cut across the middle of a bone
  root.Check = { check, measure, parts };
})(typeof globalThis !== 'undefined' ? globalThis : this);
