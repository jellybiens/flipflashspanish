// The ten worlds and the roads through them.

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
  { id: 'w2', theme: 'pirate', difficulty: 1, intro: ['verbs:5', 'words:possessives', 'pres-stem'],
    forks: [
      { lanes: [['words:relatives', 'words:home'], ['verbs:6']], then: ['mix:2a'] },
      { lanes: [['words:fashion', 'words:size', 'words:demonstratives'], ['verbs:7']], then: ['mix:2b'] },
    ],
    offs: [['pres-stem', ['words:colours', 'chest:2a']], ['verbs:6', ['tb-1', 'cp3:w2', 'bonus:skull']], ['verbs:7', ['words:animals', 'prog-irr', 'chest:2b']], ['words:size', ['chest:2c']]] },
  { id: 'w3', theme: 'prehistoric', difficulty: 1, intro: ['verbs:8', 'words:days', 'go-inf'],
    forks: [
      { lanes: [['words:daytime', 'words:questions'], ['verbs:9']], then: ['mix:3a'] },
      { lanes: [['words:meals', 'words:daily'], ['verbs:10']], then: ['say:me', 'mix:3b'] },
    ],
    offs: [['words:daytime', ['words:farming', 'chest:3a']], ['go-inf', ['tb-2', 'cp3:w3']], ['verbs:10', ['words:closet', 'chest:3b']], ['words:meals', ['words:tens']]] },
  { id: 'w4', theme: 'steampunk', difficulty: 2, intro: ['verbs:11', 'say:gustar', 'words:quantities'],
    forks: [
      { lanes: [['words:restaurant', 'words:dishes', 'words:taste'], ['verbs:12']], then: ['mix:4a'] },
      { lanes: [['words:money', 'words:shop'], ['verbs:13']], then: ['mix:4b'] },
    ],
    offs: [['words:restaurant', ['words:order', 'chest:4a']], ['words:quantities', ['tb-3', 'cp3:w4']], ['verbs:13', ['words:kitchen', 'chest:4b']], ['words:money', ['words:things']]] },
  { id: 'w5', theme: 'scifi', difficulty: 2, intro: ['verbs:14', 'words:prepositions', 'cmd-tu'],
    forks: [
      { lanes: [['words:places', 'words:way'], ['verbs:15']], then: ['mix:5a'] },
      { lanes: [['words:transit', 'words:placemanner'], ['verbs:16']], then: ['mix:5b'] },
    ],
    offs: [['words:places', ['words:tech', 'chest:5a']], ['cmd-tu', ['tb-4', 'cp3:w5']], ['verbs:16', ['words:position', 'chest:5b']], ['words:transit', ['words:vehicles']]] },
  { id: 'w6', theme: 'forest', difficulty: 2, intro: ['pret-reg', 'pret-serir', 'words:past'],
    forks: [
      { lanes: [['words:weather', 'words:seasons'], ['verbs:17']], then: ['mix:6a'] },
      { lanes: [['words:travel', 'words:nature'], ['verbs:18']], then: ['mix:6b'] },
    ],
    offs: [['words:weather', ['words:outdoors', 'chest:6a']], ['words:past', ['tb-5', 'cp3:w6']], ['verbs:18', ['ta-pret', 'chest:6b']], ['words:travel', ['words:geography']]] },
  { id: 'w7', theme: 'desert', difficulty: 3, intro: ['verbs:19', 'pret-irr', 'imp'],
    forks: [
      { lanes: [['words:months', 'words:story'], ['verbs:20']], then: ['mix:7a'] },
      { lanes: [['words:party', 'words:mood'], ['verbs:21']], then: ['mix:7b'] },
    ],
    offs: [['words:months', ['words:arts', 'chest:7a']], ['imp', ['tb-6', 'cp3:w7']], ['verbs:21', ['pret-mix', 'ta-past', 'chest:7b']], ['words:party', ['words:sports']]] },
  { id: 'w8', theme: 'sea', difficulty: 3, intro: ['verbs:22', 'words:object', 'perf'],
    forks: [
      { lanes: [['words:body', 'words:health'], ['verbs:23']], then: ['mix:8a'] },
      { lanes: [['words:objects', 'words:repairs'], ['verbs:24']], then: ['cmp-pret-imp', 'mix:8b'] },
    ],
    offs: [['words:body', ['words:bodyparts', 'chest:8a']], ['perf', ['tb-7', 'cp3:w8']], ['verbs:24', ['cmp-pret-perf', 'ta-perf', 'chest:8b']], ['words:objects', ['words:whatlike']]] },
  { id: 'w9', theme: 'ancient', difficulty: 3, intro: ['verbs:25', 'say:compare', 'fut'],
    forks: [
      { lanes: [['words:work', 'words:school'], ['verbs:26']], then: ['mix:9a'] },
      { lanes: [['words:plans', 'words:maybe'], ['verbs:27']], then: ['cond', 'cmd-usted', 'mix:9b'] },
    ],
    offs: [['words:work', ['words:jobs', 'words:classroom', 'chest:9a']], ['fut', ['tb-8', 'cp3:w9']], ['verbs:27', ['cmp-fut-cond', 'ta-fut', 'chest:9b']], ['words:plans', ['words:traits', 'words:looks']]] },
  { id: 'w10', theme: 'cosmic', difficulty: 3, intro: ['verbs:28', 'plus', 'subj'],
    forks: [
      { lanes: [['words:society', 'words:world'], ['verbs:29']], then: ['neg-tu', 'mix:10a'] },
      { lanes: [['words:state', 'words:ideas'], ['verbs:30']], then: ['say:si', 'mix:10b'] },
    ],
    offs: [['words:society', ['words:army', 'words:origin', 'chest:10a']], ['subj', ['tb-9', 'cp3:w10']], ['verbs:30', ['futperf', 'condperf', 'chest:10b']], ['words:state', ['words:latin', 'words:other']], ['verbs:29', ['all-mix', 'ta-all']]] },
];
// Lessons that use Immediate Feedback although they are not timed (advanced mixed practice).
export const CH_IMMEDIATE = ['pret-mix', 'cmp-fut-cond', 'cmp-pret-perf', 'all-mix'];
