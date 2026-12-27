# The painted Medieval Kingdom

The first world is a pixel-art picture instead of land drawn by the map engine. Lessons, their places, the roads between
them, unlocking and saved progress know nothing of it: it is only another way of drawing the same world. The second
world is painted too: see [pirate.md](pirate.md). The other six are drawn as before.

## Files

| File | What | Size | From |
|---|---|---|---|
| `assets/maps/medieval/base.webp` | The land without paths, bridges or anything that moves, 460 x 568, with a sea that fades out | 57 KB, lossless | Made for this map from the blueprint; `new-background.png` |
| `assets/maps/medieval/bridges/` | Five bridges, one for each crossing | 54 KB together with the animations | `sprites/*.png` |
| `assets/maps/medieval/animations/` | What moves: strips of equal frames side by side, transparent | | `sprites/*.png` |

The PNG originals are in `docs/map-references/medieval-kingdom/`. The game reads only the WebP files.

The build puts the picture on the list for offline use (`sw.js`), and gives the app a new version whenever it changes.

## How the picture lies on the map

Everything is in one place, `CH_ART.w1` in `src/features/adventure/map/world-pictures.js`, in the map's own coordinates:

- One pixel of the picture is 7.8 map units, both ways; its corner is at (-1288.5, -3047.4).
- The places stand on clear ground (`at` of `w1` in `CH_LANDS`), and `routes` holds the course of every path between them.
- Round the island is sea. No road leads on to the Pirate Archipelago, which lies behind the clouds until it opens.
- The open sea is see-through towards the edges and the game's own sea carries on from there (`sea`). At the bottom the
  clouds start further down than elsewhere (`foot`), because the harbour lies there.

`tests/browser/medieval.js` checks that every place has its spot, and that every road has its path.

## Paths and bridges

The background has neither. When the map is opened, `chPutTogether` (`map/picture.js`) paints the sandy paths of
`routes` on the land, pixel by pixel in the size of the picture, wider round every place, and puts the `bridges` on top.
The finished picture then goes to the tiles.

- `trails`: paths that belong to no road, at the harbour and up to the dragon castle.
- `hidden`: boxes where no path is painted, because it runs inside a building there.
- Water stays water: a path never covers it, the bridge does.

To move a path, change its points in `routes`. The background can stay, as long as the ground there is clear.

## Drawing it

The picture is painted onto the same image tiles as all other land (`chPainter`, see `docs/map.md`), with hard pixels when it is
enlarged and smoothly when it is made smaller. So it moves and zooms as one with the map, and costs nothing while it does.
It is sent to the painting worker when it is ready, and again when a road has opened.

If the land or a bridge can't be loaded (first visit without a network), `chArtOf` answers no and the drawn land takes its place.

## Open and shut paths

The paths show the way by themselves; there are no arrows. A path is in full colour once the place at one of its ends is done
and the other can be reached (`chRoadOpen` in `map/progress.js`), and darker with the land showing through before that
(`SHUT` in `map/picture.js`). So a shortcut that is open but not done stays dark on its far side until the lesson there is done.
A bridge is as dark as the road that runs over it, and a trail as the place where it begins. The picture is put together
again when a road has opened (`chPaintRoads` in `map/land.js`), in about 20 ms; what was in view stays until it is ready.
The drawn worlds follow the same rule, with a shade over the roads that are shut.

## What moves

`chLife` (`map/sprites.js`) draws the `sprites` of a painted world on one small canvas in the size of the picture, above the
paths and below the places; no finger can hit it. The browser enlarges it with hard pixels. Moving water (`low`) comes
first, the bridges are cut out of it, then comes the rest. There is one timer for everything. It sleeps until the next frame
is due and stops when nothing that moves is in view, when the map is closed, when the app is in the background
and with reduced motion.

| In an entry | What |
|---|---|
| `src`, `w`, `h`, `x`, `y` | The strip, the size of one frame, and its corner in pixels of the picture |
| `ms`, `show`, `from` | Time of a frame; the order of the frames, if not one after the other; the frame to begin with |
| `low` | Water: below the bridges |
| `shut` | Plays once, when the treasure with this id is opened, and then stays open: the castle door and the chests |
| `gift` | Only there while the bonus with this id waits to be taken: the gold in the mine |

To add one: put the strip in `assets/maps/medieval/animations/` and add it to `sprites`.

## Chests and bonuses

Three chests (`chest:1a`, `chest:1b`, and `chest:1d` in the old keep) and two bonuses: the moated castle after level 6
(`bonus:castle`: 40 coins and a skip) and the mine behind the checkpoint boss (`bonus:mine`: 40 coins and an elimination
item). A bonus follows the rules of a chest and is saved like one, in `chData.chests`; its item is in `CH_ECON.chest.bonus`.
What is seen of them is part of what moves. `chTreasureMark` adds what can be tapped, the name of a chest, and a small sign:
shut, waiting, or taken. On the drawn land all five are ordinary chests.

## Buttons

Lessons and bosses are the same circles as in the other worlds, a quarter bigger to stand clear of the busy ground
(`chBig`; the world boss was big enough).

## Speed

Phone screen, 3x pixels, processor four times slower, everything open: 17 ms a frame moving, about 0.9 s to open and 92 MB of
tiles. Standing still, a frame takes about 33 to 37 ms with the animations and 32 ms without. All pictures together are 111 KB.

## Another painted world

How a world is made, from the plan of its lessons to the release: [new-world.md](new-world.md). In short:

1. Make a picture of the land with clear ground for its paths and places, without either, and fade out the sea.
2. Put the places in `CH_LANDS`, and add an entry to `CH_ART` with the paths, bridges and what moves.
3. The build finds the files by their names there and keeps them for offline use.

`tools/painted-map.py` was for the first picture, which had its paths painted in. It is not needed for this one.
