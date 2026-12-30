// The boss fights. One picture of 240 pixels across for the stage, buttons over it for the words.
import { C, WIDE, crisp, dust, ease, layer, limb, mix, oval, poly, shape } from './pix.js';
import { knight } from './knight.js';
import { HIGH, dragon, dragonFlesh, paw, where } from './dragon.js';
import { TALL, lamps, mine, miner, troll, trollAt, trollFlesh } from './mine.js';
import { breath } from './fire.js';
import { krakenFight } from './kraken-fight.js';
import { KRAKEN_TUNES } from './sea-battle.js';
import { DRAGON, FOREMAN, KRAKEN, WAVES } from './sentences.js';
import { hear, music, sound, turn } from './sounds.js';
import { CLIPS } from './clips.js';
import { speaker } from './voice.js';
import { CH_SIGNS } from '../src/features/adventure/arcade/challenges.js';
import { MEDIEVAL } from '../_audio-studio/compositions/medieval.js';

const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tunes = { dragon: MEDIEVAL.find((m) => m.id === 'MUSIC-W1-DRAGON').tunes, mine: MEDIEVAL.find((m) => m.id === 'MUSIC-W1-MINIBOSS').tunes, kraken: KRAKEN_TUNES };
const say = speaker(CLIPS);
const failed = MEDIEVAL.find((m) => m.id === 'MUSIC-W1-FAILED').tunes;
const picked = { dragon: 0, mine: 0, kraken: 0 };
const HEARTS = 3, mixUp = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const canvas = $('stage'), out = canvas.getContext('2d');
let H = 400, G = 300, top = 100, art, front, back, who = 'man', outfit = 'pirate', game = null, clock = 0, last = 0, shake = 0, flash = 0, still = 0;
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
  if (game?.kind === 'kraken') { [canvas.width, canvas.height] = deep.size(box); H = canvas.height; G = H; return measure(true); }
  H = Math.round(Math.max(330, Math.min(560, (WIDE * box.height) / box.width)));
  G = H - 85;
  canvas.width = WIDE; canvas.height = H;
  art = layer(WIDE, H); front = layer(WIDE, H);
  back = layer(WIDE, H);
  if (game?.kind === 'mine') mine(back, WIDE, H, horizon());
  else lair(back);
  crisp(back, WIDE, H);
  measure(true);
  if (game?.rows) game.rows.forEach((row, d) => row.forEach((f, i) => Object.assign(f, spot(d, i, row.length))));
}
// The boss is as big as there is room between the box with the sentence and the ground, so that no word is ever under the box.
function measure(now) {
  const box = $('game').getBoundingClientRect();
  top = (WIDE * (document.querySelector('.ask').getBoundingClientRect().bottom - box.top)) / box.width + 4;
  if (game?.kind === 'kraken') return deep.plan(top);
  const b = game?.boss;
  if (!b) return;
  b.to = b.kind === 'dragon' ? Math.min(1.25, (G - top) / HIGH) : Math.min(1.2, (standsAt() - top) / TALL);
  if (now) b.S = b.to;
}
const standsAt = () => H - 106;
const bossAt = () => { const b = game.boss; return (b.kind === 'dragon' ? where : trollAt)(WIDE, b.G, clock, b.m, b.S); };
const horizon = () => Math.round(Math.max(H * 0.47, 176));
const rnd = (n) => { const s = Math.sin(n * 78.2) * 4375.8; return s - Math.floor(s); };
// before the dark castle, at nightfall: cold colours, so that the red one stands out
function lair(c) {
  const sky = [C.k1, C.k2, C.k3, C.k4, C.k5, C.k6, C.k7], lie = G - 40;
  sky.forEach((k, i) => { c.fillStyle = k; const y = (lie * i) / sky.length; c.fillRect(0, y, WIDE, lie / sky.length + 1); if (i) for (let x = 0; x < WIDE; x += 2) { c.fillStyle = sky[i - 1]; c.fillRect(x + (i % 2), y, 1, 2); c.fillRect(x, y + 3, (x / 2) % 2, 1); } });
  [[40, 0.16, 34], [190, 0.28, 44], [96, 0.42, 30]].forEach(([x, y, r]) => [[-1, 3, 0.6], [0, 0, 1], [1.100, 4, 0.7]].forEach(([d, e, q]) => shape(c, oval(x + d * r * 0.7, lie * y + e, r * q, r * q * 0.26), C.k4, 0)));
  // peaks, and the castle on the left one
  const hill = (pts, col) => shape(c, (k) => { k.moveTo(0, lie + 4); pts.forEach((p) => k.lineTo(p[0], lie - p[1])); k.lineTo(WIDE, lie + 4); k.closePath(); }, col, 0);
  hill([[0, 60], [26, 96], [52, 58], [88, 74], [126, 30], [160, 82], [196, 118], [226, 76], [240, 92]], C.k3);
  hill([[0, 34], [40, 52], [80, 24], [130, 14], [176, 40], [214, 62], [240, 48]], C.k2);
  const tower = (x, w, h, y = 46) => { shape(c, (k) => k.rect(x - w / 2, lie - y - h, w, h + 14), '#1c1030', 0); shape(c, (k) => { k.moveTo(x - w * 0.8, lie - y - h); k.lineTo(x, lie - y - h - w * 1.9); k.lineTo(x + w * 0.8, lie - y - h); k.closePath(); }, '#120a20', 0); c.fillStyle = '#ff8c22'; c.fillRect(x - 1, lie - y - h + 6, 2, 4); };
  [[14, 9, 38], [28, 12, 62], [44, 9, 46], [58, 11, 30], [206, 9, 30, 58], [218, 11, 50, 56], [231, 8, 34, 52]].forEach((a) => tower(...a));
  shape(c, (k) => k.rect(6, lie - 66, 62, 30), '#1c1030', 0);
  // scorched ground
  const land = c.createLinearGradient(0, lie, 0, H); land.addColorStop(0, '#372f42'); land.addColorStop(0.4, '#4a3526'); land.addColorStop(1, '#6e5036');
  c.fillStyle = land; c.fillRect(0, lie, WIDE, H - lie);
  for (let i = 0; i < 80; i++) { const u = rnd(i + 0.1) ** 1.4, y = lie + 3 + u * (H - lie), r = 1.5 + u * 6; shape(c, oval(rnd(i + 0.4) * WIDE, y, r * 2, r * 0.6), rnd(i + 0.7) < 0.55 ? '#3a2018' : '#8a5530', 0); }
  for (let i = 0; i < 7; i++) { const x = rnd(i + 3.2) * WIDE, y = lie + 14 + rnd(i + 5.1) * 60, s = 0.6 + (y - lie) / 60; limb(c, [[x - 5 * s, y], [x + 5 * s, y - 2 * s]], 2.6 * s, C.o3, 1.6); shape(c, oval(x + 5 * s, y - 2 * s, 2.200 * s, 2.200 * s), C.o4, 1.4); }
}
function spark(c, s, dt) { s.t += dt; if (s.scale) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * dt; if (s.t < s.life) { const a = s.t * s.turn, q = (n, v) => [s.x + Math.cos(a) * n - Math.sin(a) * v, s.y + Math.sin(a) * n + Math.cos(a) * v]; shape(c, poly(q(-s.r, -s.r * 0.6), q(s.r, -s.r * 0.6), q(0, s.r)), s.cols[0], 1.6); } return; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += (s.g || 0) * dt; const u = s.t / s.life; if (u < 1) shape(c, oval(s.x, s.y, s.r * (s.grow ? 0.5 + u * 1.3 : 1 - u * 0.7), s.r * (s.grow ? 0.5 + u * 1.3 : 1 - u * 0.7)), s.cols[Math.min(s.cols.length - 1, Math.floor(u * s.cols.length))], 0); }
// the light that a blade leaves in the air
function trails(c, dt) {
  cuts.forEach((k) => { k.t += dt; const u = k.t / k.life, from = Math.max(0, u * 2 - 1), to = Math.min(1, u * 2.6), w = k.w * (1 - u * 0.8), p = (v) => [mix(k.a[0], k.b[0], v), mix(k.a[1], k.b[1], v) - Math.sin(v * Math.PI) * k.bow]; const line = []; for (let v = from; v < to; v += 0.06) line.push(p(v)); if (line.length > 1) { limb(c, line, w + 3, '#5aa9e6', 0); limb(c, line, w, C.white, 0); } });
  for (let i = cuts.length; i--; ) if (cuts[i].t >= cuts[i].life) cuts.splice(i, 1);
}
function draw(dt) {
  if (game?.kind === 'kraken') {
    shake = Math.max(0, shake - dt * 3); flash = Math.max(0, flash - dt * 3.5);
    deep.draw(out, dt, clock, calm ? [0, 0] : [0, 0].map(() => Math.round((Math.random() - 0.5) * shake * 9)));
    if (flash && !calm) { out.fillStyle = `rgba(255,246,224,${flash * 0.6})`; out.fillRect(0, 0, WIDE, H); }
    return;
  }
  let c = art;
  const g = game;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, WIDE, H);
  if (!g) return;
  const t = clock;
  if (g.kind === 'mine') lamps(c, WIDE, horizon(), t);
  const b = g.boss, k = { ...g.k, t, who }, crew = g.foes.filter((f) => !f.gone).sort((p, q) => p.y - q.y);
  if (b) (b.m.wounds || []).forEach((w) => (w.t += dt));
  if (b && !b.gone) { b.S += (b.to - b.S) * Math.min(1, dt * 8); (b.kind === 'dragon' ? dragon : troll)(c, WIDE, b.G, t, b.m, b.S); }
  crew.filter((f) => !f.near).forEach((f) => miner(c, { ...f, t }));
  // What has fallen lies where it stood, behind the knight: so the knight is drawn on a sheet of their own, over the dust.
  const im = crisp(c, WIDE, H);
  for (let i = piles.length; i--; ) if (!piles[i](dt, im)) piles.splice(i, 1);
  c.putImageData(im, 0, 0);
  const far = c; c = front; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, WIDE, H);
  crew.filter((f) => f.near).forEach((f) => miner(c, { ...f, t })); // before the dust, but never before the knight
  sparks.forEach((s) => s.behind && spark(c, s, dt));
  if (g.fire?.shield) breath(c, g.fire, t);
  knight(c, k);
  if (g.fire && !g.fire.shield) breath(c, g.fire, t);
  if (b?.kind === 'dragon' && !b.gone) paw(c, WIDE, b.G, t, b.m, b.S, H - 46);
  sparks.forEach((s) => s.behind || spark(c, s, dt));
  for (let i = sparks.length; i--; ) if (sparks[i].t >= sparks[i].life) sparks.splice(i, 1);
  trails(c, dt);
  crisp(c, WIDE, H);
  shake = Math.max(0, shake - dt * 3);
  const sx = calm ? 0 : Math.round((Math.random() - 0.5) * shake * 9), sy = calm ? 0 : Math.round((Math.random() - 0.5) * shake * 9);
  out.drawImage(back.canvas, 0, 0);
  out.drawImage(far.canvas, sx, sy); out.drawImage(c.canvas, sx, sy);
  flash = Math.max(0, flash - dt * 3.5);
  if (flash && !calm) { out.fillStyle = `rgba(255,246,224,${flash * 0.6})`; out.fillRect(0, 0, WIDE, H); }
}
const burst = (x, y, n, cols, fast = 60) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = fast * (0.4 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 160, r: 1.5 + Math.random() * 2, t: 0, life: 0.35 + Math.random() * 0.3, cols }); } };

// scales, or bits of hide and iron, fly off where the blade went in
const chips = (x, y, n, cols, side) => { for (let i = 0; i < n; i++) sparks.push({ scale: true, x, y, vx: -side * (30 + Math.random() * 90) + (Math.random() - 0.5) * 80, vy: -70 - Math.random() * 110, r: 3 + Math.random() * 3, turn: (Math.random() - 0.5) * 24, t: 0, life: 0.6 + Math.random() * 0.35, cols: [cols[i % cols.length]] }); };
// the place on its body that is nearest to a place beside it
function land(at, head) {
  if (game.kind === 'kraken') return at;
  const P = bossAt(), [mx, my, rx, ry] = (game.boss.kind === 'dragon' ? dragonFlesh : trollFlesh)[head ? 'head' : 'body'], k = head ? P.big * P.S : P.S, from = head ? P.head : [P.x, P.G];
  const x = (at[0] - from[0]) / k - mx, y = (at[1] - from[1]) / k - my, far = Math.max(1, Math.hypot(x / rx, y / ry));
  return [from[0] + (mx + x / far) * k, from[1] + (my + y / far) * k];
}
const MOST = { dragon: 40, troll: 20 }; // wounds that are to be seen at once
// The blade goes in: for a moment everything stands still, then the boss is thrown back, and the wound stays.
function bite(near, side, head, big) {
  const b = game.boss, m = b.m, P = bossAt(), wyrm = b.kind === 'dragon', k = head ? P.big * P.S : P.S, at = land(near, head), from = head ? P.head : [P.x, P.G];
  m.wounds = m.wounds || [];
  m.wounds.push({ part: head ? 'head' : 'body', x: (at[0] - from[0]) / k, y: (at[1] - from[1]) / k, a: -side * (0.35 + Math.random() * 0.55), l: big ? 44 + Math.random() * 12 : 24 , bow: Math.random() < 0.5 ? 1 : -1, big, t: 0 });
  if (m.wounds.length > MOST[b.kind]) m.wounds.splice(Math.max(0, m.wounds.findIndex((w) => !w.big)), 1);
  still = calm ? 0 : big ? 0.1 : 0.075;
  shake = big ? 0.8 : 0.45;
  chips(...at, big ? 11 : 7, wyrm ? [C.g3, C.g4, C.g5, C.b2] : [C.l3, C.l4, C.n3, C.s2], side);
  burst(...at, big ? 14 : 8, wyrm ? [C.white, C.f5, C.f3, C.f2] : [C.white, C.l4, C.l2], big ? 110 : 80);
  hear('bite', { up: (wyrm ? 1 : 1.15) * (big ? 0.85 : 1) });
  const far = big ? 15 : 9;
  over(0.34, (u) => { const v = (1 - u) ** 2; m.kick = [side * far * v * (0.6 + Math.random() * 0.1), -far * 0.6 * v]; m.hurt = v; m.hit = wyrm ? v * 0.8 : 0; if (wyrm) m.jaw = Math.max(0, v * 0.7); });
}

// ---- the words ----
function placeWords() {
  const g = game;
  if (!g) return;
  const box = canvas.getBoundingClientRect(), k = box.width / WIDE;
  const S = g.kind === 'kraken' ? deep.slots() : g.boss && bossAt().words;
  for (const w of [...g.words, ...g.marks]) {
    if (w.gone) continue;
    let [x, y] = w.mark ? w.at() : w.foe ? [w.foe.x, w.low ? w.foe.y + 15 : w.foe.y - 76 * w.foe.s - 13] : S[w.spot];
    if (!w.foe && !w.mark && g.kind !== 'kraken') { x += Math.sin(clock * 0.9 + w.spot * 2.1) * 2; y += Math.sin(clock * 1.2 + w.spot * 1.7) * 2.5; }
    const half = w.el.offsetWidth / 2 / k + 2;
    x = Math.max(half, Math.min(WIDE - half, x));
    y = Math.max(top + 13, y);
    if (!w.mark) w.at = [x, y];
    w.el.style.transform = `translate(${(x * k).toFixed(1)}px, ${(y * (box.height / H)).toFixed(1)}px) translate(-50%, -50%)`;
  }
}
const plain = (s) => s.toLowerCase(), WHO = /^(yo|tú|él|ella|usted|nosotr[oa]s|vosotr[oa]s|ell[oa]s|ustedes)$/i;
function deal([es, en, extra = []], foes) {
  const g = game, right = es.split(' ');
  Object.assign(g, { need: right, done: 0, slips: 0 });
  $('en').textContent = en;
  $('said').innerHTML = right.map(() => '<i></i>').join('');
  $('words').innerHTML = '';
  let all = [...right.map(plain), ...extra];
  measure();
  const deepOne = g.kind === 'kraken', places = deepOne ? deep.places(all.length) : g.boss && pickSpots(all.length);
  g.all = g.left = 3.5 + 1.5 * right.length;
  all = mixUp(all);
  g.queue = [];
  // more than there is room for: the others wait, but never the one that is next
  if (deepOne && all.length > places.length) { const at = all.findIndex((x) => x === plain(right[0])); if (at >= places.length) [all[0], all[at]] = [all[at], all[0]]; g.queue = all.splice(places.length); }
  if (deepOne) places.sort(() => Math.random() - 0.5);
  g.words = all.map((text, i) => word(text, places?.[i], foes?.[i], i));
  placeWords();
}
// A word has been cut and others are waiting: the arm grows again, and one of them comes there. The one that is next goes first.
async function another(spot) {
  const g = game, need = g.need;
  await wait(0.3);
  if (g !== game || need !== g.need || !g.queue.length || g.done >= need.length) return;
  const next = plain(need[g.done]), after = plain(need[g.done + 1] || ''), seen = (x) => g.words.some((w) => !w.gone && w.text === x), at = !seen(next) ? g.queue.indexOf(next) : after && !seen(after) ? g.queue.indexOf(after) : -1;
  const [text] = g.queue.splice(Math.max(0, at), 1);
  deep.grown(spot);
  g.words.push(word(text, spot, null, g.words.length));
  placeWords();
}
function word(text, spot, foe, i) {
    const el = document.createElement('button'), w = { text, el, spot, foe, low: i % 2 === 1 };
    el.type = 'button'; el.lang = 'es'; el.textContent = text;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(w); });
    el.addEventListener('click', () => hit(w)); // for the keyboard: a second go is ignored
    $('words').append(el);
    return w;
}
// The words of a boss lie close together, never over its head: two and two, and an odd one in the middle below.
const pickSpots = (n) => (n > 5 ? [0, 1, 2, 3, 5, 6] : n % 2 ? [...Array(n - 1).keys(), 4] : [...Array(n).keys()]);
const points = (n) => { game.points += n; $('score').textContent = `★ ${game.points}`; };
// The time for a sentence, and what is left of it for the slashes. It stands still while something is going on.
function tick(dt) {
  const g = game, bar = $('time');
  if (g.runs || (!g.busy && g.need)) g.left = Math.max(0, g.left - dt);
  bar.style.setProperty('--left', g.all ? g.left / g.all : 1);
  bar.classList.toggle('is-short', g.left < g.all * 0.25);
  if (!g.left && !g.busy && g.need) late();
}
// Too slow: whoever stands there does not wait. The words that are placed stay, and the time begins anew.
async function late() {
  const g = game, foes = g.foes.filter((f) => !f.gone && g.rows?.[0].includes(f));
  lock(true);
  g.hearts--; g.late++;
  shout('Too slow!', [WIDE / 2, Math.max(top + 24, H - 262)], 'is-bad');
  await wait(0.35);
  await (g.kind === 'kraken' ? deep.late() : g.boss ? (g.boss.kind === 'troll' ? hammer() : g.late % 2 ? claw(Math.random() < 0.5 ? -1 : 1) : fire()) : struckBy(foes[Math.floor(Math.random() * foes.length)]));
  hud();
  if (!g.hearts) return end(false);
  g.left = g.all;
  await wait(0.2);
  lock(false);
}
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
const home = () => (game?.kind === 'kraken' ? deep.home() : { x: WIDE / 2, y: H - 4, s: 1 });
// He runs in, or leaps as high as it takes, cuts, and springs back. hit: when the blade is there; back: when he stands at his place again.
// Who taps faster than he runs: he goes straight on to the next one.
function lunge(at, side, secs = 0.14) {
  const k = game.k, mine = ++k.no, far = Math.max(0, Math.min(1, (H - 70 - at[1]) / (H * 0.6))), s = mix(0.98, 0.66, far) * home().s;
  const go = (to, high) => { const a = { x: k.x, y: k.y, s: k.s }; return (u) => { if (k.no !== mine) return; const e = ease(u); k.x = mix(a.x, to.x, e); k.y = mix(a.y, to.y, e) - high * Math.sin(u * Math.PI); k.s = mix(a.s, to.s, e); }; };
  if (calm) { const cut = swing(side); return { hit: Promise.resolve(), back: cut }; }
  const to = { x: Math.max(26, Math.min(WIDE - 26, at[0] - side * 27 * s)), y: Math.min(home().y, at[1] + 74 * s), s };
  for (let i = 0; i < 6; i++) sparks.push({ x: k.x + (i - 2.5) * 5, y: k.y - 2, vx: (Math.random() - 0.5) * 40, vy: -8 - Math.random() * 20, r: 2.5 + Math.random() * 2, t: 0, life: 0.35, cols: [C.d4, C.d3] });
  Object.assign(k, { pose: 'cut', side, u: 0 });
  const there = go(to, 6), hit = over(secs, (u) => { there(u); if (k.no === mine) k.u = u * 0.3; });
  const back = hit.then(() => over(0.2, (u) => { if (k.no === mine) k.u = 0.3 + u * 0.7; })).then(() => { if (k.no !== mine) return; k.pose = 'idle'; k.u = 0; return over(0.24, go(home(), 12 + far * 14)); });
  return { hit, back };
}
const slash = (at, side = 1, big = 1) => cuts.push({ a: [at[0] - 30 * big * side, at[1] + 13 * big], b: [at[0] + 30 * big * side, at[1] - 13 * big], bow: 6 * big, w: 5 * Math.min(2, big), t: 0, life: 0.3 });
async function hit(w) {
  const g = game;
  if (!g || g.busy || w.gone) return;
  // "es mi hermana" is as right as "ella es mi hermana"
  if (WHO.test(g.need[g.done]) && w.text !== plain(g.need[g.done]) && w.text === plain(g.need[g.done + 1] || '')) { const left = $('said').children[g.done++]; left.textContent = `(${g.need[g.done - 1]})`; left.className = 'is-left'; }
  if (w.text !== plain(g.need[g.done])) return miss(w);
  const no = g.done++, at = w.at, side = at[0] < WIDE / 2 ? -1 : 1, whole = g.done === g.need.length;
  const slot = $('said').children[no];
  if (sound.voice) say(w.text);
  slot.textContent = no ? w.text : g.need[0]; slot.className = 'is-in'; $('said').scrollTo?.({ left: slot.offsetLeft - $('said').offsetLeft - $('said').clientWidth * 0.6, behavior: calm ? 'auto' : 'smooth' });
  g.words.forEach((o) => o.el.classList.remove('is-hint'));
  w.gone = true;
  if (whole) lock(true);
  const go = lunge(g.boss ? land(at, !w.spot) : at, side);
  await go.hit;
  split(w);
  points(10);
  hear('sword', { up: 1 + no * 0.06 });
  slash(g.boss ? land(at, !w.spot) : at, side, g.boss ? 1.3 : 1);
  navigator.vibrate?.(g.boss ? 24 : 12);
  if (w.foe) { burst(at[0], at[1], 8, [C.white, C.f4, C.f3]); fell(w.foe, 0.05); }
  else if (g.kind === 'kraken') { deep.chop(w, at, side); if (g.queue.length) another(w.spot); }
  else bite(at, side, !w.spot, whole);
  if (whole) { await wait(0.4); return g.kind === 'kraken' ? deep.answered() : g.boss ? wounded() : cutTheRest(); }
}
async function miss(w) {
  const g = game;
  lock(true);
  g.hearts--; g.slips++; g.wrong++;
  w.el.classList.add('is-wrong');
  shout('Miss!', [w.at[0], w.at[1] - 16], 'is-bad');
  hear('sword', { up: 0.8 });
  if (sound.voice) say(w.text);
  await counter(w);
  hud();
  w.el.classList.remove('is-wrong');
  if (!g.hearts) return end(false);
  await wait(0.25);
  // twice wrong at the same sentence: the next word shines
  if (g.slips > 1) g.words.find((o) => !o.gone && o.text === plain(g.need[g.done]))?.el.classList.add('is-hint');
  lock(false);
}
// The wrong one: it was waiting for that. It strikes back there and then, and the knight flies back to where they started.
async function counter(w) {
  const g = game, k = g.k, b = g.boss, m = b?.m, f = w.foe, side = w.at[0] < WIDE / 2 ? -1 : 1, at = f ? [f.x, f.y - 38 * f.s] : land(w.at, !w.spot);
  await lunge(at, side).hit;
  k.no++; // not back by himself
  hear('parry'); burst(...at, 10, [C.white, C.f5, C.f4], 90); slash(at, side);
  if (g.kind === 'kraken') return deep.lashes(w);
  if (f) await over(0.2, (u) => (f.hit = 0.3 + u * 0.35));
  else if (b.kind === 'troll') await over(0.2, (u) => (m.hit = 0.3 + u * 0.32));
  else { m.to = [Math.max(-60, Math.min(60, (k.x - WIDE / 2) / b.S)), -150]; hear('roar', { up: 1.5 }); await over(0.2, (u) => { m.near = u * 0.55; m.jaw = 1 - u; }); }
  hear('claw', { up: f ? 1.4 : 1 }); burst(k.x, k.y - 40 * k.s, 12, [C.white, C.f4, C.f2], 120);
  k.side = -side;
  const from = { x: k.x, y: k.y, s: k.s }, to = home(), struck = hurt();
  over(0.4, (u) => { if (f) f.hit = u < 1 ? 0.65 + u * 0.35 : 0; else if (b.kind === 'troll') m.hit = u < 1 ? 0.62 + u * 0.38 : 0; else m.near = 0.55 * (1 - ease(u)); }).then(() => { if (m) m.to = null; });
  await over(0.36, (u) => { const e = 1 - (1 - u) ** 2; k.x = mix(from.x, to.x, e); k.s = mix(from.s, to.s, e); k.y = mix(from.y, to.y, e) - 22 * Math.sin(u * Math.PI); });
  for (let i = 0; i < 8; i++) sparks.push({ x: k.x + (i - 3.5) * 6, y: k.y - 2, vx: (i - 3.5) * 12, vy: -10 - Math.random() * 20, r: 3 + Math.random() * 2, t: 0, life: 0.4, cols: [C.d4, C.d3] });
  await struck;
}
// free: it costs no heart
// late: one was not quick enough with the button, and that is a heart. For the rest it is taken off by who calls.
function hurt(late) {
  const k = game.k;
  if (late) { game.hearts--; hud(); }
  k.pose = 'hurt'; shake = 1;
  hear('hurt', { after: 0.05 });
  navigator.vibrate?.([40, 40, 60]);
  $('hearts').classList.remove('is-hit'); void $('hearts').offsetWidth; $('hearts').classList.add('is-hit');
  return over(0.55, (u) => (k.u = u)).then(() => { k.pose = 'idle'; k.u = 0; });
}

// ---- the dragon ----
// The sentence is right, and it strikes once more before it reels: there is a moment to get out of the way. One button, as in the
// lessons: grey while it draws back, green when it is time. show(0 to 1) draws it back. Gives whether one has got away; if not,
// it costs a heart, and there is no striking back.
const OPENS = 0.36; // from here on it is green
const SIGNS = { dodge: CH_SIGNS.dash, shield: CH_SIGNS.shield, jump: CH_SIGNS.up };
// way: -1 when one leaps to the left, and the arrows point there.
function dodges(is, call, secs, show, way = 1) {
  const mine = round, el = document.createElement('button');
  let u = 0, ok = false, now = false;
  el.type = 'button'; el.className = 'tap'; el.innerHTML = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"${way < 0 ? ' style="transform:scaleX(-1)"' : ''}>${SIGNS[is]}</svg><span>${call}</span>`;
  const press = () => { if (ok) return; if (now) { ok = true; el.classList.add('is-done'); hear('press'); navigator.vibrate?.(18); } else shout('Too early!', [WIDE / 2, H - 96], 'is-bad'); };
  let touched = -1e4;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); touched = performance.now(); press(); });
  el.addEventListener('click', () => { if (performance.now() - touched > 700) press(); });
  $('words').append(el); el.focus({ preventScroll: true });
  return new Promise((done) => {
    const a = { tick(dt) {
      if (mine !== round) return acts.delete(a);
      u = Math.min(1, u + (dt / secs) * (ok ? 4 : 1));
      if (calm && !ok) u = Math.min(u, 0.9); // without motion there is nothing to time
      if (now !== (calm || u > OPENS)) { now = true; el.classList.add('is-now'); hear('now'); }
      show(u);
      if (u >= 1) { acts.delete(a); el.remove(); done(ok); }
    } };
    acts.add(a);
  });
}
// a leap to the side. From there he strikes back at once, while the arm is still down; the first slash brings him home
const aside = (to, high = 14) => { const k = game.k, x = k.x, mine = ++k.no; return over(0.18, (u) => { if (k.no !== mine) return; k.x = mix(x, to, ease(u)); k.y = H - 4 - high * Math.sin(u * Math.PI); }); };
// each of them: test says that one can get away. Gives whether one did.
async function fire(test) {
  const m = game.boss.m, k = game.k;
  m.near = 0; m.to = [0, -168];
  hear('roar', { up: 1.1 });
  const draw = (u) => { m.near = ease(u); m.jaw = u * 0.7; m.glow = u; }, safe = test ? await dodges('shield', 'Shield up!', 1.15, draw) : (await over(0.5, draw), false);
  if (safe) { k.pose = 'guard'; k.u = 0; over(0.16, (u) => (k.u = ease(u))); }
  hear('breath'); if (safe) hear('fire-shield', { after: 0.35 });
  let hitYet = null, gone = 0;
  // where it ends: on the shield, which is before the knight; or on the knight
  const f = (game.fire = { from: bossAt().mouth, to: [WIDE / 2, safe ? H - 110 : H - 58], reach: 0, force: 1, shield: safe });
  await over(1.05, (u) => {
    m.jaw = 1; m.glow = 1;
    f.from = bossAt().mouth; f.reach = Math.min(1, u / 0.16); f.force = u < 0.82 ? 1 : (1 - u) / 0.18;
    // embers
    if (f.reach === 1 && u < 0.85) for (; gone < u * 70; gone++) { const s = Math.random() < 0.5 ? -1 : 1; sparks.push({ behind: safe, x: f.to[0] + s * (20 + Math.random() * 14), y: f.to[1] + (Math.random() - 0.5) * 40, vx: s * (safe ? 110 + Math.random() * 150 : 20 + Math.random() * 60), vy: (safe ? -20 : -60) - Math.random() * 70, g: safe ? 160 : 0, r: 1.5 + Math.random() * 2.5, t: 0, life: 0.4 + Math.random() * 0.3, cols: [C.f5, C.f4, C.f3, C.f2] }); }
    if (u > 0.2 && !hitYet && !safe) hitYet = hurt(test);
  });
  game.fire = null;
  await hitYet;
  if (safe) k.pose = 'idle';
  const back = over(0.45, (u) => { m.near = 1 - ease(u); m.jaw = 1 - u; m.glow = 1 - u; }).then(() => (m.to = null));
  if (!safe) await back;
  return safe;
}
async function claw(side, test) {
  const m = game.boss.m, way = -side, draw = (u) => (m.claw = [side, u * 0.36]); // away from the arm that comes
  hear('roar', { up: 1.3 });
  m.jaw = 0.8;
  const safe = test ? await dodges('dodge', 'Dodge!', 1.05, draw, way) : (await over(0.45, draw), false);
  hear('claw');
  if (safe) aside(WIDE / 2 + way * 74);
  let hitYet = null, past;
  const down = new Promise((f) => (past = f)), all = over(0.8, (v) => {
    const u = 0.36 + v * 0.64;
    m.claw = [side, u];
    if (u < 0.52 || hitYet) return;
    hitYet = safe ? 1 : hurt(test);
    if (safe) { shake = 0.8; burst(WIDE / 2, H - 14, 16, [C.d4, C.d3, C.d2], 100); past(); }
    else [-9, 0, 9].forEach((d) => cuts.push({ a: [WIDE / 2 + side * 34 + d, H - 104], b: [WIDE / 2 - side * 30 + d, H - 34], bow: 4, w: 4, t: 0, life: 0.35 }));
  });
  const end = all.then(() => hitYet).then(() => { m.claw = null; if (!safe) m.jaw = 0; });
  await (safe ? down : end);
  return safe;
}
async function hammer(test) {
  const m = game.boss.m, draw = (u) => (m.hit = Math.max(0.01, u * 0.38)), way = -1; // away from the arm with the hammer
  hear('goblin', { up: 0.5 });
  const safe = test ? await dodges('dodge', 'Dodge!', 1.05, draw, way) : (await over(0.45, draw), false);
  hear('claw', { up: 0.8 });
  if (safe) aside(WIDE / 2 + way * 74);
  let hitYet = null, past;
  const cuts0 = game.slashes, down = new Promise((f) => (past = f)), all = over(0.75, (v) => { if (game.slashes > cuts0) return; const u = 0.38 + v * 0.62; m.hit = u; if (u > 0.6 && !hitYet) { hitYet = safe ? 1 : hurt(test); shake = 0.9; burst(WIDE / 2, safe ? H - 12 : H - 40, 22, [C.d4, C.d3, C.d2], 110); if (safe) past(); } });
  const end = all.then(() => hitYet).then(() => (m.hit = 0));
  await (safe ? down : end);
  return safe;
}
// where the marks may lie on each of them: [on its head, x, y]
const OPEN = {
  dragon: [[1, -26, -22], [1, 24, 22], [0, -98, -120], [1, 30, -28], [0, 92, -150], [0, 14, -70], [1, -22, 34], [0, 96, -70], [0, -92, -176], [1, 6, 4], [0, -70, -44], [0, 78, -186]],
  troll: [[0, -30, -104], [1, 12, 6], [0, 34, -76], [0, -8, -70], [1, -14, -4], [0, 40, -110], [0, -44, -72], [0, 14, -98], [1, 4, 14]],
};
// The sentence is whole: the boss reels, and its weak places lie open for as long as there is time left. Every one that is cut
// is worth extra points; then they close again, and the next question comes.
async function wounded() {
  const g = game, m = g.boss.m, wyrm = g.boss.kind === 'dragon', list = OPEN[g.boss.kind];
  g.words.forEach((w) => !w.gone && w.el.classList.add('is-leaving'));
  await wait(0.2);
  g.turns++;
  const away = await (!wyrm ? hammer(true) : g.turns % 2 ? claw(g.turns % 4 === 1 ? -1 : 1, true) : fire(true));
  if (!g.hearts) return end(false);
  g.beaten++; m.worn = (g.beaten - (wyrm ? 0 : WAVES.length)) / (wyrm ? g.of : FOREMAN.length); hud();
  if (!away) { m.jaw = 0; await wait(0.25); return g.beaten >= g.of ? slain() : next(); } // the sentence counts, but there is no striking back
  hear(wyrm ? 'roar' : 'goblin-hurt', { up: wyrm ? 1.15 : 0.5 });
  // the quicker the answer, the more of them there are
  const many = Math.max(2, Math.min(9, Math.round(g.left * 1.1))), from = (g.beaten - 1) * 3;
  const place = ([head, x, y]) => () => { const P = bossAt(); return head ? [P.head[0] + x * P.big * P.S, P.head[1] + y * P.big * P.S] : P.at(x, y); };
  const got = await bonus(Array.from({ length: many }, (_, i) => list[(from + i) % list.length]).map((q) => ({ at: place(q), cut: (at, side) => bite(at, side, !!q[0], true) })), 'Slash!');
  if (!got && g.k.x !== WIDE / 2) aside(WIDE / 2, 8);
  if (got === many) { flash = 0.8; points(25); }
  if (got) shout(got === many ? `Perfect! +${got * 25 + 25}` : `+${got * 25}`, bossAt().at(0, wyrm ? -150 : -120), 'is-good');
  if (g.beaten >= g.of) { await wait(0.35); return slain(); }
  if (got) { hear(wyrm ? 'roar' : 'goblin-hurt', { up: wyrm ? 0.9 : 0.5 }); await over(0.6, (u) => { m.jaw = m.rear = m.wing = Math.sin(u * Math.PI); }); }
  m.jaw = m.rear = m.wing = 0;
  next();
}
// Marks to tap, or to draw a finger across, while the rest of the time runs out. Three can be seen at once, or as many as `shown`.
// list: { at(): where now, cut(at, side) }. Gives how many were cut.
function bonus(list, call, shown = 3) {
  const g = game, queue = list.slice();
  let cut = 0;
  shout(call, [WIDE / 2, Math.max(top + 20, H - 262)], 'is-good');
  hear('now');
  g.left = Math.max(1.6, g.left); g.runs = true; g.open += list.length;
  return new Promise((done) => {
    let shut = false, busy = 0;
    const off = () => { g.marks.forEach((k) => { k.gone = true; k.el.remove(); }); g.marks = []; };
    const close = () => { if (shut || busy) return; shut = true; g.runs = false; off(); done(cut); };
    const show = () => {
      const one = queue.shift(), el = document.createElement('button'), k = { el, at: one.at, mark: true, cut: null }, i = list.length - queue.length;
      el.type = 'button'; el.className = g.boss ? 'mark' : 'mark is-red'; el.style.setProperty('--turn', `${[-32, 28, -14, 40][i % 4]}deg`); el.innerHTML = '<i></i>'; el.setAttribute('aria-label', 'Slash here');
      k.cut = async () => {
        if (k.gone || shut) return;
        k.gone = true; el.remove(); busy++; cut++; g.slashes++;
        const at = one.at(), side = at[0] < g.k.x ? -1 : 1;
        points(25);
        if (queue.length) show();
        await lunge(at, side, 0.1).hit;
        hear(cut === list.length ? 'sweep' : 'sword-heavy', { up: 1 + (cut % 6) * 0.07 }); slash(at, side, 2); navigator.vibrate?.(26);
        one.cut(at, side);
        busy--;
        if (g.marks.every((o) => o.gone)) { g.runs = false; wait(0.3).then(close); }
      };
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); k.cut(); }); el.addEventListener('click', k.cut);
      $('words').append(el);
      g.marks.push(k);
    };
    g.marks = [];
    while (queue.length && g.marks.length < shown) show();
    placeWords();
    const watch = () => { if (shut) return; if (g.left > 0 || !g.runs) return void wait(0.05).then(watch); off(); busy ? wait(0.1).then(watch) : close(); };
    watch();
  });
}
async function slain() {
  const g = game, m = g.boss.m;
  g.words.forEach((w) => w.el.remove());
  hear('roar', { up: 0.7 });
  m.dead = 1; m.jaw = 0.8;
  await over(1, (u) => { shake = 0.5; m.hit = 0.4; m.hurt = u; });
  const l = layer(WIDE, H); (g.boss.kind === 'dragon' ? dragon : troll)(l, WIDE, g.boss.G, clock, m, g.boss.S);
  // where its parts come down: the body behind, before it the feet or arms, the head in front
  const P = bossAt(), S = g.boss.S, q = g.boss.G, part = (from, reach, x, y, rx, ry) => ({ from, reach, to: [x, y], rx: rx * S, ry: ry * S });
  const heaps = g.boss.kind === 'dragon'
    ? [part([P.x - 105 * S, q - 170 * S], 60 * S, P.x - 92 * S, q - 14, 34, 13), part([P.x + 105 * S, q - 170 * S], 60 * S, P.x + 92 * S, q - 14, 34, 13), part([P.x, q - 95 * S], 95 * S, P.x, q - 6, 74, 40), part([P.x - 80 * S, q - 12], 38 * S, P.x - 78 * S, q + 8, 27, 14), part([P.x + 80 * S, q - 12], 38 * S, P.x + 78 * S, q + 8, 27, 14), part(P.head, 70 * S, P.x, q + 20, 42, 25)]
    : [part([P.x - 62 * S, q - 80 * S], 26 * S, P.x - 62 * S, q - 3, 21, 10), part([P.x + 66 * S, q - 80 * S], 26 * S, P.x + 66 * S, q - 3, 23, 11), part([P.x, q - 70 * S], 62 * S, P.x, q - 2, 48, 27), part(P.head, 30 * S, P.x + 6 * S, q + 7, 20, 13)];
  piles.push(dust(crisp(l, WIDE, H), [0, 0, WIDE, H], g.boss.kind === 'dragon' ? 2 : 1, heaps));
  g.boss.gone = true;
  await wait(1.9);
  end(true);
}

// ---- the crew of the mine: every sentence is a row of them ----
// Where one of a row of n stands. d: how many rows are before it. Each row is one line across; the words go up and down
// instead: over the head of one, at the feet of the next.
function spot(d, i, n) {
  const h = horizon(), front = H - 134;
  if (!d) return { x: WIDE / 2 + (i - (n - 1) / 2) * Math.min(44, 194 / (n - 1)), y: front, s: 0.62 };
  const u = (d - 1) / 4;
  return { x: WIDE / 2 + (i - (n - 1) / 2) * mix(27, 14, u), y: mix(Math.max(h + 12, front - 76), h + 3, u) + (i % 2) * mix(6, 3, u), s: mix(0.42, 0.25, u) };
}
// all rows run to where they belong now
function march(secs) {
  const all = game.rows.flatMap((row, d) => row.map((f, i) => ({ f, from: { x: f.x, y: f.y, s: f.s }, to: spot(d, i, row.length), late: (i % 3) * 0.06 + (game.out ? 0 : d * 0.1) })));
  return over(secs, (u) => all.forEach(({ f, from, to, late }) => { const v = Math.max(0, Math.min(1, (u - late) / (1 - 0.55))), e = ease(v); f.x = mix(from.x, to.x, e); f.y = mix(from.y, to.y, e); f.s = mix(from.s, to.s, e); f.run = v > 0 && v < 1 ? 1 : 0; }));
}
async function nextRow() {
  const g = game;
  lock(true);
  hear('gang-run', { up: 0.8 }); hear('march', { after: 0.15 }); hear('march', { after: 0.4 }); hear('march', { after: 0.65 });
  if (!g.out) { // the whole crew comes out of the hole
    let no = 0;
    g.rows = WAVES.map(([es, , extra]) => Array.from({ length: es.split(' ').length + extra.length }, () => ({ x: WIDE / 2 + (Math.random() - 0.5) * 30, y: horizon() + 2, s: 0.24, no: no++, run: 1 })));
    g.foes = g.rows.flat();
    await march(1.9);
    g.out = true;
  } else await march(0.95);
  deal(WAVES[g.beaten], g.rows[0]);
  lock(false);
}
async function fell(f, after = 0) {
  await wait(after);
  f.gone = true;
  hear('goblin-down', { up: 1.1 + Math.random() * 0.3 });
  const l = layer(WIDE, H); miner(l, { ...f, t: clock, run: 0 });
  piles.push(dust(crisp(l, WIDE, H), [f.x - 40 * f.s, f.y - 86 * f.s, f.x + 48 * f.s, f.y + 3]));
}
async function struckBy(f) {
  const from = { x: f.x, y: f.y, s: f.s }, side = f.x < WIDE / 2 ? -1 : 1, to = { x: WIDE / 2 + side * 44, y: H - 26, s: 1.12 }, go = (a, b) => (u) => { const e = ease(u); f.x = mix(a.x, b.x, e); f.y = mix(a.y, b.y, e); f.s = mix(a.s, b.s, e); };
  f.near = true;
  const come = go(from, to), draw = (u) => { come(Math.min(1, u / 0.6)); f.run = u < 0.6 ? 1 : 0; if (u > 0.6) f.hit = (u - 0.6) * 0.9; }; // it runs, and lifts the pick
  await over(0.6, draw);
  let h = null;
  await over(0.32, (v) => { const u = 0.36 + v * 0.64; f.hit = u < 1 ? u : 0; if (u > 0.45 && !h) { hear('claw', { up: 1.4 }); h = hurt(); } });
  await h;
  f.hit = 0; f.run = 1;
  await over(0.4, go(to, from));
  f.run = 0; f.near = false;
}
// The sentence is right: a mark on each that is left, for as long as there is time. Who is still standing then runs for its life.
async function cutTheRest() {
  const g = game, left = g.rows[0].filter((f) => !f.gone);
  g.words.forEach((w) => !w.gone && w.el.classList.add('is-leaving'));
  if (left.length) await wait(0.2);
  const got = await bonus(left.map((foe) => ({ at: () => [foe.x, foe.y - 38 * foe.s], cut: (at) => { burst(...at, 9, [C.white, C.f4, C.f3]); fell(foe); } })), 'Now the rest!', left.length);
  const rest = left.filter((f) => !f.gone);
  if (rest.length) { shout(got ? `+${got * 25}` : 'They run!', [WIDE / 2, H - 200], 'is-good'); await bolt(rest); }
  else { flash = 0.5; shake = 0.6; points(25); shout(`Perfect! +${got * 25 + 25}`, [WIDE / 2, H - 200], 'is-good'); await wait(0.95); }
  g.rows.shift();
  g.beaten++; hud();
  next();
}
// a start, a leap, and off to the nearer side with the arms in the air
async function bolt(list) {
  hear('goblin-hurt', { up: 1.5 }); hear('gang-run', { up: 1.3, after: 0.25 });
  await Promise.all(list.map(async (f, i) => {
    const y = f.y, x = f.x, side = x < WIDE / 2 ? -1 : 1, to = side < 0 ? -40 : WIDE + 40;
    await wait(i * 0.05);
    f.fear = 1;
    await over(0.3, (u) => (f.y = y - 13 * Math.sin(u * Math.PI)));
    f.run = 2;
    await over(0.35 + Math.abs(to - x) / 230, (u) => { f.x = mix(x, to, u * (0.6 + 0.4 * u)); f.y = y - Math.abs(Math.sin(u * 22)) * 3; });
    f.gone = true;
  }));
}
// a finger drawn over the marks cuts them all
addEventListener('pointermove', (e) => { if (!game?.marks.length || !e.buttons) return; const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.mark'); if (el) game.marks.find((k) => k.el === el)?.cut(); });

// ---- a whole fight ----
function next() {
  const g = game;
  if (g.kind === 'kraken') { deal(KRAKEN[g.beaten]); return lock(false); }
  if (g.kind === 'dragon') { deal(DRAGON[g.beaten]); return lock(false); }
  if (g.beaten < WAVES.length) return nextRow();
  if (!g.boss) return foreman();
  deal(FOREMAN[g.beaten - WAVES.length]);
  lock(false);
}
async function foreman() {
  const g = game, h = horizon();
  g.foes = [];
  g.boss = { kind: 'troll', G: h + 10, m: {}, S: 0.5, to: 0.5 };
  $('words').innerHTML = ''; $('en').textContent = 'The foreman comes out himself!'; $('said').innerHTML = '';
  $('boss').textContent = 'The foreman';
  lock(true);
  const at = standsAt();
  measure();
  const full = g.boss.to;
  for (let i = 0; i < 3; i++) { hear('march', { up: 0.6 }); hear('claw', { up: 0.6, after: 0.2 }); await over(0.5, (u) => { const v = (i + ease(u)) / 3; g.boss.G = mix(h + 10, at, v); g.boss.S = g.boss.to = mix(0.5, 1, v) * full; if (u > 0.9) shake = 0.8; }); }
  hear('goblin', { up: 0.45 });
  await wait(0.4);
  next();
}
async function start(kind) {
  still = 0; round++; deep.leave(); acts.clear(); [sparks, cuts, piles].forEach((a) => (a.length = 0));
  game = { kind, name: { dragon: 'The dragon', mine: 'The old mine', kraken: 'The Kraken' }[kind], beaten: 0, of: kind === 'kraken' ? KRAKEN.length : kind === 'dragon' ? DRAGON.length : WAVES.length + FOREMAN.length, hearts: HEARTS, wrong: 0, late: 0, turns: 0, left: 0, all: 0, runs: false, points: 0, slashes: 0, open: 0, words: [], marks: [], foes: [], queue: [], shots: [], rows: null, k: { pose: 'idle', u: 0, no: 0, x: WIDE / 2, y: 0, s: 1 }, busy: true };
  document.body.dataset.at = kind;
  $('menu').hidden = $('done').hidden = true; $('game').hidden = false;
  $('boss').textContent = game.name; $('words').innerHTML = ''; $('said').innerHTML = '';
  $('time').hidden = false; points(0);
  if (kind === 'kraken') { deep.enter(`${outfit}-${who}`); game.boss = { kind: 'kraken', m: { rise: 0, worn: 0, broken: 0, arms: [] } }; $('en').textContent = 'The sea goes quiet…'; }
  hud(); size(); Object.assign(game.k, home());
  music(tunes[kind][picked[kind]]); tuneName();
  if (kind === 'kraken') { lock(true); await deep.begin(); return next(); }
  if (kind === 'mine') { $('en').textContent = 'Something stirs in the dark…'; lock(true); await wait(1); return next(); }
  game.boss = { kind: 'dragon', G, m: { rear: 1 }, S: 1, to: 1 };
  measure(true);
  $('en').textContent = 'He has seen you!'; lock(true);
  hear('roar', { up: 0.85 });
  await over(1.5, (u) => { const m = game.boss.m; m.rear = 1 - u; m.jaw = Math.sin(u * Math.PI); m.wing = Math.sin(u * Math.PI); shake = 0.5 * (1 - u); });
  next();
}
async function end(won) {
  const g = game;
  $('words').innerHTML = '';
  if (won) { g.k.pose = 'win'; hear('won'); } else { music(failed[0]); g.k.pose = 'down'; hear('collapse'); over(0.9, (u) => (g.k.u = u)); }
  await wait(won ? 1.6 : 1.4);
  $('done').hidden = false;
  $('result').textContent = won ? { dragon: 'The dragon is dust', mine: 'The mine is quiet again', kraken: 'The sea is calm again' }[g.kind] : g.kind === 'kraken' ? 'The Kraken holds the sea' : 'The knight is down';
  $('detail').textContent = won ? `${g.of} sentences, ${g.wrong ? `${g.wrong} wrong word${g.wrong > 1 ? 's' : ''}` : 'not one wrong word'}${g.late ? `, ${g.late} time${g.late > 1 ? 's' : ''} too slow` : ''}. ${g.points} points, with ${g.slashes} of ${g.open} extra slashes.` : `${g.beaten} of ${g.of} sentences done.${g.need[g.done] ? ` The word that was next: ${g.need[g.done]}.` : ""}`;
  $('again').focus({ preventScroll: true });
}
const tuneName = () => { const k = game?.kind, t = k && tunes[k][picked[k]]; $('tune').textContent = t ? `${t.id.replace('W1-', '')}: ${t.name}` : ''; $('music').setAttribute('aria-pressed', sound.music); $('effects').setAttribute('aria-pressed', sound.effects); $('voice').setAttribute('aria-pressed', sound.voice); };
function leave() { round++; deep.leave(); acts.clear(); game = null; music(null); document.body.dataset.at = ''; $('game').hidden = $('done').hidden = true; $('menu').hidden = false; }

const deep = krakenFight({ game: () => game, who: () => `${outfit}-${who}`, over, wait, hear, burst, chips, calm, home, piles, hurt, dodges, bonus, slash, shout, points, hud, end, next, lively: () => sparks.length + cuts.length > 0, trails: (c, dt) => { sparks.forEach((s) => spark(c, s, dt)); for (let i = sparks.length; i--; ) if (sparks[i].t >= sparks[i].life) sparks.splice(i, 1); trails(c, dt); }, shake: (v) => (shake = Math.max(shake, v)), flash: (v) => (flash = v), still: (v) => (still = calm ? 0 : v) });
const bossDemo = (globalThis.bossDemo = { get game() { return game; }, deep, say, hit, plain, pace: 1 }); // for the checks
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (game) { const on = still > 0 ? 0 : dt; still -= dt; clock += on * (calm ? 0.35 : 1); [...acts].forEach((a) => a.tick(on * bossDemo.pace)); if (game) { tick(on * bossDemo.pace); draw(on); placeWords(); } }
  requestAnimationFrame(frame);
}
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => start(b.dataset.go)));
document.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => { who = b.dataset.who; document.querySelectorAll('[data-who]').forEach((o) => o.setAttribute('aria-pressed', o === b)); }));
document.querySelectorAll('[data-outfit]').forEach((b) => b.addEventListener('click', () => { outfit = b.dataset.outfit; document.querySelectorAll('[data-outfit]').forEach((o) => o.setAttribute('aria-pressed', o === b)); }));
$('again').addEventListener('click', () => start(game.kind));
$('home').addEventListener('click', leave); $('leave').addEventListener('click', leave);
$('music').addEventListener('click', () => { turn('music'); tuneName(); });
$('effects').addEventListener('click', () => { turn('effects'); tuneName(); });
$('voice').addEventListener('click', () => { turn('voice'); tuneName(); });
$('other').addEventListener('click', () => { const k = game.kind; picked[k] = (picked[k] + 1) % tunes[k].length; if (!sound.music) turn('music'); music(tunes[k][picked[k]]); tuneName(); });
addEventListener('resize', () => { if (game) { size(); if (game.boss && game.kind !== 'kraken') game.boss.G = game.boss.kind === 'dragon' ? G : standsAt(); measure(true); Object.assign(game.k, home()); } });
// the pictures of the menu
{ const v = $('pic-kraken'), l = deep.picture(240, 330); v.width = 240; v.height = 210; v.getContext('2d').drawImage(l, 0, -70); }
[['pic-dragon', (c) => { const w = H, g = G; H = 330; G = 262; lair(c); H = w; G = g; dragon(c, WIDE, 268, 3.1, {}, 0.86); knight(c, { x: 120, y: 324, t: 0 }); }], ['pic-mine', (c) => { mine(c, WIDE, 330, 176); lamps(c, WIDE, 176, 1); [[60, 222, 0.6], [180, 222, 0.6], [120, 214, 0.52], [44, 268, 0.86], [196, 268, 0.86]].forEach(([x, y, s], no) => miner(c, { x, y, s, no, t: 1.2, run: 1 })); knight(c, { x: 120, y: 324, t: 0 }); }]].forEach(([id, go]) => { const l = layer(WIDE, 330); go(l); crisp(l, WIDE, 330); const v = $(id); v.width = WIDE; v.height = 210; v.getContext('2d').drawImage(l.canvas, 0, id === 'pic-mine' ? -100 : -20); });
requestAnimationFrame(frame);
