# The painted Medieval Kingdom

The first world is a pixel-art picture instead of land drawn by the map engine. Lessons, their places, the roads between
them, unlocking and saved progress know nothing of it: it is only another way of drawing the same world. The other seven
worlds are drawn as before.

## Files

| File | What | Size | From |
|---|---|---|---|
| `assets/maps/medieval/base.webp` | The whole land, 1024 x 1592, with a sea that fades out | 840 KB | The supplied map, 1024 x 1536 PNG |
| `assets/maps/medieval/animations/dragon.webp` | 6 frames of 121 x 94, side by side, transparent | 24 KB | The supplied dragon GIF, 512 x 512 |

Both are in the offline cache (`ART` in `sw.js`). Raise `CACHE` there whenever one of them changes.

Not supplied yet, and not made up: windmill towers and sails, waterwheel, flags, waterfall, chimney smoke, torches, falling
leaves, moving fountain and water. The map shows them standing still or not at all.

## How the picture lies on the map

Everything is in one place, `CH_ART.w1` in `index.html`, in the map's own coordinates:

- One pixel of the picture is 2.94 map units, both ways; its corner is at (-958, -3012.6).
- The painted paths lay up to 25 pixels from where the lessons stand. The lessons did not move. The picture was bent
  smoothly instead, by whole pixels, with houses, castles and coasts held in place.
- One clearing was missing (the treasure at the end of "Young and old"). It was copied from the first version of the same
  map, together with its path.
- 56 rows were added at the top, so that the tips of three trees and the causeway to the Pirate Archipelago are whole.
- The open sea is see-through towards the edges and the game's own sea carries on from there (`sea`). At the bottom the
  clouds start further down than elsewhere (`foot`), because the harbour lies there.

`tests/medieval.js` checks that every place still has its old coordinates and stands on painted sand.

## Drawing it

The picture is painted onto the same image tiles as all other land (`chPainter`, see `docs/map.md`), with hard pixels when it is
enlarged and smoothly when it is made smaller. So it moves and zooms as one with the map, and costs nothing while it does.
It is sent to the painting worker once.

If the picture can't be loaded (first visit without a network), `chArtOf` answers no and the drawn land takes its place.

## Arrows

The paths are part of the picture. `chArrows` puts small arrows on them, on the tiles:

| | Shape | Open | Done | Shut |
|---|---|---|---|---|
| Road | one arrow | gold, with a glow | quiet white | grey, no edge |
| Shortcut | two arrows | blue, with a glow | pale blue | grey, no edge |
| Side trip, treasure | an arrow and a gem | orange, with a glow | quiet sand | grey, no edge |

`routes` says where each stretch runs, as `from>to` and points. The names come from the curriculum; a stretch that is not in
the list follows the planned road. `CH_ARROWS.sizes` sets how large and how many for each zoom.

## What moves

`chLife` shows the `sprites` of a painted world: strips of frames on the land, above the arrows and below the places, which no
finger can hit. Each has its place, the point it stands on, its size, its frames with their times and a frame for standing
still. There is one timer for all of them. It sleeps until the next frame is due and stops when nothing that moves is in
view, when the map is far away or closed, when the app is in the background and with reduced motion.

To add one: put the strip in `assets/maps/medieval/animations/`, add it to `sprites` and to `ART` in `sw.js`.

The dragon sits with folded wings most of the time and breathes fire about every twelve seconds. In the GIF it shifted
between frames; now its rock stays where it is.

## Buttons

Lessons and bosses here are discs with stepped edges and a dark rim (`chDisc`). Size, colours, icons and the room to tap are
the same as in the other worlds.

## Speed

Phone screen, 3x pixels, processor four times slower, everything open: 17 ms a frame moving and zooming, 1.1 s to open, 95 MB
of tiles, the same as before the picture. The download grew by 0.9 MB, once.

## Another painted world

1. Make a picture of 2:3 from a layout guide of that world (its paths and clearings, without buttons).
2. Lay it over the places of `chAtlas()`, bend it until each stands on its path, and fade out the sea.
3. Trace the paths and add an entry to `CH_ART`, and the file to `ART` in `sw.js`.

`tools/painted-map.py` is the script that did steps 2 and 3 here; the anchor points in it belong to this picture.
