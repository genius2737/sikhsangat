// Tests for the Calendar layout switch (feat_calendar_layout, src/calendar/Layout.tsx). Run:
// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/calendar/layout.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterEvents, nextUp, toEvents } from './logic.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const layout = read('./Layout.tsx');
const screen = read('../../app/calendar.tsx');
const content = read('../content.tsx');
const server = read('../../backend/server.js');
const preview = read('../../backend/adminpreview.js');
const doc = read('../../docs/FEATURE-SWITCHES.md');

test('the switch is off by default in the app and has its admin switch, Feature check row and docs line', () => {
  assert.match(content, /feat_calendar_layout: 'off'/);
  assert.match(server, /key: 'feat_calendar_layout', label: 'Feature: Calendar layout/);
  const mvp = server.slice(server.indexOf('MVP_ON'), server.indexOf(']', server.indexOf('MVP_ON')));
  assert.ok(!mvp.includes('feat_calendar_layout'), 'not in MVP_ON');
  assert.match(preview, /flag: 'feat_calendar_layout', open: 'calendar'/);
  assert.match(doc, /\| `feat_calendar_layout` \| off \|/);
});

test('the screen reads the switch and keeps the earlier layout when it is off', () => {
  assert.match(screen, /const lay = on\('calendar_layout'\)/);
  assert.match(screen, /\{lay \? null : header\}/);
  assert.match(screen, /lay \? \(\s*<Card[\s\S]*?\) : \(\s*<View style=\{\{ borderColor: t\.line, borderBottomWidth: 1/);
  assert.match(screen, /lay \? nextUp\(events, now\) : undefined/);
  assert.match(screen, /onOpen=\{\(\) => setOpen\(hero\.event\)\}/, 'the hero opens the event details, not a dead button');
});

test('the hero shows only a confirmed date and follows the type filter', () => {
  const evs = toEvents([
    { id: 'a', title: 'A', date: '2026-12-24', category: 'Gurpurab', checked: 'no' },
    { id: 'b', title: 'B', date: '2026-12-25', category: 'Sangrand' },
    { id: 'c', title: 'C', date: '2026-12-27', category: 'Gurpurab' },
  ]);
  const now = new Date(2026, 11, 23, 9);
  assert.equal(nextUp(evs, now).event.id, 'b');
  assert.equal(nextUp(filterEvents(evs, 'gurpurab'), now)?.event.id, 'c');
});

test('the layout keeps the design rules: no gradient, no shadow, no emoji, theme colours only', () => {
  assert.ok(!/shadow\w*\s*:|elevation\s*:|Gradient|raised\(/.test(layout));
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(layout));
  assert.ok(!/#[0-9a-f]{3,8}\b/i.test(layout), 'no colour written in the file');
  assert.match(layout, /minHeight: 48/);
  assert.match(layout, /<Card tone="navy" onPress=\{onOpen\}/);
});

console.log(`${n} calendar layout tests passed`);
