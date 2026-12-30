// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): the 143 entries, their Ang ranges, their audio file names and playing.
// Run: npm run test:sehaj-paath (part of backend npm test, so CI runs it). No network, no audio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { LICENCE, TEXT, TIMING, TITLE, TITLE_WORDS, SOURCE_FOLDER, angHref, angLabel, audioUrl, cleanTracks, listenItem, onServer, haveFromError, lengthOf, parseHave, sharedAngs, tracksForAng, wordsId } from './logic.ts';
import { CHROME_TEXT } from '../chrome/strings.ts';
import { parseSaved, isRecording } from '../listen/logic.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const data = JSON.parse(read('../data/seed/sehaj_mehnga.json'));
const tracks = cleanTracks(data);
const pad = (n) => String(n).padStart(4, '0');
const SERVER = 'https://app.example';

test('title, reciter and the licence note naming the source (the folder only with ?debug=1, job 218)', () => {
  assert.equal(TITLE, 'Sehaj Paath - Giani Mehnga Singh');
  assert.equal(data.reciter, 'Giani Mehnga Singh');
  assert.equal(SOURCE_FOLDER, 'GurmatVeechar.com folder Gurbani_Ucharan/Bhai_Mehnga_Singh');
  assert.equal(LICENCE, "Shared with the owner's confirmation; source GurmatVeechar.com");
  assert.equal(data.title, TITLE);
  assert.ok(data.licence.startsWith(LICENCE), 'the seed keeps the full source for the owner; the app shows LICENCE');
  assert.equal(TIMING, 'timing: shown in the player when verified');
});

test('all 143 entries keep their titles and Ang ranges, with an exact file name and no link', () => {
  assert.equal(data.tracks.length, 143);
  assert.equal(tracks.length, 143);
  assert.deepEqual(tracks.map((t) => t.no), Array.from({ length: 143 }, (_, i) => i + 1));
  for (const t of tracks) {
    assert.equal(t.original_name, `SGGS Ang-${pad(t.angFrom)}-${pad(t.angTo)}`);
    // One file is named for Ang 0695 while its entry starts at 696; the file name is kept exactly.
    assert.equal(t.file, t.no === 70 ? 'SGGS Ang-0695-0705.mp3' : `${t.original_name}.mp3`);
    assert.match(t.duration, /^(\d+:)?\d{1,2}:\d{2}$/);
    assert.equal(t.timing, TIMING);
  }
  assert.ok(data.tracks.every((t) => !('page' in t)));
  assert.equal(new Set(tracks.map((t) => t.file)).size, 143);
});

test('no gaps from Ang 1 to 1430', () => {
  assert.equal(new Set(tracks.map((t) => t.original_name)).size, 143);
  assert.equal(tracks[0].angFrom, 1);
  assert.equal(tracks[142].angTo, 1430);
  for (let i = 1; i < tracks.length; i++) {
    const step = tracks[i].angFrom - tracks[i - 1].angTo;
    assert.ok(step === 0 || step === 1, `${tracks[i].original_name} follows ${tracks[i - 1].original_name}`);
  }
  for (let ang = 1; ang <= 1430; ang++) assert.ok(tracksForAng(tracks, ang).length >= 1, `Ang ${ang}`);
});

test('a shared boundary Ang gives both recordings, in order; other Angs give one', () => {
  const names = (a) => tracksForAng(tracks, a).map((t) => t.original_name);
  assert.deepEqual(names(13), ['SGGS Ang-0001-0013']);
  assert.deepEqual(names(22), ['SGGS Ang-0014-0022', 'SGGS Ang-0022-0028']);
  assert.deepEqual(names(1431), []);
  assert.deepEqual(sharedAngs(tracks, tracks[2]), [22, 28]);
});

test('each entry opens the Ang text at the start of its range', () => {
  assert.equal(angHref(tracks[2]), '/sggs?ang=22');
  assert.equal(angLabel(tracks[2]), 'Ang 22 to 28');
  assert.equal(angLabel(tracks[0]), 'Ang 1 to 13', 'M11: not "SGGS Ang-0001-0013"');
  assert.equal(angLabel({ angFrom: 7, angTo: 7 }), 'Ang 7');
});

test('each entry plays inside the app, from our server, as a recording', () => {
  assert.equal(audioUrl(SERVER, tracks[0]), `${SERVER}/api/sehaj/audio/SGGS%20Ang-0001-0013.mp3`);
  for (const t of tracks) {
    const it = listenItem(SERVER, t);
    assert.equal(it.kind, 'sehaj');
    assert.equal(it.title, `Ang ${t.angFrom} to ${t.angTo}`);
    assert.doesNotMatch(it.title + it.artist + it.theme, /SGGS|-0/, 'no file name is shown');
    assert.equal(it.artist, 'Giani Mehnga Singh');
    assert.equal(it.license, LICENCE);
    assert.equal(it.id, wordsId(t));
    assert.equal(decodeURIComponent(it.url.split('/').pop()), t.file);
  }
  assert.equal(wordsId(tracks[2]), 'mehnga-003');
  assert.ok(isRecording('sehaj'));
  const last = { key: 'sehaj:mehnga-001', kind: 'sehaj', title: 'SGGS Ang-0001-0013', subtitle: '', at: 1 };
  assert.equal(parseSaved(JSON.stringify({ last })).last.kind, 'sehaj');
});

test('C3: only the recordings the server says it has are shown; an unknown answer shows none', () => {
  assert.deepEqual(parseHave({ have: [2, 1, 2, 'x', 0, 1.5] }), [2, 1]);
  assert.deepEqual(parseHave({ have: [] }), []);
  for (const bad of [null, undefined, 'x', {}, { have: 'all' }, { error: 'Not found' }]) assert.equal(parseHave(bad), null);
  assert.deepEqual(haveFromError({ status: 404 }), [], 'an older server does not have this answer: none here yet, not "check your connection"');
  for (const e of [{ status: 500 }, new TypeError('offline'), null]) assert.equal(haveFromError(e), null);
  assert.match(read('./have.ts'), /haveFromError\(e\)/);
  assert.deepEqual(onServer(tracks, [3, 1]).map((t) => t.no), [1, 3]);
  assert.deepEqual(onServer(tracks, []), []);
  assert.deepEqual(onServer(tracks, null), [], 'not known yet: nothing that may not play');
  assert.deepEqual(tracksForAng(onServer(tracks, [2]), 22).map((t) => t.no), [2], 'the Ang reader offers only the one that is there');
  const row = read('./components.tsx'), screen = read('../../app/sehaj-paath.tsx'), sggs = read('../../app/sggs.tsx');
  assert.match(row, /onServer\(tracks, have\)\.map\(\(t\) => listenItem/, 'Next never lands on a missing recording');
  assert.match(screen, /const READY = onServer\(tracks, have\)/);
  const bar = read('../library/ReaderAudio.tsx');
  assert.match(bar, /onServer\(whole, have\)/, 'the reader offers only the ones the server has');
  assert.match(bar, /sehajFor\(there, span\)/);
});

test('M11: every word of these screens has its Punjabi and Hindi, and no row shows the file name', () => {
  for (const w of [TITLE_WORDS, ...Object.values(TEXT), 'Ang {from} to {to}']) assert.ok(CHROME_TEXT[w], w);
  assert.doesNotMatch(read('./components.tsx'), /original_name/);
});

test('without a server there is nothing to play', () => {
  assert.equal(audioUrl('', tracks[0]), '');
  assert.equal(listenItem('', tracks[0]), null);
});

test('the six recordings whose speed was corrected say the length of what plays', () => {
  // Read off the live server's own files on 30 Dec 2026, with the switch on.
  assert.deepEqual(tracks.filter((x) => x.corrected).map((x) => [x.no, x.duration, x.corrected]),
    [[28, '35:42', '39:55'], [47, '19:05', '35:08'], [64, '38:34', '34:19'], [136, '50:26', '43:34'], [142, '19:48', '16:29'], [143, '22:22', '15:08']]);
  const t = tracks.find((x) => x.file === 'SGGS Ang-0460-0470.mp3');
  assert.equal(lengthOf(t, false), '19:05');
  assert.equal(lengthOf(t, true), '35:08');
  assert.equal(lengthOf(tracks[0], true), tracks[0].duration);
  assert.match(read('./components.tsx'), /lengthOf\(track, on\('sehaj_speed_fix'\)\)/);
});

test('bad rows are left out', () => {
  assert.deepEqual(cleanTracks(null), []);
  const good = data.tracks[0];
  assert.equal(cleanTracks({ tracks: [good, { ...good }, { ...good, no: 2, original_name: '' }, { ...good, no: 3, original_name: 'x', angTo: 2000 }, { ...good, no: 4, original_name: 'y', file: '../y.mp3' }, { ...good, no: 5, original_name: 'z', file: '' }] }).length, 1);
});

test('wiring: the switch is on, the screens play the rows, and they are no longer reported as Cannot play inside', () => {
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_sehaj'"));
  assert.match(server.match(/const MVP_ON = \[[^\]]*\]/)[0], /'feat_sehaj'/);
  assert.match(read('../content.tsx'), /feat_sehaj: 'on'/);
  assert.match(read('../../app/sehaj-paath.tsx'), /on\('sehaj'\)/);
  assert.match(read('../../app/sehaj-paath.tsx'), /NowPlaying/);
  assert.match(read('./components.tsx'), /playList/);
  assert.match(read('../../app/sggs.tsx'), /place=\{\{ granth: 'G', ang \}\}/, 'the recording of an Ang plays in its reader');
  assert.match(read('../library/SyncedText.tsx'), /'sehaj'/);
  const require = createRequire(import.meta.url);
  const rows = require('../../backend/cannotplay.js').report(() => []).items.filter((i) => i.list === 'sehaj_paath');
  assert.equal(rows.length, 0);
});
