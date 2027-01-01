# Lessons as an arcade game

On trial. A character walks along a road, and every question is something in the way: a gap, a goblin, a trap. A right answer
lets the learner do what gets them past it. It is switched on under Options, Testing, while Developer Mode is on; everyone
else has the lessons as they were.

## What decides, and what only shows

The questions, tiles, hearts, coins and progress come from `core/session.js` and `rules/`, the same for both looks. The scene
(`src/features/adventure/arcade/`) only shows what they decided. It never judges an answer, takes a heart or gives a coin, and
if it breaks the lesson goes on without it. There is no second set of questions anywhere.

How a lesson ended is written down at the last answer (`chRecord` in `lessons/play.js`), before the last animation.

The bosses of Worlds 1 and 2 have fights of their own, for everyone: `lessons/boss-fight.js` shows the page of `_boss-demos/` over the whole screen, in the clothes that are worn (without this switch: the knight). After a change there:
`node _boss-demos/make-one-file.mjs _boss-demos assets/bosses`. They have their own sentences and hearts; a win counts, and pays, like that of any boss, without coins for time. When the page can't be shown the plain boss comes instead. All other bosses keep the plain screen (`chIsArcade` in `lessons/state.js`).

## The screen

The scene fills the screen. From top to bottom: hearts, streak and coins; progress; the question; the answer; the items;
the character on the road; and in the ground the words, what there is to say, and the button.

- `.ch-ground` has one height for a whole lesson, so the road and the button never move. A long answer grows down into the sky.
- The scene asks where `.ch-ground` begins and lays the road there. The character is as big as that sky allows.
- Sideways the question and the answer are side by side, and the button is beside the words.
- Text in the sky and the ground has fixed colours: the scene looks the same in every theme.

## The same in every world

A new world brings its own pictures and its own encounters. Everything below is shared, and `tests/browser/worlds.js` compares the worlds: put a new one into its `WORLDS`.

- **The sign.** The question stands on a solid wooden sign that hangs from ropes or chains, always as big and at the same place. A long sentence is written
  smaller (`chFitNotes`). Each world has its own sign: `sign` and `hung` in `themes.js`, drawn by `_sprites/make/signs.py`.
- **The places** of the sign, the answer, the items, the words and the button are the same to the pixel. All three items are always there, grey when one has none.
  On a phone shorter than 760 px they are beside the button, so that nothing covers a character.
- **The boxes are only there while one reads and answers** (`is-out` in `lessons/play.js`): the answer turns green or red, then all of it leaves the screen
  to the action, and comes back with the next question, when one walks on. Hearts and progress stay. For 320 ms after that a tap on a word does nothing.
- **Time to breathe** (`chBreathe`): the next words come 850 ms after the last press at the earliest, 1300 ms after tapping fast; and never before the
  scene is quite over, dust and all. Then the next one is still out of sight: there are never two in the picture.
- **One tap is one cut** (`slashes.js`): the marks are at least 68 px apart on every body, and a finger takes the next one along only after a pull of 40 px.
- **The camera comes nearer** to the action after a right answer (`chLook`), as far as everything that matters stays in the picture. It moves; the character doesn't.
- **A pit** has a front edge that lies over whoever is in it. Nobody is ever cut off in the open.
- **Aiming**: the sight comes quickly from the left to the grey one on the target, and stays there until one presses. Against the clock it doesn't.
- A wrong answer costs a heart, unless the encounter `spares`.
- **Far away is small.** Whoever leaps into the background gets smaller on the way (`coast.far` in `themes.js`). An encounter that needs the water beside it names its roads (`only`).

## The scenery

`themes.js`. Everything is measured in units; the grass begins at 120. A theme has a sky and layers that repeat, each with its
own speed, the nearer the faster; clouds also drift by themselves. Until a world has its own, it uses the first.

All of it is pixel art, and so is what walks in it: `_sprites/` holds the pictures and the scripts that make them, and
`make/pack.py` there puts them into `assets/arcade/` and `sprite-data.js`. One pixel is 68/94 of a unit.

Where a lesson is on the map changes the country (`CH_WHERE` in `themes.js`): the village, the river, the castle in its moat, the
great tree, the mountains, the waterfall, the mine, and the land of the dragon in the evening. A place only has the layers in
which it differs. The castle of the dragon is seen from the mountains, small, and grows from place to place; near it
a dragon flies past now and then. A lesson that isn't in the list has the open fields. Where the sky is dark, the letters are
light (`is-evening`).

The Pirate Archipelago has a sea with a horizon instead of peaks and hills, and across it one sees islands, ships and rocks,
drawn as they look from the water. A lesson that lies on an island (`CH_ASHORE`) is played there: on the beach, the jetty, by the wreck, the waterfall, the
cliffs, the ruins, the treasure or the skull fortress. All others lie in the open sea, so one is on the deck of a ship (`ship`), and
the islands of that place go by. Near the Kraken the ship is dark, and of the Kraken itself there is only a shadow under the water,
two eyes that open and shut, and a ship that is going down. `all` in `themes.js` names the layers every
place of a world shares.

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

## The pirate world (`pirate/`)

Who walks in the pirate world has a stage of their own: two canvases, with its own clock: one over the scenery, one behind the shore for who falls into the sea and for the splash. `scene.js` hands over to it (`chStage.crew`)
when the theme says `crew`; the states above are the same.

- `meetings.js`: the fourteen meetings: holes, a rope over a pool, small fish, barrels, a corsair with a sword, a cannon, the parrot,
  the mermaid, the chest that bites, the hammerhead, the bomb fish, the clumsy hammerhead, the captain's pistol and the fish-man.
- `scenes.js`: how each looks when answered right and wrong, one step after the other. A wrong answer costs a heart, except with the clumsy hammerhead, who knocks himself out (`spares`).
  Blows are struck close by, as in the first world; only shots and throws keep their distance. Cuts appear all at once. The big hammerhead has no cuts: he is dodged, and then there is one
  Attack button for three blows. Three fish stand on each other as soon as they are seen, with one mark each; after a wrong answer the whole tower runs through him. `reach`, `middle` and `behind` in `meetings.js` say what has to be in the picture. Pressing too late costs nothing. The cheer comes only at the end of the lesson,
  and the window with the correction only when everything on the stage is over.
- `cues.js`: the moves one is asked for (jump, grab, cut, dodge, parry, attack, aim, throw, kick, cover the ears). `play.js`: when what comes.
- `world.js`: who is where, the camera and the picture. Whoever is beaten off leaps into the sea: `CH_COASTS` (made by `pack.py`) says where the
  water is open and how high it begins, and the leap goes to the nearest such place, on a ship over the rail.
- `road.js`: holes and pools, cut into sand, earth or boards. The ground goes on before them, so one only sees what is in the opening. How many barrels come depends on how far along the road one is (`world.along`).
- `crew.js` and `crew-data.js` (made by `_sprites/make/pirate_pack.py`): the figures and their moves. `heard.js`: the noise of each move.

Checked by `tests/browser/arcade-pirate.js`.

## What the learner does (`actions.js`)

| In the way | Action |
|---|---|
| Goblin | Tap the cuts around it, or pull a finger through them. Small, normal or big by the place on the map and the length of the sentence, with two, three or four cuts |
| Spikes | They go up and down: press while they are down |
| Gap | A run-up: press at the edge, where the road is lit |
| Archer | Press when it is near: the shield swipes it back |
| Wolves | The knight walks on, hears them and looks back, and starts to run: they come from behind (`chase`) and run after the knight for as long as one thinks. Tap fast to get away; after a right answer they never bite |
| Fire wizard | Appears out of smoke. Two buttons: hold one to walk on behind the shield while fire bursts on it (`ahead`); close enough, that one goes grey and the other is the blow |
| Little goblins with slingshots | Hold the shield up while three stones land on it; then they run |

The button lies in the ground where the words were, and the words are away meanwhile. A press at the wrong moment only says so, and after two of them there is more time. The buttons carry a sign and say
what to do (`call`). Enter does the same. With reduced motion there is one press and nothing to time.

## What comes where (`mix.js`)

Everything in the way has a stretch of the road where it is at home: `most` in `challenges.js`, 0 at the first lesson of a world and 1
at its boss. Little goblins and slingshots are at home near the start, spikes, archers, wolves and middle goblins half way, big
goblins and wizards near the boss; gaps are everywhere. Elsewhere each is a rare guest, less rare the more questions a lesson has.
`never` names places where it does not come: no wolves or spikes in the village, no wolves at the castle. Never the same twice in a
row, and what came just before that is less likely.

Who is felled (`dust`) falls apart into grey dust that crumbles into the floor (`dust.js`); after a wrong answer the wizard goes the way he came, in smoke, and the others run.

At the hole one stops so far away (`takeoff`) that the run-up starts right there; only after a miss at the edge does one walk back.

## Time Attack

No clock for the whole (`lessons/hurry.js`, `chHurried`). Every question has a bar on its sign: 3.5 seconds, and 1.5 more for each word, as in the boss
fights. Only who shoots or throws comes (`aims`: archer, slingshots, wizard; bomb fish, cannon, captain), and shoots when the bar runs out. That
costs a heart, like a wrong word, and the question comes back later. The bar stands still while something is going on or a window is open. The time
extension fills it again. What is left of the bars of all right answers is worth coins, as the time left on the clock is on the plain screen.

## More words than fit

The tray of the words never has to be scrolled if it can be helped: the words lie closer, then are written a little smaller (`chPackTiles`).

## The endless runs

Left and right of the boss of a world, and not to be seen before it is beaten, in Developer Mode neither (`rules/endless.js`).

- **Endless questions**: everything the world has, thirty at a time and then on (`chEndlessItems`), until the hearts are gone.
- **Endless battle**: no questions (`lessons/endless.js`). What comes goes from the start of the road to its end in the first 30, then
  anything. Each is 3% faster than the one before, up to 2.6 times. Here a bad moment counts (`strict` in `actions.js`): too early, too
  late, or the cord above the button has burned down, and it costs a heart.

There are no items, so that everyone has the same chances. The furthest one got is in the journey (`endless`, only there after a first
run); walking out keeps it too. A painted world says where they lie (`endless` in `world-pictures.js`), elsewhere the map finds room.

## What one hears (`noises.js`)

Steps, blows, enemies, words and items, worked out in the app like all sounds (`synth.js`), and only in the arcade lessons. They were
picked from the audio studio (`_audio-studio/`), which has other versions of each. A pose has its noise in `character.js`; what stands in
the way has its own in `hear`, and `voice` makes it higher or lower: the big goblin growls, the little one squeaks. They follow the
switch for sounds. Moving a word and opening an explanation are silent: those are still to be chosen.

## Where every word is judged (`words.js`)

There is no button. Each right word is an equal part of the action, whatever the length of the sentence (`word` in `scene.js`), and
the last one is its end: the cuts are spread over the words, one runs up to the gap or the spikes (`runup`), the arrow comes nearer
until it is sent back, the wolves fall behind, three stones land on the shield, and one walks up to the wizard. A wrong word costs its
heart and ends the encounter; the question comes back later (`CH.endMissed`). The plain lessons go on after a wrong word, as before.
A skipped question leaves what stands in the way, and what has been done to it.

## The words

`rows.js` puts them in as few rows as they need, about equally long, with even gaps that have a limit.

## Adding something in the way

An entry in `challenges.js`, with its figures and the steps of a win and a fail. A figure plays the moves of its sheet (`sprites.js`);
what a pose of the character looks like is in `character.js`; nothing else knows that it is a knight. Man or woman is `settings.knight`, and the clothes `settings.outfit` (`outfits.md`).

**What the hero wears** is a setting (`outfit`): every outfit has the same moves, so the scenes do not know which it is. How it works and how to add one: `outfits.md`.
