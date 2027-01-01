# What the hero wears

The movement belongs to the rig, the looks belong to the outfit. Every outfit can do every move of every world, as a man and as a woman, and can be worn
anywhere once it is unlocked. The phone only ever gets finished pictures: nothing is cut or turned while one plays.

| | Where |
| --- | --- |
| The skeleton: joints, how a pose becomes a picture, drawing order | `_sprites/make/hero_rig.py` |
| All moves, as poses | `_sprites/make/hero_moves.py` (pirate world, new moves), `knight_moves.py` (the knight's own moves, read from the scripts that drew them) |
| An outfit: parts, arm, leg, hand, what is held | `_sprites/make/outfit_knight.py`, `outfit_pirate.py`, `outfit_caveman.py`, `outfit_scifi.py`, `outfit_snow.py` (from caveman on drawn anew in every picture, by way of `drawn.py`), and `outfit_desert.py`, `outfit_candy.py`, `outfit_mystic.py`, `outfit_diver.py`, `outfit_ki.py` |
| The hero from behind, for the bosses: 23 moves | `_sprites/make/hero_back.py` → `_sprites/heroes/back-*` |
| Is an outfit complete? | `_sprites/make/outfit_check.py`, and `tests/unit/outfits.test.js` for what is in the game |
| All pictures of everybody | `_sprites/make/heroes.py` → `_sprites/heroes/`; then `pirate_pack.py` and `pack.py` put them into the game |
| Which there are, what opens them, which sheet is worn | `src/features/adventure/arcade/outfits.js` |
| The shirt on the map: male or female, the outfits, the shadow of what is locked, the message | `src/features/adventure/map/wardrobe.js` |

What is open is not saved anywhere: it follows from the worlds that were won. Only the choice is saved (`outfit` in the settings). Each outfit belongs to a
world and opens when one gets there; the map says so once, and the clothes never change by themselves. In Developer Mode all are open, and the wardrobe can be
looked at as a player sees it.

While he stands there a hero does something to pass the time, five seconds after the last: `gaze`, `stretch`, `tap`, `twirl` in `hero_moves.py`. In the first
world nobody ever puts the weapon away, as the knight does not: standing, walking, climbing and these four are made once more with it in the hand (`k-…` and the end of
`knight_moves.py`). Another one: add the move with and without the weapon, and its name in `knight_moves.py` and to `CH_RESTS` in `sprites.js`.

**Pictures that were approved stay as they are.** The knight's moves in the first world are his own drawings (`run.py`, `attack.py` and the others); the rig only makes what he never had. He is the
measure for the others in size, face, hands, outline and shading. Nobody wears a pack any more, only the cape (`cape.py`).

- **Arms, legs and hands** are in one piece each (`limbs.py`, `hands.py`), hair in `hair.py`. The near leg is turned out to us when he stands on it (`out` in a pose).
- **Thighs** come from under the belt: each goes from there to its foot in one slant. No corner beside the belt, and nothing sticks out behind it when the leg swings forward (`Leg`).
- **Head** (`hair.py`): one for all. What shows under the knight's hat - fringe, face, ear, nape - is his painting, pixel for pixel, in every outfit; only the crown that the hat hides is
  drawn (`TOP`), in the same three tones and in big calm shapes. Never another hair or face for an outfit. From behind: short and dark with the ears free, or her braid.
- **A coat** is not a cape: it is sewn on at the shoulder. Its near side is one piece whose edge runs in one line from the lapel to the back corner of the hem; above the belt it stays on
  the body, below it swings as the cape does (`coat`, `hang` in `outfit_pirate.py`). Breeches run into the hips without a line (`hips`).
- **Knocked down** he lands propped up on a hand, not flat. In a cheer the arm is bent.
- **From standing to running** there are four pictures (`start`, `startsword`), then the run comes round from its picture `into`. The knight of the first world has none.

## Adding an outfit

The way caveman, sci-fi and snow were made, and the owner wants every new outfit made. It costs nothing: no image generator.

1. **Agree on the look.** The owner's drawing or words, put in `_sprites/source/outfits/`. It is a pattern for clothes and gear, never for the person: face, hair, skin and build stay those of our two heroes.
   Settle: what is on the head and can come off, what is swung, held up and shot with, the colours of him and her, and which world it belongs to.
2. **Draw it in code**: copy the nearest of `outfit_caveman.py` (skirt, bare skin), `outfit_scifi.py` (close suit, plates) or `outfit_snow.py` (thick coat) to `outfit_<name>.py`. Colours first, then leg, arm, hand,
   body, head-wear, gear. `drawn.py` has the pencil. Nothing is cut out of the big drawing, nothing is shrunk.
3. **The run first.** Draw standing and running, man and woman, and show them to the owner enlarged and moving, next to the knight. Every remark is about these few pictures; put them right here, before there are hundreds.
4. **Then the hard poses**: `python3 make/outfit_check.py <name> <folder>` in `_sprites` names what is missing, says where a figure falls apart or leaves its picture, and draws nineteen of them. Look at those: a gap is found by the
   script, an ugly shoulder is not. Put the outfit right, never one picture.
5. **From behind**: `back_<name>.py`, and its line in `back_drawn.py`.
6. **Everything**: the name in `heroes.py`, `hero_back.py` and `outfit_page.py`; then `python3 make/heroes.py <name>`, `hero_back.py <name>`, `outfit_page.py`. The owner tries all moves on `_outfit-tester/`.
7. **Into the game, after the owner's yes**: the name in `pack.py`, `pirate_pack.py` (`HERO`) and `pirate_props.py` (the hat that flies), run them; a line in `outfits.js` with
   its name in both languages, and its logo (`icons.py`). `npm run test:unit` fails until nothing is missing.

What to look at, because the owner did: a round soft jaw and no hard line under the chin; shoulders not too broad, arms slim, no big muscles; the far shoulder high, beside the neck; the skirt covers the back of the leg;
gear that is not in use does not poke out (leave it away); no line across one piece of cloth (hips and legs of a suit); light things on a light ground become a blob.

No move is touched for a new outfit. A new *move* goes into `hero_moves.py` once and is then there for everybody.

## Parts and names

| Part | |
| --- | --- |
| `body` | chest, belly and hips in one, also under the arms. Knight and pirate need no loose waist: bending happens at the hips |
| `head`, `bare` | with the neck; with and without the hat. Each also as `-shut -glad -smile -o -ouch -grit` |
| `hat` | alone |
| `feather`, `tail` | what swings after: `fe` and `ta` in a pose |
| `coat`, `coat2`, `cape`, `pack` | behind the body: `co` and `co2` in a pose |
| `shield` | flat; `flat` in a pose makes it narrower |

An outfit that has no such part leaves it out; the move asks for it and nothing happens. Joints: `hip near far neck fleg nleg hat`. `near` is always the side of us, `far` the other one.
Everything a pose can say is listed at the top of `hero_rig.py`.

Three ways to show a part, the cheapest first: **turned** (body, head, coat), **drawn at its place** (limbs, blades, the crossbow: shape and shading are right at every angle), **another drawing**
(faces; the head the other way round when he looks behind him; the blade over the hand when it points at us; the shield as it lies down). Turning is done on an enlargement and counted
down again without new colours.

## Caveman, sci-fi and snow: drawn anew in every picture, on the rig

Cutting the clothes out of a big drawing and shrinking or turning them looked messy, and an image generator changes the pose. So `make/drawn.py` draws them at the size of the game,
in every picture: shapes between the joints with clean edges, a line of one pixel, and light, fur or leather of their own. The next outfit copies the nearest of the three files.
From behind: `back_caveman.py`, `back_scifi.py`, `back_snow.py`, all by way of `back_drawn.py`.

- Face, hair, skin and the size of the head are those of the knight, man and woman; jaw and neck are drawn in `outfit_caveman.py`, as no scarf hides them. Skull, goggles and fur hat lie over his head without a hat, so taking them off shows his own hair.
- What the owner asked for: close to the body, slim arms, no big muscles; her shoulders bare as a cavewoman, with one strap of fur; the skirt covers the back of the leg; a round soft jaw and no hard line under the chin.
- Caveman: club, shell of a turtle, sling. Sci-fi: sword of light, blaster, shield; orange for him, purple for her. Snow, after `source/outfits/snow-1.png`: axe, round shield, sling with snowballs .
- **What the moves cannot do**: when they shoot, the right hand keeps the club, so nobody pulls the band of the sling: it is drawn back by itself. A hand for it would be a new move.
- The owner approved all three on 30 December 2026. Each belongs to a world and opens when that world is reached: caveman World 3, sci-fi World 5, snow World 9.

## Desert, candy, mystic, diver and ki

After `source/outfits/new-1.png` (desert, ki), `new-2.png` (diver, mystic) and `new-3.png` (candy), 30 December 2026. What they share is in `wear.py` (heads with something on them, skirts, capes,
round shields) and, from behind, in `back_wear.py`; there the arms are those of the figure from the side.

| | He | She | Weapon, shield, what is shot |
| --- | --- | --- | --- |
| Desert Wanderer | cream shawl, blue skirt | long cream dress, blue panel | curved sword, ankh shield, throwing knives |
| Candy Sorcerer | chocolate coat, cap of cream | dress with icing, strawberry | lollipop / cupcake, biscuit, blaster |
| Mystic Mage | green cape, golden leaves | purple cape, flower | staff, pointed shield, magic |
| Deep Sea Diver | helmet, tanks, teal straps | the same, coral straps | harpoon (it is swung), octopus shield, harpoon gun |
| Ki User | white jacket, headband, blue light | short jacket, pink light | blade of light out of the fist, ring of light, ball of light |

- The owner's order of the worlds: 1 knight, 2 pirate, 3 caveman, 4 candy, 5 sci-fi, 6 mystic, 7 desert, 8 diver, 9 snow, 10 ki. Whoever was once told of an outfit keeps it when it moves (`won` in `outfits.js`).
- A phone fetches the sheets of Worlds 3 to 10 when the outfit is first seen, not with the rest of the app (`vite.config.js`). A new outfit goes on that list.
- What they shoot flies: `fly-<outfit>-<who>` among the pirates' things (`pirate_props.py`). An outfit without such a picture has the smoke and bang of a gun, the knight his bolt.
- **Light that is alive**: an outfit with `beat` gets one in every pose in which its weapon, shield or shot is seen (`hero_rig.beats`), from 0 to 1 and round again within the move; its blade swells and its
  flames run outwards with it. `light` draws the shimmer in the air when the picture is finished, `trail` gives the colours of the swing. His light is blue, hers pink, all of it.
- The diver's hose is only there while the helmet is on. The badge on the shoulder is an anchor: an octopus of seven pixels looks like a skull.

## What was found out

- The pirate's old rig had both arms and both legs already, so its joints were kept.
- The knight's standing picture has enough for every move but two things: what is under his hat, and the shield seen from the front.
- One drawing direction is enough for all moves there are; the back is a figure of its own, for the bosses. One picture of each figure from behind was enough for all its moves:
  head, hair, cape or coat, shoulders and legs are cut from it, the arms are drawn, and sword and gun are those of the figure from the side.
- Man and woman share every pose. Only joints differ, by up to three pixels.
- The checks find gaps, loose pixels, soft edges and pictures that are cut off. They do not find what is ugly.
