// The world blueprint: what a thing on it looks like, what ground it covers, and what is in its way.
// Used by the page (index.html) and by the script that draws world-blueprint.png.
(function (root) {
  // stand: x, y is the middle of its foot. Otherwise x, y is its middle. line: it is a row of points and a width.
  const KINDS = {
    coast: { name: 'Coastline', line: true, group: 'land' },
    cliff: { name: 'Cliff', line: true, w: 90, group: 'land', solid: true },
    river: { name: 'River', line: true, w: 100, group: 'water', water: true },
    lake: { name: 'Lake', w: 300, h: 220, group: 'water', water: true },
    island: { name: 'Island', w: 260, h: 150, group: 'water' },
    islet: { name: 'Islet', w: 200, h: 110, group: 'land' },
    mountain: { name: 'Mountain', w: 380, h: 280, stand: true, group: 'land', solid: true },
    rock: { name: 'Rocks', w: 150, h: 110, stand: true, group: 'land', solid: true },
    forest: { name: 'Forest', w: 260, h: 150, group: 'land', solid: true },
    tree: { name: 'Big tree', w: 300, h: 340, stand: true, group: 'land', solid: true },
    field: { name: 'Field', w: 320, h: 200, group: 'build', solid: true },
    castle: { name: 'Castle', w: 340, h: 260, stand: true, group: 'build', solid: true },
    house: { name: 'House', w: 220, h: 190, stand: true, group: 'build', solid: true },
    tower: { name: 'Tower', w: 120, h: 250, stand: true, group: 'build', solid: true },
    building: { name: 'Other building', w: 230, h: 200, stand: true, group: 'build', solid: true },
    fountain: { name: 'Fountain', w: 160, h: 170, stand: true, group: 'build', solid: true },
    pier: { name: 'Pier', w: 240, h: 110, group: 'build' },
    bridge: { name: 'Bridge', w: 190, h: 100, group: 'bridge' },
    sprite: { name: 'Animated sprite', w: 100, h: 100, stand: true, group: 'sprite' },
    reserve: { name: 'Spare level spot', w: 150, h: 150, group: 'reserve' },
  };
  const DEEP = ['coast', 'islet', 'cliff', 'river', 'lake', 'island', 'field', 'pier']; // drawn first, in this order
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const n = (v) => +(+v).toFixed(1);

  // ---- curves ----
  const curve = (p, closed) => {
    const q = closed ? [p[p.length - 1], ...p, p[0], p[1]] : [p[0], ...p, p[p.length - 1]], out = [];
    for (let i = 1; i < q.length - 2; i++) {
      const [a, b, c, d] = q.slice(i - 1, i + 3);
      out.push([b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c]);
    }
    return out;
  };
  const path = (p, closed) => { const s = curve(p, closed); return `M${n(s[0][0][0])} ${n(s[0][0][1])}` + s.map((c) => 'C' + c.slice(1).map((q) => `${n(q[0])} ${n(q[1])}`).join(' ')).join('') + (closed ? 'Z' : ''); };
  const along = (p, closed, gap = 24) => curve(p, closed).flatMap(([a, b, c, d]) => {
    const k = Math.max(2, Math.ceil(Math.hypot(d[0] - a[0], d[1] - a[1]) / gap));
    return Array.from({ length: k }, (_, i) => { const t = i / k, u = 1 - t; return [0, 1].map((j) => u ** 3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t ** 3 * d[j]); });
  }).concat(closed ? [] : [p[p.length - 1]]);

  // ---- the ground a thing covers, as a polygon ----
  const box = (i) => { const k = KINDS[i.kind]; return k.stand ? [i.x - i.w / 2, i.y - i.h, i.x + i.w / 2, i.y] : [i.x - i.w / 2, i.y - i.h / 2, i.x + i.w / 2, i.y + i.h / 2]; };
  const bounds = (i) => {
    if (!i.pts) return box(i);
    const m = i.kind === 'coast' ? 0 : i.w / 2, x = i.pts.map((p) => p[0]), y = i.pts.map((p) => p[1]);
    return [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) + m, Math.max(...y) + m];
  };
  const oval = (i) => Array.from({ length: 24 }, (_, k) => [i.x + Math.cos((k * Math.PI) / 12) * i.w / 2, i.y + Math.sin((k * Math.PI) / 12) * i.h / 2]);
  const ground = (i) => {
    const [a, b, c, d] = box(i);
    if (i.kind === 'mountain' || i.kind === 'rock') return [[i.x, b], [c, d], [a, d]];
    if (['forest', 'lake', 'island', 'islet', 'reserve'].includes(i.kind)) return oval(i);
    if (i.kind === 'tree') return [[a, b + i.h * 0.3], [a + i.w * 0.25, b], [c - i.w * 0.25, b], [c, b + i.h * 0.3], [c - i.w * 0.15, d], [a + i.w * 0.15, d]];
    if (i.kind === 'bridge') { const t = ((i.turn || 0) * Math.PI) / 180, C = Math.cos(t), S = Math.sin(t); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [i.x + (u * i.w / 2) * C - (v * i.h / 2) * S, i.y + (u * i.w / 2) * S + (v * i.h / 2) * C]); }
    return [[a, b], [c, b], [c, d], [a, d]];
  };
  const inside = (p, g) => { let r = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if (g[i][1] > p[1] !== g[j][1] > p[1] && p[0] < ((g[j][0] - g[i][0]) * (p[1] - g[i][1])) / (g[j][1] - g[i][1]) + g[i][0]) r = !r; return r; };
  const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y); };
  const toLine = (p, l) => { let m = 1e9; for (let i = 1; i < l.length; i++) m = Math.min(m, seg(p, l[i - 1], l[i])); return m; };
  const toPoly = (p, g) => (inside(p, g) ? 0 : toLine(p, g.concat([g[0]])));

  // ---- the routes: levels and paths, which never change here ----
  function routes(J) {
    const C = J.clearGround, places = [
      ...J.levels.map((l) => ({ id: l.id, name: l.name, x: l.x, y: l.y, r: C.radius.level, look: l.role, mark: l.role === 'required' ? String(l.order) : l.role === 'shortcut' ? 'S' : 'O' })),
      ...J.treasures.map((l) => ({ id: l.id, name: 'Treasure', x: l.x, y: l.y, r: C.radius.treasure, look: 'treasure', mark: '' })),
      ...(J.bonuses || []).map((l) => ({ id: l.id, name: l.name, x: l.x, y: l.y, r: C.radius.bonus, look: 'bonus', mark: '' })),
      ...J.bosses.map((l) => ({ id: l.id, name: l.name, x: l.x, y: l.y, r: l.gameKind === 'final' ? C.radius.worldBoss : C.radius.checkpointBoss, look: 'boss', mark: 'B' })),
    ];
    const paths = J.routes.flatMap((r) => {
      const w = r.waypoints, base = { id: r.id, look: r.type };
      if (!r.hidden) return [{ ...base, pts: w }];
      const at = (q) => w.findIndex((p) => p[0] === q[0] && p[1] === q[1]), a = at(r.hidden.from), b = at(r.hidden.to);
      return [{ ...base, pts: w.slice(0, a + 1) }, { ...base, pts: w.slice(a, b + 1), hidden: true }, { ...base, pts: w.slice(b) }].filter((p) => p.pts.length > 1);
    });
    return { places, paths, half: C.stripWidth / 2, entry: J.entry, exit: J.exit };
  }

  // ---- what is in the way of what ----
  function problems(items, R) {
    const out = [], say = (i, text, at) => { if (!out.some((o) => o.id === i.id && o.text === text)) out.push({ id: i.id, text, at }); };
    const label = (id) => { const p = R.places.find((q) => q.id === id); return !p ? { entry: 'the entry', exit: 'the exit', start: 'the entry', pass: 'the exit' }[id] || id : p.mark && !/[SOB]/.test(p.mark) ? `level ${p.mark}` : p.name; };
    const road = (id) => id.split('>').map(label).join(' to ');
    const paths = R.paths.filter((p) => !p.hidden).map((p) => ({ ...p, at: along(p.pts, false, 20) }));
    const bridges = items.filter((i) => i.kind === 'bridge').map(ground), islands = items.filter((i) => i.kind === 'island').map(ground), spare = items.filter((i) => i.kind === 'reserve');
    const coast = items.find((i) => i.kind === 'coast'), shore = coast && along(coast.pts, true, 40);
    items.forEach((i) => {
      const k = KINDS[i.kind], line = i.pts && i.kind !== 'coast' ? along(i.pts, false, 30) : null;
      if (k.solid) {
        const g = line ? null : ground(i), far = (p) => (line ? toLine(p, line) - i.w / 2 : toPoly(p, g));
        paths.forEach((p) => { const hit = !(i.free || []).includes(p.id) && p.at.find((q) => far(q) < R.half - 5); if (hit) say(i, `is on the path from ${road(p.id)}`, hit); });
        R.places.forEach((p) => !(i.free || []).includes(p.id) && far([p.x, p.y]) < p.r - 5 && say(i, `is too close to ${label(p.id)}`, [p.x, p.y]));
        spare.forEach((s) => far([s.x, s.y]) < s.w / 2 - 5 && say(i, `is on “${s.name}”`, [s.x, s.y]));
      }
      if (i.gate && Math.hypot(i.x - i.gate[0], i.y - i.gate[1]) > 45) say(i, 'has its gate away from the path', i.gate);
      if (k.water) {
        const g = line ? null : ground(i), wet = (p, m = 0) => (line ? toLine(p, line) < i.w / 2 + m : toPoly(p, g) <= m) && !islands.some((q) => inside(p, q));
        paths.forEach((p) => { const hit = p.at.find((q) => wet(q) && !bridges.some((b) => toPoly(q, b) < 12)); if (hit) say(i, `crosses the path from ${road(p.id)} without a bridge`, hit); });
        R.places.forEach((p) => wet([p.x, p.y], 45) && say(i, `is under ${label(p.id)}`, [p.x, p.y]));
        spare.forEach((s) => wet([s.x, s.y], s.w / 2 - 20) && say(i, `is under “${s.name}”`, [s.x, s.y]));
      }
      if (i.kind === 'sprite') R.places.forEach((p) => !(i.free || []).includes(p.id) && toPoly([p.x, p.y], ground(i)) < 40 && say(i, `is behind the button of ${label(p.id)}`, [p.x, p.y]));
      if (i.kind === 'reserve') {
        R.places.forEach((p) => Math.hypot(p.x - i.x, p.y - i.y) < p.r + i.w / 2 && say(i, `is too close to ${label(p.id)}`, [i.x, i.y]));
        if (shore && !inside([i.x, i.y], shore)) say(i, 'is in the sea', [i.x, i.y]);
      }
      if (i.kind === 'bridge' && !paths.some((p) => p.at.some((q) => toPoly(q, ground(i)) === 0))) say(i, 'is not on a path', [i.x, i.y]);
    });
    if (shore) {
      paths.forEach((p) => { const hit = p.at.find((q) => q[1] > -2770 && !inside(q, shore)); if (hit) say(coast, `leaves the path from ${road(p.id)} in the sea`, hit); });
      R.places.forEach((p) => inside([p.x, p.y], shore) || say(coast, `leaves ${label(p.id)} in the sea`, [p.x, p.y]));
    }
    return out;
  }

  // ---- drawing, as SVG ----
  const rect = (a, b, w, h, f, more = '') => `<rect x="${n(a)}" y="${n(b)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${more}/>`;
  const poly = (g, f, more = '') => `<path d="M${g.map((p) => `${n(p[0])} ${n(p[1])}`).join('L')}Z" fill="${f}" ${more}/>`;
  const ell = (i, f, more = '') => `<ellipse cx="${n(i.x)}" cy="${n(i.y)}" rx="${n(i.w / 2)}" ry="${n(i.h / 2)}" fill="${f}" ${more}/>`;
  const pine = (x, y, s) => poly([[x, y - s], [x + s * 0.36, y], [x - s * 0.36, y]], '#4f7d4a');
  const SH = {
    coast: (i) => `<path d="${path(i.pts, true)}" fill="#e9edd5" stroke="#b8a878" stroke-width="16" stroke-linejoin="round"/>`,
    islet: (i) => ell(i, '#e9edd5', 'stroke="#b8a878" stroke-width="12"'),
    cliff: (i) => `<path d="${path(i.pts)}" fill="none" stroke="#a39a90" stroke-width="${i.w}" stroke-linejoin="round"/><path d="${path(i.pts)}" fill="none" stroke="#857b72" stroke-width="${n(i.w * 0.6)}" stroke-dasharray="8 22"/>`,
    river: (i) => `<path d="${path(i.pts)}" fill="none" stroke="#7fb6d9" stroke-width="${i.w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    lake: (i) => ell(i, '#7fb6d9'),
    island: (i) => ell(i, '#e9edd5', 'stroke="#b8a878" stroke-width="10"'),
    field: (i) => { const [a, b] = box(i), k = Math.max(2, Math.round(i.h / 40)); return rect(a, b, i.w, i.h, '#d8c878', 'stroke="#8d6b3c" stroke-width="8"') + Array.from({ length: k - 1 }, (_, q) => rect(a + 14, b + ((q + 1) * i.h) / k, i.w - 28, 4, '#b7a450')).join(''); },
    pier: (i) => { const [a, b] = box(i); return rect(a, b, i.w, i.h * 0.45, '#b98a52', 'stroke="#6b4a1f" stroke-width="6"') + [0.1, 0.5, 0.9].map((t) => rect(a + i.w * t - 9, b, 18, i.h, '#6b4a1f')).join(''); },
    mountain: (i) => { const [a, b, c, d] = box(i), s = 0.34; return poly([[i.x, b], [c, d], [a, d]], '#9aa3ad', 'stroke="#5f6973" stroke-width="7" stroke-linejoin="round"') + poly([[i.x, b], [i.x + (i.w / 2) * s, b + i.h * s], [i.x + i.w * 0.06, b + i.h * s * 0.8], [i.x - i.w * 0.05, b + i.h * s * 1.1], [i.x - (i.w / 2) * s, b + i.h * s]], '#fff'); },
    rock: (i) => { const [a, b, c, d] = box(i); return poly([[a, d], [a + i.w * 0.18, b + i.h * 0.35], [i.x, b], [c - i.w * 0.2, b + i.h * 0.3], [c, d]], '#aaa49c', 'stroke="#6f6a63" stroke-width="6" stroke-linejoin="round"'); },
    forest: (i) => { const s = Math.min(78, i.h * 0.55, i.w * 0.5), out = [ell(i, '#a9c78f')]; for (let y = -0.5; y <= 0.75; y += Math.max(0.3, s / i.h)) for (let x = -0.75; x <= 0.76; x += Math.max(0.22, (s * 1.5) / i.w)) { const u = x + (Math.round(y * 10) % 2 ? 0.09 : 0); if (u * u + y * y < 0.85) out.push(pine(i.x + (u * i.w) / 2, i.y + (y * i.h) / 2 + s * 0.45, s)); } return out.join(''); },
    tree: (i) => { const [, b] = box(i); return rect(i.x - i.w * 0.12, i.y - i.h * 0.5, i.w * 0.24, i.h * 0.5, '#9b6a3a') + `<ellipse cx="${n(i.x)}" cy="${n(b + i.h * 0.33)}" rx="${n(i.w / 2)}" ry="${n(i.h * 0.33)}" fill="#8fb573" stroke="#4f7d4a" stroke-width="7"/>`; },
    castle: (i) => { const [a, b, c, d] = box(i), t = i.w * 0.2, S = 'stroke="#55585e" stroke-width="7"'; return rect(a + t * 0.6, b + i.h * 0.4, i.w - t * 1.2, i.h * 0.6, '#c9c6bf', S) + [a, c - t].map((x) => rect(x, b + i.h * 0.12, t, i.h * 0.88, '#d8d5ce', S) + poly([[x - 8, b + i.h * 0.12], [x + t / 2, b], [x + t + 8, b + i.h * 0.12]], '#6d83a8', S)).join('') + `<path d="M${n(i.x - 50)} ${d}v-34a50 50 0 0 1 100 0v34Z" fill="#4a4d52"/>`; },
    house: (i) => { const [a, b] = box(i); return rect(a + i.w * 0.08, b + i.h * 0.45, i.w * 0.84, i.h * 0.55, '#efe6d6', 'stroke="#6f5b45" stroke-width="6"') + poly([[a, b + i.h * 0.5], [a + i.w * 0.2, b], [a + i.w * 0.8, b], [a + i.w, b + i.h * 0.5]], '#cf6a4c', 'stroke="#7f3a28" stroke-width="6" stroke-linejoin="round"'); },
    tower: (i) => { const [a, b] = box(i); return rect(a + i.w * 0.12, b + i.h * 0.2, i.w * 0.76, i.h * 0.8, '#d8d5ce', 'stroke="#55585e" stroke-width="6"') + rect(a, b, i.w, i.h * 0.22, '#c9c6bf', 'stroke="#55585e" stroke-width="6"'); },
    building: (i) => { const [a, b] = box(i); return rect(a, b, i.w, i.h, '#dccbb0', 'stroke="#6f5b45" stroke-width="6"') + poly([[a - 10, b + 6], [i.x, b], [a + i.w + 10, b + 6]], '#a8794a'); },
    fountain: (i) => `<ellipse cx="${n(i.x)}" cy="${n(i.y - i.h * 0.25)}" rx="${n(i.w / 2)}" ry="${n(i.h * 0.25)}" fill="#7fb6d9" stroke="#77736c" stroke-width="10"/>` + rect(i.x - 9, i.y - i.h, 18, i.h * 0.75, '#b9b5ad'),
    bridge: (i) => { const w = i.w, h = i.h, k = Math.max(3, Math.round(w / 24)); return `<g transform="translate(${n(i.x)} ${n(i.y)}) rotate(${i.turn || 0})">${rect(-w / 2, -h / 2, w, h, '#c79a5b', 'stroke="#6b4a1f" stroke-width="8"')}${Array.from({ length: k - 1 }, (_, q) => rect(-w / 2 + ((q + 1) * w) / k - 2, -h / 2, 4, h, '#6b4a1f')).join('')}</g>`; },
    sprite: (i) => { const [a, b] = box(i), s = Math.min(26, i.w * 0.3, i.h * 0.3); return rect(a, b, i.w, i.h, '#d6127e', 'fill-opacity=".16" stroke="#b00d66" stroke-width="7" stroke-dasharray="20 12"') + poly([[i.x - s * 0.7, i.y - i.h / 2 - s], [i.x + s, i.y - i.h / 2], [i.x - s * 0.7, i.y - i.h / 2 + s]], '#b00d66') + `<path d="M${n(i.x - 16)} ${n(i.y)}h32M${n(i.x)} ${n(i.y - 16)}v32" stroke="#b00d66" stroke-width="7"/>`; },
    reserve: (i) => ell(i, '#fff', 'fill-opacity=".75" stroke="#6a3fa0" stroke-width="9" stroke-dasharray="22 14"') + `<path d="M${n(i.x - 26)} ${n(i.y)}h52M${n(i.x)} ${n(i.y - 26)}v52" stroke="#6a3fa0" stroke-width="10"/>`,
  };
  const shape = (i) => SH[i.kind](i);
  // the order things are drawn in: flat things first, then from north to south
  const order = (items) => items.slice().sort((a, b) => { const A = DEEP.indexOf(a.kind), B = DEEP.indexOf(b.kind); return A >= 0 && B >= 0 ? A - B || 0 : A >= 0 ? -1 : B >= 0 ? 1 : a.y - b.y; });
  const LOOK = { main: '#1f4e8c', shortcut: '#0a8285', 'side-trip': '#c96208', required: '#1f4e8c', optional: '#c96208', treasure: '#a97c08', boss: '#b3261e', bonus: '#7a3e9d' };
  const strips = (R) => { const d = R.paths.filter((p) => !p.hidden).map((p) => path(p.pts)); return [['#cdb987', 8], ['#f1e4c3', 0]].map(([c, m]) => d.map((q) => `<path d="${q}" fill="none" stroke="${c}" stroke-width="${R.half * 2 + m}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + R.places.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${p.r + m / 2}" fill="${c}"/>`).join('')).join(''); };
  const roads = (R) => R.paths.map((p) => `<path d="${path(p.pts)}" fill="none" stroke="${LOOK[p.look]}" stroke-width="${p.hidden ? 10 : p.look === 'main' ? 20 : 15}" stroke-linecap="round" stroke-linejoin="round" ${p.hidden ? 'stroke-dasharray="4 30"' : p.look === 'main' ? '' : 'stroke-dasharray="34 24"'}/>`).join('');
  const places = (R) => R.places.map((p) => { const c = LOOK[p.look], hollow = p.look === 'shortcut' || p.look === 'optional'; return p.look === 'bonus' ? poly([[p.x, p.y - 54], [p.x + 54, p.y], [p.x, p.y + 54], [p.x - 54, p.y]], c, 'stroke="#fff" stroke-width="9" stroke-linejoin="round"') + `<path d="M${p.x - 18} ${p.y}h36M${p.x} ${p.y - 18}v36" stroke="#fff" stroke-width="9"/>` : p.look === 'treasure' ? rect(p.x - 44, p.y - 36, 88, 72, c, 'rx="10" stroke="#fff" stroke-width="8"') + rect(p.x - 40, p.y - 10, 80, 7, '#fff') : `<circle cx="${p.x}" cy="${p.y}" r="${p.look === 'boss' ? (p.r > 90 ? 66 : 57) : 47}" fill="${hollow ? '#fff' : c}" stroke="${hollow ? c : '#fff'}" stroke-width="9"/><text x="${p.x}" y="${p.y + 17}" text-anchor="middle" font-size="48" font-weight="700" fill="${hollow ? c : '#fff'}">${p.mark}</text>`; }).join('') + [[R.entry, 'ENTRY', '#2e7d32'], [R.exit, 'EXIT', '#6a3fa0']].map(([p, t, c]) => rect(p.x - 96, p.y - 42, 192, 84, c, 'rx="16" stroke="#fff" stroke-width="8"') + `<text x="${p.x}" y="${p.y + 16}" text-anchor="middle" font-size="44" font-weight="700" fill="#fff">${t}</text>`).join('');

  const api = { KINDS, curve, path, along, box, bounds, ground, routes, problems, shape, order, strips, roads, places, esc, n, inside };
  if (typeof module !== 'undefined') module.exports = api; else root.Plan = api;
})(this);
