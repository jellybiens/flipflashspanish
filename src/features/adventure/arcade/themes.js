// The scenery of the arcade lessons, by world. Everything is measured in units of the stage, which are bigger or smaller by
// the screen. The grass begins at 120, wherever that is on the screen; above it is sky, as much as there is room, and
// below it the ground. Each layer is a piece that repeats, and moves at its own speed, the
// nearer the faster: that gives the depth. deep: repeats downwards too. drift: also moves
// by itself, once round in so many seconds.

export const CH_STAGE = { grass: 120, hole: 26, deep: 400 }; // hole: how deep one may go into the ground

// Blocks of colour: 'x y width height', several after each other.
const chBlocks = (fill, list) => list.split(',').map((b) => { const [x, y, w, h] = b.trim().split(/\s+/); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`; }).join('');
// A hill in steps, like pixel art: from x, so many steps of this size up and down again.
const chSteps = (fill, x, base, steps, w, h) => Array.from({ length: steps }, (_, i) => `<rect x="${x + i * w}" y="${base - (i + 1) * h}" width="${(steps * 2 - 1 - i * 2) * w}" height="${h + 0.5}" fill="${fill}"/>`).join('');
const chPine = (x, y, dark, light) => chBlocks('#4a3426', `${x + 7} ${y - 6} 4 6`) + chBlocks(dark, `${x} ${y - 12} 18 6, ${x + 2} ${y - 18} 14 6, ${x + 4} ${y - 24} 10 6, ${x + 6} ${y - 30} 6 6, ${x + 8} ${y - 34} 2 4`) + chBlocks(light, `${x + 2} ${y - 12} 6 2, ${x + 4} ${y - 18} 5 2, ${x + 6} ${y - 24} 3 2`);

export const CH_THEMES = {
  medieval: {
    sky: 'linear-gradient(#6fbdf1, #a9dcf6 42%, #dff1e4 60%)',
    layers: [
      { id: 'high', w: 310, h: 60, y: -96, speed: 0.04, drift: 150, svg: chBlocks('#fff', '60 24 60 8, 70 18 36 8, 80 13 16 6, 210 44 44 8, 220 38 24 8') + chBlocks('#d6ecf8', '60 30 60 3, 210 50 44 3') },
      { id: 'clouds', w: 260, h: 60, y: 4, speed: 0.1, drift: 85, svg: chBlocks('#fff', '20 26 44 8, 28 20 26 8, 34 16 12 6, 150 40 54 8, 160 34 34 8, 170 29 14 6') + chBlocks('#d6ecf8', '20 32 44 3, 150 46 54 3') },
      { id: 'peaks', w: 280, h: 80, y: 40, speed: 0.12, svg: chSteps('#b3d3e2', 0, 80, 11, 6, 6) + chSteps('#a6c9db', 120, 80, 13, 6, 5.4) + chBlocks('#eef7fb', '60 14 6 6, 54 20 18 3, 192 9.8 6 6, 186 15.2 18 3') },
      { id: 'hills', w: 240, h: 70, y: 54, speed: 0.26, svg: chSteps('#8fb9c9', 8, 70, 7, 7, 4.4) + chSteps('#7daabd', 104, 70, 12, 6, 3.6) + chBlocks('#9a9fb8', '172 14 6 14, 182 8 10 20, 196 14 6 14, 172 24 30 10') + chBlocks('#c65b52', '185 2 4 6, 182 5 10 3') },
      { id: 'wood', w: 150, h: 50, y: 74, speed: 0.44, svg: chBlocks('#7fb08a', '0 36 150 14, 10 32 40 6, 84 31 46 6') + [4, 22, 50, 74, 96, 126].map((x, i) => chBlocks(i % 2 ? '#6fa384' : '#79ac8c', `${x} 26 14 12, ${x + 2} 20 10 6, ${x + 4} 14 6 6, ${x + 6} 11 2 3`)).join('') },
      { id: 'trees', w: 200, h: 60, y: 66, speed: 0.7, svg: chBlocks('#5d9a45', '0 50 200 10, 18 46 40 6, 96 44 54 8') + chPine(12, 52, '#2f6b3b', '#4c8f4d') + chPine(38, 55, '#27603a', '#438546') + chPine(122, 54, '#27603a', '#438546') },
      { id: 'soil', w: 128, h: 48, y: 150, speed: 1, deep: true, svg: chBlocks('#6b4327', '0 0 128 48') + chBlocks('#77492b', '10 6 12 4, 66 14 14 4, 34 28 10 4, 100 36 14 4') + chBlocks('#5b3820', '44 8 10 3, 104 12 8 3, 8 36 12 3, 74 34 10 3') },
      { id: 'road', w: 96, h: 40, y: 120, speed: 1, svg: chBlocks('#4f9a3a', '0 0 96 5') + chBlocks('#7cc653', '0 0 96 2, 6 -2 2 3, 40 -2 2 3, 71 -2 2 3') + chBlocks('#d9ad6a', '0 5 96 7') + chBlocks('#efcf92', '0 5 96 2, 14 9 6 1.5, 58 8 9 1.5') + chBlocks('#8a5a35', '0 12 96 14') + chBlocks('#7a4e2d', '0 26 96 8, 0 24 12 2, 30 24 20 2, 70 24 14 2') + chBlocks('#6b4327', '0 34 96 6, 14 32 18 2, 50 32 24 2') + chBlocks('#a06d42', '8 17 10 4, 44 19 14 4, 78 16 9 4') + chBlocks('#6e4528', '26 16 8 3, 86 20 8 3') },
    ],
  },
};
// The other worlds have the scenery of the first until they get their own.
export const chThemeOf = (world) => CH_THEMES[{ w1: 'medieval' }[world]] || CH_THEMES.medieval;
export const chLayerImage = (l) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${l.w}" height="${l.h}" shape-rendering="crispEdges">${l.svg}</svg>`)}")`;
