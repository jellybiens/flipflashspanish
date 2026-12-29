// Small pieces that every Learn screen uses.

import { Speech } from '../../services/speech.js';
import { escapeHtml } from '../../shared/dom.js';

// *Spanish* inside an English text
export const rich = (text) => escapeHtml(text).replace(/\*([^*]+)\*/g, '<b lang="es">$1</b>');

export const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return /** @type {HTMLElement} */ (t.content.firstElementChild); };

// A button that says something. Without a voice on this device there is none.
export const speaker = (text, extra = '') => (Speech.supported ? `<button type="button" class="ln-say ${extra}" data-say="${escapeHtml(text)}" ${extra.includes('is-slow') ? 'data-slow="1"' : ''} aria-label="${extra.includes('is-slow') ? 'Slowly' : 'Listen'}: ${escapeHtml(text)}" data-no-i18n>${extra.includes('is-slow') ? '🐢' : '🔊'}</button>` : '');

// One listener for all of them, wherever they are drawn.
export function wireSpeakers(root) {
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-say]');
    if (!button) return;
    if (Speech.say(button.dataset.say, Boolean(button.dataset.slow))) return;
    const old = root.querySelector('.ln-novoice');
    if (old) old.remove();
    button.after(make('<p class="ln-novoice" role="status">This device has no Spanish voice. You can add one in its text-to-speech settings.</p>'));
  });
}

export const card = ({ go, emoji, title, sub, kind = '', mark = '' }) =>
  `<button type="button" class="ln-card" data-go="${escapeHtml(go)}"><span class="ln-emoji" aria-hidden="true">${emoji}</span><span class="ln-text">${kind ? `<span class="ln-kicker">${kind}</span>` : ''}<span class="ln-title">${escapeHtml(title)}</span>${sub ? `<span class="ln-sub">${rich(sub)}</span>` : ''}</span>${mark}</button>`;
