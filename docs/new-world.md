# Making a painted world

How the Medieval Kingdom and the Pirate Archipelago were made, step by step. The next worlds follow the same way. The lessons
come first and the art is made to fit them. The land, the paths and what moves are separate layers, so each can change alone.

| Step | What happens | Agreed with the owner |
|---|---|---|
| 1. Route | The lessons, forks, shortcuts, side trips, treasure and bosses, as in `CH_WORLD_DEFS`. The rules work from this, never from the picture | yes |
| 2. Blueprint | A plain layout: where each place goes, with a landmark for each important one | yes, places are moved here |
| 3. Background | Retro Diffusion paints the land from the blueprint, in the style and pixel size of the Medieval Kingdom. No paths, buttons or moving parts; clear ground where places go; a sea that fades out | yes, before it goes into the game |
| 4. Places | Each place is laid on the finished art (`CH_LANDS`), checked on a page that can be moved and zoomed | yes |
| 5. Paths | The game paints them: sand and bridges on land, light blue dashes on the sea (`routes` in `CH_ART`) | yes |
| 6. What moves | Strips of frames on top: water, flags, chests, bosses (`sprites`). One is tried first, then the rest | yes |
| 7. Clouds | Repeating pixel art over the worlds still to come, in the colours of the world (`clouds` in `CH_LANDS`) | yes |
| 8. In the game | Small WebP files in `assets/maps/<world>/`, kept for offline use. The drawn land stays as a fallback | |
| 9. Test and release | A test of its own like `tests/browser/pirate.js`: places, paths, sprites, speed, phone sizes, old saves | yes |

## What was learned

- Settle the layout before any art. Moving a place costs nothing, painting again costs credit. Say what it costs beforehand.
- Try one animation before making them all.
- Repeat small tiles for sea and clouds instead of one giant picture.
- Important characters are agreed as a picture of their own first, and nothing may cover their face.
- Never rename a lesson, boss or chest that exists: its name is in people's saves.

The fields of the tables are explained in [medieval.md](medieval.md) and [pirate.md](pirate.md).

## What comes next

The tests on the map are to become a proper game, built on the same mechanics as the sentences that are put together from
word tiles. How that game works is still to be agreed with the owner before anything is built.
