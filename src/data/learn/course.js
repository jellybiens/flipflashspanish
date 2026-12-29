// The course of Learn: the same ten worlds as Adventure, in the same order.
//   guide   the lesson that explains what is new in this world; Adventure offers it on the way in
//   before  the lessons of Adventure that first ask for it, where it is offered too
//   items   everything there is to do in this world, in order
export const LEARN_COURSE = [
  { id: 'w1', emoji: '🏰', title: 'Medieval Kingdom', sub: 'First words, people, food and greetings', guide: 'lesson:present', before: ['verbs:1', 'words:basic'], items: ['lesson:hello', 'lesson:present', 'lesson:cafe', 'build:first', 'verb:hablar', 'topic:people'] },
  { id: 'w2', emoji: '🏴‍☠️', title: 'Pirate Archipelago', sub: 'Home, family, clothes and describing things', guide: 'lesson:stem', before: ['pres-stem'], items: ['lesson:stem', 'lesson:vos', 'build:describe', 'topic:home'] },
  { id: 'w3', emoji: '🦖', title: 'Prehistoric Wilderness', sub: 'Your day, and what you are going to do', guide: 'lesson:routines', before: ['go-inf', 'say:me'], items: ['lesson:routines'] },
  { id: 'w4', emoji: '⚙️', title: 'Steampunk Empire', sub: 'What you like, eating out and shops', guide: 'lesson:likes', before: ['say:gustar'], items: ['lesson:likes', 'topic:food', 'talk:cafe', 'talk:restaurant'] },
  { id: 'w5', emoji: '🚀', title: 'Sci-Fi Frontier', sub: 'The city, the way and getting around', guide: 'lesson:directions', before: ['cmd-tu'], items: ['lesson:directions', 'topic:travel', 'talk:directions'] },
  { id: 'w6', emoji: '🧚', title: 'Enchanted Forest', sub: 'What happened, the weather and trips', guide: 'lesson:past', before: ['pret-reg', 'pret-serir'], items: ['lesson:past'] },
  { id: 'w7', emoji: '🏜️', title: 'Desert Kingdom', sub: 'Telling a story, parties and feelings', guide: 'lesson:story', before: ['imp'], items: ['lesson:story'] },
  { id: 'w8', emoji: '🐠', title: 'Underwater World', sub: 'Saying it shorter, your body and health', guide: 'lesson:pronouns', before: ['words:object', 'perf'], items: ['lesson:pronouns', 'talk:doctor'] },
  { id: 'w9', emoji: '🏛️', title: 'Ancient Civilisations', sub: 'Comparing, plans, work and study', guide: 'lesson:compare', before: ['say:compare', 'fut'], items: ['lesson:compare', 'talk:plans'] },
  { id: 'w10', emoji: '🌌', title: 'Cosmic Realm', sub: 'Wishes, doubts, ideas and emergencies', guide: 'lesson:ideas', before: ['subj', 'neg-tu'], items: ['lesson:ideas', 'talk:emergency'] },
];
