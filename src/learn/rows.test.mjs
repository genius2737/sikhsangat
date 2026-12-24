// LearnRow and PathStep are the one row and the one path step that Learn and Learn Harmonium share. This renders them
// (react-native-web on the server, no phone, no network) so a change to either shows up here (job 71).
// Run: node src/learn/rows.test.mjs   (part of backend npm test)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(join(ROOT, 'package.json'));
const Module = require('node:module');
// The backend CI job installs no app packages; this check then waits for a run with node_modules.
let babel = null;
try { babel = require('@babel/core'); } catch {}
if (!babel) { console.log('skip: row render tests need the app packages (@babel/core)'); process.exit(0); }

// Compile .ts and .tsx on the fly; the app's own '@/' paths and react-native resolve to src and react-native-web.
const compile = (m, file) => {
  const out = babel.transformSync(readFileSync(file, 'utf8'), {
    filename: file, babelrc: false, configFile: false,
    presets: [[require.resolve('@babel/preset-typescript'), { isTSX: file.endsWith('x'), allExtensions: true }]],
    plugins: [[require.resolve('@babel/plugin-transform-react-jsx'), { runtime: 'automatic' }], require.resolve('@babel/plugin-transform-modules-commonjs')],
  });
  m._compile(out.code, file);
};
Module._extensions['.ts'] = compile; Module._extensions['.tsx'] = compile;

// What the row needs from the app is a palette, the touch size and the accessibility switch; the rest is the real code.
const theme = require(join(ROOT, 'src/theme.ts'));
const stubs = {
  '@/ui': { ...theme, useTheme: () => theme.light, useA11yPass: () => false, typo: (v) => theme.type[v] },
  './hooks': { useLook: (x) => ({ t: theme.light, ink: theme.light.ink, sub: theme.light.sub, line: theme.light.line, border: 1, scale: x.textScale }) },
  '@/art/Icon': { Icon: ({ name }) => require('react').createElement('i', { 'data-icon': name }) },
  '@/a11y': { decorative: () => ({}), pressedState: () => ({}) },
  // The words in English, as with feat_chrome_i18n off: holes filled, nothing looked up.
  '@/chrome/useChrome': { useChrome: () => (en, v) => (v ? en.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)) : en) },
  'react-native': require('react-native-web'),
};
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (stubs[request]) return request;
  if (request.startsWith('./') && /logic$/.test(request)) return join(ROOT, 'src/learn/logic.ts');
  return resolve.call(this, request, ...rest);
};
const load = Module._load;
Module._load = function (request, ...rest) { return stubs[request] ?? load.call(this, request, ...rest); };

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { LearnRow, PathStep } = require(join(ROOT, 'src/learn/components.tsx'));

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const x = { textScale: 1, highContrast: false, motion: true };
const html = (el) => renderToStaticMarkup(el);

test('a LearnRow with a press shows its title, detail and an arrow, as a button named by both', () => {
  const out = html(React.createElement(LearnRow, { x, title: 'The 35 letters', detail: 'Names and sounds', icon: 'book', onPress: () => {} }));
  assert.match(out, /The 35 letters/); assert.match(out, /Names and sounds/); assert.match(out, /data-icon="chevron-forward"/);
  assert.match(out, /role="button"/); assert.match(out, /aria-label="The 35 letters\. Names and sounds"/);
});
test('a LearnRow without a press is plain text, and a disabled one has no arrow', () => {
  assert.doesNotMatch(html(React.createElement(LearnRow, { x, title: 'Only text' })), /role="button"/);
  assert.doesNotMatch(html(React.createElement(LearnRow, { x, title: 'Locked', onPress: () => {}, disabled: true })), /chevron-forward/);
});
test('a LearnRow is at least the touch size tall', () => {
  assert.match(html(React.createElement(LearnRow, { x, title: 'T', onPress: () => {} })), new RegExp(`min-height:${theme.MIN_TOUCH + 16}px`));
});
test('with the roomy layout (feat_learn_roomy) a LearnRow and a PathStep are taller, with more padding', () => {
  const roomy = { ...x, age: 'adults', roomy: true }, seniors = { ...x, age: 'seniors', roomy: true };
  const row = html(React.createElement(LearnRow, { x: roomy, title: 'T', onPress: () => {} }));
  assert.match(row, new RegExp(`min-height:${theme.MIN_TOUCH + 24}px`)); assert.match(row, /padding-top:16px/);
  assert.match(html(React.createElement(LearnRow, { x: seniors, title: 'T', onPress: () => {} })), new RegExp(`min-height:${theme.MIN_TOUCH + 32}px`));
  assert.match(html(React.createElement(PathStep, { x: roomy, n: 1, title: 'One', done: false, open: true, label: 'Step 1', onPress: () => {} })), new RegExp(`min-height:${theme.MIN_TOUCH + 28}px`));
});
test('a PathStep shows its number when open, a tick when done and a lock when closed', () => {
  const step = (p) => html(React.createElement(PathStep, { x, n: 3, title: 'Step three', done: false, open: false, label: 'Step 3', onPress: () => {}, ...p }));
  assert.match(step({ open: true }), />3</); assert.match(step({ open: true }), /chevron-forward/);
  assert.match(step({ done: true, open: true }), /data-icon="checkmark"/);
  assert.match(step({}), /data-icon="lock-closed"/); assert.doesNotMatch(step({}), /chevron-forward/);
  assert.match(step({ open: true }), /aria-label="Step 3"/);
});
test('Learn and Learn Harmonium use these two and define no copy of their own', () => {
  const files = ['src/learn/pages/index.tsx', 'src/learn/pages/course.tsx', 'src/harmonium/pages/index.tsx', 'src/harmonium/pages/lesson.tsx', 'src/harmonium/pages/practice.tsx'];
  for (const f of files) assert.doesNotMatch(readFileSync(join(ROOT, f), 'utf8'), /function (LearnRow|PathStep)\b/, f);
  assert.match(readFileSync(join(ROOT, 'src/harmonium/pages/index.tsx'), 'utf8'), /import \{[^}]*PathStep[^}]*\} from '@\/learn\/components'/);
});
console.log(`${n} row tests passed`);
