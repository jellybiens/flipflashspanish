// Picks the background and the encounter, and keeps what the owner says about each pair: { ok, note } under "background/encounter",
// on the device and in the page's database (collection notes, one record for each background). Never change the ids.
const PLACES = [['verbs:5', 'Beach village'], ['words:possessives', 'Harbour jetty'], ['pres-stem', 'Ship by the town'], ['words:home', 'Lagoon'], ['words:relatives', 'Ship by the lagoon'], ['cut:2a', 'Ship by sand islands'],
  ['verbs:6', 'Ship by the lighthouse'], ['verbs:7', 'Cliffs'], ['mix:2a', 'Ship by the cliffs'], ['words:colours', 'Shipwreck'], ['prog-irr', 'Ruins'], ['words:animals', 'Ship by the ruins'],
  ['words:demonstratives', 'Treasure island'], ['words:size', 'Ship by treasure island'], ['cp3:w2', 'Skull fortress'], ['mix:2b', 'Kraken waters']];
const WANTS = [['hole', 'Hole in the ground'], ['rope', 'Rope swing'], ['small', 'Three small fish'], ['fishman', 'Fish-man'], ['barrels', 'Rolling barrels'], ['middle', 'Fish corsair'], ['clumsy', 'Clumsy hammerhead'],
  ['big', 'Big hammerhead'], ['chest', 'Chest with teeth'], ['bomber', 'Bomb fish'], ['cannon', 'Cannon'], ['parrot', 'Parrot'], ['mermaid', 'Mermaid'], ['duel', 'Captain with a pistol']];
const SAY = { approach: 'Something is coming…', wait: 'Tap an answer below, or answer in the game yourself', ready: 'Your move: use the buttons in the game', win: 'Done, and on we go', fail: 'Wrong answer', cheer: 'End of the lesson', collapse: 'Out of hearts', over: 'It starts again in a moment' };
const KEY = 'flipflash-pirate-tester:1', $ = (id) => document.getElementById(id), game = $('game');
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const kept = read(), marks = kept.marks || {}, now = { place: PLACES[0][0], want: WANTS[0][0], who: 'man', ...kept.now };
const nameOf = (list, id) => list.find(([k]) => k === id)[1], key = () => `${now.place}/${now.want}`;
let db = null, up = false;
const store = () => { try { localStorage.setItem(KEY, JSON.stringify({ marks, now })); } catch { /* then only the database has it */ } };
const send = (what) => game.contentWindow.postMessage({ to: 'pirate-tester', ...what }, '*');
const play = () => { store(); show(); if (up) send({ type: 'play', ...now }); };

for (const [id, list] of [['place', PLACES], ['want', WANTS]]) {
  $(id).append(...list.map(([v, t]) => new Option(t, v)));
  $(id).onchange = () => { now[id] = $(id).value; play(); };
}
document.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => {
  const [id, d] = b.dataset.step.split(','), list = id === 'place' ? PLACES : WANTS, i = list.findIndex(([k]) => k === now[id]);
  now[id] = list[(i + +d + list.length) % list.length][0];
  play();
}));
function show() {
  const m = marks[key()] || {};
  $('place').value = now.place;
  $('want').value = now.want;
  $('good').setAttribute('aria-pressed', !!m.ok);
  $('note').setAttribute('aria-pressed', !!m.note);
  $('who').textContent = now.who === 'man' ? 'Woman' : 'Man';
}
function mark(change) {
  const place = now.place;
  marks[key()] = { ...marks[key()], ...change };
  store();
  show();
  keep(place);
}
async function keep(place) {
  if (!db) return;
  const of = Object.fromEntries(Object.entries(marks).filter(([k]) => k.startsWith(`${place}/`)).map(([k, v]) => [k.slice(place.length + 1), { ok: !!v.ok, note: v.note || '' }]));
  try { await db.doc(`notes/${place.replace(':', '-')}`).set({ place, of }); } catch { $('say').textContent = 'Saved on this device only for now'; }
}
$('right').onclick = () => send({ type: 'answer', right: true });
$('wrong').onclick = () => send({ type: 'answer', right: false });
$('who').onclick = () => { now.who = now.who === 'man' ? 'woman' : 'man'; play(); };
$('good').onclick = () => mark({ ok: !marks[key()]?.ok });
$('note').onclick = () => {
  $('about').textContent = `${nameOf(WANTS, now.want)}, ${nameOf(PLACES, now.place).toLowerCase()}`;
  $('text').value = marks[key()]?.note || '';
  $('notes').returnValue = '';
  $('notes').showModal();
};
$('notes').onclose = () => { if ($('notes').returnValue === 'keep') { const note = $('text').value.trim(); mark(note ? { note, ok: false } : { note }); } };

function report() {
  const out = ['PIRATE ENCOUNTERS, MY NOTES', ''];
  for (const [p, place] of PLACES) {
    const lines = WANTS.filter(([w]) => marks[`${p}/${w}`]?.note).map(([w, t]) => `  ${t}: ${marks[`${p}/${w}`].note}`), good = WANTS.filter(([w]) => marks[`${p}/${w}`]?.ok).map(([, t]) => t);
    if (lines.length || good.length) out.push(`${place}:`, ...lines, ...(good.length ? [`  Good: ${good.length === WANTS.length ? 'all of them' : good.join(', ')}`] : []));
  }
  return out.length > 2 ? out.join('\n') : 'No notes yet.';
}
function grid() {
  const table = $('table'), head = document.createElement('thead'), body = document.createElement('tbody'), tr = head.insertRow();
  const th = (row, t) => { const e = document.createElement('th'); e.textContent = t; row.append(e); };
  th(tr, '');
  PLACES.forEach(([, t]) => th(tr, t));
  WANTS.forEach(([w, t]) => {
    const row = body.insertRow();
    th(row, t);
    PLACES.forEach(([p, place]) => {
      const m = marks[`${p}/${w}`] || {}, b = document.createElement('button');
      b.className = m.note ? 'no' : m.ok ? 'ok' : '';
      b.textContent = m.note ? '!' : m.ok ? '✓' : '';
      b.setAttribute('aria-label', `${t}, ${place}${m.note ? ', note' : m.ok ? ', good' : ''}`);
      b.onclick = () => { now.place = p; now.want = w; $('all').close(); play(); };
      row.insertCell().append(b);
    });
  });
  table.replaceChildren(head, body);
  const n = Object.values(marks).filter((m) => m.ok || m.note).length;
  $('count').textContent = `${n} of ${PLACES.length * WANTS.length} checked. Tap a square to play it.`;
  $('report').textContent = report();
}
$('grid').onclick = () => { grid(); $('all').showModal(); };
$('shut').onclick = () => $('all').close();
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(report()); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Select the text below and copy it'; }
  setTimeout(() => ($('copy').textContent = 'Copy my notes'), 2500);
};
addEventListener('message', ({ data, source }) => {
  if (source !== game.contentWindow || data?.from !== 'pirate-tester') return;
  if (data.type === 'ready') { up = true; play(); }
  if (data.type === 'state') $('say').textContent = data.asked ? 'Answering as soon as it stands still…' : SAY[data.state] || '';
  if (data.type === 'error') $('say').textContent = `Something broke: ${data.text}`;
});
show();
send({ type: "hello" }); // in case the game was there first
(async () => {
  try {
    db = (await window.claude?.use('db')) || null;
    if (!db) return;
    (await db.collection('notes').limit(100).get()).docs.forEach((d) => { const { place, of } = d.data(); Object.entries(of).forEach(([w, m]) => (marks[`${place}/${w}`] ??= m)); });
    show();
    PLACES.forEach(([p]) => { if (Object.keys(marks).some((k) => k.startsWith(`${p}/`))) keep(p); });
  } catch { db = null; }
})();
