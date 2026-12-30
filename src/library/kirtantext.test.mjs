// Tests for the kirtan karaoke reading scripts and meanings (src/library/kirtanText.ts). Run: npm run test:kirtan-text
// The sample uses placeholder Punjabi words in the shape of BaniDB's answer, not Gurbani.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as K from './kirtanText.ts';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };

const verse = (id, uni, extra = {}) => ({
  verseId: id, shabadId: 9, verse: { unicode: uni },
  transliteration: { english: `roman ${id}`, hindi: `देव ${id}` },
  translation: { en: { bdb: `english ${id}` }, pu: { ss: { unicode: `ਪੰਜਾਬੀ ${id}` } }, hi: { ss: `हिंदी ${id}` } },
  ...extra,
});
const SHABAD = { verses: [
  verse(1, 'ਕਖ ਗਘ ॥'),
  verse(2, 'ਚਛ ਜਝ ॥੧॥'),
  verse(3, 'ਟਠ ਡਢ ॥', { transliteration: { english: 'roman 3', hindi: 'ਟਠ ਡਢ ॥' }, translation: { en: { ssk: 'english 3' } } }),
  verse(4, 'ਤਥ ਦਧ ॥'),
] };

test('aids come only for lines whose Gurmukhi matches the timing file exactly', () => {
  const want = new Map([[1, 'ਕਖ ਗਘ ॥'], [2, 'ਚਛ  ਜਝ ॥੧॥'], [3, 'ਟਠ ਡਢ ॥'], [4, 'ਹੋਰ ਲਾਈਨ ॥']]);
  const used = new Set();
  const a = K.aidsFromShabad(SHABAD, want, used);
  assert.deepEqual(a.get(1), { roman: 'roman 1', devanagari: 'देव 1', pa: 'ਪੰਜਾਬੀ 1', hi: 'हिंदी 1', en: 'english 1' });
  assert.ok(a.get(2), 'spaces do not matter');
  assert.equal(a.has(4), false, 'a different line gets nothing');
  assert.equal(a.has(99), false);
  assert.ok(used.has('en.bdb') && used.has('en.ssk') && used.has('pa.ss') && used.has('hi.ss'));
});

test('a Gurmukhi "Hindi transliteration" is not shown as Devanagari; missing meanings stay missing', () => {
  const a = K.aidsFromShabad(SHABAD, new Map([[3, 'ਟਠ ਡਢ ॥']]));
  assert.equal(a.get(3).devanagari, undefined);
  assert.equal(a.get(3).pa, undefined);
  assert.equal(a.get(3).en, 'english 3');
});

test('bad answers give nothing and never throw', () => {
  for (const raw of [null, 3, 'x', {}, { verses: 'no' }, { verses: [null, { verseId: 'a' }] }]) assert.equal(K.aidsFromShabad(raw, new Map([[1, 'ਕ']])).size, 0);
});

test('rows: scripts in order, then meanings; Gurmukhi is the exact line; missing ones are named', () => {
  const aids = { roman: 'r', devanagari: 'd', pa: 'p', en: 'e' };
  const r = K.rowsFor('ਕਖ', aids, ['gurmukhi', 'roman', 'devanagari'], ['pa', 'hi', 'en']);
  assert.deepEqual(r.rows.map((x) => `${x.kind}:${x.key}:${x.text}`), ['script:gurmukhi:ਕਖ', 'script:roman:r', 'script:devanagari:d', 'meaning:pa:p', 'meaning:en:e']);
  assert.deepEqual(r.missing, ['hi']);
  assert.deepEqual(K.rowsFor('ਕਖ', undefined, ['roman'], []).missing, ['roman']);
  assert.deepEqual(K.rowsFor('ਕਖ', undefined, ['gurmukhi'], []).rows.map((x) => x.text), ['ਕਖ']);
});

test('choices: at least one script, any 0 to 3 meanings, kept in a fixed order', () => {
  let p = K.DEFAULT_TEXT_PREFS;
  assert.deepEqual(p, { scripts: ['gurmukhi'], meanings: [] });
  assert.deepEqual(K.toggleScript(p, 'gurmukhi'), p, 'the last script stays on');
  p = K.toggleScript(p, 'devanagari'); p = K.toggleScript(p, 'roman');
  assert.deepEqual(p.scripts, ['gurmukhi', 'roman', 'devanagari']);
  p = K.toggleScript(p, 'gurmukhi');
  assert.deepEqual(p.scripts, ['roman', 'devanagari'], 'Gurmukhi can be turned off when another script is on');
  for (const m of ['en', 'pa']) p = K.toggleMeaning(p, m);
  assert.deepEqual(p.meanings, ['pa', 'en']);
  p = K.toggleMeaning(p, 'hi');
  assert.deepEqual(p.meanings, ['pa', 'hi', 'en']);
  assert.deepEqual(K.cleanTextPrefs('{"scripts":[],"meanings":["xx","en","en"]}'), { scripts: ['gurmukhi'], meanings: ['en'] });
  assert.deepEqual(K.cleanTextPrefs('bad'), K.DEFAULT_TEXT_PREFS);
});

test('credit names the translators of the meanings shown, and BaniDB for transliteration', () => {
  assert.equal(K.aidsCredit(['pa.ss', 'en.ssk'], { scripts: ['gurmukhi'], meanings: ['en'] }), 'Meanings: Dr. Sant Singh Khalsa (via BaniDB)');
  assert.equal(K.aidsCredit(['pa.ss'], { scripts: ['roman'], meanings: ['pa'] }), 'Transliteration: BaniDB. Meanings: Prof. Sahib Singh (via BaniDB)');
  assert.equal(K.aidsCredit([], { scripts: ['gurmukhi'], meanings: [] }), '');
});

test('shabads of a file: distinct, at most five', () => {
  assert.deepEqual(K.shabadsOf([{ shabad: 3 }, { shabad: 3 }, { shabad: null }, { shabad: 7 }]), [3, 7]);
});

test('wiring: the karaoke lines use the choices, say the timing is per line, and do not touch the player', () => {
  const ui = readFileSync(join(ROOT, 'src/library/KirtanLines.tsx'), 'utf8');
  assert.match(ui, /rowsFor\(/);
  assert.match(ui, /TIMING_NOTE/);
  assert.match(ui, /line by line, not word by word/);
  assert.doesNotMatch(ui, /seekTo|seekBy|\.play\(|toggle\(/, 'changing the language never moves playback');
});

test('the mark at the end of a line (॥੧॥) is never torn over two lines, wherever a line is sung', () => {
  for (const f of ['src/library/KirtanLines.tsx', 'src/library/SyncedText.tsx', 'src/library/ThreeLanguageRows.tsx', 'src/library/KirtanTurns.tsx', 'src/library/KirtanPractice.tsx', 'app/sing/[id].tsx']) {
    const code = readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
    assert.match(code, /import \{[^}]*\bkeepMark\b/, f);
    assert.doesNotMatch(code, /(?<!keepMark\(|splitWords\()joinClosingMarks\(/, f);
    assert.doesNotMatch(code, /spaceBefore\([^\n]*\) : ''\}\{w(\.w)?\}/, f);
  }
});

console.log(`\n${n} kirtan text tests passed`);
