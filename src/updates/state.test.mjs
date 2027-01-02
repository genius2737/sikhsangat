// What Settings, About says about a new version, in three languages, and which app file is a newer one. Run: node src/updates/state.test.mjs
import assert from 'node:assert/strict';
import { PAGE_TEXT } from '../chrome/pageStrings.ts';
import { newerFile } from './file.ts';
import { versionRow } from './state.ts';
import { UPDATE } from './words.ts';
const ok = (m) => console.log('ok  :', m), quiet = { ready: false, checking: false, getting: false, asked: 'no' };
const TIME = /again by itself|comes by itself|looks again/;

const rows = { quiet, checking: { ...quiet, checking: true }, getting: { ...quiet, getting: true }, ready: { ...quiet, ready: true }, stuck: { ...quiet, ready: true, stuck: true },
  ...Object.fromEntries(['newest', 'offline', 'server', 'broke', 'unfit'].map((asked) => [asked, { ...quiet, asked }])), file: { ...quiet, asked: 'newest', file: '1.0.20' } };
const said = Object.fromEntries(Object.entries(rows).map(([k, s]) => [k, versionRow(s)]));
for (const [k, r] of Object.entries(said)) {
  assert.equal(r.press, k === 'checking' || k === 'getting' ? null : k === 'ready' || k === 'stuck' ? 'use' : 'check', k);
  if (k !== 'quiet') assert.ok(r.detail, `${k}: never silent`);
  assert.equal(/newest version/.test(r.detail ?? ''), k === 'newest', `${k}: "the newest" only when the server said so`);
}
for (const k of ['offline', 'server', 'broke', 'unfit']) assert.match(said[k].detail, TIME, `${k}: what happens next`);
assert.equal(new Set(Object.values(said).map((r) => `${r.label}|${r.detail}`)).size, Object.keys(said).length, 'each state has words of its own');
// A new app file is there: a failed ask is still told as that, and an update that is ready still comes first.
assert.equal(versionRow({ ...rows.server, file: '1.0.20' }).detail, said.server.detail); assert.equal(versionRow({ ...rows.ready, file: '1.0.20' }).press, 'use'); assert.deepEqual(said.file.values, { v: '1.0.20' });
ok('the row says what happened, and what happens next');

for (const en of [...Object.values(UPDATE).filter((x) => x !== 'Later'), ...Object.values(said).flatMap((r) => [r.label, r.detail].filter(Boolean))]) {
  const x = PAGE_TEXT[en]; assert.ok(x, `no Punjabi and Hindi for: ${en}`);
  assert.match(x.pa, /[\u0A00-\u0A7F]/); assert.match(x.hi, /[\u0900-\u097F]/); assert.doesNotMatch(x.hi, /[\u0A00-\u0A7F]/);
  for (const v of en.match(/\{\w+\}/g) ?? []) assert.ok(x.pa.includes(v) && x.hi.includes(v), en);
}
ok('every word of it in Punjabi and Hindi');

for (const [own, given, is] of [['1.0.19', '1.0.20', '1.0.20'], ['1.0.20', '1.0.20', ''], ['1.0.20', '1.0.19', ''], ['1.0.9', '1.0.10', '1.0.10'], ['1.9.0', '2.0.0', '2.0.0'], ['2.0.0', '1.9.9', ''],
  ['1.0.19', '', ''], ['1.0.19', undefined, ''], ['1.0.19', null, ''], ['1.0.19', '<b>', ''], ['1.0.19', { a: 1 }, ''], ['', '1.0.20', ''], [undefined, '1.0.20', '']]) assert.equal(newerFile(own, given), is, `${own} ${given}`);
ok('a new app file is told only when it is newer, and never when the server cannot say');
console.log('\nstate: all passed');
