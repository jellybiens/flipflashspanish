# The painted Medieval Kingdom

The first world is a pixel-art picture instead of land drawn by the map engine. Lessons, their places, the roads between
them, unlocking and saved progress know nothing of it: it is only another way of drawing the same world. The other seven
worlds are drawn as before.

## Files

| File | What | Size | From |
|---|---|---|---|
| `assets/maps/medieval/base.webp` | The whole land, 460 x 568, 57 colours, with a sea that fades out | 67 KB, lossless | Made in Retro Diffusion from a drawing, 340 x 512 PNG |
| `assets/maps/medieval/animations/dragon.webp` | 6 frames of 121 x 94, side by side, transparent. Not in use: this map has its dragon painted in | 24 KB | The supplied dragon GIF, 512 x 512 |

The build puts the picture on the list for offline use (`sw.js`), and gives the app a new version whenever it changes.

Nothing on it moves at present. The dragon, flags, waterfall, smoke and fountain are part of the picture.

## How the picture lies on the map

Everything is in one place, `CH_ART.w1` in `src/features/adventure/map/world-pictures.js`, in the map's own coordinates:

- One pixel of the picture is 7.8 map units, both ways; its corner is at (-1288.5, -3047.4).
- The picture is as it was supplied. The places stand on its paths and clearings (`at` of `w1` in `CH_LANDS`), and
  `routes` follows the paths between them. Lessons, order, unlocking and progress did not change with it.
- No path is painted to the treasure below the old tree, so "People" and that chest stand on grass.
- Sea was added on all sides (60 columns left and right, 26 rows at the top, 30 at the bottom), see-through where the game's
  own bridge from the Pirate Archipelago arrives. The picture's own pixels are untouched and always drawn as hard squares.
- The open sea is see-through towards the edges and the game's own sea carries on from there (`sea`). At the bottom the
  clouds start further down than elsewhere (`foot`), because the harbour lies there.

`tests/browser/medieval.js` checks that every place has its spot and stands on a painted path.

## Drawing it

The picture is painted onto the same image tiles as all other land (`chPainter`, see `docs/map.md`), with hard pixels when it is
enlarged and smoothly when it is made smaller. So it moves and zooms as one with the map, and costs nothing while it does.
It is sent to the painting worker once.

If the picture can't be loaded (first visit without a network), `chArtOf` answers no and the drawn land takes its place.

## Arrows

The paths are part of the picture. `chArrows` puts small arrows on them, on the tiles. They all have one smooth shape and turn
with the path; the colour tells the roads apart:

| | Open | Done | Shut |
|---|---|---|---|
| Road | gold | white | grey |
| Shortcut | blue | pale blue | grey |
| Side trip, treasure | orange | sand | grey |

`routes` says where each stretch runs, as `from>to` and points. The names come from the curriculum; a stretch that is not in
the list follows the planned road. `chArrowSpots` gives every arrow one spot. Further out only every second or fourth is left
and it is bigger, so none moves or turns while zooming. There is none where another road runs close by in another direction,
because it could be taken for that road's. Places and their names keep their room.

## What moves

`chLife` shows the `sprites` of a painted world: strips of frames on the land, above the arrows and below the places, which no
finger can hit. Each has its place, the point it stands on, its size, its frames with their times and a frame for standing
still. There is one timer for all of them. It sleeps until the next frame is due and stops when nothing that moves is in
view, when the map is far away or closed, when the app is in the background and with reduced motion.

To add one: put the strip in `assets/maps/medieval/animations/` and add it to `sprites`.

The strip of the first dragon is still there for a picture without one; `tests/browser/medieval.js` uses it to test all this.

## Buttons

Lessons, bosses and chests are the same circles as in the other worlds, a quarter bigger to stand clear of the busy ground
(`chBig`; the world boss was big enough).

## Speed

Phone screen, 3x pixels, processor four times slower, everything open: 17 ms a frame moving and zooming, 1.1 s to open, 95 MB
of tiles, the same as before the picture. The download grew by 0.9 MB, once.

## Another painted world

1. Make a picture of 2:3 from a layout guide of that world (its paths and clearings, without buttons).
2. Put the places on its paths, or bend the picture until they fit, and fade out the sea.
3. Trace the paths and add an entry to `CH_ART`. The build finds the file by its name there and keeps it for offline use.

`tools/painted-map.py` did this by bending, for the first picture; the anchor points in it belong to that one.
