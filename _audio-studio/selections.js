// What the owner has chosen. One record for each event, saved on the device and, where the page has it, in its database:
// { final: '02', fav: ['01'], no: ['03'], notes: { '02': 'heavier' }, more: true, wish: 'like a real sword' }
const KEY = 'flipflash-audio-studio:choices', LATER = 'flipflash-audio-studio:unsent';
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

export function report(groups) {
  const out = ['FLIP FLASH AUDIO STUDIO', 'Medieval Kingdom, Adventure tests: sound effects', ''];
  let n = 0;
  for (const g of groups) {
    const lines = [];
    for (const it of g.items) {
      const c = choice(it.id), name = (no) => `${it.id}-${no} (${it.v[no - 1]?.[0]})`;
      if (isEmpty(c)) continue;
      n++;
      lines.push(`${it.name}:`);
      if (c.final) lines.push(`  Final: ${name(c.final)}`);
      if (c.fav.length) lines.push(`  Favourites: ${c.fav.map(name).join(', ')}`);
      Object.entries(c.notes).forEach(([no, t]) => lines.push(`  Change ${name(no)}: ${t}`));
      if (c.no.length) lines.push(`  Rejected: ${c.no.map(name).join(', ')}`);
      if (c.more || c.wish) lines.push(`  New ones, please${c.wish ? `: ${c.wish}` : ''}`);
    }
    if (lines.length) out.push(g.name.toUpperCase(), ...lines, '');
  }
  return n ? out.join('\n') : 'Nothing chosen yet.';
}
