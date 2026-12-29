// Every encounter on the pirate ship, with the right and the wrong answer, as whole scenes. The order of things is that of _pirate-demo/meetings.js.
// w is the world (stage.js), h the hero.
import { data, ease, lerp, ready } from './stage.js';
const REACH = 46; // how far before an enemy one stands to hit it with the sword
const GOBY = ['goby', 'goby-orange', 'goby-purple', 'goby-blue', 'goby-green'], LANTERN = ['lantern', 'lantern-spotted', 'lantern-purple', 'lantern-blue', 'lantern-rust'], BOMBER = ['bomber', 'bomber-green', 'bomber-blue', 'bomber-purple'];
const any = (l) => l[Math.floor(Math.random() * l.length)], two = (l) => { const a = any(l); return [a, any(l.filter((x) => x !== a))]; };
async function cut(w, h, e, slash, last) { // the blow lands with the fourth picture; gone: when the enemy has crumbled
  await w.play(h, slash, 3); w.fx('spark', e.x - 10, -40, { layer: 2 }); if (e.d.w > 230) w.shake = 0.4;
  const gone = last ? w.vanish(e) : w.play(e, 'hit').then(() => e.set(last === false ? 'stuck' : 'idle'));
  await w.rest(h); h.set('ready'); return { gone };
}
const cheer = (w, h) => w.play(h, 'cheer').then(() => h.set('idle'));
const won = async (w, h) => { await w.play(h, 'cheersword'); await w.sheathe(h); };
const fire = (w, x, y, o) => { w.fx('muzzle', x, y, { layer: 2, ...o }); w.shake = 0.35; };

const RIM = 14; // so far before the edge of a hole one hangs on it: the pictures are drawn for that
async function caught(w, h, x) { h.x = x; h.y = 0; h.under = undefined; w.shake = 0.5; w.fx('puff', x + RIM + 8, 2, { layer: 2 }); await w.play(h, 'edge'); h.set('hang'); await w.wait(1.4); }

export const SCENES = [
  { id: 'hole', name: 'Hole in the deck', say: ['Runs up, jumps over it', 'Jumps too short, hits the far edge, hangs there and pulls himself up'],
    set(w) { w.holes = [{ x0: 100, x1: 166, lip: 222 }]; },
    async right(w, h) { await w.go(h, 78); await w.jump(h, 194, 46); w.fx('puff', h.x, 2); await w.rest(h); h.set('idle'); },
    async wrong(w, h) {
      const edge = 166 - RIM; await w.go(h, 70); h.set('jump'); await w.wait(h.until(2)); const x = h.x; await w.over(0.24, (u) => { h.x = lerp(x, 120, u); h.y = -20 * Math.sin(u * Math.PI / 2); });
      h.set('fall'); h.under = 221; await w.over(0.24, (u) => { h.x = lerp(120, edge - 3, u); h.y = lerp(-20, 34, u * u); }); await caught(w, h, edge); await w.play(h, 'climb'); h.x += h.d.moves.climb.ends; h.set('idle');
    } },
  { id: 'small', name: 'Three little gobies', say: ['One cut for each', 'Misses, they bite and jump overboard'],
    set(w) { const c = two(GOBY); w.gobies = [0, 1, 2].map((i) => w.add('goby', 128 + i * 62, { look: c[i % 2], move: 'hop', t: i * 210 })); },
    async right(w, h) { await w.unsheathe(h); let c; for (const [n, g] of w.gobies.entries()) { await w.go(h, g.x - REACH, 'runsword'); c = await cut(w, h, g, ['slash1', 'slash2', 'slash1'][n], true); } await c.gone; await won(w, h); },
    async wrong(w, h) {
      await w.unsheathe(h); await w.play(h, 'miss'); h.set('ready');
      await Promise.all(w.gobies.map(async (g, i) => { await w.wait(i * 0.22); await w.go(g, h.x + 34 + i * 20, 'run'); await w.play(g, 'bite', 2); w.fx('spark', h.x + 10, -44); if (i < 2) h.set('dodgesword'); else await w.knocked(h, 34, 'hurt'); await w.rest(g); g.set('laugh'); }));
      await w.wait(0.7); await Promise.all(w.gobies.map(async (g, i) => { await w.wait(i * 0.2); await w.overboard(g, 1, 40); })); await w.up(h);
    } },
  { id: 'rope', name: 'Rope over the gap', say: ['Grabs it, swings, lets go, lands', 'Misses it, splash, climbs out soaked'],
    set(w) { w.holes = [{ x0: 70, x1: 226, lip: 238, sea: true }]; w.line = { from: [148, -232], long: 152, a: -0.5 }; w.ropes = [w.line]; w.sway = true; const go = async () => { while (w.sway) { const t = w.now; await w.over(0.1, () => { if (w.sway) w.line.a = -0.42 - 0.08 * Math.sin((w.now) * 2.4); }); if (t === w.now) return; } }; go(); },
    async right(w, h) {
      const r = w.line, end = () => [r.from[0] + Math.sin(r.a) * (r.long - 8), r.from[1] + Math.cos(r.a) * (r.long - 8)];
      const hold = (u = 1, from = [h.x, h.y]) => { h.x = from[0]; h.y = from[1]; const [a, b] = end(), n = h.hand(1); h.x = lerp(from[0], from[0] + a - n[0], u); h.y = lerp(from[1], from[1] + b - n[1], u); };
      await w.go(h, 50); h.set('grab'); await w.wait(h.until(2)); w.sway = false; const at = [h.x, h.y], a0 = r.a; h.layer = 2; await w.over(h.length() - h.until(2), (u) => { r.a = lerp(a0, -0.5, u); hold(ease(u), at); });
      h.set('swing'); await w.over(2.55, (u) => { r.a = -0.5 * Math.cos(u * Math.PI * 3); hold(); });
      h.set('letgo'); const x = h.x, y = h.y, fly = h.until(3); w.over(2.2, (u) => { r.a = 0.5 * Math.cos(u * 11) * (1 - u) - 0.42 * u; });
      await w.over(fly + 0.1, (u) => { h.x = lerp(x, 254, u); h.y = lerp(y, 0, u * u) - 22 * Math.sin(u * Math.PI); }); h.y = 0; h.layer = 1; w.fx('puff', h.x, 2); await w.rest(h); await cheer(w, h);
    },
    async wrong(w, h) {
      await w.go(h, 50); h.set('grab'); await w.wait(h.until(2)); const x = h.x; await w.over(0.3, (u) => { h.x = lerp(x, 100, u); h.y = -20 * Math.sin(u * Math.PI / 2); });
      h.set('fall'); h.under = 237; await w.over(0.5, (u) => { h.x = lerp(100, 128, u); h.y = lerp(-20, 160, u * u); }); w.fx('splash', 128, 22, { layer: 2 }); w.fx('splash', 114, 25, { layer: 2 }); w.fx('splash', 143, 25, { layer: 2 }); await w.wait(1); h.under = undefined;
      h.x = 226 - RIM; h.y = 0; w.fx('splash', h.x - 4, 26, { layer: 2 }); await w.play(h, 'climbsea'); h.x += h.d.moves.climbsea.ends;
      h.set('soaked'); for (let i = 0; i < 9; i++) { const p = w.prop('drop', h.x - 22 + ((i * 17) % 44), -50 + ((i * 23) % 34)); w.over(0.4, (u) => (p.y += 3.5 * u)).then(() => w.drop(p)); await w.wait(0.1); } await w.rest(h); h.set('idle');
    } },
  { id: 'duel', name: 'Duel with the captain', say: ['Pistol in the left hand, cutlass in the right: shoots his hat off, he jumps into the sea', 'The captain shoots first and runs away'],
    set(w) { w.cap = w.add('captain', 208); },
    async right(w, h) {
      const c = w.cap; await w.wait(0.5); await w.play(h, 'draw'); h.set('aim'); await w.wait(0.22); h.set('shoot'); await w.wait(h.until(1)); const m = h.hand(1); fire(w, m[0] + 18, m[1] - 5);
      await w.wait(0.05); const hat = w.prop('hat-captain', c.x, -118); w.fly(hat, [c.x + 150, 90], 1.3, 70, 1.5).then(() => w.drop(hat)); await w.play(c, 'hatoff'); c.set('handsup'); await w.rest(h); h.set('aim'); await w.wait(0.7);
      h.set('holster'); h.armed = true; await w.go(c, c.x + 34, 'runbald', 1.7); const out = w.overboard(c, 1, 34); await w.rest(h); h.set('ready'); await out; await won(w, h);
    },
    async wrong(w, h) {
      const c = w.cap; await w.wait(0.4); await w.play(c, 'draw'); c.set('aim'); await w.wait(0.15); c.set('shoot'); await w.wait(c.until(1)); fire(w, c.x - 78, -60, { back: true }); w.wait(c.length() - 0.05).then(() => c.set('laugh'));
      await w.wait(0.06); w.fx('spark', h.x + 8, -48); await w.knocked(h, 30); await w.wait(1.2); await w.go(c, c.x + 210, 'run', 2.2); c.hidden = true; await w.up(h); await w.wait(0.4);
    } },
  { id: 'barrels', name: 'Rolling barrels', say: ['Jumps over three, cuts the goby down', 'The barrels bowl you over'],
    set(w) { w.gob = w.add('goby', 262, { look: any(GOBY) }); w.kegs = [[178, 0], [212, 0], [195, -28]].map(([x, y]) => w.prop('barrel', x, y, { rate: 0 })); },
    async kick(w) { await w.play(w.gob, 'kick', 2); w.fx('spark', w.gob.x - 26, -14); w.rest(w.gob).then(() => w.gob.set('laugh')); w.kegs[2].y = 0; },
    roll(w, k, far, v, bump) { k.rate = -1.9; const x = k.x; return w.over(far / v, (u) => { k.x = x - far * u; k.y = bump ? bump(k.x) : 0; }).then(() => w.drop(k)); },
    async right(w, h) {
      const v = 210; h.set('idle'); await w.wait(0.3); await this.kick(w); const rise = h.until(2, 'jump') + (h.until(7, 'jump') - h.until(2, 'jump')) / 2;
      for (const k of w.kegs) { this.roll(w, k, 420, v); const wait = (k.x - h.x) / v - rise; if (wait > 0) await w.wait(wait); await w.jump(h, h.x, 48); w.fx('puff', h.x, 2); await w.wait(0.07); h.set('idle'); }
      await w.unsheathe(h); await w.go(h, w.gob.x - REACH, 'runsword'); await (await cut(w, h, w.gob, 'slash1', true)).gone; await won(w, h);
    },
    async wrong(w, h) {
      const v = 210; await w.wait(0.3); await this.kick(w); const [a, b, c] = w.kegs, over = (x) => -24 * Math.max(0, 1 - Math.abs(x - h.x + 6) / 44);
      this.roll(w, a, 420, v, (x) => (x < 20 ? over(x) : 0)); await w.wait((a.x - h.x - 24) / v); w.fx('spark', h.x + 16, -18); await w.knocked(h, 26);
      for (const k of [b, c]) { this.roll(w, k, 420, v, over); await w.wait((k.x - h.x - 20) / v); w.shake = 0.4; const y = h.y; await w.over(0.2, (u) => (h.y = y + 3 * Math.sin(u * Math.PI))); h.y = 0; await w.wait(0.25); }
      w.gob.set('laugh'); await w.wait(0.7); await w.overboard(w.gob, 1, 40); await w.up(h);
    } },
  { id: 'middle', name: 'Fish corsair', say: ['Goes up to him, blocks the blow, two cuts', 'Goes up to him, but the block comes too late'],
    set(w) { w.fish = w.add('corsair', 176); },
    async meet(w, h) { const f = w.fish; await w.unsheathe(h); await w.go(h, f.x - 72, 'runsword'); h.set('ready'); await w.play(f, 'lift'); f.set('lifted'); await w.wait(0.35); f.set('blow'); },
    async right(w, h) {
      const f = w.fish; await this.meet(w, h); h.set('parry'); await w.wait(f.until(2)); w.fx('spark', h.x + 34, -50, { layer: 2 }); w.shake = 0.35;
      f.set('parried'); const x = f.x; await w.over(0.3, (u) => (f.x = x + 16 * u)); await w.rest(h); await w.go(h, f.x - REACH - 16, 'runsword'); await cut(w, h, f, 'slash1'); await (await cut(w, h, f, 'slash2', true)).gone; await won(w, h);
    },
    async wrong(w, h) {
      const f = w.fish; await this.meet(w, h); h.set('parrymiss'); await w.wait(f.until(2)); w.fx('spark', h.x + 14, -44, { layer: 2 }); w.rest(f).then(() => f.set('laugh')); await w.wait(0.1);
      await w.knocked(h, 44); await w.wait(1.1); await w.go(f, f.x + 30, 'run'); await w.overboard(f, 1); await w.up(h);
    } },
  { id: 'cannon', name: 'Cannon and rum', say: ['The bottle flies into the barrel, the cannon bursts at the back', 'Throws too far and gets the cannonball'],
    set(w) { w.gun = w.add('lantern', 246, { look: any(LANTERN) }); w.can = w.add('cannon', 176); },
    async bottle(w, h, to, up, secs) { h.set('bottle'); await w.wait(h.until(5)); const [x, y] = h.hand(0), b = w.prop('bottle', x, y - 6, { layer: 2 }); w.rest(h).then(() => { if (h.move === 'bottle') h.set('idle'); }); await w.fly(b, to, secs, up, 1.3); w.drop(b); },
    async right(w, h) {
      const g = w.gun, c = w.can; await w.wait(0.3); await this.bottle(w, h, [c.x - 45, -47], 34, 0.6); w.fx('puff', c.x - 50, -40, { layer: 2 }); c.set('shiver'); await w.wait(0.25); c.set('idle'); await w.wait(0.3); await w.play(g, 'light', 3); c.set('shiver'); w.rest(g).then(() => g.set('idle')); await w.wait(0.2); await w.play(h, 'duck'); h.set('ducked'); await w.wait(0.5);
      c.set('burst'); w.bang(c); g.set('sooty'); await w.wait(1.5); await w.vanish(g, 'collapse'); await cheer(w, h);
    },
    async wrong(w, h) {
      const g = w.gun, c = w.can; await w.wait(0.3); await this.bottle(w, h, [330, -4], 90, 0.95); w.fx('smash', 330, 0); g.set('laugh'); await w.wait(0.9); await w.play(g, 'light', 3); w.rest(g).then(() => g.set('laugh')); c.set('shiver'); await w.wait(0.55);
      c.set('fire'); await w.wait(c.until(1)); fire(w, c.x - 68, -46, { back: true }); w.shake = 0.8; w.rest(c).then(() => c.set('idle')); const b = w.prop('ball', c.x - 76, -46, { layer: 2 }); await w.fly(b, [h.x + 14, -44], 0.24, 0); w.fx('blast', h.x + 10, -40, { layer: 2 });
      w.fly(b, [h.x - 190, -70], 0.6, 20).then(() => w.drop(b)); await w.knocked(h, 18, 'blasted'); h.set('blasted'); h.t = 9999; await w.wait(0.9); await w.overboard(g, 1); await w.play(h, 'sootyup'); await w.play(h, 'sooty'); h.set('idle');
    } },
  { id: 'parrot', name: 'Parrot with your hat', say: ['Throws a cracker, catches the hat', 'Gets an egg on the head'],
    set(w) { w.box = w.prop('keg', 172, 0); w.bird = w.add('parrot', 330, { y: -150, move: 'fly', look: 'parrot' + any(['', '-light']) + (Math.random() < 1 / 30 ? '-hat' : '') }); w.hat = null; },
    async steal(w, h) { // comes down, takes the hat and sits down with it
      const b = w.bird, x = b.x; await w.over(0.75, (u) => { b.x = lerp(x, h.x + 8, u); b.y = lerp(-150, -92, ease(u)); }); h.set('robbed'); w.hat = w.prop(`hat-${w.hero}`, b.x, b.y + 1, { rate: 0 }); w.carry = true;
      const hold = () => { if (w.carry) { w.hat.x = b.x + (b.back ? 4 : -4); w.hat.y = b.y + 1; } }; w.hold = hold; b.set('hover'); await w.over(0.3, (u) => { b.y = -92 - 26 * u; hold(); }); b.back = true; b.set('fly'); await w.over(0.7, (u) => { b.x = lerp(h.x + 8, w.box.x, ease(u)); b.y = lerp(-118, -48, u * u); hold(); }); b.back = false; b.set('sit'); w.hat.x = b.x - 2; w.hat.y = -38; await w.rest(h);
    },
    async right(w, h) {
      const b = w.bird; await this.steal(w, h); h.set('cracker'); await w.wait(h.until(5)); const [x, y] = h.hand(0), c = w.prop('cracker', x, y - 4); await w.fly(c, [b.x - 14, -66], 0.45, 26); w.drop(c); b.set('squawk'); await w.rest(h); w.hat.rate = 1; const a = [w.hat.x, w.hat.y], up = data[w.hero].moves.catch, to = h.until(4, 'catch');
      b.set('flap'); w.over(1.5, (u) => { b.x = w.box.x + 190 * u; b.y = -48 - 170 * u; }).then(() => (b.hidden = true)); b.back = true; w.over(0.75 - to, () => {}).then(() => h.set('catch'));
      await w.over(0.75, (u) => { w.hat.x = lerp(a[0], h.x + 2, u); w.hat.y = lerp(a[1], -108, u) - 60 * Math.sin(u * Math.PI); }); w.drop(w.hat); await w.wait(up.ms.slice(4).reduce((p, q) => p + q, 0) / 1000); h.set('idle'); await w.wait(0.3);
    },
    async wrong(w, h) {
      const b = w.bird; await this.steal(w, h); h.set('bare'); w.carry = true; b.set('fly'); await w.over(0.7, (u) => { b.x = lerp(w.box.x, h.x + 4, ease(u)); b.y = lerp(-48, -138, ease(u)); w.hold(); }); b.set('hover'); const e = w.prop('egg', h.x + 4, -128); await w.wait(0.25); await w.over(0.26, (u) => (e.y = lerp(-128, -92, u * u))); w.drop(e);
      const s = w.fx('splat', h.x + 4, -84, { layer: 2 }); h.set('egged'); b.set('squawk'); b.y = -138; b.set('flap'); await w.wait(0.7); w.drop(s); w.carry = false; w.hat.rate = 1; w.fly(w.hat, [h.x + 24, -14], 0.55, 14).then(() => { w.hat.rate = 0; w.hat.t = 0; }); b.set('fly'); b.back = true; w.over(1.3, (u) => { b.x = h.x + 4 + 300 * u; b.y = -138 - 50 * u; }).then(() => (b.hidden = true)); await w.rest(h);
      await w.play(h, 'pickup', 3); w.drop(w.hat); await w.rest(h); h.set('idle'); await w.wait(0.3);
    } },
  { id: 'mermaid', name: 'Mermaid', say: ['Covers the ears, spin kick, overboard', 'Falls in love and gets bitten'],
    set(w) { w.fish = w.add('mermaid', 210, { hidden: true }); },
    async leap(w) { const m = w.fish; w.fx('splash', 250, -24, { layer: 0 }); m.hidden = false; m.layer = 0; m.set('leap'); await w.over(m.until(4), (u) => { m.x = lerp(230, 124, u); m.y = lerp(90, 0, u) - 100 * Math.sin(u * Math.PI); if (u > 0.45) m.layer = 1; }); m.y = 0; w.shake = 0.6; w.fx('puff', m.x + 60, 2); await w.rest(m); m.set('sing'); w.song = true; this.notes(w, m); },
    async notes(w, m) { let i = 0; while (w.song) { const n = w.prop(`note${1 + (i % 3)}`, m.x - 30, -58, { layer: 2 }), k = i++; w.over(1.3, (u) => { n.x = m.x - 30 - 104 * u; n.y = -58 - 10 * (k % 3) - 9 * Math.sin(u * 9 + k); }).then(() => w.drop(n)); await w.wait(0.24); } },
    async right(w, h) {
      const m = w.fish; await this.leap(w); h.set('ears'); await w.wait(1.9); w.song = false; await w.play(m, 'hush', 2); await w.go(h, m.x - 64, 'run'); h.set('kick'); await w.wait(h.until(5)); w.fx('spark', h.x + 44, -40, { layer: 2 }); w.shake = 0.8; m.set('kicked'); const x = m.x;
      // straight up, turning upright on the way, and down behind the rail
      const up = w.over(0.85, (u) => { m.x = x + 78 * ease(u); m.y = -262 * (1 - (1 - u) ** 2); }).then(async () => { m.layer = 0; await w.wait(0.12); let wet = 0; await w.over(0.72, (u) => { m.y = -262 + 500 * u * u; if (m.y > -178 + wet * 90 && wet < 3) { for (const i of [-18, 0, 18]) w.fx('splash', m.x + 30 + i * (1 + wet / 2), -24 + Math.abs(i) / 5, { layer: 0 }); wet++; w.shake = 0.4; } }); m.hidden = true; });
      await w.rest(h); h.set('look'); await up; await w.wait(0.3); await cheer(w, h);
    },
    async wrong(w, h) {
      const m = w.fish; await this.leap(w); h.set('love'); const hearts = async () => { for (let i = 0; h.move.startsWith('love'); i++) { const p = w.prop('heart', h.x + 10 + (i % 3) * 8, -92, { layer: 2 }); w.over(0.9, (u) => (p.y = -92 - 34 * u)).then(() => w.drop(p)); await w.wait(0.3); } }; hearts(); await w.wait(1); m.t = 0; await w.go(h, m.x - 56, 'lovewalk', 1.6); w.song = false; m.set('bite'); await w.wait(m.until(4)); w.fx('spark', h.x + 12, -46, { layer: 2 });
      w.rest(m).then(() => m.set('laugh')); await w.knocked(h, 40, 'hurt'); await w.wait(1.2); m.set('dive'); await w.wait(m.until(2)); await w.over(0.42, (u) => { m.y = -186 * (1 - (1 - u) ** 2); }); m.layer = 0;
      let wet = 0; await w.over(0.78, (u) => { m.y = -186 + 470 * u * u; if (u > 0.5 + wet * 0.2 && wet < 2) { for (const i of [-14, 0, 14]) w.fx('splash', m.x + 30 + i, -24 + Math.abs(i) / 4, { layer: 0 }); wet++; } }); m.hidden = true; await w.up(h);
    } },
  { id: 'chest', name: 'Chest with teeth', say: ['Jumps on the lid, stamps it shut, coin', 'Reaches in and gets bitten'],
    set(w) { w.box = w.add('chest', 150); },
    async right(w, h) {
      const c = w.box, top = -52; await w.play(c, 'open'); c.set('gape'); await w.wait(0.5); await w.go(h, 78); h.layer = 2; w.wait(h.until(6, 'jump')).then(() => { c.set('snap'); c.t = c.until(1) * 1000; }); await w.jump(h, c.x + 6, 78, { y: top }); w.shake = 0.6; w.fx('puff', c.x, 2); h.set('stomp');
      for (let i = 0; i < 6; i++) { await w.wait(h.length()); c.set('rattle'); w.shake = 0.3; w.fx('puff', c.x, 2); } c.set('beaten'); h.set('idle'); const p = w.prop('coin', c.x - 40, -30, { layer: 2 }); w.fly(p, [h.x + 34, -118], 0.7, 60).then(() => w.drop(p)); await w.wait(0.3); await cheer(w, h); await w.jump(h, c.x + 86, 20); h.layer = 1; await w.rest(h); h.set('idle');
    },
    async wrong(w, h) {
      const c = w.box; await w.wait(0.3); await w.go(h, c.x - 74, 'walk', 1.4); h.layer = 2; await w.play(h, 'reach'); await w.play(c, 'open'); c.set('snap'); await w.wait(c.until(2)); w.fx('spark', c.x - 34, -36, { layer: 2 }); c.set('chew'); h.set('bitten'); w.shake = 0.6; await w.wait(1.3); c.set('laugh'); h.layer = 1; await w.knocked(h, 40, 'hurt'); await w.wait(0.9); c.set('snap'); await w.rest(c); c.set('shut'); await w.up(h);
    } },
  { id: 'big', name: 'Hammerhead', say: ['Goes up to him, dodges the anchor, three cuts', 'Goes up to him, dodges too late'],
    set(w) { w.fish = w.add('hammerhead', 216); },
    async meet(w, h) { const f = w.fish; await w.unsheathe(h); await w.go(h, f.x - 100, 'runsword'); h.set('ready'); await w.play(f, 'lift'); f.set('lifted'); await w.wait(0.35); f.set('blow'); },
    slam(w) { const f = w.fish; w.shake = 1; w.fx('puff', f.x - 88, 4, { layer: 2 }); w.fx('puff', f.x - 60, 4, { layer: 2 }); },
    async right(w, h) {
      const f = w.fish; await this.meet(w, h); h.set('dodgesword'); const x = h.x; w.over(0.2, (u) => { h.x = x - 40 * ease(u); h.y = -10 * Math.sin(u * Math.PI); }); await w.wait(f.until(2)); this.slam(w); await w.rest(h); h.set('ready'); f.set('stuck'); await w.wait(0.25);
      await w.go(h, f.x - 78, 'runsword'); await cut(w, h, f, 'slash1', false); await cut(w, h, f, 'slash2', false); await (await cut(w, h, f, 'slash3', true)).gone; await won(w, h);
    },
    async wrong(w, h) {
      const f = w.fish; await this.meet(w, h); h.set('dodgemiss'); await w.wait(f.until(2)); this.slam(w); w.fx('spark', h.x + 14, -40, { layer: 2 }); w.rest(f).then(() => f.set('laugh')); await w.wait(0.12); await w.knocked(h, 70); await w.wait(1.3); await w.go(f, f.x + 20, 'run'); await w.overboard(f, 1, 20); await w.up(h);
    } },
  { id: 'bomber', name: 'Bomb fish', say: ['Pistol in the left hand, cutlass in the right: shoots the bomb, it blows up in his hands', 'He throws the bomb at you'],
    set(w) { w.fish = w.add('bomber', 190, { look: any(BOMBER), move: 'fuse' }); },
    async right(w, h) {
      const f = w.fish; await w.wait(0.4); await w.play(h, 'draw'); h.set('aim'); await w.wait(0.2); h.set('shoot'); await w.wait(h.until(1)); const m = h.hand(1); fire(w, m[0] + 18, m[1] - 5); w.fx('spark', f.x - 22, -38, { layer: 2 }); f.set('panic'); await w.rest(h); h.set('aim'); await w.wait(0.55);
      w.fx('boom', f.x - 14, -40, { layer: 2 }); w.shake = 1; f.set('blown'); await w.wait(0.35); h.set('holster'); w.rest(h).then(() => h.set('ready')); h.armed = true; await w.rest(f); await w.vanish(f, 'collapse'); await won(w, h);
    },
    async wrong(w, h) {
      const f = w.fish; await w.wait(0.5); f.set('throw'); await w.wait(f.until(5)); const b = w.prop('bomb', f.x - 34, -72, { layer: 2 }); w.rest(f).then(() => f.set('empty')); h.set('dodge'); await w.fly(b, [h.x + 20, -10], 0.65, 40, 1.2); w.drop(b); w.fx('boom', h.x + 14, -30, { layer: 2 }); w.shake = 1; await w.knocked(h, 24, 'blasted'); h.set('blasted'); h.t = 9999; await w.wait(1.2); await w.go(f, f.x + 24, 'runempty'); await w.overboard(f, 1); await w.play(h, 'sootyup'); await w.play(h, 'sooty'); h.set('idle');
    } },
  { id: 'clumsy', name: 'Clumsy hammerhead', say: ['Two cuts', 'Lucky break: he trips over himself'],
    set(w) { w.fish = w.add('clumsy', 230); },
    async right(w, h) { const f = w.fish; await w.unsheathe(h); await w.go(f, 124, 'charge'); f.set('idle'); await w.go(h, f.x - 66, 'runsword'); await cut(w, h, f, 'slash1'); await (await cut(w, h, f, 'slash2', true)).gone; await won(w, h); },
    async wrong(w, h) {
      const f = w.fish; await w.unsheathe(h); await w.play(h, 'miss'); h.set('ready'); await w.go(f, 122, 'charge'); f.set('fumble'); h.set('dodgesword'); w.rest(h).then(() => h.set('ready')); await w.wait(f.until(f.m.loses)); const flight = w.lost(f); await w.rest(f); const s = await flight;
      f.set('trip'); await w.rest(f); f.set('down'); w.shake = 0.7; w.fx('puff', f.x - 30, 2); await w.wait(0.9); w.crumble(s); await w.crumble(f); await won(w, h);
    } },
  { id: 'fishman', name: 'Plain fish-man', say: ['Two cuts', 'He hits you with the hook'],
    set(w) { w.fish = w.add('fishman', 180); },
    async right(w, h) { const f = w.fish; await w.unsheathe(h); await w.go(h, f.x - REACH, 'runsword'); await cut(w, h, f, 'slash1'); await (await cut(w, h, f, 'slash2', true)).gone; await won(w, h); },
    async wrong(w, h) { const f = w.fish; await w.unsheathe(h); await w.go(f, h.x + 52, 'run'); f.set('swing'); await w.wait(f.until(3)); w.fx('spark', h.x + 14, -42, { layer: 2 }); w.rest(f).then(() => f.set('cheeky')); await w.knocked(h, 36, 'hurt'); await w.wait(1.1); await w.go(f, f.x + 24, 'run'); await w.overboard(f, 1); await w.up(h); } },
];
export async function run(w, id, how) {
  const s = SCENES.find((x) => x.id === id), h = (w.h = w.add(w.hero, 0)); s.set(w);
  const left = 62, reach = w.wide - 110; w.cam = -left; w.aim = () => (h.x < -8 ? h.x - 92 : Math.max(-left, h.x - reach)); // who has been knocked over is seen whole
  await ready(...new Set(w.things.map((a) => a.look || 'props'))); await w.wait(0.35); await s[how](w, h); await w.wait(1);
}
