// Skull Island: the king of the ghost pirates fences. His great blow is met with one's own blade, and then his guard is open: a riposte.
// At the very end he goes for his pistol. Whoever strikes it out of his hand in time has won; whoever does not, is shot, and he tries again.
import { ease } from './pix.js';

export function kingFight(on) {
  const { over, wait, hear, burst, dodges, bonus, bite, hurt, shout, green } = on, g = () => on.game(), m = () => g().boss.m;
  // test: one can meet it. Gives whether one did.
  async function swing(test, quick = 1) {
    const st = m(), k = g().k, draw = (u) => (st.swing = Math.max(0.01, u * 0.42));
    hear('ghost-king', { up: 1.25 });
    const met = test ? await dodges('clash', 'Parry!', 1.05 / quick, draw) : (await over(0.42, draw), false);
    hear('claw', { up: 0.75 });
    if (met) {
      Object.assign(k, { pose: 'cut', side: 1, u: 0 });
      await over(0.1, (u) => { st.swing = 0.42 + u * 0.1; k.u = u * 0.45; });
      const [x, y] = [on.wide() / 2 + 8, k.y - 92 * k.s];
      hear('clash'); on.shake(0.9); on.still(0.09); on.flash(0.35); burst(x, y, 20, green ? on.greens() : [], 150);
      navigator.vibrate?.(30);
      await over(0.26, (u) => { const e = ease(u); st.swing = 0.52 * (1 - e); st.open = e; k.u = 0.45 + u * 0.55; });
      k.pose = 'idle'; k.u = 0; st.swing = 0;
      return true;
    }
    let hit = null;
    await over(0.6, (v) => { const u = 0.42 + v * 0.58; st.swing = u < 1 ? u : 0; if (u > 0.55 && !hit) { hit = hurt(test); on.shake(1); } });
    await hit;
    return false;
  }
  const close = () => { const st = m(), was = st.open || 0; if (was) over(0.25, (u) => (st.open = was * (1 - ease(u)))); };
  const marks = (list) => list.map(([head, x, y]) => ({ at: () => { const P = on.at(); return head ? [P.head[0] + x * P.big * P.S, P.head[1] + y * P.big * P.S] : P.at(x, y); }, cut: (at, side) => bite(at, side, !!head, true) }));
  // the sentence is right: once or twice he strikes, and then it is one's own turn
  async function answered(list) {
    const last = g().beaten + 1 >= g().of, times = g().turns % 2 ? 1 : 2;
    let met = true;
    for (let i = 0; i < times && met; i++) { if (i) { close(); await wait(0.12); } met = await swing(true, i ? 1.25 : 1); if (!g().hearts) return on.end(false); }
    g().beaten++; m().worn = (g().beaten - on.before()) / (g().of - on.before()); on.hud();
    if (met) {
      const many = Math.max(2, Math.min(7, Math.round(g().left))), got = await bonus(marks(Array.from({ length: many }, (_, i) => list[(g().beaten * 2 + i) % list.length])), 'Riposte!');
      if (got === many) { on.flash(0.6); on.points(25); }
      if (got) shout(got === many ? `Perfect! +${got * 25 + 25}` : `+${got * 25}`, on.at().at(0, -120), 'is-good');
      close();
    }
    if (last) return pistol(list);
    await wait(0.45);
    on.next();
  }
  async function pistol(list) {
    const st = m(), game = g();
    game.words.forEach((w) => w.el.remove());
    document.getElementById('en').textContent = 'He goes for his pistol!';
    await wait(0.3);
    hear('ghost-king', { up: 0.9 });
    await over(0.5, (u) => { st.roar = Math.sin(u * Math.PI); });
    for (let go = 0; ; go++) {
      hear('ready');
      const many = 4, secs = (on.calm ? 7 : 3.6) + Math.min(2, go) * 0.7;
      game.all = game.left = secs;
      let ended = false;
      const up = over(secs + 1, () => { if (!ended) st.draw = ease(Math.min(1, 1 - game.left / secs)); });
      const got = await bonus(marks(Array.from({ length: many }, (_, i) => list[(go * 4 + i + 1) % list.length])), go ? 'Again!' : 'Quick!', 2);
      ended = true; void up;
      if (got === many) { // it flies out of his hand
        const from = st.draw || 0;
        hear('clash', { up: 1.2 }); on.flash(0.7); on.shake(0.8);
        await over(0.35, (u) => { st.draw = from * (1 - ease(u)); st.open = ease(u); });
        shout('Disarmed!', on.at().at(0, -120), 'is-good');
        await wait(0.3);
        return on.slain();
      }
      const from = st.draw || 0;
      await over(0.2, (u) => (st.draw = from + (1 - from) * ease(u)));
      hear('pistol'); on.flash(0.8); on.shake(1);
      { const [x, y] = on.at().at(40, -150); burst(x, y, 18, on.greens(), 140); }
      await hurt(true);
      if (!game.hearts) return on.end(false);
      await over(0.4, (u) => (st.draw = 1 - ease(u)));
    }
  }
  return { swing, answered };
}
