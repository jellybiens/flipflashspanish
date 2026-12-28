// The pixel art icons. They stand beside a word or a number that says the same, so they are silent for a screen reader.
import { CH_ICONS } from './icon-data.js';

export const chIcon = (name) => `<img class="ch-ico" src="${CH_ICONS[name]}" alt="" decoding="sync" draggable="false">`;
