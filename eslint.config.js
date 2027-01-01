import js from '@eslint/js';
import globals from 'globals';
import { importX } from 'eslint-plugin-import-x';

// Which folder may use which. Everything points one way: app -> features -> shared -> services -> core -> data.
const LAYERS = ['data', 'core', 'services', 'shared', 'features', 'app'];
const FEATURES = ['settings', 'flashcards', 'learn', 'adventure'];
const zones = LAYERS.slice(0, -1).map((name, i) => ({
  target: `./src/${name}`,
  from: LAYERS.slice(i + 1).map((l) => `./src/${l}`),
  message: `src/${name} is below that folder and must not depend on it. See docs/architecture.md.`,
}));
FEATURES.forEach((name) => zones.push({
  target: `./src/features/${name}`,
  from: './src/features',
  except: [`./${name}`],
  message: 'A feature must not reach into another one. Share it lower down, or connect the two in src/app.',
}));

// The three things that many parts of the app look at are each changed in one place only.
const writes = (name, message) => [1, 2, 3].flatMap((deep) => {
  const at = `${'object.'.repeat(deep)}name='${name}'`;
  return [`AssignmentExpression[left.${at}]`, `UpdateExpression[argument.${at}]`, `UnaryExpression[operator='delete'][argument.${at}]`];
}).map((selector) => ({ selector, message }));
const journey = writes('chData', 'Only features/adventure/save.js and rules/ change the journey.');
const playing = writes('chState', 'Only features/adventure/lessons/ changes the session on the screen.');
const map = writes('chWorld', 'Only features/adventure/map/ changes what the map shows.');
const cards = writes('state', 'Only features/flashcards/state.js changes the session: add a named action there.');

export default [
  { ignores: ['dist/', 'dist-test/', 'dist-tester/', 'dist-reach/', 'build/', 'app/', 'index.html', 'sw.js',
    '_sprites/body-rig/page/rig[123].js', 'assets/bosses/'] }, // the finished versions of the skeleton are never touched again; the boss page is built
  js.configs.recommended,
  {
    plugins: { 'import-x': importX },
    rules: {
      'import-x/no-cycle': 'error',
      'import-x/no-restricted-paths': ['error', { zones }],
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  { files: ['src/**/*.{js,ts}'], languageOptions: { globals: globals.browser } },
  { files: ['src/**'], ignores: ['src/services/storage.js'], rules: { 'no-restricted-globals': ['error', { name: 'localStorage', message: 'Use services/storage.js.' }] } },
  { files: ['src/features/flashcards/**', 'src/features/settings/**', 'src/app/**'], ignores: ['src/features/flashcards/state.js'], rules: { 'no-restricted-syntax': ['error', ...cards] } },
  { files: ['src/features/adventure/**'], ignores: ['src/features/adventure/save.js', 'src/features/adventure/{rules,lessons,map}/**'], rules: { 'no-restricted-syntax': ['error', ...journey, ...playing, ...map] } },
  { files: ['src/features/adventure/rules/**'], rules: { 'no-restricted-syntax': ['error', ...playing, ...map] } },
  { files: ['src/features/adventure/lessons/**'], rules: { 'no-restricted-syntax': ['error', ...journey, ...map] } },
  { files: ['src/features/adventure/map/**'], rules: { 'no-restricted-syntax': ['error', ...journey, ...playing] } },
  // pure code: no page, no storage, nothing of the browser
  { files: ['src/core/**', 'src/data/**'], languageOptions: { globals: Object.fromEntries(Object.keys(globals.browser).map((g) => [g, 'off'])) } },
  // the scripts that make the pixel art
  { files: ['_sprites/**'], languageOptions: { globals: globals.node } },
  { files: ['_sprites/body-rig/**'], languageOptions: { globals: { Rig: 'readonly', Poses: 'readonly', Check: 'readonly' } } }, // plain scripts, for the page and for the checks
  // the audio studio is a page of its own, not a part of the game
  { files: ['_audio-studio/**', '_sprite-picker/*.js', '_animation-tester/*.js', '_outfit-tester/*.js', '_pirate-tester/*.js', '_boss-demos/**/*.js', '_pirate-demo/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['_boss-demos/*.mjs'], languageOptions: { globals: globals.node } },
  { files: ['src/sw.js'], languageOptions: { globals: globals.serviceworker } },
  { files: ['src/**/*.worker.js'], languageOptions: { globals: globals.worker } },
  // the tests run code inside the page, where the app's names exist
  { files: ['tests/browser/**', 'tests/support/*.cjs'], languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } }, rules: { 'no-undef': 'off', 'no-unused-vars': 'off', 'no-useless-assignment': 'off', 'no-useless-escape': 'off', 'no-regex-spaces': 'off' } },
  { files: ['*.js', 'tools/**', 'tests/support/*.js', 'tests/unit/**', 'tests/course/**'], languageOptions: { globals: globals.node } },
];
