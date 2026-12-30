# What the hero wears

The movement belongs to the rig, the looks belong to the outfit. Every outfit can do every move of every world, as a man and as a woman, and can be worn
anywhere once it is unlocked. The phone only ever gets finished pictures: nothing is cut or turned while one plays.

| | Where |
| --- | --- |
| The skeleton: joints, how a pose becomes a picture, drawing order | `_sprites/make/hero_rig.py` |
| All moves, as poses | `_sprites/make/hero_moves.py` (pirate world, new moves), `knight_moves.py` (the knight's own moves, read from the scripts that drew them) |
| An outfit: parts, arm, leg, hand, what is held | `_sprites/make/outfit_knight.py`, `outfit_pirate.py` |
| The hero from behind, for the bosses: 23 moves | `_sprites/make/hero_back.py` → `_sprites/heroes/back-*` |
| Is an outfit complete? | `_sprites/make/outfit_check.py`, and `tests/unit/outfits.test.js` for what is in the game |
| All pictures of everybody | `_sprites/make/heroes.py` → `_sprites/heroes/`; then `pirate_pack.py` and `pack.py` put them into the game |
| Which there are, what opens them, which sheet is worn | `src/features/adventure/arcade/outfits.js` |

What is open is not saved anywhere: it follows from the worlds that were won. Only the choice is saved (`outfit` in the settings). Winning a world never
changes the clothes by itself; it says that there is something new to wear.

**Pictures that were approved stay as they are.** The knight's moves in the first world are his own drawings; the rig only makes what he never had. The pirate's moves
come out of the rig exactly, pixel for pixel, as they were approved.

## Adding an outfit

1. **Get the pictures** (list below) and put them in `_sprites/source/`.
2. **Copy the nearest outfit file** to `outfit_<name>.py`. Fill in `ABOUT`, the joints, and `pieces(who)`, which cuts the standing picture into parts.
   Every part goes on under its neighbours, so that a joint never opens; nothing is cut exactly along a visible edge.
3. **Run `python3 make/outfit_check.py <name> <folder>`** in `_sprites`. It names every part, joint and face that is missing, says where a figure falls apart or leaves its picture, and draws the
   nineteen hard poses. Look at those: a gap is found by the script, an ugly shoulder is not.
4. **Put a part right, never one picture.** In this order: the joint, the drawing order, a second drawing of the part for that angle, a part only for that pose,
   and only then a whole picture drawn by hand (which goes into `ABOUT` under `own`).
5. **Make everything**: `python3 make/heroes.py`, `pirate_props.py` (the hat that flies), `pirate_pack.py`, `pack.py`. Add the name to `HERO` in `pirate_pack.py` and to the list in `pack.py`.
6. **Tell the game**: a line in `outfits.js`, and its words in `src/shared/language/interface.js`. `npm run test:unit` fails until nothing is missing.
7. **The owner looks at it** on the tester page, at the size of the phone, before it goes in.

No move is touched for a new outfit. A new *move* goes into `hero_moves.py` once and is then there for everybody.

## The pictures to ask for

For each body (man, woman), as big as the others: about 94 pixels from the sole to the top of the head without a hat, hard pixels, black line round it, light from the upper left, half turned to the right,
nothing behind it, no shadow. PNG.

| Picture | Needed | What for |
| --- | --- | --- |
| Standing, arms a little away from the body, empty hands | **always** | nearly everything is cut from this one |
| The same without the hat or helmet, with hair | **always** when there is one | a parrot steals it, he throws it up |
| Whatever is held: something to swing, to hold up, to shoot | **always** | flat from the side, on its own |
| Seen from behind, standing | for boss fights | the hero stands with the back to us |
| Arms raised, crouched, striking | only if clothes do something there that cannot be guessed | big sleeves, long skirts, fur |
| Front | not needed | no scene shows it |

Can be cut from the standing picture: head, body, hat, feathers, hair that hangs, coat or cape. Drawn by the outfit file, because turning small limbs makes them ragged: arms, legs, hands, boots, blades.
Made from the head: the six other faces. Shared by man and woman: arm, leg, hand and everything held, with their own colours and shoulders.
Joints are not marked in the picture: they are numbers in `joints()`, in whole or half pixels of the standing picture.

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

## The caveman (World 3): what is needed

- [ ] Man and woman standing, empty hands, bare feet, fur over one shoulder (two pictures).
- [ ] Both from behind (two pictures, for the bosses).
- [ ] Hair: they have no hat, so the thing that the parrot steals and that is thrown up has to be something else: a bone through the hair, or a skull worn as a helmet. **The owner chooses.**
- [ ] A club to swing, a hide or turtle-shell shield, a sling or throwing stones to shoot.
- To draw in `outfit_caveman.py`, no pictures needed: bare arms and legs with a fur edge, bare hands and feet (fist, grip), the front and the back of the fur as two parts, so that a leg can go between them, the beard as a loose part.
- To decide: does the backpack stay? The knight has one, the pirate does not.

## What was found out

- The pirate's old rig had both arms and both legs already, so its joints were kept.
- The knight's standing picture has enough for every move but two things: what is under his hat, and the shield seen from the front.
- One drawing direction is enough for all moves there are; the back is a figure of its own, for the bosses. One picture of each figure from behind was enough for all its moves:
  head, hair, cape or coat, shoulders and legs are cut from it, the arms are drawn, and sword and gun are those of the figure from the side.
- Man and woman share every pose. Only joints differ, by up to three pixels.
- The checks find gaps, loose pixels, soft edges and pictures that are cut off. They do not find what is ugly.
