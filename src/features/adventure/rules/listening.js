// What the ear has learned, apart from what was learned by reading: neither ever changes the other.

import { earRecord, earState } from '../../../core/listening.js';
import { chData, chSave } from '../save.js';

// way: 'es' or 'en', the language in which the answer was built
export const chHeardState = (id, way) => earState((chData.heard[id] || {})[way]);
export function chBookHeard(q, right) {
  const day = Math.floor(Date.now() / 864e5), mine = chData.heard[q.id] || (chData.heard[q.id] = {});
  mine[q.hear.in] = earRecord(mine[q.hear.in], right, day);
  chSave();
}
