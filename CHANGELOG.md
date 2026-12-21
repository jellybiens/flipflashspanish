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
