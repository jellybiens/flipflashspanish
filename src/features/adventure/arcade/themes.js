// The scenery of the arcade lessons, by world. Everything is measured in units of the stage: it is 160 high, however big
// it is on the screen, and the road lies at 124. Each layer is a piece that repeats, and moves at its own speed.

export const CH_STAGE = { height: 160, road: 124 };

// Blocks of colour: 'x y width height', several after each other.
const chBlocks = (fill, list) => list.split(',').map((b) => { const [x, y, w, h] = b.trim().split(/\s+/); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`; }).join('');
// A hill in steps, like pixel art: from x, so many steps of this size up and down again.
const chSteps = (fill, x, base, steps, w, h) => Array.from({ length: steps }, (_, i) => `<rect x="${x + i * w}" y="${base - (i + 1) * h}" width="${(steps * 2 - 1 - i * 2) * w}" height="${h + 0.5}" fill="${fill}"/>`).join('');
const chPine = (x, y, dark, light) => chBlocks('#4a3426', `${x + 7} ${y - 6} 4 6`) + chBlocks(dark, `${x} ${y - 12} 18 6, ${x + 2} ${y - 18} 14 6, ${x + 4} ${y - 24} 10 6, ${x + 6} ${y - 30} 6 6, ${x + 8} ${y - 34} 2 4`) + chBlocks(light, `${x + 2} ${y - 12} 6 2, ${x + 4} ${y - 18} 5 2, ${x + 6} ${y - 24} 3 2`);

export const CH_THEMES = {
  medieval: {
    sky: 'linear-gradient(#5fb4ee, #a9dcf6 62%, #dff1e4 78%)',
    layers: [
      { id: 'clouds', w: 260, h: 60, y: 4, speed: 0.05, svg: chBlocks('#fff', '20 26 44 8, 28 20 26 8, 34 16 12 6, 150 40 54 8, 160 34 34 8, 170 29 14 6') + chBlocks('#d6ecf8', '20 32 44 3, 150 46 54 3') },
      { id: 'hills', w: 240, h: 70, y: 54, speed: 0.14, svg: chSteps('#8fb9c9', 8, 70, 9, 6, 5) + chSteps('#7daabd', 104, 70, 12, 6, 4.6) + chBlocks('#9a9fb8', '172 14 6 14, 182 8 10 20, 196 14 6 14, 172 24 30 10') + chBlocks('#c65b52', '185 2 4 6, 182 5 10 3') },
      { id: 'trees', w: 200, h: 60, y: 66, speed: 0.4, svg: chBlocks('#5d9a45', '0 48 200 12, 18 44 40 6, 96 42 54 8') + chPine(12, 52, '#2f6b3b', '#4c8f4d') + chPine(34, 55, '#27603a', '#438546') + chPine(100, 50, '#2f6b3b', '#4c8f4d') + chPine(122, 54, '#27603a', '#438546') + chPine(168, 53, '#2f6b3b', '#4c8f4d') },
      { id: 'road', w: 96, h: 40, y: 120, speed: 1, svg: chBlocks('#4f9a3a', '0 0 96 5') + chBlocks('#7cc653', '0 0 96 2, 6 -2 2 3, 40 -2 2 3, 71 -2 2 3') + chBlocks('#d9ad6a', '0 5 96 7') + chBlocks('#efcf92', '0 5 96 2, 14 9 6 1.5, 58 8 9 1.5') + chBlocks('#8a5a35', '0 12 96 28') + chBlocks('#a06d42', '8 17 10 4, 44 22 14 4, 78 16 9 4, 24 30 12 4') + chBlocks('#6e4528', '26 16 8 3, 62 30 12 3, 86 26 8 3') },
    ],
  },
};
// The other worlds have the scenery of the first until they get their own.
export const chThemeOf = (world) => CH_THEMES[{ w1: 'medieval' }[world]] || CH_THEMES.medieval;
export const chLayerImage = (l) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${l.w}" height="${l.h}" shape-rendering="crispEdges">${l.svg}</svg>`)}")`;
