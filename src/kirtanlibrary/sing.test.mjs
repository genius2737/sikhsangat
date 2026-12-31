// Tests for the Sing Kirtan words (src/kirtanlibrary/sing.ts) and the tune marks in the Kirtan library list.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SING, SING_TITLE, sing, whatYouCanDo } from './sing.ts';
import { cleanPage, filterKey, pageUrl } from './logic.ts';

const keys = Object.keys(SING.en).sort();
for (const l of ['pa', 'hi']) assert.deepEqual(Object.keys(SING[l]).sort(), keys, `${l} has every Sing Kirtan word`);
for (const l of ['en', 'pa', 'hi']) for (const k of keys) assert.ok(SING[l][k].trim(), `${l}.${k} is not empty`);
assert.equal(sing('xx').title, SING_TITLE);
console.log('ok  : the words in three languages');

const all = whatYouCanDo(SING.en, () => true, 3, 2);
assert.ok(!whatYouCanDo(SING.en, () => true, 3, 0).includes(SING.en.music), 'no music-only track yet: Music only is not promised');
assert.equal(all.length, 8);
assert.ok(!whatYouCanDo(SING.en, () => true, 0).includes(SING.en.tune), 'no tune measured yet: the tune guide is not promised');
const none = whatYouCanDo(SING.en, () => false);
assert.deepEqual(none, [SING.en.lines, SING.en.score, SING.en.record], 'a tool that is off is never promised');
console.log('ok  : only switched-on tools are listed');

const p = cleanPage({ karaoke: 2, tune: 1, items: [
  { id: 'k1', from: 'library', title: 'A', url: 'https://x/1', audio: 'https://x/1.mp3', play: 'bar', trackId: 'aaaaaaaaaaaa', karaoke: 'A', tune: true },
  { id: 'k2', from: 'library', title: 'B', url: 'https://x/2', audio: 'https://x/2.mp3', play: 'bar', trackId: 'bbbbbbbbbbbb', karaoke: 'B' },
  { id: 'k3', from: 'library', title: 'C', url: 'https://x/3', audio: 'https://x/3.mp3', play: 'bar', trackId: 'cccccccccccc', tune: true },
] });
assert.equal(p.tune, 1);
assert.equal(p.items[0].tune, true);
assert.equal(p.items[1].tune, undefined);
assert.equal(p.items[2].tune, undefined, 'a tune mark without karaoke lines is dropped');
assert.match(pageUrl('https://x', { karaoke: true, tune: true }), /[?&]tune=1(&|$)/);
assert.doesNotMatch(pageUrl('https://x', { karaoke: true }), /tune/);
assert.notEqual(filterKey({ karaoke: true }), filterKey({ karaoke: true, tune: true }));
assert.equal(filterKey({ karaoke: true }), JSON.stringify(['', '', '', '', true]), 'old keys are unchanged');
console.log('ok  : tune marks are read and asked for');

const screen = readFileSync(new URL('../../app/kirtan-karaoke.tsx', import.meta.url), 'utf8');
const more = readFileSync(new URL('../../app/(tabs)/more.tsx', import.meta.url), 'utf8');
const home = readFileSync(new URL('../../app/(tabs)/index.tsx', import.meta.url), 'utf8');
assert.match(more, /SING_TITLE/); assert.match(more, /href="\/kirtan-karaoke"/);
assert.match(home, /SING_TITLE/);
assert.match(screen, /whatYouCanDo\(/); assert.match(screen, /guide \? \{ tune: true \}/, 'with the tune guide on, only ready recordings are listed'); assert.match(screen, /router\.push\('\/kirtan-library'\)/);
console.log('ok  : Sing Kirtan is on More and Home, and its screen lists the tools');

// "Only those to sing along" inside a ragi, a raga or the whole list was forgotten by a reload (job G, 31 Dec 2026).
const view = readFileSync(new URL('./KirtanLibraryView.tsx', import.meta.url), 'utf8');
assert.match(view, /useState\(given\(at\.list\) === 'sing' \|\| given\(at\.sing\) === '1'\)/);
assert.match(view, /router\.setParams\(\{ sing: v \? '1' : undefined \}\)/);
assert.match(view, /sing: narrowed && karaoke \? '1' : ''/, 'the player goes back to the same list');
console.log('ok  : the sing-along choice is in the address');
console.log('5 sing kirtan tests passed');
