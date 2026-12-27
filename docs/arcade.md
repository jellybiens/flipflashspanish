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

The scene fills the screen. From top to bottom: hearts, streak and coins; progress; the question; the answer; the items one
has; the character on the road; and in the ground the words, what there is to say, and the button.

- `.ch-ground` has one height for a whole lesson, so the road and the button never move. A long answer grows down into the sky.
- The scene asks where `.ch-ground` begins and lays the road there. The character is as big as that sky allows.
- Sideways the question and the answer are side by side, and the button is beside the words.
- Text in the sky and the ground has fixed colours: the scene looks the same in every theme.

## The scenery

`themes.js`. Everything is measured in units; the grass begins at 120. A theme has a sky and layers that repeat, each with its
own speed, the nearer the faster; clouds also drift by themselves. Until a world has its own, it uses the first.

## What happens (`scene.js`)

| State | What one sees |
|---|---|
| `approach` | The next thing comes nearer, slower and slower. The question can be answered already |
| `wait` | It stands still just before the character, for as long as one likes |
| `ready` | Answered right: now the learner acts, beside the character (below). Nothing can be lost any more |
| `win` | It is done, and the next question comes |
| `fail` | Answered wrong: gets hurt and stays so (`rest`: lying, on hands and knees, or on one knee) while a window shows the right answer beside what one wrote; then gets up and walks on |
| `cheer` | The last question was right; then the summary |
| `collapse` | That was the last heart; then the summary, with what it was, the right answer and what one got past |

- `lessons/play.js` calls `start`, `next`, `word`, `result`, `end` and `stop`, and waits for `result` before it asks the next question.
- Continue ignores a press in the first 250 ms: that was meant for Check.
- A tap on the scene ends an animation. Leaving ends everything.
- If anything in the scene goes wrong it is taken away, and the lesson goes on with the usual waits.
- With reduced motion there are only poses.
- In a lesson of 20 questions this takes about half a minute more than the plain screen (worked out from prompt actions: about 2 seconds each).

## What the learner does (`actions.js`)

| In the way | Action |
|---|---|
| Goblin | Tap the cuts around it, or pull a finger through them. Small, normal or big by the length of the sentence among those of the lesson, with two, three or four cuts |
| Spikes | They go up and down: press while they are down |
| Gap | A run-up: press at the edge, where the road is lit |
| Archer | Press when it is near: the shield swipes it back |
| Wolves | The knight walks on, hears them and looks back, and starts to run: they come from behind (`chase`) and run after the knight for as long as one thinks. Tap fast to get away; after a right answer they never bite |
| Fire wizard | Appears out of smoke. Two buttons: hold one to walk on behind the shield while fire bursts on it (`ahead`); close enough, that one goes grey and the other is the blow |
| Little goblins with slingshots | Hold the shield up while three stones land on it; then they run |

The button lies in the ground where the words were, and the words are away meanwhile. A press at the wrong moment only says so, and after two of them there is more time. The buttons carry a sign and say
what to do (`call`). Enter does the same. With reduced motion there is one press and nothing to time.

## Where every word is judged (`words.js`)

There is no button. Each right word is an equal part of the action, whatever the length of the sentence (`word` in `scene.js`), and
the last one is its end: the cuts are spread over the words, one runs up to the gap or the spikes (`runup`), the arrow comes nearer
until it is sent back, the wolves fall behind, three stones land on the shield, and one walks up to the wizard. A wrong word costs its
heart and ends the encounter; the question comes back later (`CH.endMissed`). The plain lessons go on after a wrong word, as before.
A skipped question leaves what stands in the way, and what has been done to it.

## The words

`rows.js` puts them in as few rows as they need, about equally long, with even gaps that have a limit.

## Adding something in the way

An entry in `challenges.js`, with a drawing and the steps of a win and a fail. What a pose looks like is in `arcade.css`, by the
part of the body. The character is `character.js`; nothing else knows that it is a knight.
