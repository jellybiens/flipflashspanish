// What one does oneself after a right answer, the way the medieval lessons do it (arcade/actions.js): one button in the ground,
// where the words were, with a sign and a short call. It is grey for as long as one has to wait and green when the moment is
// there. Its hint stands where "Check" was. Only what is slashed is touched on the enemy itself, or cut with a pulled finger.
// The question is won already: a bad moment only says so, and it comes again, a little longer. Nobody is in a hurry.
import { CH_SIGNS } from '../src/features/adventure/arcade/challenges.js';

const sign = (...boxes) => boxes.map((b) => { const [x, y, w, h] = b.split(' '); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="currentColor"/>`; }).join('');
const SIGNS = {
  up: CH_SIGNS.up, shield: CH_SIGNS.swipe,
  grab: sign('2 4 2 6', '5 1 2 8', '8 0 2 8', '11 2 2 8', '2 9 11 4', '13 7 2 4', '4 13 8 3'),
  go: sign('0 6 9 4', '8 2 2 12', '10 4 2 8', '12 5 2 6', '14 7 2 2'),
  aim: sign('7 0 2 5', '7 11 2 5', '0 7 5 2', '11 7 5 2', '3 3 3 1', '3 3 1 3', '10 3 3 1', '12 3 1 3', '3 12 3 1', '3 10 1 3', '10 12 3 1', '12 10 1 3', '7 7 2 2'),
  throw: sign('9 1 5 5', '6 7 3 2', '3 9 3 2', '0 12 3 2', '6 2 2 2', '3 4 2 2', '12 8 2 2', '10 11 2 2'),
  ears: sign('4 2 8 11', '1 4 2 6', '13 4 2 6', '0 6 1 6', '15 6 1 6', '6 13 4 3'),
  kick: sign('3 0 5 8', '3 8 7 3', '3 11 11 3', '3 15 12 1', '14 5 2 2', '13 1 2 2'),
  stamp: sign('5 0 6 6', '3 6 10 2', '5 8 6 2', '7 10 2 1', '1 13 14 3'),
};
export function makeMoves({ W, over, hear, onScreen, calm, root, bank, hint }) {
  let live = [];
  const away = (b) => { live = live.filter((o) => o !== b); b.el.remove(); if (!live.length) hint(''); };
  const stopMoves = () => { [...live].forEach(away); };
  // every frame: where things are, and whether it is the moment
  function placeMoves() {
    live.forEach((b) => {
      if (b.at) { const [x, y] = onScreen(...b.at()); b.el.style.left = `${Math.max(9, Math.min(91, x))}%`; b.el.style.top = `${y}%`; }
      else { const r = bank.getBoundingClientRect(), l = root.getBoundingClientRect(); b.el.style.left = `${r.left - l.left + r.width / 2}px`; b.el.style.top = `${r.top - l.top + r.height / 2}px`; }
      if (b.ready) b.el.classList.toggle('is-now', (b.now = !!b.ready()));
    });
  }
  // a few words over the hero's head
  function say(text) {
    const el = document.createElement('p'), [x, y] = onScreen(W.h.x, -84);
    el.className = 'said'; el.textContent = text; el.style.left = `${Math.max(20, x)}%`; el.style.top = `${y}%`;
    root.append(el); setTimeout(() => el.remove(), 750);
  }
  // the button in the ground. hit: at the touch; up: when it is let go; ready(): whether it is the moment
  function button({ is, call, tip, hit, up, ready, fast }) {
    const el = document.createElement('button'), b = { el, ready, now: !ready };
    el.type = 'button'; el.className = `tap is-pad is-now${fast ? ' is-fast' : ''}`;
    el.innerHTML = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${SIGNS[is]}</svg><span></span>`; el.lastChild.textContent = call;
    let touched = -1e4;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); touched = performance.now(); try { el.setPointerCapture(e.pointerId); } catch { /* made by a check */ } hit(); });
    ['pointerup', 'pointercancel'].forEach((n) => el.addEventListener(n, () => up?.()));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('click', () => { if (performance.now() - touched < 700) return; hit(); if (up) setTimeout(up, 1800); }); // the keyboard
    root.append(el); live.push(b); hint(tip); placeMoves(); el.focus({ preventScroll: true });
    return b;
  }
  const done = (b) => { away(b); navigator.vibrate?.(18); };
  const press = (is, call, tip) => new Promise((ok) => { const b = button({ is, call, tip, hit: () => { done(b); ok(); } }); });

  return {
    placeMoves, stopMoves, press,
    // the moment is there while ready() says so; missed(n) hears of every bad one
    when: (is, call, tip, ready, missed, early = 'Not yet!') => (calm ? press(is, call, tip) : new Promise((ok) => {
      let n = 0;
      const b = button({ is, call, tip, ready, hit: () => { if (ready()) { done(b); return ok(); } say(early); navigator.vibrate?.(8); missed?.(++n); } });
    })),
    // to and fro by itself: a while grey, a while green. tell(on): so that it can be seen in the picture too
    async timed(is, call, tip, tell) {
      if (calm) return press(is, call, tip);
      let on = false, open = 1, going = true;
      const turns = async () => { while (going) { on = false; tell?.(false); await W.wait(0.6); if (!going) return; on = true; tell?.(true); await W.wait(open); } };
      turns();
      await this.when(is, call, tip, () => on, () => (open += 0.35));
      going = false;
    },
    // a run-up from where one stands: off at the edge. Too late is back to there, step by step
    async leap(edge, call, tip) {
      const h = W.h, from = Math.min(h.x, edge - 44);
      if (calm) { await press('up', call, tip); return W.go(h, edge, 0.3, 'run'); }
      let zone = 20, gone = false, running = false;
      const off = this.when('up', call, tip, () => running && h.x > edge - zone, () => (zone += 5), 'Too early!').then(() => (gone = true));
      while (!gone) {
        if (h.x > from + 1) { h.pose = 'walk'; h.flip = true; const x = h.x; await W.over(0.8, (u) => { if (!gone) h.x = x + (from - x) * u; }); h.flip = false; }
        const x = h.x; h.pose = 'run'; running = true;
        await W.over(0.95, (u) => { if (!gone) h.x = x + (edge - x) * u; });
        if (!gone) await W.wait(0.12);
        running = false;
        if (!gone) { zone += 5; h.pose = 'hurt'; say('Too late!'); await W.wait(0.45); }
      }
      return off;
    },
    // a sight that swings over the target: now, when it is on it
    async aim(is, from, to, call, tip, secs = 1.7) {
      if (calm) return press(is, call, tip);
      let v = -1, going = true, wide = 0.26, t = -secs / 4;
      const el = document.createElement('i'); el.className = 'sight'; root.append(el);
      const eye = { el, at: () => { const [a, b] = from(), [x, y] = to(); return [x + v * (x - a), y + Math.abs(v) * (b - y)]; }, ready: () => Math.abs(v) < wide };
      live.push(eye);
      const swing = async () => { while (going) { const t0 = t; await W.over(0.2, (u) => { t = t0 + u * 0.2; v = Math.sin((t * Math.PI * 2) / secs); }); } };
      swing();
      await this.when(is, call, tip, eye.ready, () => (wide += 0.1));
      going = false; away(eye);
    },
    // for so long the finger has to be down, all in all; start and stop say when it is
    async hold(is, call, tip, secs, { start, stop } = {}) {
      if (calm) { await press(is, call, tip); return start?.(); }
      let down = false, full = 0;
      const b = button({ is, call, tip, hit: () => { down = true; b.el.classList.add('is-down'); start?.(); }, up: () => { if (!down) return; down = false; b.el.classList.remove('is-down'); if (full < 1) { stop?.(); say('Keep holding!'); } } });
      while (full < 1) { const f0 = full, was = down; await W.over(0.08, (u) => { if (was) full = f0 + (u * 0.08) / secs; b.el.style.setProperty('--full', Math.min(1, full)); }); }
      done(b);
    },
    // fast, again and again
    async hammer(is, call, tip, times, each) {
      if (calm) { await press(is, call, tip); return each?.(1); }
      let n = 0;
      const b = button({ is, call, tip, fast: true, hit: () => { if (n >= times) return; n++; b.el.style.setProperty('--full', n / times); hear('press'); each?.(n); } });
      while (n < times) await W.over(0.05, () => {});
      done(b);
    },
    // (the blow itself is heard when it lands, see meetings.js)
    // marks on the enemy itself: tapped, or cut with a finger pulled through them
    cuts(places) {
      hint('Slash through the marks!');
      return new Promise((ok) => {
        let left = places.length;
        places.forEach(({ at, cut }, i) => {
          const el = document.createElement('button'), b = { el, at };
          el.type = 'button'; el.className = 'tap is-cut'; el.setAttribute('aria-label', 'Slash here'); el.style.setProperty('--turn', `${[-34, 30, -14, 42][i % 4]}deg`);
          el.innerHTML = `<i></i><svg viewBox="0 0 16 18" shape-rendering="crispEdges" aria-hidden="true">${CH_SIGNS.hand}</svg>`;
          b.cut = () => { if (b.gone) return; b.gone = true; away(b); navigator.vibrate?.(14); cut?.(); if (!--left) return ok(); live.find((o) => o.cut)?.el.focus({ preventScroll: true }); };
          el.addEventListener('pointerdown', (e) => { e.preventDefault(); b.cut(); }); el.addEventListener('click', b.cut); el.cut = b.cut;
          root.append(el); live.push(b);
        });
        placeMoves(); live[0]?.el.focus({ preventScroll: true });
      });
    },
    // for the checks: does what is asked for right now
    help() { const b = live.find((o) => o.el.tagName === 'BUTTON'); if (!b) return; if (b.cut) return b.cut(); if (b.now && !b.el.classList.contains('is-down')) b.el.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true })); },
  };
}
addEventListener('pointermove', (e) => { if (e.buttons) document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.tap.is-cut')?.cut?.(); });
