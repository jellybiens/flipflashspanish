// What the learner has reached, for the drawing.

import { chBossById } from '../rules/bosses.js';
import { chKeyOpens, chLessonDone, chLessonStatus, chWorldOpen, chWorlds } from '../rules/lessons.js';
import { chChest } from '../rules/treasure.js';
import { chBossDone, chDev } from '../save.js';
import { chHiddenLand } from './world-pictures.js';

// In a world that is not open yet only the first two lessons can be made out, and nothing at all beside a painted one.
export const chIsOpenLand = (R, S) => R.i <= S.open;
export const chLessonShown = (R, id, S) => chIsOpenLand(R, S) || (!chHiddenLand(R) && R.w.route.indexOf(id) >= 0 && R.w.route.indexOf(id) < 2);
export const chBossShown = (R, b, S) => chIsOpenLand(R, S);
export const chKeyHeld = (k) => chDev() || chKeyOpens(k);
export const chGatewayOpen = (R, S) => !!R.w && S.info[R.id].unlocked;
export const chPlaceKnown = (R, S, q) => q.type === 'pass' || q.type === 'way' || q.type === 'start' || (q.type === 'lesson' ? chLessonShown(R, q.id, S) : chIsOpenLand(R, S));
// Whether one can go to a place.
export function chPlaceOpen(q) {
  if (q.type === 'lesson') return chLessonStatus(q.id).state !== 'locked';
  if (q.type === 'boss') { const b = chBossById(q.id); return b.appears || b.defeated; }
  if (q.type === 'chest') { const c = chChest(q.id); return c.open || c.opened; }
  if (q.type === 'pass') { const next = chWorlds()[q.R.i + 1]; return !!next && chWorldOpen(next); }
  return q.type === 'start';
}
// Whether a place lies behind the learner. A lesson that was only led past by a shortcut does not.
const chPlaceDone = (q) => (q.type === 'lesson' ? chLessonDone(q.id) : q.type === 'boss' ? chBossDone(q.id) : q.type !== 'chest' && chPlaceOpen(q));
// A stretch of road is open, and shown brightly, once the place at one of its ends is done and the other can be reached.
export const chRoadOpen = (e) => chPlaceOpen(e.a) && chPlaceOpen(e.b) && (chDev() || chPlaceDone(e.a) || chPlaceDone(e.b));
