# Changelog

## Challenge RPG rebuild (stages 4–7, combined)
- Verb pathway rebuilt as a data-driven graph: 10 tenses x 30 groups of five verbs, Foundation/tense keys, per-tense XP and ranks, shared coins, titles.
- Regional and roaming (cross-tense) timed bosses, never blocking progress.
- Shop and items: health potion, elimination spell, skip scroll, time extension.
- Explorable world map (pan, zoom, node and boss details), Shop and profile screen.
- Session limits 20 (25 conjugations); streak celebrations; star/round system removed.
- Storage version 2 with migration; service worker cache bumped to flashcards-v4.
- Tests: headless Chromium runs for unlocks, bosses, items, corrupt/old data. Pending: 320 px/desktop, themes, offline checks.

## World map redesign
- Map is now one connected world: starting kingdom in the centre joining the Infinitive and Present islands; Preterite, Future and Progressive islands open outwards; Perfect/Imperfect grow from Preterite, Conditional from Future, both Imperatives from Progressive.
- Layout is computed from the key graph plus presentation hints in `CH_PROG.tenses[t].map`; no progression rules or saved data changed.
- Winding spiral paths with direction arrows, castles every five groups, road gates for keys, roaming bosses off the coast.
- Camera opens on the hub; pan, wheel/pinch/button zoom, recentre on hub or current group.

## Word-tile answers, Immediate Feedback, Time Attack bonus (design update stages 4 and 5)
- Four-option answers replaced by word tiles built from the right answer plus distractor words taken from plausible wrong answers (wrong pronoun, ending, article...). Tile count follows answer length.
- Build and Check (default): tiles move into the answer, tap to remove, Undo/Clear, Check answer; a wrong answer costs a life and shows the correct answer.
- Immediate Feedback (groups 11+, word levels 8+, all bosses): each tile judged at once against the next expected word and accepted variants; a miss costs a life and breaks the combo; undo never gives a life back; a question finished after a miss comes back later.
- Accepted variants supported; distractors can never complete an accepted answer.
- Answer engine emits events (tileCorrect, tileWrong, answerCorrect, answerWrong, streak, comboBreak, questionDone, lifeLost, challengeDone) via `CH.listen` for future combat.
- Boss Time Attack bonus coins for time left; combo shown in the HUD; first-time Immediate Feedback explanation.
- Elimination spell now removes two wrong tiles. Service worker cache flashcards-v5.
- Tests: 7,900 generated questions checked (tiles contain the answer words, no distractor reuses an answer word, immediate playthrough succeeds), build/immediate/undo/keyboard/items flows, 320/390/1100 px layout.

## Hub world, adventure worlds, areas, branching maps, world bosses (design update stages 1, 2, 3 and 6 core)
- Three layers: Hub World (portals, shop, profile hall, encounter board, coins, title, overall progress) -> ten themed worlds -> challenge nodes. The hub never draws the 300 nodes.
- Worlds are data (`CH_WORLD_THEMES`): a world is a band of verb groups (3 groups each, 30 groups -> 10 worlds); an area is one group across all tenses (about 10 nodes). Adding or reordering worlds needs no progression change; node IDs and group IDs are unchanged, so saved progress is intact.
- Branching maps laid out automatically from the tense dependency graph: Infinitive + Present -> key junction -> Progressive / Preterite / Future -> Perfect, Imperfect (from Preterite), Conditional (from Future), Imperatives (from Progressive). Locked/available/in progress/completed/mastered/optional/boss states, "next challenge" pulse, direction arrows.
- Required vs optional routes (`CH_WORLD_CFG.optionalTenses`: Conditional and Imperative (don't) are side challenges). A world unlocks from the existing graph (its first Infinitive group becomes reachable), with no extra rule.
- Checkpoint boss (after area 2) and world boss (final): required for world completion, timed, Immediate Feedback, give coins and XP only, never keys or unlocks. Regional and roaming bosses are unchanged and separate; regional castles sit on the node that finishes their five groups, roaming bosses wander the area of the group they test.
- World completion = all required nodes + checkpoint boss + world boss. Shown in the hub. Replay keeps progress; replay rewards reduced (`replayFactor`).
- Navigation: hub <-> world, back button and history depth handled; per-scene camera memory; recentre on start / current challenge.
- Service worker cache flashcards-v6.
- Tests: hub/world rendering, world completion flow through both bosses, keys unaffected by bosses, back navigation, portals, Spanish UI, 320/390/1100 px.

## Curriculum, worlds and full-screen map (redesign stages 1, 2 and 3)
- The group-by-tense grid is replaced by a curriculum in data: 92 required and 17 optional lessons in eight worlds (`CH_WORLD_DEFS`, `CH_LESSON_DEFS`). Each verb group has an Infinitive and a Present lesson; other tenses come in between as regular, irregular, mixed and comparison lessons.
- Regular / irregular / stem / spelling change is worked out from the conjugation data. Irregular verbs carry a yellow labelled badge.
- New tenses: past perfect, future perfect, conditional perfect (haber + participle) and present subjunctive (from the negative imperative forms).
- Six milestone keys. The next world opens when the required lessons are done; bosses are only needed for "World complete".
- Throwback reviews (10 questions) and Time Attack lessons. Checkpoint, world, regional and roaming bosses now follow lessons.
- Full-screen map: one continuous landscape per world, bottom to top, side routes, rivers, bridges, key gates, signposts. Selecting a place zooms to it and opens a panel inside the map. Finish-line button removed.
- Saved data version 3: Infinitive and Present progress, coins, XP, items and word levels carry over; answers in other tenses count towards mastery; open worlds stay open; the old data is copied to `spanish-flashcards:challenge-backup-v2`.
- Fixed: "convertirse" lost its reflexive pronoun in compound tenses; verbs with a shared English meaning could be offered as each other's wrong answer; infinitive answers no longer contain "/" tiles.
- Service worker cache flashcards-v7.
- Tests: unlock order of all 92 lessons, 35,979 generated questions, old/corrupt saves, lesson, Time Attack, throwback and boss play-throughs, pan, pinch, recentre, panel at 390 px.

## Hub and navigation (redesign stage 4)
- Back order: panel closes first, challenge -> world -> hub -> "Are you sure you want to exit Adventure Mode?" -> Challenge menu. Same for the device Back button.
- The shop returns to the hub or world it was opened from.
- Travelling between hub and worlds has a short transition (off with reduced motion).
- The panel sits beside the lesson on wide and sideways screens, below it on phones.
- Service worker cache flashcards-v8.
- Tests: full Back order with browser history, 320x568, 740x360, 1280x800, Spanish, reload offline through the service worker.

## Tile reordering and final checks (redesign stages 5 and 6)
- Build and Check: drag a placed tile to change the order, or focus it and use the left and right arrow keys. Tapping still takes it back.
- Service worker cache flashcards-v9.
- Tests: reordering, 14 themes in light and dark (text contrast at least 4.5:1 in the map panel), reduced motion, Flashcards menus, full regression of lessons, bosses, saves and navigation.
- Commits: stages 1-3 `50e23d9`, stage 4 `19f7155`, all pushed to `origin/main`.

## One continuous adventure map (map update stages 1 and 2)
- The hub and the separate world screens are gone. All eight worlds are regions on one coordinate system (`chAtlas`), joined by one road from the Medieval Kingdom at the bottom to the top. Lessons, rules and saved data are unchanged.
- Land colour, ground patches and scenery blend from each region into the next. A named gateway with its own landmarks (lighthouse, great trees, mountain pass, mesas...) marks every entrance; coasts are crossed by long bridges.
- Ancient Civilisations and Cosmic Realm are drawn beyond the last world as future land without lessons.
- Zoom out to see the whole land with region names; tap a region to go down to it. The region name in the bar opens "Your journey", a list that travels there.
- Regions are drawn the first time they come into view.
- Back: challenge -> map -> exit question -> menu. The shop returns to the exact same view.
- Service worker cache flashcards-v11.

## World bosses open the way, and discovery (map update stage 3)
- A world now opens when the boss of the world before it is beaten. Regional and roaming bosses stay optional and never block anything.
- Saved data version 4: worlds that were open under the old rule (lessons finished, boss not beaten) stay open.
- Undiscovered land is under mist. The next region shows its gateway, first signpost and first two lessons, then fades; beyond that there are only outlines. The camera stops there too.
- Beating a world boss opens the gateway, rolls the mist back and moves on to the first lesson beyond it.
- Service worker cache flashcards-v12.

## Developer Mode (map update stage 4)
- Switch on the main menu, with a "DEVELOPER MODE" badge while it is on. It opens every world, lesson, word level and boss and removes the mist.
- The game then runs on a throwaway copy of the Adventure progress and nothing is written to storage. Switching off puts the real progress back exactly as it was. Only the switch itself is remembered (`spanish-flashcards:developer-mode`). Flashcards are not affected.
- Results in Developer Mode say that the run was a test.
- Tests: storage compared byte for byte before, during and after lessons, all boss kinds, word categories, shop purchases, a reload and repeated switching.
- Service worker cache flashcards-v13.

## Integration checks (map update stage 5)
- Panel keeps clear of gateways; the whole land fits below the bar when zoomed right out.
- Tests: unlock order of all lessons and bosses, 35,979 questions, Back order with browser history, pinch, 320x568 / 390x800 / 740x360 / 1280x800, Spanish, all themes, reduced motion, offline reload, Flashcards menus, panning with the processor slowed four times.
- Service worker cache flashcards-v14.
- Commits: rename `2782661`, stages 1-2 `89ecab1`, stage 3 `cebc03d`, stage 4 `4c0ac04`, all pushed to `origin/main`.

## Word building, stage 1: subject pronouns are optional
- Spanish answers are now described by their parts (`chClause`): lead clause, subject, verb. Only the subject pronoun may be left out ("va" = "ella va"). "no", reflexive pronouns, haber / estar, participles, gerunds and the lead clause always stay. Works in every tense and mood, in Build and Check, Immediate Feedback, Time Attack and bosses.
- Tests are now kept in the repository: `node tests/answers.js` (accepted and rejected constructions in all tenses, and a sweep of all 11,320 conjugation questions).
- Service worker cache flashcards-v15.

## Word building, stage 2: tiles
- No numbers on the tiles, and each tile fits closely around its word (at least 46 x 46 px to tap). Keys 1 to 9 still pick the tiles in order; focus outlines and labels are unchanged.
- Service worker cache flashcards-v16.

## Word building, stage 3: the question fits the screen
- Answer, tiles, feedback and buttons always share the visible screen; the page itself no longer scrolls. The buttons stay in one place, and when there are many words only the tile bank (and, for very long answers, the answer box) scrolls. Phones held sideways show the question and answer on the left, tiles and buttons on the right.
- Tutorial tips open as a small dialog, one at a time. A running clock waits while a tip is open.
- Tests: `node tests/layout.js` checks 320x568, 390x800, 740x360, 1280x800, 360x640 and 568x320 with short, medium and the longest questions: nothing off screen, overlapping or cut, touch targets of at least 44 px.
- Service worker cache flashcards-v17.

## Word building, stage 4: right answers are accepted at once
- Build and Check: the moment the whole answer matches an accepted construction it is scored, whether by adding, taking back, undoing, moving or dragging a word. An unfinished or wrong answer stays as it is and costs nothing until Check answer is pressed.
- A question can never be scored twice. Immediate Feedback keeps its own rules.
- Sideways phones: the top row has room for the clock, combo and tools on the smallest screens.
- Tests: `node tests/play.js` (acceptance, editing, Check, double taps, shop items, Immediate Feedback, Time Attack and bosses).
- Service worker cache flashcards-v18.

## Word building, stage 5: integration
- Full run on the finished version: answers (99 checks and all 11,320 conjugation questions), layout (6 screen sizes, 1,320 random questions), play (29 checks), curriculum and unlock order, old and damaged saves, lessons, bosses, Time Attack, throwbacks, map, Back order, offline reload, Developer Mode, 14 themes in light and dark, reduced motion, every noun, adjective and grammar category, Flashcards menus. No failures.
- Commits: stage 1 `5ad69fb`, stage 2 `d1d9753`, stage 3 `4426c41`, stage 4 `e5b9653`, all pushed to `origin/main`.

## Word building: sliding words, no Undo or Clear
- Undo and Clear are gone. Tapping a word moves it to the answer, tapping it there moves it back (Backspace still takes back the last word).
- Words slide between the two areas and the others close the gap; a word tapped again on the way turns round. No sliding with reduced motion.
- Service worker cache flashcards-v19.
- Answers are no longer accepted automatically (this replaces stage 4 above). In Build and Check nothing is judged until the button is pressed, and the button now says "Check". Immediate Feedback is unchanged.

## Consistent question layout
- The question and its notes share one block of a set height (`.ch-ask`), so the answer area starts in the same place with no notes, one note or two, and with one- or two-line questions. Notes sit centred in the space left, side by side when they fit. Only unusually long content makes the block grow.
- The top row keeps its height with a clock, and the Immediate Feedback instruction is one line, so neither moves the answer.
- Tests in `tests/layout.js`: every mix of notes and 2,600 real questions at 320x568, 390x800, 740x360, 820x1180 and 1280x800, in English and Spanish.
- Clear space between the progress bar and the question (36px, less on very short phones so the words still fit).

## Haptic feedback
- Short buzzes across the app on phones that support it (Android; iPhones ignore it): a light tap for buttons, options, words, places on the map and flipping a card; a firmer one for swiping a card; different patterns for right, wrong, streaks, items, winning and losing. All of them are in `BUZZ`, and all go through `buzz()`.
- Settings has a "Haptic feedback" switch, on by default and remembered. Where the device cannot vibrate it is disabled and says so.
- Tests in `tests/haptics.js`.

## Haptic refinement
- Stage 1, audit: every trigger, what causes it and what should happen to it, in `docs/haptics.md`. No change to the app.
- Stage 2, refine: the listener that buzzed on every button is gone, so menus, options, screens, the map, the shop and turning a flashcard are silent. One `Haptics` object with seven short patterns in three strengths replaces `buzz()`. One buzz per result: Check no longer adds a tap, a streak does not add a second buzz, and running out of hearts buzzes once. Bosses and keys feel stronger than a lesson. Backspace and the arrow keys now count as moving a word. Service worker cache flashcards-v20.
- Stage 3, settings: the switch in Options is kept (same saved setting, on by default) and its text now says what vibrates. Checked that off silences everything, and that the game plays on without a motor or with one that fails. Service worker cache flashcards-v21.
- Stage 4, test: `tests/haptics.js` plays the spec's list with real taps and drags, with haptics on and then off, plus quick double taps. The answer, play and layout tests pass unchanged. Still to do by hand: how it feels on a phone.

## Answer sounds
- One family of arcade sounds: a right answer plays three quick rising notes, and 5, 10 and 15 in a row play a fanfare instead, a little grander each time (20 repeats the grandest). A lesson or boss won plays a longer fanfare in place of the last answer's sound, streak or not. A wrong answer plays a soft double buzz. One sound per result, made in code: no files, and they work offline.
- Options has a "Sound" switch, on by default and remembered.
- Service worker cache flashcards-v22. Tests in `tests/sounds.js`.

## Lesson summary
- The summary fits one screen: title first, four figures in a row, then rewards and notes. If there is more, only the middle scrolls. It used to open halfway down a long page.
- One button, back to the map (or the word path), in place of Continue, Replay and Back. It is a Spanish send-off with its meaning, a different one each time, with its own set after a loss.

## Gameplay and learning improvements
- Stage 1, word selection: an English infinitive is one tile ("to see", "to look for"), offered beside other infinitives, another form of the same verb and a pronoun. Verb questions have at most three pronoun tiles and always more verb forms than pronouns; words the answer needs are never dropped. Service worker cache flashcards-v23.
- Stage 2, grammar badges and natural English: "you" is just "you" ("You are" for tú, usted, vosotros and ustedes), and badges say who is meant: Informal (teal, smiling face), Formal (purple, bow tie), Singular (blue, one person), Plural (pink, a group). The same colours in every theme; tap one to read what it means. The irregular warning stays yellow beside them. On a narrow phone with a long question the badges keep only their picture. The adventure's word lessons follow the same rule; Flashcards and saved progress are untouched. Tests in `tests/prompts.js`. Service worker cache flashcards-v24.
- Stage 3, world map: a double tap (or double click) goes out to an overview level with the place that was tapped, and another goes back in. The overview is as far as any zoom goes (double tap, pinch, wheel, buttons, turning the phone): the whole width of the land with its clouds. Nothing is hidden there any more; places grow a little to stay visible, and a flag marks the current one. Dragging runs up and down the journey and stops at the clouds, which now also close the land above and below. A tap waits a quarter of a second for a second one and is dropped if it turns into a drag, so moving around never opens a place; on the overview a single tap flies down to that spot. Tests in `tests/map.js`. Service worker cache flashcards-v25.
- Stage 4, rising pitch: every five right answers in a row, the right-answer sound and the fanfare move up a semitone (answers 1 to 4, fanfare at 5, 6 to 9 a step higher, a higher fanfare at 10, and so on). It is the same sound played a little faster, worked out from the streak itself, so a mistake or a new lesson starts it again at the original pitch. The last answer of a lesson still plays only the lesson's fanfare. Service worker cache flashcards-v26.
- Stage 5, regression: all tests in `tests/` pass, along with full play-throughs of every word category, saved-progress migration, offline use, Developer Mode and Flashcards. Still to do by hand: touch feel of the map and the sound of the rising pitch on a phone.

## Word selection, grammar accuracy and both directions
- Stage 1, badges and labels: "Irregular verb", "Stem change" and "Spelling change" describe the form being asked, not the verb: quiero is a stem change, queremos has no label. Worked out by comparing each form with the regular pattern for its tense and person (`chFormClass`); which verbs a lesson uses has not changed. Plural is green instead of pink. All badges have the same height and the same 6px gap, also when they wrap. Tests in `tests/labels.js`. Service worker cache flashcards-v27.
- Stage 2, answer options: every pronoun offered comes with its own form of the verb (`tú` with `hablas`). Beside the answer stand only pronouns of the same number, never a second word for "you", and nobody who shares a form with another "you"; their conjugations stay out too. The other options are other verbs for the same person. Commands offer the verb's own infinitive and Present instead of other people's commands. The rules are in one place (`CH_WHO`, `chMayStandBeside`) and also hold in the pronoun lesson. Service worker cache flashcards-v28.
- Stage 3, both directions: verb questions now also go from Spanish to English ("Nosotros somos", answered with we + are), about half and half in every lesson, boss and word category. English tiles keep a verb phrase whole ("looking for", "to speak"), wrong ones are English and follow the same rules (one number, every pronoun with its form), every meaning of the verb is accepted, and the badges stay. Where English could translate a form two ways ("he hablado", "hablamos"), the second is never among the tiles. The sentences come from the one generator that also writes the English prompts, which are unchanged. In the first lessons a pronoun drops out when too few verbs are known. Tests in `tests/directions.js`. Service worker cache flashcards-v29.
- Stage 4, regression: all tests in `tests/` pass, along with a walk through the whole curriculum, every word category, saved-progress migration, offline use, Developer Mode and Flashcards.

## Map gestures and performance
- Stage 1, answer area: the placeholder text is gone; the empty box keeps its size, place and look. Service worker cache flashcards-v30.
- Stage 2, gestures: a double tap now zooms in by a third of the whole zoom range, smoothly and round the place that was tapped (three go from the overview to the closest view). A double tap that is held zooms continuously while the finger slides: down for in, up for out, as in other map apps; letting go ends it. Neither pans the map or opens a place, and both stop at the zoom limits. This replaces the double tap to the overview. Finger, wheel and pinch movements are shown once per frame. Service worker cache flashcards-v31.
- Stage 3, profiling and quick wins: zooming out took about 230 ms a frame in the test set-up, mostly restyling and laying out all 3,600 elements each time, not drawing them. The map now moves as one piece, names no longer scale with it, and small endless animations stop when zoomed out: about 29 ms a frame, with the same picture. Figures in `docs/map.md`. Service worker cache flashcards-v32.
- Stage 4, pictures for scenery: ground, rivers, roads, trees, shores and clouds are now image tiles, painted once by a background worker in several sizes and then only moved. Places, bosses, gates and signs stay real elements on top. Zooming out takes about 9 ms a frame in the test set-up, from 232 before; moving the overview 9, from 72. Nothing extra to download, works offline, same picture and coordinates. Redrawing one canvas each frame and ready-made image files were measured too and are explained in `docs/map.md`. The map window can no longer be scrolled by focus. Service worker cache flashcards-v33.
- Stage 5, regression: all tests in `tests/` pass; the map was compared with the old drawing in 16 views, and checked for alignment at four zooms, gaps between tiles, memory, offline use, and browsers without workers. Still to do by hand: the feel on a phone.

## Adventure overhaul
- Stage 1, answers and translation checking: an adventure answer is only ever one plain meaning. Brackets such as "(f.)" and "(informal)" and slash lists never appear in a question, tile or answer; badges, a small "or: from" beside the question and a note after the answer carry that information. Every meaning counts on its own (poder: can, to be able; decir: to say, say, to tell), masculine, feminine and plural forms are all right where the question has no noun, and two forms of one word are never offered together. Notes appear in the usual feedback line ("Remember: it can also be “nuestra”, for something feminine."), stay long enough to read, and a tap moves on. llamar, conocer, saber, decir and tirar have better meanings in the adventure. The word lists, Flashcards and saved answers are unchanged. New `tests/meanings.js`: 29,030 questions in both directions. Service worker cache flashcards-v34.
- Stage 2, one adventure: Adventure opens the map at once; the separate Verbs, Nouns, Adjectives and Grammar menus are gone from it (Flashcards keep theirs). All 38 noun, 19 adjective and 12 grammar categories now stand along the road as 59 word lessons beside the verbs. Infinitives and Present are one lesson per verb group (all 35 questions, in two sessions of 18 instead of three), and each world has two integrated lessons that mix words, verbs and tenses met so far. "Cuesta" is asked as "it costs"; "yo cuesto" is no longer asked. Checkpoint bosses are optional encounters. Saved data version 5: answers, XP, coins, keys, items, streaks, bosses and open lessons carry over, nothing is counted that was not done, and the old save is kept in `spanish-flashcards:challenge-backup-v4`. New `tests/journey.js`. Service worker cache flashcards-v35.
- Stage 3, roads that divide: every world has a way in, then two forks. At each fork two roads lead on through different country (words and grammar on one, verbs and tenses on the other), and a shortcut runs between them. Both roads, or the shortcut, open the place where they meet. 16 shortcuts ask 25 mixed questions and pay their own reward. Two tries are free; after two failures in a row a try costs 30, 45 or 60 coins by difficulty, counted per shortcut, and learning beside it gives no free try back. Leaving after a mistake, or closing the app, counts as a failure. Once the road beyond is open the long way, the shortcut is free revision. Lessons passed by a shortcut are marked as bypassed: open, optional, not complete, with their rewards still to be earned; gates open but keys are only earned by the lessons. Side trips end at a treasure (16, once each: 40 to 60 coins, half of them with an item) or at the optional checkpoint boss, or lead back to the road. The world boss waits where everything meets. The map is drawn from this graph. New `tests/roads.js`. Service worker cache flashcards-v36.
- Stage 4, sentences: the integrated lessons now ask real sentences. 280 patterns, written and checked by hand, give 981 different sentences in 16 lessons, from "I have a brother" to "The queen would have stayed but they had sold the house". Nothing is put together freely: each pattern names the words that may fill it, and articles, possessives, "lo/la", adjectives and plurals take the form of their noun. Every sentence uses only verbs, tenses and words taught before it. Other right ways to say it are accepted (with or without the pronoun, ellos or ellas, "hoy" first or last, her or his for "su"). Wrong tiles are other forms and neighbours of the right words. A lesson asks 20 sentences, 5 of them from earlier worlds; a shortcut asks 13 long ones and 12 words and forms of the roads it replaces; world bosses ask some too. Sixteen rules ("a" before a person, adjectives after the noun, "me gusta"...) are explained once per lesson, after an answer that shows them. "Connectors" now comes before "Greetings". New `tests/sentences.js`, which can also write all sentences to a file to be read through. Service worker cache flashcards-v37.
- Stage 5, lands: each of the 24 areas now looks like its name, drawn in the same flat style with about 60 new symbols. Medieval: a village green with fields, windmills and a well, a dense royal forest with clearings, and rocky mountains up to a dragon's keep. Pirates: a real archipelago of islands in open sea, with boardwalks, piers and ships in the harbour, treasure islands and wrecks, and a ruined fortress among black rocks and tentacles. Prehistoric: fern valley with long-necks, lava only on Volcano Ridge, mammoths on open plains. Steampunk: brick rows and a railway, airship docks, a clockwork citadel. Sci-fi: landing pads, crystal plain, star station. Enchanted forest: mushroom glade, fairy ponds, the elder tree. Desert: oasis, bazaar, sun pyramid. Underwater: coral gardens, kelp forest, sunken palace. The road runs through the gate of the boss's building and on into the next world. Shortcuts are named after the places they cross. The map moves as smoothly as before and opens about three times faster; figures in `docs/map.md`. New `tests/lands.js`. Service worker cache flashcards-v38.
- Stage 6, saves and tests: older saves were compared with the previous version in 16 states of play, from a first lesson to the last boss: every finished lesson, open place, key, coin, XP, item and boss is kept and nothing is made up. Returning players see one short note on the map about what is new. A save from before and a new game were both played to the last boss, always taking the place the map suggests. Rules, retry prices and the change of saved data are written down in `docs/adventure.md`. New `tests/flashcards.js` (same cards as before the overhaul) and `tests/offline.js`. Service worker cache flashcards-v39.
- Reshaped lands, after the reference maps: every world now has a shape and roads of its own instead of the same two loops on straight bands. Coasts with capes, bays and cliffs; islands; lakes, winding rivers, a crater, a canyon, table mountains, close-planted woods and mountain ranges; bridges wherever a road crosses water, lava or space. The plans are data (`CH_LANDS`); lessons, rules and saved progress are untouched. Tests: `lands.js` checks that every place, road, sign and landmark has room and that no two outlines are alike. Service worker cache flashcards-v40.

## Clearer answers, calmer screens (December 2026)
- Stage 1, explanations and badges: what there is to learn from an answer now comes in a window that waits for Continue (or Enter, Escape); the reward is counted and cheered first, and the same thing is explained once per session. Never in timed challenges. A blue "Auxiliary" badge with haber and the perfect tenses, a "Finished" badge where the two pasts are compared; their explanations open above the badges, clear of the answer. The loose words beside a question ("done", "always", "or: do", "facts, skills", "several things") are gone. A question about "the" offers one article and accepts all four. New test `tests/notes.js`.
- Stage 2, translations: two meanings are asked and answered together ("You do/make", one tile "to say/tell"); of three or more one is chosen. Nouns have an article in both languages or in neither. Ser and estar, saber and conocer never share a word bank, in any form: a rule of the bank (`CH_RIVALS`), not of single questions. Poder is can, could, will be able to; "to be able" is one tile. About 90 nouns and adjectives were corrected or accept what is said in other countries. Yes-or-no questions also accept the word order of a statement and then show the usual form. The lists, Flashcards and saved progress are untouched. New: `docs/vocabulary.md`, `tests/words.js`.
- Stage 3, word bank and layout: a sentence brings one or two spare words instead of four or more, the most telling ones (another form of the verb, a word from the same list). The answer area always has room for two rows and fills from the top, so nothing moves when the second row starts; a third row takes its space from the bank only. Less space between and around tiles (still 44 px to tap) and under the progress bar. New test `tests/bank.js`.
- Stage 4, Time Attack: a word tile that is not in the answer turns red, is crossed out and stays out; a right word stays where it is. In Time Attack a mistake costs time only: no hearts, no reset of the streak, no potion. Timed boss battles share the new tiles, but a wrong word still costs a heart there. Lessons without a clock keep their rules. Every five in a row a short message and a little confetti appear inside the answer area and never cover the tiles; the next tap clears them. New test `tests/timed.js`.
- Stage 5, map: the view stays where the player left it, also after a lesson, boss or chest; opening a place no longer zooms, and moves the map only as far as the panel needs. Names of areas are lettering on the ground instead of signs and fade out where the names of the worlds take over. Opened chests are grey, ticked and labelled "Opened". The first world has no key doors, because nobody could ever stand in front of one that was shut; the Foundation Key is still earned. New test `tests/camera.js`.
- Stage 6, sessions and verb order: a lesson that takes more than one session now asks ten questions each time; the number of sessions stays (two for verb lessons, two or three for long word lists). The panel shows which session comes next, and a finished lesson asks what is left when it is played again. The 150 verbs are the same, in a new order: by how often they are said, with everyday beginner verbs moved up and the needs of the sentences kept. Method, both orders and sources in `docs/verb-order.md`. Saved data version 6: finished lessons, stars, keys, roads and every answer stay, with a backup of the old save. New test `tests/sessions.js`.

## Steadier words, clearer sounds (December 2026)
- Stage 1, tiles and questions: a word tile has one size in the bank, in the answer and on the way between them. The copy that travels had wider padding than the tile it stood for, so its last letter broke onto a second line; the sizes now come from one set of variables on the whole screen, and words don't break. The answer's outline is a little paler, so it no longer looks thicker. Every question has the same text size and wraps onto as many lines as it needs; a very long one takes the room of the reminder of what to do, then of the bank. New test `tests/tiles.js`.
- Stage 2, reminders: explanations after an answer stand in the middle of the screen, inside the safe areas. The last right answer of a lesson, shortcut, review or boss leads straight to the summary; a reminder or tip still waiting is dropped. "Don't show this reminder again" switches off that one point (another gender, singular and plural, other translations...), whatever the word, and stays off after a restart; Settings can show them all again. Kept with the settings, apart from progress. New test `tests/reminders.js`.
- Stage 3, sounds: every right answer in a row sounds a little higher than the last (a third of a semitone, at most half an octave); every fifth is still a fanfare, at the height reached, and the climb goes on after it. A lost session has a sound of its own, four falling notes, once, when its screen appears. Opening a chest has its own short run of notes and bells instead of the lesson fanfare; it plays once however much is inside, and waits for a lesson's fanfare to end. All of them are worked out in the app, with no files, and follow the switch in Settings. A lost session offers two buttons, Retry (on the terms the map would give: a shortcut may cost coins by then) and Return.
- Stage 4, haber and articles: "haber" is no longer asked, offered or counted as a verb of its own anywhere in the adventure; the compound tenses, sentences and mixed tests that need it are unchanged. Group 1 has four verbs, every other group is the same, lesson names and saved progress stay. Nouns are asked with "the" or, two times in five, as "un perro, a dog", "unos zapatos, some shoes", "agua, (some) water"; the article counts, and another one is always among the tiles. Sentences such as "quiero pan" also take "I want some bread". "La naranja" in Food is "the orange". New test `tests/articles.js`.
- Stage 5, menu and map: Adventure stands first in the main menu, then Flashcards. Letting go of the map while moving lets it glide on a little: by the speed of the last moments, not the distance; short (at most about 170 px), the same at any frame rate, stopped by the next touch and by the edge of the land. None after a slow drag, a tap or a pinch, or with reduced motion. New test `tests/glide.js`.
- "Tap the words in order…" now stands under the answer, above the words, and only until the first test has been finished, won or lost. Players who had already played never see it. New test `tests/first.js`.
- Losing to a boss has its own sound: a short sad tune against checkpoint, regional and roaming bosses, a slow march with a drum against the boss of a world. Every other lost session has a shorter one, under a second: four steps down, half a step each, and a low chord with a drum, in place of the four falling notes. `docs/sounds.md` lists every sound and keeps one for a later character.

## The painted Medieval Kingdom (December 2026)
- Stage 1, stocktaking: the supplied map is one picture of 1024 x 1536 without transparency; the dragon is a GIF of six frames with real transparency. Windmill, waterwheel, flags, waterfall, smoke, torches, leaves, fountain and water have not been supplied as separate files yet, so nothing is made up for them.
- Stage 2, the picture: the first world is now the supplied pixel-art map (`assets/maps/medieval/base.webp`, 840 KB) in place of the drawn land. All 25 lessons, bosses and chests stand exactly where they stood: the picture was bent by up to 25 of its own pixels (never more than a button's width) so that its paths run under them, and a missing clearing was added for the second chest. It is painted onto the same image tiles as the rest of the map, so it moves and zooms with it; hard pixels when enlarged, never stretched. Its sea fades into the sea of the Pirate Archipelago. Everything about it is in one place, `CH_ART`. It is kept for offline use, and if it can't be had the drawn land stands in. The other seven worlds are the same, pixel for pixel. New test `tests/medieval.js`; the tests open the page with leave to read its own files. Service worker cache flashcards-v54.
- Stage 3, arrows instead of roads: no road is laid over the picture. Small arrows of square pixels run along its painted paths in the direction of travel, on its own pixel grid. One arrow is the road, two are a shortcut, an arrow with a gem is a side trip; lit (gold, blue, orange) where the way is open, a quiet white where it has been walked, dim grey where it is shut. They keep clear of places and their names, and there are fewer the further out the map is zoomed. Where they run is written per stretch in `CH_ART`; which roads there are still comes from the curriculum alone. They are painted onto the image tiles, so they add no elements. The picture is also fetched when the map is opened before the app has warmed up. The other worlds keep their roads. Service worker cache flashcards-v55.
- Stage 4, the dragon: it sits on its rock beside the walls of Dragon Keep, folds its wings most of the time and breathes fire about every twelve seconds. The supplied GIF had real transparency but shifted between frames; it is now a strip of six frames at its true pixel size (24 KB instead of 343) with the rock in one place. A small layer (`chLife`) carries it with the map, under the places and out of the way of fingers. One timer drives everything that moves and sleeps between frames; it stops when the dragon is out of view, far away, behind another screen, in the background, and with reduced motion. The other animations will be added when their files are there; nothing was made up for them. Service worker cache flashcards-v56.
- Stage 5, buttons and speed: in the painted world the buttons of lessons and bosses have stepped edges and a dark rim, so they stand clear of the busy ground; size, colours, icons, states and the room to tap are the same, and the text stays smooth to be easy to read. Opening, moving and zooming the map take as long as before (phone screen, processor four times slower: 17 ms a frame, opening 1.1 s, 95 MB of tiles, both versions). Service worker cache flashcards-v57.
- Stage 6, regression and notes: all tests in `tests/` pass. The other worlds were compared with the version before at nine places and are the same pixel for pixel. How the picture was fitted, how to change it and how to add the next one is in `docs/medieval.md`; `tools/painted-map.py` does the fitting.

## A new picture for the Medieval Kingdom (December 2026)
- The first world has a new pixel-art map, made in Retro Diffusion and used as supplied. It has true pixels, so it is kept lossless in 67 KB (it was 840). The lessons, bosses and chests moved onto its paths, bridges and clearings; their order, unlocking and all saved progress are the same. "People" and its chest stand on grass, because no path is painted there. The river and the high ground of the drawn land that stands in for the picture moved a little to suit. The dragon is part of the picture, so the moving one is gone.
- Zoomed in, the map can be moved all the way down to the harbour. It used to stop near the first lesson.
- The arrows are smooth and turn with the path. All have one shape; gold is the road, blue a shortcut, orange a side trip. Each keeps its spot and direction at every zoom, and there is none where two roads run together in different directions (one by "My family" pointed the wrong way).
- The buttons of this world are round again and a quarter bigger. The other worlds did not change. Service worker cache flashcards-v60.

## Foundations for a modular app (December 2026)
- Nothing changes in how the app looks or works. Its source moved from one page to `src/`, and Vite builds it. Screenshots of 45 screens (three sizes, three themes, both languages) are the same pixel for pixel.
- The live site is a small page, one script and one stylesheet, about a third smaller in total. Only the small page is fetched anew at every start; it used to be everything.
- The painter of the map is a real worker module. It used to be made from the text of a function, which a build would break.
- Service worker: its list of files and its version are made by the build. A new version is only used once all of it has arrived, an error page is never kept, and only this app's own copies are cleared.
- Tests run on a test build over HTTP, in groups. New: updating an installed phone from the last single-page version, and the single-page edition.
- Lint with rules on which folder may use which, type checking for files that ask for it, and a GitHub workflow that checks everything.

## Data and saving in their own places (December 2026)
- Nothing changes in how the app looks or works, and saves stay exactly as they were: twelve old saves, from version 1 to broken ones, give the same result as before.
- Words, verbs, sentences and other tables are in `src/data/`, checked to be identical to the old ones.
- One module touches the storage of the device; it used to be thirteen places. The words in use, the settings, the flashcard session and the journey each have one owner.

## Spanish rules and sessions as pure code (December 2026)
- Conjugation, English forms, what counts as right, distractors, word tiles and the engine of a session are in `src/core/`. None of it knows about the page, so it is tested in a second without a browser.
- Compared with the version before, for every verb, tense, word, sentence and lesson: the same forms, questions, answers and wrong answers, 16 MB of them.

## Settings as a feature (December 2026)
- Settings and "Customise verbs" are in `src/features/settings/`. What several features use (screens, navigation, the language of menus) is in `src/shared/`.

## Flashcards as a feature (December 2026)
- Menus, decks, card faces, swiping, scores and results are in `src/features/flashcards/`, each in its own file.

## Adventure as a feature (December 2026)
- The curriculum, the rules, the questions, the screen of a lesson and the map are in their own folders in `src/features/adventure/`. The app itself is a few lines that start the features and look after the back button.
- No circular imports, and no feature that reaches into another one; `npm run lint` keeps it that way.
- Old saves of every version are now checked in seconds, without a browser.

## Tidied, measured and written down (December 2026)
- The conjugator is split into steps with names, with its tables and the rules for accents apart: 230 lines instead of 680. It gives the same result as before for 7,148 verbs, real and made up.
- Screens and styles lie with the feature they belong to. The built page and stylesheet are the same, byte for byte.
- One shuffle and one random pick instead of two of each; leftovers that nothing used are gone; starting a flashcard session and the summary after a lesson are split into smaller steps.
- Types are checked in the rules, the saving and everything shared. React and TypeScript were looked at again: see `docs/architecture.md`.
- Measured on a phone screen with a processor four times slower, median of nine: first start 0.89 s (was 1.26), later starts 0.18 s (was 0.27), opening the map 1.06 s (was 1.04), memory 16 MB (the same). A later start asks the network for a page of 5 KB instead of 285 KB. With so little left to win, Adventure is not loaded separately: it would need the network at a worse moment.
- On GitHub a failed browser test is played once more, because words are drawn at random; it is always told.

## The forms of verbs you add yourself (December 2026)
- The conjugator wrote wrong forms for some irregular verbs that are not built in: "desscrito", "torzo", "averguenzo", "prohibo", "vuelto" for "devuelto". Checked against an independent library of 14,456 verbs: 735 had a wrong form, now 16, and those are rare verbs or have more than one accepted form. All other verbs are as they were.
- Reír, sonreír, freír, prever, irse and their relatives can be added; they were refused before. Darse and other short verbs get their pronouns.
- Verbs of one syllable follow the spelling rules of 2010: hui, guio, rio.
- Verbs that were added before are corrected at the next start, if they need it. Their English, their place in the list and the scores stay. The built-in verbs were right and did not change.

## Only the tests that matter (December 2026)
- `npm run test:changed` plays only the tests that a change calls for, worked out from which test reaches which function. The full set plays on GitHub after every push.

## A new Medieval Kingdom (December 2026)
- The first world has a new picture, made from scratch: dragon castle, waterfall with a lake above it, castle in its moat, village, old keep, mine and a longer dock.
- It moves: the river flows round the castle and into the sea, waves meet the shore, the dragon breathes, and there are flags, smoke, sheep, a windmill and more. All of it is one small canvas with one clock, still from afar and with reduced motion.
- The game paints the paths and lays the bridges itself, so a path can move without a new picture. "People" and its treasure now have a path.
- Chests are pixel art: shut, opening with gold, then open and empty.
- New to find: a treasure in the old keep (40 coins), a bonus in the moated castle, whose door opens (40 coins and a skip), and one in the mine behind the checkpoint boss (40 coins and an elimination item). Whoever has passed the levels before them can open them at once. Lessons, order and saved progress did not change.

## One road is enough (December 2026)
- Where two roads meet, the next lesson opens as soon as one of them is finished. World bosses and key gates follow the same rule, in all worlds.
- "Start" marks the furthest open lesson and no longer leads back to the road that was left aside.
- Questions after a meeting point prefer the words and verbs of the road that was taken.
- The name of the world no longer lies over the map, and the map opens further out.
- Saved data is unchanged.

## Right meanings, and a calmer map (December 2026)
- Three verbs had a wrong meaning in Flashcards: llamar is "to call", conocer "to know / to meet", tirar "to throw / to pull". Lists saved on phones are corrected at the next start; a meaning in other words, the order and all scores stay. Adventure had them right already.
- The small names of areas ("The Royal Forest") no longer lie on the map, in any world.
- On a phone the map zooms out a little less far, so everything on it keeps moving at every distance.
- The guides to the Medieval Kingdom say that one road is enough, and that the plan has been carried out.

## A new Pirate Archipelago (December 2026)
- The second world is a pixel-art picture too: a harbour town, a fort, a passage between cliffs, a hidden cave, the skull fortress in purple mist and the Kraken as the last boss. Dashed paths lead over the sea: white, blue for shortcuts, orange for side trips.
- It moves: waves, palms, flags, a ship, a waterfall, a lighthouse, lightning, and the Kraken.
- New to find: a third treasure, and a bonus on top of the skull tower once its boss is beaten (a time extension).
- Some lessons moved to another road, so that both roads at each fork are of equal length. What was open stays open, and nobody is sent back (saved data version 7).
- The next world stays wholly behind the clouds. When a world boss is beaten the clouds draw back and the map moves up to it; no road or gate joins the painted worlds any more.

## Pixel-art clouds (December 2026)
- The clouds round the map and over the worlds still to come are pixel art, in the style of the painted worlds. A small pattern repeats, a darker layer lies behind, and the two sway against each other.
- Every world can have clouds in its own colours. Those of the Pirate Archipelago turn a little purple further up, and dark round the Kraken; all others are white.
- When a world opens, its clouds part to the west and the east, and the map moves up between them.
- The land no longer goes blank for a moment when something new has opened.

## Learn, a first version (December 2026)
- Learn opens: two guided lessons, two sets of sentences to build, a conversation at a café, four topics with pictures, the verb hablar, and an overview of the course in nine sections. What isn't there yet says "Coming soon".
- Wrong answers can be tried again and come with an explanation. Spanish can be heard with the voice of the device, also slowly.
- Finished words can be revised in Flashcards, as the same cards with the same history. Flashcards has a new choice "From Learn" once there are any.
- Options moved from Flashcards to the main menu, and Developer Mode into Options.
- Learn saves under a name of its own; all other saved data is unchanged.

## Paths that show the way (December 2026)
- The arrows on the paths are gone. A path is in full colour once a lesson at one of its ends is done, and darker
  before that, in every world.
- The paths of the Pirate Archipelago are dashed lines in one light blue.
- A finished lesson also opens the lessons that lead into it, so a road that was left aside can be walked from both ends.
- Saved data is unchanged; what was open stays open.
- A guide says how a painted world is made: `docs/new-world.md`.

## A finished lesson is kept at once (December 2026)
- How a lesson, shortcut or boss ended is saved at the last answer, not when the summary opens. Leaving or closing the app
  in between no longer loses the lesson, its coins or its XP. It is saved and paid once.

## Arcade lessons, on trial (December 2026)
- Developer Mode has a second switch, "Arcade lessons": a game scene fills the screen, with the question in the sky and the
  words in the ground. A knight meets gaps, goblins in three sizes, spike traps, archers, wolves, fire wizards and slingshots.
  After a right answer one does it oneself, beside the knight: slash, dash, jump, parry, run or cover; a bad moment costs
  nothing. Word by word every right word is a part of that, and a wrong one ends the encounter. After a wrong one the knight gets hurt, and a window shows the right answer. Without hearts they collapse, and the
  summary tells what they got past. Nobody else sees a difference, and bosses and Time Attacks stay as they are.
- The arcade lessons are pixel art now, scenery and all, and the one who walks is a man or a woman (Options). Where a lesson is on the
  map changes the country: village, river, castle, great tree, mountains, waterfall, mine, and the land of the dragon in the evening.
- What stands in the way depends on where one is: little goblins near the start, archers and wolves half way, wizards and big goblins
  near the boss, and a rare guest now and then. No wolves or spikes in the village.
- Both knights breathe, blink and have the wind in their feathers while they stand still.
- Who is felled falls apart into grey dust: a big heap where the body was, little ones for what stuck out. They crumble into the floor.
- The archer's arrow flies faster.
- They have sounds: steps (quiet ones), sword, shield, every enemy, words and items. The dust makes none.
- The words lie in a dark tray in the ground, the answer goes into the light box in the sky.
- Beside the boss of each world are two endless runs with a record: endless questions, and an endless battle that gets faster and faster.

## Spain or Latin America, and a voice (December 2026)
- Options → Which Spanish: Spain (as before) or Latin America. It changes the words that differ (coche or carro, zumo or jugo), and
  in Latin America nothing teaches or asks *vosotros*; *ustedes* is the plural "you". Words of the other side still count as right
  where the answer allows several. Saved progress is the same in both, one can switch at any time.
- Lessons say each Spanish word as it is placed, not when it is taken back, and a Spanish question when it appears. English is never
  read out. It is the voice of the device; Options → Voice switches it off. A wrong word is said as well, and the last word of an
  answer is no longer cut short by the next question.
- The Spanish has been checked and put right: see `docs/spanish-check.md`. Flashcards show the corrected words too.
- Pixel art icons for the potion, the spell, the scroll, the hourglass, the hearts, the streak and the coins (`_sprites/make/icons.py`), and for the way back, in the lessons and on the map. The list of lands at the top of the map is put away for now. The streak and the coins no longer overlap.
- One meaning at a time: tiles and questions no longer say "do/make". The other meanings are told after the answer, when Spanish was translated and there is no clock.
- The arrow back is the same everywhere: menus, shop, Flashcards, Learn, lessons and map.
- A new first world: people, visible actions, *hay*, colours, food, and what somebody is doing right now. Other verbs in the first groups, short word lessons (twelve words at most), and where two roads meet the lesson first teaches what the other road had. New words in Flashcards: colours as adjectives, first words, friend, brother, rice, chicken, soup, salad.
- 101 new words for the ten-world course (meals, places, home, work, plans and more), and a second meaning for "tarde" (late) and "la estación" (station). Coffee and the bill, until now only in Learn, are in the lists; what was known of them is kept.
- No more roaming and regional bosses. They only asked again what other lessons had asked, and opened nothing. A win over one stays in the saved data. Every world keeps its checkpoint boss and its world boss.
- Ten worlds instead of eight. After the first world, which is unchanged, the lessons follow a new course: daily life first, then the past, the perfect, the future and the subjunctive, with new sentences where roads meet. Ancient Civilisations and the Cosmic Realm are new on the map. A few lessons practise one way of speaking (*me lo da*, *me gusta*, *más que*, *si*).
- 41 new verbs, 191 in all, among them *deber*, *lavar*, *celebrar*, *vestirse* and *ducharse*. The adventure teaches 150; the rest are in Flashcards.
- An older adventure starts anew in the ten worlds. Coins and items stay, and the old save is kept on the device.

## Learn follows the ten worlds (December 2026)
- The menu of Learn shows the same ten worlds as Adventure. All of them are open, and the one the journey has reached is marked. What was there has found its place in them, and what was finished stays finished. Nothing says "Coming soon" any more.
- Ten new guided lessons, one for what is new in each world, and five new conversations: restaurant, directions, doctor, plans, emergency. A new kind of step, "Spot the change", puts two sentences side by side that differ in one thing.
- Adventure offers the lesson that fits: before something new, the first time in a new world, and after losing twice. It never has to be done, and the way back leads to exactly where one was.

## Vos (December 2026)
- With the Spanish of Latin America the verb tables show *vos* beside *tú* (hablás, comés, sos; hablá, decí, andá), where Spain has *vosotros*. In the other tenses it goes with the forms of *tú*.
- Learn has a short lesson about it, and a few sentences of the later worlds use it. Where *tú* is right, *vos* is right too. In Spain nothing changes.

## The course check (December 2026)
- Four invented learners played the whole course 48 times with the real lessons: `docs/course-check/`, with every word and verb and where it comes back.
- 124 new sentence patterns in Worlds 2 to 10, so that nearly every word and every verb that is taught is also used in a sentence. A few sentences that were odd or unclear say something better now.

## New words come twice (December 2026)
- A word lesson asks each new word a second time, later in the same lesson: the other way round, and where a word has two meanings, with the other one. The word counts as learned after the first right answer, so running out of hearts in the second round loses nothing. In all worlds, the first included.
