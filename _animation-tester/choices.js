// What the owner says about each animation. One record for each group, saved on the device and in the page's database:
// { ok: ['walk'], no: ['run'], notes: { run: 'faster' }, wish: 'about all of them' }
// After each round of changes the marks start again: ROUND goes up, and the notes of the round before are shown as read only.
const ROUND = 13, KEY = `flipflash-animation-tester:choices-${ROUND}`, LATER = `flipflash-animation-tester:unsent-${ROUND}`, LAST = `flipflash-animation-tester:choices-${ROUND - 1}`;
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const all = read(KEY, {}), unsent = new Set(read(LATER, []));
const last = read(LAST, {});
export const before = (id) => ({ notes: {}, wish: '', ...last[id] });
let db = null, kept = write(KEY, all), tell = () => {}, timer = 0, sending = false;

export const choice = (id) => ({ ok: [], no: [], notes: {}, wish: '', ...all[id] });
export function save(id, change) {
  all[id] = { ...choice(id), ...change };
  unsent.add(id);
  store();
  clearTimeout(timer);
  timer = setTimeout(send, 500);
}
const store = () => { kept = write(KEY, all); write(LATER, [...unsent]); tell(status()); };
const status = () => (db ? (unsent.size ? 'Saving…' : 'All notes saved') : kept ? 'Saved on this device' : 'Not saved: copy the report before you leave');
async function send() {
  if (!db || sending) return;
  sending = true;
  for (const id of [...unsent]) {
    const what = JSON.stringify(all[id]);
    try { await db.doc(`choices/${id}-${ROUND}`).set(JSON.parse(what)); } catch { sending = false; timer = setTimeout(send, 5000); return tell('Not saved yet, trying again'); }
    if (JSON.stringify(all[id]) === what) unsent.delete(id);
  }
  sending = false;
  store();
  if (unsent.size) send();
}
// What was changed here and not sent yet goes before what is in the database.
export async function connect(onStatus, onLoaded) {
  tell = onStatus;
  tell(status());
  try {
    const found = await window.claude?.use('db');
    if (!found) return;
    const snap = await found.collection('choices').limit(500).get();
    snap.docs.forEach((d) => { const [, id, round] = /^(.*?)(?:-(\d+))?$/.exec(d.id); if (+(round || 1) === ROUND) { if (!unsent.has(id)) all[id] = d.data(); } else if (+(round || 1) === ROUND - 1) last[id] = d.data(); });
    db = found;
    store();
    onLoaded();
    send();
  } catch { tell(status()); }
}
// items: [{ id, name }] of each group
export function report(groups) {
  const out = ['PIRATE ANIMATIONS, MY NOTES', ''], fresh = [];
  for (const g of groups) {
    const c = choice(g.id), name = (id) => g.items.find((i) => i.id === id)?.name || id, left = g.items.filter((i) => !c.ok.includes(i.id) && !c.no.includes(i.id) && !c.notes[i.id]).length;
    if (left === g.items.length && !c.wish) { fresh.push(g.name); continue; }
    out.push(`${g.name}:`);
    if (c.ok.length) out.push(c.ok.length === g.items.length ? '  Use all of them' : `  Use: ${c.ok.map(name).join(', ')}`);
    c.no.forEach((id) => out.push(`  Change: ${name(id)}${c.notes[id] ? `: ${c.notes[id]}` : ''}`));
    Object.entries(c.notes).forEach(([id, t]) => { if (!c.no.includes(id)) out.push(`  Note on ${name(id)}: ${t}`); });
    if (c.wish) out.push(`  About all of them: ${c.wish}`);
    if (left) out.push(`  Not judged yet: ${left}`);
    out.push('');
  }
  if (out.length === 2) return 'Nothing marked yet.';
  if (fresh.length) out.push(`Not looked at yet: ${fresh.join(', ')}`);
  return out.join('\n');
}
