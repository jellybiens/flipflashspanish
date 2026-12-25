import js from '@eslint/js';
import globals from 'globals';
import { importX } from 'eslint-plugin-import-x';

// Which folder may use which. Everything points one way: app -> features -> shared -> services -> core -> data.
const LAYERS = ['data', 'core', 'services', 'shared', 'features', 'app'];
const FEATURES = ['settings', 'flashcards', 'adventure'];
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
  { ignores: ['dist/', 'dist-test/', 'build/', 'app/', 'index.html', 'sw.js'] },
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
  // moved as it was, and tidied last: until then what it leaves lying about is only a warning
  { files: ['src/**'], rules: Object.fromEntries(['no-unused-vars', 'no-useless-assignment', 'no-constant-condition', 'no-useless-escape', 'no-cond-assign', 'no-dupe-keys'].map((r) => [r, 'warn'])) },
  { files: ['src/features/adventure/**'], ignores: ['src/features/adventure/save.js', 'src/features/adventure/{rules,lessons,map}/**'], rules: { 'no-restricted-syntax': ['error', ...journey, ...playing, ...map] } },
  { files: ['src/features/adventure/rules/**'], rules: { 'no-restricted-syntax': ['error', ...playing, ...map] } },
  { files: ['src/features/adventure/lessons/**'], rules: { 'no-restricted-syntax': ['error', ...journey, ...map] } },
  { files: ['src/features/adventure/map/**'], rules: { 'no-restricted-syntax': ['error', ...journey, ...playing] } },
  // pure code: no page, no storage, nothing of the browser
  { files: ['src/core/**', 'src/data/**'], languageOptions: { globals: Object.fromEntries(Object.keys(globals.browser).map((g) => [g, 'off'])) } },
  { files: ['src/sw.js'], languageOptions: { globals: globals.serviceworker } },
  { files: ['src/**/*.worker.js'], languageOptions: { globals: globals.worker } },
  // the tests run code inside the page, where the app's names exist
  { files: ['tests/browser/**', 'tests/support/*.cjs'], languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } }, rules: { 'no-undef': 'off', 'no-unused-vars': 'off', 'no-useless-assignment': 'off', 'no-useless-escape': 'off', 'no-regex-spaces': 'off' } },
  { files: ['*.js', 'tools/**', 'tests/support/*.js', 'tests/unit/**'], languageOptions: { globals: globals.node } },
];
