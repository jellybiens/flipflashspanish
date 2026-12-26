# Medieval Kingdom: world blueprint

Stage 2 of the world-map redesign: where the scenery, the bridges and everything that moves will be, around the routes of
`routes.json`. **Version 4, approved on 25 December 2026, and carried out since: this is the plan the live map was made from.**
The game reads none of these files. What is really there, and how to change it, is in `docs/medieval.md`; it differs in a few things:
the trees on the south shore stand behind the buttons, there is a lake above the waterfall, the dock is longer, every bridge is a
picture of its own, and there are more moving waters.

| File | What |
|---|---|
| `world-layout.json` | Every thing on the map: kind, name, place and size |
| `world-blueprint.png` | The same as a picture |
| `tools/world-blueprint/` | The page for moving things about, and `render.cjs`, which draws the picture |

## Reading the layout

Coordinates are map units, as in `routes.json`; one pixel of today's picture is 7.8 units.

- `x`, `y`: for things that stand (mountains, trees, buildings, sprites) the middle of the **foot**; for flat things (woods, water,
  fields, bridges) the middle. For a sprite this is its anchor.
- `w`, `h`: size. `pts`: a line of points instead, for coast, rivers and cliffs, with `w` as the width.
- `on`: moves along with that thing, as the dragon does with its castle. `turn`: the direction of a bridge.
- `front`: drawn in front of the buttons. `gate`: where the gate of a castle has to stay. `free`: routes that may touch it.

## What is on it

- **Far, in the north:** nine mountains round the dragon castle, two woods, the waterfall between its cliffs, the old keep.
- **Middle:** the great oak, the moated castle, the mine, the watchtower, three smaller mountains and the woods between the routes.
- **Near, in the south:** nine houses, market stall, fountain, windmill, two fields and the harbour.
- **In front of the buttons:** two rows of trees on the south shore. This needs the extra layer named in `route-reference.md`.
- **Water:** the mountain river from the waterfall to the moat, and the village river from the moat to the sea. Both run on
  under the bridges.
- **Five bridges**, as in `routes.json`.
- **Animated sprites:** dragon, three flags, two torches, waterfall and foam, river, moat and sea glints, campfire, mine lantern,
  the door of the moated castle, windmill sails, three chimneys, fountain, three sheep, harbour waves and a rowing boat. Their sizes are room on the map, not
  yet the size of the images.
- **Two bonuses**, `bonus:castle` and `bonus:mine`. They are part of the routes, so they are in `routes.json`.
- **No spare spots** for later levels are left. New ones can be added on the page.
- **The chest in the old keep**, `chest:1d`. It is part of the routes, so it is in `routes.json`. The keep is a ruin, open to the
  sky, so the chest can be seen in its courtyard.

## What is checked

The page and `render.cjs` share `plan.js`, which reports:

- scenery on the clear ground of a path, of a level or of a spare spot
- water that crosses a path where there is no bridge, or lies under a level
- a bridge that is on no path, and a castle whose gate has left its path
- a sprite behind a button, and a coast that leaves a path in the sea

This version has none of these.

## Changes in the review

- The spare spot off level 10 became a treasure chest inside the old keep, with a path from level 11 through its gate. The end of
  the old keep's cliff moved 22 units west to make room for that path.
- The spare spot off level 1 was removed.
- The spare spot off level 7 became a bonus at the moated castle, in place of the chest that was planned there.
- The spare spot off the checkpoint boss became a bonus inside the mine, which opens after that boss. The mine and its lantern
  moved a little north-east, and the watchtower north-east towards the East wood.

The page starts from `world-layout.json`. When its `version` goes up, the page leaves what was saved over the older version
and starts from the new one.

## Compared with today's picture

The scenery is roughly where it is today. Moved: the rivers, to meet the bridges and keep off level 14; the great oak, a little
smaller, clear of the treasure; the peaks between levels 8 and 13, smaller, because the routes there moved. New: the windmill,
the rowing boat and the spare spots. The dragon is a little lower, so the path can be seen coming out behind the castle.
