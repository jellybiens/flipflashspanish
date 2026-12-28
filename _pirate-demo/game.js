// The walk along the deck: a sentence at everything one meets. Right, and the hero gets by; wrong, and it goes badly, but one walks on.
import { C, blob, crisp, dust, layer, limb, mix, oval, poly, shape } from '../_boss-demos/pix.js';
import { HERO, hat, person, pose, rivalHat } from './people.js';
import { WIDE, below, deck, hull, rigging, sea, water } from './ship.js';
import { MEETINGS } from './meetings.js';
import { hear, sound } from './sounds.js';

const TEXT = [
  ['Quiero un barco grande', 'I want a big ship', ['grandes', 'una', 'quiere']],
  ['El mar es azul', 'The sea is blue', ['está', 'la', 'azules']],
  ['Tenemos mucha agua', 'We have a lot of water', ['mucho', 'tengo', 'es']],
  ['Él bebe ron', 'He drinks rum', ['beber', 'ella', 'bebo']],
  ['¿Dónde está el oro?', 'Where is the gold?', ['es', 'la', 'cuándo']],
  ['Los peces nadan rápido', 'The fish swim fast', ['nada', 'las', 'pez']],
  ['No tengo miedo', "I'm not afraid", ['soy', 'sí', 'tienes']],
  ['Mi sombrero es viejo', 'My hat is old', ['vieja', 'tu', 'están']],
  ['Ella canta muy bien', 'She sings very well', ['cantas', 'bueno', 'él']],
  ['El capitán tiene un mapa', 'The captain has a map', ['una', 'tengo', 'la']],
  ['Vamos a la isla', "We're going to the island", ['voy', 'el', 'en']],
  ['Hoy hace mucho viento', "It's very windy today", ['es', 'mucha', 'ayer']],
];
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('stage'), out = canvas.getContext('2d'), GAP = 300, REST = 62;
let H = 190, D = 150, art, stage, who = 'man', t = 0, last = 0, quake = 0, glare = 0, round = 0, at = 0, M = null, cam = 0, tiles = [], built = [], busy = true, score = 0;
const acts = new Set(), bits = [], piles = [], swings = [], loose = [];
const h = { x: 0, y: 0, pose: 'idle' };

function over(secs, step) {
  const mine = round;
  return new Promise((done) => { const a = { t: 0, tick(dt) { if (mine !== round) return acts.delete(a); a.t += dt; const u = Math.min(1, a.t / secs); step(u); if (u >= 1) { acts.delete(a); done(); } } }; acts.add(a); });
}
const wait = (s) => over(s, () => {});
const bit = (o) => bits.push({ t: 0, life: 0.5, vx: 0, vy: 0, g: 0, r: 3, cols: [C.white], ...o });
const W = {
  h, over, wait, hear,
  async go(f, x, secs, how) { const a = f.x; f.pose = how; await over(secs, (u) => (f.x = mix(a, x, u))); },
  async jump(f, x, high, secs, land = 0, from = 0) { const a = f.x; f.pose = 'jump'; f.air = true; await over(secs, (u) => { f.x = mix(a, x, u); f.y = mix(from, -land, u) - high * Math.sin(u * Math.PI); }); f.air = false; f.y = -land; if (!land) f.pose = 'idle'; },
  shake: (n) => (quake = Math.max(quake, n)),
  arc: (x, y, big = 1) => swings.push({ x, y, big, t: 0 }),
  spark: (x, y) => { for (let i = 0; i < 9; i++) { const a = i * 0.7; bit({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, r: 2.5, life: 0.25, cols: [C.white, C.f4] }); } },
  bang(x, y, big = 1) { glare = 0.5; for (let i = 0; i < 12; i++) bit({ x, y, vx: (Math.random() - 0.5) * 80 * big, vy: (Math.random() - 0.6) * 60 * big, r: 3.5 * big, life: 0.35, cols: [C.f5, C.f4, C.f3, C.t4] }); },
  puff(x, y) { for (let i = 0; i < 9; i++) bit({ x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * 30, vy: -14 - Math.random() * 24, r: 3 + Math.random() * 3, life: 0.6, cols: [C.cloth, C.cloth2, C.t5] }); },
  boom(x, y) { hear('boom'); glare = 1; quake = 1.6; for (let i = 0; i < 46; i++) { const a = Math.random() * 7, v = 30 + Math.random() * 130; bit({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, r: 4 + Math.random() * 7, life: 0.4 + Math.random() * 0.5, cols: [C.f5, C.f4, C.f3, C.f2, C.t3, C.t2] }); } },
  splash(x, y, back) { hear('splash'); for (let i = 0; i < 26; i++) bit({ x: x + (Math.random() - 0.5) * 20, y, vx: (Math.random() - 0.5) * 70, vy: -60 - Math.random() * 110, g: 330, r: 2 + Math.random() * 3, life: 0.75, cols: [C.foam, C.sea4], back }); },
  drip(x) { for (let i = 0; i < 14; i++) bit({ x: x + (Math.random() - 0.5) * 24, y: -20 - Math.random() * 30, vx: (Math.random() - 0.5) * 40, vy: -20, g: 260, r: 1.6, life: 0.5, cols: [C.sea4] }); },
  coin(x, y) { bit({ x, y, vy: -60, g: 160, r: 4, life: 0.8, cols: [C.f4, C.gold] }); },
  fling(what, x, y, vx, vy, spin) { loose.push({ what, x, y, vx, vy, spin, a: 0, t: 0 }); },
  dust(f) { const l = layer(WIDE, H); l.translate(-Math.round(cam), D); person(l, f, f.look, t); f.hidden = true; piles.push(dust(crisp(l, WIDE, H), [f.x - cam - 45 * (f.s || 1), D - 84 * (f.s || 1), f.x - cam + 45 * (f.s || 1), D + 2], f.s > 1.2 ? 2 : 1)); hear('dust', { after: 0.1 }); },
};

// ---- the picture ----
function size() {
  const box = $('scene').getBoundingClientRect();
  if (!box.width) return;
  H = Math.round(Math.max(150, Math.min(250, (WIDE * box.height) / box.width))); D = H - 40;
  canvas.width = WIDE; canvas.height = H; art = layer(WIDE, H); stage = layer(WIDE, H);
}
function draw(dt) {
  const c = art, holes = built.flatMap((m) => m.holes || []);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, WIDE, H);
  cam += (h.x - REST - cam) * Math.min(1, dt * 7);
  const X = Math.round(cam);
  sea(c, X, H, D, t);
  const near = built.filter((m) => Math.abs(m.x - cam - 120) < 420), world = (go) => { c.save(); c.translate(-X, D); go(); c.restore(); };
  const folk = (f) => { pose(f, t + (f.no || 0), dt); person(c, f, f.look, t + (f.no || 0) * 0.4); };
  const hero = () => { pose(h, t, dt); person(c, h, HERO(who), t); if (h.egg) shape(c, blob([h.x - 7, h.y - 66], [h.x + 7, h.y - 65], [h.x + 8, h.y - 56], [h.x + 3, h.y - 60], [h.x - 5, h.y - 55]), C.f4); if (h.fish) { c.save(); c.translate(h.x - 26, h.y - 16); c.rotate(Math.sin(t * 14) * 0.2); shape(c, blob([-7, 0], [0, -5], [8, 0], [0, 4]), C.cor3); shape(c, poly([7, 0], [13, -4], [13, 4]), C.cor3); shape(c, oval(-3.500, -1, 1, 1), C.black, 0); c.restore(); } if (h.wet && Math.random() < dt * 9) bit({ x: h.x + (Math.random() - 0.5) * 16, y: h.y - 12 - Math.random() * 30, vy: 10, g: 200, r: 1.400, life: 0.35, cols: [C.sea4] }); };
  const specks = (back) => bits.filter((b) => !!b.back === back).forEach((b) => { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const u = b.t / b.life; if (u < 1) shape(c, oval(b.x, b.y, b.r * (1 - u * 0.6), b.r * (1 - u * 0.6)), b.cols[Math.min(b.cols.length - 1, Math.floor(u * b.cols.length))], 0); });
  // the wave stands behind the ship; who went overboard is behind the rail
  world(() => near.forEach((m) => { if (m.up) m.of.draw(c, m, t, 'back'); if (m.behind) m.of.draw(c, m, t, false); (m.people || []).filter((f) => f.behind).forEach(folk); }));
  world(() => specks(true));
  const l = stage; l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, WIDE, H); rigging(l, X, H, D, t); deck(l, X, H, D, holes);
  holes.filter((o) => o[2]).forEach(([a, b]) => l.clearRect(a - X, D - 22, b - a, H));
  c.drawImage(l.canvas, 0, 0);
  below(c, X, H, D, holes);
  if (h.below) world(hero);
  water(c, X, H, D, holes, t);
  hull(c, X, H, D, holes);
  world(() => {
    near.forEach((m) => { if (!m.behind) m.of.draw?.(c, m, t, false); (m.people || []).filter((f) => !f.behind).forEach(folk); });
    if (!h.below) hero();
    near.forEach((m) => m.over && m.of.draw(c, m, t, true));
    loose.forEach((o) => { o.t += dt; if (o.y < 0 || o.vy < 0) { o.vy += 260 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.spin * dt; } else { o.a = 0; o.y = 0; } c.save(); c.translate(o.x, o.y - 2); c.rotate(o.a); (o.what === 'hat' ? hat : rivalHat)(c); c.restore(); });
    specks(false);
    swings.forEach((s) => { s.t += dt; const u = s.t / 0.2; if (u > 1) return; const a0 = -2.300 + u * 1.500, a1 = -2.300 + Math.min(1, u * 2.200) * 2.900, line = []; for (let a = a0; a < a1; a += 0.12) line.push([s.x - 8 + Math.cos(a) * 21 * s.big, s.y + Math.sin(a) * 21 * s.big]); if (line.length > 1) { limb(c, line, 6 * (1 - u) + 2, C.sea4, 0); limb(c, line, 3.500 * (1 - u) + 1, C.white, 0); } });
  });
  for (const list of [bits, swings]) for (let i = list.length; i--; ) if (list[i].t > (list[i].life || 0.2)) list.splice(i, 1);
  const im = crisp(c, WIDE, H);
  for (let i = piles.length; i--; ) if (!piles[i](dt, im)) piles.splice(i, 1);
  c.putImageData(im, 0, 0);
  quake = Math.max(0, quake - dt * 3);
  const j = () => (calm ? 0 : Math.round((Math.random() - 0.5) * quake * 7));
  out.fillStyle = C.sea1; out.fillRect(0, 0, WIDE, H); out.drawImage(c.canvas, j(), j());
  glare = Math.max(0, glare - dt * 4); if (glare && !calm) { out.fillStyle = `rgba(255,243,168,${glare * 0.7})`; out.fillRect(0, 0, WIDE, H); }
}

// ---- the sentence ----
const plain = (s) => s.toLowerCase().replace(/[¿?¡!.,]/g, ''), mixUp = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
function ask() {
  const [es, en, extra] = TEXT[at % TEXT.length];
  $('en').textContent = en; $('note').textContent = ''; $('note').className = '';
  tiles = mixUp([...es.split(' ').map(plain), ...extra]).map((text, i) => ({ text, i, in: null }));
  show();
}
function show() {
  const put = tiles.filter((x) => x.in !== null).sort((a, b) => a.in - b.in), tile = (x) => `<button type="button" lang="es" data-tile="${x.i}">${x.text}</button>`;
  $('answer').innerHTML = put.map(tile).join('');
  $('bank').innerHTML = tiles.map((x) => (x.in === null ? tile(x) : `<span class="hole">${x.text}</span>`)).join('');
  $('check').disabled = busy || !put.length;
}
const lock = (on) => { busy = on; $('panel').classList.toggle('is-busy', on); $('check').disabled = on || !tiles.some((x) => x.in !== null); document.querySelectorAll('[data-show]').forEach((b) => (b.disabled = on)); };
let clicks = 0;
$('panel').addEventListener('click', (e) => { const b = e.target.closest('[data-tile]'); if (!b || busy) return; const x = tiles[+b.dataset.tile]; if (x.in === null) { x.in = ++clicks; hear('word'); } else { x.in = null; hear('word-back'); } show(); });
$('check').addEventListener('click', () => { if (!busy) settle(tiles.filter((x) => x.in !== null).sort((a, b) => a.in - b.in).map((x) => x.text).join(' ') === TEXT[at % TEXT.length][0].split(' ').map(plain).join(' ')); });
$('next').addEventListener('click', () => { $('next').hidden = true; $('check').hidden = false; on(); });
document.querySelectorAll('[data-show]').forEach((b) => b.addEventListener('click', () => { if (!busy) settle(b.dataset.show === 'right'); }));

// ---- the walk ----
function still() { Object.assign(h, { y: 0, rot: 0, flip: false, air: false, below: false, hidden: false, hold: null, quick: 0, love: false, shut: false, fish: false, egg: false }); }
async function settle(good) {
  lock(true);
  const m = M, mine = round;
  $('note').textContent = good ? '¡Bien!' : `Right was: ${TEXT[at % TEXT.length][0]}`; $('note').className = good ? 'is-good' : 'is-bad';
  if (good) score++;
  try { await (good ? m.of.right(m, W) : m.of.wrong(m, W)); } catch (e) { console.error(e); }
  if (mine !== round) return;
  if (!good) { // up again
    if (h.rot || h.pose === 'lie') { h.pose = 'rise'; h.air = false; hear('rise'); await over(0.35, (u) => { h.rot = -1.5 * (1 - u); h.y = 4 * (1 - u); }); await wait(0.15); }
    still(); h.pose = 'idle'; h.soot = h.soot || false;
    $('check').hidden = true; $('next').hidden = false; $('next').focus({ preventScroll: true });
    return;
  }
  still(); h.pose = 'idle'; await wait(0.3);
  if (mine === round) on();
}
async function walkTo(x) { const secs = Math.max(0.2, (x - h.x) / 105); still(); let step = 0; const a = h.x; h.pose = 'walk'; await over(secs, (u) => { h.x = mix(a, x, u); if (u * secs > step) { step += 0.37; hear('step', { up: 0.9 + Math.random() * 0.2 }); } }); h.pose = 'idle'; }
async function on() {
  const mine = round;
  at++;
  if (at >= MEETINGS.length) return finish();
  // a chest one has not beaten is stepped over
  if (M?.of.past && h.x < M.x) { hear('jump'); await W.jump(h, M.x + 50, 44, 0.6); still(); }
  await come(mine);
}
async function come(mine) {
  M = built[at]; lock(true); ask(); marks();
  h.bare = false; h.soot = false;
  await walkTo(M.x - M.of.stop); h.wet = false;
  if (M.of.meet) await M.of.meet(M, W);
  if (mine === round) lock(false);
}
function marks() { $('list').querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-current', i === at); if (i === at) $('list').scrollTo({ left: b.offsetLeft - $('list').clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); }); $('far').style.width = `${(100 * at) / MEETINGS.length}%`; }
function start(from = 0) {
  round++; acts.clear(); [bits, piles, swings, loose].forEach((a) => (a.length = 0));
  built = MEETINGS.map((of, i) => { const x = 230 + i * GAP; return { x, of, ...of.make(x) }; });
  score = from ? NaN : 0;
  at = from; still(); h.x = built[at].x - 170; cam = h.x - REST; h.soot = h.bare = h.wet = false; h.cur = null;
  $('end').hidden = true; $('next').hidden = true; $('check').hidden = false;
  come(round);
}
async function finish() { $('far').style.width = '100%'; lock(true); await walkTo(h.x + 120); h.pose = 'win'; hear('cheer'); $('end').hidden = false; $('count').textContent = score >= 0 ? `${score} of ${MEETINGS.length} right.` : 'That was the last one.'; }
$('again').addEventListener('click', () => start());
$('list').innerHTML = MEETINGS.map((m, i) => `<button type="button" data-at="${i}">${m.name}</button>`).join('');
$('list').addEventListener('click', (e) => { const b = e.target.closest('[data-at]'); if (b) start(+b.dataset.at); });
document.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => { who = b.dataset.who; document.querySelectorAll('[data-who]').forEach((o) => o.setAttribute('aria-pressed', o === b)); }));
$('sound').addEventListener('click', () => { sound.on = !sound.on; $('sound').setAttribute('aria-pressed', sound.on); });
addEventListener('resize', size);
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; t += dt * (calm ? 0.4 : 1); [...acts].forEach((a) => a.tick(dt)); draw(dt); requestAnimationFrame(frame); }
size(); start(); requestAnimationFrame(frame);
globalThis.pirateDemo = { get busy() { return busy; }, get at() { return at; }, h, start, settle, names: MEETINGS.map((m) => m.id) };
