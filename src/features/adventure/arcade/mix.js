// What stands in the way next. Everything has a stretch of the road where it is at home (most, in challenges.js): little goblins
// just outside the village, archers half way, the big ones and the wizards near the boss. Elsewhere it is a rare guest, less
// rare in a long lesson, so that forty questions are never the same three things.

import { CH_CHALLENGES } from './challenges.js';

const WIDE = 0.22; // how far from its home it still comes often
const RARE = 0.05, LONG = 0.012, LIMIT = 0.3; // how often a guest comes; and more for every question over ten, up to a limit
const LENGTH = 0.2; // a long answer counts as further along the road, a short one as less far

export const chGuests = (many) => Math.min(LIMIT, RARE + Math.max(0, many - 10) * LONG);
// How likely it is, from 0 to 1.
export function chLikely({ most, never = [], only }, { along = 0.5, place = '', road = '', many = 10, hard = 0.5 }) {
  if (never.includes(place) || (only && !only.includes(road))) return 0;
  if (most === undefined) return 0.6;
  const off = (Math.max(0, Math.min(1, along + (hard - 0.5) * LENGTH)) - most) / WIDE, rare = chGuests(many);
  return rare + (1 - rare) * Math.exp((-off * off) / 2);
}
// where: { world, place, along: how far along the road (0 to 1), many: how many questions, hard: how long this one is (0 to 1),
//   road: what one walks on there, recent: what came last, the newest first }. Never the same twice in a row when there is another.
// aims: only who shoots or throws (aims in the lists), for the Time Attacks
// from: the list of what there is, CH_CHALLENGES or that of another world
export function chNextChallenge({ world, recent = [], from = CH_CHALLENGES, aims, ...where } = {}) {
  const ids = Object.keys(from).filter((id) => (!from[id].worlds || from[id].worlds.includes(world)) && (!aims || from[id].aims));
  const all = ids.flatMap((id) => {
    const def = from[id], again = recent.indexOf(id);
    return (def.kinds || [{}]).map((kind) => {
      const one = { ...def, ...kind, key: kind.id ? `${id}:${kind.id}` : id };
      return { id, def: one, w: again === 0 ? 0 : chLikely(one, where) * (again === 1 ? 0.35 : again === 2 ? 0.7 : 1) };
    });
  });
  const sum = all.reduce((n, q) => n + q.w, 0);
  if (!sum) return all[Math.floor(Math.random() * all.length)]; // there is nothing else
  let at = Math.random() * sum;
  return all.find((q) => (at -= q.w) < 0) || all.filter((q) => q.w).pop();
}
