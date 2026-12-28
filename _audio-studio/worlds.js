// The worlds of the studio. Another world is another entry.
import { ENCOUNTERS } from './effects/encounters.js';
import { GROUPS } from './effects/medieval-tests.js';
import { MEDIEVAL } from './compositions/medieval.js';

export const WORLDS = [
  { id: 'medieval', name: 'Medieval', music: MEDIEVAL.map((p) => ({ ...p, v: p.tunes.map((t) => [t.name, t.like]) })), effects: GROUPS, encounters: ENCOUNTERS },
  { id: 'pirate', name: 'Pirate', later: true },
];
