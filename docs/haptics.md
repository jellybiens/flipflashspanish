# Haptic feedback

A buzz marks something that happened, once. Menus, buttons, screens, scrolling and the map stay silent.
When in doubt, leave it out. Everything goes through `src/services/haptics.js`, which does nothing when the
switch in Options is off or the device cannot vibrate. Haptics never carry information that isn't also on screen.

| Call | Strength | Pattern (ms) | When |
|---|---|---|---|
| `select` | light | 12 | A word chosen, taken back or moved, also in Learn |
| `confirm` | light | 20 | A flashcard swiped, an item bought or used |
| `success` | medium | 15, 50, 25 | A right answer, with or without a streak |
| `error` | medium | 35 | A purchase refused, or a wrong answer in Learn (it costs nothing) |
| `warning` | medium | 70 | A wrong answer (always a heart), or out of time |
| `press` | light | 18 | Arcade lessons: an action button pressed or held, each tap of the run, a word that moves the action on, taking off |
| `hit` | light | 32 | Arcade lessons: a cut, a stone or fire on the shield, landing |
| `blow` | medium | 28, 30, 48 | Arcade lessons: the last blow, an arrow sent back |
| `hurt` | strong | 60, 40, 90 | Arcade lessons: the moment the knight is hit |
| `complete` | strong | 25, 60, 55 | A lesson finished |
| `celebrate` | strong | 35, 60, 35, 60, 90 | A boss beaten (with the world it opens), or a key earned |

- Check has no buzz of its own: the result gives it.
- The last right answer gives `success`; the summary, about a second later, gives `complete` or `celebrate`.
- In the arcade lessons an action has its own, in step with the picture: a wrong answer gives `warning` at once and `hurt` when it hits. A moment badly chosen gives `error`: it costs nothing.
- Out of hearts: only the last wrong answer buzzes, not the summary.
- `npm test haptics` plays all of this through, with haptics on and off.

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
