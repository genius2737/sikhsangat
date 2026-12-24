// Tests for src/harmonium/shabads.ts (feat_harmonium_shabads). Run: npm run test:harmonium-shabads (Node 22.18+)
// The server's notation check and the app's parseSargam must agree on every line, so a line a teacher corrects in the
// dashboard always plays in the app. The lessons here are test numbers, not a real shabad's notes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseSargam } from './logic.ts';
import { CLIP_WAIT_MS, angRange, angText, checkNote, clipTick, lineCount, watchClip, linePieceId, shabadPiece, toShabads, wholePieceId } from './shabads.ts';

const require = createRequire(import.meta.url);
const N = require('../../backend/shabadnotes.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('the server and the app agree on what notation is valid', () => {
  const samples = ["S R G M P D N S'", 'S:2 - _ r g M# d n', "N, S R'", "S'''", 'G#', 'm', '- S', 'S:0', 'S:17', 'S:1.25', 'S:1.333', 'S+G+P | S||', '_', 'X', "S',", 'P:16', ''];
  const letters = ['S', 'R', 'G', 'M', 'P', 'D', 'N', 'r', 'g', 'd', 'n', 'M#', '_', '-', "S'", 'N,', "P''", 'D,,', 'x', 'S:2', 'G:0.5', 'R:0'];
  let seed = 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 400; i++) samples.push(Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => letters[Math.floor(rnd() * letters.length)]).join(' '));
  for (const s of samples) assert.equal(N.checkNotation(s) === '', parseSargam(s).errors.length === 0, `"${s}"`);
});

const lessonRaw = (extra = {}) => ({
  id: 'sh-123', shabad: 123, track: 'abcdef123456', title: 'ਪਹਿਲੀ ਤੁਕ', ragi: 'Bhai Test Ji', raag: { id: 'sorath', en: 'Sorath', pa: 'ਰਾਗੁ ਸੋਰਠਿ' },
  audioUrl: 'https://sikhlive.com/x.mp3', credit: 'Source: SikhLive.com', sa: { pc: 1, name: 'C#', shift: 1 }, bpm: 90, sungBy: 3,
  lines: [
    { line_id: 1, gur: 'ਪਹਿਲੀ ਤੁਕ ॥', ang: 600, rahao: false, notation: 'S R G M:2', start: 10, end: 14, sure: true },
    { line_id: 2, gur: 'ਰਹਾਉ ॥', ang: 601, rahao: true, notation: 'P D P:2', start: 15, end: 19, sure: false },
    { line_id: 3, gur: 'ਤੀਜੀ ਤੁਕ ॥', rahao: false, notation: '', start: null, end: null, sure: false },
  ],
  checked: false, checkedBy: '', checkedOn: '', edited: false, ...extra,
});

test('a lesson from the server is cleaned and kept', () => {
  const [l] = toShabads({ lessons: [lessonRaw()] });
  assert.equal(l.id, 'sh-123');
  assert.equal(l.sa.name, 'C#');
  assert.equal(l.lines.length, 3);
  assert.equal(lineCount(l), 2);
  assert.equal(l.lines[1].rahao, true);
  assert.equal(l.lines[2].notation, '');
  assert.match(checkNote(l), /to be checked by a teacher/);
});
test('anything broken is dropped, not thrown', () => {
  assert.deepEqual(toShabads(null), []);
  assert.deepEqual(toShabads({ lessons: 'x' }), []);
  assert.equal(toShabads({ lessons: [lessonRaw({ id: 'evil' }), lessonRaw({ audioUrl: 'http://x' }), lessonRaw({ track: '../x' })] }).length, 0);
  const [l] = toShabads({ lessons: [lessonRaw({ lines: [{ line_id: 1, gur: 'ਤੁਕ', notation: 'S X', start: 1, end: 2, sure: true }, { line_id: 2, gur: 'ਤੁਕ', notation: 'S', start: 5, end: 2 }] })] });
  assert.equal(l.lines[0].notation, '', 'a line that does not parse has no notes');
  assert.equal(l.lines[1].start, null, 'a line that ends before it starts cannot be heard');
  assert.equal(toShabads({ lessons: [lessonRaw({ lines: [{ line_id: 1, gur: 'ਤੁਕ', notation: '' }] })] }).length, 0, 'a lesson with no notes at all is left out');
  assert.equal(toShabads({ lessons: [lessonRaw(), lessonRaw()] }).length, 1, 'no lesson twice');
});
test('who checked it is said only once it is checked', () => {
  const [l] = toShabads({ lessons: [lessonRaw({ checked: true, checkedBy: 'Giani Ji', checkedOn: '2026-12-20' })] });
  assert.equal(checkNote(l), 'Checked by Giani Ji on 2026-12-20.');
  const [e] = toShabads({ lessons: [lessonRaw({ edited: true })] });
  assert.match(checkNote(e), /corrected in the dashboard\. To be checked by a teacher/);
});
test('each line, and the whole shabad, is a piece the play screen can teach', () => {
  const ls = toShabads({ lessons: [lessonRaw()] });
  const p1 = shabadPiece(ls, linePieceId('sh-123', 1));
  assert.equal(p1.title, 'Line 1');
  assert.equal(p1.parsed.errors.length, 0);
  assert.equal(p1.bpm, 90);
  assert.deepEqual(p1.gur, ['ਪਹਿਲੀ ਤੁਕ ॥']);
  assert.equal(shabadPiece(ls, linePieceId('sh-123', 2)).title, 'Line 2 (rahao)');
  assert.equal(shabadPiece(ls, linePieceId('sh-123', 3)), null, 'a line with no notes is no piece');
  assert.equal(shabadPiece(ls, linePieceId('sh-123', 9)), null);
  const all = shabadPiece(ls, wholePieceId('sh-123'));
  assert.equal(all.parsed.events.filter((e) => e.kind !== 'rest').length, 7);
  assert.equal(all.gur.length, 2);
  assert.equal(shabadPiece(ls, 'shabad:sh-999:1'), null);
  assert.equal(shabadPiece(ls, 'little-bell'), null);
  assert.ok(linePieceId('sh-123456789', 40).length <= 60, 'piece ids fit the saved progress');
});
test('every line the server works out plays in the app', () => {
  // A small made-up recording: three lines, each sung twice, Sa near D.
  const tune = { 1: [0, 2, 4, 5, 4, 2, 0], 2: [7, 9, 7, 5, 4, 2, 0], 3: [4, 5, 7, 12, 11, 9, 7] };
  let t = 1;
  const sequence = [], segments = [];
  for (const id of [2, 1, 2, 3, 2, 1, 3]) {
    const p = tune[id].flatMap((o, k) => Array(k % 3 ? 4 : 8).fill(Math.round((62.1 + o) * 10)));
    sequence.push({ line_id: id, start: t, end: t + p.length / 10, conf: 0.9 }); segments.push({ line_id: id, start: t, end: t + p.length / 10, p });
    t += p.length / 10 + 1;
  }
  const kirtan = { lines: [1, 2, 3].map((id) => ({ id, shabad: 9, ang: 600, line: id, gur: `ਤੁਕ ${id} ॥` })), sequence };
  const pitch = { deployable: 'yes', segments };
  const made = N.makeLessons([{ id: 'abcdef123456', kirtan, pitch, track: { artist: 'X', url: 'https://sikhlive.com/y.mp3', credit: '' }, m: '1' }]);
  assert.equal(made.lessons.length, 1);
  const raw = { lessons: made.lessons.map((l) => ({ ...l, sa: { ...l.sa }, lines: l.lines.map((x) => ({ ...x, sure: x.sure >= 0.6 })) })) };
  const [l] = toShabads(raw);
  assert.equal(l.sa.name, 'D');
  for (let i = 1; i <= 3; i++) assert.ok(shabadPiece([l], linePieceId(l.id, i)), `line ${i} plays`);
  assert.ok(shabadPiece([l], wholePieceId(l.id)), 'the whole shabad plays');
});
test('the Ang of each line comes from the server, and a bad Ang is dropped', () => {
  const [l] = toShabads({ lessons: [lessonRaw()] });
  assert.deepEqual(l.lines.map((x) => x.ang), [600, 601, null]);
  assert.equal(angText(l.lines), 'Angs 600 to 601');
  assert.equal(angText([{ ang: 7 }, { ang: 7 }, { ang: null }]), 'Ang 7');
  assert.equal(angText([{ ang: null }]), '');
  assert.equal(angText([]), '');
  const raw = lessonRaw(); raw.lines[0].ang = 99999; raw.lines[1].ang = 'x';
  assert.deepEqual(toShabads({ lessons: [raw] })[0].lines.map((x) => x.ang), [null, null, null]);
  assert.deepEqual(shabadPiece([l], linePieceId(l.id, 1)).ang, { lo: 600, hi: 600 });
  assert.deepEqual(shabadPiece([l], wholePieceId(l.id)).ang, { lo: 600, hi: 601 });
  // The piece carries the range so the screen can word it in the app language; in English it still reads as before.
  assert.equal(angText([{ ang: shabadPiece([l], linePieceId(l.id, 1)).ang.lo }]), 'Ang 600');
  assert.equal(angText(l.lines.slice(0, 2)), 'Angs 600 to 601');
  assert.equal(angRange([]), null);
});

test('a line that cannot start, or stops part way, is given up and said so; one that sounds ends at its end (M60)', () => {
  const line = { start: 40, end: 46 };
  const run = (clocks, every = 500) => {
    let w = watchClip(0); const acts = [];
    clocks.forEach((c, i) => { const r = clipTick(w, c, line, (i + 1) * every); w = r.watch; acts.push(r.act); });
    return acts;
  };
  // Heard: the old time from before the seek first, then the line, then over.
  const sung = run([0, 40, ...Array.from({ length: 13 }, (_, i) => 40.5 + i * 0.5)]);
  assert.deepEqual(sung.slice(0, 3), ['wait', 'wait', 'heard']);
  assert.equal(sung.indexOf('over'), 13, 'over when the clock reaches the end of the line');
  // Never starts: the clock stands at the line's start, or never leaves 0.
  for (const at of [0, 40]) {
    const dead = run(Array(CLIP_WAIT_MS / 500 + 2).fill(at));
    assert.ok(!dead.includes('heard'));
    assert.equal(dead.at(-1), 'failed');
  }
  // Runs somewhere else in the recording: not this line.
  assert.equal(run(Array.from({ length: 40 }, (_, i) => i * 0.5)).at(-1), 'failed');
  // The internet goes away part way through the line.
  const cut = run([40, 40.5, 41, ...Array(CLIP_WAIT_MS / 500).fill(41)]);
  assert.equal(cut[2], 'heard');
  assert.equal(cut.at(-1), 'failed');
  // An old time past the end (the line played before) does not end the new line.
  assert.equal(run([90, 40, 40.5]).at(-1), 'heard');
  const clip = readFileSync(new URL('clip.ts', import.meta.url), 'utf8');
  assert.match(clip, /act === 'failed'[\s\S]*?setSt\(\{ playing: null, loading: null, failed: w\.key \}\)/);
  assert.doesNotMatch(clip, /player\.play\(\);\s*setSt\(\{ playing/, 'Stop is not shown before the clock moves');
  assert.match(readFileSync(new URL('../../src/harmonium/pages/shabad.tsx', import.meta.url), 'utf8'), /clip\.failed === key \? /);
});

test('the switch is on by default and every screen checks it', () => {
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('src/content.tsx'), /feat_harmonium_shabads: 'on'/);
  assert.match(read('backend/server.js').match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_harmonium_shabads'/);
  assert.match(read('src/harmonium/useShabads.ts'), /on\('harmonium_shabads'\)/);
  assert.match(read('src/harmonium/pages/shabads.tsx'), /on\('harmonium_shabads'\)/);
  assert.match(read('src/harmonium/pages/shabad.tsx'), /checkNote\(l\)/, 'the lesson page says whether a teacher has checked it');
});
console.log(`shabads: ${n} checks passed`);
