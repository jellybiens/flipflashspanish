// The page: moving things about, checking them, and keeping the layout.
/* global self, document, addEventListener, requestAnimationFrame, CSS */
{
  const P = self.Plan, K = P.KINDS, $ = (id) => document.getElementById(id), map = $('map'), sheet = $('sheet');
  const NS = 'http://www.w3.org/2000/svg', FRAME = { x0: -1288, y0: -3047, x1: 2300, y1: 1383 };
  const LAYERS = ['flat', 'strips', 'things', 'roads', 'bridges', 'reserve', 'sprites', 'places', 'front', 'labels', 'marks', 'handles'];
  let R = null, items = [], first = [], sel = null, panel = 'home', bad = [], cam = { k: 0.1, x: 0, y: 0 }, past = [], next = [];
  const show = { names: true, sprites: true, reserve: true, strips: true, routes: true, today: false };

  // ---- the drawing ----
  const svg = document.createElementNS(NS, 'svg'), world = document.createElementNS(NS, 'g'), g = {};
  svg.append(world);
  map.append(svg);
  const photo = document.createElementNS(NS, 'image');
  Object.entries({ href: 'today.webp', x: -1288.5, y: -3047.4, width: 3588, height: 4430.4, opacity: 0.75, style: 'image-rendering:pixelated' }).forEach(([k, v]) => photo.setAttribute(k, v));
  LAYERS.forEach((l) => { world.append((g[l] = document.createElementNS(NS, 'g'))); if (l === 'things') world.append(photo); });
  const get = (id) => items.find((i) => i.id === id);
  const layerOf = (i) => (i.front ? 'front' : { bridge: 'bridges', sprite: 'sprites', reserve: 'reserve' }[i.kind] || (['coast', 'islet', 'cliff', 'river', 'lake', 'island', 'field', 'pier'].includes(i.kind) ? 'flat' : 'things'));
  const QUIET = ['coast', 'mountain', 'cliff', 'rock', 'islet', 'island'];
  const spot = (i) => { if (!i.pts) return [i.x, P.box(i)[3]]; const p = P.along(i.pts, i.kind === 'coast'); return p[p.length >> 1]; };
  function labels() {
    const u = 1 / cam.k;
    world.style.setProperty('--u', u);
    g.labels.innerHTML = items.filter((i) => i.id === sel || (show.names && !QUIET.includes(i.kind) && (show.sprites || i.kind !== 'sprite') && (show.reserve || i.kind !== 'reserve') && (i.pts ? 200 : i.w) * cam.k > (i.kind === 'bridge' ? 90 : 34)))
      .map((i) => { const [x, y] = spot(i); return `<text class="lb ${i.kind}" x="${P.n(x)}" y="${P.n(y + 14 * u)}">${P.esc(i.name)}</text>`; }).join('');
    g.marks.innerHTML = bad.map((b) => `<circle cx="${P.n(b.at[0])}" cy="${P.n(b.at[1])}" r="${P.n(11 * u)}" fill="#b3261e" stroke="#fff" stroke-width="${P.n(2.5 * u)}"/><path d="M${P.n(b.at[0])} ${P.n(b.at[1] - 5.5 * u)}v${P.n(6 * u)}m0 ${P.n(3.6 * u)}v${P.n(0.6 * u)}" stroke="#fff" stroke-width="${P.n(2.8 * u)}" stroke-linecap="round"/>`).join('');
    const i = sel && get(sel);
    if (!i) return (g.handles.innerHTML = '');
    const [a, b, c, d] = P.bounds(i), m = 6 * u;
    g.handles.innerHTML = i.pts
      ? i.pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${P.n(9 * u)}" fill="#fff" stroke="#b00d66" stroke-width="${P.n(3 * u)}"/>`).join('')
      : `<rect x="${P.n(a - m)}" y="${P.n(b - m)}" width="${P.n(c - a + 2 * m)}" height="${P.n(d - b + 2 * m)}" rx="${P.n(6 * u)}" fill="none" stroke="#b00d66" stroke-width="${P.n(2.5 * u)}" ${i.turn ? `transform="rotate(${i.turn} ${i.x} ${i.y})"` : ''}/>`;
  }
  function draw() {
    const by = Object.fromEntries(LAYERS.map((l) => [l, []]));
    P.order(items).forEach((i) => by[layerOf(i)].push(`<g data-id="${P.esc(i.id)}">${P.shape(i)}</g>`));
    ['flat', 'things', 'bridges', 'reserve', 'sprites', 'front'].forEach((l) => (g[l].innerHTML = by[l].join('')));
    g.sprites.style.display = show.sprites ? '' : 'none';
    g.reserve.style.display = show.reserve ? '' : 'none';
    g.strips.style.display = show.strips ? '' : 'none';
    g.roads.style.display = g.places.style.display = show.routes ? '' : 'none';
    photo.style.display = show.today ? '' : 'none';
    labels();
  }
  const redraw = (i) => { const el = world.querySelector(`[data-id="${CSS.escape(i.id)}"]`); if (el) el.innerHTML = P.shape(i); labels(); };
  function view() {
    const r = map.getBoundingClientRect(), min = Math.min(r.width / 3700, r.height / 4500);
    cam.k = Math.max(min, Math.min(2, cam.k));
    const hold = (v, size, a, b) => Math.min(size / 2 - a * cam.k, Math.max(size / 2 - b * cam.k, v));
    cam.x = hold(cam.x, r.width, FRAME.x0, FRAME.x1);
    cam.y = hold(cam.y, r.height, FRAME.y0, FRAME.y1);
    world.setAttribute('transform', `translate(${cam.x.toFixed(2)} ${cam.y.toFixed(2)}) scale(${cam.k.toFixed(5)})`);
    labels();
  }
  const centre = (x, y, k = cam.k) => { const r = map.getBoundingClientRect(); cam = { k, x: r.width / 2 - x * k, y: r.height / 2 - y * k }; view(); };
  const zoom = (f, sx, sy) => { const k = cam.k; cam.k *= f; const r = map.getBoundingClientRect(); cam.k = Math.max(Math.min(r.width / 3700, r.height / 4500), Math.min(2, cam.k)); const q = cam.k / k; cam.x = sx - (sx - cam.x) * q; cam.y = sy - (sy - cam.y) * q; view(); };

  // ---- changing things ----
  const copy = (v) => JSON.parse(JSON.stringify(v));
  let before = null;
  const begin = () => { before = before || JSON.stringify(items); };
  function done() {
    if (before && before !== JSON.stringify(items)) { past.push(before); past = past.slice(-80); next = []; keep(); }
    before = null;
    check();
  }
  function check() { bad = R ? P.problems(items, R) : []; $('undo').disabled = !past.length; $('redo').disabled = !next.length; draw(); if (panel === 'home' || panel === 'checks' || panel === 'item') paint(); }
  const step = (from, to) => { if (!from.length) return; to.push(JSON.stringify(items)); items = JSON.parse(from.pop()); if (sel && !get(sel)) (sel = null), (panel = 'home'); keep(); check(); paint(); };
  const family = (id) => [get(id), ...items.filter((i) => i.on === id)].filter(Boolean);
  const move = (i, dx, dy) => { if (i.pts) i.pts = i.pts.map((p) => [Math.round(p[0] + dx), Math.round(p[1] + dy)]); else (i.x = Math.round(i.x + dx)), (i.y = Math.round(i.y + dy)); };
  const pick = (id) => { sel = id; panel = id ? 'item' : 'home'; draw(); paint(); if (id) requestAnimationFrame(reveal); };
  // the panel must not cover what was picked
  function reveal() { const i = sel && get(sel); if (!i || i.kind === 'coast') return; const b = P.bounds(i), r = map.getBoundingClientRect(), y = ((b[1] + b[3]) / 2) * cam.k + cam.y, m = Math.min(r.height / 2, 60 + ((b[3] - b[1]) / 2) * cam.k); cam.y += Math.max(0, m - y) - Math.max(0, y - (r.height - m)); view(); }

  // ---- fingers, mouse and keys ----
  const at = (e) => { const r = map.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const toMap = ([x, y]) => [(x - cam.x) / cam.k, (y - cam.y) / cam.k];
  const reach = (i, p, m) => {
    if (i.pts) { const l = P.along(i.pts, i.kind === 'coast', 30), d = Math.min(...l.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))); return d < (i.kind === 'coast' ? 0 : i.w / 2) + m; }
    if (i.turn) return P.inside(p, P.ground({ ...i, w: i.w + 2 * m, h: i.h + 2 * m }));
    const [a, b, c, d] = P.box(i);
    return p[0] > a - m && p[0] < c + m && p[1] > b - m && p[1] < d + m;
  };
  function under(p) {
    const m = 9 / cam.k, rank = { flat: 0, things: 1, bridges: 2, reserve: 3, front: 4, sprites: 5 };
    return P.order(items).filter((i) => (show.sprites || i.kind !== 'sprite') && (show.reserve || i.kind !== 'reserve') && reach(i, p, m)).map((i, n) => [i, i.kind === 'coast' ? -1 : rank[layerOf(i)] * 1000 + n])
      .sort((a, b) => { const small = (i) => (i.pts ? 9e6 : i.w * i.h); return small(a[0]) < 9000 !== small(b[0]) < 9000 ? small(a[0]) - small(b[0]) : b[1] - a[1]; }).map((q) => q[0].id);
  }
  const down = new Map();
  let drag = null, pinch = null, moved = false;
  map.addEventListener('pointerdown', (e) => {
    if (!R) return;
    map.setPointerCapture(e.pointerId);
    down.set(e.pointerId, at(e));
    if (down.size === 2) { if (drag && drag.what !== 'pan' && moved) done(); drag = null; const [a, b] = [...down.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; moved = true; return; }
    if (down.size > 2) return;
    moved = false;
    const s = at(e), p = toMap(s), i = sel && get(sel);
    drag = { what: 'pan', s, last: s };
    if (!i) return;
    if (i.pts) { const n = i.pts.map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1]) * cam.k, j]).sort((a, b) => a[0] - b[0])[0]; if (n[0] < 26) return (drag = { what: 'point', n: n[1], s, last: s }); }
    if (i.kind !== 'coast' && reach(i, p, 14 / cam.k)) drag = { what: 'item', s, last: s };
  });
  map.addEventListener('pointermove', (e) => {
    if (!down.has(e.pointerId)) return;
    const s = at(e);
    down.set(e.pointerId, s);
    if (pinch && down.size === 2) {
      const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      cam.x += c[0] - pinch.c[0]; cam.y += c[1] - pinch.c[1];
      zoom(d / pinch.d, c[0], c[1]);
      pinch = { d, c };
      return;
    }
    if (!drag || (!moved && Math.hypot(s[0] - drag.s[0], s[1] - drag.s[1]) < 6)) return;
    moved = true;
    const dx = s[0] - drag.last[0], dy = s[1] - drag.last[1], i = sel && get(sel);
    drag.last = s;
    if (drag.what === 'pan') { cam.x += dx; cam.y += dy; return view(); }
    begin();
    if (drag.what === 'point') { const q = toMap(s); i.pts[drag.n] = q.map(Math.round); return redraw(i); }
    drag.rest = drag.rest || [0, 0];
    const x = dx / cam.k + drag.rest[0], y = dy / cam.k + drag.rest[1], X = Math.round(x), Y = Math.round(y); // whole units, and nothing lost
    drag.rest = [x - X, y - Y];
    family(sel).forEach((q) => { move(q, X, Y); redraw(q); });
  });
  const up = (e) => {
    if (!down.delete(e.pointerId)) return;
    if (pinch) { if (!down.size) pinch = null; drag = null; return; }
    const d = drag;
    drag = null;
    if (!d) return;
    if (!moved && e.type === 'pointerup') { const l = under(toMap(d.s)), n = l.indexOf(sel); return pick(l.length ? l[(n + 1) % l.length] : null); }
    if (d.what !== 'pan') done();
  };
  map.addEventListener('pointerup', up);
  map.addEventListener('pointercancel', up);
  map.addEventListener('wheel', (e) => { e.preventDefault(); const s = at(e); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), s[0], s[1]); }, { passive: false });
  addEventListener('keydown', (e) => {
    if (/INPUT/.test(e.target.tagName) && e.target.type !== 'range') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return e.shiftKey ? step(next, past) : step(past, next); }
    if (e.target.type === 'range') return;
    const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], q = e.shiftKey ? 40 : 8;
    if (v && sel && get(sel).kind !== 'coast') { e.preventDefault(); begin(); family(sel).forEach((i) => move(i, v[0] * q, v[1] * q)); done(); }
    if (e.key === 'Escape') pick(null);
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) remove();
  });
  addEventListener('resize', view);
  $('undo').onclick = () => step(past, next);
  $('redo').onclick = () => step(next, past);
  function remove() { const i = get(sel); if (!i || i.kind === 'coast') return; begin(); items = items.filter((q) => q.id !== i.id && q.on !== i.id); sel = null; panel = 'home'; done(); paint(); }

  // ---- the panel at the bottom ----
  const el = (tag, more = {}, ...kids) => { const n = document.createElement(tag); Object.entries(more).forEach(([k, v]) => (k in n && k !== 'list' ? (n[k] = v) : n.setAttribute(k, v))); n.append(...kids); return n; };
  const btn = (text, onclick, cls = 'out', more = {}) => el('button', { type: 'button', className: cls, onclick, ...more }, text);
  const close = () => btn('Close', () => pick(null), 'out');
  function slider(text, id, value, lo, hi, unit, set) {
    const out = el('span', {}, unit(value));
    const s = el('input', { type: 'range', id, min: lo, max: hi, step: 1, value });
    s.oninput = () => { begin(); set(+s.value); out.textContent = unit(+s.value); redraw(get(sel)); };
    s.onchange = done;
    return el('label', { className: 'sl', htmlFor: id }, text, s, out);
  }
  function paint() {
    if (before) return; // a slider or a finger is at work
    const box = document.createElement('div'), i = sel && get(sel), was = document.activeElement && document.activeElement.id, scroll = sheet.scrollTop;
    if (panel === 'item' && i) itemPanel(box, i);
    else if (panel === 'add') {
      box.append(el('div', { className: 'row' }, el('h2', {}, 'Add something'), close()));
      box.append(el('div', { className: 'kinds' }, ...Object.entries(K).filter(([k]) => k !== 'coast').map(([k, v]) => {
        const s = v.line ? { kind: k, pts: [[-120, 40], [0, -20], [120, 30]], w: v.w } : { kind: k, x: 0, y: v.stand ? v.h / 2 : 0, w: v.w, h: v.h }, b = P.bounds(s), m = 14, n = btn('', () => add(k), '');
        n.innerHTML = `<svg viewBox="${b[0] - m} ${b[1] - m} ${b[2] - b[0] + 2 * m} ${b[3] - b[1] + 2 * m}" aria-hidden="true">${P.shape(s)}</svg>`;
        n.append(el('span', {}, v.name));
        return n;
      })));
    } else if (panel === 'show') {
      const names = { names: 'Names', sprites: 'Animated sprites', reserve: 'Spare spots', routes: 'Routes and levels', strips: 'Clear ground', today: "Today's picture" };
      box.append(el('div', { className: 'row' }, el('h2', {}, 'Show'), close()));
      box.append(el('div', { className: 'row', style: 'padding:6px 0' }, ...Object.entries(names).map(([k, t]) => btn(t, () => { show[k] = !show[k]; draw(); paint(); }, 'out', { 'aria-pressed': show[k] }))));
      const text = btn('Copy the layout', async () => { try { await navigator.clipboard.writeText(JSON.stringify({ world: 'w1', items })); text.textContent = 'Copied'; } catch { text.textContent = "Couldn't copy"; } });
      const again = btn('Start again', () => { if (again.dataset.sure) { begin(); items = copy(first); sel = null; panel = 'home'; done(); paint(); } else (again.dataset.sure = 1), (again.textContent = 'Tap again to go back to the first layout'); });
      box.append(el('div', { className: 'row', style: 'padding:0 0 6px' }, text, again));
    } else if (panel === 'checks') {
      box.append(el('div', { className: 'row' }, el('h2', {}, bad.length ? 'In the way' : 'Every path is clear'), close()));
      box.append(el('ul', { className: 'list' }, ...bad.map((b) => el('li', {}, btn(`${get(b.id).name} ${b.text}`, () => { pick(b.id); centre(b.at[0], b.at[1], Math.max(cam.k, 0.35)); }, '')))));
    } else {
      box.append(el('p', { className: 'tip' }, 'Tap something, then drag it. Tap again for what lies under it.'));
      box.append(el('div', { className: 'row eq' }, btn('Add', () => { const q = map.getBoundingClientRect(); middle = toMap([q.width / 2, q.height / 2]).map(Math.round); panel = 'add'; paint(); }, 'key'), btn('Show', () => ((panel = 'show'), paint())), btn(bad.length ? `${bad.length} in the way` : 'Paths clear', () => ((panel = 'checks'), paint()), bad.length ? 'out bad' : 'out')));
    }
    sheet.replaceChildren(box);
    sheet.scrollTop = scroll;
    if (was && $(was)) $(was).focus();
    requestAnimationFrame(view);
  }
  function itemPanel(box, i) {
    const k = K[i.kind], name = el('input', { id: 'nm', value: i.name, maxLength: 160, 'aria-label': 'Name', autocomplete: 'off' });
    name.onchange = () => { begin(); i.name = name.value.trim() || k.name; done(); };
    box.append(el('div', { className: 'row' }, name, close()));
    const wrong = bad.filter((b) => b.id === i.id).map((b) => b.text);
    if (wrong.length) box.append(el('p', { className: 'tip bad' }, `It ${wrong.join('. It ')}.`));
    const more = el('div', { hidden: !shaping });
    const px = (v) => `${Math.round(v / 7.8)} px`, u = i.kind === 'sprite' ? px : (v) => String(v);
    if (i.kind === 'coast') return box.append(el('p', { className: 'tip' }, 'Drag the white dots to change the shore.'));
    if (i.pts) {
      box.append(el('p', { className: 'tip' }, 'Drag the white dots to bend it.'));
      more.append(slider('Width', 'w', i.w, 40, 320, String, (v) => (i.w = v)));
      const longer = (end) => { begin(); const n = i.pts.length, a = end ? i.pts[n - 1] : i.pts[0], b = end ? i.pts[n - 2] : i.pts[1], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, q = [Math.round(a[0] + ((a[0] - b[0]) / d) * 140), Math.round(a[1] + ((a[1] - b[1]) / d) * 140)]; end ? i.pts.push(q) : i.pts.unshift(q); done(); };
      more.append(el('div', { className: 'row', style: 'padding:4px 0' }, btn('Longer at the start', () => longer(false)), btn('Longer at the end', () => longer(true)), btn('Shorter', () => { begin(); i.pts.pop(); done(); }, 'out', { disabled: i.pts.length < 3 })));
    } else {
      const flat = i.kind === 'bridge';
      if (!flat) { const r = i.h / i.w; more.append(slider('Size', 's', i.w, 40, 1000, u, (v) => { i.w = v; i.h = Math.max(20, Math.round(v * r)); })); }
      more.append(slider(flat ? 'Length' : 'Width', 'w', i.w, 40, flat ? 400 : 1000, u, (v) => (i.w = v)));
      if (!flat) more.append(slider('Height', 'h', i.h, 20, 800, u, (v) => (i.h = v)));
      if (flat) more.append(el('div', { className: 'row', style: 'padding:4px 0' }, ...[['Level', 0], ['Upright', 90], ['Diagonal', 26.6], ['Other diagonal', -26.6]].map(([t, v]) => btn(t, () => { begin(); i.turn = v; done(); }, 'out', { 'aria-pressed': (i.turn || 0) === v }))));
      if (!['sprite', 'bridge', 'reserve', 'lake', 'island', 'islet'].includes(i.kind)) more.append(btn('In front of the buttons', () => { begin(); i.front ? delete i.front : (i.front = true); done(); }, 'out', { 'aria-pressed': !!i.front }));
    }
    box.append(el('div', { className: 'row eq', style: 'padding:6px 0' }, btn('Resize', () => { shaping = !shaping; paint(); requestAnimationFrame(reveal); }, 'out', { 'aria-pressed': shaping, 'aria-expanded': shaping }),
      btn('Copy', () => { begin(); const c = copy(i); c.id = fresh(i.kind); delete c.gate; delete c.free; delete c.on; move(c, 60, 60); items.push(c); sel = c.id; done(); }), btn('Delete', remove, 'out bad')), more);
  }
  let shaping = false;
  let middle = [500, -900]; // where a new thing goes: the middle of the map before the list was opened
  const fresh = (kind) => { let n = 1; while (get(`${kind}-${n}`)) n++; return `${kind}-${n}`; };
  function add(kind) {
    const k = K[kind], [x, y] = middle, id = fresh(kind);
    begin();
    items.push(k.line ? { id, kind, name: k.name, w: k.w, pts: [[x - 160, y + 40], [x, y - 20], [x + 160, y + 40]] } : { id, kind, name: k.name, x, y: k.stand ? y + Math.round(k.h / 2) : y, w: k.w, h: k.h });
    sel = id;
    panel = 'item';
    done();
  }

  // ---- keeping it ----
  // The layout is one document of the page's own store, so Claude can read it. Without the store it stays on this device.
  const KEY = 'medieval-blueprint';
  const tell = (t) => ($('state').textContent = t);
  let doc = null, ready = false, dirty = false, busy = false, rev = 0, base = 1; // base: the version of layout.json; what was saved over an older one is no longer used
  const local = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } } };
  const fits = (v) => Array.isArray(v) && v.length && v.every((i) => i && i.id && K[i.kind] && (i.pts || Number.isFinite(i.x)));
  function keep() { dirty = true; tell('Saving…'); clearTimeout(keep.t); keep.t = setTimeout(save, 700); }
  async function save() {
    if (busy || !dirty) return;
    if (!ready) { if (!doc) tell(local.set({ base, items }) ? 'Saved on this device' : 'Not saved: copy the layout under Show'); return; }
    busy = true;
    dirty = false;
    try { await doc.set({ world: 'w1', base, rev: ++rev, items: JSON.stringify(items), saved: new Date().toISOString() }); if (!dirty) tell('Saved'); } catch { dirty = true; tell('Not saved yet, trying again'); setTimeout(save, 5000); }
    busy = false;
    if (dirty) save();
  }
  function open(list) { items = copy(list); if (sel && !get(sel)) pick(null); check(); }
  async function store() {
    const db = self.claude && self.claude.use ? await self.claude.use('db') : null;
    if (!db) { const l = local.get(); if (!dirty && l && (l.base || 1) === base && fits(l.items)) open(l.items); return tell(dirty ? 'Saved on this device' : 'Changes stay on this device'); }
    doc = db.doc('layouts/current');
    doc.onSnapshot((s) => {
      const v = s.exists ? s.data() : null;
      let list;
      try { list = v && JSON.parse(v.items); } catch { list = null; }
      const old = v && (v.base || 1) !== base;
      if (old) rev = Math.max(rev, v.rev | 0);
      if (!old && list && fits(list) && !dirty && !busy && !before && v.rev !== rev) { rev = v.rev; open(list); }
      if (s.metadata && s.metadata.fromCache) return;
      ready = true;
      if (dirty) save(); else tell(v && !old ? 'Saved' : 'Ready');
    }, () => { ready = false; doc = null; tell('Changes stay on this device'); if (dirty) save(); });
  }
  async function start(kept) {
    const [routes, layout] = await Promise.all(['routes.json', 'layout.json'].map((f) => fetch(f).then((r) => r.json())));
    R = P.routes(routes);
    first = layout.items;
    base = layout.version || 1;
    items = kept && kept.base === base && fits(kept.items) ? kept.items : copy(first);
    g.strips.innerHTML = P.strips(R);
    g.roads.innerHTML = P.roads(R);
    g.places.innerHTML = P.places(R);
    check();
    paint();
    if (kept && kept.cam) (cam = kept.cam), view(); else { const r = map.getBoundingClientRect(); centre(500, -850, Math.max(r.width / 3000, Math.min(r.width / 2700, r.height / 4000))); }
    store().catch(() => tell('Changes stay on this device'));
  }
  const hot = self.claude && self.claude.hot, go = (d) => start(d).catch(() => tell("The map couldn't load. Reload the page."));
  if (hot && hot.snapshot) hot.snapshot(() => ({ base, items, cam }));
  if (hot && hot.ready) hot.ready(go); else go(hot && hot.data);
  self.blueprint = { get items() { return items; }, get bad() { return bad; }, get cam() { return cam; }, get sel() { return sel; } }; // for the tests
}
