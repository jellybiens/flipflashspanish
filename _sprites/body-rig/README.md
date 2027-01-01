# The body on a skeleton

One drawn sheet (`drawings.png`, 16 directions) and one engine that moves it. Nothing of this is in the game yet.
The owner's page is the "Skeleton workshop"; its files are in `page/`.

## Versions

| | What it is | Pictures with a finding |
|---|---|---|
| 1 | The first one (`rig1.js`, `poses1.js`) | 2,711 of 8,040 |
| 2 | Version 1, only the shorts changed: nothing sticks out any more (`rig2.js`, `poses1.js`) | 2,745 of 8,040, all single specks or square corners |
| 3 | The full cleanup (`rig3.js`, `poses3.js`) | 0 of 8,040 |
| 4 | The shading of version 1 with the repairs of version 3 (`rig4.js`, `poses3.js`), and all moves of the game (`poses4.js`, `moves4.js`) | 0 of 57,330 |

Version 3 had evened out the shading on arms, legs and body; version 4 leaves every drawn shade in place (29.6% of the skin is shaded, 29.5% in version 1, 25.5% in version 3). Because that shading is wanted, the check of version 4 does not count single shaded skin pixels as specks or stray dark pixels; black ones still count. New in version 4: a sliver of the far leg beside the near one is merged into it, so no loose black pixels are left there.

Never change a finished version: make a new number. The moves of the game were added to version 4 without changing it: 3,840 pictures of the earlier poses and moves are the same to the pixel.

## The moves of the game

`moves.md` tells in plain words what the hero does in every move of the game. From those words 68 moves (1,640 pictures a side) were built anew; no pose was taken from the game. Hands are empty. `poses4.js` is the language for it (where a hand is, where a foot stands, how far the body leans), `moves4.js` the moves.

Report:

1. **Looked at by the program:** 57,330 pictures: every picture of every move, the 14 test poses and the steps between them, in all 30 directions.
2. **Found:** about 60 findings by the program along the way (stray dark pixels, specks, square corners), and by eye: legs drawn over the back when sitting, a lump for a foot when kneeling, feet that did not stand level from the front, a foot rolled sideways, a grey block instead of a knee, black dots at the waistband and between arms and legs, hands beside the head instead of on it when ducking.
3. **Repaired:** all of these. The last count is 0.
4. **Three rounds:** structure: 0 findings. By eye: every picture from the side, before the last repairs to kneeling and sitting; every second picture from 0, 45, 135 and 180°, every fifth from 22.5, 67.5, 112.5 and 157.5°, and the repaired poses enlarged. Movement: 7,535 pictures compared with the ones before and after; 6 change size for one picture, all in quick turns (shaking off the water, the roundhouse).
5. **Every picture checked:** by the program yes, by eye no: see 4.
6. **The T-pose** is the drawing in all 30 directions.
7. **Gaps, loose or stray pixels:** none left that the program can find, none seen in the pictures looked at.
8. **Limits:** sitting, seen straight from the front or from behind, the legs point at you or away from you and are hard to read. An arm that points at you is crowded (aiming, drawing the sword). The other directions were checked by the program only.

## How it works

1. **Directions.** 16 drawings, 11.25° apart; the other side is mirrored, which gives 30 directions. Of the two identical side drawings one was left out, so 78.75° is empty. The exact back is the clean half of the last drawing, mirrored.
2. **Skeleton.** Joints in space, turned to the direction asked for. Bones keep their length, the shoulders their breadth.
3. **Limbs.** A limb is a sausage with balls in the joints. Every pixel finds the nearest place on the bent bone and takes its colour from that place in the drawing. No blending, only the 18 colours of the sheet.
4. **Head.** Turning it takes the drawing of that direction. Tilting shifts whole rows and columns, so no pixel is lost (version 3).
5. **Cleaning, in every single picture.** Thin cloth that sticks out, loose corners, closed slits, dents and bumps, square corners, the hem of the shorts, specks; then one outline round the whole body.
6. **The T-pose is the drawing itself**, pixel for pixel, in all 30 directions and all versions.

The result depends only on the pose and the joints, so editing back and forth never wears the drawing down.

## Checks

`node check.cjs 4 quick` looks at every third direction and writes nothing.

`node check.cjs 3` looks at 14 test poses, three steps between each pair, and every picture of 12 moves, in 30 directions. It looks for: loose pieces, holes, gaps and doubles in the outline, wrong colours, colours on the wrong part, stray dark pixels, specks, square corners, spikes, bone length, shoulder breadth, head size. The workshop runs the same check after every change and marks faults in pink.

Three rounds on version 3:

1. **Structure:** the widened check began with 3,325 findings (1,694 square corners, 1,226 stray dark pixels, 405 specks). Now 0.
2. **By eye:** all 212 pictures of the moves in all 16 drawn directions, side by side and enlarged. Found and repaired: a spike on the shorts from 101° to 124°, black dots from dents in arms and legs, shorts without a hem on a raised thigh, grey drips in the squat, a hand hidden behind the kicking foot, faces that lost pixels when the head tilted.
3. **Movement:** each picture was compared with the ones before and after it. On average about 69 of 10,752 pixels differ in one picture only, mostly at the edges of fast limbs. That is movement as well as flicker; the number does not tell them apart.

## Limits

- Side views borrow the arm from the drawing at 33.75°, because there the drawn arm points at us.
- In a deep squat seen from the front, the shorts are short and their edge is uneven.
- In the punch seen straight from the front, the other elbow narrows to a point in the middle of the move.
- Version 4 was looked at by eye in 0, 33.75, 45, 90, 112.5 and 135° (212 pictures each; 45 and 135° before the last leg repair); the other directions by the program only. The rounds above describe version 3.
- Hands close to the face, and arms crossing the chest, stay crowded at this size.
- After the last small repairs to the shorts and corners, seven directions (0, 22.5, 45, 67.5, 135, 157.5 and 180°) were checked again by the program only, not by eye.
- The 14 mirrored directions were checked by the program, not by eye.

## Files

- `make.py`, `views.py`: from the sheet to `page/body.json`.
- `sheets.cjs`: `node sheets.cjs 3 sheets/version-3` writes a spritesheet per move: a row per direction, 96 × 112 a picture, clear background.
