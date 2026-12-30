// The land as pictures: squares of it, painted in the worker and kept while they are near.

import PainterWorker from './painter.worker.js?worker&inline';
import { chPainter } from './painter.js';
import { chMapEls, chMapView, chMinK, chRect } from './state.js';
import { CH_SYMBOLS } from './world-symbols.js';

// ---- The land as a picture ----
// Everything that is only there to be looked at (ground, rivers, roads, trees, shores) is written as
// simple SVG shapes, but drawn once onto image tiles instead of living in the page as thousands of
// elements. A worker paints the tiles, so the map never waits for them, and moving or zooming only
// moves finished pictures. Tiles exist in several sizes, each twice the last. The one just above the
// size on screen is used; the smallest covers the whole journey and shows until a sharper one is
// ready. Places, bosses, gates and names stay real elements on top. Measurements: docs/map.md.

// The painter. It runs in the worker (and in the page where workers can't draw), so it may use
// nothing from outside itself.

export const chArt = (() => {
  const TILE = 512; // px
  const PAD = 1; // px of picture beyond each edge: neighbours overlap, so no seam shows at any zoom
  const X0 = -2500, X1 = 3750; // the drawn width; beyond it is only cloud
  const KEEP = 76; // sharp tiles kept at once, 1 MB each
  const PER_FRAME = 2; // finished tiles taken in per frame
  const here = chPainter((px) => Object.assign(document.createElement('canvas'), { width: px, height: px }));

  // ---- From SVG text to shapes the painter knows ----
  const num = (e, k, d = 0) => (e.hasAttribute(k) ? parseFloat(e.getAttribute(k)) : d);
  const oval = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
  const outline = {
    path: (e) => e.getAttribute('d'),
    circle: (e) => oval(num(e, 'cx'), num(e, 'cy'), num(e, 'r'), num(e, 'r')),
    ellipse: (e) => oval(num(e, 'cx'), num(e, 'cy'), num(e, 'rx'), num(e, 'ry')),
    rect(e) {
      const x = num(e, 'x'), y = num(e, 'y'), w = num(e, 'width'), h = num(e, 'height'), q = Math.min(num(e, 'rx'), w / 2, h / 2);
      return q ? `M${x + q} ${y}h${w - 2 * q}a${q} ${q} 0 0 1 ${q} ${q}v${h - 2 * q}a${q} ${q} 0 0 1 ${-q} ${q}h${2 * q - w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2 * q - h}a${q} ${q} 0 0 1 ${q} ${-q}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`;
    },
  };
  const matrix = (t) => {
    let m = new DOMMatrix();
    t.replace(/(\w+)\(([^)]*)\)/g, (_, f, v) => {
      const [a, b] = v.trim().split(/[\s,]+/).map(Number);
      m = f === 'translate' ? m.translate(a, b || 0) : f === 'scale' ? m.scale(a, b === undefined ? a : b) : m.rotate(a);
    });
    return m;
  };
  // the few classes painted parts use
  const line = (stroke, w, opacity, more) => Object.assign({ fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', opacity }, more);
  const LOOK = {
    'ch-lane': line('#6d5a35', 9, 0.6, { 'stroke-dasharray': '1 17' }),
    'ch-lane is-open': line('#fff', 9, 1, { 'stroke-dasharray': '1 17' }),
    'ch-cutroad': line('#efe2c4', 14, 0.7, { 'stroke-dasharray': '15 20' }),
    'ch-cutroad is-open': line('#fff', 14, 1, { 'stroke-dasharray': '15 20' }),
  };
  const shapes = (e, up, out) => {
    const look = LOOK[e.getAttribute('class')] || {}, up1 = e.parentNode && e.parentNode.localName === 'g' ? e.parentNode : null, get = (k, d) => e.getAttribute(k) || (up1 && up1.getAttribute(k)) || look[k] || d;
    const t = e.getAttribute('transform'), m = t ? (up || new DOMMatrix()).multiply(matrix(t)) : up;
    if (e.localName === 'g') [...e.children].forEach((c) => shapes(c, m, out));
    else {
      const paint = (v) => (v && v !== 'none' ? v : '');
      out.push({ d: outline[e.localName](e), m: m && [m.a, m.b, m.c, m.d, m.e, m.f], fill: paint(get('fill', '#000')), stroke: paint(get('stroke')), w: Number(get('stroke-width', 1)), cap: get('stroke-linecap', 'butt'), join: get('stroke-linejoin', 'miter'), dash: get('stroke-dasharray', '').split(/[\s,]+/).filter(Boolean).map(Number), a: Number(get('opacity', 1)), line: num(e, 'stroke-opacity', 1) });
    }
    return out;
  };
  // Many pieces are read in one go: a list of SVG texts gives a list of lists of shapes.
  const read = (list) => [...new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${list.map((svg) => `<g>${svg}</g>`).join('')}</svg>`, 'image/svg+xml').documentElement.children].map((g) => shapes(g, null, []));
  let symbols = null;
  const allSymbols = () => {
    if (!symbols) {
      const names = Object.keys(CH_SYMBOLS), ops = read(names.map((k) => CH_SYMBOLS[k]));
      symbols = Object.fromEntries(names.map((k, i) => [k, ops[i]]));
    }
    return symbols;
  };

  // ---- The worker ----
  let worker = null, busy = 0, version = 0;
  try {
    if (window.Worker && window.OffscreenCanvas && window.ImageBitmapRenderingContext && new OffscreenCanvas(1, 1).getContext('2d')) {
      worker = new PainterWorker();
      worker.onmessage = ({ data }) => {
        busy--;
        if (data.version === version) arrived.push(data);
        else data.b.close();
        soon();
      };
      // blocked or broken: paint in the page instead
      worker.onerror = () => {
        worker = null;
        busy = 0;
        asked.clear();
        arrived.length = 0;
        soon();
      };
    }
  } catch (error) {
    worker = null;
  }

  // ---- Tiles ----
  let world = null, made = '', base = 0, reach = [0, 0], clock = 0, due = 0, floor = [], size = 1;
  let sizeAt = 0; // when the view came to need this size
  let lastK = 0, outAt = -1e9; // when it last zoomed out
  const tiles = new Map(), asked = new Set(), arrived = [];
  const id = (z, c, y) => `${z}:${c}:${y}`;
  const span = (z) => TILE / (base * Math.pow(2, z)); // world units a tile covers
  function add(key, c) {
    const [z, col, row] = key.split(':').map(Number), u = span(z), pad = (PAD * u) / TILE;
    c.style.cssText = `left:${X0 + col * u - pad}px;top:${row * u - pad}px;width:${u + 2 * pad}px;height:${u + 2 * pad}px;z-index:${2 * z}`;
    tiles.set(key, { c, z, used: clock });
    chMapEls.art.appendChild(c);
  }
  const drop = (key) => {
    tiles.get(key).c.remove();
    tiles.delete(key);
  };
  function ask(key) {
    const [z, col, row] = key.split(':').map(Number), u = span(z), pad = (PAD * u) / TILE;
    const tile = { px: TILE + 2 * PAD, x: X0 + col * u - pad, y: row * u - pad, s: TILE / u };
    if (!worker) return add(key, here.bake(tile));
    asked.add(key);
    busy++;
    worker.postMessage({ key, version, tile });
  }
  // The tiles a view needs, nearest the middle first.
  function needed(z, v, w, h) {
    const u = span(z), last = Math.ceil((X1 - X0) / u) - 1, out = [];
    const c0 = Math.max(0, Math.floor((-v.x / v.k - X0) / u)), c1 = Math.min(last, Math.floor(((w - v.x) / v.k - X0) / u));
    const r0 = Math.floor(-v.y / v.k / u), r1 = Math.floor((h - v.y) / v.k / u), mc = (c0 + c1) / 2, mr = (r0 + r1) / 2;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) out.push([id(z, c, r), Math.hypot(c - mc, r - mr)]);
    return out.sort((a, b) => a[1] - b[1]).map((t) => t[0]);
  }
  const old = [];
  const clearOld = () => old.splice(0).forEach((c) => c.remove());
  // Sizes follow the screen: size 1 is exactly the overview. All start again when its width changes.
  function measure(d) {
    const now = (chMinK() * d) / 2;
    if (Math.abs(now - base) < 1e-6) return;
    base = now;
    version++;
    asked.clear();
    arrived.splice(0).forEach((a) => a.b.close());
    // What was in view stays, above the coarse floor, until the new sharp picture is there. When it starts again before that (a picture of a world
    // arrives), the half-finished one goes and what lies below stays.
    const keep = !old.length;
    tiles.forEach(({ c }) => (c.hidden || !keep ? c.remove() : (old.push(c), (c.style.zIndex = 1))));
    tiles.clear();
    floor = [];
    const u = span(0);
    for (let r = Math.floor(reach[0] / u); r <= Math.floor(reach[1] / u); r++) for (let c = 0; c * u < X1 - X0; c++) floor.push(id(0, c, r));
  }
  const soon = () => {
    if (!due)
      due = requestAnimationFrame(() => {
        due = 0;
        show(chMapView);
      });
  };
  function show(v) {
    const rect = chRect(), w = rect.width || innerWidth, h = rect.height || innerHeight, d = Math.min(3, window.devicePixelRatio || 1);
    if (!world) return;
    measure(d);
    clock++;
    arrived.splice(0, PER_FRAME).forEach(({ key, b }) => {
      const c = document.createElement('canvas');
      c.width = c.height = TILE + 2 * PAD;
      c.getContext('bitmaprenderer').transferFromImageBitmap(b);
      asked.delete(key);
      add(key, c);
    });
    const z = Math.max(1, Math.ceil(Math.log2((v.k * d) / base) - 0.08)), t0 = performance.now();
    if (z !== size) (size = z), (sizeAt = t0);
    if (v.k < lastK * 0.9999) outAt = t0;
    lastK = v.k;
    const now = needed(size, v, w, h), open = now.filter((k) => !tiles.has(k));
    now.forEach((k) => tiles.has(k) && (tiles.get(k).used = clock));
    if (!open.length) clearOld();
    // Until the sharp ones are all there, whatever else covers the view stays; then only they and the
    // floor are left for the browser to move.
    tiles.forEach((t) => {
      const on = t.z === 0 || t.z === size || (open.length > 0 && (t.z === 1 || !t.c.hidden));
      if (t.c.hidden === on) t.c.hidden = !on;
    });
    // In order: the coarse floor under this view, its sharp tiles, the rest of the floor, and the overview
    // round here, so that zooming out finds it ready. Because it is, no sizes in between are painted
    // while zooming out, nor any that is only passed through.
    const racing = tiles.size > 0 && (t0 - sizeAt < 80 || t0 - outAt < 90);
    const over = { k: chMinK(), x: 0, y: h / 2 - ((h / 2 - v.y) / v.k) * chMinK() };
    over.x = w / 2 - ((w / 2 - v.x) / v.k) * over.k;
    const list = [needed(0, v, w, h).filter((k) => floor.includes(k)), racing ? [] : open, floor, racing || open.length ? [] : needed(1, over, w * 0.99, h)];
    const todo = [...new Set(list.flat())].filter((k) => !tiles.has(k) && !asked.has(k));
    if (worker) while (busy < 3 && todo.length) ask(todo.shift());
    else if (todo.length) {
      do ask(todo.shift());
      while (todo.length && performance.now() - t0 < 6);
    }
    if (racing || arrived.length || (!worker && todo.length)) soon();
    if (tiles.size > KEEP + floor.length) [...tiles].filter(([, t]) => t.z && t.used < clock).sort((a, b) => (a[1].z === 1) - (b[1].z === 1) || a[1].used - b[1].used).slice(0, tiles.size - KEEP - floor.length).forEach(([k]) => drop(k));
  }
  return {
    // The picture of a painted world has arrived: what is shown of it is painted again.
    picture(id, b) {
      here.picture(id, b);
      if (worker) {
        try {
          worker.postMessage({ pic: id, b });
        } catch (error) {
          worker = null; // it may not leave the page (a file opened from disk): paint here
          busy = 0;
        }
      }
      base = 0;
      soon();
    },
    // what: gives the layers to paint. key: changes when the picture does (progress, land discovered).
    set(key, what, y0, y1) {
      if (key === made) return;
      made = key;
      world = { layers: what(), symbols: allSymbols() };
      here.set(world);
      if (worker) worker.postMessage({ world });
      reach = [y0, y1];
      base = 0; // the next frame starts afresh
    },
    show,
    // Parts written as { svg, x0, x1, y0, y1 } get their shapes.
    ready(parts) {
      const written = parts.filter((p) => p.svg), ops = read(written.map((p) => p.svg));
      written.forEach((p, i) => {
        p.ops = ops[i];
        delete p.svg;
      });
      return parts;
    },
    items: (g, list) => (allSymbols(), here.set(world), here.items(g, list)),
    // how many of the squares this view needs are there: the coarse ones and the sharp ones
    loaded() {
      if (!base) return { there: 0, all: 1 };
      const { width: w, height: h } = chRect(), want = [...needed(0, chMapView, w, h).filter((k) => floor.includes(k)), ...needed(size, chMapView, w, h)];
      return { there: want.filter((k) => tiles.has(k)).length, all: want.length };
    },
    stats: () => ({ worker: !!worker, tiles: tiles.size, floor: floor.length, mb: Math.round((tiles.size * Math.pow(TILE + 2 * PAD, 2) * 4) / 1048576), size, shown: [...tiles.values()].filter((t) => !t.c.hidden).length, open: base ? needed(size, chMapView, chRect().width, chRect().height).filter((k) => !tiles.has(k)).length : world ? 1 : 0 }),
  };
})();
