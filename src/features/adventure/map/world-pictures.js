// Worlds with a painted picture instead of drawn land. How to make or change one: docs/medieval.md.

import { chCurve } from './geometry.js';

// Worlds with a painted picture instead of drawn land. Everything about the picture is said here, in the map's own
// coordinates; how it was made and how to change it is in docs/medieval.md.
//   src, w, h      the picture and its size in picture pixels        x, y, s   its corner, and map units per pixel
//   sea            the sea round it, from south to north             foot      where the clouds close it at the bottom
//   north          where its land ends and the sea begins            signs     where the names of the areas stand
//   rest           open spots where a wandering boss can stand
//   sprites        what moves on it: src, a strip of frames side by side; w, h of one frame and s, map units per pixel;
//                  at, the spot it stands on, which is the point foot of the frame (0 to 1 across and down); show, the
//                  frames in order with how long each stays, in ms; still, the one for reduced motion; from, the zoom
//                  below which it keeps still. A later one stands in front.
//   routes         where its painted paths run between the places, as x, y, x, y …; only for the arrows, the
//                  curriculum alone says which roads there are. An empty one has nothing to show.
export const CH_ART = {
  w1: {
    src: 'assets/maps/medieval/base.webp', w: 460, h: 568, x: -1288.5, y: -3047.4, s: 7.8,
    sea: ['#1a47ab', '#1a47ab', '#2468b4'], foot: [1190, 1760], north: -2788,
    signs: [[100, 931], [225, -606], [646, -1893]],
    routes: {
      'words:articles>words:family': [466, -208, 399, -220, 330, -224, 261, -224, 193, -233, 136, -268, 116, -333],
      'words:family>words:connectors': [116, -333, 85, -391, 44, -441, -1, -487, -33, -544],
      'words:connectors>mix:1a': [-33, -544, -29, -615, -17, -685, 29, -740, 90, -777, 156, -805, 224, -825, 293, -846, 362, -864, 429, -888, 490, -926],
      'words:articles>verbs:2': [466, -208, 532, -192, 599, -186, 667, -183, 734, -187, 802, -185],
      'verbs:2>words:basic': [802, -185, 864, -213, 928, -238, 988, -272, 1042, -315, 1085, -368, 1113, -430, 1118, -499, 1122, -567],
      'words:basic>mix:1a': [1122, -567, 1108, -638, 1078, -704, 1031, -760, 976, -808, 915, -847, 850, -880, 780, -902, 708, -912, 635, -918, 563, -923, 490, -926],
      'words:articles>cut:1a': [466, -208, 466, -283, 466, -358, 466, -434, 464, -509, 451, -583],
      'cut:1a>mix:1a': [451, -583, 446, -652, 450, -721, 461, -790, 470, -859, 490, -926],
      'mix:1a>words:food': [490, -926, 432, -959, 371, -985, 314, -1020, 256, -1052, 193, -1074],
      'words:food>words:greetings': [194, -1074, 134, -1107, 69, -1128, 5, -1153, -56, -1183],
      'words:greetings>words:numbers': [-56, -1183, -115, -1235, -162, -1297, -184, -1372, -173, -1448],
      'words:numbers>prog-reg': [-173, -1448, -160, -1516, -129, -1576, -77, -1621, -18, -1656, 43, -1687, 110, -1702, 178, -1709, 247, -1713, 315, -1714, 384, -1714, 453, -1715, 521, -1721],
      'mix:1a>verbs:3': [490, -926, 564, -913, 639, -917, 713, -927, 783, -954, 848, -992, 903, -1043],
      'verbs:3>verbs:4': [903, -1043, 856, -1089, 802, -1128, 754, -1174, 707, -1221, 654, -1261],
      'verbs:4>pres-reg': [654, -1261, 709, -1305, 767, -1346, 829, -1380, 886, -1422, 927, -1480],
      'pres-reg>prog-reg': [927, -1480, 897, -1545, 851, -1599, 793, -1641, 732, -1679, 662, -1696, 592, -1709, 521, -1721],
      'mix:1a>cut:1b': [490, -926, 444, -981, 418, -1047, 390, -1114, 367, -1182, 353, -1252, 349, -1324],
      'cut:1b>prog-reg': [350, -1324, 358, -1396, 382, -1465, 414, -1531, 451, -1593, 490, -1656, 521, -1721],
      'words:family>words:people': [116, -333, 75, -278, 25, -231, -33, -193],
      'words:people>chest:1a': [-33, -193, -96, -173, -163, -171, -228, -185],
      'verbs:4>pres-irr': [654, -1261, 713, -1235, 777, -1231, 841, -1238],
      'pres-irr>cp3:w1': [841, -1238, 912, -1232, 983, -1230, 1054, -1231, 1125, -1235, 1196, -1239, 1267, -1247, 1334, -1268, 1387, -1316],
      'words:food>words:age': [194, -1074, 141, -1039, 89, -1004, 33, -973, -25, -949],
      'words:age>chest:1b': [-25, -949, -98, -949, -171, -946, -243, -949],
      'start>words:subject': [466, 931, 459, 860, 442, 791, 409, 729, 371, 668, 343, 604, 339, 533, 341, 462, 362, 394, 387, 328, 404, 259, 420, 190],
      'words:subject>verbs:1': [420, 190, 371, 150, 321, 112, 270, 77, 225, 34],
      'verbs:1>words:articles': [225, 34, 271, -17, 323, -62, 378, -103, 425, -154, 466, -208],
      'prog-reg>mix:1b': [521, -1721, 455, -1731, 392, -1752, 346, -1798, 311, -1854],
      'mix:1b>wb3:w1': [310, -1854, 357, -1915, 418, -1961, 468, -2018, 513, -2080],
      'wb3:w1>pass': [],
    },
    sprites: [],
    rest: [[794, 151], [1286, -1082], [1286, -154], [131, -1823], [1090, -333], [1223, -1246]],
  },
};
// A picture that can't be had (no network on the first visit) leaves the drawn land in its place.
export const chArtState = {};
export const chArtOf = (R) => (R && CH_ART[R.id] && chArtState[R.id] !== 'failed' ? CH_ART[R.id] : null);
// The stretch of road between two places as it is painted, or as it is planned.
export const chRoute = (R, e) => {
  const p = ((chArtOf(R) || {}).routes || {})[`${e.a.id || e.a.type}>${e.b.id || e.b.type}`];
  return p ? (p.length < 4 ? null : (e.painted = e.painted || chCurve(Array.from({ length: p.length / 2 }, (_, i) => ({ x: p[i * 2], y: p[i * 2 + 1] }))).flatMap((s, i) => (i ? s.slice(1) : s)))) : e.seg;
};
