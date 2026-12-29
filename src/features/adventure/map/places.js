// Puts the places of a world on the map.

import { CH_PROG } from '../../../data/tense-progression.js';
import { escapeHtml } from '../../../shared/dom.js';
import { chName, chs } from '../../../shared/language/text.js';
import { chEndlessOf } from '../rules/endless.js';
import { chAtlas, chGeo, chIsWet } from './atlas.js';
import { chAt, chN } from './geometry.js';
import { chBig, chBossMark, chChestMark, chEndlessMark, chGateway, chLessonMark, chTreasureMark } from './marks.js';
import { chBossShown, chGatewayOpen, chIsOpenLand, chKeyHeld, chLessonShown } from './progress.js';
import { chMapEls, chWorld } from './state.js';
import { chArtOf, chRoute } from './world-pictures.js';

// The endless runs lie to the left and the right of the boss, a little lower, where there is room and dry land.
export function chPlaceEndless(S) {
  chAtlas().regions.filter((R) => chIsOpenLand(R, S)).forEach((R) => chEndlessOf(R.id).forEach((e, i) => {
    const boss = chAtlas().at[`wb3:${R.id}`], own = (chArtOf(R) || {}).endless, side = i ? 1 : -1;
    if (own) return void (chWorld.spots[e.id] = { x: own[i][0], y: own[i][1] });
    const others = R.stops.concat(R.sides, R.exit ? [{ x: R.exit.x - 90, y: R.exit.y }, { x: R.exit.x + 90, y: R.exit.y }] : []);
    let best = null;
    for (let far = 230; far <= 390; far += 40)
      for (let down = 40; down <= 200; down += 40) {
        const p = { x: boss.x + side * far, y: boss.y + down };
        const room = Math.min(150, ...others.map((s) => Math.hypot(s.x - p.x, s.y - p.y))) - (chIsWet(R, p.x, p.y) || chGeo(R).edge.hit(p.x, p.y, 50) ? 60 : 0) - (far + down) / 20;
        if (!best || room > best.room) best = Object.assign(p, { room });
      }
    chWorld.spots[e.id] = best;
  }));
}
// The parts of a region that can be touched or that carry words: gates, places, bosses, gateways.
export function chPaintRegion(R) {
  const S = chWorld.state, A = chAtlas();
  const next = A.regions[R.i + 1];
  const known = (id) => S.st[id] && chLessonShown(R, id, S), open = chIsOpenLand(R, S);
  const o = [];
  // key gates
  R.edges.filter((e) => e.b.gate && (e.kind === 'road' || e.kind === 'lane')).forEach((e) => {
    const k = e.b.gate;
    if (!known(e.b.id) || (chWorld.spots['key:' + k] && chWorld.spots['key:' + k].for !== e.b.id)) return;
    const p = Object.assign(chAt(chRoute(R, e) || e.seg, 0.42), { for: e.b.id }), got = chKeyHeld(k);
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
  if (open) chEndlessOf(R.id).forEach((e) => o.push(chEndlessMark(R, e, chWorld.spots[e.id])));
  // the gateway out of this region; a painted world has none, the next one opens behind the clouds
  if (next && chIsOpenLand(R, S) && !chArtOf(R)) o.push(chGateway(next, R.exit, chGatewayOpen(next, S)));
  const g = chMapEls.world.querySelector(`[data-region="${R.id}"]`);
  g.innerHTML = o.join('');
  chWorld.drawn[R.id] = { el: g, near: true };
}
