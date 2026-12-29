// The shop and the profile.

import { CH_PROG } from '../../data/tense-progression.js';
import { Haptics } from '../../services/haptics.js';
import { settings } from '../../services/settings.js';
import { el, escapeHtml } from '../../shared/dom.js';
import { chName, chs } from '../../shared/language/text.js';
import { showSetupStep } from '../../shared/navigation.js';
import { CH_ECON, CH_ITEM_ORDER } from './curriculum/economy.js';
import { chIcon } from '../../shared/icons.js';
import { chKeyEarned } from './rules/lessons.js';
import { chRank, chTitle } from './rules/titles.js';
import { chBuy, chCoins, chInv } from './rules/wallet.js';

// ---- Shop and profile ----
let chShopMsg = '';
function renderChShop() {
  const title = chTitle();
  const keys = Object.keys(CH_PROG.keys).filter(chKeyEarned);
  const ranks = CH_PROG.order
    .map((t) => {
      const r = chRank(t);
      const cfg = CH_PROG.tenses[t];
      return `<li style="--h:${cfg.hue}"><span class="ch-rank-name" data-no-i18n>${cfg.emoji} ${escapeHtml(chName(cfg))}</span><span class="ch-rank-badge" data-no-i18n>${escapeHtml(chName(r.rank))}</span><span class="ch-rank-bar"><span style="width:${r.pct}%"></span></span><span class="ch-rank-xp" data-no-i18n>${r.xp} XP${r.next ? ' \u00b7 ' + escapeHtml(chs('xpTo', r.toNext, chName(r.next))) : ' \u00b7 ' + escapeHtml(chs('maxRank'))}</span></li>`;
    })
    .join('');
  const shop = CH_ITEM_ORDER.map((id) => {
    const it = CH_ECON.items[id];
    const name = settings.lang === 'es' ? it.es : it.en;
    return `<li class="ch-shop-item"><span class="ch-shop-icon" aria-hidden="true">${chIcon(id)}</span><span class="ch-shop-text"><strong data-no-i18n>${escapeHtml(name)}</strong><small data-no-i18n>${escapeHtml(settings.lang === 'es' ? it.descEs : it.descEn)}</small><small data-no-i18n>${escapeHtml(chs('owned', chInv(id)))}</small></span><button type="button" class="secondary-button" data-buy="${id}"${chCoins() < it.price ? ' disabled' : ''}>${chIcon('coin')} ${it.price} \u00b7 ${escapeHtml(chs('buy'))}</button></li>`;
  }).join('');
  document.getElementById('ch-shop-title').textContent = chs('shopTitle');
  document.getElementById('ch-shop-body').innerHTML =
    `<div class="ch-profile"><div class="ch-stat"><span class="ch-stat-value" data-no-i18n>${escapeHtml(chName(title))}</span><span class="ch-stat-label">${escapeHtml(chs('yourTitle'))}</span></div>` +
    `<div class="ch-stat"><span class="ch-stat-value" data-no-i18n>${chIcon('coin')} ${chCoins()}</span><span class="ch-stat-label">${escapeHtml(chs('coinsLabel'))}</span></div>` +
    `<div class="ch-stat"><span class="ch-stat-value" data-no-i18n>\uD83D\uDD11 ${keys.length} / ${Object.keys(CH_PROG.keys).length}</span><span class="ch-stat-label">${escapeHtml(chs('keysLabel'))}</span></div></div>` +
    `<p class="ch-note">${escapeHtml(chs('itemsOptional'))}</p><p class="ch-shop-msg" role="status" data-no-i18n>${escapeHtml(chShopMsg)}</p>` +
    `<h3>${escapeHtml(chs('bag'))}</h3><ul class="ch-shop">${shop}</ul><h3>${escapeHtml(chs('tenseRanks'))}</h3><ul class="ch-ranks">${ranks}</ul>`;
}
function chShowShop() {
  chShopMsg = '';
  renderChShop();
  showSetupStep(el.stepChShop);
}
document.getElementById('ch-shop-body').addEventListener('click', (e) => {
  const b = e.target.closest('[data-buy]');
  if (!b || b.disabled) return;
  const it = CH_ECON.items[b.dataset.buy];
  const bought = chBuy(b.dataset.buy);
  (bought ? Haptics.confirm : Haptics.error)();
  chShopMsg = bought ? chs('bought', settings.lang === 'es' ? it.es : it.en) : chs('cantAfford');
  renderChShop();
});
document.getElementById('ch-map-shop').addEventListener('click', chShowShop);
