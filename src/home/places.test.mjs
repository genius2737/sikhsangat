// Tests for src/home/places.ts: no place is on Home twice, and none is lost. Run: node src/home/places.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { quickPlaces, standAbove } from './places.ts';

const FLAGS = ['nitnem', 'sggs', 'rakhya', 'gurdwaras', 'simran', 'calendar', 'sakhis'];
const home = readFileSync(new URL('../../app/(tabs)/index.tsx', import.meta.url), 'utf8');

assert.deepEqual(quickPlaces(() => true), ['/nitnem', '/sggs', '/rakhya', '/gurdwaras', '/calendar', '/sakhis']);
assert.deepEqual(quickPlaces((f) => f !== 'gurdwaras' && f !== 'calendar'), ['/nitnem', '/sggs', '/rakhya', '/simran', '/sakhis']);
for (let bits = 0; bits < 2 ** FLAGS.length; bits++) {
  const on = (f) => !!(bits & (1 << FLAGS.indexOf(f)));
  const quick = quickPlaces(on);
  assert.equal(new Set(quick).size, quick.length);
  for (const q of quick) assert.ok(on(q.slice(1)), `${q} is switched off`);
  for (const polish of [true, false]) for (const listed of [['picture', 'news', 'explore'], ['news', 'explore'], ['picture', 'explore'], ['explore']]) {
    const above = standAbove(listed, polish, quick);
    // A place left out of Explore is really drawn higher up: with the picture's tiles, or as the News row.
    for (const p of above) assert.ok(p === '/news' ? listed.includes('news') : polish && listed.includes('picture') && quick.includes(p), p);
  }
}
// Explore asks standAbove for every tile that can also stand higher, and has the others always.
for (const p of ['/news', '/sggs', '/rakhya', '/sakhis', '/calendar', '/gurdwaras']) assert.ok(home.includes(`lower('${p}') ? <ArchTile`), `${p} in Explore`);
for (const p of ['/gurus', '/history', '/learn', '/favorites', '/names', '/kirtan-karaoke', '/harmonium', '/familytree']) assert.match(home, new RegExp(`<ArchTile [^>]*href="${p}"`), p);
// No button of Home does what another on the same page does (owner, 29 Dec 2026).
assert.ok(!home.includes("'/more'"), 'More is a tab: Explore has no second way to it');
assert.match(home, /<NitnemNow folded=\{routine\} except=\{resumed\} \/>/, "the bani of the picture's button is not listed again under it");
assert.match(home, /const resumed = polish && listed\.includes\('picture'\) && showContinue && showReading \? cont\?\.id : undefined;/, 'and only while that button is there');
console.log('home places: all tests passed');
