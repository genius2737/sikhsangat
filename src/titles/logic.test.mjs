// Tests for src/titles/logic.ts (feat_titles_i18n). Run: npm run test:titles
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EMPTY_MAP, MACHINE_LINE, titleFor, titleMatches, flagged } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const map = { format: 'x', entries: { 'track:a1': { pa: 'ਤਾਤੀ ਵਾਉ', hi: 'ताती वाउ' }, 'ragi:r1': { en: 'Bhai Harjinder Singh Ji' } } };

test('switch off: the title as it came, whatever the language', () => {
  assert.deepEqual(titleFor(map, 'track', 'a1', 'Tati Vao', 'pa', false), { text: 'Tati Vao', state: 'english' });
});
test('on, English: the title as it came', () => {
  assert.equal(titleFor(map, 'track', 'a1', 'Tati Vao', 'en', true).text, 'Tati Vao');
});
test('on, Punjabi and Hindi: the owner title', () => {
  assert.deepEqual(titleFor(map, 'track', 'a1', 'Tati Vao', 'pa', true), { text: 'ਤਾਤੀ ਵਾਉ', state: 'owner' });
  assert.equal(titleFor(map, 'track', 'a1', 'Tati Vao', 'hi', true).text, 'ताती वाउ');
});
test('no owner title: a flagged machine suggestion, never silently presented as checked', () => {
  const r = titleFor(EMPTY_MAP, 'album', 'x', 'Anand Sahib', 'pa', true);
  assert.equal(r.state, 'machine');
  assert.equal(flagged(r).note, 'machine suggestion');
  assert.equal(flagged({ text: 'a', state: 'owner' }).note, '');
});
test('search finds all three spellings when on, English only when off', () => {
  for (const q of ['tati', 'ਤਾਤੀ', 'ताती']) assert.ok(titleMatches(map, 'track', 'a1', 'Tati Vao', q, true));
  assert.ok(!titleMatches(map, 'track', 'a1', 'Tati Vao', 'ਤਾਤੀ', false));
  assert.ok(titleMatches(map, 'track', 'a1', 'Tati Vao', 'TATI', false));
});
test('a machine suggestion has a line the screens show; an owner title, English and the switch off have none', () => {
  assert.ok(MACHINE_LINE.length > 10);
  const note = (m, l, on) => flagged(titleFor(m, 'album', 'x', 'Anand Sahib', l, on)).note;
  assert.equal(note(EMPTY_MAP, 'pa', true), 'machine suggestion');
  assert.equal(note(EMPTY_MAP, 'hi', true), 'machine suggestion');
  assert.equal(note(EMPTY_MAP, 'en', true), '');
  assert.equal(note(EMPTY_MAP, 'pa', false), '');
  assert.equal(note({ format: 'x', entries: { 'album:x': { pa: 'ਆਨੰਦ ਸਾਹਿਬ' } } }, 'pa', true), '');
});
test('the screens that show a title also show the machine line; a failed load is not kept for the session', () => {
  const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  for (const f of ['src/library/components.tsx', 'app/library/artists.tsx', 'src/listen/NowPlaying.tsx']) assert.ok(/flag\(\s*'(track|ragi)'/.test(read(f)), 'no machine line in ' + f);
  assert.ok(/!flag\('track', item\.id, item\.title\) \? tt\(/.test(read('src/listen/MiniPlayer.tsx')), 'the mini player shows a machine suggestion only with its line');
  const hook = read('src/titles/useTitles.ts');
  assert.ok(/if \(!j\) return EMPTY_MAP;\s*cached = /.test(hook), 'only a good answer is cached');
});
console.log(`${n} passed`);
