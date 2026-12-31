// The king of the ghost pirates: the final one. He fences, is struck, draws his pistol, and falls (see moves.js).
import { moving } from './moves.js';

export const KING_TALL = 236;
export const { now: kingNow, draw: king } = moving('king-moves', { blow: 'swing', meet: 0.42 });
