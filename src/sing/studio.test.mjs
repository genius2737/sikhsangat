// Tests for the Sing screen's helpers (src/sing/studio.ts). Timings and notes are made up; the Gurmukhi is one SGGS line.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from './studio.ts';
import { floatTo16, wavOf } from './wav.ts';
import * as W from './words.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const tm = { id: 'abcdef123456', tier: 'unverified', text: 'x', lines: new Map(), sequence: [
  { lineId: 1, start: 20, end: 24 }, { lineId: 2, start: 25, end: 29 }, { lineId: 1, start: 60, end: 64 },
] };
const pts = (secs, note) => Array.from({ length: Math.round(secs * 10) }, () => note);

test('words: closing marks stay on the word before them; weights follow the letters', () => {
  const w = S.splitWords('ਤੂੰ ਸਾਗਰੋ ਰਤਨਾਗਰੋ ਹਉ ਸਾਰ ਨ ਜਾਣਾ ਤੇਰੀ ਰਾਮ ॥');
  assert.equal(w.length, 9);
  assert.equal(w[8], 'ਰਾਮ ॥');
  const wt = S.wordWeights(w);
  assert.ok(wt[2] > wt[5], 'a long word weighs more than a short one');
  assert.ok(wt.every((x) => x >= 1));
});

test('the fill follows the ragi\'s voice, not the clock alone', () => {
  const seg = { lineId: 1, start: 20, end: 24, p: [...pts(1, 600), ...pts(2, 0), ...pts(1, 600)] }; // voice, a 2 s pause, voice
  assert.equal(S.lineProgress(20, 24, seg, 19), 0);
  assert.equal(S.lineProgress(20, 24, seg, 25), 1);
  assert.equal(S.lineProgress(20, 24, seg, 21), 0.5); // half of the voice has been heard after 1 s
  assert.equal(S.lineProgress(20, 24, seg, 22.5), 0.5); // and the fill waits during the pause
  assert.equal(S.lineProgress(20, 24, null, 22), 0.5); // with no tune: the clock
  const l = S.litWords([1, 1, 1, 1], 0.6);
  assert.equal(l.current, 2);
  assert.deepEqual(l.lit, [true, true, true, false]);
  assert.equal(S.litWords([1, 1], 0).current, -1);
  assert.deepEqual(S.litWords([1, 1], 1).lit, [true, true]);
});

test('between lines: countdown 3, 2, 1, and long breaks skipped after the line is heard out', () => {
  assert.equal(S.lineAt(tm, 21), 0);
  assert.equal(S.untilNext(tm, 21), null);
  assert.equal(S.countdown(tm, 18), 2);
  assert.equal(S.countdown(tm, 10), null);
  assert.equal(S.skipTo(tm, 29.5), null, 'the line just ended is heard out first');
  assert.equal(S.skipTo(tm, 31), 57, 'a 31 s break jumps to 3 s before the next line');
  assert.equal(S.skipTo(tm, 24.5), null, 'a 1 s gap is never skipped');
  assert.equal(S.skipTo(tm, 70), null, 'nothing after the last line');
  assert.equal(S.sessionStart(tm), 15);
});

test('the pitch lane: bars per held note, the range, any octave folded in', () => {
  const seg = { lineId: 1, start: 20, end: 21, p: [...pts(0.5, 600), ...pts(0.3, 620), 0, 640] };
  const bars = S.barsOf([seg], 19, 22);
  assert.equal(bars[0].note, 60); assert.equal(bars[1].note, 62);
  assert.ok(Math.abs(bars[0].end - 20.5) < 1e-9);
  const r = S.laneRange(bars);
  assert.ok(r.high - r.low >= 8);
  assert.equal(S.foldInto(72, r.low, r.high), 60);
});

test('a line scored on the tune, in any octave; a rating and a session score', () => {
  const seg = { lineId: 1, start: 20, end: 24, p: pts(4, 600) };
  const heard = [];
  for (let t = 20; t < 24; t += 0.1) heard.push({ t, midi: t < 23 ? 72 : 63 });
  const s = S.scoreLine(tm, seg, 0, heard);
  assert.equal(s.heard, 40);
  assert.ok(Math.abs(s.share - 0.75) < 0.03);
  assert.equal(S.rating(s.share), 'Great');
  assert.equal(S.rating(null), null);
  assert.equal(S.scoreLine(tm, seg, 0, heard.slice(0, 3)).share, null, 'too little heard to say');
  assert.equal(S.sessionScore([s, { occurrence: 1, heard: 0, on: 0, share: null }]), Math.round(s.share * 100));
  assert.equal(S.sessionScore([]), null);
});

test('hearing back: the track makes the same jumps as when the take was sung', () => {
  const jumps = [{ at: 10, to: 57 }];
  assert.equal(S.trackTimeFor(jumps, 15, 5), 20);
  assert.equal(S.trackTimeFor(jumps, 15, 12), 59);
  assert.equal(S.trackTimeFor([], 15, 3), 18);
});

test('a take on a phone is a real WAV file', () => {
  const pcm = floatTo16(new Float32Array([0, 1, -1, 2]));
  assert.deepEqual([...pcm], [0, 32767, -32768, 32767]);
  const w = wavOf([pcm, pcm], 24000);
  assert.equal(w.length, 44 + 16);
  assert.equal(String.fromCharCode(...w.slice(0, 4)), 'RIFF');
  assert.equal(new DataView(w.buffer).getUint32(24, true), 24000);
  assert.equal(new DataView(w.buffer).getUint32(40, true), 16);
});

test('the grade beside the score, and the voice timing on hearing back', () => {
  assert.equal(S.grade(null), null);
  assert.deepEqual([95, 80, 60, 45, 10].map(S.grade), ['S', 'A', 'B', 'C', 'D']);
  assert.equal(S.nudge(0, 0.05), 0.05);
  assert.equal(S.nudge(0.48, 0.05), 0.5);
  assert.equal(S.nudge(-0.5, -0.05), -0.5);
  // The voice moved 0.2 s later: at 5 s into the take the music is at the time 4.8 s of singing showed.
  assert.equal(Math.round(S.trackTimeFor([], 15, 5, 0.2) * 100) / 100, 19.8);
  // Sung at 75% speed: 8 s of singing moved the music 6 s, and a jump then is found again on hearing back.
  assert.equal(S.takeTimeFor([], 15, 21, 0.75), 8);
  const j = [{ at: S.takeTimeFor([], 15, 21, 0.75), to: 60 }];
  assert.equal(S.trackTimeFor(j, 15, 4, 0, 0.75), 18);
  assert.equal(S.trackTimeFor(j, 15, 12, 0, 0.75), 63);
  assert.equal(S.takeTimeFor(j, 15, 63, 0.75), 12);
});

test('phrases: what is really sung, each word bold at its own start, repeats and an opening line included', () => {
  const gur = 'ਤੂੰ ਸਾਗਰੋ ਰਤਨਾਗਰੋ ਰਾਮ ॥';
  const tm = { id: 'x', tier: 'line-level', text: '', lines: new Map([[7, { id: 7, shabad: 1, ang: 1, line: 1, gur }]]), sequence: [{ lineId: 7, start: 10, end: 20 }] };
  const raw = { id: 'x', kind: 'sing-words', version: 2, lines: [{ id: 7, gur }, { id: 99, gur: 'ਹਮ ਮੈਲੇ ਤੁਮ ਊਜਲ ਕਰਤੇ ॥' }], phrases: [
    { line_id: 99, from: 0, words: [{ w: 'ਹਮ', start: 2, end: 2.5 }, { w: 'ਮੈਲੇ', start: 2.6, end: 3.4 }] },
    { line_id: 7, from: 0, words: [{ w: 'ਤੂੰ', start: 10.1, end: 10.6 }, { w: 'ਸਾਗਰੋ', start: 10.7, end: 12 }] },
    { line_id: 7, from: 0, words: [{ w: 'ਤੂੰ', start: 12.5, end: 12.9 }, { w: 'ਸਾਗਰੋ', start: 13, end: 14 }, { w: 'ਰਤਨਾਗਰੋ', start: 14.2, end: 15.5 }] },
    { line_id: 7, from: 2, words: [{ w: 'ਸਾਗਰੋ', start: 16, end: 17 }] }, // not the line's word at that place: left out
  ] };
  const sp = W.parseSingPhrases(raw, 'x');
  assert.equal(sp.phrases.length, 3);
  const st = W.sungTimings(tm, sp);
  assert.deepEqual(st.sequence.map((o) => o.lineId), [99, 7, 7]);
  assert.equal(st.lines.get(99).gur, 'ਹਮ ਮੈਲੇ ਤੁਮ ਊਜਲ ਕਰਤੇ ॥');
  const f = W.phraseFill(sp.phrases[2], 4, 14.3);
  assert.deepEqual(f, { current: 2, lit: [true, true, true, false], sung: [true, true, true, false] });
  assert.deepEqual(W.phraseFill(sp.phrases[1], 4, 10.05).lit, [false, false, false, false]);
  const tune = W.phraseTune(sp, [{ lineId: 7, start: 10, end: 20, p: Array(100).fill(600) }]);
  assert.equal(tune[0], null, 'no tune outside the timed lines');
  assert.equal(tune[1].p[0], 600);
  assert.equal(W.parseSingPhrases({ ...raw, version: 1 }, 'x'), null);
  // A count-in only after a real break, never between phrases on one breath.
  assert.equal(S.countdown(st, 11.9), null);
  assert.equal(S.countdown(st, 8.5), 2);
});

// Audio audit (Dec 2026): the word fill only trusts phrase words that are the words shown at their places.
test('phrases: word-by-word bold only where the phrase words are the shown words, else the tune fill', () => {
  const shown = S.splitWords('ਤੂੰ ਸਾਗਰੋ ਰਤਨਾਗਰੋ ਰਾਮ ॥');
  const p = (from, ws) => ({ lineId: 7, from, start: 1, end: 2, words: ws.map((w, i) => ({ w, start: 1 + i * 0.2, end: 1.1 + i * 0.2 })) });
  assert.equal(W.phraseFits(p(0, ['ਤੂੰ', 'ਸਾਗਰੋ']), shown), true);
  assert.equal(W.phraseFits(p(3, ['ਰਾਮ ॥']), shown), true);
  assert.equal(W.phraseFits(p(3, ['ਰਾਮ ॥']), shown), true, 'a no-break space is a space');
  assert.equal(W.phraseFits(p(1, ['ਤੂੰ']), shown), false, 'another word at that place');
  assert.equal(W.phraseFits(p(3, ['ਰਾਮ ॥', 'ਤੂੰ']), shown), false, 'runs past the shown line');
  assert.equal(W.phraseFits(p(0, ['ਤੂੰ']), []), false, 'nothing shown');
});

test('hearing a take back: the voice stops when the music stops or fails, not while it loads or seeks', () => {
  const stop = (phase, o = {}) => S.takeShouldStop({ voiceStarted: true, phase, sameTrack: true, ...o });
  for (const ph of ['paused', 'error', 'idle']) assert.equal(stop(ph), true, ph);
  for (const ph of ['playing', 'loading', 'buffering']) assert.equal(stop(ph), false, ph);
  assert.equal(stop('playing', { sameTrack: false }), true, 'another recording chosen');
  assert.equal(stop('paused', { voiceStarted: false }), false, 'still waiting for the music to start');
});

test('the phone microphone is stopped again when the screen goes while it is still starting', () => {
  const src = readFileSync(new URL('./SingMic.tsx', import.meta.url), 'utf8');
  assert.match(src, /await stream\.start\(\);[\s\S]{0,300}if \(on\) live\.current\.onStart\?\.\(\); else \{ try \{ stream\.stop\(\); \} catch \{\} \}/);
});

// Owner, 30 Nov 2026: a saved recording carries the app's name. The Sing screen's own Save had none until 30 Dec 2026.
test('a saved take carries the app name, in its name and inside the file, on the web and on a phone', async () => {
  const F = await import('./takeFile.ts'), T = await import('../library/exportTag.ts'), { wavOf } = await import('./wav.ts');
  const at = new Date(2026, 11, 30);
  assert.equal(F.takeFileName('Tu Thakur / Tum Peh: "Ardas"', at), 'Sangat Saathi - Tu Thakur Tum Peh Ardas - my singing - 2026-12-30');
  assert.equal(F.takeFileName('ਗੁਰੂ ਕਾ ਕੀਰਤਨ', at), 'Sangat Saathi - ਗੁਰੂ ਕਾ ਕੀਰਤਨ - my singing - 2026-12-30');
  assert.equal(F.takeFileName('', at), 'Sangat Saathi - Kirtan - my singing - 2026-12-30');
  const plain = wavOf([Int16Array.from([1, -2, 3])], 24000), out = T.tagWav(plain, F.singTags('A Shabad', at));
  const v = new DataView(out.buffer), text = Buffer.from(out).toString('latin1');
  assert.equal(v.getUint32(4, true), out.length - 8, 'the file says its own length');
  assert.deepEqual([...out.subarray(8, 50)], [...plain.subarray(8, 50)], 'the sound is untouched');
  assert.match(text, /LIST[\s\S]{4}INFOINAM/); assert.match(text, /Sangat Saathi/);
  assert.throws(() => T.tagWav(new Uint8Array(50), F.singTags('x', at)));
  for (const f of ['./saveTake.ts', './saveTake.web.ts']) assert.match(readFileSync(new URL(f, import.meta.url), 'utf8'), /takeFileName\(title, at\)[\s\S]*singTags\(title, at\)|singTags\(title, at\)[\s\S]*takeFileName\(title, at\)/, f);
});

test('the phone does not go to sleep while someone sings along', () => {
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.match(read('../../app/sing/[id].tsx'), /export default function Sing\(\) \{\n  useAwakeWhileFocused\('sing'\);/);
  assert.match(read('../../app/kirtan-karaoke.tsx'), /useAwakeWhileFocused\('kirtan-karaoke', !!item && phase === 'playing'\)/);
  assert.match(read('../../app/library/karaoke.tsx'), /useAwakeWhileFocused\('karaoke', playing && phase === 'playing'\)/);
  assert.match(read('../safeKeepAwake.ts'), /if \(!on\) return;/);
});

test('the result: a sung line is shown whole, one line is said as one, and each control is named as what it is', () => {
  const page = readFileSync(new URL('../../app/sing/[id].tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(page, /numberOfLines=\{1\}>\{keepMark/, 'Gurbani is never cut with dots');
  assert.match(page, /scoredLines === 1 \? ct\("On the ragi's tune \{score\}% of the time your voice was heard, over one line\."/);
  assert.match(page, /kind: 'button' \| 'radio' \| 'switch' = 'button'/);
  assert.equal(page.match(/accessibilityRole="radiogroup"/g).length, 7);
});

console.log(`${n} sing studio tests passed`);
