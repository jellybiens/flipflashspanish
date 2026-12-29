// The page where the pirate figures are chosen. Choices are kept in selections.js, the pictures come from _sprites/make/pirate_picker.py.
import { choice, connect, report, save } from './selections.js';
import { FIGURES } from './versions.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const by = new Map(FIGURES.map((f) => [f.id, f]));
const open = new Set(); // notes that are open though still empty
const put = new Set(), shut = new Set(); // versions that had been turned down when the page opened are put away; and which of those lists are closed
const away = () => FIGURES.forEach((f) => { put.forEach((k) => k.startsWith(`${f.id}-`) && put.delete(k)); choice(f.id).no.forEach((v) => put.add(`${f.id}-${'ABCDEFGHIJ'.indexOf(v)}`)); shut.add(f.id); });
const ACTS = [['final', 'Use it'], ['fav', 'Like'], ['no', 'No'], ['note', 'Note']];

// All versions of a figure are shown at the same scale, as large as fits.
function scale(f) {
  const wide = f.v.some(([w]) => w > 200), room = wide ? Math.min(innerWidth - 60, 400) : Math.min((innerWidth - 44) / 2 - 28, 190);
  return Math.min(room / Math.max(...f.v.map((s) => s[0])), (wide ? 138 : 178) / Math.max(...f.v.map((s) => s[1])), 3);
}
function versionHtml(f, i) {
  const v = 'ABCDEFGHIJ'[i], [w, h] = f.v[i], c = choice(f.id), k = scale(f), key = `${f.id}-${v}`, on = { final: c.final === v, fav: c.fav.includes(v), no: c.no.includes(v), note: v in c.notes };
  return `<div class="v${on.final ? ' is-final' : ''}${on.no ? ' is-no' : ''}"><button type="button" class="pic" data-do="big" data-v="${v}" aria-label="${esc(f.name)} ${v}, see it large"><b>${v}</b>${i >= f.fresh ? '<i>New</i>' : ''}<img src="img/${key}.png" alt="" width="${Math.round(w * k)}" height="${Math.round(h * k)}"></button><div class="acts">` +
    ACTS.map(([a, say]) => `<button type="button" data-do="${a}" data-v="${v}" aria-pressed="${on[a]}" aria-label="${say}: ${esc(f.name)} ${v}">${say}</button>`).join('') + '</div>' +
    (on.note || open.has(key) ? `<label for="n-${key}">What about ${v}?<textarea id="n-${key}" data-note="${v}" placeholder="Bigger teeth, longer fins…">${esc(c.notes[v] || '')}</textarea></label>` : '') + '</div>';
}
function figureHtml(f) {
  const c = choice(f.id), wide = f.v.some(([w]) => w > 200), gone = order(f).filter((i) => put.has(`${f.id}-${i}`));
  return `<h2>${esc(f.name)}</h2>` + (f.demo ? `<p class="demo"><img src="img/${f.id}-demo.png" alt="" width="${f.demo[0]}" height="${f.demo[1]}">How it looked in our pirate demo</p>` : '') +
    `<div class="vs${wide ? ' wide' : ''}">${order(f).filter((i) => !put.has(`${f.id}-${i}`)).map((i) => versionHtml(f, i)).join('')}</div>${gone.length ? `<details${shut.has(f.id) ? '' : ' open'}><summary>Turned down before (${gone.length})</summary><div class="vs${wide ? ' wide' : ''}">${gone.map((i) => versionHtml(f, i)).join('')}</div></details>` : ''}<div class="all"><label for="w-${f.id}">Notes about all of them<textarea id="w-${f.id}" data-wish placeholder="Mix A and B, other colours, other weapon…">${esc(c.wish)}</textarea></label><button type="button" data-do="more" aria-pressed="${c.more}">Make me new ones</button></div>`;
}
// What is new comes first.
const order = (f) => { const all = f.v.map((_, i) => i), n = f.fresh ?? all.length; return [...all.slice(n), ...all.slice(0, n)]; };
const draw = (id) => ($(`f-${id}`).innerHTML = figureHtml(by.get(id)));
function sum() {
  FIGURES.forEach((f) => document.querySelector(`[data-to="${f.id}"]`).classList.toggle('done', !!choice(f.id).final));
  $('count').textContent = `${FIGURES.filter((f) => choice(f.id).final).length} of ${FIGURES.length} chosen.`;
  $('text').textContent = report(FIGURES);
  $('copied').textContent = '';
}
away();
$('crew').innerHTML = [['corsair', 'C'], ['goby', 'B'], ['man', 'A'], ['woman', 'H'], ['bomber', 'B']].map(([id, v]) => `<img src="img/${id}-${v}.png" alt="" style="--w:${by.get(id).v['ABCDEFGHIJ'.indexOf(v)][0]}">`).join('');
$('jump').innerHTML = FIGURES.map((f) => `<button type="button" data-to="${f.id}">${esc(f.name.split(/[,:]| with| or/)[0])}</button>`).join('');
$('list').innerHTML = FIGURES.map((f) => `<section class="fig" id="f-${f.id}">${figureHtml(f)}</section>`).join('');
sum();

$('jump').addEventListener('click', (e) => { const b = e.target.closest('[data-to]'); if (b) $(`f-${b.dataset.to}`).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const id = b.closest('.fig').id.slice(2), f = by.get(id), v = b.dataset.v, c = choice(id), act = b.dataset.do, key = `${id}-${v}`, without = (list) => list.filter((x) => x !== v);
  let focus = '';
  if (act === 'big') return enlarge(f, v);
  if (act === 'final') save(id, { final: c.final === v ? null : v, no: without(c.no) });
  if (act === 'fav') save(id, { fav: c.fav.includes(v) ? without(c.fav) : [...c.fav, v].sort(), no: without(c.no) });
  if (act === 'no') save(id, c.no.includes(v) ? { no: without(c.no) } : { no: [...c.no, v].sort(), fav: without(c.fav), final: c.final === v ? null : c.final });
  if (act === 'note') { // what was written is only taken away by emptying it
    if (!c.notes[v] && open.has(key)) open.delete(key);
    else { open.add(key); focus = `n-${key}`; }
  }
  if (act === 'more') save(id, { more: !c.more });
  draw(id);
  sum();
  (focus ? $(focus) : $(`f-${id}`).querySelector(`[data-do="${act}"]${v ? `[data-v="${v}"]` : ''}`)).focus({ preventScroll: !focus });
});
$('list').addEventListener('input', (e) => {
  const id = e.target.closest('.fig').id.slice(2), text = e.target.value.trim(), v = e.target.dataset.note, notes = { ...choice(id).notes };
  if (!v) save(id, { wish: text });
  else {
    if (text) notes[v] = text;
    else delete notes[v];
    open.add(`${id}-${v}`);
    save(id, { notes });
    e.target.closest('.v').querySelector('[data-do="note"]').setAttribute('aria-pressed', !!text);
  }
  sum();
});
function enlarge(f, v) {
  const [w, h] = f.v['ABCDEFGHIJ'.indexOf(v)], k = Math.min((Math.min(innerWidth * 0.94, 900) - 48) / w, (innerHeight * 0.65) / h);
  Object.assign($('big-img'), { src: `img/${f.id}-${v}.png`, width: Math.round(w * k), height: Math.round(h * k), alt: `${f.name} ${v}` });
  $('big-name').textContent = `${f.name}, ${v}`;
  $('big').showModal();
}
$('big').addEventListener('click', (e) => { if (e.target === $('big') || e.target === $('close')) $('big').close(); });
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('text').textContent); $('copied').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('text')); $('copied').textContent = 'Marked above: copy it from there'; }
});
$('list').addEventListener('toggle', (e) => { const id = e.target.closest('.fig').id.slice(2); if (e.target.open) shut.delete(id); else shut.add(id); }, true);
connect((t) => ($('saved').textContent = t), () => { away(); if (!document.activeElement?.matches('textarea')) FIGURES.forEach((f) => draw(f.id)); sum(); });
