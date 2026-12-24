// Tests for the roomy Learn layout (feat_learn_roomy): the spacing rules and the switch. The row render is checked in
// src/learn/rows.test.mjs. Run: npm run test:learn-roomy   (part of backend npm test)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AGE_GROUPS, experience, LEARN_SPACE_OFF, learnSpace } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

test('off, or no learner: the spacing the Learn screens always had', () => {
  assert.deepEqual(learnSpace(undefined), LEARN_SPACE_OFF);
  assert.deepEqual(learnSpace(null), LEARN_SPACE_OFF);
  for (const g of AGE_GROUPS) assert.deepEqual(learnSpace(experience(g.id)), LEARN_SPACE_OFF, g.id);
  assert.deepEqual(LEARN_SPACE_OFF, { section: 28, headingGap: 8, rowPad: 12, rowExtra: 16, gap: 10, line: 1, cardPad: 0, foldSettings: false });
});

test('on: every learner gets more room than off, and folded settings and the Today card', () => {
  for (const g of AGE_GROUPS) {
    const r = learnSpace({ ...experience(g.id), roomy: true });
    for (const k of ['section', 'headingGap', 'rowPad', 'rowExtra', 'gap', 'line', 'cardPad']) assert.ok(r[k] > LEARN_SPACE_OFF[k], `${g.id} ${k}`);
    assert.equal(r.foldSettings, true);
  }
});

test('little learners and seniors get the most room; the others share one roomy size', () => {
  const sp = (age) => learnSpace({ age, roomy: true });
  assert.deepEqual(sp('little'), sp('seniors'));
  assert.deepEqual(sp('kids'), sp('adults')); assert.deepEqual(sp('teens'), sp('adults'));
  for (const k of ['section', 'rowPad', 'rowExtra', 'gap', 'line', 'cardPad']) assert.ok(sp('seniors')[k] > sp('adults')[k], k);
});

test('the extra line height stays gentle, and the spacing is whole even pixels', () => {
  for (const age of ['adults', 'seniors']) {
    const r = learnSpace({ age, roomy: true });
    assert.ok(r.line > 1 && r.line <= 1.2, `${age} line ${r.line}`);
    for (const k of ['section', 'headingGap', 'rowPad', 'rowExtra', 'cardPad']) assert.equal(r[k] % 2, 0, `${age} ${k}`);
  }
});

test('the switch: off by default in the app and the server, not in MVP_ON, with its dashboard switch, preview and docs', () => {
  assert.match(read('src/content.tsx'), /feat_learn_roomy: 'off'/);
  const server = read('backend/server.js');
  assert.match(server, /key: 'feat_learn_roomy', label: 'Feature: Roomy Learn layout/);
  assert.doesNotMatch(server.match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_learn_roomy'/);
  assert.match(read('backend/admin.html'), /feat_learn_roomy: 'Roomy Learn layout/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_learn_roomy'/);
  assert.match(read('docs/FEATURE-SWITCHES.md'), /\| `feat_learn_roomy` \| off \|/);
});

test('the app reads the switch once, in useExperience, and the shared pieces and the Learn home take their room from learnSpace', () => {
  assert.match(read('src/learn/hooks.ts'), /useContent\(\)\.on\('learn_roomy'\)/);
  const parts = read('src/learn/components.tsx');
  for (const fn of ['LearnRow', 'LHeading', 'PathStep', 'PromptCard']) {
    const body = parts.slice(parts.indexOf(`export function ${fn}`)).split('\nexport function ')[0];
    assert.match(body, /learnSpace\(x\)/, fn);
  }
  const home = read('src/learn/pages/index.tsx');
  assert.match(home, /const sp = learnSpace\(x\)/);
  assert.match(home, /sp\.foldSettings \?/);
  assert.match(home, /!sp\.foldSettings \|\| settingsOpen/, 'the settings stay reachable: the row opens them');
  assert.match(home, /accessibilityState=\{\{ expanded: settingsOpen \}\}/);
});

console.log(`${n} roomy layout tests passed`);
