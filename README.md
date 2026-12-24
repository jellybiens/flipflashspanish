# Flip Flash Spanish

A browser-based Spanish learning app combining traditional flashcards with a word-building adventure. Practise vocabulary, verb forms and sentence construction, then follow a branching curriculum across a continuous world map.

Flip Flash Spanish is designed to run as a static web app. Its main interface, learning data and game logic live in `index.html`, with no separate application backend required for the core experience.

## Learning modes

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

At a fork, a shortcut can open the route ahead without completing the lessons it bypasses. Those lessons remain available as optional revision and do not award their completion rewards until actually played.

Shortcut attempts are tracked independently. The first two attempts are free; after two consecutive failures, further attempts cost coins. Once the route beyond is opened through the normal path, the shortcut becomes free revision.

Optional side trips can lead to treasure or checkpoint encounters. Claimed treasure is tracked in Adventure progress.

## The worlds

The current Adventure spans eight themed worlds:

| World | Examples of environments |
|---|---|
| Medieval Kingdom | Village, royal forest and dragon keep |
| Pirate Archipelago | Harbour, islands, wrecks and cursed fortress |
| Prehistoric Wilderness | Fern valley, volcano ridge and mammoth plains |
| Steampunk Empire | Brick streets, airship docks and clockwork citadel |
| Sci-Fi Frontier | Landing pads, crystal plain and star station |
| Enchanted Forest | Mushroom glade, fairy ponds and elder tree |
| Desert Kingdom | Oasis, bazaar and sun pyramid |
| Underwater World | Coral gardens, kelp forest and sunken palace |

Each world has its own geography and branching roads. The route begins with introductory lessons, splits into alternative paths, and reconverges at the world boss before continuing into the next world.

The map supports dragging, pinch zoom, wheel zoom, double-tap zoom and a double-tap-and-hold gesture for continuous zooming. A detail panel lets you inspect lessons and encounters without leaving the map.

## Running locally

No build step is needed for the application itself. Serve the repository over HTTP from its root.

```sh
git clone https://github.com/jellybiens/flipflashspanish.git
cd flipflashspanish
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser.

Serving over HTTP is preferable to opening `index.html` directly, especially when checking service-worker registration, offline behaviour and browser storage.

## Installing and using offline

The project includes a web app manifest and service worker. In a supporting browser, open the app and use the browser's install option to add it to your device.

The service worker caches the app shell and icons, serves the main page from the network when available, and falls back to the cached version offline. Fonts are cached as they are requested; external search APIs remain network-only.

For the best offline experience, visit the app and any screens or fonts you need while connected before testing without a network. Offline availability and installation behaviour can vary by browser.

## Developer Mode

Developer Mode is available from the main menu for testing Adventure content. It reveals the map and unlocks lessons, encounters and word levels in a temporary progress context.

Use it to inspect later worlds, test branches or play individual lessons without advancing your genuine Adventure save. Turning it off restores the normal progress context. Flashcards are unaffected.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Main app: interface, styles, learning data and game logic |
| `manifest.json` | Installable web app metadata and icons |
| `sw.js` | Offline caching and service-worker lifecycle |
| `icons/` | App and installation icons |
| `docs/adventure.md` | Curriculum, shortcuts, rewards and save migration |
| `docs/map.md` | Map rendering, geography and performance |
| `docs/medieval.md` | The painted Medieval Kingdom: picture, arrows and animations |
| `tests/` | Playwright-based regression scripts |
| `CHANGELOG.md` | Implementation history |

The application is deliberately concentrated in `index.html`. Useful entry points when modifying Adventure include:

- `CH_PROG` — tense progression, keys and group rules.
- `CH_LESSON_DEFS` — lesson definitions and learning objectives.
- `CH_WORLD_DEFS` — the curriculum graph and branching routes.
- `CH_SENTENCES` — curated integrated sentence patterns.
- `CH_LANDS` — world geography and map plans.
- `CH` — challenge session and answer-handling logic.

When changing curriculum data, preserve stable lesson identifiers where possible and consider how existing saves will migrate. The Adventure documentation describes the current save migration and shortcut rules.

## Testing

The repository includes Playwright-based scripts. With Playwright and a compatible browser installed, run individual scripts from the repository root:

```sh
node tests/answers.js
node tests/play.js
node tests/layout.js
node tests/haptics.js
node tests/sounds.js
node tests/prompts.js
node tests/labels.js
node tests/meanings.js
node tests/journey.js
node tests/roads.js
node tests/sentences.js
node tests/directions.js
node tests/flashcards.js
node tests/offline.js
node tests/map.js
node tests/lands.js
```

The scripts cover answer validation, challenge mechanics, responsive layout, accessibility-related feedback, curriculum progression, shortcuts, integrated sentences, both translation directions, Flashcards isolation, offline behaviour and map interactions.

Two scripts accept optional output paths for inspection:

```sh
node tests/sentences.js all-sentences.txt
node tests/lands.js map-images
```

These commands document the repository's existing test entry points; running them locally is recommended before and after changes.

## Further documentation

- [Adventure implementation and progression rules](docs/adventure.md)
- [World map design and performance](docs/map.md)
- [The painted Medieval Kingdom](docs/medieval.md)
- [Changelog](CHANGELOG.md)
