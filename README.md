# Langventure

A browser-based Spanish learning app combining traditional flashcards with a word-building adventure. Practise vocabulary, verb forms and sentence construction, then follow a branching curriculum across a continuous world map.

Langventure is designed to run as a static web app. Its source lives in `src/` and is built with Vite into a few static files, with no separate application backend required for the core experience.

## Learning modes

### Learn

Learn teaches new Spanish before it asks for it: guided lessons, building sentences, an everyday conversation, words by topic with pictures, a verb a few forms at a time, and an overview of the whole course. Every answer comes with the reason why. What you finish can be revised in Flashcards. It is a first version: part of the course is still marked "Coming soon". See `docs/learn.md`.

### Flashcards

Use Flashcards for independent study and revision. Explore Spanish verbs, nouns, adjectives and grammar categories, practise conjugations and review material at your own pace.

Flashcards keeps its own learning experience separate from Adventure Mode, so you can use it for focused revision without affecting adventure progression.

### Adventure Mode

Adventure opens directly onto a continuous map. Travel north through themed worlds, choose lessons and side routes, and work towards each world's boss.

The curriculum combines:

- Verb lessons — infinitives, present tense and progressively introduced tenses and moods.
- Word lessons — nouns, adjectives and grammar categories.
- Integrated lessons — longer sentences combining vocabulary and grammar introduced earlier.
- Revision and Time Attack — optional opportunities to revisit material or practise under pressure.
- Shortcuts — harder mixed challenges that can bypass individual lessons.
- Bosses and side trips — encounters and optional rewards along the route.

The map is a visual representation of the curriculum graph, not a separate source of progression rules.

## Building answers

Adventure questions use selectable word tiles. Depending on the lesson, questions can run from English to Spanish or Spanish to English.

- Build and Check: assemble an answer, edit it, reorder tiles and check when ready.
- Immediate Feedback: each selected tile is evaluated against accepted answer sequences.
- Time Attack: practise against the clock.
- Integrated sentences: combine previously introduced vocabulary and grammar in longer translations.

Accepted alternatives are represented in the answer system, allowing appropriate variations such as optional Spanish subject pronouns. Grammar badges help distinguish relevant person, number and form. Irregular, stem-changing and spelling-changing labels are determined from the form being tested.

## Progression and rewards

Adventure uses a curriculum graph to determine which lessons are available. Its economy separates learning progress from spendable rewards:

- Tense XP tracks progress in individual verb tenses.
- Coins can be spent on items and other game mechanics.
- Keys are permanent learning milestones, earned through designated lessons.
- Items include health potions, elimination spells, skip scrolls and time extensions.

World bosses open the way into the next world. Checkpoint, regional and roaming encounters provide additional challenges and rewards without replacing the core curriculum.

### Shortcuts and revision

At a fork, either road is enough to go on; the other stays open. A shortcut can open the route ahead without completing the lessons it bypasses. Those lessons remain available as optional revision and do not award their completion rewards until actually played.

Shortcut attempts are tracked independently. The first two attempts are free; after two consecutive failures, further attempts cost coins. Once the route beyond is opened through the normal path, the shortcut becomes free revision.

Optional side trips can lead to treasure or checkpoint encounters. Claimed treasure is tracked in Adventure progress.

## The worlds

The current Adventure spans ten themed worlds:

| World | Examples of environments |
|---|---|
| Medieval Kingdom | Village, royal forest and dragon keep |
| Pirate Archipelago | Harbour town, islands, wrecks, skull fortress and the Kraken |
| Prehistoric Wilderness | Fern valley, volcano ridge and mammoth plains |
| Steampunk Empire | Brick streets, airship docks and clockwork citadel |
| Sci-Fi Frontier | Landing pads, crystal plain and star station |
| Enchanted Forest | Mushroom glade, fairy ponds and elder tree |
| Desert Kingdom | Oasis, bazaar and sun pyramid |
| Underwater World | Coral gardens, kelp forest and sunken palace |
| Ancient Civilisations | Temple coast, jungle pyramids and the mountain of the gods |
| Cosmic Realm | Crystal gardens, crater road and the ring of light |

Each world has its own geography and branching roads. The route begins with introductory lessons, splits into alternative paths, and reconverges at the world boss before continuing into the next world.

The map supports dragging, pinch zoom, wheel zoom, double-tap zoom and a double-tap-and-hold gesture for continuous zooming. A detail panel lets you inspect lessons and encounters without leaving the map.

## Running locally

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/jellybiens/flipflashspanish.git
cd flipflashspanish
npm ci
npm run dev
```

Open the address it prints. Changes to the source show up straight away.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the app while you work on it |
| `npm run build`, `npm run preview` | Builds the site into `dist/`, and serves that |
| `npm run lint`, `npm run types` | Looks for mistakes, forbidden imports and wrong types |
| `npm run test:unit` | Quick tests without a browser |
| `npm run test:changed` | Only the tests for what changed since the last commit |
| `npm test` | All browser tests; `npm test map roads` runs only those |
| `npm run single` | Makes the whole app as one page, `build/flipflashspanish.html` |
| `npm run release` | Builds and puts the result where the live site is served from |

## Installing and using offline

The project includes a web app manifest and service worker. In a supporting browser, open the app and use the browser's install option to add it to your device.

The service worker keeps the whole app, its icons and its map pictures on the device, serves the main page from the network when available, and falls back to the kept version offline. An update is only used once all of its files have arrived. Fonts are cached as they are requested; external search APIs remain network-only.

For the best offline experience, visit the app and any screens or fonts you need while connected before testing without a network. Offline availability and installation behaviour can vary by browser.

## Developer Mode

Developer Mode is a switch in Options, for testing Adventure content. It reveals the map and unlocks lessons, encounters and word levels in a temporary progress context.

Use it to inspect later worlds, test branches or play individual lessons without advancing your genuine Adventure save. Turning it off restores the normal progress context. Flashcards are unaffected.

## Project structure

| Path | Purpose |
|---|---|
| `src/` | The source: page, styles, learning data and logic. See `docs/architecture.md` |
| `manifest.json`, `icons/`, `assets/` | Installation details, icons and map pictures, used as they are |
| `index.html`, `sw.js`, `app/` | The built site. Made by `npm run release`; never edited by hand |
| `tests/unit/`, `tests/browser/` | Quick tests, and Playwright tests of the running app |
| `docs/` | How things work: architecture, curriculum, map, sounds, haptics |
| `CHANGELOG.md` | Implementation history |

Useful entry points when modifying Adventure include:

- `CH_PROG` in `src/data/tense-progression.js` — tense progression, keys and group rules.
- `CH_LESSON_DEFS` in `src/features/adventure/curriculum/lessons.js` — lesson definitions and learning objectives.
- `CH_WORLD_DEFS` in `src/features/adventure/curriculum/worlds.js` — the curriculum graph and branching routes.
- `CH_SENTENCES` in `src/data/sentences.js` — curated integrated sentence patterns.
- `CH_LANDS` in `src/features/adventure/map/world-lands.js` — world geography and map plans.
- `CH` in `src/core/session.js` — challenge session and answer-handling logic.

When changing curriculum data, preserve stable lesson identifiers where possible and consider how existing saves will migrate. The Adventure documentation describes the current save migration and shortcut rules.

## Testing

`npm run test:unit` takes a second. The browser tests need Chromium once: `npx playwright install chromium`.

```sh
npm test                                  # everything, about 17 minutes
npm test roads journey                    # by name
npm test cards                            # a group: cards, words, lesson, world, pwa
npm test sentences -- all-sentences.txt   # writes every sentence to a file
npm test lands -- map-images              # writes pictures of the lands
```

They cover answer validation, challenge mechanics, responsive layout, accessibility-related feedback, curriculum progression, shortcuts, integrated sentences, both translation directions, Flashcards isolation, offline behaviour, updating an installed app and map interactions.

`npm run test:changed` works out which tests a change calls for and plays only those; `npm run test:changed -- --list` only says which, and why. GitHub plays the full set after every push. How it knows is in `docs/architecture.md`. A few checks measure speed and depend on the machine: `SPEED=warn npm test` reports those without failing.

## Further documentation

- [Architecture: folders, rules and how to add things](docs/architecture.md)
- [Learn: what is in it and how to add to it](docs/learn.md)
- [Adventure implementation and progression rules](docs/adventure.md)
- [World map design and performance](docs/map.md)
- [The painted Medieval Kingdom](docs/medieval.md)
- [The painted Pirate Archipelago](docs/pirate.md)
- [Making a painted world, step by step](docs/new-world.md)
- [Lessons as an arcade game (on trial)](docs/arcade.md)
- [Listening questions](docs/listening.md)
- [Changelog](CHANGELOG.md)
