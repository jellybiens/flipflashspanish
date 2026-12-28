// The two boss fights. One picture of 240 pixels across for the stage, buttons over it for the words.
import { C, WIDE, crisp, dust, ease, layer, limb, mix, oval, shape } from './pix.js';
import { knight } from './knight.js';
import { dragon, where } from './dragon.js';
import { lamps, mine, skeleton, troll, trollAt } from './mine.js';
import { DRAGON, FOREMAN, WAVES } from './sentences.js';
import { hear, music, sound, turn } from './sounds.js';
import { MEDIEVAL } from '../_audio-studio/compositions/medieval.js';

const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tunes = { dragon: MEDIEVAL.find((m) => m.id === 'MUSIC-DRAGON').tunes, mine: MEDIEVAL.find((m) => m.id === 'MUSIC-REGIONAL').tunes };
const picked = { dragon: 0, mine: 0 };
const HEARTS = 4, mixUp = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const canvas = $('stage'), out = canvas.getContext('2d');
let H = 400, G = 300, art, back, who = 'man', game = null, clock = 0, last = 0, shake = 0, flash = 0;
const acts = new Set(), sparks = [], cuts = [], piles = [];

// ---- small helpers for what happens over time ----
let round = 0;
const wait = (s) => over(s, () => {});
// calls step(0 to 1) until the time is up; a new game ends all of them
function over(secs, step) {
  const mine = round;
  return new Promise((done) => {
    const a = { t: 0, tick(dt) { if (mine !== round) return acts.delete(a); a.t += dt; const u = Math.min(1, a.t / secs); step(u); if (u >= 1) { acts.delete(a); done(); } } };
    acts.add(a);
  });
}

// ---- the picture ----
function size() {
  const box = $('game').getBoundingClientRect();
  if (!box.width) return;
  H = Math.round(Math.max(330, Math.min(560, (WIDE * box.height) / box.width)));
  // on a short screen the dragon sits a little lower, so that no word is under the box with the sentence
  G = Math.max(H - 108, Math.round((WIDE * document.querySelector('.ask').getBoundingClientRect().bottom) / box.width + 250));
  canvas.width = WIDE; canvas.height = H;
  art = layer(WIDE, H);
  back = layer(WIDE, H);
  if (game?.kind === 'mine') mine(back, WIDE, H, horizon());
  else lair(back);
  crisp(back, WIDE, H);
}
const horizon = () => Math.round(Math.max(H * 0.47, 176));
const rnd = (n) => { const s = Math.sin(n * 78.2) * 4375.8; return s - Math.floor(s); };
// before the dark castle, in the evening
function lair(c) {
  const sky = ['#1f1a3c', '#3f264e', '#6b2f55', '#a13f50', '#d4603f', '#f0913a', '#ffc25a'], lie = G - 28;
  sky.forEach((k, i) => { c.fillStyle = k; const y = (lie * i) / sky.length; c.fillRect(0, y, WIDE, lie / sky.length + 1); if (i) for (let x = 0; x < WIDE; x += 2) { c.fillStyle = sky[i - 1]; c.fillRect(x + (i % 2), y, 1, 2); c.fillRect(x, y + 3, (x / 2) % 2, 1); } });
  [[40, 0.16, 34], [190, 0.28, 44], [96, 0.42, 30]].forEach(([x, y, r]) => [[-1, 3, 0.6], [0, 0, 1], [1.100, 4, 0.7]].forEach(([d, e, q]) => shape(c, oval(x + d * r * 0.7, lie * y + e, r * q, r * q * 0.26), '#8a3f5c', 0)));
  // peaks, and the castle on the left one
  const hill = (pts, col) => shape(c, (k) => { k.moveTo(0, lie + 4); pts.forEach((p) => k.lineTo(p[0], lie - p[1])); k.lineTo(WIDE, lie + 4); k.closePath(); }, col, 0);
  hill([[0, 60], [26, 96], [52, 58], [88, 74], [126, 30], [160, 82], [196, 118], [226, 76], [240, 92]], '#76304f');
  hill([[0, 34], [40, 52], [80, 24], [130, 14], [176, 40], [214, 62], [240, 48]], '#3f264e');
  const tower = (x, w, h, y = 46) => { shape(c, (k) => k.rect(x - w / 2, lie - y - h, w, h + 14), '#1c1030', 0); shape(c, (k) => { k.moveTo(x - w * 0.8, lie - y - h); k.lineTo(x, lie - y - h - w * 1.9); k.lineTo(x + w * 0.8, lie - y - h); k.closePath(); }, '#120a20', 0); c.fillStyle = '#ff8c22'; c.fillRect(x - 1, lie - y - h + 6, 2, 4); };
  [[14, 9, 38], [28, 12, 62], [44, 9, 46], [58, 11, 30], [206, 9, 30, 58], [218, 11, 50, 56], [231, 8, 34, 52]].forEach((a) => tower(...a));
  shape(c, (k) => k.rect(6, lie - 66, 62, 30), '#1c1030', 0);
  // scorched ground
  const land = c.createLinearGradient(0, lie, 0, H); land.addColorStop(0, '#372f42'); land.addColorStop(0.4, '#4a3526'); land.addColorStop(1, '#6e5036');
  c.fillStyle = land; c.fillRect(0, lie, WIDE, H - lie);
  for (let i = 0; i < 80; i++) { const u = rnd(i + 0.1) ** 1.4, y = lie + 3 + u * (H - lie), r = 1.5 + u * 6; shape(c, oval(rnd(i + 0.4) * WIDE, y, r * 2, r * 0.6), rnd(i + 0.7) < 0.55 ? '#3a2018' : '#8a5530', 0); }
  for (let i = 0; i < 7; i++) { const x = rnd(i + 3.2) * WIDE, y = lie + 14 + rnd(i + 5.1) * 60, s = 0.6 + (y - lie) / 60; limb(c, [[x - 5 * s, y], [x + 5 * s, y - 2 * s]], 2.6 * s, C.o3, 1.6); shape(c, oval(x + 5 * s, y - 2 * s, 2.200 * s, 2.200 * s), C.o4, 1.4); }
}
function draw(dt) {
  const c = art, g = game;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, WIDE, H);
  if (!g) return;
  const t = clock;
  if (g.kind === 'mine') lamps(c, WIDE, horizon(), t);
  if (g.boss && !g.boss.gone) (g.boss.kind === 'dragon' ? dragon : troll)(c, WIDE, g.boss.G, t, g.boss.m);
  g.foes.filter((f) => !f.gone && !f.near).sort((a, b) => a.y - b.y).forEach((f) => skeleton(c, { ...f, t, run: f.run }));
  if (!g.boss?.over) knight(c, { ...g.k, x: WIDE / 2, y: H - 4, t, who });
  g.foes.filter((f) => !f.gone && f.near).forEach((f) => skeleton(c, { ...f, t }));
  if (g.boss?.over) { // the blow comes down in front of the knight
    knight(c, { ...g.k, x: WIDE / 2, y: H - 4, t, who });
  }
  sparks.forEach((s) => { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += (s.g || 0) * dt; const u = s.t / s.life; if (u < 1) shape(c, oval(s.x, s.y, s.r * (s.grow ? 0.5 + u * 1.3 : 1 - u * 0.7), s.r * (s.grow ? 0.5 + u * 1.3 : 1 - u * 0.7)), s.cols[Math.min(s.cols.length - 1, Math.floor(u * s.cols.length))], 0); });
  for (let i = sparks.length; i--; ) if (sparks[i].t >= sparks[i].life) sparks.splice(i, 1);
  cuts.forEach((k) => { k.t += dt; const u = k.t / k.life, from = Math.max(0, u * 2 - 1), to = Math.min(1, u * 2.6), w = k.w * (1 - u * 0.8), p = (v) => [mix(k.a[0], k.b[0], v), mix(k.a[1], k.b[1], v) - Math.sin(v * Math.PI) * k.bow]; const line = []; for (let v = from; v < to; v += 0.06) line.push(p(v)); if (line.length > 1) { limb(c, line, w + 3, '#5aa9e6', 0); limb(c, line, w, C.white, 0); } });
  for (let i = cuts.length; i--; ) if (cuts[i].t >= cuts[i].life) cuts.splice(i, 1);
  const im = crisp(c, WIDE, H);
  for (let i = piles.length; i--; ) if (!piles[i](dt, im)) piles.splice(i, 1);
  c.putImageData(im, 0, 0);
  shake = Math.max(0, shake - dt * 3);
  const sx = calm ? 0 : Math.round((Math.random() - 0.5) * shake * 9), sy = calm ? 0 : Math.round((Math.random() - 0.5) * shake * 9);
  out.drawImage(back.canvas, 0, 0);
  out.drawImage(c.canvas, sx, sy);
  flash = Math.max(0, flash - dt * 3.5);
  if (flash && !calm) { out.fillStyle = `rgba(255,246,224,${flash * 0.6})`; out.fillRect(0, 0, WIDE, H); }
}
const burst = (x, y, n, cols, fast = 60) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = fast * (0.4 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 160, r: 1.5 + Math.random() * 2, t: 0, life: 0.35 + Math.random() * 0.3, cols }); } };

// ---- the words ----
const spots = {
  dragon: (P) => [[P.head[0], P.head[1] + 31], [P.wings[0][0] - 2, P.G - 214], [P.wings[1][0] + 2, P.G - 214], [P.chest[0], P.G - 108], [P.sides[0][0], P.G - 128], [P.sides[1][0], P.G - 128], [P.belly[0], P.G - 66], [P.x - 74, P.G - 84], [P.x + 74, P.G - 84], [P.x - 68, P.G - 34], [P.x + 68, P.G - 34]],
  troll: (P) => [[P.head[0], P.head[1] - 46], [P.x - 78, P.G - 150], [P.x + 78, P.G - 150], [P.x, P.G - 102], [P.x - 76, P.G - 108], [P.x + 76, P.G - 108], [P.x, P.G - 60], [P.x - 74, P.G - 62], [P.x + 74, P.G - 62]],
};
function placeWords() {
  const g = game;
  if (!g) return;
  const box = canvas.getBoundingClientRect(), k = box.width / WIDE;
  let S = null;
  if (g.boss) { const P = g.boss.kind === 'dragon' ? where(WIDE, g.boss.G, clock, g.boss.m) : trollAt(WIDE, g.boss.G, clock); S = spots[g.boss.kind](P); }
  for (const w of g.words) {
    if (w.gone) continue;
    let [x, y] = w.foe ? [w.foe.x, w.foe.y - 90 * w.foe.s - 7] : S[w.spot];
    if (!w.foe) { x += Math.sin(clock * 0.9 + w.spot * 2.1) * 2; y += Math.sin(clock * 1.2 + w.spot * 1.7) * 2.5; }
    const half = w.el.offsetWidth / 2 / k + 2;
    x = Math.max(half, Math.min(WIDE - half, x));
    w.at = [x, y];
    w.el.style.transform = `translate(${(x * k).toFixed(1)}px, ${(y * (box.height / H)).toFixed(1)}px) translate(-50%, -50%)`;
  }
}
const plain = (s) => s.toLowerCase();
function deal([es, en, extra], foes) {
  const g = game, right = es.split(' ');
  Object.assign(g, { need: right, done: 0, slips: 0 });
  $('en').textContent = en;
  $('said').innerHTML = right.map(() => '<i></i>').join('');
  $('words').innerHTML = '';
  let all = [...right.map((w, i) => (i || /^(El|Mi)$/.test(w) ? plain(w) : plain(w))), ...extra];
  const places = g.boss ? (all.length > 9 ? mixUp(all.map((_, i) => i)) : g.boss.kind === 'dragon' ? pickSpots(all.length) : mixUp([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, all.length)) : null;
  all = mixUp(all);
  g.words = all.map((text, i) => {
    const el = document.createElement('button'), w = { text, el, spot: places?.[i], foe: foes?.[i] };
    el.type = 'button'; el.lang = 'es'; el.textContent = text;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(w); });
    el.addEventListener('click', () => hit(w)); // for the keyboard: a second go is ignored
    $('words').append(el);
    return w;
  });
  placeWords();
}
// head and chest always have a word; the others go where there is most room
function pickSpots(n) { const rows = [[0], [1, 2], [6], [9, 10], [4, 5], [3], [7, 8]]; const got = []; for (const r of rows) for (const s of mixUp(r)) if (got.length < n && !(s === 7 || s === 8 ? got.includes(4) || got.includes(5) : 0)) got.push(s); for (const s of [3, 7, 8]) if (got.length < n && !got.includes(s)) got.push(s); return got; }
const lock = (on) => { game.busy = on; $('words').classList.toggle('is-busy', on); };
function hud() {
  const g = game;
  $('life').innerHTML = Array.from({ length: g.of }, (_, i) => `<i class="${i < g.of - g.beaten ? '' : 'is-out'}"></i>`).join('');
  $('life').setAttribute('aria-label', `${g.name}: ${g.of - g.beaten} of ${g.of} left`);
  $('hearts').innerHTML = Array.from({ length: HEARTS }, (_, i) => `<svg viewBox="0 0 9 8" class="${i < g.hearts ? '' : 'is-out'}"><path d="M1 1h3v1h1V1h3v1h1v3H8v1H7v1H6v1H3V7H2V6H1V5H0V2h1z"/></svg>`).join('');
  $('hearts').setAttribute('aria-label', `You have ${g.hearts} of ${HEARTS} hearts`);
}
function shout(text, at, cls = '') {
  const el = document.createElement('b'), box = canvas.getBoundingClientRect(), k = box.width / WIDE;
  el.className = `shout ${cls}`; el.textContent = text;
  el.style.left = `${Math.max(46, Math.min(box.width - 46, at[0] * k))}px`; el.style.top = `${at[1] * (box.height / H)}px`;
  $('game').append(el);
  setTimeout(() => el.remove(), 1000);
}
// the word falls apart in two halves
function split(w) {
  w.gone = true;
  [0, 1].forEach((i) => { const h = w.el.cloneNode(true); h.className = `half half-${i}`; h.disabled = true; h.setAttribute('aria-hidden', 'true'); h.style.transform = w.el.style.transform; h.style.setProperty('--at', w.el.style.transform); $('words').append(h); setTimeout(() => h.remove(), 650); });
  w.el.remove();
}

// ---- a turn ----
const swing = (side = 1, secs = 0.32) => { const k = game.k; Object.assign(k, { pose: 'cut', side }); return over(secs, (u) => (k.u = u)).then(() => { k.pose = 'idle'; k.u = 0; }); };
const slash = (at, side = 1, big = 1) => cuts.push({ a: [at[0] - 30 * big * side, at[1] + 13 * big], b: [at[0] + 30 * big * side, at[1] - 13 * big], bow: 6 * big, w: 5 * Math.min(2, big), t: 0, life: 0.3 });
async function hit(w) {
  const g = game;
  if (!g || g.busy || w.gone) return;
  if (w.text !== plain(g.need[g.done])) return miss(w);
  const no = g.done++, at = w.at, side = at[0] < WIDE / 2 ? -1 : 1, whole = g.done === g.need.length;
  const slot = $('said').children[no];
  slot.textContent = no ? w.text : g.need[0]; slot.className = 'is-in';
  g.words.forEach((o) => o.el.classList.remove('is-hint'));
  split(w);
  hear(g.boss ? 'struck' : 'sword', { up: 1 + no * 0.06 });
  if (whole) lock(true);
  swing(side);
  slash(at, side);
  burst(at[0], at[1], 8, [C.white, C.f4, C.f3]);
  navigator.vibrate?.(12);
  if (w.foe) fell(w.foe, 0.08);
  else { const m = g.boss.m; m.hit = 1; over(0.3, (u) => (m.hit = 1 - u)); }
  if (whole) { await wait(0.42); return g.boss ? wounded() : swept(); }
}
async function miss(w) {
  const g = game;
  lock(true);
  g.hearts--; g.slips++; g.wrong++;
  w.el.classList.add('is-wrong');
  shout('Miss!', [w.at[0], w.at[1] - 16], 'is-bad');
  hear('sword', { up: 0.8 });
  swing(w.at[0] < WIDE / 2 ? -1 : 1);
  await wait(0.45);
  await (w.foe ? struckBy(w.foe) : g.boss.kind === 'troll' ? hammer() : g.wrong % 2 ? fire() : claw(w.at[0] < WIDE / 2 ? -1 : 1));
  hud();
  w.el.classList.remove('is-wrong');
  if (!g.hearts) return end(false);
  await wait(0.25);
  // twice wrong at the same sentence: the next word shines
  if (g.slips > 1) g.words.find((o) => !o.gone && o.text === plain(g.need[g.done]))?.el.classList.add('is-hint');
  lock(false);
}
function hurt() {
  const k = game.k;
  k.pose = 'hurt'; shake = 1;
  hear('hurt', { after: 0.05 });
  navigator.vibrate?.([40, 40, 60]);
  $('hearts').classList.remove('is-hit'); void $('hearts').offsetWidth; $('hearts').classList.add('is-hit');
  return over(0.55, (u) => (k.u = u)).then(() => { k.pose = 'idle'; k.u = 0; });
}

// ---- the dragon ----
async function fire() {
  const m = game.boss.m, h0 = where(WIDE, game.boss.G, clock, m).head;
  m.to = [WIDE / 2 + (h0[0] - WIDE / 2) * 0.4, G - 166];
  hear('roar', { up: 1.1 });
  await over(0.5, (u) => { m.near = ease(u); m.jaw = u * 0.7; m.glow = u; });
  hear('breath');
  let hitYet = null, gone = 0;
  await over(1.05, (u) => {
    m.jaw = 1; m.glow = 1;
    const [x, y] = where(WIDE, game.boss.G, clock, m).head;
    if (u < 0.8) for (; gone < u * 90; gone++) { const s = (Math.random() - 0.5) * 0.4, far = H - 62 - y, v = far / 0.42; sparks.push({ x: x + (Math.random() - 0.5) * 6, y: y + 26, vx: (WIDE / 2 - x) / 0.42 + s * v * 0.45, vy: v * (0.85 + Math.random() * 0.3), g: 0, r: 5 + Math.random() * 6, grow: true, t: 0, life: 0.42 + Math.random() * 0.16, cols: [C.f5, C.f4, C.f3, C.f2, C.f1] }); }
    if (u > 0.4 && !hitYet) hitYet = hurt();
  });
  await hitYet;
  await over(0.45, (u) => { m.near = 1 - ease(u); m.jaw = 1 - u; m.glow = 1 - u; });
  m.to = null;
}
async function claw(side) {
  const m = game.boss.m;
  hear('roar', { up: 1.3 });
  m.jaw = 0.8;
  let hitYet = null;
  await over(1.25, (u) => { m.claw = [side, u]; if (u > 0.33 && !hitYet) { hitYet = 1; hear('claw'); } if (u > 0.52 && hitYet === 1) { hitYet = hurt(); [-9, 0, 9].forEach((d) => cuts.push({ a: [WIDE / 2 + side * 34 + d, H - 104], b: [WIDE / 2 - side * 30 + d, H - 34], bow: 4, w: 4, t: 0, life: 0.35 })); } });
  await hitYet;
  m.claw = null; m.jaw = 0;
}
async function hammer() {
  const m = game.boss.m;
  hear('goblin', { up: 0.5 });
  let hitYet = null;
  await over(1.2, (u) => { m.hit = Math.max(0.01, u); if (u > 0.36 && !hitYet) { hitYet = 1; hear('claw', { up: 0.8 }); } if (u > 0.6 && hitYet === 1) { hitYet = hurt(); burst(WIDE / 2, H - 40, 22, [C.d4, C.d3, C.d2], 110); } });
  await hitYet;
  m.hit = 0;
}
// the sentence is whole: three cuts, and it has less strength left
async function wounded() {
  const g = game, m = g.boss.m, P = g.boss.kind === 'dragon' ? where(WIDE, g.boss.G, clock, m) : trollAt(WIDE, g.boss.G, clock);
  g.words.forEach((w) => !w.gone && w.el.classList.add('is-leaving'));
  for (const [i, y] of [[0, 128], [1, 96], [2, 66]]) {
    const side = i % 2 ? -1 : 1;
    slash([P.x, P.G - y], side, 2.1); hear('sword-heavy', { up: 1.1 + i * 0.1 }); swing(side, 0.22); shake = 0.6 + i * 0.2; if (i === 2) flash = 1;
    m.hit = m.hurt = 1; burst(P.x, P.G - y, 14, [C.white, C.f4, C.f3, C.f2], 100);
    await over(0.2, (u) => (m.hit = g.boss.kind === 'dragon' ? 1 - u * 0.6 : 0, m.hurt = 1 - u));
  }
  g.beaten++; hud();
  shout(g.done > 4 ? 'Fantastic!' : ['Great hit!', 'Well cut!', 'Ouch!'][g.beaten % 3], [P.x, P.G - 150], 'is-good');
  if (g.beaten >= g.of) return slain();
  hear(g.boss.kind === 'dragon' ? 'roar' : 'goblin-hurt', { up: g.boss.kind === 'dragon' ? 0.9 : 0.5 });
  await over(0.75, (u) => { m.hit = g.boss.kind === 'dragon' ? 0.4 * (1 - u) : 0; m.hurt = 0; m.jaw = Math.sin(u * Math.PI); m.rear = Math.sin(u * Math.PI); m.wing = Math.sin(u * Math.PI); });
  next();
}
async function slain() {
  const g = game, m = g.boss.m;
  g.words.forEach((w) => w.el.remove());
  hear('roar', { up: 0.7 });
  m.dead = 1; m.jaw = 0.8;
  await over(1, (u) => { shake = 0.5; m.hit = 0.4; m.hurt = u; });
  const l = layer(WIDE, H); (g.boss.kind === 'dragon' ? dragon : troll)(l, WIDE, g.boss.G, clock, m);
  piles.push(dust(crisp(l, WIDE, H), [0, g.boss.G - 250, WIDE, g.boss.G + 10], 2));
  g.boss.gone = true;
  hear('dust');
  await wait(1.9);
  end(true);
}

// ---- the skeletons of the mine ----
const ROWS = (n) => { const h = horizon(), front = H - 98, y = (u) => mix(h + 34, front, u); const set = { f: [[44, 1], [120, 1], [196, 1]], m: [[76, 0.5], [164, 0.5]], b: [[44, 0], [120, 0], [196, 0]] }; const all = [...set.f, ...set.m, ...set.b]; const use = n <= 3 ? set.f : n <= 5 ? [...set.f, ...set.m] : all.slice(0, n); return use.map(([x, u]) => ({ x: mix(120, x, 0.9 + u * 0.1), y: y(u), s: mix(0.52, 0.86, u) })); };
async function wave(sentence) {
  const g = game, n = sentence[0].split(' ').length + sentence[2].length, h = horizon();
  const to = mixUp(ROWS(n));
  g.foes = to.map((p, i) => ({ x: 120, y: h + 2, s: 0.3, no: i, run: 1, wait: i * 0.13, to: p }));
  $('words').innerHTML = ''; g.words = []; $('en').textContent = sentence[1]; $('said').innerHTML = '';
  lock(true);
  hear('gang-run', { up: 0.8 }); hear('bones', { after: 0.3 });
  const long = 1.15 + n * 0.13;
  let shown = false;
  await over(long, (u) => g.foes.forEach((f) => { const v = Math.max(0, Math.min(1, (u * long - f.wait) / 1.15)), e = ease(v); f.x = mix(120, f.to.x, ease(v * 1.1)); f.y = mix(h + 2, f.to.y, v * v * 0.6 + e * 0.4); f.s = mix(0.3, f.to.s, v * v * 0.6 + e * 0.4); f.run = v < 1 ? 1 : 0; if (!shown && u > 0.6) { shown = true; deal(sentence, g.foes); $('words').classList.add('is-busy'); } }));
  lock(false);
}
async function fell(f, after = 0) {
  await wait(after);
  f.gone = true;
  hear('bones');
  const l = layer(WIDE, H); skeleton(l, { ...f, t: clock, run: 0 });
  piles.push(dust(crisp(l, WIDE, H), [f.x - 34, f.y - 96 * f.s, f.x + 34, f.y + 3]));
  hear('dust', { after: 0.1 });
}
async function struckBy(f) {
  const from = { x: f.x, y: f.y, s: f.s }, side = f.x < WIDE / 2 ? -1 : 1, to = { x: WIDE / 2 + side * 34, y: H - 20, s: 1.25 }, go = (a, b) => (u) => { const e = ease(u); f.x = mix(a.x, b.x, e); f.y = mix(a.y, b.y, e); f.s = mix(a.s, b.s, e); };
  f.run = 1; f.near = true;
  await over(0.42, go(from, to));
  f.run = 0;
  let h = null;
  await over(0.5, (u) => { f.hit = Math.max(0.01, u); if (u > 0.45 && !h) { hear('claw', { up: 1.4 }); h = hurt(); } });
  await h;
  f.hit = 0; f.run = 1;
  await over(0.4, go(to, from));
  f.run = 0; f.near = false;
}
// one great line through all that are left
async function swept() {
  const g = game, left = g.foes.filter((f) => !f.gone);
  g.words.forEach((w) => !w.gone && split(w));
  hear('sweep'); swing(1, 0.4);
  const ys = left.map((f) => f.y - 45 * f.s), y = ys.length ? ys.reduce((a, b) => a + b) / ys.length : H * 0.6;
  cuts.push({ a: [-10, y + 18], b: [WIDE + 10, y - 14], bow: 16, w: 11, t: 0, life: 0.45 });
  flash = 0.7; shake = 0.7;
  navigator.vibrate?.([20, 20, 50]);
  left.sort((a, b) => a.x - b.x).forEach((f, i) => fell(f, 0.06 + i * 0.05));
  g.beaten++; hud();
  shout('Swept away!', [WIDE / 2, y - 34], 'is-good');
  await wait(1.7);
  next();
}

// ---- a whole fight ----
function next() {
  const g = game;
  if (g.kind === 'dragon') { deal(DRAGON[g.beaten]); return lock(false); }
  if (g.beaten < WAVES.length) return wave(WAVES[g.beaten]);
  if (!g.boss) return foreman();
  deal(FOREMAN[g.beaten - WAVES.length]);
  lock(false);
}
async function foreman() {
  const g = game, h = horizon();
  g.foes = [];
  g.boss = { kind: 'troll', G: h + 10, m: {} };
  $('words').innerHTML = ''; $('en').textContent = 'The foreman comes out himself!'; $('said').innerHTML = '';
  $('boss').textContent = 'The foreman';
  lock(true);
  const at = Math.min(H - 104, h + 88);
  for (let i = 0; i < 3; i++) { hear('march', { up: 0.6 }); hear('claw', { up: 0.6, after: 0.2 }); await over(0.5, (u) => { g.boss.G = mix(h + 10, at, (i + ease(u)) / 3); if (u > 0.9) shake = 0.8; }); }
  hear('goblin', { up: 0.45 });
  await wait(0.4);
  next();
}
async function start(kind) {
  round++; acts.clear(); [sparks, cuts, piles].forEach((a) => (a.length = 0));
  game = { kind, name: kind === 'dragon' ? 'The dragon' : 'The old mine', beaten: 0, of: kind === 'dragon' ? DRAGON.length : WAVES.length + FOREMAN.length, hearts: HEARTS, wrong: 0, words: [], foes: [], k: { pose: 'idle', u: 0 }, busy: true };
  document.body.dataset.at = kind;
  $('menu').hidden = $('done').hidden = true; $('game').hidden = false;
  $('boss').textContent = game.name; $('words').innerHTML = ''; $('said').innerHTML = '';
  hud(); size();
  music(tunes[kind][picked[kind]]); tuneName();
  if (kind === 'mine') { $('en').textContent = 'Something stirs in the dark…'; lock(true); await wait(1); return next(); }
  game.boss = { kind: 'dragon', G, m: { rear: 1 } };
  $('en').textContent = 'He has seen you!'; lock(true);
  hear('roar', { up: 0.85 });
  await over(1.5, (u) => { const m = game.boss.m; m.rear = 1 - u; m.jaw = Math.sin(u * Math.PI); m.wing = Math.sin(u * Math.PI); shake = 0.5 * (1 - u); });
  next();
}
async function end(won) {
  const g = game;
  $('words').innerHTML = '';
  if (won) { g.k.pose = 'win'; hear('won'); } else { g.k.pose = 'down'; hear('collapse'); over(0.9, (u) => (g.k.u = u)); }
  await wait(won ? 1.6 : 1.4);
  $('done').hidden = false;
  $('result').textContent = won ? (g.kind === 'dragon' ? 'The dragon is dust' : 'The mine is quiet again') : 'The knight is down';
  $('detail').textContent = won ? `${g.of} sentences, ${g.wrong ? `${g.wrong} wrong word${g.wrong > 1 ? 's' : ''}` : 'not one wrong word'}.` : `${g.beaten} of ${g.of} sentences done. The word that was next: ${g.need[g.done]}.`;
  $('again').focus({ preventScroll: true });
}
const tuneName = () => { const k = game?.kind, t = k && tunes[k][picked[k]]; $('tune').textContent = t ? `${t.id.replace('REGIONAL', 'MINIBOSS')}: ${t.name}` : ''; $('music').setAttribute('aria-pressed', sound.music); $('effects').setAttribute('aria-pressed', sound.effects); };
function home() { round++; acts.clear(); game = null; music(null); document.body.dataset.at = ''; $('game').hidden = $('done').hidden = true; $('menu').hidden = false; }

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (game) { clock += dt * (calm ? 0.35 : 1); [...acts].forEach((a) => a.tick(dt)); if (game) { draw(dt); placeWords(); } }
  requestAnimationFrame(frame);
}
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => start(b.dataset.go)));
document.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => { who = b.dataset.who; document.querySelectorAll('[data-who]').forEach((o) => o.setAttribute('aria-pressed', o === b)); }));
$('again').addEventListener('click', () => start(game.kind));
$('home').addEventListener('click', home); $('leave').addEventListener('click', home);
$('music').addEventListener('click', () => { turn('music'); tuneName(); });
$('effects').addEventListener('click', () => { turn('effects'); tuneName(); });
$('other').addEventListener('click', () => { const k = game.kind; picked[k] = (picked[k] + 1) % 4; if (!sound.music) turn('music'); music(tunes[k][picked[k]]); tuneName(); });
addEventListener('resize', () => { if (game) { size(); if (game.boss?.kind === 'dragon') game.boss.G = G; } });
// the pictures of the menu
[['pic-dragon', (c) => { const w = H, g = G; H = 330; G = 262; lair(c); H = w; G = g; c.save(); c.translate(0, 0); dragon(c, WIDE, 262, 3.1, {}); c.restore(); knight(c, { x: 120, y: 324, t: 0 }); }], ['pic-mine', (c) => { mine(c, WIDE, 330, 176); lamps(c, WIDE, 176, 1); [[60, 222, 0.6], [180, 222, 0.6], [120, 214, 0.52], [44, 268, 0.86], [196, 268, 0.86]].forEach(([x, y, s], no) => skeleton(c, { x, y, s, no, t: 1.2, run: 1 })); knight(c, { x: 120, y: 324, t: 0 }); }]].forEach(([id, go]) => { const l = layer(WIDE, 330); go(l); crisp(l, WIDE, 330); const v = $(id); v.width = WIDE; v.height = 210; v.getContext('2d').drawImage(l.canvas, 0, id === 'pic-mine' ? -100 : -20); });
requestAnimationFrame(frame);
globalThis.bossDemo = { get game() { return game; }, hit, plain };
