# Pirate animation tester
A page where the owner plays every move of the pirate world and all encounters (right and wrong answer), marks them and leaves notes. Not part of the game.
`img/` and `moves.json` are made by `_sprites/make/pirate_test_page.py` from `_sprites/pirates/`. `stage.js` plays the moves on a clock of its own, `scenes.js` holds the
encounters, `names.js` the groups and names, `choices.js` keeps the notes (collection `choices`, one record for each group).
Never change the ids of groups, moves and scenes that have been shown: the notes hang on them.
`dust.js` is a copy of the game's own (`src/features/adventure/arcade/dust.js`), made by the same script: **every felled enemy in every world falls to dust with it**.
After each round of changes raise `ROUND` in `choices.js` and list what is new or changed in `FRESH` (`names.js`): the marks start again and the notes of the round before stay readable.
