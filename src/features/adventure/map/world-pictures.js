// Worlds with a painted picture instead of drawn land. How to make or change one: docs/medieval.md.

import { chCurve } from './geometry.js';

// Worlds with a painted picture instead of drawn land. Everything about the picture is said here, in the map's own
// coordinates; how it was made and how to change it is in docs/medieval.md.
//   src, w, h      the picture and its size in picture pixels        x, y, s   its corner, and map units per pixel
//   sea            the sea round it, from south to north             foot      where the clouds close it at the bottom
//   north          where its land ends and the sea begins
//   rest           open spots where a wandering boss can stand
//   routes         where the paths run between the places, as x, y, x, y …; for the paths the game paints and for the
//                  arrows. The curriculum alone says which roads there are. An empty one has nothing to show.
//   hidden         stretches of them that run inside a building: no path is painted within these, as x0, y0, x1, y1
//   trails         paths that belong to no road between two places
//   bridges        still pictures over the water, on top of the paths: src, x, y
//   sprites        what moves: src, a strip of frames side by side; w, h, one frame; x, y, its corner; ms, how long a
//                  frame stays; show, the frames in order, if not one after another. A later one stands in front.
//                  low: lies below the bridges.  shut: a place that is opened once; its frames play then, and the last stays.
//                  gift: only there while that treasure waits to be taken
// Bridges and sprites are placed in pixels of the picture, from its top left corner.
const GLINT = [...Array(24).fill(0), 1, 2, 3, 4, 5]; // a glint on the sea, now and then
const GRAZE = [...Array(9).fill(0), 1, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 2, 1]; // a sheep: head up, then eating
const STORM = [...Array(38).fill(-1), 0, 1, 2, 3, 4, 5, ...Array(20).fill(-1)]; // lightning, once in eight seconds
const SPARK = [0, 1, 2, 1, 0, ...Array(27).fill(-1)]; // sun on the water
export const CH_ART = {
  w1: {
    src: 'assets/maps/medieval/base.webp', w: 460, h: 568, x: -1288.5, y: -3047.4, s: 7.8,
    sea: ['#1a47ab', '#1a47ab', '#1a47ab'], foot: [1350, 1760], north: -2788,
    routes: {
      'words:articles>words:family': [466, -208, 399, -220, 330, -224, 261, -224, 193, -233, 136, -268, 116, -333],
      'words:family>words:connectors': [116, -333, 85, -391, 44, -441, -1, -487, -33, -544],
      'words:connectors>mix:1a': [-33, -544, -29, -615, -17, -685, 29, -740, 90, -777, 156, -805, 224, -825, 293, -846, 362, -864, 429, -888, 490, -926],
      'words:articles>verbs:2': [466, -208, 532, -192, 599, -186, 667, -183, 734, -187, 802, -185],
      'verbs:2>words:basic': [802, -185, 864, -213, 928, -238, 988, -272, 1042, -315, 1085, -368, 1113, -430, 1118, -499, 1122, -567],
      'words:basic>mix:1a': [1122, -567, 1108, -632, 1072, -690, 1018, -735, 950, -766, 875, -786, 800, -798, 725, -809, 650, -830, 565, -870, 490, -926],
      'words:articles>cut:1a': [466, -208, 466, -283, 466, -358, 466, -434, 464, -509, 451, -583],
      'cut:1a>mix:1a': [451, -583, 452, -652, 462, -721, 478, -790, 488, -858, 490, -926],
      'mix:1a>words:food': [490, -926, 432, -959, 371, -985, 314, -1020, 256, -1052, 193, -1074],
      'words:food>words:greetings': [194, -1074, 134, -1107, 69, -1128, 5, -1153, -56, -1183],
      'words:greetings>words:numbers': [-56, -1183, -115, -1235, -162, -1297, -184, -1372, -173, -1448],
      'words:numbers>prog-reg': [-173, -1448, -162, -1512, -130, -1566, -78, -1606, -18, -1636, 43, -1656, 110, -1668, 178, -1673, 247, -1674, 315, -1672, 384, -1675, 453, -1691, 521, -1721],
      'mix:1a>verbs:3': [490, -926, 554, -969, 626, -996, 702, -1008, 778, -1010, 846, -1014, 903, -1043],
      'verbs:3>verbs:4': [903, -1043, 846, -1067, 786, -1097, 731, -1136, 691, -1182, 669, -1223, 654, -1261],
      'verbs:4>pres-reg': [654, -1261, 709, -1305, 767, -1346, 829, -1380, 886, -1422, 927, -1480],
      'pres-reg>prog-reg': [927, -1480, 897, -1545, 851, -1599, 793, -1641, 732, -1679, 662, -1696, 592, -1709, 521, -1721],
      'mix:1a>cut:1b': [490, -926, 488, -994, 474, -1062, 448, -1128, 414, -1192, 376, -1256, 350, -1324],
      'cut:1b>prog-reg': [350, -1324, 360, -1396, 390, -1462, 430, -1522, 472, -1582, 505, -1648, 521, -1721],
      'words:family>words:people': [116, -333, 75, -278, 25, -231, -33, -193],
      'words:people>chest:1a': [-33, -193, -96, -173, -163, -171, -228, -185],
      'verbs:4>pres-irr': [654, -1261, 713, -1247, 776, -1238, 841, -1238],
      'pres-irr>cp3:w1': [841, -1238, 912, -1232, 983, -1230, 1054, -1231, 1125, -1235, 1196, -1239, 1267, -1247, 1334, -1268, 1387, -1316],
      'words:food>words:age': [194, -1074, 141, -1039, 89, -1004, 33, -973, -25, -949],
      'words:age>chest:1b': [-25, -949, -98, -949, -171, -946, -243, -949],
      'verbs:2>bonus:castle': [802, -185, 802, -250, 801, -320, 800, -400, 800, -502],
      'cp3:w1>bonus:mine': [1387, -1316, 1410, -1368, 1436, -1412, 1450, -1452, 1450, -1504],
      'words:numbers>chest:1d': [-173, -1448, -221, -1502, -250, -1572, -260, -1680, -258, -1795],
      'start>words:subject': [466, 931, 459, 860, 442, 791, 409, 729, 371, 668, 343, 604, 339, 533, 341, 462, 362, 394, 387, 328, 404, 259, 420, 190],
      'words:subject>verbs:1': [420, 190, 371, 150, 321, 112, 270, 77, 225, 34],
      'verbs:1>words:articles': [225, 34, 271, -17, 323, -62, 378, -103, 425, -154, 466, -208],
      'prog-reg>mix:1b': [521, -1721, 478, -1772, 425, -1803, 366, -1824, 310, -1854],
      'mix:1b>wb3:w1': [310, -1854, 357, -1915, 418, -1961, 468, -2018, 513, -2080],
      'wb3:w1>pass': [],
    },
    hidden: [[-420, -2010, -90, -1690], [1380, -1640, 1520, -1470], [640, -760, 960, -470]],
    trails: [[466, 931, 468, 940, 469, 950], [513, -2080, 514, -2115, 514, -2150]],
    bridges: [
      { src: 'assets/maps/medieval/bridges/mine.webp', x: 290, y: 222 },
      { src: 'assets/maps/medieval/bridges/west.webp', x: 185, y: 350 },
      { src: 'assets/maps/medieval/bridges/east.webp', x: 284, y: 281 },
      { src: 'assets/maps/medieval/bridges/middle.webp', x: 218, y: 320 },
      { src: 'assets/maps/medieval/bridges/castle.webp', x: 260, y: 336 },
    ],
    sprites: [
      { id: 'sea-waves-west', src: 'assets/maps/medieval/animations/sea-waves-west.webp', w: 193, h: 531, x: 33, y: 21, ms: 140, low: true },
      { id: 'sea-waves-east', src: 'assets/maps/medieval/animations/sea-waves-east.webp', w: 186, h: 531, x: 234, y: 18, ms: 140, low: true },
      { id: 'river', src: 'assets/maps/medieval/animations/river.webp', w: 241, h: 332, x: 86, y: 120, ms: 120, low: true },
      { id: 'river-mouth', src: 'assets/maps/medieval/animations/river-mouth.webp', w: 23, h: 34, x: 74, y: 430, ms: 140, low: true },
      { id: 'waterfall', src: 'assets/maps/medieval/animations/waterfall.webp', w: 28, h: 58, x: 290, y: 132, ms: 100, low: true },
      { id: 'flag', src: 'assets/maps/medieval/animations/flag.webp', w: 15, h: 18, x: 180, y: 63, ms: 110 },
      { id: 'flag-2', src: 'assets/maps/medieval/animations/flag.webp', w: 15, h: 18, x: 279, y: 63, ms: 110, from: 3 },
      { id: 'sea-glint', src: 'assets/maps/medieval/animations/sea-glint.webp', w: 15, h: 7, x: 42, y: 323, ms: 120, show: GLINT, from: 5, low: true },
      { id: 'sea-glint-2', src: 'assets/maps/medieval/animations/sea-glint.webp', w: 15, h: 7, x: 402, y: 316, ms: 120, show: GLINT, from: 14, low: true },
      { id: 'sea-glint-3', src: 'assets/maps/medieval/animations/sea-glint.webp', w: 15, h: 7, x: 20, y: 120, ms: 120, show: GLINT, from: 21, low: true },
      { id: 'sea-glint-4', src: 'assets/maps/medieval/animations/sea-glint.webp', w: 15, h: 7, x: 430, y: 480, ms: 120, show: GLINT, from: 28, low: true },
      { id: 'sea-glint-5', src: 'assets/maps/medieval/animations/sea-glint.webp', w: 15, h: 7, x: 385, y: 30, ms: 120, show: GLINT, from: 10, low: true },
      { id: 'sea-glint-6', src: 'assets/maps/medieval/animations/sea-glint.webp', w: 15, h: 7, x: 60, y: 540, ms: 120, show: GLINT, from: 18, low: true },
      { id: 'harbour-waves', src: 'assets/maps/medieval/animations/harbour-waves.webp', w: 46, h: 15, x: 202, y: 548, ms: 140, low: true },
      { id: 'rowing-boat', src: 'assets/maps/medieval/animations/rowing-boat.webp', w: 29, h: 22, x: 254, y: 539, ms: 180, low: true },
      { id: 'dragon', src: 'assets/maps/medieval/animations/dragon.webp', w: 104, h: 72, x: 178, y: 31, ms: 150 },
      { id: 'flag-small', src: 'assets/maps/medieval/animations/flag-small.webp', w: 11, h: 10, x: 266, y: 285, ms: 110, from: 5 },
      { id: 'torch', src: 'assets/maps/medieval/animations/torch.webp', w: 6, h: 14, x: 219, y: 92, ms: 100 },
      { id: 'torch-2', src: 'assets/maps/medieval/animations/torch.webp', w: 6, h: 14, x: 238, y: 92, ms: 100, from: 3 },
      { id: 'campfire', src: 'assets/maps/medieval/animations/campfire.webp', w: 16, h: 17, x: 317, y: 209, ms: 110 },
      { id: 'lantern', src: 'assets/maps/medieval/animations/lantern.webp', w: 9, h: 13, x: 334, y: 184, ms: 160 },
      { id: 'windmill-sails', src: 'assets/maps/medieval/animations/windmill-sails.webp', w: 29, h: 29, x: 93, y: 452, ms: 140 },
      { id: 'smoke', src: 'assets/maps/medieval/animations/smoke.webp', w: 16, h: 24, x: 138, y: 365, ms: 130, from: 0 },
      { id: 'smoke-2', src: 'assets/maps/medieval/animations/smoke.webp', w: 16, h: 24, x: 188, y: 453, ms: 130, from: 4 },
      { id: 'smoke-3', src: 'assets/maps/medieval/animations/smoke.webp', w: 16, h: 24, x: 324, y: 413, ms: 130, from: 8 },
      { id: 'fountain-water', src: 'assets/maps/medieval/animations/fountain-water.webp', w: 23, h: 26, x: 223, y: 442, ms: 100 },
      { id: 'castle-door', src: 'assets/maps/medieval/animations/castle-door.webp', w: 12, h: 13, x: 262, y: 320, ms: 110, shut: 'bonus:castle' },
      { id: 'chest:1a', src: 'assets/maps/medieval/animations/chest.webp', w: 11, h: 13, x: 130, y: 358, ms: 130, shut: 'chest:1a' },
      { id: 'chest:1b', src: 'assets/maps/medieval/animations/chest.webp', w: 11, h: 13, x: 129, y: 260, ms: 130, shut: 'chest:1b' },
      { id: 'chest:1d', src: 'assets/maps/medieval/animations/chest.webp', w: 11, h: 13, x: 127, y: 152, ms: 130, shut: 'chest:1d' },
      { id: 'mine-gold', src: 'assets/maps/medieval/animations/mine-gold.webp', w: 13, h: 9, x: 345, y: 194, ms: 150, gift: 'bonus:mine' },
      { id: 'sheep', src: 'assets/maps/medieval/animations/sheep.webp', w: 14, h: 12, x: 258, y: 506, ms: 220, show: GRAZE, from: 0 },
      { id: 'sheep-right', src: 'assets/maps/medieval/animations/sheep-right.webp', w: 14, h: 12, x: 274, y: 500, ms: 240, show: GRAZE, from: 14 },
      { id: 'sheep-2', src: 'assets/maps/medieval/animations/sheep.webp', w: 14, h: 12, x: 286, y: 509, ms: 200, show: GRAZE, from: 7 },
      { id: 'shore-trees-west', src: 'assets/maps/medieval/animations/shore-trees-west.webp', w: 34, h: 23, x: 139, y: 496, ms: 180 },
      { id: 'shore-trees-east', src: 'assets/maps/medieval/animations/shore-trees-east.webp', w: 25, h: 22, x: 341, y: 476, ms: 180, from: 3 },
    ],
    rest: [[700, 143], [1215, -1612], [1192, -29], [-40, -1729], [732, -902], [-462, -200]],
    endless: [[222, -2072], [760, -2055]], // the endless runs, beside the boss
  },
  w2: {
    src: 'assets/maps/pirate/base.webp', w: 624, h: 592, x: -1805.6, y: -8162.8, s: 7.8,
    sea: ['#1a47ab', '#1a47ab', '#1a47ab'], north: -8163, dashes: true,
    tile: { src: 'assets/maps/pirate/animations/waves.webp', size: 96, ms: 500, not: 'assets/maps/pirate/no-waves.webp' },
    routes: {
      'pass>verbs:5': [],
      'verbs:5>words:possessives': [1270, -3951, 1134, -3986, 1010, -4036, 923, -4128, 844, -4235],
      'words:possessives>pret-reg': [844, -4235, 743, -4343, 655, -4448, 592, -4564, 545, -4696, 524, -4830, 513, -4968],
      'pret-reg>words:home': [513, -4968, 370, -4954, 239, -4963, 107, -4987, -20, -5022, -129, -5082],
      'words:home>words:size': [-129, -5082, -199, -5199, -222, -5324, -191, -5448, -129, -5558, -58, -5667],
      'words:size>mix:2a': [-58, -5667, -25, -5719, 20, -5784, 64, -5837, 113, -5885, 166, -5927, 222, -5963, 283, -5997, 347, -6026, 421, -6049, 480, -6065],
      'pret-reg>verbs:6': [513, -4968, 629, -5008, 746, -5068, 862, -5126, 993, -5172, 1108, -5203, 1245, -5240],
      'verbs:6>pret-irr1': [1245, -5240, 1340, -5362, 1374, -5496, 1342, -5639],
      'pret-irr1>verbs:7': [1342, -5639, 1292, -5747, 1225, -5846, 1147, -5940, 1064, -6017],
      'verbs:7>mix:2a': [1064, -6017, 1005, -6078, 952, -6108, 893, -6123, 831, -6128, 769, -6124, 706, -6113, 644, -6096, 577, -6081, 480, -6065],
      'pret-reg>cut:2a': [513, -4968, 597, -5074, 659, -5199, 698, -5324, 698, -5456, 659, -5589, 613, -5723],
      'cut:2a>mix:2a': [613, -5723, 609, -5800, 596, -5859, 573, -5918, 539, -5980, 480, -6065],
      'mix:2a>words:animals': [480, -6065, 541, -6105, 589, -6132, 640, -6155, 695, -6176, 755, -6193, 812, -6220, 867, -6255, 918, -6296, 966, -6343, 1006, -6399, 1051, -6484],
      'words:animals>words:demonstratives': [1051, -6484, 1040, -6596, 1005, -6696, 949, -6786],
      'words:demonstratives>mix:2b': [949, -6786, 878, -6860, 761, -6923, 628, -6954],
      'mix:2a>pret-irr2': [480, -6065, 395, -6090, 332, -6097, 269, -6091, 208, -6084, 150, -6074, 91, -6073, 32, -6080, -23, -6100, -75, -6132, -119, -6174, -168, -6242],
      'pret-irr2>verbs:8': [-168, -6242, -200, -6403, -179, -6554],
      'verbs:8>pret-mix': [-179, -6554, -119, -6683, -46, -6785, 41, -6869],
      'pret-mix>mix:2b': [41, -6869, 160, -6923, 316, -6954, 472, -6962, 628, -6954],
      'mix:2a>cut:2b': [480, -6065, 511, -6126, 523, -6200, 514, -6279, 498, -6334, 473, -6389, 427, -6460],
      'cut:2b>mix:2b': [427, -6460, 425, -6572, 441, -6673, 488, -6782, 550, -6876, 628, -6954],
      'mix:2b>wb3:w2': [628, -6954, 628, -7055, 628, -7157, 628, -7258],
      'pret-reg>words:colours': [513, -4968, 412, -4875, 330, -4800, 233, -4705, 154, -4608, 86, -4508, -1, -4417, -106, -4376, -238, -4357, -349, -4331],
      'words:colours>chest:2a': [-349, -4331, -455, -4260, -562, -4197, -682, -4214, -796, -4254],
      'verbs:6>tb-1': [1245, -5240, 1371, -5235, 1498, -5227, 1621, -5236, 1744, -5278, 1858, -5337, 1949, -5401, 2031, -5490],
      'tb-1>cp3:w2': [2031, -5490, 2071, -5604, 2079, -5729, 2071, -5854, 2094, -5971, 2157, -6065, 2243, -6135],
      'pret-irr2>pres-stem': [-168, -6242, -245, -6179, -325, -6131],
      'pres-stem>prog-irr': [-325, -6131, -420, -6121, -505, -6136],
      'prog-irr>chest:2b': [-505, -6136, -589, -6127, -648, -6131, -704, -6147, -753, -6172, -815, -6221, -858, -6262, -909, -6322],
      'words:animals>chest:2c': [1051, -6484, 1221, -6534, 1390, -6650, 1608, -6726, 1648, -6856],
      'cp3:w2>bonus:skull': [],
      'wb3:w2>pass': [],
    },
    hidden: [],
    trails: [],
    bridges: [],
    sprites: [
      { id: 'shore-1', src: 'assets/maps/pirate/animations/shore-1.webp', w: 143, h: 106, x: 101, y: 24, ms: 250, low: true },
      { id: 'shore-2', src: 'assets/maps/pirate/animations/shore-2.webp', w: 226, h: 346, x: 365, y: 24, ms: 250, low: true },
      { id: 'shore-3', src: 'assets/maps/pirate/animations/shore-3.webp', w: 35, h: 38, x: 330, y: 128, ms: 250, low: true },
      { id: 'shore-4', src: 'assets/maps/pirate/animations/shore-4.webp', w: 303, h: 98, x: 62, y: 174, ms: 250, cols: 13, n: 16, low: true },
      { id: 'shore-5', src: 'assets/maps/pirate/animations/shore-5.webp', w: 62, h: 91, x: 303, y: 272, ms: 250, low: true },
      { id: 'shore-6', src: 'assets/maps/pirate/animations/shore-6.webp', w: 217, h: 116, x: 103, y: 297, ms: 250, low: true },
      { id: 'shore-7', src: 'assets/maps/pirate/animations/shore-7.webp', w: 98, h: 44, x: 453, y: 396, ms: 250, low: true },
      { id: 'shore-8', src: 'assets/maps/pirate/animations/shore-8.webp', w: 180, h: 74, x: 303, y: 430, ms: 250, low: true },
      { id: 'shore-9', src: 'assets/maps/pirate/animations/shore-9.webp', w: 127, h: 68, x: 133, y: 413, ms: 250, low: true },
      { id: 'shore-10', src: 'assets/maps/pirate/animations/shore-10.webp', w: 106, h: 69, x: 82, y: 453, ms: 250, low: true },
      { id: 'shore-11', src: 'assets/maps/pirate/animations/shore-11.webp', w: 225, h: 82, x: 166, y: 510, ms: 250, low: true },
      { id: 'shore-12', src: 'assets/maps/pirate/animations/shore-12.webp', w: 62, h: 49, x: 404, y: 543, ms: 250, low: true },
      { id: 'palms-1', src: 'assets/maps/pirate/animations/palms-1.webp', w: 36, h: 19, x: 427, y: 139, ms: 500 },
      { id: 'palms-2', src: 'assets/maps/pirate/animations/palms-2.webp', w: 19, h: 17, x: 331, y: 269, ms: 500 },
      { id: 'palms-3', src: 'assets/maps/pirate/animations/palms-3.webp', w: 21, h: 20, x: 247, y: 369, ms: 500 },
      { id: 'palms-4', src: 'assets/maps/pirate/animations/palms-4.webp', w: 19, h: 13, x: 370, y: 130, ms: 500 },
      { id: 'palms-5', src: 'assets/maps/pirate/animations/palms-5.webp', w: 19, h: 16, x: 480, y: 383, ms: 500 },
      { id: 'palms-6', src: 'assets/maps/pirate/animations/palms-6.webp', w: 15, h: 12, x: 271, y: 299, ms: 500 },
      { id: 'palms-7', src: 'assets/maps/pirate/animations/palms-7.webp', w: 16, h: 13, x: 424, y: 328, ms: 500 },
      { id: 'palms-8', src: 'assets/maps/pirate/animations/palms-8.webp', w: 17, h: 13, x: 447, y: 334, ms: 500 },
      { id: 'palms-9', src: 'assets/maps/pirate/animations/palms-9.webp', w: 25, h: 16, x: 414, y: 428, ms: 500 },
      { id: 'palms-10', src: 'assets/maps/pirate/animations/palms-10.webp', w: 16, h: 10, x: 166, y: 410, ms: 500 },
      { id: 'palms-11', src: 'assets/maps/pirate/animations/palms-11.webp', w: 19, h: 14, x: 130, y: 174, ms: 500 },
      { id: 'waterfall', src: 'assets/maps/pirate/animations/waterfall.webp', w: 49, h: 34, x: 143, y: 323, ms: 250 },
      { id: 'cave-glow', src: 'assets/maps/pirate/animations/cave-glow.webp', w: 35, h: 20, x: 95, y: 205, ms: 250 },
      { id: 'skull-glow', src: 'assets/maps/pirate/animations/skull-glow.webp', w: 104, h: 105, x: 443, y: 174, ms: 250 },
      { id: 'mist', src: 'assets/maps/pirate/animations/mist.webp', w: 191, h: 121, x: 424, y: 181, ms: 125, cols: 20, n: 64 },
      { id: 'lightning', src: 'assets/maps/pirate/animations/lightning.webp', w: 129, h: 114, x: 460, y: 136, ms: 125, show: STORM },
      { id: 'flag-skull', src: 'assets/maps/pirate/animations/flag-skull.webp', w: 18, h: 22, x: 486, y: 181, ms: 125 },
      { id: 'flag-tower', src: 'assets/maps/pirate/animations/flag-tower.webp', w: 23, h: 24, x: 517, y: 162, ms: 125 },
      { id: 'flag-town', src: 'assets/maps/pirate/animations/flag-town.webp', w: 16, h: 15, x: 356, y: 388, ms: 125 },
      { id: 'flag-fort', src: 'assets/maps/pirate/animations/flag-fort.webp', w: 20, h: 26, x: 261, y: 447, ms: 125 },
      { id: 'ship', src: 'assets/maps/pirate/animations/ship.webp', w: 67, h: 78, x: 478, y: 480, ms: 125 },
      { id: 'kraken', src: 'assets/maps/pirate/animations/kraken.webp', w: 163, h: 103, x: 239, y: 26, ms: 125, cols: 24, n: 32 },
      { id: 'lighthouse', src: 'assets/maps/pirate/animations/lighthouse.webp', w: 137, h: 59, x: 440, y: 343, ms: 125, cols: 29, n: 32 },
      { id: 'chest:2a', src: 'assets/maps/medieval/animations/chest.webp', w: 11, h: 13, x: 124, y: 493, ms: 130, shut: 'chest:2a' },
      { id: 'chest:2b', src: 'assets/maps/medieval/animations/chest.webp', w: 11, h: 13, x: 110, y: 228, ms: 130, shut: 'chest:2b' },
      { id: 'chest:2c', src: 'assets/maps/medieval/animations/chest.webp', w: 11, h: 13, x: 438, y: 160, ms: 130, shut: 'chest:2c' },
      ...[[372, 288, 43], [481, 332, 62], [321, 207, 63], [83, 42, 57], [505, 44, 52], [563, 96, 11], [113, 393, 62], [96, 319, 13], [296, 513, 56], [209, 408, 40], [539, 225, 33], [561, 316, 13], [497, 533, 33], [615, 111, 19], [225, 30, 8], [529, 481, 51], [599, 35, 59], [540, 377, 9], [182, 153, 9], [608, 217, 27], [129, 178, 27], [102, 557, 13], [175, 275, 43], [166, 573, 19], [141, 314, 26], [558, 526, 58], [485, 440, 16], [435, 404, 56], [464, 140, 9]].map(([x, y, from], i) => ({ id: `glint-${i + 1}`, src: 'assets/maps/pirate/animations/glint.webp', w: 5, h: 5, x, y, ms: 125, show: SPARK, from, low: true })),
    ],
    rest: [[-1000, -4900], [1900, -4600], [1890, -6000], [-300, -5700], [60, -6900], [1280, -7000], [-1080, -5650]],
  },
};
// A picture that can't be had (no network on the first visit) leaves the drawn land in its place.
export const chArtState = {};
export const chArtOf = (R) => (R && CH_ART[R.id] && chArtState[R.id] !== 'failed' ? CH_ART[R.id] : null);
// Beside a painted world the land that is not open yet stays wholly behind the clouds, and no road leads there.
export const chHiddenLand = (R) => !!(chArtOf(R) || chArtOf(R.before));
// A path written as x, y, x, y …, as one smooth curve.
export const chPathCurve = (p) => chCurve(Array.from({ length: p.length / 2 }, (_, i) => ({ x: p[i * 2], y: p[i * 2 + 1] }))).flatMap((s, i) => (i ? s.slice(1) : s));
export const chRoadName = (e) => `${e.a.id || e.a.type}>${e.b.id || e.b.type}`;
// The stretch of road between two places as it is painted, or as it is planned.
export const chRoute = (R, e) => {
  const p = ((chArtOf(R) || {}).routes || {})[chRoadName(e)];
  return p ? (p.length < 4 ? null : (e.painted = e.painted || chPathCurve(p))) : e.seg;
};
