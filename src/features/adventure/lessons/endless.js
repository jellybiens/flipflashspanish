// The endless run without questions: one encounter after the other, each a little faster, until the hearts are gone. Here a bad
// moment counts: one gets hurt.

import { CH } from '../../../core/session.js';
import { Sounds } from '../../../services/sounds.js';
import { chScene } from '../arcade/scene.js';
import { chRenderHud } from './hud.js';
import { chState } from './state.js';

const FASTER = 0.03, FASTEST = 2.6; // so much with every encounter, up to a limit
const ROAD = 30; // after so many one has met all there is, from the little goblins to the wizards
export const chPace = (score) => Math.min(FASTEST, 1 + score * FASTER);

// here(): it has not been left or begun again. Resolves when it is over.
export async function chFight(meta, here) {
  const s = chState.session;
  while (s.status === 'playing') {
    const pace = chPace(meta.score);
    await chScene.next(Math.random(), { pace, along: meta.score < ROAD ? meta.score / ROAD : Math.random() });
    if (!here() || !chScene.on()) return;
    const won = await chScene.fight(pace);
    if (!here() || !chScene.on()) return;
    s.spared = chScene.spares();
    CH.encounter(s, won);
    if (won) {
      meta.score++;
      Sounds.correct(s.streak);
    }
    chRenderHud();
    const lost = s.status === 'lost';
    await chScene.result({ correct: won }, { fought: true, lost, explain: () => Promise.resolve() });
    if (!here()) return;
    if (lost) await chScene.end(false);
  }
}
