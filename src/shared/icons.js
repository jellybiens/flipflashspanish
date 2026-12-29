// The pixel art icons. They stand beside a word or a number that says the same, so they are silent for a screen reader.
import { CH_ICONS } from './icon-data.js';

export const chIcon = (name) => `<img class="ch-ico" src="${CH_ICONS[name]}" alt="" decoding="sync" draggable="false">`;
// Every way back in the pages of the app is the same arrow; its name is in the aria-label.
document.querySelectorAll('[data-back]').forEach((b) => (b.innerHTML = chIcon('back')));
