// Tests for src/titles/logic.ts (feat_titles_i18n). Run: npm run test:titles
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { EMPTY_MAP, MACHINE_LINE, titleFor, titleMatches, flagged, shownTitle, showsMachine, suggest } from './logic.ts';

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
test('a screen shows a machine suggestion only on the preview build; the public app keeps the title as it came', () => {
  // The phonetic rules get many names wrong (Sahib as ਸਹਿਬ, Bhai as ਭੈ "fear"), so the public app never shows them.
  assert.deepEqual(shownTitle(EMPTY_MAP, 'album', 'x', 'Anand Sahib', 'pa', true, false), { text: 'Anand Sahib', state: 'english' });
  assert.deepEqual(shownTitle(EMPTY_MAP, 'ragi', 'r9', 'Bhai Harjinder Singh Ji', 'hi', true, false), { text: 'Bhai Harjinder Singh Ji', state: 'english' });
  assert.equal(flagged(shownTitle(EMPTY_MAP, 'album', 'x', 'Anand Sahib', 'pa', true, false)).note, '');
  // The owner's English spelling is used for the title as it came.
  assert.equal(shownTitle(map, 'ragi', 'r1', 'Harjinder Singh', 'pa', true, false).text, 'Bhai Harjinder Singh Ji');
  // The owner's own titles show everywhere.
  assert.deepEqual(shownTitle(map, 'track', 'a1', 'Tati Vao', 'pa', true, false), { text: 'ਤਾਤੀ ਵਾਉ', state: 'owner' });
  // Preview build: the suggestion, flagged.
  const p = shownTitle(EMPTY_MAP, 'album', 'x', 'Anand Sahib', 'pa', true, true);
  assert.equal(p.state, 'machine'); assert.ok(/[਀-੿]/.test(p.text)); assert.equal(flagged(p).note, 'machine suggestion');
  // Switch off: as it came, either way.
  assert.deepEqual(shownTitle(map, 'track', 'a1', 'Tati Vao', 'pa', false, true), { text: 'Tati Vao', state: 'english' });
  // Search still finds the item by its machine spelling (nothing is shown by that).
  assert.ok(titleMatches(EMPTY_MAP, 'album', 'x', 'Anand Sahib', suggest('Anand', 'pa'), true));
});
test('only an answer that says machine: true lets the app show suggestions; the hook uses shownTitle for tt and flag', () => {
  assert.equal(showsMachine({ format: 'x', entries: {}, machine: true }), true);
  for (const j of [{ format: 'x', entries: {} }, { machine: 'true' }, { machine: 1 }, null, undefined, 'machine']) assert.equal(showsMachine(j), false);
  const hook = readFileSync(new URL('./useTitles.ts', import.meta.url), 'utf8');
  assert.ok(/machine: showsMachine\(j\)/.test(hook), 'the hook reads machine from the answer');
  assert.ok(/const tt = useCallback\([^\n]*shownTitle\(/.test(hook) && /const flag = useCallback\([^\n]*shownTitle\(/.test(hook), 'tt and flag go through shownTitle');
  assert.ok(!/titleFor\(/.test(hook), 'the hook never shows titleFor directly');
});
test('every kind the dashboard offers is shown by a screen, in the face for its script', () => {
  const T = createRequire(import.meta.url)('../../backend/titles.js');
  assert.deepEqual(T.SHOWN_KINDS, ['track', 'album', 'ragi']);
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  const screens = ['src/library/components.tsx', 'src/listen/NowPlaying.tsx', 'src/listen/MiniPlayer.tsx', 'app/library/artists.tsx', 'app/library/artist.tsx', 'app/library/album.tsx'].map(src).join('\n');
  for (const k of T.SHOWN_KINDS) assert.ok(new RegExp(`tt\\('${k}'`).test(screens), `a screen shows the ${k} title`);
  const artist = src('app/library/artist.tsx'), album = src('app/library/album.tsx');
  assert.ok(artist.includes("typo('title', shownName)") && artist.includes("typo('bodyStrong', albumName(a.name))"), 'the ragi page: its name and the album rows take the Gurmukhi or Hindi line height');
  assert.ok(album.includes("typo('title', albumName)") && album.includes("typo('label', byLine)"), 'the album page: its name and the ragi line take the Gurmukhi or Hindi line height');
  assert.ok(!/style=\{\[type\.title[^\n]*\{(shownName|albumName)\}/.test(artist + album), 'no typed title in a fixed English style');
  // The dashboard is sent only those kinds, and a new title of another kind is refused (clearing an old one is not).
  const server = src('backend/server.js');
  assert.ok(server.includes('kinds: titles.SHOWN_KINDS') && server.includes('titles.ownerChange(titleMap(), change)'), 'the dashboard offers and saves only the kinds the app shows');
  const empty = T.cleanMap({});
  assert.throws(() => T.ownerChange(empty, { kind: 'folder', id: 'Nitnem', pa: 'ਨਿਤਨੇਮ' }), (e) => e.field === 'kind');
  assert.throws(() => T.ownerChange(empty, { kind: 'raag', id: 'Asa', hi: 'आसा' }), (e) => e.field === 'kind');
  assert.deepEqual(T.ownerChange(empty, { kind: 'album', id: 'Nitnem', pa: 'ਨਿਤਨੇਮ' }).entries, { 'album:Nitnem': { pa: 'ਨਿਤਨੇਮ' } });
  const old = T.cleanMap({ entries: { 'folder:Nitnem': { pa: 'ਨਿਤਨੇਮ' } } });
  assert.deepEqual(T.ownerChange(old, { kind: 'folder', id: 'Nitnem', pa: '' }).entries, {}, 'an old title of a kind not shown can still be cleared');
});
console.log(`${n} passed`);
