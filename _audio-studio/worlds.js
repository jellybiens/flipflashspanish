// The worlds of the studio. Another world is another entry.
import { ENCOUNTERS } from './effects/encounters.js';
import { GROUPS } from './effects/medieval-tests.js';

const MUSIC = [
  ['Overworld', 'Travelling over the map'],
  ['Adventure tests', 'Ordinary lessons'],
  ['Checkpoint miniboss', 'At the end of a side road'],
  ['Regional miniboss', 'After every few verb lessons'],
  ['Roaming miniboss', 'Wanders over the map'],
  ['World boss', 'The dragon'],
];
export const WORLDS = [
  { id: 'medieval', name: 'Medieval', music: MUSIC, tunes: [], effects: GROUPS, encounters: ENCOUNTERS },
  { id: 'pirate', name: 'Pirate', later: true },
];
