// Sentences of the practice that are heard instead of read, once they have been built before.

import { LEARN_COURSE } from '../../data/learn/course.js';
import { LISTENING, chanceOf, soundOf, wordsSaid } from '../listening.js';
import { isLatin } from '../region.js';

// The steps of an activity, some of them to be heard. A heard one keeps the one it was in `read`.
export function withHeard(id, steps) {
  const at = LEARN_COURSE.findIndex((w) => w.items.includes(id)), most = LISTENING.most[Math.max(0, at)];
  let last = false;
  return steps.map((s) => {
    last = !last && s.type === 'build' && s.phase === 'practice' && wordsSaid(s.es) <= most && Math.random() < chanceOf(LISTENING.share.learn);
    return last ? heardStep(s) : s;
  });
}
// Only what was said counts, and nothing that sounds the same is among the tiles.
export function heardStep(s) {
  const taken = s.es.split(' ').map((w) => soundOf(w, isLatin()));
  return { ...s, also: [], wrong: (s.wrong || []).filter((w) => !taken.includes(soundOf(w, isLatin()))), heard: true, read: s };
}
