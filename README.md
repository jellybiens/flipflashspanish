# flipflashspanish
flash cards for spanish leaning

## Tests

With [Playwright](https://playwright.dev) installed:

    node tests/answers.js   # which Spanish answers are accepted
    node tests/play.js      # building, editing and checking answers, lives, shop items
    node tests/layout.js    # the question fits every screen size
    node tests/haptics.js   # what buzzes, and the switch in Settings
    node tests/sounds.js    # the right and wrong sounds, and their switch
    node tests/prompts.js   # natural English prompts and the grammar badges
    node tests/labels.js    # irregular, stem and spelling labels, form by form; badge spacing
    node tests/meanings.js  # plain answers: no brackets or slashes, every meaning right on its own
    node tests/journey.js   # the curriculum, playing every lesson, and older saves carrying over
    node tests/roads.js     # forks, shortcuts and their price, bypassed lessons, side trips, treasure, Developer Mode
    node tests/sentences.js # the sentence library: agreement, vocabulary, accepted answers; add a file name to list them all
    node tests/directions.js  # Spanish to English and English to Spanish
    node tests/flashcards.js # Flashcards are unchanged and share nothing with the adventure
    node tests/offline.js   # the installed app without a network
    node tests/map.js       # world map: overview, zoom limits, double tap, dragging
    node tests/lands.js     # every world has its own shape, nothing stands in the way; add a folder for pictures
