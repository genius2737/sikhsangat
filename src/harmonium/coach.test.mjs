// Tests for the Learn Harmonium coach (src/harmonium/coach.ts). Run: npm run test:harmonium-coach
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CHEER_PA, Collector, EMPTY_MISSES, HOLD, IN_TUNE, START_LISTENING, WINDOW, centsOff, cheer, coachMiss, detectPitch, drillTargets,
  finishWords, harmoniumScore, hzOfKey, judgePitch, listenStep, logFixed, logMiss, logStepClean, missLabel, missedList, nearestNote, noteName, parseMisses,
  toMono, tutorLine, whereFrom, wrongKeyHint,
} from './coach.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const RATE = 24000;
// A reed-like tone: the note plus a few overtones, like a harmonium or a voice.
const tone = (hz, rate = RATE, len = WINDOW, amp = 0.3, partials = [1, 0.5, 0.3, 0.2]) => {
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) partials.forEach((a, h) => { out[i] += amp * a * Math.sin((2 * Math.PI * hz * (h + 1) * i) / rate); });
  return out;
};
const cents = (a, b) => 1200 * Math.log2(a / b);

// ---------- the pitch ----------
test('finds the note of a pure tone and of a reed-like tone within 10 cents, low to high', () => {
  for (const hz of [98, 130.81, 220, 261.63, 440, 523.25, 880]) {
    const pure = detectPitch(tone(hz, RATE, WINDOW, 0.3, [1]), RATE);
    const reed = detectPitch(tone(hz), RATE);
    assert.ok(pure && Math.abs(cents(pure.hz, hz)) < 10, `pure ${hz}: ${pure?.hz}`);
    assert.ok(reed && Math.abs(cents(reed.hz, hz)) < 10, `reed ${hz}: ${reed?.hz}`);
    assert.ok(reed.clarity > 0.8);
  }
});
test('silence, a whisper and noise give no note (never a made-up answer)', () => {
  assert.equal(detectPitch(new Float32Array(WINDOW), RATE), null);
  assert.equal(detectPitch(tone(220, RATE, WINDOW, 0.002), RATE), null);
  let seed = 7;
  const noise = Float32Array.from({ length: WINDOW }, () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - 0.5) * 0.6; });
  assert.equal(detectPitch(noise, RATE), null);
  assert.equal(detectPitch(new Float32Array(10), RATE), null);
  assert.equal(detectPitch(tone(220), 0), null);
});
test('microphone buffers: float32 and int16, stereo keeps the first channel', () => {
  const f = new Float32Array([0.5, -0.5, 0.25, 1]);
  assert.deepEqual([...toMono(f.buffer, 1, 'float32')], [0.5, -0.5, 0.25, 1]);
  assert.deepEqual([...toMono(f.buffer, 2, 'float32')], [0.5, 0.25]);
  const i16 = new Int16Array([16384, -32768]);
  assert.deepEqual([...toMono(i16.buffer, 1, 'int16')], [0.5, -1]);
});
test('the collector halves 48 kHz, waits for a full window, then gives one about ten times a second', () => {
  const c = new Collector(1024);
  const chunk = tone(440, 48000, 1024);
  const out = [];
  for (let i = 0; i < 12; i++) { const w = c.push(chunk, 48000); if (w) out.push(w); }
  assert.equal(c.rate, 24000);
  assert.equal(out.length, 5); // 512 halved samples a chunk: the first full window after 4 chunks, then one every 2
  assert.equal(out[0].length, WINDOW);
  const p = detectPitch(out[2], c.rate);
  assert.ok(p && Math.abs(cents(p.hz, 440)) < 15, String(p?.hz));
});

// ---------- comparing with the target ----------
test('the target follows the Sa selector: middle Sa is C4 when Sa is C, D4 when Sa is D', () => {
  assert.ok(Math.abs(hzOfKey(12, 0) - 261.63) < 0.01);
  assert.ok(Math.abs(hzOfKey(12, 2) - 293.66) < 0.01);
  assert.ok(Math.abs(hzOfKey(21, 0) - 440) < 1e-9);
});
test('right, a bit low, a bit high; the same note an octave away also counts', () => {
  const re = hzOfKey(14, 0);
  assert.equal(judgePitch(re, 14, 0).kind, 'right');
  assert.match(judgePitch(re, 14, 0).words, /Correct! That is Re/);
  assert.equal(judgePitch(re / 2, 14, 0).kind, 'right'); // a man singing an octave below
  assert.equal(judgePitch(re * 2, 14, 0).kind, 'right');
  const flat = re * 2 ** (-(IN_TUNE + 10) / 1200), sharp = re * 2 ** ((IN_TUNE + 10) / 1200);
  assert.equal(judgePitch(flat, 14, 0).kind, 'low');
  assert.match(judgePitch(flat, 14, 0).words, /A bit low\. Move up a little to reach Re/);
  assert.equal(judgePitch(sharp, 14, 0).kind, 'high');
  assert.match(judgePitch(sharp, 14, 0).words, /A bit high\. Move down a little/);
  assert.ok(Math.abs(centsOff(re * 2 ** (20 / 1200), 14, 0) - 20) < 0.5);
});
test('a whole note away names the note heard and which way to go', () => {
  const v = judgePitch(hzOfKey(16, 0), 14, 0); // Ga sung, Re wanted
  assert.equal(v.kind, 'high');
  assert.equal(v.heard, 16);
  assert.match(v.words, /Too high: that sounds like Ga\. Move down to Re, just next to it\. On the keys, Re is to the left/);
  const w = judgePitch(hzOfKey(12, 0), 19, 0); // Sa sung, Pa wanted: folded to the nearest octave, Sa is 5 below Pa
  assert.equal(w.kind, 'low');
  assert.match(w.words, /sounds like Sa\. Move up to Pa\. On the keys, Pa is to the right/);
  assert.equal(judgePitch(hzOfKey(14, 3), 14, 3).kind, 'right'); // other Sa: still right
});
test('free play names the nearest note for the chosen Sa', () => {
  assert.deepEqual(nearestNote(hzOfKey(16, 0), 0), { key: 16, cents: 0 });
  assert.deepEqual(nearestNote(hzOfKey(16, 2) * 2 ** (20 / 1200), 2), { key: 16, cents: 20 });
  assert.equal(noteName(16), 'Ga');
  assert.equal(noteName(13), 'komal Re');
  assert.equal(noteName(18), 'tivra Ma');
});
test('Listen to me counts a note only when it is held steady; one quiet moment is forgiven', () => {
  const right = { kind: 'right', cents: 0, heard: 14, words: '' }, low = { kind: 'low', cents: -60, heard: 14, words: '' };
  let l = START_LISTENING, accepted = 0;
  for (let i = 0; i < HOLD; i++) { const r = listenStep(l, right); l = r.next; if (r.accept) accepted++; }
  assert.equal(accepted, 1);
  l = START_LISTENING;
  for (let i = 0; i < HOLD - 1; i++) l = listenStep(l, right).next;
  l = listenStep(l, null).next; // one breath
  assert.equal(listenStep(l, right).accept, true);
  l = START_LISTENING;
  for (let i = 0; i < HOLD - 1; i++) l = listenStep(l, right).next;
  l = listenStep(l, low).next;
  assert.deepEqual(l, START_LISTENING);
  l = listenStep(listenStep(listenStep(START_LISTENING, right).next, null).next, null).next;
  assert.deepEqual(l, START_LISTENING);
});

// ---------- the coach ----------
test('a wrong key gets a specific, kind hint that says where the next note is', () => {
  assert.equal(wrongKeyHint(14, 16), 'You pressed Ga. The next note is Re, the white key just left of Ga.');
  assert.equal(wrongKeyHint(16, 14), 'You pressed Re. The next note is Ga, the white key just right of Re.');
  assert.equal(whereFrom(12, 16), 'two white keys to the left of Ga');
  assert.equal(whereFrom(19, 12), 'four white keys to the right of Sa');
  assert.equal(whereFrom(16, 15), 'the white key just right of komal Ga');
  assert.equal(whereFrom(15, 16), 'the black key just left of Ga');
  assert.equal(whereFrom(15, 12), 'the black key between Re and Ga, to the right');
  assert.equal(whereFrom(26, 14), 'the same note in the high octave, further to the right');
  assert.equal(whereFrom(14, 14), 'the same key');
  for (let w = 0; w < 37; w++) for (const g of [0, 12, 13, 16, 30, 36]) if (w !== g) assert.doesNotMatch(wrongKeyHint(w, g), /wrong|bad|fail/i);
});
test('help grows with misses on the same note: hint, then bright key and slow replay, then Show me', () => {
  const one = coachMiss(14, 16, 1), two = coachMiss(14, 16, 2), three = coachMiss(14, 16, 3), five = coachMiss(14, 16, 5);
  assert.deepEqual([one.highlight, one.replaySlow, one.showMe], [false, false, false]);
  assert.deepEqual([two.highlight, two.replaySlow, two.showMe], [true, true, false]);
  assert.deepEqual([three.highlight, three.replaySlow, three.showMe], [true, false, true]);
  assert.equal(five.showMe, true);
  assert.match(one.hint, /^You pressed Ga\. The next note is Re/);
  assert.match(two.hint, /slowly/);
  assert.match(three.hint, /Show me/);
});
test('short encouragement that changes, and a kind finish however many slips', () => {
  assert.notEqual(cheer(0, 0), cheer(0, 1));
  assert.notEqual(cheer(2, 0), cheer(0, 0));
  assert.ok(cheer(1, -3).length > 0);
  assert.match(finishWords(0), /first time/);
  for (const m of [0, 2, 9]) assert.doesNotMatch(finishWords(m), /wrong|fail|bad/i);
  assert.equal(CHEER_PA.review, 'needs review');
});

// ---------- Practice what I missed ----------
test('misses are counted per note and per step, and a practised note comes off the list', () => {
  let log = EMPTY_MISSES;
  log = logMiss(log, 14, 'h3-a');
  log = logMiss(log, 14, 'h3-a');
  log = logMiss(log, 16, null);
  log = logMiss(log, 99, 'x'); // not a key: ignored
  assert.deepEqual(log.notes, { 14: 2, 16: 1 });
  assert.deepEqual(log.steps, { 'h3-a': 2 });
  assert.deepEqual(missedList(log).notes, [{ key: 14, count: 2 }, { key: 16, count: 1 }]);
  log = logFixed(log, 16);
  assert.deepEqual(log.notes, { 14: 2 });
  log = logFixed(logFixed(log, 14), 14);
  assert.deepEqual(log.notes, {});
  assert.equal(logFixed(log, 20), log);
  log = logStepClean(log, 'h3-a');
  assert.deepEqual(log.steps, {});
  assert.equal(EMPTY_MISSES.notes[14], undefined, 'the empty log is never changed');
});
test('the practice round: top notes twice each, never the same key twice in a row', () => {
  let log = EMPTY_MISSES;
  for (const [k, c] of [[14, 3], [16, 1], [19, 2], [12, 5], [21, 1], [23, 1]]) for (let i = 0; i < c; i++) log = logMiss(log, k);
  const d = drillTargets(log);
  assert.deepEqual(d, [12, 14, 19, 16, 21, 12, 14, 19, 16, 21]);
  for (let i = 1; i < d.length; i++) assert.notEqual(d[i], d[i - 1]);
  assert.deepEqual(drillTargets(logMiss(EMPTY_MISSES, 14)), [14, 14]);
  assert.deepEqual(drillTargets(EMPTY_MISSES), []);
  assert.equal(missLabel(14, 3), 'Re (middle octave), missed 3 times');
  assert.equal(missLabel(2, 1), 'Re (low octave), missed once');
});
test('saved misses of any shape are read safely', () => {
  assert.deepEqual(parseMisses(null), EMPTY_MISSES);
  assert.deepEqual(parseMisses('nope'), EMPTY_MISSES);
  assert.deepEqual(parseMisses('[1]'), EMPTY_MISSES);
  const p = parseMisses(JSON.stringify({ notes: { 14: 3, 40: 2, x: 1, 16: -1, 12: 1.5, 19: 1000 }, steps: { 'h1-a': 2, '': 4, [('a').repeat(41)]: 1 } }));
  assert.deepEqual(p, { v: 1, notes: { 14: 3, 19: 99 }, steps: { 'h1-a': 2 } });
  const back = parseMisses(JSON.stringify(logMiss(EMPTY_MISSES, 7, 's')));
  assert.deepEqual(back, { v: 1, notes: { 7: 1 }, steps: { s: 1 } });
});

// ---------- on-device and optional ----------
test('the coach and microphone code never use the network, an AI service or save sound', () => {
  for (const f of ['coach.ts', 'mic.ts', 'mic.web.ts', 'coachUi.tsx']) {
    const src = readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /fetch\(|XMLHttpRequest|WebSocket|https?:\/\/|AsyncStorage\.setItem\([^)]*audio|createAudioRecorder|useAudioRecorder/, f);
  }
  const web = readFileSync(new URL('./mic.web.ts', import.meta.url), 'utf8');
  assert.match(web, /typeof navigator|mediaDevices/, 'the web preview checks the microphone exists before using it');
});

test('the harmonium score is right presses out of all presses, and says it is the playing only', () => {
  assert.equal(harmoniumScore(10, 0).score, 100);
  assert.equal(harmoniumScore(12, 2).score, 86);
  assert.equal(harmoniumScore(1, 3).score, 25);
  assert.equal(harmoniumScore(0, 0).score, null);
  assert.equal(harmoniumScore(-3, 2).score, null);
  assert.match(harmoniumScore(12, 2).words, /^Harmonium score: 86 \/ 100 \(12 notes, 2 slips\)\. Your playing only; singing is scored on its own\.$/);
  assert.match(harmoniumScore(1, 1).words, /1 note, 1 slip/);
});

test('tutor line: next key, right, wrong, nothing lit', () => {
  assert.equal(tutorLine(null, null).ok, true);
  assert.ok(tutorLine(16, null).say.startsWith("Press Ga (middle octave)"));
  assert.equal(tutorLine(16, null).ok, false);
  assert.deepEqual(tutorLine(16, 16), { say: 'Ga: right. Well done.', ok: true });
  assert.equal(tutorLine(16, 12).say, wrongKeyHint(16, 12));
  assert.equal(tutorLine(16, 12).ok, false);
});

console.log(`\n${n} coach tests passed`);
