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

- **Tiles** (`chArt`): ground, rivers, roads, trees, shores and clouds are painted once onto 512px pictures by a worker,
  so the page never waits for them. Moving and zooming then only moves finished pictures.
- **Sizes**: each size has twice the detail of the last. Size 0 covers the whole known land and shows until something
  sharper is ready; size 1 is exactly the overview and is prepared in advance; closer sizes are painted for what is in
  view. Sizes that are only passed through while zooming are skipped.
- **Memory**: about 45 to 65 MB on phones, just under 100 MB on a large desktop window; old tiles are dropped.
- **Elements**: places, bosses, gates, signs and gateways stay real, focusable elements on top, about 150 for a new
  player instead of 1,770. Regions out of view are left out of the drawing. The mist is a few pictures that drift by
  themselves.
- **One source**: the scenery is still described by the same shapes in `index.html`, in the same coordinates.
- **Without workers** the page paints the tiles itself, a few milliseconds a frame.

### Why not image files?

The same picture as WebP files would be about 0.5 MB for the overview and 5.6 MB for the normal view, in some 700 files,
to download and keep for offline use. They could not show progress (walked roads, open side paths) or the land
discovered so far, and would have to be made again after each change. Painted on the device, the pictures cost no
download, fit every screen exactly, and take about a quarter of a second to appear the first time.

## Adventure overhaul: lands with their own country

The graph of lessons (`CH_WORLD_DEFS`) decides what is open and what follows what. `chAtlas` only works out where that
graph lies: a way in, two forks with two roads and a shortcut each, side trips to whichever side has room, and the boss
where everything meets. It always climbs northward.

`CH_LANDS` says what each of the three areas of a world looks like: colours of the ground, small and large scenery and how
dense it is, a stream (water, lava or a railway), other country along one road of a fork, landmarks and where they stand,
and the building behind the boss, through whose gate the road runs on. At sea (`sea: true`) the land is only a strip along
the roads and round the places, so the roads between the islands are boardwalks and the shortcut a row of stones.

All of it is painted onto the same image tiles as before, so it costs nothing while the map moves. Measured together on a
test phone (3x screen, processor four times slower), everything open:

| ms | Before the new lands | With them |
|---|---|---|
| Zooming out, a frame | 27 | 24 |
| Zooming in, a frame | 34 | 28 |
| Moving, normal view, a frame | 19 | 15 |
| Moving, overview, a frame | 20 | 17 |
| Opening the map, new player | 981 | 301 |
| Opening it again | 39 | 24 |

(The test machine was about twice as slow that day as for the tables above, so compare only within one table.)
Opening got faster because scenery is worked out only for the worlds that can be seen, road points are looked up by height,
and the map is prepared piece by piece while the main menu is open. Tile memory: 47 to 66 MB on phones, 95 MB on a large
desktop window.

To look at all lands: `node tests/lands.js some-folder`.
