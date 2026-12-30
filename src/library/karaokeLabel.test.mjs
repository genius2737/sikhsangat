// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/library/karaokeLabel.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NOT_VERIFIED_LABEL, OPEN_KARAOKE, canOpenKaraoke, nothingPlaying, timingLabel } from './karaokeLabel.ts';
import { parseWords } from './wordsync.ts';

const file = (extra = {}) => ({ id: 'abc', sequence: [{ ang: 1, line: 1, words: [{ w: 'x', start: 0, end: 1, sung: true }] }], ...extra });
assert.equal(parseWords(file(), 'abc').verified, false);
assert.equal(parseWords(file({ verified: true }), 'abc').verified, true);
assert.equal(parseWords(file({ verified: 'yes' }), 'abc').verified, false);
assert.equal(timingLabel('words', false), NOT_VERIFIED_LABEL);
assert.equal(timingLabel('lines', false), NOT_VERIFIED_LABEL);
assert.equal(timingLabel('words', true), '');
assert.equal(timingLabel('', false), '');
assert.equal(canOpenKaraoke(null, null), false);
assert.equal(canOpenKaraoke({ lines: [1] }, null), true);
assert.equal(canOpenKaraoke(null, { sequence: [1] }), true);
console.log('ok  : karaokeLabel');
// Nothing playing on the karaoke screen: the way on is a screen that is switched on, never the Library's "not available".
assert.equal(nothingPlaying(true).to, '/library');
assert.equal(nothingPlaying(false).to, '/kirtan-library');
assert.match(nothingPlaying(false).body, /tap Sing along under a recording/, 'the words that stand under a recording there');
assert.doesNotMatch(nothingPlaying(false).body + nothingPlaying(false).action, /the Library/);
const screen = readFileSync(new URL('../../app/library/karaoke.tsx', import.meta.url), 'utf8');
assert.match(screen, /inLibrary = libraryOn && !on\('kirtan_library'\);\n\s*const way = nothingPlaying\(inLibrary\)/, 'the kirtan is in the Kirtan library while that is on (30 Dec 2026: it sent to the Library, which has none)');
assert.match(screen, /nothingPlaying\(/, 'the karaoke screen takes its way on from nothingPlaying');
assert.doesNotMatch(screen, /router\.navigate\('\/library'\)/, 'no fixed button to the Library');
console.log('ok  : karaoke with nothing playing opens a screen that is on');

// The search box is written in the letters of its own words: a Hindi hint in a Latin font stood as empty boxes on a computer without a Hindi font.
const box = readFileSync(new URL('./components.tsx', import.meta.url), 'utf8');
assert.match(box, /fontFamily: typo\('body', value \|\| placeholder\)\.fontFamily/);
console.log('ok  : the search box shows its hint in the letters it is written in');
