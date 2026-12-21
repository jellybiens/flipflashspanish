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
