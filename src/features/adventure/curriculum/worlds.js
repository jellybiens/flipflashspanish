// The eight worlds and the roads through them.

// Worlds, in order. This is the graph of the adventure; the map draws it.
//   intro  the first lessons, one after another
//   forks  where the road divides: `lanes` are separate roads through different country and both lead on,
//          `then` is what follows where they meet again. Between them runs the shortcut (cut:1a, cut:1b).
//   offs   optional side trips: [lesson they start from, the places along the way]. They may end at a
//          treasure (chest:1a), an optional boss (cp3:w1) or a bonus (bonus:castle): a treasure without a chest, in
//          a building of the map.
// 'verbs:5' = the fifth group of five verbs (what they mean, and their Present).
export const CH_WORLD_DEFS = [
  { id: 'w1', theme: 'medieval', difficulty: 1, intro: ['words:subject', 'verbs:1', 'words:articles'],
    forks: [
      { lanes: [['words:family', 'words:connectors'], ['verbs:2', 'words:basic']], then: ['mix:1a'] },
      { lanes: [['words:food', 'words:greetings', 'words:numbers'], ['verbs:3', 'verbs:4', 'pres-reg']], then: ['prog-reg', 'mix:1b'] },
    ],
    offs: [['words:family', ['words:people', 'chest:1a']], ['verbs:4', ['pres-irr', 'cp3:w1', 'bonus:mine']], ['words:food', ['words:age', 'chest:1b']], ['words:numbers', ['chest:1d']], ['verbs:2', ['bonus:castle']]] },
  { id: 'w2', theme: 'pirate', difficulty: 1, intro: ['verbs:5', 'words:possessives', 'pret-reg'],
    forks: [
      { lanes: [['words:home', 'words:size'], ['verbs:6', 'pret-irr1', 'verbs:7']], then: ['mix:2a'] },
      { lanes: [['words:animals', 'words:demonstratives'], ['pret-irr2', 'verbs:8', 'pret-mix']], then: ['mix:2b'] },
    ],
    offs: [['pret-reg', ['words:colours', 'chest:2a']], ['verbs:6', ['tb-1', 'cp3:w2', 'bonus:skull']], ['pret-irr2', ['pres-stem', 'prog-irr', 'chest:2b']], ['words:animals', ['chest:2c']]] },
  { id: 'w3', theme: 'prehistoric', difficulty: 2, intro: ['verbs:9', 'words:prepositions', 'fut-reg'],
    forks: [
      { lanes: [['words:nature', 'words:looks'], ['verbs:10', 'fut-irr']], then: ['mix:3a'] },
      { lanes: [['words:body', 'words:questions'], ['verbs:11', 'pret-soft', 'verbs:12']], then: ['fut-mix', 'mix:3b'] },
    ],
    offs: [['words:nature', ['words:farming', 'chest:3a']], ['fut-reg', ['tb-2', 'cp3:w3']], ['pret-soft', ['cmp-pret-fut', 'ta-pret', 'chest:3b']], ['words:body', ['words:tens']]] },
  { id: 'w4', theme: 'steampunk', difficulty: 2, intro: ['verbs:13', 'words:days', 'perf-reg'],
    forks: [
      { lanes: [['words:places', 'words:timeadverbs'], ['verbs:14', 'perf-irr']], then: ['mix:4a'] },
      { lanes: [['words:work', 'words:transit'], ['verbs:15', 'perf-mix', 'verbs:16']], then: ['cmp-pret-perf', 'mix:4b'] },
    ],
    offs: [['words:places', ['words:tech', 'chest:4a']], ['perf-reg', ['tb-3', 'cp3:w4']], ['verbs:15', ['ta-fut', 'chest:4b']], ['words:work', ['words:months']]] },
  { id: 'w5', theme: 'scifi', difficulty: 2, intro: ['verbs:17', 'words:object', 'imp-reg'],
    forks: [
      { lanes: [['words:fashion', 'words:mood'], ['verbs:18', 'imp-irr']], then: ['mix:5a'] },
      { lanes: [['words:kitchen', 'words:taste'], ['verbs:19', 'verbs:20']], then: ['cmp-pret-imp', 'mix:5b'] },
    ],
    offs: [['words:fashion', ['words:school', 'chest:5a']], ['imp-reg', ['tb-4', 'cp3:w5']], ['verbs:19', ['ta-perf', 'chest:5b']], ['words:kitchen', ['words:things']]] },
  { id: 'w6', theme: 'forest', difficulty: 3, intro: ['verbs:21', 'words:reflexive', 'cond-reg'],
    forks: [
      { lanes: [['words:health', 'words:traits'], ['verbs:22', 'cond-irr', 'cmp-fut-cond']], then: ['mix:6a'] },
      { lanes: [['words:travel', 'words:placemanner'], ['verbs:23', 'cmd-reg', 'cmd-irr', 'verbs:24']], then: ['cmd-mix', 'mix:6b'] },
    ],
    offs: [['words:health', ['words:arts', 'chest:6a']], ['cond-reg', ['tb-5', 'cp3:w6']], ['verbs:23', ['ta-past', 'chest:6b']], ['words:travel', ['words:sports']]] },
  { id: 'w7', theme: 'desert', difficulty: 3, intro: ['verbs:25', 'words:quantities', 'neg-reg'],
    forks: [
      { lanes: [['words:money', 'words:temperature'], ['neg-irr', 'verbs:26']], then: ['mix:7a'] },
      { lanes: [['words:objects', 'words:compare'], ['subj-reg', 'subj-irr', 'verbs:27']], then: ['subj-mix', 'mix:7b'] },
    ],
    offs: [['words:money', ['words:order', 'chest:7a']], ['neg-reg', ['tb-6', 'cp3:w7']], ['subj-reg', ['ta-cmd', 'chest:7b']], ['words:objects', ['words:position']]] },
  { id: 'w8', theme: 'sea', difficulty: 3, intro: ['verbs:28', 'plus', 'words:ideas'],
    forks: [
      { lanes: [['words:society', 'words:state'], ['verbs:29', 'futperf']], then: ['mix:8a'] },
      { lanes: [['words:world', 'words:origin'], ['verbs:30', 'condperf']], then: ['all-mix', 'mix:8b'] },
    ],
    offs: [['words:society', ['words:army', 'chest:8a']], ['plus', ['tb-7', 'cp3:w8']], ['verbs:30', ['ta-all', 'chest:8b']], ['words:world', ['words:latin', 'words:other']]] },
];
// The road as it was up to version 4 of the saved data. Only used once, to carry progress over.
export const CH_OLD_WORLDS = [
  { id: 'w1', theme: 'medieval', route: ['g1', 'g2', 'g3', 'g4', 'pres-reg', 'prog-reg'], side: [['pres-irr', 'presente:4']] },
  { id: 'w2', theme: 'pirate', route: ['g5', 'g6', 'pret-reg', 'g7', 'pret-irr1', 'CP', 'pret-irr2', 'g8', 'pret-mix'], side: [['tb-1', 'presente:5'], ['pres-stem', 'presente:7'], ['prog-irr', 'pret-irr2']] },
  { id: 'w3', theme: 'prehistoric', route: ['g9', 'fut-reg', 'g10', 'fut-irr', 'CP', 'g11', 'pret-soft', 'g12', 'fut-mix'], side: [['tb-2', 'presente:9'], ['cmp-pret-fut', 'fut-irr'], ['ta-pret', 'pret-soft']] },
  { id: 'w4', theme: 'steampunk', route: ['g13', 'perf-reg', 'g14', 'perf-irr', 'CP', 'g15', 'perf-mix', 'g16', 'cmp-pret-perf'], side: [['tb-3', 'presente:13'], ['ta-fut', 'presente:15']] },
  { id: 'w5', theme: 'scifi', route: ['g17', 'g18', 'imp-reg', 'CP', 'g19', 'imp-irr', 'g20', 'cmp-pret-imp'], side: [['tb-4', 'presente:17'], ['ta-perf', 'presente:19']] },
  { id: 'w6', theme: 'forest', route: ['g21', 'cond-reg', 'cond-irr', 'g22', 'cmp-fut-cond', 'CP', 'g23', 'cmd-reg', 'cmd-irr', 'g24', 'cmd-mix'], side: [['tb-5', 'presente:21'], ['ta-past', 'presente:23']] },
  { id: 'w7', theme: 'desert', route: ['g25', 'neg-reg', 'neg-irr', 'CP', 'g26', 'subj-reg', 'subj-irr', 'g27', 'subj-mix'], side: [['tb-6', 'presente:25'], ['ta-cmd', 'presente:26']] },
  { id: 'w8', theme: 'sea', route: ['g28', 'plus', 'g29', 'CP', 'futperf', 'g30', 'condperf', 'all-mix'], side: [['tb-7', 'presente:28'], ['ta-all', 'futperf']] },
];
// Lessons that use Immediate Feedback although they are not timed (advanced mixed practice).
export const CH_IMMEDIATE = ['cmp-fut-cond', 'cmd-mix', 'subj-mix', 'all-mix'];
