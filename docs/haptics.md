# Haptic feedback

## Audit before the refinement (23 December 2026)

Every buzz went through `buzz(kind)` and respected the switch in Options. What set them off:

| Trigger | What the player did | Verdict |
|---|---|---|
| Document-wide click listener | Touched any button, option, switch or summary, in every menu, dialog and screen | Remove: routine navigation |
| `chPickTile`, `chUnpick` (through that listener) | Chose a word or took it back | Keep, as its own light buzz |
| `chDrop` | Moved a word by dragging | Keep, light. Arrow keys and Backspace gave nothing |
| `chPickTile`, wrong word | Wrong word in Immediate Feedback | Keep one. Was tap + error |
| `chAfterResult` | Right, wrong or streak | Keep one. Was tap (Check) + result |
| `chFinish`, won | Finished a lesson or boss | Keep. Lesson, boss, key and new world all felt the same |
| `chFinish`, out of hearts | The last heart went | Remove: the wrong answer had buzzed a second earlier |
| `chFinish`, out of time | The clock ran out | Keep: nothing came before it |
| `chUseItem` | Used an item | Keep one. Was tap + success |
| Shop | Bought something, or could not | Keep one. Was tap + result |
| Map | Touched a place, which opens a panel | Remove: opening a panel |
| `flipCard` by touch | Turned a flashcard over | Remove: changes nothing |
| `throwCard` | Swiped a flashcard, which records the result | Keep, light |
| `showCompletion` | Reached the end of a flashcard deck | Remove: a summary screen |
| Haptic switch | Turned haptics on or off | Sample when turned on, nothing when turned off |

In this game every wrong answer costs a heart, so "wrong" and "heart lost" are one event with one buzz.
A new world only opens by defeating a world boss, so those two are one event as well.
