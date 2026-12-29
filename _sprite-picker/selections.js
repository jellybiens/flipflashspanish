// What the owner has chosen. One record for each figure, saved on the device and, where the page has it, in its database:
// { final: 'B', fav: ['A'], no: ['C'], notes: { B: 'longer fins' }, more: true, wish: 'more like the demo' }
const KEY = 'flipflash-sprite-picker:choices', LATER = 'flipflash-sprite-picker:unsent';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const all = read(KEY, {}), unsent = new Set(read(LATER, []));
let db = null, kept = write(KEY, all), tell = () => {}, timer = 0, sending = false;

export const choice = (id) => ({ final: null, fav: [], no: [], notes: {}, more: false, wish: '', ...all[id] });
export const isEmpty = (c) => !c.final && !c.fav.length && !c.no.length && !Object.keys(c.notes).length && !c.more && !c.wish;
export function save(id, change) {
  all[id] = { ...choice(id), ...change };
  unsent.add(id);
  store();
  clearTimeout(timer);
  timer = setTimeout(send, 500);
}
const store = () => { kept = write(KEY, all); write(LATER, [...unsent]); tell(status()); };
const status = () => (db ? (unsent.size ? 'Saving…' : 'All choices saved') : kept ? 'Saved on this device' : 'Not saved: copy the report before you leave');
async function send() {
  if (!db || sending) return;
  sending = true;
  for (const id of [...unsent]) {
    const what = JSON.stringify(all[id]);
    try { await db.doc(`choices/${id}`).set(JSON.parse(what)); } catch { sending = false; timer = setTimeout(send, 5000); return tell('Not saved yet, trying again'); }
    if (JSON.stringify(all[id]) === what) unsent.delete(id);
  }
  sending = false;
  store();
  if (unsent.size) send();
}
// The database, when the page has one. What was changed here and not sent yet goes before what is there.
export async function connect(onStatus, onLoaded) {
  tell = onStatus;
  tell(status());
  try {
    const found = await window.claude?.use('db');
    if (!found) return;
    const snap = await found.collection('choices').limit(500).get();
    snap.docs.forEach((d) => { if (!unsent.has(d.id)) all[d.id] = d.data(); });
    db = found;
    store();
    onLoaded();
    send();
  } catch { tell(status()); }
}

export function report(figures) {
  const out = ['PIRATE FIGURES, MY CHOICES', ''];
  for (const f of figures) {
    const c = choice(f.id);
    if (isEmpty(c)) continue;
    out.push(`${f.name}:`);
    if (c.final) out.push(`  Use: ${c.final}`);
    if (c.fav.length) out.push(`  Like: ${c.fav.join(', ')}`);
    if (c.no.length) out.push(`  No: ${c.no.join(', ')}`);
    Object.entries(c.notes).forEach(([v, t]) => out.push(`  Note on ${v}: ${t}`));
    if (c.wish) out.push(`  About all of them: ${c.wish}`);
    if (c.more) out.push('  New ones, please');
    out.push('');
  }
  return out.length > 2 ? out.join('\n') : 'Nothing chosen yet.';
}
