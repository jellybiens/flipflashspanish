// Draws one square of the map. Runs in the worker (painter.worker.js), or in the page where that is not possible.
export function chPainter(newCanvas) {
  let layers = [], symbols = {}, zoom = 1, near = 1;
  const pictures = {};
  const paths = new WeakMap();
  const cloud = new Path2D();
  [[0, 0, 150, 42], [-70, -26, 78, 44], [30, -44, 92, 56], [104, -14, 66, 34]].forEach(([x, y, rx, ry]) => {
    const o = new Path2D();
    o.ellipse(x, y, rx, ry, 0, 0, 7);
    cloud.addPath(o);
  });
  // a shape: { d, m, fill, stroke, w, cap, join, dash, a (opacity), line (of the stroke) }
  // a colour, or a gradient from south to north { from, to, stops }
  const colour = (g, c) => {
    if (typeof c === 'string') return c;
    const v = g.createLinearGradient(0, c.from, 0, c.to);
    c.stops.forEach(([at, x]) => v.addColorStop(at, x));
    return v;
  };
  // paths are kept beside the shapes, not in them: shapes are sent to the worker as plain data
  const pathOf = (o, d) => {
    let p = paths.get(o);
    if (!p) paths.set(o, (p = new Path2D(d)));
    return p;
  };
  const shape = (g, o) => {
    const p = pathOf(o, o.d);
    g.save();
    if (o.m) g.transform(...o.m);
    if (o.fill) {
      g.globalAlpha = o.a;
      g.fillStyle = colour(g, o.fill);
      g.fill(p);
    }
    if (o.stroke) {
      g.globalAlpha = o.a * o.line;
      g.strokeStyle = colour(g, o.stroke);
      g.lineWidth = o.w;
      g.lineCap = o.cap;
      g.lineJoin = o.join;
      g.setLineDash(o.dash);
      g.stroke(p);
    }
    g.restore();
  };
  const clouds = (g, list) => {
    g.fillStyle = '#fff';
    list.forEach(([x, y, k, a]) => {
      g.save();
      g.translate(x, y);
      g.scale(k, k);
      g.globalAlpha = a;
      g.fill(cloud);
      g.restore();
    });
  };
  // a painted world: hard pixels when it is enlarged, smooth when it is made smaller
  const picture = (g, i) => {
    const b = pictures[i.pic];
    if (!b) return;
    g.imageSmoothingEnabled = zoom * (i.w / b.width) < 1;
    g.imageSmoothingQuality = 'high';
    g.drawImage(b, i.x, i.y, i.w, i.h);
  };
  const item = (g, i) => {
    if (i.pic) return picture(g, i);
    if (i.k1 && (near < i.k0 || near >= i.k1)) return; // for another size on screen
    if (i.clip) {
      g.save();
      g.clip(pathOf(i, i.clip));
      i.ops.forEach((o) => shape(g, o));
      return g.restore();
    }
    if (!i.sym) return i.ops.forEach((o) => shape(g, o));
    g.save();
    g.transform(...i.m);
    symbols[i.sym].forEach((o) => shape(g, o));
    g.restore();
  };
  const layer = (g, l) => {
    if (l.ground) {
      g.fillStyle = colour(g, l.ground);
      g.fillRect(-4e4, l.ground.to - 3e4, 8e4, 6e4 + l.ground.from - l.ground.to);
    } else if (l.bank) {
      const { from, to } = l.bank, c = g.createLinearGradient(0, from, 0, to);
      [[0, 0], [0.6, 0.85], [1, 1]].forEach(([at, a]) => c.addColorStop(at, `rgba(228, 236, 241, ${a})`));
      g.fillStyle = c;
      g.fillRect(-4e4, Math.min(from, to), 8e4, Math.abs(to - from));
      g.fillStyle = '#e4ecf1';
      g.fillRect(-4e4, to < from ? to - 3e4 : to - 0.5, 8e4, 3e4 + 0.5);
      clouds(g, l.bank.clouds);
    }
  };
  return {
    set(w) {
      layers = w.layers;
      symbols = w.symbols;
    },
    picture: (id, b) => (pictures[id] = b),
    items: (g, list) => list.forEach((i) => item(g, i)),
    clouds,
    // px: side of the tile. x, y: its corner in the world. s: px per unit. k: the zoom it is for
    bake({ px, x, y, s, k }) {
      const c = newCanvas(px), g = c.getContext('2d', { alpha: false }), u = px / s;
      zoom = s;
      near = k;
      g.fillStyle = '#e4ecf1';
      g.fillRect(0, 0, px, px);
      g.setTransform(s, 0, 0, s, -x * s, -y * s);
      for (const l of layers) {
        if (l.y1 < y || l.y0 > y + u) continue;
        if (l.items) for (const i of l.items) i.y1 >= y && i.y0 <= y + u && i.x1 >= x && i.x0 <= x + u && item(g, i);
        else layer(g, l);
      }
      return c;
    },
  };
}
