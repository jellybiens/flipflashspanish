// The page: what one sees and touches. The sounds are in effects/, playing in audio-engine.js, choices in selections.js.
import { level, musicState, pauseMusic, playEffect, playMusic, restartMusic, setLevels, setLoop, stopEffects, stopMusic } from './audio-engine.js';
import { choice, connect, isEmpty, report, save } from './selections.js';
import { WORLDS } from './worlds.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const world = WORLDS[0], events = new Map([...world.music, ...world.effects.flatMap((g) => g.items)].map((it) => [it.id, it]));
const REMEMBER = 'flipflash-audio-studio:view';
const view = { tab: 'sounds', group: world.effects[0].id, loop: true };
try { Object.assign(view, JSON.parse(localStorage.getItem(REMEMBER)).view); Object.assign(level, JSON.parse(localStorage.getItem(REMEMBER)).level); } catch { /* starts afresh */ }
const remember = () => { try { localStorage.setItem(REMEMBER, JSON.stringify({ view, level })); } catch { /* not kept */ } };
const two = (i) => String(i + 1).padStart(2, '0');
const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const open = new Set(); // notes that are open though still empty

// ---- Sounds ----
function versionHtml(it, v, i) {
  const no = two(i), c = choice(it.id), key = `${it.id}-${no}`, noted = no in c.notes || open.has(key);
  const b = (act, sign, on, say) => `<button type="button" data-do="${act}" data-no="${no}" aria-pressed="${!!on}" aria-label="${say}: ${key}">${icon(sign)}</button>`;
  return `<div class="v${c.no.includes(no) ? ' is-no' : ''}"><button type="button" class="play" data-do="play" data-no="${no}" aria-label="Play ${key}, ${esc(v[0])}">${icon('play')}<span><b>${no}</b> ${esc(v[0])}${it.tunes ? `<em>${esc(v[1])}</em>` : ''}</span></button>` +
    b('final', 'yes', c.final === no, 'Use this one') + b('fav', 'fav', c.fav.includes(no), 'Favourite') + b('no', 'no', c.no.includes(no), 'Reject') + b('note', 'note', no in c.notes, 'Needs a change') +
    (noted ? `<label for="n-${key}">What should change?<textarea id="n-${key}" data-note="${no}" rows="1" placeholder="Heavier, shorter, less shrill…">${esc(c.notes[no] || '')}</textarea></label>` : '') + '</div>';
}
function eventHtml(it) {
  const c = choice(it.id);
  return `<h3>${esc(it.name)}</h3><small>${it.id}</small>${it.v.map((v, i) => versionHtml(it, v, i)).join('')}<div class="more">` +
    (it.fast ? `<button type="button" data-do="fast">Play ${it.fast} in a row</button>` : '') +
    `<button type="button" data-do="more" aria-pressed="${c.more}">Make me other ones</button>` +
    (c.more ? `<label for="w-${it.id}">What should they sound like? You can leave this empty.<textarea id="w-${it.id}" data-wish rows="1">${esc(c.wish)}</textarea></label>` : '') + '</div>';
}
function drawSounds() {
  const g = world.effects.find((x) => x.id === view.group) || world.effects[0];
  $('jump').innerHTML = world.effects.map((x) => { const n = x.items.filter((it) => choice(it.id).final).length; return `<option value="${x.id}"${x === g ? ' selected' : ''}>${esc(x.name)} (${n}/${x.items.length})</option>`; }).join('');
  $('events').innerHTML = g.items.map((it) => `<article class="event" data-event="${it.id}">${eventHtml(it)}</article>`).join('');
}
// The version that counts at the moment: chosen, else a favourite, else the first that is not rejected.
const pick = (id) => { const c = choice(id), it = events.get(id); return c.final || c.fav[0] || it.v.map((_, i) => two(i)).find((n) => !c.no.includes(n)) || '01'; };
const vary = () => 2 ** ((Math.random() * 2 - 1) / 12);
const heard = (id, no, o) => playEffect(`${id}-${no}`, events.get(id).v[no - 1], o);
const timers = new Set();
const later = (ms, f) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); };
function hush() { timers.forEach(clearTimeout); timers.clear(); stopEffects(); document.querySelectorAll('.is-on').forEach((e) => e.classList.remove('is-on')); document.querySelectorAll('.scene-row p').forEach((p) => (p.textContent = '')); }

const go = (id) => { view.group = id; remember(); hush(); drawSounds(); };
$('jump').addEventListener('change', (e) => go(e.target.value));
$('next').addEventListener('click', () => go(world.effects[(world.effects.findIndex((g) => g.id === view.group) + 1) % world.effects.length].id));
const touched = (e) => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const id = b.closest('[data-event]').dataset.event, it = events.get(id), no = b.dataset.no, c = choice(id), act = b.dataset.do;
  const without = (list) => list.filter((x) => x !== no);
  if (act === 'play' && it.tunes) return playTune(it.tunes[no - 1]);
  if (act === 'play') {
    const ms = heard(id, no) * 1000;
    b.classList.add('is-on');
    setTimeout(() => b.classList.remove('is-on'), ms);
    return;
  }
  if (act === 'fast') return hush(), Array.from({ length: it.fast }, (_, i) => later(i * (it.gap || 0.16) * 1000, () => heard(id, pick(id), { up: vary() })));
  let focus = null;
  if (act === 'final') save(id, { final: c.final === no ? null : no, no: without(c.no) });
  if (act === 'fav') save(id, { fav: c.fav.includes(no) ? without(c.fav) : [...c.fav, no].sort(), no: without(c.no) });
  if (act === 'no') save(id, c.no.includes(no) ? { no: without(c.no) } : { no: [...c.no, no].sort(), fav: without(c.fav), final: c.final === no ? null : c.final });
  if (act === 'note') {
    const key = `${id}-${no}`;
    if (no in c.notes && c.notes[no]) focus = `n-${key}`; // what was written is only taken away by emptying it
    else if (open.has(key)) open.delete(key);
    else { open.add(key); focus = `n-${key}`; }
  }
  if (act === 'more') { save(id, { more: !c.more }); if (!c.more) focus = `w-${id}`; }
  (it.tunes ? drawTunes : drawSounds)();
  (focus ? $(focus) : document.querySelector(`[data-event="${id}"] [data-do="${act}"]${no ? `[data-no="${no}"]` : ''}`))?.focus({ preventScroll: !focus });
};
const written = (e) => {
  const id = e.target.closest('[data-event]').dataset.event, text = e.target.value.trim();
  if ('wish' in e.target.dataset) return save(id, { wish: text });
  const no = e.target.dataset.note, notes = { ...choice(id).notes };
  if (text) notes[no] = text;
  else delete notes[no];
  open.add(`${id}-${no}`);
  save(id, { notes });
  e.target.closest('.v').querySelector('[data-do="note"]').setAttribute('aria-pressed', !!text);
};
['events', 'tunes'].forEach((id) => { $(id).addEventListener('click', touched); $(id).addEventListener('input', written); });

// ---- Encounters ----
$('scenes').innerHTML = world.encounters.map((s, i) => `<div class="scene-row" data-scene="${i}"><h3>${esc(s.name)}</h3><button type="button" data-end="right">Right</button><button type="button" data-end="wrong">Wrong</button><p aria-live="off"></p></div>`).join('');
$('scenes').addEventListener('click', (e) => {
  const b = e.target.closest('[data-end]');
  if (!b) return;
  hush();
  const row = b.closest('[data-scene]'), list = world.encounters[row.dataset.scene][b.dataset.end], say = row.querySelector('p');
  list.forEach(([at, name]) => later(at * 1000 + 60, () => {
    const id = name.replace('~', ''), no = pick(id);
    heard(id, no, { up: name[0] === '~' ? vary() : 1 });
    say.textContent = `${events.get(id).name}: ${id}-${no}`;
  }));
  later(Math.max(...list.map((x) => x[0])) * 1000 + 1500, () => (say.textContent = ''));
});

// ---- Music ----
let busy = false, made = '', tune = world.music[0].tunes[0];
function drawTunes() {
  $('tunes').innerHTML = world.music.map((it) => `<article class="event" data-event="${it.id}">${eventHtml(it)}</article>`).join('');
  showSong();
}
async function playTune(t) {
  if (musicState()?.id === t.id) return play();
  tune = t;
  busy = true;
  showSong();
  // the one that was asked for last is the one that plays
  try { const ms = await playMusic(t, view.loop); if (ms && tune === t) made = `Your device made it in ${(ms / 1000).toFixed(1)} seconds`; } finally { if (tune === t) busy = false; }
  if (tune === t) showSong();
}
async function play() {
  if (busy) return;
  if (musicState()) { pauseMusic(); return showSong(); }
  return playTune(tune);
}
let tick = 0;
function showSong() {
  clearTimeout(tick);
  const s = musicState(), on = !!s && !s.paused;
  $('song-play').textContent = on ? 'Pause' : 'Play';
  $('under').setAttribute('aria-pressed', on);
  $('song-name').textContent = `${tune.id}: ${tune.name}`;
  document.querySelectorAll('#tunes [data-do="play"]').forEach((b) => b.classList.toggle('is-on', on && `MUSIC-${s.id}` === `${b.closest('[data-event]').dataset.event}-${b.dataset.no}`));
  $('song-restart').disabled = !s;
  $('song-stop').disabled = !s;
  $('song-at').style.width = s ? `${(s.at / s.of) * 100}%` : '0';
  $('song-note').textContent = busy ? 'Making the music…' : `${s ? `${Math.floor(s.at)} of ${Math.round(s.of)} seconds` : 'Not playing'}${made ? `. ${made}` : ''}`;
  if (on) tick = setTimeout(showSong, 200);
}
$('song-play').addEventListener('click', play);
$('under').addEventListener('click', play);
$('song-restart').addEventListener('click', () => { restartMusic(); showSong(); });
$('song-stop').addEventListener('click', () => { stopMusic(); showSong(); });
$('song-loop').addEventListener('click', () => { view.loop = !view.loop; setLoop(view.loop); showLoop(); remember(); });
const showLoop = () => { $('song-loop').textContent = `Loop: ${view.loop ? 'on' : 'off'}`; $('song-loop').setAttribute('aria-pressed', view.loop); };

// ---- My choices ----
function drawReport() {
  const list = [...events.keys()].map(choice), done = list.filter((c) => c.final).length;
  $('count').textContent = `${done} of ${list.length} sounds and tunes chosen. Other ones wanted: ${list.filter((c) => c.more).length}.`;
  $('text').textContent = report([{ name: 'Music', items: world.music }, ...world.effects]);
  $('copied').textContent = '';
  $('copy').disabled = list.every(isEmpty);
}
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('text').textContent); $('copied').textContent = 'Copied'; } catch {
    getSelection().selectAllChildren($('text'));
    $('copied').textContent = 'Marked below: copy it from there';
  }
});

// ---- Around it ----
$('worlds').innerHTML = WORLDS.map((w) => `<button type="button" aria-current="${w === world}"${w.later ? ' disabled' : ''}>${esc(w.name)}${w.later ? ', later' : ''}</button>`).join('');
function show(tab) {
  view.tab = tab;
  hush();
  document.querySelectorAll('main > section').forEach((s) => (s.hidden = s.id !== tab));
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === tab));
  if (tab === 'report') drawReport();
  if (tab === 'sounds') drawSounds();
  if (tab === 'music') drawTunes();
}
$('tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { show(b.dataset.tab); remember(); } });
$('stop').addEventListener('click', () => { hush(); stopMusic(); showSong(); });
$('mute').addEventListener('click', () => { level.mute = !level.mute; showMute(); setLevels(); remember(); });
const showMute = () => { $('mute').setAttribute('aria-pressed', level.mute); $('mute').textContent = level.mute ? 'Muted' : 'Mute'; };
$('show-levels').addEventListener('click', () => { const on = $('levels').hidden; $('levels').hidden = !on; $('show-levels').setAttribute('aria-expanded', on); });
['master', 'effects', 'music'].forEach((n) => { const r = $(`v-${n}`); r.value = level[n]; r.addEventListener('input', () => { level[n] = +r.value; setLevels(); remember(); }); });
showMute();
showLoop();
showSong();
show(['sounds', 'encounters', 'music', 'report'].includes(view.tab) ? view.tab : 'sounds');
connect((t) => ($('saved').textContent = t), () => { if (!document.activeElement?.matches('textarea')) ({ report: drawReport, music: drawTunes }[view.tab] || drawSounds)(); });
