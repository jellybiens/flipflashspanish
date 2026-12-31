// The foreman of the mine: the final ogre. His pick comes down, and who gets out of its way finds it stuck in the floor (see moves.js).
import { moving } from './moves.js';

export const OGRE_TALL = 236;
export const { now: ogreNow, draw: ogre } = moving('ogre-moves', { blow: 'hit', meet: 0.42 });
