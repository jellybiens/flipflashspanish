// The page where every pirate animation can be tried and judged. The moves are drawn by stage.js, the scenes are in scenes.js, the notes in choices.js.
import { before, choice, connect, report, save } from './choices.js';
import { FRESH, GROUPS } from './names.js';
import { data, pic, World } from './stage.js';
import { run, SCENES } from './scenes.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ALL = [
  { id: 'scenes', name: 'Encounters', items: SCENES.flatMap((s) => [{ id: `${s.id}-right`, name: `${s.name}, right` }, { id: `${s.id}-wrong`, name: `${s.name}, wrong` }]) },
  ...GROUPS.map((g) => ({ ...g, items: Object.entries(g.moves).map(([id, name]) => ({ id, name })) })),
];
const by = new Map(ALL.map((g) => [g.id, g]));
const state = { group: by.has(location.hash.slice(1)) ? location.hash.slice(1) : 'scenes', hero: 'man', speed: 1, stop: calm, colour: '', tab: {} };
const open = new Set(); // notes that are open though still empty
const players = new Map(); // what is to be seen: canvas -> player
const ACTS = [['ok', 'Use it'], ['no', 'Change'], ['note', 'Note']];

// ---- playing
class Player {
  constructor(canvas, wide, high) { Object.assign(this, { canvas, wide, high, c: canvas.getContext('2d'), k: 0, seen: false }); this.start(); }
  size() { const k = Math.max(1, Math.min(4, Math.ceil(((this.canvas.clientWidth || this.wide) * Math.min(devicePixelRatio, 3)) / this.wide - 0.2))); if (k !== this.k) { this.k = k; this.canvas.width = this.wide * k; this.canvas.height = this.high * k; } }
  tick(dt) { this.w.tick(dt); }
  draw() { this.size(); this.c.setTransform(this.k, 0, 0, this.k, 0, 0); this.w.draw(this.c); }
}
class ScenePlayer extends Player {
  constructor(canvas, id, how) { super(canvas, 380, 248); Object.assign(this, { id, how }); this.begin(); }
  start() {}
  begin() { const w = (this.w = new World({ hero: state.hero, wide: this.wide })); run(w, this.id, this.how).then(() => { if (this.w === w) this.begin(); }, (e) => console.error(this.id, this.how, e)); }
}
// one move, again and again: with a little rest after those that happen once
const box = (who, move) => ({ bang: [230, 226], hero: [184, 178], goby: [150, 166], fishman: [150, 176], corsair: [190, 206], hammerhead: [236, 220], clumsy: [230, 206], lantern: [160, 172], cannon: [240, 190], bomber: [150, 176], captain: [220, 226], mermaid: [350, 330], parrot: [140, 166], chest: [130, 120], props: [150, 146] })[move === 'bang' ? move : who];
class MovePlayer extends Player {
  constructor(canvas, who, move) { super(canvas, ...box(who, move)); Object.assign(this, { who, move }); this.begin(); }
  start() {}
  begin() {
    const w = (this.w = new World({ hero: state.hero, wide: this.wide, high: this.high, plain: true }));
    if (this.who === 'props') return this.prop(w);
    const hero = this.who === 'hero', x = { hero: 96, mermaid: 72, cannon: 104, hammerhead: 108, captain: 102, corsair: 90, clumsy: 96 }[this.who] || Math.round(this.wide * 0.47);
    const a = w.add(hero ? state.hero : this.who, x), m = a.d.moves[this.move], y = { fly: -34, hover: -34, flap: -34 }[this.move] || 0;
    if (!hero) a.look = this.who + (state.colour ? `-${state.colour}` : ''); a.y = this.who === 'parrot' ? y || -35 : 0; a.set(this.move);
    if (this.who === 'parrot' && !y) { w.prop('keg', x + 4, 0); a.layer = 2; }
    if (hero && ['edge', 'hang', 'climb', 'climbsea'].includes(this.move)) { const sea = this.move === 'climbsea'; a.x -= 14; w.holes = [{ x0: a.x - 56, x1: a.x + 14, lip: sea ? 238 : 222, sea }]; }
    if (hero && this.move === 'swing') a.y = -8;
    const v = m.step ? (m.step * m.f.length) / a.length() : 0, side = hero ? 1 : -1; // the deck goes past underneath
    const dust = !hero && ['fall', 'collapse'].includes(this.move), once = async () => {
      while (this.w === w) {
        if (dust) { a.hidden = false; a.crumbs = a.dust = undefined; await w.vanish(a, this.move); await w.wait(0.5); continue; }
        if (this.who === 'cannon' && this.move === 'burst') w.bang(a);
        if (this.who === 'clumsy' && this.move === 'fumble') { a.t = 0; await w.wait(a.until(m.loses)); const f = w.lost(a); await w.wait(a.length() - a.until(m.loses)); a.set('trip'); await w.wait(a.length()); a.set('down'); const s = await f; await w.wait(1); w.drop(s); a.set('fumble'); continue; }
        a.t = 0; const s = a.length(), air = m.air;
        if (v) await w.over(s, () => {}); else if (air && !m.loop) { const i = a.until(air[0]), j = a.until(Math.min(air[1] + 1, m.f.length)), up = m.up || 26; await w.over(s, (u) => { const t = u * s; a.y = t > i && t < j ? -up * 4 * ((t - i) / (j - i)) * (1 - (t - i) / (j - i)) : 0; }); } else await w.wait(s);
        if (!m.loop) await w.wait(0.6);
      }
    };
    if (v) { const tick = w.tick.bind(w); w.tick = (dt) => { tick(dt); w.roll += v * side * dt; }; } else once();
  }
  prop(w) {
    if (this.move === 'poof') { const a = w.add('goby', 70); (async () => { while (this.w === w) { a.hidden = false; a.crumbs = a.dust = undefined; await w.vanish(a); await w.wait(0.5); } })(); return; }
    const d = data.props[this.move], name = this.move === 'hat-man' ? `hat-${state.hero}` : this.move, ground = ['puff', 'splash', 'smash', 'barrel', 'poof'].includes(name);
    const again = async () => { while (this.w === w) { const p = w.prop(name, this.wide / 2 - (name === 'muzzle' ? 22 : 0), ground ? 0 : -46); await w.wait(d.loop ? 60 : d.ms.reduce((a, b) => a + b, 0) / 1000 + 0.5); w.drop(p); } }; again();
  }
}
let last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  const inBig = $('big').open;
  for (const p of players.values()) if (p.seen && (!inBig || p.big)) { if (!state.stop) p.tick(dt * state.speed); p.draw(); }
}
const watch = new IntersectionObserver((l) => l.forEach((e) => { const p = players.get(e.target); if (p) p.seen = e.isIntersecting; }), { rootMargin: '80px' });
function put(canvas, player) { players.set(canvas, player); watch.observe(canvas); }

// ---- the page
const mark = (id, item) => { const c = choice(id); return { ok: c.ok.includes(item), no: c.no.includes(item), note: item in c.notes }; };
const has = (list, id, item) => (list[id] || '').split(' ').includes(item);
const label = (id, item) => (has(FRESH.new, id, item) ? ' <span class="tag">New</span>' : has(FRESH.changed, id, item) ? ' <span class="tag">Changed</span>' : '');
function actsHtml(id, item, name) {
  const on = mark(id, item), key = `${id}-${item}`, was = before(id).notes[item];
  return (was ? `<details class="was"><summary>Your last note</summary>${esc(was)}</details>` : '') + `<div class="acts">${ACTS.map(([a, say]) => `<button type="button" data-do="${a}" aria-pressed="${on[a]}" aria-label="${say}: ${esc(name)}">${say}</button>`).join('')}</div>` +
    (on.note || open.has(key) ? `<label>What should be different?<textarea id="n-${key}" data-note placeholder="Faster, higher, arm further up…">${esc(choice(id).notes[item] || '')}</textarea></label>` : '');
}
const stateOf = (id, item) => { const on = mark(id, item); return on.ok ? ' is-ok' : on.no ? ' is-no' : ''; };
function sceneHtml(s) {
  const how = state.tab[s.id] || 'right', item = `${s.id}-${how}`, [r, w] = s.say;
  return `<article class="card${stateOf('scenes', item)}" data-scene="${s.id}" data-item="${item}"><h3>${esc(s.name)}${label('scenes', item)}</h3><button type="button" class="view" data-again aria-label="Play again: ${esc(s.name)}"><canvas width="380" height="248"></canvas></button>` +
    `<div class="two"><button type="button" data-how="right" aria-pressed="${how === 'right'}">Right answer</button><button type="button" data-how="wrong" aria-pressed="${how === 'wrong'}">Wrong answer</button></div><p>${esc(how === 'right' ? r : w)}</p><div class="judge">${actsHtml('scenes', item, `${s.name}, ${how}`)}</div></article>`;
}
const lastWish = (id) => (before(id).wish ? `<details class="was"><summary>Your last note about all of them</summary>${esc(before(id).wish)}</details>` : '');
function draw() {
  const g = by.get(state.group), c = choice(g.id); for (const k of players.keys()) watch.unobserve(k); players.clear();
  const bottom = `<div class="all"><button type="button" id="rest">Use all that I have not marked</button><label for="wish">Notes about all of them<textarea id="wish" placeholder="Everything a bit faster…">${esc(c.wish)}</textarea></label></div>`;
  if (g.id === 'scenes') {
    $('group').innerHTML = `<h2>Encounters</h2><p class="lead">Each one plays again and again. Switch between the right and the wrong answer, and tap the picture to start it again. There are no sounds yet.</p>${lastWish(g.id)}<div class="scenes">${SCENES.map(sceneHtml).join('')}</div>${bottom}`;
    document.querySelectorAll('[data-scene]').forEach(startScene);
  } else {
    const cols = data[g.who]?.colours || [], w = box(g.who)[0];
    $('group').innerHTML = `<h2>${esc(g.name)}</h2><p class="lead">Tap a picture to see it large.</p>${lastWish(g.id)}` + (cols.length ? `<div class="colours" role="group" aria-label="Colour">${['', ...cols].map((k) => `<button type="button" data-colour="${k}" aria-pressed="${k === state.colour}">${{ '': { goby: 'Red', lantern: 'Green', bomber: 'Yellow', parrot: 'Dark beak' }[g.who], hat: 'Dark beak, black hat', light: 'Light beak', 'light-hat': 'Light beak, black hat' }[k] || k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>` : '') +
      `<div class="cards${w > 250 ? ' wide' : w > 186 ? ' mid' : ''}">${g.items.map((i) => `<article class="card${stateOf(g.id, i.id)}" data-item="${i.id}"><button type="button" class="view" data-large aria-label="See it large: ${esc(i.name)}"><canvas width="${box(g.who, i.id)[0]}" height="${box(g.who, i.id)[1]}"></canvas></button><h3>${esc(i.name)}${label(g.id, i.id)}</h3><div class="judge">${actsHtml(g.id, i.id, i.name)}</div></article>`).join('')}</div>${bottom}`;
    document.querySelectorAll('.cards .card').forEach((el) => { const cv = el.querySelector('canvas'); put(cv, new MovePlayer(cv, g.who, el.dataset.item)); });
  }
}
function startScene(el) { const cv = el.querySelector('canvas'); put(cv, new ScenePlayer(cv, el.dataset.scene, state.tab[el.dataset.scene] || 'right')); }
function sum() {
  const judged = (g) => { const c = choice(g.id); return g.items.filter((i) => c.ok.includes(i.id) || c.no.includes(i.id)).length; }, n = ALL.reduce((a, g) => a + g.items.length, 0);
  document.querySelectorAll('[data-to]').forEach((b) => { const g = by.get(b.dataset.to); b.classList.toggle('done', judged(g) === g.items.length); b.setAttribute('aria-current', g.id === state.group); });
  $('count').textContent = `${ALL.reduce((a, g) => a + judged(g), 0)} of ${n} marked.`;
  $('text').textContent = report(ALL); $('copied').textContent = '';
}
function tools() {
  document.querySelectorAll('[data-hero]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.hero === state.hero));
  document.querySelectorAll('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.speed === state.speed));
  document.querySelectorAll('[data-go=stop]').forEach((b) => { b.textContent = state.stop ? 'Play' : 'Stop'; b.setAttribute('aria-pressed', state.stop); });
}
const judge = (el) => { const item = el.dataset.item, g = by.get(state.group); el.querySelector('.judge').innerHTML = actsHtml(g.id, item, g.items.find((i) => i.id === item).name); el.className = `card${stateOf(g.id, item)}`; };
function show(id) { if (!by.has(id)) return; state.group = id; state.colour = ''; draw(); sum(); document.querySelector(`[data-to="${id}"]`).scrollIntoView({ block: 'nearest', inline: 'center' }); }

$('jump').innerHTML = ALL.map((g) => `<button type="button" data-to="${g.id}">${esc(g.name)}</button>`).join('');
$('jump').addEventListener('click', (e) => { const b = e.target.closest('[data-to]'); if (!b) return; history.replaceState(null, '', `#${b.dataset.to}`); show(b.dataset.to); scrollTo(0, document.querySelector('header').offsetHeight); });
addEventListener('hashchange', () => show(location.hash.slice(1)));
document.addEventListener('click', (e) => {
  const b = e.target.closest('.tools button'); if (!b) return;
  if (b.dataset.hero) { state.hero = b.dataset.hero; for (const p of players.values()) p.begin(); }
  if (b.dataset.speed) state.speed = +b.dataset.speed;
  if (b.dataset.go === 'stop') state.stop = !state.stop;
  if (b.dataset.go === 'step') { state.stop = true; for (const p of players.values()) if (p.seen && (p.big || !$('big').open)) p.tick(0.045); }
  tools();
});
$('group').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const el = b.closest('.card'), id = state.group;
  if (b.id === 'rest') { const g = by.get(id), c = choice(id); save(id, { ok: g.items.map((i) => i.id).filter((i) => !c.no.includes(i) && (c.ok.includes(i) || !c.notes[i])) }); document.querySelectorAll('.card').forEach(judge); return sum(); }
  if (b.dataset.colour !== undefined) { state.colour = b.dataset.colour; document.querySelectorAll('[data-colour]').forEach((x) => x.setAttribute('aria-pressed', x === b)); for (const p of players.values()) p.begin(); return; }
  if (b.dataset.again !== undefined) return players.get(el.querySelector('canvas')).begin();
  if (b.dataset.large !== undefined) return enlarge(el.dataset.item);
  if (b.dataset.how) {
    state.tab[el.dataset.scene] = b.dataset.how; const cv = el.querySelector('canvas'), p = players.get(cv), s = SCENES.find((x) => x.id === el.dataset.scene); p.how = b.dataset.how; p.begin(); el.dataset.item = `${s.id}-${p.how}`;
    el.querySelectorAll('[data-how]').forEach((x) => x.setAttribute('aria-pressed', x === b)); el.querySelector('p').textContent = s.say[p.how === 'right' ? 0 : 1]; el.querySelector('h3').innerHTML = esc(s.name) + label('scenes', el.dataset.item); return judge(el);
  }
  const act = b.dataset.do, item = el.dataset.item, c = choice(id), key = `${id}-${item}`, without = (l) => l.filter((x) => x !== item); let focus = false;
  if (act === 'ok') save(id, { ok: c.ok.includes(item) ? without(c.ok) : [...c.ok, item], no: without(c.no) });
  if (act === 'no') { save(id, { no: c.no.includes(item) ? without(c.no) : [...c.no, item], ok: without(c.ok) }); if (!c.no.includes(item)) open.add(key); }
  if (act === 'note') { if (!c.notes[item] && open.has(key)) open.delete(key); else { open.add(key); focus = true; } }
  judge(el); sum();
  (focus ? el.querySelector('textarea') : el.querySelector(`[data-do="${act}"]`)).focus({ preventScroll: !focus });
});
$('group').addEventListener('input', (e) => {
  const id = state.group, text = e.target.value.trim();
  if (e.target.id === 'wish') save(id, { wish: text });
  else {
    const el = e.target.closest('.card'), item = el.dataset.item, notes = { ...choice(id).notes };
    if (text) notes[item] = text; else delete notes[item];
    open.add(`${id}-${item}`); save(id, { notes }); el.querySelector('[data-do="note"]').setAttribute('aria-pressed', !!text);
  }
  sum();
});
function enlarge(item) {
  const g = by.get(state.group), cv = $('big-c'), p = new MovePlayer(cv, g.who, item); p.big = true; p.seen = true; players.set(cv, p);
  $('big-name').textContent = `${g.name}: ${g.items.find((i) => i.id === item).name}`; $('big').showModal();
}
$('big').addEventListener('click', (e) => { if (e.target === $('big') || e.target === $('close')) $('big').close(); });
$('big').addEventListener('close', () => players.delete($('big-c')));
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('text').textContent); $('copied').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('text')); $('copied').textContent = 'Marked above: copy it from there'; }
});
['sky', 'deck', 'props', 'man', 'woman', 'goby', 'captain', 'corsair', 'lantern', 'cannon', 'parrot', 'mermaid', 'chest', 'hammerhead', 'bomber', 'clumsy', 'fishman'].forEach(pic);
tools(); show(state.group); requestAnimationFrame(frame);
// for the tests: plays a scene by itself, as fast as it can be drawn
window.tester = { World, run, SCENES, players };
connect((t) => ($('saved').textContent = t), () => { if (!document.activeElement?.matches('textarea')) { document.querySelectorAll('.card').forEach(judge); const w = $('wish'); if (w) w.value = choice(state.group).wish; } sum(); });
