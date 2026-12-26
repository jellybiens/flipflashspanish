// What the learner has reached, for the drawing.

import { chKeyOpens } from '../rules/lessons.js';
import { chDev } from '../save.js';
import { chHiddenLand } from './world-pictures.js';

// In a world that is not open yet only the first two lessons can be made out, and nothing at all beside a painted one.
export const chIsOpenLand = (R, S) => R.i <= S.open;
export const chLessonShown = (R, id, S) => chIsOpenLand(R, S) || (!chHiddenLand(R) && R.w.route.indexOf(id) >= 0 && R.w.route.indexOf(id) < 2);
export const chBossShown = (R, b, S) => chIsOpenLand(R, S);
export const chKeyHeld = (k) => chDev() || chKeyOpens(k);
export const chGatewayOpen = (R, S) => !!R.w && S.info[R.id].unlocked;
export const chPlaceKnown = (R, S, q) => q.type === 'pass' || q.type === 'way' || q.type === 'start' || (q.type === 'lesson' ? chLessonShown(R, q.id, S) : chIsOpenLand(R, S));
export const chWalkedTo = (R, S, q) => (q.type === 'start' ? true : q.type === 'lesson' ? S.st[q.id].state === 'complete' : q.type === 'boss' ? S.bosses[q.id].defeated : q.type === 'pass' ? chGatewayOpen(R, S) && !!R.w : false);
