# The painted Pirate Archipelago

The second world is a pixel-art picture like the first. How such a picture lies on the map, how it is drawn and how sprites work
is told in [medieval.md](medieval.md); here is only what is different. Everything is in `CH_ART.w2` (`map/world-pictures.js`),
the places are in `CH_LANDS.w2` (`map/world-lands.js`).

- **Files:** `assets/maps/pirate/`: `base.webp` (624 x 592), `no-waves.webp`, and the moving parts in `animations/`.
- **Position:** one pixel is 7.8 map units; the corner is at (-1805.6, -8162.8). The land is wider than others (`wide`), so the
  clouds at the sides and the limits of the view stand further out there (`chReach` in `map/atlas.js`).
- **Paths** are dashed lines over the sea (`dashes: true`): white for the road, blue for a shortcut, orange for a side trip.
  Moving water leaves them free.
- **Small waves** on the open sea are one square of 96 x 96 pixels, repeated (`tile`). `no-waves.webp` says where there are none.
- **Sprites** may have their frames in rows (`cols`, `n`), and `-1` in `show` means that nothing is there for that time.
- **No way in or out:** painted worlds are not joined by a road or a gateway. The next one lies wholly behind the clouds
  (`chHiddenLand`, `chMistOver`), and nothing of it is loaded. When the boss is beaten the clouds draw back and the map moves up.
- **The bonus on the skull tower** (`bonus:skull`) opens when the boss of the fortress is beaten.
- **Without the picture** the same islands are drawn by the map engine, from outlines traced from it.

The order of the lessons changed with this world. Saved data version 7 keeps open what was open (`chReroute` in `rules/upgrades.js`);
the old save is kept in `spanish-flashcards:challenge-backup-v6`.

Checked by `tests/browser/pirate.js`.
