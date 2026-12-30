// The fight with the Kraken: what it does, the cannons, the camera. Hearts, words, time, the button and the slashes are those of all fights (game.js),
// which gives them here as `on`. Eight sentences; after the third, the sixth and the eighth the three cannons fire.
import { C, crisp, dust, ease, layer, mix, oval, shape, widen, paints } from './pix.js';
import * as K from './kraken.js';
import { hero, heroSheet } from './hero.js';

export const FIRES = [3, 6, 8], MOST_WORDS = 8;
const OPEN = [[0, 0.5], [3, 0.62], [1, 0.42], [2, 0.8], [0, 0.8], [3, 0.36], [1, 0.72], [2, 0.44], [3, 0.88]]; // which arm, and how far along: where the marks lie

export function krakenFight(on) {
  const { over, wait, hear, burst, chips, calm, home, piles } = on;
  let L = null, back, ship, art, front, late, shipAt = -1, cam = { z: 1, x: 0, y: 0 }, loose = [], balls = [], smoke = [], drops = null, stains = [], kicks = [0, 0, 0], clock = 0;
  const g = () => on.game(), m = () => g().boss.m, W = () => L.W, H = () => L.H;
  const fresh = () => [0, 1, 2, 3].map(() => ({ out: 0, scars: [], cut: new Set() }));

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
    const { W: w, H: h, k } = L, moved = L.bow;
    L = { ...K.plan(w, h, top, k), k };
    if (L.bow !== moved) { K.sea(back, L); crisp(back, w, h); shipAt = -1; }
  }
  const lit = () => { const n = g().beaten, from = [0, ...FIRES].filter((x) => x <= n).pop(), to = FIRES.find((x) => x > n) || 8; return g().ready ? 3 : Math.floor(((n - from) / (to - from)) * 3); };
  function draw(out, dt, t, shake) {
    if (!L?.bow) return;
    clock = t;
    const b = g().boss, w = W(), h = H(), near = cam.z !== 1, st = b.m, view = (c) => c.setTransform(cam.z, 0, 0, cam.z, near ? w / 2 - cam.x * cam.z : 0, near ? h / 2 - cam.y * cam.z : 0), clear = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); view(c); };
    if (shipAt !== st.broken) { shipAt = st.broken; ship.setTransform(1, 0, 0, 1, 0, 0); ship.clearRect(0, 0, w, h); K.ship(ship, L, st.broken); crisp(ship, w, h); }
    const [sx, sy] = shake;
    // behind the rail
    clear(art);
    if (near) K.sea(art, L);
    if (!b.gone) K.head(art, L, t, st, calm);
    K.arms(art, L, t, st, calm, K.INNER);
    if (near) K.ship(art, L, st.broken);
    else {
      const from = Math.max(0, Math.round(h * 0.18));
      crisp(art, w, Math.min(h, Math.round(L.bow + 24)) - from, 0, from);
      if (piles.length) { const all = art.getImageData(0, 0, w, h); for (let i = piles.length; i--; ) if (!piles[i](dt, all)) piles.splice(i, 1); art.putImageData(all, 0, 0); }
      out.drawImage(back.canvas, 0, 0); out.drawImage(art.canvas, sx, sy); out.drawImage(ship.canvas, sx, sy);
      clear(front);
    }
    // on the deck
    const c = near ? art : front, n = lit();
    stains.forEach((s) => K.stain(c, { ...s, u: Math.max(0, (s.t += dt) - 1.2) / 1.4 })); stains = stains.filter((s) => s.t < 2.6);
    kicks = kicks.map((v) => Math.max(0, v - dt * 3));
    L.guns.forEach((p, i) => K.cannon(c, p, L.gun, i < n, kicks[i], t));
    K.arms(c, L, t, st, calm, K.OUTER);
    if (near) crisp(c, w, h); else { const y = Math.round(h * 0.18); crisp(c, w, h - y, 0, y); }
    out.drawImage(c.canvas, near ? 0 : sx, near ? 0 : sy);
    const k = g().k, X = (x) => (near ? (x - cam.x) * cam.z + w / 2 : x), Y = (y) => (near ? (y - cam.y) * cam.z + h / 2 : y);
    out.imageSmoothingEnabled = false;
    hero(out, { ...k, x: X(k.x) + sx, y: Y(k.y) + sy, s: k.s * cam.z, t, name: on.who() });
    // before all of it; mostly there is nothing
    if (!(st.blow || drops || loose.length || balls.length || smoke.length || on.lively())) return;
    clear(late);
    K.strike(late, L, st);
    if (drops) K.ink(late, drops);
    loose.forEach((q) => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; q.a += q.turn * dt; K.chunk(late, q); }); loose = loose.filter((q) => q.y < h * 0.9 && q.t < 1.4);
    balls.forEach((q) => { const u = q.u, r = mix(6.5, 2.4, u) * L.gun, x = mix(q.from[0], q.to[0], u), y = mix(q.from[1], q.to[1], u) - Math.sin(u * Math.PI) * h * 0.09; if (u < 1) { shape(late, oval(x, y, r, r), C.i1, 1.6); shape(late, oval(x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.3), C.i4, 0); } });
    smoke.forEach((q) => { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const u = q.t / q.life, r = q.r * (0.5 + u); if (u < 1 && r * (1 - u * u) > 0.6) shape(late, oval(q.x, q.y, r, r * 0.8 * (1 - u * u * 0.9)), u < 0.12 ? C.f5 : u < 0.22 ? C.f3 : u < 0.5 ? C.i4 : C.i3, 0); }); smoke = smoke.filter((q) => q.t < q.life);
    on.trails(late, dt);
    crisp(late, w, h);
    out.drawImage(late.canvas, near ? 0 : sx, near ? 0 : sy);
  }
  // The camera goes there. Without motion it stays where it is.
  function look(z, x, y, secs) {
    if (calm) return Promise.resolve();
    const a = { ...cam, ...(cam.z === 1 ? { x: W() / 2, y: H() / 2 } : {}) };
    return over(secs, (u) => { const e = ease(u), q = mix(a.z, z, e), half = [W() / 2 / q, H() / 2 / q]; cam = u >= 1 && z === 1 ? { z: 1, x: 0, y: 0 } : { z: q, x: Math.max(half[0], Math.min(W() - half[0], mix(a.x, x, e))), y: Math.max(half[1], Math.min(H() - half[1], mix(a.y, y, e))) }; });
  }
  const zoom = () => Math.min(1.6, 1 / L.size); // so near that the hero is as large as he was drawn
  const reach = (from, to, secs) => over(secs, (u) => m().arms.forEach((a, i) => { const v = Math.max(0, Math.min(1, u * 1.5 - [0, 0.25, 0.4, 0.15][i])); a.out = mix(from, to, v); }));

  // ---- how it begins ----
  async function begin() {
    const st = m();
    cam = { z: 1, x: 0, y: 0 }; loose = []; balls = []; smoke = []; stains = []; drops = null; kicks = [0, 0, 0];
    Object.assign(st, { rise: 0, worn: 0, broken: 0, arms: fresh() });
    if (!calm) cam = { z: 1.3, x: W() / 2, y: H() * 0.42 };
    hear('creak'); await wait(calm ? 0.4 : 1.2);
    hear('rises'); hear('deep', { after: 0.35 });
    await over(calm ? 0.3 : 1, (u) => { st.rise = ease(u); on.shake(0.4); if (!calm && Math.random() < 0.5) burst(W() / 2 + (Math.random() - 0.5) * 80, L.water, 2, [C.foam, C.q5], 70); });
    st.jaw = 1;
    await Promise.all([look(1, W() / 2, H() / 2, 0.8), over(0.8, (u) => (st.jaw = Math.sin(u * Math.PI)))]);
    st.jaw = 0;
    await reach(0, 1, 0.7);
  }
  // Between two sentences: the arms go under, and come back whole. Their scars stay until the cannons have spoken.
  async function renew() {
    const st = m();
    hear('lash', { up: 0.7 });
    await reach(1, 0, 0.35);
    st.arms.forEach((a) => a.cut.clear());
    await reach(0, 1, 0.5);
  }

  // ---- words ----
  const places = (n) => L.order.slice(0, Math.min(n, MOST_WORDS));
  function chop(w, at, side) {
    const arm = L.slots[w.spot][2];
    m().arms[arm].cut.add(w.spot);
    if (!calm) loose.push({ x: at[0], y: at[1], a: 0, vx: side * 50, vy: -90, turn: side * 7, t: 0 });
    on.still(0.06); on.shake(0.4);
    hear('chop'); burst(...at, 8, [C.white, C.a5, C.u3], 80); chips(...at, 6, [C.a2, C.a3, C.u2], side);
  }
  const grown = (spot) => m().arms[L.slots[spot][2]].cut.delete(spot);
  // a wrong word: that arm lashes out at once
  async function lashes(w) {
    const k = g().k, side = w.at[0] < W() / 2 ? -1 : 1, to = home();
    const from = { x: k.x, y: k.y, s: k.s };
    let struck = null;
    hear('lash');
    await over(0.62, (u) => {
      m().blow = { it: 'lash', side, u: 0.2 + u * 0.8, to: [k.x, k.y] };
      if (u > 0.4 && !struck) { burst(k.x, k.y - 40 * k.s, 12, [C.white, C.a5, C.u3], 110); k.side = -side; struck = on.hurt(); over(0.3, (v) => { const e = 1 - (1 - v) ** 2; k.x = mix(from.x, to.x, e); k.y = mix(from.y, to.y, e) - 14 * Math.sin(v * Math.PI); k.s = mix(from.s, to.s, e); }); }
    });
    m().blow = null;
    await struck;
  }

  // ---- its three blows. test: whether one can get away; gives whether one did ----
  const step = async (to, pose, secs = 0.2) => { const k = g().k, x = k.x; k.pose = pose; k.u = 0; await over(secs, (u) => { k.x = mix(x, to, ease(u)); k.y = home().y; k.u = u; }); };
  async function slam(test, side = g().turns % 2 ? 1 : -1, it = 'slam') {
    const st = m(), k = g().k, base = home(), show = (u) => (st.blow = { it, side, u: u * 0.36, to: [base.x, base.y] });
    hear('deep', { up: 1.7 }); st.look = side;
    const safe = test ? await on.dodges('dodge', it === 'grab' ? 'Slip away!' : 'Dodge!', 1.05, show, -side) : (await over(0.5, show), false), away = base.x - side * Math.min(74, W() * 0.27);
    hear('lash');
    if (safe) step(away, side > 0 ? 'left' : 'right').then(() => { if (k.pose !== 'cut') k.pose = 'idle'; });
    let hit = null, passed;
    const down = new Promise((f) => (passed = f)), all = over(it === 'grab' ? 1 : 0.85, (v) => {
      const u = 0.36 + v * 0.64;
      st.blow = { it, side, u, to: [base.x, base.y] };
      if (u < 0.54 || hit) return;
      hit = safe ? Promise.resolve() : on.hurt(test);
      hear(it === 'grab' ? 'parry' : 'slam'); on.shake(it === 'grab' ? 0.4 : 1);
      burst(base.x, base.y - 6, 14, [C.d4, C.d3, C.d2], 100);
      if (safe && it === 'grab') { on.slash([base.x - side * 10, base.y - 26], -side, 1.4); hear('chop'); burst(base.x, base.y - 28, 10, [C.white, C.a5, C.u3], 90); }
      if (safe) passed();
    });
    const end = all.then(() => hit).then(() => { st.blow = null; st.look = 0; });
    await (safe ? down : end);
    return safe;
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
  const attack = () => (g().beaten < 3 ? slam(true) : g().beaten < 6 ? spits(true) : slam(true, undefined, 'grab'));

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
    if (away) {
      const many = Math.max(2, Math.min(9, Math.round(s.left * 1.1))), from = (s.beaten - 1) * 2, list = Array.from({ length: many }, (_, i) => OPEN[(from + i) % OPEN.length]);
      const got = await on.bonus(list.map(([i, u]) => ({ at: () => K.armAt(L, i, u, 0).slice(0, 2), cut: (at, side) => { m().arms[i].scars.push(u); on.shake(0.6); on.still(0.06); hear('chop', { up: 0.85 }); burst(...at, 12, [C.white, C.a5, C.scar], 100); chips(...at, 8, [C.a2, C.a3, C.u2], side); } })), 'Slash!');
      if (got === many) { on.points(25); on.flash(0.6); }
      if (got) on.shout(got === many ? `Perfect! +${got * 25 + 25}` : `+${got * 25}`, [W() / 2, H() * 0.5], 'is-good');
    }
    const k = s.k;
    if (k.x !== home().x) { await wait(0.1); const right = k.x < home().x; await step(home().x, right ? 'right' : 'left', 0.2); Object.assign(k, home()); }
    k.pose = 'idle';
    if (FIRES.includes(s.beaten)) await fires();
    if (s.beaten >= s.of) return sinks();
    if (!FIRES.includes(s.beaten)) await renew(); else await reach(0, 1, 0.6);
    on.next();
  }
  // From one cannon to the next: he lights them, they fire, and the last ball is followed to where it lands.
  async function fires() {
    const s = g(), k = s.k, st = m(), wide = L.wide, y = H() * (wide ? 0.6 : 0.68), z = wide ? 1.3 : zoom(), seq = FIRES.indexOf(s.beaten);
    s.ready = true;
    await wait(0.45);
    on.shout('Fire!', [W() / 2, H() * 0.36], 'is-good');
    hear('ready', { up: 1.3 });
    reach(1, 0, 0.5);
    const stand = (i) => [L.guns[i][0] + 25 * L.gun, L.guns[i][1] + H() * 0.05];
    await look(z, L.guns[0][0], y, 0.6);
    for (let i = 0; i < 3; i++) {
      const [tx, ty] = stand(i), a = [k.x, k.y];
      if (calm) { k.x = tx; k.y = ty; await wait(0.15); } else {
        k.pose = 'run'; hear('run');
        look(z, L.guns[i][0], y, [0.6, 0.5, 0.6][i]);
        await over([0.6, 0.5, 0.6][i], (u) => { k.x = mix(a[0], tx, u); k.y = mix(a[1], ty, ease(u)); });
      }
      k.pose = 'light'; let gone = false;
      hear('fuse');
      await over(0.62, (u) => { k.u = u; if (u > 0.56 && !gone) { gone = true; shoot(i); } });
      k.pose = 'idle';
    }
    if (!calm) await look(zoom(), W() / 2, H() * 0.42, 0.45); else await wait(0.4);
    while (balls.length) await wait(0.05);
    // what it has done to both of them
    st.worn = seq + 1; st.squint = false;
    hear('deep', { up: 1.25 - seq * 0.1 }); on.shake(1); on.flash(0.5);
    await over(calm ? 0.4 : 0.7, (u) => { const v = (1 - u) ** 2; st.kick = calm ? null : [Math.sin(u * 26) * 6 * v, -8 * v]; st.jaw = 1 - u; });
    st.kick = null; st.jaw = 0;
    s.ready = false;
    if (seq < 2) { hear('planks'); hear('creak', { after: 0.3 }); }
    st.broken = seq + 1;
    if (!calm) k.pose = 'run';
    const a = [k.x, k.y], b = home();
    await Promise.all([look(1, W() / 2, H() / 2, 0.4), over(0.4, (u) => { k.x = mix(a[0], b.x, u); k.y = mix(a[1], b.y, u); })]);
    k.pose = 'idle';
    st.arms = fresh();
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
  return { size, plan, draw, begin, places, slots: () => L.slots, chop, grown, lashes, late: () => slam(false), answered, home: () => ({ ...L.home }), leave() { paints(false); widen(240); }, enter(name) { paints(true); heroSheet(name); }, now: () => ({ L, cam, balls: balls.length }), picture };
  // for the menu
  function picture(w, h) {
    const l = layer(w, h), q = K.plan(w, h, h * 0.24, 1);
    paints(true); K.sea(l, q); K.head(l, q, 1, { arms: [] }, true); K.arms(l, q, 1, { arms: [0, 1, 2, 3].map(() => ({ out: 1, scars: [], cut: new Set([0, 1, 2, 3, 4, 5, 6, 7]) })) }, true, K.INNER); K.ship(l, q, 0); q.guns.forEach((p) => K.cannon(l, p, q.gun, true)); K.arms(l, q, 1, { arms: [0, 1, 2, 3].map(() => ({ out: 1, scars: [], cut: new Set([0, 1, 2, 3, 4, 5, 6, 7]) })) }, true, K.OUTER); crisp(l, w, h); paints(false);
    return l.canvas;
  }
}
