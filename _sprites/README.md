# The pixel art of the arcade lessons

Sprites that will take the place of the drawn figures in the medieval tests. **Work in progress; the game does not use them yet.**
The folder begins with `_` so that the website leaves it out.

- `knights/`: the man and the woman, standing. The player will choose between them. The man's walk is approved. In the game he has the woman's skin and darker hair: `make/tone.py`, done by `pack.py`.
- `idle/`: both standing still (`make/idle.py`), made from `knights/` and `attack/`: `idle` (breathes, blinks, wind in the feathers) and `ready` (the same with the sword held).
- `walk/`: 16 pictures side by side for each knight, 96 x 104 each. `meta.json`: the size, the row of the ground (`foot`), and how far
  the world moves for each picture (`step`), so that the feet stay in place. 14 pictures a second is the pace of the test page.
- `attack/`: the two sword swipes of the man and of the woman (`make/attack.py`; her own parts are in `make/attack_woman.py`), 16 pictures of
  160 x 128 each. One goes diagonally up from his right to his left, two
  diagonally up from his left to his right. `meta.json`: which pictures make each swipe, or both in a row (`moves`), how long each stays (`ms`)
  and how far to the left of the walk's picture it goes (`x`). Approved. Her feathers keep their curl: blown back they were not liked. In the game they do them in turn, one for each right answer.
- `jump/`: the jump of both (`make/jump.py`), 11 pictures of 160 x 128. In the air the feet are where the scene lifts them: `air` is the first and the
  last picture in the air, `up` how high, in units. Approved.
- `run/`: the run of both (`make/run.py`), 12 pictures of 160 x 128, for the run-up to the gap and away from the wolves. Approved.
- `hurt/`: getting hurt, both (`make/hurt.py`), 13 pictures of 208 x 128. `moves` in `meta.json`: hurt, dazed (again and again), up. Approved.
- `fall/`: the jump that falls short, both (`make/fall.py`), 14 pictures of 208 x 128, after the first four of the jump: fall, hit (chest against the far edge),
  hang (again and again), climb. From the hit on, `rim` is where the far edge of the hole is in the picture. `hole.png` is the hole: no inside to be seen.
  Approved.
- `last/`: the last moves, both (`make/last.py`), 30 pictures of 208 x 128. `moves` in `meta.json`: raise, hold, hit, lower (the block), parry, hop, wave,
  sheathe (the cheer), beaten, breath (on one knee, again and again). Approved.
- `more/`: three small moves, both (`make/more.py`), 25 pictures of 208 x 128. `moves` in `meta.json`: dash (over the spikes), look (back at the wolves), march (the
  walk behind the shield, a round of 12). Approved.
- `enemies/`: the enemies, standing. `enemies/archer/`: his moves (`make/archer.py`), 27 pictures of 176 x 104: aim, shoot, draw a new arrow, hit, lie, run away;
  and `arrow.png`, his arrow in flight. `meta.json` also says where the tip of the arrow is when he lets go. Approved.
  `enemies/goblins/`: the moves of the three goblins (`make/goblins.py`): wait, strike, are struck (with a white flash), fall, run away (a round of 10;
  `speed`: pixels in a millisecond, so that the feet do not slide). Their standing
  pictures are taken apart and turned at the joints. `meta.json` holds the sizes, times and moves of each. Approved.
  `node make/enemies.mjs page.html` makes a page to watch the enemies with a knight opposite.
- `enemies/wolves/`: the two wolves (`make/wolves.py`), 20 pictures of 128 x 84 each, looking to the right: growl, gallop (a round of eight), bite, shake; `leap` in `meta.json` lifts pictures of the gallop.
  The gallop and the biting come from Retro Diffusion (`source/wolf-run-*.png`, `source/wolf-maul-grey.png`, which the dark one has in its own colours), made from our own standing wolves. Approved.
- `enemies/mage/`: the fire wizard (`make/mage.py`), 17 pictures of 120 x 112: wait, cast, struck, teleport (backwards: he comes); `fire.png` flies, `burst.png` when it hits. Approved.
- `enemies/slingers/`: the slingshot gang (`make/slingers.py`), three hoods, 19 pictures of 132 x 88: aim, shoot, load, run away; `stone.png`. Approved.
- `traps/`: the spikes in the road (`make/spikes.py`), 8 pictures of 64 x 46: they peep out, shoot up, go down. The pit is `fall/hole.png`. Approved.
- `scenery/`: the medieval world in ten layers (`make/scenery.py`), from the sky to the things by the road. `meta.json`: where each begins (`y`, in units), its `speed` against
  the road, how long the wind takes to move it once round (`drift`, seconds), and `deep` for what also repeats downwards. Each goes on without a seam. The pictures
  in `source/scene/` come from Retro Diffusion; the sky, the earth, the grass the trees stand in and the hill with the church are drawn by the script. Approved.
  `node make/world.mjs page.html` makes a page to walk through it, with both traps.
- `scenery/places/`: what is different in each place of the map (`make/places.py`, after `make/scenery.py`), with `live-*.png` for what moves there. `meta.json`: the layers of
  each place and where things move on them. The sheep, the garden, the banner, the mine cart, the fire, the dead trees and the flying dragon are drawn by the script; the
  smoke is the map's.
- `scenery/pirate/`: the pirate world the same way (`make/pirate_places.py`, after `make/scenery.py`): `pirate` is what all its places share, `ship` the deck for lessons in the open sea, and the places have layers of their own.
  Everything is seen from the road, with the horizon at the height of the eye; nothing is taken from the map, which is seen from above. What stands there (islands, ships, houses, ruins, the wreck, the skull)
  comes from Retro Diffusion, one sheet for each place in `source/scene/sea/`, cut out by `make/pirate_cut.py`; the palms and small things from `source/scene/palms.png` and `jetty.png`.
  The sky, the sea, the foam, the shore, the jetty, the ship with its masts and what moves are drawn by the scripts.
- `make/pack.py` puts it all into the game: `assets/arcade/` and `src/features/adventure/arcade/sprite-data.js`. Run it last, after any change to a picture.
- `source/`: what came from Retro Diffusion, before the changes by hand.
- **Retro Diffusion costs real money. Before anything is made there, tell the owner the price and ask for the safe word, "pineapple".** Only when the owner types it in the chat, for that purchase, may it be paid; it has to be spelled exactly right and all in lower case (a typo or a capital does not count: ask again); a plain yes or "go for it" is not enough. First see if it can be drawn by script or made from what is here; then
  if the allowance of the plan covers it; then take the cheapest model that will do, and one version of each picture.
- **Before a picture is paid for, work out how big it has to be** and show the owner: how large the figure stands on the screen, on every screen size (320 x 568 up to 1280 x 800, and sideways), how much of it is seen,
  and that one of its pixels is then no bigger than one of the hero's. Compare it with the demo. The dragon was bought too small at first (256 across, of which 128 real).
  Boss stage: 240 pixels across on a phone. Dragon at its largest: head with horns 225 x 230 (260 when it comes nearer), body with arms 358 across, 512 with some wing for wide screens.
- `make/`: the scripts. They run in this folder and need Python with Pillow: `python3 make/knights.py`, `python3 make/walk.py man`,
  `python3 make/walk.py woman`. `make/man.py` and `make/woman.py` hold what is drawn again by hand. `make/cuff.py` holds the woman's metal cuff. `python3 make/check.py` looks for gaps,
  loose pixels, pin holes and legs over the hem: run it after every change, and look at the whole figure too. `node make/page.mjs page.html` makes a page to watch the walk in the game's scenery.

Size: one pixel of a sprite is 68/94 of a unit of the scene, so a knight is 68 units high.

What was learned with the walk, for the moves that follow: the bodies are half turned to the viewer, so the legs are too. The far leg stands
further forward and 2 pixels higher, and the near hip stays under the body when that leg is back. The sword arm swings against the near leg.
Nothing may touch the ground but the feet, the backpack stays in every picture, and there are no gaps in the outline and no loose pixels.
- `icons/`: the items, the hearts (whole and lost), the flame, the coin and the plain arrow back (`make/icons.py`, which also writes `src/shared/icon-data.js`). In the game.
- `make/app_icon.py` makes the icon of the app (`icons/`): the parrot in its hat.
- `make/signs.py` draws the signs on which the question stands in the arcade lessons, and what they hang from, one of each for every world (`assets/arcade/sign-*.webp`, `hung-*.webp`).
- `drafts/bosses/`: **drafts, not in the game**: fire of the dragon, of the shield and of the burning beard, green mist and wisps of the ghosts, loops of eight pictures (`make/boss_fx.py`).
  `source/bosses/dragon.png`: the test picture of the dragon from Retro Diffusion, for the owner to judge.
- `drafts/pirates/`: **drafts, not approved and not used**: the hero and the heroine in pirate clothes (standing, 88 x 104), and the enemies of `_pirate-demo/`: goby, corsair, hammerhead, lantern-fish, duellist, mermaid, parrot, chest. `sheet.png` shows them beside the medieval figures, three times as large.
  Drawn with Retro Diffusion (`source/pirates/`) from our own knights and the goblin as the pattern, cut out and put right by `make/pirate_heroes.py` and `make/pirate_crew.py`.
  Every version of each figure is on the page `_sprite-picker/`, cut out by `make/pirate_picker.py`.
  `drafts/pirates/chosen/` holds the chosen ones with the owner's changes, put together by `make/pirate_final.py`; `chosen-sheet.png` shows them.
- `heroes/`: **the hero in every outfit**, man and woman, with every move there is (`make/heroes.py`; how it works and how to add an outfit: `docs/outfits.md`). `w1-…`: the knight's own moves of the first world, for the others.
  `back-…`: the same from behind, for the bosses (`make/hero_back.py`; knight and pirate from `source/heroes/backs.png`, Retro Diffusion; caveman, sci-fi and snow drawn by `make/back_*.py`).
  Caveman, sci-fi and snow are drawn by `make/drawn.py`, after the owner's drawings in `source/outfits/`, and are not in the game yet.
  `source/outfits/snow-1.png`: fur suits from Retro Diffusion, kept by the owner for a snowy place; the pattern for `make/outfit_snow.py`.
- `bosses/`: **the bosses of the demos** in parts (dragon, ogre, king), the crews (trolls, ghosts: six each, at the ready and with their arms up) and the places (mine, castle); `make/bosses.py`, `make/boss_places.py`.
  From Retro Diffusion: the dragon's head, shoulders, leg and wing (the other side is the same, turned round), trolls, ghosts. From pictures of the owner, turned into pixel art by us: ogre, king, mine, castle.
- `pirates/`: **all moves of the pirate world**; `make/pirate_pack.py` puts them into the game (`assets/arcade/crew/`, `arcade/pirate/crew-data.js`): the heroes from `heroes/`, the enemies, the cannon and the chest with their colours
  (`make/pirate_enemies_move.py`), what flies, bursts and splashes, and the deck (`make/pirate_props.py`). `make/rig.py` takes the standing pictures apart and turns them at the joints. Each `.json`: the size of a
  picture, where the figure stands in it (`x`, `foot`), and of each move the pictures, their times, the `step`, and the picture in which something happens (`hit`, `release`, `air`). Times and steps follow the knights and goblins.
  The pistol is in the left hand, the cutlass in the right; it is drawn (`drawsword`) when an enemy is met who is beaten with it. `edge`, `hang`, `climb` and `climbsea` are drawn 14 px before the far edge of the hole; `ends` says how far on the figure then stands. The climb is the knights' (`make/fall.py`), picture by picture: `as_knight` puts the pirate's shoulders, elbows, hands and feet where the knight's are.
  Felled enemies lie with the back on the deck and then fall to dust as in the medieval world (`dust.js`), **in every world to come as well**.
  `make/pirate_test_page.py` brings them to the page `_animation-tester/`, where the owner judges them.
