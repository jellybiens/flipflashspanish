// The groups of the test page and the names of the moves. The ids (group and move) are what the notes are kept under: never change them.
const ENEMY = { idle: 'Waits', run: 'Runs', walk: 'Walks', laugh: 'Laughs', hit: 'Is hit', fall: 'Falls', jump: 'Jumps overboard' };
export const GROUPS = [
  { id: 'hero', name: 'Hero and heroine', who: 'hero', moves: {
    idle: 'Stands', walk: 'Walks', run: 'Runs', jump: 'Jumps', drawsword: 'Draws the cutlass', sheathe: 'Puts the cutlass away', ready: 'Sword ready', runsword: 'Runs with the sword', slash1: 'Slash up', slash2: 'Slash down', slash3: 'Big slash', parry: 'Blocks a blow', miss: 'Misses', parrymiss: 'Block comes too late', dodgesword: 'Dodges with the sword', dodgemiss: 'Dodges too late', hurtsword: 'Is knocked down with the sword', liesword: 'Lies there with the sword', upsword: 'Gets up with the sword',
    draw: 'Quick draw, both hands', aim: 'Aims', shoot: 'Shoots', holster: 'Spins it and holsters', shot: 'Is shot', bottle: 'Throws a bottle', cracker: 'Throws a cracker', grab: 'Grabs the rope', swing: 'Swings', letgo: 'Lets go and lands',
    kick: 'Spin kick', stomp: 'Stamps on the lid', reach: 'Reaches into the chest', bitten: 'Hand is bitten', duck: 'Ducks', ducked: 'Stays down', duckball: 'Ducks and gets up', dodge: 'Jumps back', ears: 'Covers the ears', love: 'In love', lovewalk: 'Walks in love',
    bare: 'Without the hat', robbed: 'Hat is stolen', catch: 'Catches the hat', pickup: 'Picks up the hat', egged: 'Egg on the head', hurt: 'Is knocked down', blasted: 'Is blown over', sootyup: 'Gets up sooty', sooty: 'Black with soot', lie: 'Lies there', getup: 'Gets up', fall: 'Falls', edge: 'Hits the edge of the hole', hang: 'Hangs there dazed', climb: 'Pulls himself up', climbsea: 'Climbs out of the sea', soaked: 'Shakes off the water',
    look: 'Looks round', cheer: 'Cheers', cheersword: 'Cheers with the sword', beaten: 'Beaten', breath: 'Out of breath' } },
  { id: 'goby', name: 'Gobies', who: 'goby', moves: { ...ENEMY, hop: 'Hops', bite: 'Bites', kick: 'Kicks the barrels', cheeky: 'Is cheeky' } },
  { id: 'fishman', name: 'Fish-man', who: 'fishman', moves: { ...ENEMY, swing: 'Swings the hook', kick: 'Kicks', cheeky: 'Is cheeky' } },
  { id: 'corsair', name: 'Corsair', who: 'corsair', moves: { ...ENEMY, lift: 'Lifts the hook', lifted: 'Holds it up', blow: 'Strikes', parried: 'His blow is blocked', block: 'Blocks yours' } },
  { id: 'hammerhead', name: 'Hammerhead', who: 'hammerhead', moves: { ...ENEMY, lift: 'Lifts the anchor', lifted: 'Holds it up', blow: 'Slams it down', stuck: 'Anchor is stuck' } },
  { id: 'clumsy', name: 'Clumsy hammerhead', who: 'clumsy', moves: { ...ENEMY, charge: 'Charges', fumble: 'Loses the sword', trip: 'Trips', down: 'Sees stars', swordup: 'Juggles the sword' } },
  { id: 'lantern', name: 'Lantern fish', who: 'lantern', moves: { ...ENEMY, light: 'Lights the cannon', sooty: 'Black with soot', collapse: 'Topples over' } },
  { id: 'cannon', name: 'Cannon', who: 'cannon', moves: { idle: 'Stands', shiver: 'Fuse burns', fire: 'Fires', burst: 'Blows up', wreck: 'Wreck' } },
  { id: 'bomber', name: 'Bomb fish', who: 'bomber', moves: { ...ENEMY, fuse: 'Fuse burns', throw: 'Throws the bomb', panic: 'Panics', blown: 'It blew up', collapse: 'Topples over', empty: 'Laughs without the bomb', runempty: 'Runs without the bomb' } },
  { id: 'captain', name: 'Captain', who: 'captain', moves: { ...ENEMY, draw: 'Draws', aim: 'Aims', shoot: 'Shoots', hatoff: 'Hat is shot off', handsup: 'Trembles without his hat', runbald: 'Runs away bald' } },
  { id: 'mermaid', name: 'Mermaid', who: 'mermaid', moves: { idle: 'Waits', leap: 'Leaps on deck', sing: 'Sings', beckon: 'Beckons', bite: 'Bites', laugh: 'Laughs', hush: 'Song is over', kicked: 'Is kicked away', dive: 'Dives' } },
  { id: 'parrot', name: 'Parrot', who: 'parrot', moves: { sit: 'Sits', squawk: 'Squawks', fly: 'Flies', hover: 'Hovers', flap: 'Laughs in the air' } },
  { id: 'chest', name: 'Chest', who: 'chest', moves: { shut: 'Shut', idle: 'Peeps', open: 'Opens', gape: 'Tongue out', snap: 'Snaps shut', chew: 'Chews', rattle: 'Rattles', laugh: 'Laughs', beaten: 'Gives up' } },
  { id: 'props', name: 'Bangs and splashes', who: 'props', moves: { bang: 'Cannon blows up', boom: 'Big explosion', blast: 'Small explosion', muzzle: 'Shot', poof: 'Enemy turns to dust', puff: 'Dust', splash: 'Splash', spark: 'Hit', bottle: 'Bottle', smash: 'Bottle breaks', barrel: 'Barrel', bomb: 'Bomb', splat: 'Egg', coin: 'Coin', cracker: 'Cracker', sword: 'Lost sword', 'hat-man': 'Your hat', 'hat-captain': 'Captain’s hat' } },
];
// What is new or was changed after the owner's last notes: it gets a label on the page.
export const FRESH = {
  new: {},
  changed: { fishman: 'idle run walk laugh hit fall jump swing kick cheeky' },
};
