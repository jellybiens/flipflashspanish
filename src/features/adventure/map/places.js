// Puts the places of a world on the map.

import { chHash, chRnd } from '../../../core/random.js';
import { CH_PROG } from '../../../data/tense-progression.js';
import { escapeHtml } from '../../../shared/dom.js';
import { chName, chs } from '../../../shared/language/text.js';
import { chAtlas, chGeo, chIsWet, chRegion } from './atlas.js';
import { chAt, chN } from './geometry.js';
import { chBig, chBossMark, chChestMark, chGateway, chLessonMark, chTreasureMark } from './marks.js';
import { chAreaShown, chBossShown, chGatewayOpen, chIsOpenLand, chKeyHeld, chLessonShown } from './progress.js';
import { chMapEls, chWorld } from './state.js';
import { chArtOf } from './world-pictures.js';

// Regional and roaming bosses take free ground: regional near the lesson that called them,
// roaming wherever they have wandered to.
export function chPlaceBosses(S) {
  const taken = {};
  Object.values(S.bosses).forEach((b) => {
    if (!b.appears || (b.kind !== 'regional' && b.kind !== 'roaming')) return;
    const R = chRegion(b.world);
    const t = (taken[R.id] = taken[R.id] || R.stops.concat(R.sides, R.areas, R.road.filter((_, i) => i % 2)));
    const last = R.stops[R.stops.length - 1], cur = chWorld.current;
    const nearY = b.kind === 'regional' ? chAtlas().at[b.near].y : (cur.y < R.y1 && cur.y >= R.y0 ? cur.y - 60 : (R.stops[0].y + last.y) / 2);
    const seed = b.kind === 'regional' ? b.id : b.id + b.seed;
    let best = null;
    const spots = ((chArtOf(R) || {}).rest || []).map(([x, y]) => ({ x, y })); // a painted world has a few open spots
    for (let i = 0; i < (spots.length || 40); i++) {
      const p = spots.length ? Object.assign(spots[(i + chHash(seed)) % spots.length], { room: 0 }) : { x: R.ox - 60 + chRnd(seed, i) * 1120, y: nearY + (chRnd(seed, i + 50) - 0.5) * 620 };
      const room = Math.min(170, ...t.map((s) => Math.hypot(s.x - p.x, s.y - p.y))) - (!spots.length && (chIsWet(R, p.x, p.y) || chGeo(R).edge.hit(p.x, p.y, 50)) ? 40 : 0); // on dry land, if there is any
      if (p.y < R.stops[0].y && p.y > last.y + 120 && (!best || room > best.room)) best = Object.assign(p, { room });
    }
    best = best || { x: R.ox - 60, y: nearY };
    t.push(best);
    chWorld.spots[b.id] = best;
  });
}
// The parts of a region that can be touched or that carry words: names of areas, gates, places, bosses, gateways.
export function chPaintRegion(R) {
  const S = chWorld.state, A = chAtlas();
  const next = A.regions[R.i + 1];
  const known = (id) => S.st[id] && chLessonShown(R, id, S), open = chIsOpenLand(R, S);
  const o = [];
  // names of the areas, lettered on the open ground kept free for them; seen from nearby (see .ch-area)
  R.areas.filter((a) => chAreaShown(R, a, S)).forEach((area) => {
    const sign = ((chArtOf(R) || {}).signs || [])[area.n - 1], a = sign ? Object.assign({}, area, { x: sign[0], y: sign[1] }) : area;
    const w = chName(a.name).split(' '), cut = w.map((_, i) => i).slice(1).sort((i, j) => Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length) - Math.abs(w.slice(0, j).join(' ').length - w.slice(j).join(' ').length))[0];
    const lines = cut ? [w.slice(0, cut).join(' '), w.slice(cut).join(' ')] : [w.join(' ')];
    o.push(`<g class="ch-area" transform="translate(${a.x} ${chN(a.y + (lines.length > 1 ? 4 : 20))})">${lines.map((t, i) => `<text y="${i * 34}" text-anchor="middle" data-no-i18n>${escapeHtml(t)}</text>`).join('')}</g>`);
  });
  // key gates
  R.edges.filter((e) => e.b.gate && (e.kind === 'road' || e.kind === 'lane')).forEach((e) => {
    const k = e.b.gate;
    if (!known(e.b.id) || (chWorld.spots['key:' + k] && chWorld.spots['key:' + k].for !== e.b.id)) return;
    const p = Object.assign(chAt(e.seg, 0.42), { for: e.b.id }), got = chKeyHeld(k);
    chWorld.spots['key:' + k] = p;
    o.push(`<g class="ch-gate${got ? ' is-open' : ''}" data-key="${k}" tabindex="0" role="button" aria-label="${escapeHtml(chName(CH_PROG.keys[k]) + ': ' + chs(got ? 'gateOpen' : 'gateLocked'))}" transform="translate(${chN(p.x)} ${chN(p.y)})"><path d="M-34 20V-22A34 30 0 0 1 34-22V20H22V-16A22 20 0 0 0-22-16V20Z" fill="#b8b5ad" stroke="#77746c" stroke-width="3"/>${got ? '' : '<path d="M-14 20V-28M0 20V-34M14 20V-28M-21-2H21" stroke="#4d5560" stroke-width="5"/>'}<text y="-34" text-anchor="middle" class="ch-gate-icon">${got ? '\uD83D\uDD11' : '\uD83D\uDD12'}</text></g>`);
  });
  R.sides.concat(R.stops).filter((s) => s.type === 'lesson' && known(s.id)).forEach((s) => o.push(chLessonMark(R, s, S)));
  if (open) R.sides.filter((s) => s.type === 'chest').forEach((s) => o.push(chArtOf(R) ? chTreasureMark(s) : chChestMark(s)));
  // bosses
  Object.values(S.bosses).filter((b) => b.world === R.id).forEach((b) => {
    const main = b.kind === 'mini' || b.kind === 'final';
    if (main ? !chBossShown(R, b, S) : !b.appears) return;
    o.push(chBossMark(b, chWorld.spots[b.id], (b.kind === 'final' ? 66 : b.kind === 'mini' ? 46 : 40) * (b.kind === 'final' ? 1 : chBig(R)), S));
  });
  // the gateway out of this region
  if (next && chIsOpenLand(R, S)) o.push(chGateway(next, R.exit, chGatewayOpen(next, S)));
  const g = chMapEls.world.querySelector(`[data-region="${R.id}"]`);
  g.innerHTML = o.join('');
  chWorld.drawn[R.id] = { el: g, near: true };
}
