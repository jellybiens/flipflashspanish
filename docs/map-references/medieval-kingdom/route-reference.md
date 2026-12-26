# Medieval Kingdom: route reference

Stage 1 of the world-map redesign: the gameplay geometry of world `w1` as it is in the game, so that new artwork can be
planned around it. Exported on 25 December 2026 from the running game at commit `bb50b65`. The game reads none of these files.

**In the game since December 2026.** This page is the plan it was made from, and says "today" for the map before it. How the
map works now is in `docs/medieval.md`; the places and paths that count are the ones in the code.

**Changed for the redesign.** Everything else is as it was in the game.

1. The routes at levels 8 (`mix:1a`), 13 (`verbs:4`) and 15 (`prog-reg`) no longer run together; see "Levels 8, 13 and 15".
2. There are three new things to find: a bonus at the moated castle north of level 6, with a bridge to it, a bonus in the mine
   behind the checkpoint boss, and a chest, `chest:1d`, in the old keep north of level 11; see "The two bonuses" and "The chest
   in the old keep".
3. The path from the world boss to the exit goes through the gate of the dragon castle; see "The way to the exit".
4. The game will draw the paths, and the bridges will be still sprites. The background has neither, only clear ground for them;
   see "Layers, clear ground and bridges".

| File | What |
|---|---|
| `route-blueprint.png` | The routes and places, true to scale, with the legend below the map |
| `routes.json` | The same as data, with exact coordinates |

On the blueprint "Infinitives and Present 2" is shortened to "Present 2". `routes.json` has the full names.

## Where the geometry comes from

| What | Where (`src/features/adventure/`) |
|---|---|
| Which levels there are, their order, forks, shortcuts, side trips | `CH_WORLD_DEFS` in `curriculum/worlds.js`, read by `chCurriculum()` in `rules/lessons.js` |
| Where each place stands (`at`) and extra bends (`via`) | `CH_LANDS.w1` in `map/world-lands.js` |
| World coordinates and the planned roads | `chAtlas()` in `map/atlas.js`, with `chCurve()` in `map/geometry.js` |
| The picture, its position, and the painted paths | `CH_ART.w1` in `map/world-pictures.js` |
| Arrows on the paths | `map/arrows.js` |
| Buttons, chests, bosses, gateway | `map/places.js` and `map/marks.js` |
| Moving pictures | `map/sprites.js` |
| Canvas tiles, painted in a worker | `map/land.js`, `map/tiles.js`, `map/painter.js` |

The connections come from the curriculum alone. The map only says where they run.

## Reading the coordinates

- One coordinate system covers all eight worlds. x grows to the east. y grows to the **south**, so it falls as the player
  climbs north: the entry is at y 931 and the exit at y -2790.
- The code writes places as `[px, n]`, east of the middle and north of a base line. In `routes.json` they are converted:
  `x = 500 + px`, `y = 250 - n`.
- The present picture is 460 x 568 pixels at 7.8 map units a pixel, with its corner at (-1288.5, -3047.4). It covers
  3588 x 4430.4 units. `routes.json` has the formulas for picture and blueprint pixels.
- The world itself takes up y 1100 to -2790. The picture is larger, for the sea around it.
- The middle of the screen can move between x -350 and 1350, and no further south than y 890. What lies far outside that
  is seen only at the edge of the screen or from far away.

## How the routes connect

    entry > 1 > 2 > 3 > fork 1 (west 4 5, east 6 7) > 8 > fork 2 (west 9 10 11, east 12 13 14) > 15 > 16 > world boss > exit

- **Forks.** One lane is enough: the level where they meet opens as soon as either is finished. The other stays open to play.
- **Shortcuts.** `cut:1a` leads from 3 to 8 and `cut:1b` from 8 to 15. Each stands in for both lanes of its fork.
- **Side trips**, all optional: 4 > `words:people` > `chest:1a`; 9 > `words:age` > `chest:1b`; 13 > `pres-irr` > `cp3:w1`
  (the checkpoint boss); and, new, 6 > `bonus:castle`,
  `cp3:w1` > `bonus:mine` and 11 > `chest:1d`.
- **World boss.** `wb3:w1` appears when the end of the main road is reached: every required level is finished, passed by a
  shortcut, or on a lane that was left aside. It opens the exit.

A route is called `from>to`, as in the code. The code says `start` and `pass` where `routes.json` has `entry` and `exit` in
the `from` and `to` fields; the route ids themselves are unchanged.

## Levels 8, 13 and 15

In the game, some routes at these levels share the same ground: east of 8, the ones from 7 and to 12 for about 160 units;
west of 15, the ones from 11 and to 16 for a short way; and south-east of 13, the one from 12 and the side trip leave only 14
degrees between them. In the blueprint each route has its own direction, at least 52 degrees from the next,
and they touch only at the level itself. Routes come in from below or the side and leave at the top.

| Side of level 8 | Route | Course |
|---|---|---|
| South-west | in from 5, `words:connectors>mix:1a` | as in the game |
| South | in from the first shortcut, `cut:1a>mix:1a` | **new**, straighter |
| South-east | in from 7, `words:basic>mix:1a` | **new**, passes further south |
| North-west | out to 9, `mix:1a>words:food` | as in the game |
| North | out to the second shortcut, `mix:1a>cut:1b` | **new**, leaves straight up |
| North-east | out to 12, `mix:1a>verbs:3` | **new**, passes further north |

| Side of level 13 | Route | Course |
|---|---|---|
| South, a little east | in from 12, `verbs:3>verbs:4` | **new**, swings further west and arrives from below |
| North-east | out to 14, `verbs:4>pres-reg` | as in the game |
| East | side trip, `verbs:4>pres-irr` | **new**, leaves a little lower |

| Side of level 15 | Route | Course |
|---|---|---|
| West, a little south | in from 11, `words:numbers>prog-reg` | **new**, passes further south |
| South | in from the second shortcut, `cut:1b>prog-reg` | **new**, arrives from straight below |
| East | in from 14, `pres-reg>prog-reg` | as in the game |
| North-west | out to 16, `prog-reg>mix:1b` | **new**, leaves upwards |

No level moved, and no id, order or connection changed. In `routes.json`, `changedForRedesign` lists these nine routes and the
way to the exit. Their `waypoints` are the new course and `inGameNow` has the one in the game. `plannedCurve` is always the
game's own.

The paths are painted into the present picture, so the new course must not go into the game before the new artwork does:
the arrows would leave the paths.

## Layers, clear ground and bridges

Paths and bridges can be moved without editing the background, because neither is part of it. From back to front:

1. Background: land, water and scenery, with no paths and no bridges
2. Paths, drawn by the game
3. Bridges, as still sprites. They cover the path below them, so the planks show and no gap has to be made in the path
4. Arrows
5. Animated sprites
6. Levels, treasures, bosses and names

**The background** leaves room for them:

- **Clear ground.** Open, flat ground without trees, rocks, buildings or cliffs, in a strip 96 units wide along every route,
  except where it is hidden, and in a circle round every place: 75 units radius for a level, treasure or bonus, 85 for the checkpoint
  boss, 110 for the world boss. It is the sand-coloured area on the blueprint and `clearGround` in `routes.json`. For
  comparison, the sand of today's painted paths is about 45 units wide, with a darker edge.
- **Nothing drawn in it.** Plain ground, such as short grass: no sand, bridges, arrows, markers or chests.
- **Water without a break.** Rivers and the moat run on under every bridge, with plain, low banks on both sides.

**The bridges** are 100 units wide. `x`, `y` in `routes.json` is the middle, and `length` how far each one reaches.

| Bridge | On the route | From | To | Sprite |
|---|---|---|---|---|
| `bridge:west` | 3 to 4 | (290, -232) | (165, -232) | level |
| `bridge:middle` | 3 to the first shortcut | (465, -335) | (465, -525) | upright |
| `bridge:east` | 7 to 8 | (1080, -698) | (946, -765) | diagonal |
| `bridge:mine` | `pres-irr` to the checkpoint boss | (975, -1232) | (1190, -1232) | level |
| `bridge:castle` | 6 to `bonus:castle` | (801, -235) | (801, -405) | upright, **new** |

The first four are where the present picture has a bridge. Pixel art gets ragged when it is turned, so a bridge is not rotated
to fit its route: there are three sprites, level, upright and diagonal, and the diagonal one can be mirrored. If each is made
of two ends and a middle piece that repeats, one sprite serves every length.

**What can move without new artwork:** a path within its clear ground, and a bridge along its water, wherever both banks are
clear. Only a move onto trees, rocks or buildings, or a change of the water itself, needs the background edited.

## The way to the exit

After the world boss the path goes through the gate of the dragon castle and comes out behind it, `wb3:w1>pass`:

- **Boss to gate**, (513, -2080) to (514, -2150): clear ground. The boss's own button covers most of it.
- **Inside and behind the castle**, to (527, -2650): `hidden` in `routes.json`. No path or arrow is drawn and no clear ground is
  needed, so the castle and its dragon can stay where they are.
- **Behind the castle to the exit**, (525, -2790): visible, with clear ground.

The castle needs its gate at the middle, facing south, in line with the boss. Its outline on the blueprint and in `landmarks` is
a rough reservation. Where the path comes out depends on the height of the castle and the dragon, and is settled in Stage 2.

## The two bonuses

A bonus is not a chest: there is no chest to see, the castle or the mine itself is the thing to tap. The blueprint marks the spot
with a purple diamond.

| | Castle bonus | Mine bonus |
|---|---|---|
| Id | `bonus:castle` at (800, -502) | `bonus:mine` at (1450, -1504) |
| Route | `verbs:2>bonus:castle`, from level 6 over `bridge:castle` | `cp3:w1>bonus:mine`, from the checkpoint boss into the mine |
| Opens | when level 6 is finished | when the checkpoint boss is beaten |

- **What it does.** Tapping the castle opens its door, and the player gets a useful item or coins, as from a normal chest. No round is
  played for it. The mine gives a reward in the same way; what is seen there when it opens is still to be chosen.
- **The door** is a sprite of its own, `Castle door` in `world-layout.json`: shut, opening once, then open for good.
- **New for the game.** Unlike a chest or a level, a bonus is a kind of place the game doesn't have. Stage 5 needs a small rule for
  it, a way to save that it was taken, and its look before, ready and after. Opening after a boss is new too: the rule of the
  chests (`chChest`) only knows lessons. A sprite that plays once, when tapped, is new as well: today's
  sprites repeat for ever.
- The moated castle needs its gate to the south, in line with the bridge, and the mine its opening to the south, towards the boss.
- `bridge:castle` runs from (801, -235) to (801, -405) and is 100 units wide.

## The chest in the old keep

A side trip from level 11 (`words:numbers`) north to the ruin, through its gate, to a chest in the courtyard.

| | |
|---|---|
| Chest | `chest:1d` at (-258, -1795) |
| Route | `words:numbers>chest:1d`, optional. From the gate, (-260, -1680), it is `hidden` |
| Opens | when level 11 is finished; there is no extra lesson on the way |
| Reward | 40 coins and no item, which the game's own rule (`chChest`) gives a chest with this id |

To put it in the game (Stage 5): add `['words:numbers', ['chest:1d']]` to `offs` of `w1` in `curriculum/worlds.js`, its spot to `at`,
its path to `routes`, and its position to `tests/browser/medieval.js`. The rules and the saves need no change: opened chests are
saved by id. Players who are already past level 11 can open it at once. The keep needs its gate to the south, and an open
courtyard with room for the chest.

In `routes.json`, `addedForRedesign` lists the new parts, and each carries `added: true`. The new routes have no
`plannedCurve`, because the game doesn't know them yet.

## What is calculated while the game runs

- **Planned roads** (`plannedCurve`): a smooth curve through the places and the `via` bends (Catmull-Rom, as cubic Bezier
  pieces: one start point, then three points for each piece). Moving a place reshapes the stretches next to it.
- **Painted paths** (`waypoints`, or `inGameNow` for the changed ones): fixed points in the code,
  joined by the same curve. The points are not evenly spaced.
- **Lengths** (`length`) were measured for this export. They are not in the code.
- **Exit**: x is halfway between the middles of worlds 1 and 2; y is the top of the world (`250 - tall`).
- **Arrows**: one about every 84 units, left out near places, names and other roads.
- **Roaming bosses**: they have no place of their own. They take one of the six `rest` spots, depending on progress. No
  regional boss belongs to this world.
- **A level missing from `at`** is put about 190 units further north, 150 to the side. So a new level never breaks the map,
  but it does need a real spot.

## What can move, and what cannot

**Fixed.** These are in people's saves or in the rules: all ids, the order and connections of the levels, which levels are
required, and what each shortcut stands in for.

**Can move without touching progress.** No position is saved. But a change has to be made in more than one place today:

| Change | Edit |
|---|---|
| Move a level, chest or boss | `at`, the ends of its painted routes, and the expected position in `tests/browser/medieval.js` |
| Change the course of a path | `routes` in `CH_ART.w1`, and the picture, because the paths are painted into it |
| Spots for roaming bosses | `rest` in `CH_ART.w1` |
| A sprite: place, size, speed, frames | One entry in `sprites` |

**Moves other worlds.** The height of the world (`tall`) sets the exit, and every later world starts from there.

**Adding a level.** An optional one, on a side trip, is safe. A required one is a change of gameplay: players in the middle of
this world would then have to finish it before the world boss.

**Room to leave.** A level is a circle of 47.5 units radius, the checkpoint boss 57.5, the world boss 66. Arrows keep 56 (78
at the world boss) plus their own size clear, and a name needs about 66 to each side and 104 below the middle.

## Differences and limits found

1. **Two courses for the same roads.** In the game, the planned road and the painted path differ by up to 232 units (7 to 8)
   between levels. The arrows and the picture use the painted one. The planned one is used for the drawn land that appears
   when the picture can't load, and to keep roaming bosses off the road. The blueprint shows the painted one, or the new
   course at levels 8, 13 and 15.
2. **Two starting points.** The code's own start is (570, 595); the painted path starts at the harbour, (466, 931). Nothing
   depends on either. `routes.json` has both.
3. **The last stretch has no path.** From the world boss to the exit, 711 units, the present picture shows none and the game
   puts no arrows there. The blueprint now has one, through the castle (see "The way to the exit").
4. **One side trip crosses grass.** The route from 4 to `words:people` and `chest:1a` is in the data, but no path was painted.
5. **Shared ground.** At levels 8, 13 and 15 some routes run together in the game. The blueprint solves this.
6. **Small rounding.** Some painted paths end 1 or 2 units from the middle of their place. It can't be seen.

## What the renderer can already do

From back to front:

1. Sea and the picture of the world, then the arrows, all on the same canvas tiles
2. Sprites (`ch-map-life`)
3. Buttons, chests, bosses and gateway
4. Mist and clouds

| Needed for the redesign | Today |
|---|---|
| Static background, separate from gameplay | **Yes.** One picture for each world |
| Animated sprites, separate from the background | **Yes.** Strips of equal frames side by side, transparent, with their own position, anchor, size, frame order and times. `sprites` is empty at present, but it is tested |
| Reduced motion, pausing out of view and in the background | **Yes** |
| Offline use of pictures and sprites | **Yes.** The build finds them by their names in the code |
| Zoom and panning with sprites | **Yes.** They move as one with the map |
| Scenery in front of the buttons | **No.** Needs one more layer |
| Still sprites, such as bridges | **Nearly.** A sprite with one frame works today, but lies above the arrows. Painting it on the tiles puts it below them |
| Paths separate from the picture | **Not yet.** They are painted into it; only the arrows are separate. To be built in Stage 5 |

## Before the world blueprint is designed

1. **Decided: paths and bridges are not in the background.** The game draws the paths as pixel art, and the bridges are still
   sprites. See "Layers, clear ground and bridges". This is new work for Stage 5, but small: the other worlds' roads are already
   drawn on the same tiles, and the bridges can be painted there too, between the paths and the arrows.
2. **One pixel size for everything.** A sprite matches the background only at the same map units a pixel, 7.8 today. The old
   dragon strip was used at 3.1, so its pixels were finer. Choose the size first: it sets the size of every image.
3. **Size of generated images.** Retro Diffusion makes at most 512 pixels a side. Today's picture is 460 x 568: a 340 x 512
   original with sea added around it. More detail means several pieces with matching edges.
4. **Large moving water.** Whole rivers or the sea as sprites would be large strips. Small repeated pieces, such as glints, foam
   and one waterfall, are the safer plan. The speed must be measured on a phone-sized screen; it has not been for many sprites.
5. **The two courses of the roads** should become one, so that a route is changed in one place.

## How this fits the new code structure

The move to Vite and modules is finished, so nothing has to wait for it, and no new renderer is needed. Suggested for Stage 5:
one folder for each world, `src/features/adventure/map/worlds/medieval/`, with

- `routes.json`: positions and waypoints only. The connections stay in the curriculum, so there is never a second version of
  the rules. The ends of a path are taken from its places and not written twice.
- `layout.json`: landmarks, clearances, reserved spots. For planning, and for tests that nothing covers a path.
- `sprites.json`: what `CH_ART.w1.sprites` holds today, and the bridges.

`atlas.js`, `world-pictures.js` and `sprites.js` would read these. The other seven worlds would stay as they are.
