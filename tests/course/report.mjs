// Reads the runs of play.mjs from a folder and measures them.   node tests/course/report.mjs <folder> [out.json]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const [dir, out] = process.argv.slice(2);
const runs = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).filter(Boolean).map((t) => JSON.parse(t));
const med = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; }, pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const kind = (id) => (/^wb3/.test(id) ? 'world boss' : /^cp3/.test(id) ? 'checkpoint boss' : /^verbs:/.test(id) ? 'verbs' : /^words:/.test(id) ? 'words' : /^mix:/.test(id) ? 'meeting' : /^ta-/.test(id) ? 'time attack' : /^tb-/.test(id) ? 'throwback' : /^say:/.test(id) ? 'say' : 'grammar');
const all = runs.flatMap((r) => r.sessions.map((s) => ({ ...s, run: r.run, who: r.run[0] })));
const row = (list) => {
  const firsts = list.filter((s) => s.tries === 1), q = list.reduce((n, s) => n + s.first, 0);
  return { sessions: list.length, minutes: +(med(list.filter((s) => s.won).map((s) => s.time)) / 60).toFixed(1), right: 100 - pct(list.reduce((n, s) => n + s.miss, 0), q), lost: pct(list.filter((s) => !s.won).length, list.length), lostFirst: pct(firsts.filter((s) => !s.won).length, firsts.length), late: pct(list.filter((s) => s.late).length, list.length), toSpanish: pct(list.reduce((n, s) => n + s.en2es, 0), list.reduce((n, s) => n + s.n, 0)), row: med(list.map((s) => s.row)), rowMost: Math.max(...list.map((s) => s.row)), tiles12: pct(list.reduce((n, s) => n + s.tiles.filter((t) => t > 12).length, 0), list.reduce((n, s) => n + s.n, 0)), tiles: med(list.flatMap((s) => s.tiles)) };
};
const by = (f, list = all) => Object.fromEntries([...Map.groupBy(list, f)].map(([k, l]) => [k, row(l)]));
const result = {
  runs: runs.length, sessions: all.length, questions: all.reduce((n, s) => n + s.n, 0), stuck: runs.flatMap((r) => r.stuck.map((id) => `${r.run} ${id}`)),
  kinds: by((s) => kind(s.id)), profiles: by((s) => `${s.who} ${kind(s.id)}`), lessons: by((s) => s.id), regions: by((s) => s.run.split('-')[1]),
  worlds: Object.fromEntries(Object.keys(runs[0].coinsAt).map((w) => [w, Object.fromEntries('ABCD'.split('').map((p) => { const l = runs.filter((r) => r.run[0] === p).map((r) => r.coinsAt[w]); return [p, { minutes: Math.round(med(l.map((x) => x.time)) / 60), questions: med(l.map((x) => x.asked)), coins: med(l.map((x) => x.coins)), bought: med(l.map((x) => x.bought)) }]; }))])),
};
// The words: how often each is met, over all runs that met it.
const words = new Map();
for (const r of runs) for (const [w, first, n, sentences, bosses, lessons, last, review] of r.words) {
  const x = words.get(w) || words.set(w, { runs: 0, first: {}, n: [], sentences: [], bosses: [], lessons: [], last: {}, review: [], roads: new Set() }).get(w);
  x.runs++; x.first[first] = (x.first[first] || 0) + 1; x.n.push(n); x.sentences.push(sentences); x.bosses.push(bosses); x.lessons.push(lessons); x.last[last] = (x.last[last] || 0) + 1; x.review.push(review); x.roads.add(r.run[0]);
}
const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0][0];
result.words = Object.fromEntries([...words].map(([w, x]) => [w, { runs: x.runs, first: top(x.first), alsoFirst: Object.keys(x.first).filter((k) => k !== top(x.first)), met: med(x.n), sentences: med(x.sentences), bosses: med(x.bosses), lessons: med(x.lessons), last: top(x.last), review: med(x.review.map((v) => (v < 0 ? 9999 : v))) }]));
// Sentences: answered right three times or more in one session, or asked in three sessions of different lessons in a row.
const thrice = new Map(), nearby = new Map();
for (const r of runs) {
  const byS = Map.groupBy(r.log, (l) => l[0]), where = new Map();
  let at = 0, lastId = '';
  for (const [n, l] of byS) {
    const id = r.sessions[n].id; if (id !== lastId) at++, (lastId = id);
    const good = {}; l.forEach(([, i, miss]) => miss || (good[i] = (good[i] || 0) + 1));
    Object.entries(good).forEach(([i, c]) => c > 2 && thrice.set(i, (thrice.get(i) || 0) + 1));
    for (const i of new Set(l.map((x) => x[1]))) { const w = where.get(i) || []; if (w.at(-1) !== at) w.push(at); where.set(i, w); if (w.length > 2 && w.at(-3) === at - 2) nearby.set(i, (nearby.get(i) || 0) + 1); }
  }
}
result.thrice = Object.fromEntries(thrice); result.nearby = Object.fromEntries([...nearby].sort((a, b) => b[1] - a[1]));
if (out) writeFileSync(out, JSON.stringify(result));
console.table(result.kinds); console.table(result.worlds.w1 && Object.fromEntries(Object.entries(result.worlds).map(([w, p]) => [w, Object.fromEntries(Object.entries(p).map(([k, x]) => [k, `${x.minutes} min, ${x.questions} q, ${x.coins} c, ${x.bought} b`]))])));
console.log('stuck', result.stuck.length, result.stuck.slice(0, 20)); console.log('three times right in a session', thrice.size, 'three lessons in a row', nearby.size);
