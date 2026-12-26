// Run: node src/officiallinks/angAudio.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANG_AUDIO, DASAM_AUDIO, audioForAng } from './angAudio.ts';

const rows = JSON.parse(readFileSync(new URL('../data/seed/paath_links.json', import.meta.url), 'utf8'));
const known = new Map(rows.map((r) => [r.id, r]));
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('every recording named here is in the Paath list and is shown', () => {
  for (const id of [...ANG_AUDIO.flatMap((r) => r.ids), ...DASAM_AUDIO]) {
    assert.ok(known.has(id), `missing: ${id}`);
    assert.equal(known.get(id).status, 'shown', id);
    assert.match(known.get(id).url, /^https:\/\//, id);
  }
});

test('ranges are inside the 1430 Angs and in order', () => {
  for (const r of ANG_AUDIO) { assert.ok(r.first >= 1 && r.last <= 1430 && r.first <= r.last, r.name); assert.ok(r.ids.length, r.name); }
});

test('an Ang finds its recordings, and Ang 938 finds both neighbours', () => {
  assert.deepEqual(audioForAng(300), { names: [], ids: [] });
  assert.ok(audioForAng(270).ids.length >= 3);
  const both = audioForAng(938);
  assert.deepEqual(both.names, ['Dakhni Oankar', 'Sidh Gosht']);
  assert.ok(both.ids.includes('paath-sikhlive-sidh-gosht'));
});

// Jaitsri Ki Vaar runs to the end of Raag Jaitsri (Ang 710); Basant Ki Vaar is on Ang 1193 alone, and the bani of the Bhagats follows it.
test('the two Vaars that were on the wrong Angs', () => {
  assert.deepEqual([704, 705, 710, 711].map((n) => audioForAng(n).names.length), [0, 1, 1, 0]);
  assert.deepEqual([1192, 1193, 1194].map((n) => audioForAng(n).names.length), [0, 1, 0]);
});

let bad = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { bad++; console.log('FAIL', n, '\n', e.message); } }
if (bad) process.exit(1);
