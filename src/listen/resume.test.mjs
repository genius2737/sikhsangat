// Continue where I left off (feat_resume_listening): off by default, cheap bounded writes, safe resume points.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseResume, shouldWrite, resumeAt, makeResume, clock, WRITE_EVERY_S } from './resume.ts';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

test('the switch is off by default and listed in the dashboard', () => {
  assert.match(read('../content.tsx'), /feat_resume_listening: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_resume_listening'/);
});
test('parse drops damaged or radio entries', () => {
  assert.equal(parseResume(null), null);
  assert.equal(parseResume('{oops'), null);
  assert.equal(parseResume(JSON.stringify({ key: 'radio:1', kind: 'radio', pos: 50 })), null);
  assert.deepEqual(parseResume(JSON.stringify({ key: 'kirtan:1', kind: 'kirtan', pos: 61.7, dur: 300, at: 5, extra: 'x' })), { key: 'kirtan:1', kind: 'kirtan', pos: 61, dur: 300, at: 5 });
  assert.equal(parseResume(JSON.stringify({ key: 'kirtan:1', kind: 'kirtan', pos: -4 })).pos, 0);
});
test('writes only every 10 s, never in the first seconds, at once for a new track', () => {
  const r = makeResume('kirtan:1', 'kirtan', 30, 300);
  assert.equal(shouldWrite(null, 'kirtan:1', 2), false);
  assert.equal(shouldWrite(null, 'kirtan:1', 30), true);
  assert.equal(shouldWrite(r, 'kirtan:1', 35), false);
  assert.equal(shouldWrite(r, 'kirtan:1', 30 + WRITE_EVERY_S), true);
  assert.equal(shouldWrite(r, 'kirtan:1', 10), true); // a seek back
  assert.equal(shouldWrite(r, 'kirtan:2', 31), true);
});
test('resume point: this track only, not too early, not at the end', () => {
  const r = makeResume('kirtan:1', 'kirtan', 120, 300);
  assert.equal(resumeAt(r, 'kirtan:1'), 120);
  assert.equal(resumeAt(r, 'kirtan:2'), 0);
  assert.equal(resumeAt(null, 'kirtan:1'), 0);
  assert.equal(resumeAt(makeResume('kirtan:1', 'kirtan', 3, 300), 'kirtan:1'), 0);
  assert.equal(resumeAt(makeResume('kirtan:1', 'kirtan', 295, 300), 'kirtan:1'), 0);
});
test('clock', () => { assert.equal(clock(725), '12:05'); assert.equal(clock(3725), '1:02:05'); assert.equal(clock(-3), '0:00'); });
test('wired in: Home and Listen show the card, the player saves, Settings clears', () => {
  assert.match(read('./ContinueListening.tsx'), /on\('resume_listening'\)/);
  assert.match(read('./PlayerProvider.tsx'), /shouldWrite/);
  assert.match(read("../../app/settings.tsx"), /clearResume\(\)/);
  assert.match(read('../../app/(tabs)/listen.tsx'), /<ContinueListening/);
});
