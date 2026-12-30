# World map: drawing and performance

Measured with Chromium at 360x740, 3x pixels, on a four times slower processor, everything unlocked. Time per frame is
the median over 45 frames; 16 ms is 60 frames a second. A phone's graphics chip differs, so read these as comparisons.

## What was slow

Before, the whole map was one SVG of about 3,600 elements, and each frame rewrote its transform and two inherited
CSS variables.

| Zooming out, per frame | ms |
|---|---|
| Working out styles again: the variables reached every element | 94 |
| Layout: SVG text is laid out again whenever its scale changes (231 texts) | 58 |
| Sorting into layers and painting, worse because of endless small animations | 65 |
| Drawing the shapes | 32 |

So the number of shapes was not the main problem; touching all of them in every frame was.

## Stage 3: move the map as one piece

The world keeps its own coordinates and is moved by one CSS transform. Names and the flag live in a layer that does not
scale. Places grow in four steps instead of continuously. Animations stop when zoomed out.

## Stage 4: scenery as pictures, places as elements

Three ways of drawing the scenery were built and measured in the same set-up:

| ms a frame | Before | Stage 3: one SVG, moved as a piece | One canvas, redrawn each frame | **Image tiles, moved by the browser** |
|---|---|---|---|---|
| Zooming out | 232 | 29 | 196 | **9** |
| Zooming in | 113 | 28 | 127 | **9** |
| Moving, normal view | 25 | 24 | 73 | **10** |
| Moving, overview | 72 | 25 | 46 | **9** |

- **Tiles** (`chArt`): ground, rivers, roads, trees and shores are painted once onto 512px pictures by a worker,
  so the page never waits for them. Moving and zooming then only moves finished pictures.
- **Sizes**: each size has twice the detail of the last. Size 0 covers the whole known land and shows until something
  sharper is ready; size 1 is exactly the overview and is prepared in advance; closer sizes are painted for what is in
  view. Sizes that are only passed through while zooming are skipped.
- **Memory**: about 45 to 65 MB on phones, just under 100 MB on a large desktop window; old tiles are dropped.
- **Elements**: places, bosses, gates and gateways stay real, focusable elements on top, about 150 for a new
  player instead of 1,770. Regions out of view are left out of the drawing.
- **One source**: the scenery is still described by the same shapes (`src/features/adventure/map/world-symbols.js`), in the same coordinates.
- **Without workers** the page paints the tiles itself, a few milliseconds a frame.

### Why not image files?

The same picture as WebP files would be about 0.5 MB for the overview and 5.6 MB for the normal view, in some 700 files,
to download and keep for offline use. They could not show progress (walked roads, open side paths) or the land
discovered so far, and would have to be made again after each change. Painted on the device, the pictures cost no
download, fit every screen exactly, and take about a quarter of a second to appear the first time.

## The lands: planned by hand, drawn by one engine

The graph of lessons (`CH_WORLD_DEFS`) decides what is open and what follows what. `CH_LANDS` is the plan of each world:
where its places lie, the bends in the roads between them, the coast on both sides, and what the land is made of.
Everything is written as `x, n`: `x` from the middle of the land, `n` northward from its entrance. A lesson the plan
doesn't know yet is put on the road by itself, and `npm test lands` reports it.

| World | Its shape |
|---|---|
| Medieval Kingdom | A river valley: village, castle in a lake, forest on a western cape, mountain passes |
| Pirate Archipelago | Only islands: a crescent harbour, a broken ring round a lagoon, a claw with the fortress |
| Prehistoric Wilderness | A winding river, the road round the rim of a crater, plains with a waterhole |
| Steampunk Empire | Streets with corners, docks like a comb, the road round a giant cogwheel |
| Sci-Fi Frontier | Land floating in space, split by a canyon; the station on an island of its own |
| Enchanted Forest | A curling path, a heart-shaped lake, two dense woods, the roots of the elder tree |
| Desert Kingdom | Oases, a town in the bend of a river, table mountains |
| Underwater World | A reef that drops away on all sides, a kelp forest with a current, deep trenches |
| Ancient Civilisations | A coast with temples, a jungle of pyramids, the mountain of the gods |
| Cosmic Realm | Crystal gardens, a road past craters, a ring of light at the end |

How it is worked out:

- `chAtlas`: places and roads only (points and curves), for all worlds at once.
- `chContinent`, `chGeo`: the shapes of one land, when it is first drawn. Lands that follow each other share one coast.
  `chIsWet` answers whether a point is dry; places, props and bridges all ask it.
- `chScatter`: landmarks, then mountain ranges, woods, small things in uneven patches, and what floats round the land.
- `chArtLayers`, `chRegionArt`, `chFormArt`: sea, shoals, cliffs, ground, beaches, then water and heights, roads,
  bridges (wherever a road runs over something wet) and scenery. All of it is painted onto the image tiles above, so it
  costs nothing while the map moves.

Measured side by side with the version before (3x screen, processor four times slower, everything open; two runs each):

| ms | Before | Reshaped |
|---|---|---|
| Zooming out, a frame | 17, 21 | 23, 16 |
| Zooming in, a frame | 30, 31 | 36, 26 |
| Moving, normal view, a frame | 18, 26 | 26, 19 |
| Moving, overview, a frame | 25, 15 | 18, 15 |
| Opening the map cold, new player (median of six) | 788 | 706 |

So there is no measurable difference. In the app the map is prepared while the main menu is open.

To look at all lands: `npm test lands -- some-folder`.

The Medieval Kingdom and the Pirate Archipelago are painted pictures on the same tiles instead: see `docs/medieval.md` and
`docs/pirate.md`. Their plans stay in `CH_LANDS`, for the places and in case a picture can't be loaded.

## Clouds

`map/clouds.js`. Pixel-art clouds lie round the whole map and over every world that is still to come.

- **One pattern repeats:** seven clouds (`map/cloud-shapes.js`, text of 5 KB, so they are there at once and without a network), laid
  out on 256 x 192 pixels. A cloud of the pattern is there if it lies beyond the edge, so the edge may have any shape (`EDGES`)
  and there are no seams. It is painted in squares of one pattern, only near the screen; far ones are let go.
- One pixel is 7.8 map units, as in the painted worlds. A darker layer lies behind, and the two sway against each other.
- **Colours:** `clouds` of a land in `CH_LANDS` names them from south to north, such as `[[0, 'white'], [4550, 'storm']]`; between
  two places they change step by step. Without it they are white. The names are in `CH_CLOUD_COLOURS`: three shades each, so a
  new colour needs no new art.
- When a world opens, the clouds over it part to the west and the east (`chLiftMist`), and the map moves up between them.

Checked by `tests/browser/clouds.js`.

## The screen before the map

The first time the map opens after the app has started it is covered (`map/loading.js`) until it is whole: the painted
lands, what moves in them (`chLife.loaded`) and the squares of land on the screen (`chArt.loaded`). At least half a second,
so that it does not flash; after 15 seconds the map opens with what there is. A picture that can't be had is not waited for. One can go back
meanwhile. The greeting and the way in begin when the cover goes. Test: `loading.js`.

## The view belongs to the player

- The first time the map opens after starting the app it shows where to go on, from far enough to see what lies ahead
  (`chHomeK`). After that it stays exactly where it was
  left (`chOpenMap`, `chWorld.placed`), also when a lesson, boss or chest has opened something new. The next place is
  still marked.
- Tapping a place never changes the zoom. The map moves only as far as it must so that the panel doesn't cover the
  place, and goes back when the panel is closed or the lesson starts (`chPlacePanel`, `chLeaveMap`).
- The map zooms out to 0.15 and no further (`CH_MAP.least`), so that everything in view is big enough to see and keeps
  moving. A screen wide enough for the whole land stops where the land fits.
- Only the player moves the view: dragging, pinching, the buttons, "Go there" and the list of worlds. The one exception:
  when a new world opens, the map moves up to its first lesson between the clouds that part.
- After a drag the map glides on a little (`chGlide`, numbers in `CH_GLIDE`). It is one animation that moves the finished
  pictures and paints nothing anew, by the time that has passed, so it is the same at any frame rate. The next touch, the
  wheel, a button or the edge of the land ends it.

## Names, chests and doors

- No lettering lies on the land, neither for worlds nor for areas. The name of the world stands in the bar at the top, and
  on the gateway that leads to it.
- An opened chest is grey, open, ticked and labelled "Opened". It is read from `chData.chests`, so it stays that way.
  In the painted worlds chests are pixel art with a lid that opens: see `docs/medieval.md`.
- The first world has no key doors. Both its roads teach everything the Foundation Key asks for, so a door where they
  meet could never be shut in front of anyone. The key is still earned, and the later worlds keep their doors.

Checked by `tests/browser/camera.js`.
