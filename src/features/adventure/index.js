// Adventure, ready to start. Older saves are brought up to date before anything looks at them.

import './lessons/index.js';
import './map/input.js';
import './map/screen.js';
import './shop.js';
import { chWarmUp } from './map/screen.js';
import { chReorder } from './rules/upgrades.js';

chReorder();

chWarmUp();
