// Paints the squares of the map away from the page, so that moving the map stays smooth.
import { chPainter } from './painter.js';

const p = chPainter((px) => new OffscreenCanvas(px, px));
onmessage = (e) => {
  const d = e.data;
  if (d.world) return p.set(d.world);
  if (d.pic) return p.picture(d.pic, d.b);
  const b = p.bake(d.tile).transferToImageBitmap();
  postMessage({ key: d.key, version: d.version, b }, [b]);
};
