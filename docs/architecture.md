# Architecture

One app in small modules, built with Vite. No framework: screens are plain HTML and DOM code, and the map has its own
renderer.

## Folders

| Folder | What belongs there | May use |
|---|---|---|
| `src/data/` | Words, verbs, sentences, the curriculum. No behaviour | nothing else |
| `src/core/` | Spanish rules, checking, scoring, questions. No page, no storage | data |
| `src/services/` | Everything that talks to the device: saving, sounds, haptics | core, data |
| `src/shared/` | Pieces of interface and helpers that several features use | services, core, data |
| `src/features/` | `settings`, `flashcards`, `adventure`. Never each other | all of the above |
| `src/app/` | Starting up, moving between features, the phone's back button | everything |

`npm run lint` enforces these rules and refuses imports that go round in circles. Code in `data` and `core` cannot name
anything of the browser. What has not been sorted yet is in `src/main.js`.

## What is saved, and who changes what

- Only `services/storage.js` touches the storage of the device. It holds the ten names under which things are saved.
  **They never change**: they are the progress of everyone who uses the app.
- `core/words.js` holds the words in use. It starts with the built-in ones; `services/words.js` puts the saved ones in
  their place before anything else runs, and is the only one that changes them.
- Settings are changed with `changeSetting(name, value)`, which also saves them.
- The flashcards on the table (`state`) are changed only by the named actions in `features/flashcards/state.js`.
- The journey (`chData`) belongs to `features/adventure/save.js`, which also brings older saves up to date.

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
