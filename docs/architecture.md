# Architecture

One app in small modules, built with Vite. No framework: screens are plain HTML and DOM code, and the map has its own
renderer.

## Folders

| Folder | What belongs there | May use |
|---|---|---|
| `src/data/` | Words, verbs, sentences, the curriculum. No behaviour | nothing else |
| `src/core/` | Spanish rules, checking, scoring, questions. No page, no storage | data |
| `src/services/` | Everything that talks to the device: saving, sounds, haptics, reading aloud | core, data |
| `src/shared/` | Pieces of interface and helpers that several features use | services, core, data |
| `src/features/` | `settings`, `flashcards`, `learn`, `adventure`. Never each other | all of the above |
| `src/app/` | Starting up, moving between features, the phone's back button | everything |

`npm run lint` enforces these rules and refuses imports that go round in circles. Code in `data` and `core` cannot name
anything of the browser.

`src/main.js` only starts things, in an order that matters: saved words, the features, then what ties them together.

## What is saved, and who changes what

- Only `services/storage.js` touches the storage of the device. It holds the names under which things are saved.
  **They never change**: they are the progress of everyone who uses the app.
- `core/words.js` holds the words in use. It starts with the built-in ones; `services/words.js` puts the saved ones in
  their place before anything else runs, and is the only one that changes them.
- Settings are changed with `changeSetting(name, value)`, which also saves them.
- The flashcards on the table (`state`) are changed only by the named actions in `features/flashcards/state.js`.
- What was done in Learn is changed only by `features/learn/progress.js`.
- The journey (`chData`) belongs to `features/adventure/save.js`, which also brings older saves up to date. Only that file
  and `rules/` change it. In the same way `lessons/` owns the session on the screen (`chState`), and `map/` what the map
  shows (`chWorld`).

## How parts talk to each other

A feature never calls another one. Where something has to happen elsewhere, the part below offers a place to leave a
function: `whenShown(step, fn)` when a screen opens, `whenMoved(fn)` after every move (the back button listens to it), and
`chWhenLeft(fn)` when a lesson is left (the map listens to it). `app/revision.js` ties Learn to Flashcards in the same way.

## Adventure

| Folder | What is in it |
|---|---|
| `curriculum/` | Lessons, worlds and the economy, as tables |
| `rules/` | What is open, done, earned or paid. No page, so tested without a browser |
| `questions/` | Which questions a lesson or boss asks. No page either |
| `lessons/` | The screen of a session |
| `map/` | The map: `state` (what it shows), `tiles` + `painter` (the land), `sprites` (what moves), `places`, `camera`, `input`, `screen` |

### How to

- **Add a lesson**: a row in `curriculum/lessons.js`, its place on the road in `curriculum/worlds.js`, and its spot in
  `map/world-lands.js`. Never rename a lesson that exists: its name is in people's saves.
- **Add a painted world**: put the picture in `assets/maps/<world>/` and an entry in `map/world-pictures.js`
  (docs/medieval.md explains every field). The build puts it on the list for offline use.
- **Add something that moves**: a strip of frames next to the picture, and an entry under `sprites` of that world.

## Pages and styles

`src/index.html` holds the frame of the page. Each `<!-- include ... -->` in it is replaced by the screen that lies with
its feature (`features/settings/options.html`). Styles lie with their feature too; `styles/app.css` lists them in the
order that decides which one wins, so a new file goes in the place where its rules used to be.

## Types

New files may be TypeScript (`.ts`). The code without a page (data, core, services, shared, the rules and questions of
Adventure, the decks and scores of Flashcards) is JavaScript checked by TypeScript: `npm run types`. Where it can't work
out a type by itself, a comment says it: `/** @param {{ lead: string }} parts */`. The code that draws screens is not
checked: nearly all it reports there is that an element might not exist.

## Building and publishing

- `src/index.html` is the page. Its small script in the head sets the colours before anything is shown.
- `npm run release` builds the site and copies it to the top of the repository (`index.html`, `sw.js`, `app/`), from
  where GitHub Pages serves it while its source is "Deploy from a branch". The workflow in `.github/workflows/` checks
  that those files match the source. When the source is set to "GitHub Actions", the workflow publishes the same site by
  itself, and the copies at the top can go.
- The painter of the map (`painter.worker.js`) is put inside the app's own file, so it also works from a single page.

## Updates on installed phones

1. The page is asked from the network at every start, so a new version shows at once.
2. A new page is only used once all its files are on the phone. If the connection drops half way, the old version starts.
3. The browser then finds a new `sw.js`, which keeps the new files and removes older copies of the app. Nothing else on
   the phone is touched, and saved progress is never part of this.
4. The version is worked out from the files, so there is no number to raise by hand.

To go back to an earlier version: `git revert` the release and push. The next start brings the earlier version back.

`npm test update` plays this through, from the last single-page version and from the last commit.

## Tests

- `tests/unit/` runs in Node, without a browser. New rules in `core` get a test here.
- `tests/browser/` runs against a test build. That build lets the tests reach the names in `tests/support/names.json`;
  the real build has none of this. The list should only get shorter, as more is covered by unit tests.

## Only the tests that matter

`npm run test:changed` compares every file with the last commit, piece by piece (a function, a table):

- **a changed function** calls for the tests that reach it. `tests/support/reach.json` knows which those are.
- **a changed table** calls for the functions that use it, and so for their tests.
- **something nearly every test runs through**, such as drawing the map, calls for the tests of its own part only.
- **styles, pages and pictures** call for the tests that look at them (a short list in `tests/support/changed.js`).
- **a comment or a document** calls for nothing.

When the app changed it also plays the unit tests and a round of under a minute: starting, Flashcards, offline, updating
an installed phone, the single page. The full set plays on GitHub after every push.

`npm run test:map` writes `reach.json` anew, by playing every test on a build in which each function says that it ran. It
takes as long as the full set. Do it after adding tests or moving much code; `npm run test:map roads` does one test. Until
then a function it doesn't know calls for the tests of whoever uses it.

## React and TypeScript: where we stand (December 2026)

Looked at again after everything had its place.

- **React: not now.** About 30 KB of the code draws screens, in some 30 short functions. The screens that change while in
  use (a question with its tiles, the map) move things by hand on purpose, for speed and for tiles that slide. The bugs
  fixed so far were about layout, rules and Spanish, not about a screen that no longer matched the data. React would add
  a library and leave the hard parts as they are. Good reasons to look again: a new area with many forms, or screens that
  keep falling out of step with what they show. Then try it on one screen first: Settings is the easiest, since nothing
  else reaches into it.
- **TypeScript: for new files, and checking for the rest.** Turning the checks on found no wrong results in the rules.
  Converting files that work would only move them around once more.
- **Loading Adventure only when it is opened: not worth it.** See the numbers in the changelog.
