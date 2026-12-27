// The picture above the question in the arcade lessons. It only shows what the engine (core/session.js) has decided: it
// never judges an answer, takes a heart or gives a coin.

import { CH_STAGE, chLayerImage, chThemeOf } from './themes.js';

const chStage = { box: null, el: null, width: 0, watch: null };

// The stage keeps its own measure and is made bigger or smaller as a whole.
function chFitStage() {
  const { box, el } = chStage, h = box.clientHeight, k = h / CH_STAGE.height;
  if (!h) return;
  chStage.width = box.clientWidth / k;
  el.style.width = `${chStage.width}px`;
  el.style.transform = `scale(${k})`;
}

export const chScene = {
  start(box, { world }) {
    chScene.stop();
    const theme = chThemeOf(world);
    box.innerHTML = `<div class="ar-stage" style="background:${theme.sky}">${theme.layers.map((l) => `<div class="ar-layer" data-layer="${l.id}"></div>`).join('')}</div>`;
    Object.assign(chStage, { box, el: box.firstChild });
    theme.layers.forEach((l, i) => {
      const e = chStage.el.children[i];
      e.style.cssText = `top:${l.y}px;height:${l.h}px;right:-${l.w}px;background-size:${l.w}px ${l.h}px`;
      e.style.backgroundImage = chLayerImage(l);
    });
    box.hidden = false;
    chStage.watch = new ResizeObserver(chFitStage);
    chStage.watch.observe(box);
  },
  stop() {
    if (!chStage.box) return;
    chStage.watch.disconnect();
    chStage.box.hidden = true;
    chStage.box.innerHTML = '';
    chStage.box = chStage.el = chStage.watch = null;
  },
};
