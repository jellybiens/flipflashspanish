// The fight with the Kraken: what it does, the cannons, the camera. Hearts, words, time, the button and the slashes are those of all fights (game.js),
// which gives them here as `on`. Eight sentences; after the third, the sixth and the eighth the three cannons fire.
import { C, crisp, dust, ease, layer, mix, oval, shape, widen, paints } from './pix.js';
import * as K from './kraken.js';
import { hero, heroSheet } from './hero.js';
import { place } from './figure.js';

export const FIRES = [3, 6, 8];
const OPEN = [0.62, 0.8, 0.46, 0.71, 0.9, 0.54]; // how far along the arm that lies on the deck the marks are

export function krakenFight(on) {
  const { over, wait, hear, burst, chips, calm, home, piles } = on;
  let L = null, back, ship, art, front, late, shipAt = '', slammed = 0, loose = [], balls = [], smoke = [], drops = null, stains = [], kicks = [0, 0, 0], clock = 0;
  const g = () => on.game(), m = () => g().boss.m, W = () => L.W, H = () => L.H;
  const deck = place('deck'), fresh = () => L.slots.map(() => ({ out: 0, cut: false }));

  // ---- the stage, as wide as the screen ----
  function size(box) {
    const k = Math.max(0.9, Math.min(box.width / 240, box.height / 330)), w = Math.round(box.width / k), h = Math.round(box.height / k);
    widen(w);
    [back, ship, art, front, late] = Array.from({ length: 5 }, () => layer(w, h));
    L = { W: w, H: h, k };
    return [w, h];
  }
  // top: how far down the sentence reaches, in points of the stage
  function plan(top) {
    const { W: w, H: h, k } = L, moved = L.water;
    L = { ...K.plan(w, h, top, k), k };
    if (L.water !== moved) { K.sea(back, L); crisp(back, w, h); shipAt = ''; }
    const st = g()?.boss?.m; // turned round: there are more arms, or fewer
    if (st?.arms && st.arms.length !== L.slots.length) st.arms = L.slots.map((_, i) => st.arms[i] || { out: 1, cut: true });
  }
  const lit = () => { const n = g().beaten, from = [0, ...FIRES].filter((x) => x <= n).pop(), to = FIRES.find((x) => x > n) || 8; return g().ready ? 3 : Math.floor(((n - from) / (to - from)) * 3); };
  function draw(out, dt, t, shake) {
    if (!L?.water) return;
    clock = t;
    const b = g().boss, w = W(), h = H(), st = b.m, clear = (c) => c.clearRect(0, 0, w, h), now = `${st.broken}${deck.ready}`, [sx, sy] = shake;
    if (shipAt !== now) { shipAt = now; clear(ship); K.ship(ship, L, st.broken, deck.ready ? deck.image : null); }
    // behind the rail: its head, its arms, what falls into the sea
    clear(art);
    if (!b.gone) K.head(art, L, t, st, calm);
    loose.forEach((q) => { q.t += dt; const wet = q.y < L.rail + 34; q.x += q.side * 34 * dt; q.y += (q.t * 330 - 46) * dt; if (wet && q.y >= L.rail + 34) { hear('slam', { up: 1.9 }); burst(q.x, L.rail - 2, 9, [C.foam, C.q5, C.q4], 80); } K.chunk(art, L, q); }); loose = loose.filter((q) => q.y < h && q.t < 1.4);
    if (!b.gone) K.arms(art, L, t, st, calm);
    const from = Math.max(0, Math.round(h * 0.12));
    crisp(art, w, Math.min(h, Math.round(L.floor)) - from, 0, from);
    if (piles.length) { const all = art.getImageData(0, 0, w, h); for (let i = piles.length; i--; ) if (!piles[i](dt, all)) piles.splice(i, 1); art.putImageData(all, 0, 0); }
    out.drawImage(back.canvas, 0, 0); out.drawImage(art.canvas, sx, sy); out.drawImage(ship.canvas, sx, sy);
    // on the deck
    clear(front);
    const c = front, n = lit(), k = g().k;
    stains.forEach((s) => K.stain(c, { ...s, u: Math.max(0, (s.t += dt) - 1.2) / 1.4 })); stains = stains.filter((s) => s.t < 2.6);
    kicks = kicks.map((v) => Math.max(0, v - dt * 3));
    L.guns.forEach((p, i) => K.cannon(c, p, L.gun, i < n, kicks[i], t));
    const slam = b.gone ? 0 : K.sides(c, L, t, st, calm);
    if (slam && slam !== slammed) { burst(L.x + slam * (w / 2 - 30), L.floor + 20, 7, [C.d4, C.d3, C.d2], 60); if (!g().busy) hear('slam', { up: 1.7 }); }
    slammed = slam;
    if (st.blow?.behind) K.strike(c, L, st);
    crisp(c, w, h - L.rail + 150, 0, L.rail - 150);
    out.drawImage(c.canvas, sx, sy);
    out.imageSmoothingEnabled = false;
    hero(out, { ...k, x: k.x + sx, y: k.y + sy, s: k.s, t, name: on.who() });
    // before all of it; mostly there is nothing
    if (!((st.blow && !st.blow.behind) || drops || balls.length || smoke.length || on.lively())) return;
    clear(late);
    if (st.blow && !st.blow.behind) K.strike(late, L, st);
    if (drops) K.ink(late, drops);
    balls.forEach((q) => { const u = q.u, r = mix(6.5, 2.4, u) * L.gun, x = mix(q.from[0], q.to[0], u), y = mix(q.from[1], q.to[1], u) - Math.sin(u * Math.PI) * h * 0.09; if (u < 1) { shape(late, oval(x, y, r, r), C.i1, 1.6); shape(late, oval(x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.3), C.i4, 0); } });
    smoke.forEach((q) => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const u = q.t / q.life, r = q.r * (0.5 + u); if (u < 1 && r * (1 - u * u) > 0.6) shape(late, oval(q.x, q.y, r, r * 0.8 * (1 - u * u * 0.9)), u < 0.12 ? C.f5 : u < 0.22 ? C.f3 : u < 0.5 ? C.i4 : C.i3, 0); }); smoke = smoke.filter((q) => q.t < q.life);
    on.trails(late, dt);
    crisp(late, w, h);
    out.drawImage(late.canvas, sx, sy);
  }
  const reach = (from, to, secs) => over(secs, (u) => m().arms.forEach((a, i) => { const v = Math.max(0, Math.min(1, u * 1.6 - ((i * 5) % 7) * 0.09)); a.out = mix(from, to, v); }));

  // ---- how it begins ----
  async function begin() {
    const st = m();
    loose = []; balls = []; smoke = []; stains = []; drops = null; kicks = [0, 0, 0];
    Object.assign(st, { rise: 0, worn: 0, broken: 0, arms: fresh(), sides: 0, blow: null });
    hear('creak'); await wait(calm ? 0.4 : 1.2);
    hear('rises'); hear('deep', { after: 0.35 });
    await over(calm ? 0.3 : 1, (u) => { st.rise = ease(u); on.shake(0.4); if (!calm && Math.random() < 0.5) burst(W() / 2 + (Math.random() - 0.5) * 80, L.water, 2, [C.foam, C.q5], 70); });
    st.jaw = 1;
    await over(0.8, (u) => { st.jaw = Math.sin(u * Math.PI); st.sides = ease(u * 1.4); });
    st.jaw = 0;
    await reach(0, 1, 0.7);
  }
  // ---- words ----
  const places = (n) => L.order.slice(0, Math.min(n, L.slots.length));
  // where the blade goes in, and where one stands for it: at the rail, one step away
  const neck = (spot) => K.neck(L, spot);
  const stand = (at, side) => ({ x: Math.max(22, Math.min(W() - 22, at[0] - side * 27 * L.size)), y: Math.max(L.floor + 14, Math.min(home().y, at[1] + 58 * L.size)), s: L.size });
  function chop(w, at, side) {
    const [, y] = L.slots[w.spot], arm = m().arms[w.spot];
    arm.cut = true;
    if (!calm) loose.push({ x: at[0], y: at[1], side, long: at[1] - y + L.row * 0.6, t: 0 });
    on.still(0.06); on.shake(0.4);
    hear('chop'); burst(...at, 9, [C.white, C.a5, C.u3], 80); chips(...at, 6, [C.a2, C.a3, C.u2], side);
  }
  const grown = (spot) => { const a = m().arms[spot]; a.cut = false; a.out = 0; over(0.35, (u) => (a.out = u)); };
  // a wrong word: that very arm bends back and slams down on him
  async function lashes(w) {
    const k = g().k, to = home(), a = m().arms[w.spot], from = { x: k.x, y: k.y, s: k.s }, x = K.root(L, w.spot);
    let struck = null;
    hear('lash'); a.hide = true;
    const at = [k.x + (Math.abs(x - k.x) < 26 ? (x < k.x ? 8 : -8) : 0), k.y];
    await over(0.8, (u) => {
      m().blow = { from: Math.abs(x - at[0]) < 30 ? at[0] + (x < at[0] ? -30 : 30) : x, u: 0.2 + u * 0.8, to: at };
      if (0.2 + u * 0.8 > K.LANDS && !struck) { hear('slam'); on.shake(0.8); burst(k.x, k.y - 40 * k.s, 12, [C.white, C.a5, C.u3], 110); struck = on.hurt(); over(0.3, (v) => { const e = 1 - (1 - v) ** 2; k.x = mix(from.x, to.x, e); k.y = mix(from.y, to.y, e) - 10 * Math.sin(v * Math.PI); k.s = mix(from.s, to.s, e); }); }
    });
    m().blow = null; a.hide = false; a.out = 0; over(0.4, (u) => (a.out = u));
    await struck;
  }

  // ---- its blows. test: whether one can get away; gives whether one did ----
  const step = async (to, pose, secs = 0.2) => { const k = g().k, x = k.x; k.pose = pose; k.u = 0; await over(secs, (u) => { k.x = mix(x, to, ease(u)); k.y = home().y; k.u = u; }); };
  // An arm slams down on the deck. Who got out of its way has it lying before them, and may cut it to pieces.
  async function slam(test, side = g().turns % 2 ? 1 : -1) {
    const st = m(), k = g().k, base = home(), from = Math.max(8, Math.min(W() - 8, base.x + side * Math.min(82, W() * 0.32))), show = (u) => (st.blow = { from, u: u * 0.4, to: [base.x, base.y] });
    hear('deep', { up: 1.7 }); st.look = side;
    const safe = test ? await on.dodges('dodge', 'Dodge!', 1.05, show, -side) : (await over(0.5, show), false), away = base.x - side * Math.min(76, W() * 0.29);
    hear('lash');
    if (safe) step(away, side > 0 ? 'left' : 'right').then(() => { if (k.pose !== 'cut') k.pose = 'idle'; });
    let hit = null;
    await over(safe ? 0.26 : 0.8, (v) => {
      const u = 0.4 + v * (safe ? 0.28 : 0.6);
      st.blow = { from, u, to: [base.x, base.y] };
      if (u < K.LANDS || hit) return;
      hit = safe ? Promise.resolve() : on.hurt(test);
      hear('slam'); on.shake(1); burst(base.x, base.y - 4, 16, [C.d4, C.d3, C.d2], 110);
    });
    await hit;
    st.look = 0;
    if (!safe) { st.blow = null; return false; }
    const b = st.blow; b.scars = []; b.held = 0;
    over(4, () => (b.held = clock)); // it lies there and writhes
    return true;
  }
  // what lay on the deck is dragged back, or falls to pieces
  async function dragged() {
    const st = m(), b = st.blow;
    if (!b) return;
    await over(0.25, (u) => (st.blow = { ...b, held: undefined, u: 0.8 + u * 0.2 }));
    st.blow = null;
  }
  async function spits(test) {
    const st = m(), k = g().k, base = home(), gun = L.guns[1], show = (u) => { st.jaw = u; st.kick = [0, -10 * ease(u)]; };
    hear('deep', { up: 1.4 });
    const safe = test ? await on.dodges('shield', 'Take cover!', 1.1, show) : (await over(0.5, show), false);
    if (safe) await step(gun[0] + 4, 'left', 0.16), (k.pose = 'duck'), over(0.15, (u) => (k.u = u));
    hear('ink');
    const to = [base.x, base.y - 10];
    await over(0.42, (u) => { st.kick = [0, 8 * Math.sin(u * Math.PI)]; drops = { from: K.mouth(L), to, u: u * 1.05 }; });
    drops = null; stains.push({ ...{ x: to[0], y: base.y - 2 }, t: 0 }); burst(...to, 16, [C.ink, C.ink2, C.u1], 120);
    if (!safe) await on.hurt(test);
    st.kick = null;
    await over(0.2, (u) => (st.jaw = 1 - u));
    if (safe) k.pose = 'idle';
    return safe;
  }
  const attack = () => (g().beaten >= 3 && g().beaten < 6 ? spits(true) : slam(true));

  // ---- the sentence is whole ----
  async function answered() {
    const s = g();
    s.words.forEach((w) => !w.gone && w.el.classList.add('is-leaving'));
    await wait(0.2);
    s.turns++;
    const away = await attack();
    if (!s.hearts) return on.end(false);
    s.beaten++; m().cuts = s.beaten; m().squint = s.beaten === 5; on.hud();
    hear('ready', { up: 1 + (s.beaten % 3) * 0.1 });
    if (away && m().blow) {
      const many = Math.max(2, Math.min(OPEN.length, Math.round(s.left * 0.9))), list = OPEN.slice(0, many), b = m().blow;
      const got = await on.bonus(list.map((u) => ({ at: () => K.lying(L, b, u), cut: (at, side) => { b.scars.push(u); on.shake(0.6); on.still(0.06); hear('chop', { up: 0.85 }); burst(...at, 12, [C.white, C.a5, C.scar], 100); chips(...at, 8, [C.a2, C.a3, C.u2], side); } })), 'Slash!');
      if (got === many) { on.points(25); on.flash(0.6); }
      if (got) on.shout(got === many ? `Perfect! +${got * 25 + 25}` : `+${got * 25}`, [W() / 2, H() * 0.5], 'is-good');
      await wait(0.2); await dragged();
    }
    const k = s.k;
    if (k.x !== home().x) { await wait(0.1); const right = k.x < home().x; await step(home().x, right ? 'right' : 'left', 0.2); Object.assign(k, home()); }
    k.pose = 'idle';
    if (FIRES.includes(s.beaten)) await fires(); else await fires([(s.beaten - 1) % 3]);
    if (s.beaten >= s.of) return sinks();
    m().arms = fresh(); await reach(0, 1, 0.6);
    on.next();
  }
  // The big hits: one cannon after every sentence, and all three after the third, the sixth and the eighth.
  async function fires(which = [0, 1, 2]) {
    const s = g(), k = s.k, st = m(), all = which.length > 1, seq = FIRES.indexOf(s.beaten);
    if (all) s.ready = true;
    await wait(0.25);
    on.shout(all ? 'All cannons!' : 'Fire!', [W() / 2, H() * 0.36], 'is-good');
    hear('ready', { up: 1.3 });
    reach(1, 0, 0.4);
    const go = async (x, y) => { const a = [k.x, k.y], secs = Math.min(0.55, 0.12 + Math.hypot(x - a[0], y - a[1]) / 260); if (calm) { k.x = x; k.y = y; return wait(0.15); } k.pose = 'run'; hear('run'); await over(secs, (u) => { k.x = mix(a[0], x, u); k.y = mix(a[1], y, u); }); };
    for (const i of which) {
      await go(L.guns[i][0] + 25 * L.gun, L.guns[i][1] + 18);
      k.pose = 'light'; let gone = false;
      hear('fuse');
      await over(all ? 0.55 : 0.6, (u) => { k.u = u; if (u > 0.56 && !gone) { gone = true; shoot(i); } });
      k.pose = 'idle';
    }
    while (balls.length) await wait(0.05);
    if (all) { // what it has done to both of them
      st.worn = seq + 1; st.squint = false;
      hear('deep', { up: 1.25 - seq * 0.1 }); on.shake(1); on.flash(0.5);
      await over(calm ? 0.4 : 0.7, (u) => { const v = (1 - u) ** 2; st.kick = calm ? null : [Math.sin(u * 26) * 6 * v, -8 * v]; st.jaw = 1 - u; });
      st.kick = null; st.jaw = 0;
      if (seq < 2) { hear('planks'); hear('creak', { after: 0.3 }); }
      st.broken = seq + 1;
    }
    s.ready = false;
    await go(home().x, home().y);
    k.pose = 'idle';
  }
  function shoot(i) {
    const [x, y] = L.guns[i], from = [x, y - 44 * L.gun], f = K.face(L), big = L.big, to = [f[0] + [-20, 22, 0][i] * big, f[1] + [-18, -30, 6][i] * big], ball = { from, to, u: 0 };
    g().shots.push(i);
    kicks[i] = 1; on.shake(0.9); hear('cannon', { up: 0.95 + i * 0.05 }); hear('flies', { after: 0.15 });
    for (let n = 0; n < 12; n++) smoke.push({ x: from[0] + (Math.random() - 0.5) * 8, y: from[1] + 2 - Math.random() * 8, vx: (Math.random() - 0.5) * 44, vy: -14 - Math.random() * 40, r: 5 + Math.random() * 6, t: 0, life: 0.6 + Math.random() * 0.5 });
    balls.push(ball);
    const land = () => { balls = balls.filter((q) => q !== ball); hear('slam', { up: 1.3 }); burst(...to, 16, [C.f5, C.f4, C.f3, C.scar], 90); if (!calm) { on.shake(0.6); over(0.25, (u) => (m().kick = [(i - 1) * 5 * (1 - u), -5 * (1 - u)])); } };
    if (calm) { ball.u = 0.96; wait(0.35).then(land); } else over(0.8, (u) => (ball.u = u)).then(land);
  }

  // ---- the end of it ----
  async function sinks() {
    const s = g(), st = m();
    s.words.forEach((w) => w.el.remove());
    hear('sinks'); hear('deep', { up: 0.6 });
    st.dead = true;
    await over(calm ? 0.3 : 1, (u) => { st.jaw = ease(u); st.lean = u * 1.6; if (!calm) { st.kick = [Math.sin(u * 30) * 3, u * 6]; on.shake(0.5); } });
    const l = layer(W(), H());
    K.head(l, L, clock, st, true);
    piles.push(dust(crisp(l, W(), H()), [0, 0, W(), L.water + 8], 1));
    s.boss.gone = true;
    await wait(calm ? 0.8 : 2.1);
    on.end(true);
  }
  return { size, plan, draw, begin, places, slots: () => L.slots.map(([x, y]) => [x, y]), neck, stand, chop, grown, lashes, late: () => slam(false), answered, home: () => ({ ...L.home }), leave() { paints(false); widen(240); }, enter(name) { paints(true); heroSheet(name); }, now: () => ({ L, balls: balls.length }), picture };
  // for the menu
  function picture(w, h, shown) {
    const l = layer(w, h), q = K.plan(w, h, h * 0.24, 1), st = { sides: 1, arms: q.slots.map(() => ({ out: 1 })) };
    paints(true); K.sea(l, q); K.head(l, q, 1, st, true); K.arms(l, q, 1, st, true); crisp(l, w, h);
    const f = layer(w, h); q.guns.forEach((p) => K.cannon(f, p, q.gun, true)); K.sides(f, q, 1, st, true); crisp(f, w, h); paints(false);
    deck.loaded?.then(() => { K.ship(l, q, 0, deck.image); l.drawImage(f.canvas, 0, 0); shown?.(l.canvas); });
    return l.canvas;
  }
}
