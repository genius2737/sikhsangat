// Which recordings go with what is being read (src/readaudio). Run: node src/readaudio/logic.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as A from './logic.ts';
import { ANG_AUDIO, BANI_LINKS, DASAM_AUDIO } from './links.ts';
import { READ_AUDIO_TEXT, rat } from './text.ts';
import { matchVerses, parseWords, readerWord, timeOfVerse } from '../library/wordsync.ts';
import { cleanTracks, onServer } from '../sehajpaath/logic.ts';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const { matchTitle } = createRequire(import.meta.url)('../../backend/baniaudio.js');
const rows = JSON.parse(read('../data/seed/paath_links.json'));
const known = new Map(rows.map((r) => [r.id, r]));
const banis = JSON.parse(read('../search/banis.json')).banis;
const SEHAJ = cleanTracks(JSON.parse(read('../data/seed/sehaj_mehnga.json')));
const tests = [];
const test = (n, f) => tests.push([n, f]);
const verses = (...angs) => angs.map((ang) => ({ ang }));

test('every recording named here is in the Paath list and is shown', () => {
  for (const id of [...Object.values(BANI_LINKS).flat(), ...ANG_AUDIO.flatMap((r) => r.ids ?? []), ...DASAM_AUDIO]) {
    assert.ok(known.has(id), `missing: ${id}`);
    assert.equal(known.get(id).status, 'shown', id);
    assert.match(known.get(id).url, /^https:\/\//, id);
  }
});

// Sangrand shows one month of Barah Maha: the length of the whole bani's recording says nothing about the place in it.
test('a page with a part of the bani does not follow a recording of the whole bani by its length', () => {
  const whole = { timed: false, follow: true };
  assert.equal(A.followsByLength(whole, { baniId: 27 }), true);
  assert.equal(A.followsByLength(whole, { baniId: 27, part: true }), false);
  assert.equal(A.followsByLength({ timed: false, follow: false }, { baniId: 27 }), false); assert.equal(A.followsByLength(null, {}), false);
  assert.match(read('../../app/sangrand.tsx'), /baniId: BARAH_MAHA_BANI, granth: 'G', part: true/);
});
test('"no recording yet" waits for the server\'s answer about Sehaj Paath, and a pothi shabad with a kirtan leaves the mini player alone', () => {
  assert.match(read('../library/ReaderAudio.tsx'), /asked === 'ready' && !!whole\.length/);
  assert.match(read('../../app/pothi/shabad.tsx'), /useReaderAudio\(pa\.track \|\| !pa\.known \? NO_PLACE : place, aids\)/);
});

// Jaitsri Ki Vaar runs to the end of Raag Jaitsri (Ang 710); Basant Ki Vaar is on Ang 1193 alone, and the bani of the Bhagats follows it.
test('the two Vaars that were on the wrong Angs', () => {
  const at = (name) => { const r = ANG_AUDIO.find((x) => x.name === name); return [r.first, r.last]; };
  assert.deepEqual(at('Jaitsri Ki Vaar'), [705, 710]);
  assert.deepEqual(at('Basant Ki Vaar'), [1193, 1193]);
});

test('a recording stands under a bani only when its own title names that bani', () => {
  // Titles the server's own rule (backend/baniaudio.js matchTitle) does not read, each with the words that name the bani.
  const BY_NAME = { 27: /^Baareh Maah Maajh$/, 33: /^Bavan Akhri$/, 34: /^Sidh Gosh?t$/, 35: /^Dakhn?h?i O[an]kaa?r$|^Dakhnhi Oankar$/, 38: /^Raa?gmala\b/, 77: /^Salok Bhagat Kabir Ji$/, 96: /^Jaitsri Ki Vaari$/, 104: /^Basant Ki Vaar\b/ };
  const seen = new Set();
  for (const [bani, ids] of Object.entries(BANI_LINKS)) {
    assert.ok(banis.some((b) => b.id === Number(bani)), `BaniDB lists bani ${bani}`);
    for (const id of ids) {
      assert.ok(!seen.has(id), `${id} is under one bani only`); seen.add(id);
      const title = known.get(id).title, m = matchTitle(title);
      if (BY_NAME[bani]) { assert.match(title, BY_NAME[bani], id); assert.equal(m, null, `${title}: the server's rule reads it now, so take it out of this list`); }
      else assert.equal(m?.baniId, Number(bani), `${title} (${id})`);
    }
  }
  // Every row whose title the server's rule reads is used, so a bani never lacks one we list.
  for (const r of rows) { const m = matchTitle(r.title); if (m) assert.ok(BANI_LINKS[m.baniId]?.includes(r.id), `${r.title} belongs under bani ${m.baniId}`); }
  // Titles that do not say which text they are never stand under a bani (the owner's rule for Chandi Di Vaar among them).
  for (const r of rows) if (/^(Shabad Haz\w+( \(.*)?|Sawaiyae|Shudha Sawaiyai|Tetee Savaiyai|Ramkali (Ki|Di) Vaar|Chandi Di Vaar|Nitnem.*|Nitnam.*)$/i.test(r.title) && !/10/.test(r.title)) assert.ok(!seen.has(r.id), r.title);
});

test('ranges are inside the 1430 Angs and in order, each with a bani or its own rows', () => {
  for (const r of ANG_AUDIO) { assert.ok(r.first >= 1 && r.last <= 1430 && r.first <= r.last, r.name); assert.ok(r.bani ? BANI_LINKS[r.bani] : r.ids.length, r.name); }
});

test('official pages: by bani, by Ang, whole Dasam banis said to be that, and nothing for any other text', () => {
  assert.deepEqual(A.linksFor({ baniId: 2, granth: 'G' }), { ids: BANI_LINKS[2], whole: false });
  assert.deepEqual(A.linksFor({ granth: 'G', ang: 300 }), { ids: [], whole: false });
  assert.deepEqual(A.linksFor({ granth: 'G', ang: 270 }).ids, BANI_LINKS[31]);
  const both = A.linksFor({ granth: 'G', ang: 938 }).ids; // Dakhni Oankar ends and Sidh Gosht begins here
  assert.ok(both.includes('paath-sikhlive-sidh-gosht') && both.includes('paath-sikhlive-dakhni-onkar'));
  assert.deepEqual(A.linksFor({ granth: 'D', ang: 1390 }), { ids: DASAM_AUDIO, whole: true }, 'Zafarnama: no page of its own, so the whole ones, named as whole');
  assert.equal(A.linksFor({ baniId: 4, granth: 'D' }).whole, false, 'Jaap Sahib has its own');
  assert.equal(A.linksFor({ baniId: 13, granth: 'D' }).whole, true);
  for (const granth of ['B', 'S', 'N', 'R', null]) assert.deepEqual(A.linksFor({ granth, ang: 1 }), { ids: [], whole: false });
  assert.deepEqual(A.linksFor({ baniId: 99, granth: 'G' }), { ids: [], whole: false }, 'Ramkali ki Vaar: three of them, and the title does not say which');
});

test('the Angs of a text: only of Sri Guru Granth Sahib, and only one that reads on without a gap', () => {
  assert.deepEqual(A.angSpan(verses(133, 133, 134, 135, 136), 'G'), [133, 136]);
  assert.deepEqual(A.angSpan(verses(undefined, 1, 1, 2), 'G'), [1, 2]);
  assert.equal(A.angSpan(verses(133, 135), 'G'), null, 'a gap');
  assert.equal(A.angSpan(verses(200, 100), 'G'), null, 'gathered from many places');
  assert.equal(A.angSpan(verses(1389), 'D'), null, 'a Dasam page number is not an Ang');
  assert.equal(A.angSpan(verses(5), null), null);
  assert.equal(A.angSpan(verses(1431), 'G'), null);
  assert.equal(A.angSpan(null, 'G'), null);
});

test('Sehaj Paath: the recordings that read the page, the one it begins in first, and only those the server has', () => {
  const all = SEHAJ.map((t) => t.no), at = (span, have = all) => A.sehajFor(onServer(SEHAJ, have), span);
  for (let ang = 1; ang <= 1430; ang++) assert.ok(at([ang, ang]).length, `Ang ${ang} is read`);
  const s = at([133, 136]);
  assert.ok(s[0].angFrom <= 133 && s[0].angTo >= 133);
  assert.ok(s.every((t) => t.angFrom <= 136 && t.angTo >= 133));
  assert.deepEqual(at([133, 136], []), []); assert.deepEqual(at([133, 136], null), []); assert.deepEqual(at(null), []);
  const t = A.sehajTrack('https://our.example', s[0]);
  assert.equal(A.trackKey(t), t.item.key); assert.match(t.item.key, /^sehaj:mehnga-\d{3}$/);
  assert.equal(A.sehajTrack('', s[0]), null, 'no server, no recording');
  assert.equal(A.trackKey({ id: 'abc' }), 'library:abc');
});

// Placeholder words, not Gurbani: Ang 10 line 1 and 2, Ang 11 line 1 and 2, one second a word.
const words = () => parseWords({ sequence: [[10, 1, 'ਕ ਖ'], [10, 2, 'ਗ ਘ'], [11, 1, 'ਚ ਛ'], [11, 2, 'ਜ ਝ']].map(([ang, line, w], i) => ({ ang, line, words: w.split(' ').map((x, k) => ({ w: x, start: i * 10 + k, end: i * 10 + k + 1, sung: true })) })), id: 'mehnga-001' }, 'mehnga-001');
test('a page inside a longer recording: only its own Angs\' lines are used, it starts there, and nothing lights elsewhere', () => {
  const tm = words(); assert.ok(tm);
  const page = [{ gurmukhi: 'ਚ ਛ', ang: 11, line: 1 }, { gurmukhi: 'ਜ ਝ', ang: 11, line: 2 }];
  const cut = A.timingsOf(tm, [11, 11]);
  assert.equal(cut.lines.length, 2);
  const m = matchVerses(cut, page, null);
  assert.equal(m.matched, 2);
  assert.equal(timeOfVerse(cut, m, 0), 20);
  assert.deepEqual(readerWord(cut, m, 21.5), [0, 1]);
  assert.deepEqual(readerWord(cut, m, 30.5), [1, 0]);
  const at = A.pageTimes(cut, m.verseOf);
  assert.deepEqual(at, [20, 32]);
  assert.ok(A.onPage(at, 20) && A.onPage(at, 33) && !A.onPage(at, 5) && !A.onPage(at, 40));
  assert.equal(A.timingsOf(tm, [12, 12]), null);
  assert.equal(A.pageTimes(cut, [-1, -1]), null, 'no line of the page found: its place is not known');
});

test('a gutka plays on, bani after bani: the same reciter where there is one, a bani with none passed over', () => {
  const t = (id, artist, more) => ({ id, artist, title: id, ...more });
  const by = { 2: [t('a', 'One'), t('b', 'Two')], 4: [t('part', 'Two', { follow: false }), t('c', 'One'), t('d', ' two ')], 9: [t('e', 'Three', { follow: false }), t('f', 'Three')], 10: [], 21: [t('g', 'Four', { follow: false })] };
  const q = A.gutkaQueue([2, 4, 6, 9, 10, 21], by, 2, by[2][1]);
  assert.deepEqual(q.map((x) => [x.baniId, x.track.id]), [[2, 'b'], [4, 'd'], [9, 'f'], [21, 'g']]);
  assert.deepEqual(A.gutkaQueue([4, 9], by, 2, by[2][0]).map((x) => x.baniId), [2, 4, 9], 'the bani on the page is always in it');
  assert.equal(A.nextWithAudio([2, 4, 6, 9], by, 4), 9); assert.equal(A.nextWithAudio([2, 4], by, 4), null);
  assert.equal(A.baniOfTrack([2, 4], by, 'library:d'), 4); assert.equal(A.baniOfTrack([2, 4], by, 'sehaj:mehnga-001'), null);
  assert.deepEqual(A.gutkaIds('2,4,4,x,0,9'), [2, 4, 9]); assert.deepEqual(A.gutkaIds(['2,4']), [2, 4]);
  assert.deepEqual(A.gutkaIds('2'), []); assert.deepEqual(A.gutkaIds(undefined), []);
  assert.deepEqual(A.gutkaParam([2, 4]), { gutka: '2,4' }); assert.deepEqual(A.gutkaParam([2]), {}); assert.deepEqual(A.gutkaParam(undefined), {});
});

test('words in three languages, without a long dash', () => {
  for (const [k, v] of Object.entries(READ_AUDIO_TEXT)) for (const l of ['en', 'pa', 'hi']) { assert.ok(v[l]?.trim(), `${k}.${l}`); assert.doesNotMatch(v[l], /[\u2014\u2013]/, `${k}.${l}`); }
  assert.equal(rat('then', 'en', { name: 'Jaap Sahib' }), 'Next in this gutka: Jaap Sahib');
});

test('every reading screen uses this one rule', () => {
  const reader = read('../Reader.tsx');
  assert.match(reader, /useReaderAudio\(place, verses\)/); assert.match(reader, /<Recordings place=\{place\} plays=\{audio\.tracks\.length\} known=\{audio\.known\} \/>/);
  assert.match(read('../../app/sggs.tsx'), /place=\{\{ granth: 'G', ang \}\}/);
  assert.match(read('../../app/granths/read.tsx'), /granth: target\.src, ang: target\.n/);
  assert.match(read('../../app/pothi/shabad.tsx'), /<Recordings place=\{place\}/);
  for (const f of ['../../app/bani/[id].tsx', '../../app/granths/read.tsx']) assert.match(read(f), /gutka=\{gutka\}/, f);
  for (const f of ['../../app/granths/folder.tsx', '../../app/gutkas/index.tsx', '../gutkas/components.tsx']) assert.match(read(f), /<GutkaList\.Provider value=/, f);
});

test('the table of what has a recording is in step with the rule', async () => {
  const { buildDoc } = await import('../../scripts/audit/bani-recordings.mjs');
  assert.equal(read('../../docs/BANI-RECORDINGS.md').replace(/\r\n/g, '\n'), buildDoc(), 'run node scripts/audit/bani-recordings.mjs');
});

let bad = 0;
for (const [n, f] of tests) { try { await f(); console.log('ok  ', n); } catch (e) { bad++; console.log('FAIL', n, '\n', e.message); } }
if (bad) process.exit(1);
