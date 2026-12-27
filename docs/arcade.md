# Lessons as an arcade game

On trial. A character walks along a road, and every question is something in the way: a gap, a goblin, a trap. A right answer
lets the learner do what gets them past it. It is switched on under Options, Testing, while Developer Mode is on; everyone
else has the lessons as they were.

## What decides, and what only shows

The questions, tiles, hearts, coins and progress come from `core/session.js` and `rules/`, the same for both looks. The scene
(`src/features/adventure/arcade/`) only shows what they decided. It never judges an answer, takes a heart or gives a coin, and
if it breaks the lesson goes on without it. There is no second set of questions anywhere.

How a lesson ended is written down at the last answer (`chRecord` in `lessons/play.js`), before the last animation.

Bosses and Time Attacks keep the plain screen (`chIsArcade` in `lessons/state.js`).

## The screen

| Phone | Height of the scene |
|---|---|
| 320 x 568 | 130 |
| 360 x 640 | 171 |
| 360 x 740 | 227 |
| 390 x 800 | 261 |
| 412 x 850 | 289 |

- The scene has one height for a whole lesson, and the button one place. When a question is long, the words scroll.
- Hearts and coins are in the top bar. The streak, the items and the progress lie on the scene. Only items that one has are shown.
- Sideways the scene stands on the left.

## The scenery

`themes.js`. The stage is 160 units high on every phone and is scaled as a whole; the road lies at 124. A theme has a sky and
layers that repeat, each with its own speed. Until a world has its own, it uses the first.
