// Tests for src/harmonium/logic.ts. Run: npm run test:harmonium (Node 22.18+)
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { experience } from '../learn/logic.ts';
import { keyStep, webKeyProps, webSlideProps } from './webKeys.ts';
import {
  BLACK_RATIO, DEFAULT_SETTINGS, EMPTY_HARMONIUM, KEY_COUNT, LESSON_CODES, MAX_RECORD_MS, MIDDLE_SA, SA_MAX, SA_MIN, SA_OPTIONS, START_MATCH, TAALS,
  airAfter, beatMs, blackKeyNames, cleanEvents, drawnName, finishTake, markWord, durationMs, feel, isBlack, keyAt, keyLabel, keyName, keyOfOffset, keyboardLayout, lessonDone, lessonOpen,
  lessonProgress, markLesson, matchPassed, midiOf, nextBeat, freeName, offsetText, parseHarmonium, parseRecordings, parseSargam, pieceMessage, press,
  pumpAir, recordPiece, schedule, stepsOf, taalBeats, taalOf, timingWindow, toPressFirst, toExercises, toLessons, toMelodies, westernName,
} from './logic.ts';

const require = createRequire(import.meta.url);
const backend = require('../../backend/harmonium.js');
const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const lessons = toLessons(seed('harmonium_lessons')), exercises = toExercises(seed('harmonium_exercises')), melodies = toMelodies(seed('harmonium_melodies'));
const pieces = [...exercises, ...melodies];
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const T = '2026-10-24';

test('a slide pad on the web: arrow keys move it, Space is one stroke however long it is held, other keys are left alone', () => {
  const got = [], pad = webSlideProps((up) => got.push(up ? 'up' : 'down'), () => got.push('press')), bar = webSlideProps((up) => got.push(up));
  let kept = 0; const e = (key, repeat = false) => ({ key, repeat, preventDefault: () => { kept++; } });
  for (const k of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', ' ', 'Enter']) pad.onKeyDown(e(k));
  pad.onKeyDown(e(' ', true)); pad.onKeyDown(e('Tab')); pad.onKeyDown(e('Home'));
  assert.deepEqual(got, ['up', 'up', 'down', 'down', 'press', 'press']); assert.equal(kept, 7);
  bar.onKeyDown(e(' ')); assert.equal(kept, 7, 'Space still scrolls the page where it does nothing');
  assert.equal(pad.tabIndex, 0, 'the Tab key reaches it');
  assert.equal(pad.style.userSelect, 'none'); assert.equal(pad.style.touchAction, 'pan-y');
});

test('a chord: the keyboard moves to the key still to press', () => {
  assert.deepEqual(toPressFirst([12, 19], []), [12, 19]);
  assert.deepEqual(toPressFirst([12, 19], [12]), [19, 12]);
  assert.match(readFileSync(new URL('./pages/play.tsx', import.meta.url), 'utf8'), /toPressFirst\(steps\[match\.i\]\?\.keys \?\? \[\], match\.got\)/);
});

// ---------- keys, notes and the Sa selector ----------
test('key 0 is low Sa (C3 when Sa is C); middle Sa is key 12; the keyboard has 37 keys', () => {
  assert.equal(KEY_COUNT, 37);
  assert.equal(westernName(midiOf(0, 0)), 'C3');
  assert.equal(westernName(midiOf(MIDDLE_SA, 0)), 'C4');
  assert.equal(westernName(midiOf(36, 0)), 'C6');
  assert.equal(midiOf(MIDDLE_SA, 0), 60);
});
test('Sa shifting moves the sound, never the key: Sa stays on the first white key', () => {
  assert.equal(westernName(midiOf(MIDDLE_SA, 1)), 'C#4');
  assert.equal(westernName(midiOf(MIDDLE_SA, -5)), 'G3');
  assert.equal(westernName(midiOf(MIDDLE_SA, 6)), 'F#4');
  for (const o of SA_OPTIONS) assert.equal(keyLabel(MIDDLE_SA, 'sargam', o.shift).text, 'Sa');
  assert.equal(keyLabel(MIDDLE_SA, 'western', 2).text, 'D4', 'Western names show the pitch that sounds');
  assert.equal(keyLabel(MIDDLE_SA + 7, 'western', 2).text, 'A4', 'Pa sounds a fifth above Sa');
  assert.equal(keyLabel(5, 'none', 0).text, '');
});
test('shift is clamped to the range the bundled sounds cover; every key and shift has a sound file', () => {
  assert.equal(midiOf(0, 99), midiOf(0, SA_MAX));
  assert.equal(midiOf(0, -99), midiOf(0, SA_MIN));
  assert.equal(midiOf(0, 1.5), midiOf(0, 0), 'not a whole number: back to C');
  assert.equal(SA_OPTIONS.length, 12, 'one choice per semitone');
  const map = readFileSync(new URL('./sounds.ts', import.meta.url), 'utf8');
  const low = Number(/NOTE_LOW = (\d+)/.exec(map)[1]), high = Number(/NOTE_HIGH = (\d+)/.exec(map)[1]);
  assert.equal(low, midiOf(0, SA_MIN));
  assert.equal(high, midiOf(KEY_COUNT - 1, SA_MAX));
  for (let m = low; m <= high; m++) {
    const file = /require\('\.\.\/\.\.\/assets\/harmonium\/(\w+\.wav)'\)/.exec(map.split('\n').find((l) => l.trim().startsWith(m + ':')))[1];
    assert.ok(existsSync(new URL(`../../assets/harmonium/${file}`, import.meta.url)), file);
    assert.equal(file.replace('.wav', '').replace('s', '#'), westernName(m));
  }
});
test('sargam labels mark komal and tivra; the octave is named', () => {
  const l = (k) => keyLabel(k, 'sargam', 0);
  assert.deepEqual([l(13), l(14)].map((x) => [x.text, x.komal]), [['Re', true], ['Re', false]]);
  assert.deepEqual([l(17).tivra, l(18).tivra, l(18).text], [false, true, 'Ma']);
  assert.deepEqual([l(0).octave, l(12).octave, l(24).octave, l(36).octave], ['mandra', 'madhya', 'taar', 'ati-taar']);
  assert.equal(keyName(13, 0), 'komal Re, middle octave, sounds C sharp 4');
  assert.equal(keyName(30, 3), 'tivra Ma, high octave, sounds A 5');
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(isBlack), [1, 3, 6, 8, 10]);
});
test('notation offsets map to keys only inside the three octaves', () => {
  assert.equal(keyOfOffset(0), 12);
  assert.equal(keyOfOffset(-12), 0);
  assert.equal(keyOfOffset(24), 36);
  assert.equal(keyOfOffset(-13), null);
  assert.equal(keyOfOffset(25), null);
});

// ---------- key geometry ----------
test('touch to key: black keys on top, white keys below them, nothing outside', () => {
  const L = keyboardLayout(64, 200);
  assert.equal(L.width, 22 * 64, '22 white keys');
  assert.ok(64 * BLACK_RATIO >= 44, 'black keys are at least 44 px wide at the smallest size');
  assert.equal(keyAt(L, 10, 190), 0, 'bottom of the first white key');
  assert.equal(keyAt(L, 64, 50), 1, 'top of the boundary between C and D is the black key');
  assert.equal(keyAt(L, 64, 150), 2, 'below the black key is the white key');
  assert.deepEqual([keyAt(L, 64 * 3 - 1, 50), keyAt(L, 64 * 3, 50)], [4, 5], 'E and F have no black key between them');
  assert.equal(keyAt(L, L.width - 1, 199), 36);
  assert.equal(keyAt(L, -1, 10), null);
  assert.equal(keyAt(L, 10, 201), null);
  assert.equal(keyAt(L, L.width, 10), null);
  for (const r of L.keys) assert.equal(keyAt(L, r.x + r.w / 2, r.black ? r.h / 2 : r.h - 5), r.key, `centre of key ${r.key}`);
});

// ---------- sargam parsing ----------
test('parses notes, komal, tivra, octaves, beats, holds, rests, chords and bars', () => {
  const p = parseSargam("S r G - | M#:2 _ P:0.5 N, S' S'' || S+G+P:2");
  assert.deepEqual(p.errors, []);
  assert.deepEqual(p.events.map((e) => [e.kind, e.offsets.join('+'), e.beats, e.start]), [
    ['note', '0', 1, 0], ['note', '1', 1, 1], ['note', '4', 2, 2], ['note', '6', 2, 4], ['rest', '', 1, 6], ['note', '7', 0.5, 7],
    ['note', '-1', 1, 7.5], ['note', '12', 1, 8.5], ['note', '24', 1, 9.5], ['chord', '0+4+7', 2, 10.5],
  ]);
  assert.equal(p.beats, 12.5);
});
test('bad notation gives a clear message with the note number, and no events', () => {
  const e = (s) => parseSargam(s).errors[0] || '';
  assert.match(e('S m G'), /Note 2 "m".*M for Ma/);
  assert.match(e('S R#'), /only Ma can be tivra/);
  assert.match(e("S''' R"), /outside the three octaves/);
  assert.match(e('S,, R'), /outside/);
  assert.match(e('- S'), /hold \(-\) needs a note/);
  assert.match(e('S:0'), /beats after/);
  assert.match(e('S:x'), /beats after/);
  assert.match(e('S:17'), /beats after/);
  assert.match(e("S',"), /both high/);
  assert.match(e('S X'), /"X" is not a note/);
  assert.match(e(''), /at least one note/);
  assert.match(e('_ _ |'), /at least one note/);
  assert.match(e(Array(601).fill('S').join(' ')), /Too long/);
  assert.deepEqual(parseSargam('S X').events, []);
  assert.deepEqual(parseSargam(null).errors.length, 1);
});
test('offset text is the notation of a note and parses back to the same note', () => {
  for (let o = -12; o <= 24; o++) assert.deepEqual(parseSargam(offsetText(o)).events[0].offsets, [o], `offset ${o}`);
  assert.equal(offsetText(-1), 'N,');
  assert.equal(offsetText(13), "r'");
  assert.equal(offsetText(6), 'M#');
});
test('the dashboard check refuses exactly what the app drops', () => {
  const cases = ['S R G', 'S m', "S'''", '- S', 'S:0', 'S:0.25 R:16', 'S:16.5', '_ _', '', 'S+G+P', 'S+X', 'M# m#', 'n, d, S', 'S | R || G', '_ -', 'S:1:2', 'P,,', "N''", 'S r g M# P d n', Array(601).fill('S').join(' ')];
  for (const c of cases) assert.equal(!!backend.checkNotation(c), parseSargam(c).errors.length > 0, `"${c.slice(0, 30)}"`);
  for (const c of ['S R G -', 'S:0.5 R:0.5 G:3', 'S+G+P:2 _ -']) assert.equal(backend.notation(c).beats, parseSargam(c).beats, c);
});

// ---------- timing ----------
test('melody timing: start and length of every sounding event in ms; rests take time', () => {
  const p = parseSargam('S - R _ G:0.5 P+S\'');
  const s = schedule(p.events, 60);
  assert.deepEqual(s.map((x) => [x.start, x.dur, x.keys.join('+')]), [[0, 2000, '12'], [2000, 1000, '14'], [4000, 500, '16'], [4500, 1000, '19+24']]);
  assert.equal(durationMs(p, 120), 2750);
  assert.equal(beatMs(120), 500);
  assert.equal(beatMs(1000), 60000 / 200, 'tempo is clamped to 200');
});
test('metronome beats come from a fixed start, so a late timer never drifts', () => {
  assert.deepEqual(nextBeat(1000, 60, 1000), { index: 0, at: 1000 });
  assert.deepEqual(nextBeat(1000, 60, 1001), { index: 1, at: 2000 });
  assert.deepEqual(nextBeat(1000, 60, 5999), { index: 5, at: 6000 });
  assert.deepEqual(nextBeat(1000, 60, 500), { index: 0, at: 1000 }, 'before the start: the first beat');
  // 70 a minute is 857.14 ms: the browser's timer fires at 857, a hair before the beat it was set for.
  assert.equal(nextBeat(0, 70, 857, 0).index, 1);
  assert.equal(nextBeat(0, 70, 857, 1).index, 2, 'the beat just struck is not struck again');
});
test('taal clap guide: claps, waves and taps', () => {
  const pick = (id) => taalBeats(taalOf(id)).map((b) => b.action[0]).join('');
  assert.equal(pick('teentaal'), 'cttt' + 'cttt' + 'wttt' + 'cttt');
  assert.equal(pick('keherva'), 'ctttwttt');
  assert.equal(pick('dadra'), 'cttwtt');
  assert.equal(pick('rupak'), 'wttctct');
  assert.ok(TAALS.every((tl) => tl.groups.reduce((a, b) => a + b, 0) === tl.beats && taalBeats(tl)[0].sam));
  assert.equal(taalOf('free'), null);
});

// ---------- play-along ----------
const steps = stepsOf(parseSargam('S R _ G S+G').events);
const playAll = (keys, o, times) => keys.reduce((m, k, i) => press(steps, m, k, times ? times[i] : 0, o), START_MATCH);
test('notes must come in order; a wrong key is a slip, never a failure; rests are skipped', () => {
  let m = press(steps, START_MATCH, 14, 0);
  assert.deepEqual([m.i, m.slips], [0, 1]);
  m = playAll([12, 14, 16, 12, 16]);
  assert.ok(m.done && matchPassed(m, steps));
  m = playAll([12, 40, 14, 3, 16, 12, 16]);
  assert.deepEqual([m.done, m.slips], [true, 2]);
  const after = press(steps, m, 12, 0);
  assert.deepEqual([after.i, after.slips, after.done], [m.i, m.slips, true], 'after the end nothing changes');
});
test('chords: the keys can come together or one after another; a repeat is not a slip', () => {
  let m = playAll([12, 14, 16]);
  m = press(steps, m, 16, 0);
  assert.deepEqual([m.i, m.got, m.done], [3, [16], false]);
  m = press(steps, m, 16, 0);
  assert.deepEqual([m.got, m.slips], [[16], 0]);
  m = press(steps, m, 12, 0);
  assert.ok(m.done);
});
test('any octave counts in easy mode (and for little learners and seniors), not otherwise', () => {
  assert.equal(press(steps, START_MATCH, 24, 0).i, 0);
  assert.equal(press(steps, START_MATCH, 24, 0, { anyOctave: true }).i, 1);
  assert.equal(press(steps, START_MATCH, 0, 0, { anyOctave: true }).i, 1);
  assert.equal(press(steps, START_MATCH, 13, 0, { anyOctave: true }).i, 0);
});
test('one note in two octaves (Sa with high Sa) can be finished when any octave counts, and still needs both keys', () => {
  const both = [{ keys: [12, 24], start: 0, beats: 4 }, { keys: [7], start: 4, beats: 4 }];
  for (const o of [{}, { anyOctave: true }]) {
    let m = press(both, START_MATCH, 12, 0, o);
    assert.equal(m.i, 0); assert.deepEqual(m.got, [12]);
    m = press(both, m, 24, 0, o);
    assert.equal(m.i, 1, JSON.stringify(o)); assert.equal(m.slips, 0);
  }
  // Without it, the same key again is neither a slip nor the other octave.
  const one = press(both, START_MATCH, 12, 0);
  assert.deepEqual(press(both, one, 12, 0), one);
});
test('slow mode: forgiving timing, half a beat (at least 400 ms) either side; 60% near the beat passes', () => {
  assert.equal(timingWindow(60), 500);
  assert.equal(timingWindow(120), 400);
  const o = { timing: { bpm: 60, startMs: 10000 } };
  // beats 0, 1, 3, 4 at 60 bpm: due at 10000, 11000, 13000, 14000 (the chord counts when its last key comes)
  let m = playAll([12, 14, 16, 12, 16], o, [10450, 10400, 13000, 13000, 14000]);
  assert.deepEqual([m.onTime, m.timed], [3, 4]);
  assert.ok(matchPassed(m, steps));
  m = playAll([12, 14, 16, 12, 16], o, [12000, 13000, 15000, 15000, 16000]);
  assert.deepEqual([m.onTime, m.timed, m.done], [0, 4, true]);
  assert.equal(matchPassed(m, steps), false);
  assert.match(pieceMessage('adults', m, steps), /Every note in order/);
  assert.match(pieceMessage('seniors', m, steps), /waiting mode/);
  assert.match(pieceMessage('adults', m, steps, true), /choose Learn,/, 'with Demo, Learn and Play along on the screen, no other name is used');
});

// ---------- feel by age ----------
test('seniors get the largest keys and no timed modes; little learners big keys; easy mode allows any octave', () => {
  const sen = feel(experience('seniors')), kid = feel(experience('little')), ad = feel(experience('adults')), easy = feel(experience('adults', 'easy'));
  assert.ok(sen.whiteW > kid.whiteW && kid.whiteW > ad.whiteW && ad.whiteW >= 64);
  assert.deepEqual([sen.slowMode, sen.pump, kid.slowMode, ad.slowMode, ad.pump], [false, false, false, true, true]);
  assert.deepEqual([sen.anyOctave, kid.anyOctave, ad.anyOctave, easy.anyOctave], [true, true, false, true]);
  assert.ok(sen.highContrast);
});
test('bellows: air leaks slowly and a pump adds air, always between 0 and 1', () => {
  assert.equal(airAfter(1, 1000), 0.9);
  assert.equal(airAfter(0.05, 5000), 0);
  assert.equal(airAfter(0.5, -100), 0.5);
  assert.equal(pumpAir(0.9), 1);
  assert.equal(pumpAir(-1, 0.2), 0.2);
});

// ---------- content ----------
test('seed: lessons H1 to H10, 30+ exercises with 10+ alankars, 10+ original melodies, all with a licence', () => {
  assert.deepEqual(lessons.map((l) => l.code), LESSON_CODES);
  assert.equal(exercises.length, seed('harmonium_exercises').length, 'every seed exercise parses');
  assert.equal(melodies.length, seed('harmonium_melodies').length, 'every seed melody parses');
  assert.ok(exercises.length >= 30 && exercises.filter((e) => e.type === 'alankar').length >= 10 && melodies.length >= 10);
  assert.ok(pieces.every((p) => p.licence && p.bpm >= 30 && LESSON_CODES.includes(p.lesson)));
  assert.ok(seed('harmonium_melodies').every((m) => m.rights === 'original: written for this app'));
  assert.ok(pieces.every((p) => !p.taal || p.parsed.beats % taalOf(p.taal).beats === 0), 'tunes with a taal fill whole cycles');
  assert.equal(new Set(pieces.map((p) => p.id)).size, pieces.length, 'ids are unique across exercises and melodies');
  for (const l of lessons) {
    const need = pieces.filter((p) => p.lesson === l.code && p.required).length;
    // H1 and H2 (the parts, sitting and pumping) are taught by Start here alone; every other chapter has practice.
    assert.ok(['H1', 'H2'].includes(l.code) ? need === 0 : need >= 1, `${l.code} has ${need} lesson pieces`);
  }
  assert.ok(lessons.every((l) => l.body.length >= 2 && l.goal));
});
test('bad admin rows are dropped, not thrown', () => {
  assert.deepEqual(toLessons(null), []);
  assert.deepEqual(toExercises('x'), []);
  const l = toLessons([{ id: 'a', code: 'H2', title: 'Two' }, { id: 'b', code: 'H2', title: 'Again' }, { id: 'c', code: 'H11', title: 'x' }, { id: 'd', code: 'h1', title: 'One', tools: 'drone, piano metronome' }, null, { code: 'H3', title: 'no id' }]);
  assert.deepEqual(l.map((x) => [x.code, x.n]), [['H1', 1], ['H2', 2]]);
  assert.deepEqual(l[0].tools, ['drone', 'metronome']);
  const e = toExercises([{ id: 'a', title: 'ok', notation: 'S R', lesson: 'h3', tempo: '999' }, { id: 'b', title: 'bad', notation: 'S Q' }, { id: 'c', notation: 'S' }]);
  assert.deepEqual(e.map((x) => [x.id, x.lesson, x.bpm, x.required]), [['a', 'H3', 200, true]]);
});

// ---------- lessons and saved progress ----------
const need = (code) => pieces.filter((p) => p.lesson === code && p.required);
const h = (code) => lessons.find((l) => l.code === code);
test('only H1 is open at first; finishing every lesson piece of the highest open lesson opens the next', () => {
  assert.ok(lessonOpen(EMPTY_HARMONIUM, 1) && !lessonOpen(EMPTY_HARMONIUM, 2));
  let s = { ...EMPTY_HARMONIUM, reached: 3 };
  const [a, b, c] = need('H3');
  s = recordPiece(s, a, true, 1, lessons, pieces, T);
  s = recordPiece(s, b, false, 0, lessons, pieces, T);
  assert.equal(s.reached, 3, 'a piece not played through does not count');
  assert.deepEqual(lessonProgress(s, h('H3'), pieces), { done: 1, total: 3 });
  s = recordPiece(s, b, true, 1, lessons, pieces, T);
  const extra = pieces.find((p) => p.lesson === 'H4' && !p.required);
  s = recordPiece(s, extra, true, 1, lessons, pieces, T);
  assert.equal(s.reached, 3, 'extra practice from a later lesson opens nothing');
  s = recordPiece(s, c, true, 1, lessons, pieces, T);
  assert.ok(lessonDone(s, h('H3'), pieces) && s.passed.includes('H3'));
  assert.equal(s.reached, 4);
  assert.deepEqual(s.pieces[b.id], { passed: true, tries: 2, best: 1 });
  assert.deepEqual(s.days, [T]);
});
test('replaying an earlier lesson never closes or skips a lesson; a lesson can be marked by hand; nothing opens past H10', () => {
  let s = { ...EMPTY_HARMONIUM, reached: 5, passed: ['H1', 'H2', 'H3', 'H4'] };
  for (const p of need('H3')) s = recordPiece(s, p, true, 1, lessons, pieces, T);
  assert.equal(s.reached, 5);
  s = markLesson({ ...s, reached: 10 }, h('H10'), T);
  assert.ok(s.passed.includes('H10'));
  assert.equal(s.reached, 10);
  assert.ok(lessonDone(s, h('H10'), pieces));
  assert.ok(!lessonDone(EMPTY_HARMONIUM, h('H1'), pieces), 'a lesson with no pieces is not done until marked');
});
test('bad saved data: garbage gives the defaults; odd fields are cleaned, never thrown', () => {
  for (const raw of [null, '', 'nope', '[]', '42', '"x"', '{"v":9}', 'null']) assert.deepEqual(parseHarmonium(raw), EMPTY_HARMONIUM, String(raw));
  const s = parseHarmonium(JSON.stringify({
    reached: 99, passed: ['H1', 'H1', 'H42', 3], days: ['2026-10-01', 'bad', '2026-10-01'],
    pieces: { a: { passed: true, tries: -3, best: 7 }, b: null, ['x'.repeat(61)]: { passed: true } },
    settings: { labels: 'roman', shift: 40, volume: 'loud', pump: 'yes', droneSa: true, droneVolume: -1, bpm: 5000, taal: 'jhaptaal' },
  }));
  assert.equal(s.reached, 10);
  assert.deepEqual(s.passed, ['H1']);
  assert.deepEqual(s.days, ['2026-10-01']);
  assert.deepEqual(s.pieces, { a: { passed: true, tries: 0, best: 1 } });
  assert.deepEqual(s.settings, { ...DEFAULT_SETTINGS, shift: SA_MAX, droneSa: true, droneVolume: 0, bpm: 200 });
  assert.equal(parseHarmonium('{"reached":2.5}').reached, 1);
});
test('recordings: only clean key events survive, sorted and capped; bad lists give none', () => {
  for (const raw of [null, '', '{', '{}', '"x"']) assert.deepEqual(parseRecordings(raw), []);
  const ev = cleanEvents([{ t: 50, k: 12, d: 0 }, { t: 0, k: 12, d: 1 }, { t: -1, k: 1, d: 1 }, { t: 1, k: 37, d: 1 }, { t: 1, k: 2, d: 2 }, null, { t: 2.6, k: 3, d: 1 }]);
  assert.deepEqual(ev, [{ t: 0, k: 12, d: 1 }, { t: 3, k: 3, d: 1 }, { t: 50, k: 12, d: 0 }]);
  const list = parseRecordings(JSON.stringify([
    { id: 'a', name: 'One', at: '2026-10-24T10:00:00.000Z', shift: 2, events: [{ t: 0, k: 12, d: 1 }, { t: 500, k: 12, d: 0 }] },
    { id: 'a', name: 'dup', events: [{ t: 0, k: 1, d: 1 }] },
    { id: 'b', events: [] }, { id: 'c', events: 'x' }, { name: 'no id', events: [] },
    { id: 'd', name: 5, shift: 'x', at: 'whenever', events: [{ t: 9, k: 0, d: 1 }] },
  ]));
  assert.deepEqual(list.map((r) => [r.id, r.name, r.shift, r.ms, r.at]), [['a', 'One', 2, 500, '2026-10-24T10:00:00.000Z'], ['d', 'Recording', 0, 9, '']]);
  assert.equal(cleanEvents(Array.from({ length: 5000 }, (_, i) => ({ t: i, k: 0, d: 1 }))).length, 4000);
});

test('every black key says komal or tivra, and its name for a screen reader says it too; no white key does', () => {
  const words = { Re: 'komal', Ga: 'komal', Ma: 'tivra', Dha: 'komal', Ni: 'komal' };
  for (let k = 0; k < KEY_COUNT; k++) {
    const l = keyLabel(k, 'sargam', 0);
    if (isBlack(k)) {
      assert.equal(markWord(l), words[l.text], `key ${k}`);
      assert.ok(keyName(k, 0).startsWith(`${words[l.text]} ${l.text},`), keyName(k, 0));
    } else {
      assert.equal(markWord(l), '', `key ${k}`);
      assert.ok(!/komal|tivra/.test(keyName(k, 0)), keyName(k, 0));
    }
  }
  assert.equal(markWord(keyLabel(13, 'western', 0)), '', 'Western names need no word');
  assert.equal(markWord(keyLabel(13, 'none', 0)), '');
  assert.deepEqual(blackKeyNames([18, 13, 15, 14, 25]), ['komal Re', 'komal Ga', 'tivra Ma'], 'lowest first, white keys left out, each name once');
  assert.deepEqual(blackKeyNames([12, 14]), []);
  // The drawn keyboard marks tivra Ma with the line above, never a dot (a dot means the high octave)
  const tutor = readFileSync(new URL('./tutor.tsx', import.meta.url), 'utf8');
  assert.ok(!tutor.includes("'˙'"), 'no dot for tivra');
  // ... and, as docs/HARMONIUM.md says, a dot above for the high octave and below for the low one, as on the keyboard
  assert.match(tutor, /l\.octave === 'taar' \|\| l\.octave === 'ati-taar'/, 'high-octave dot on the drawing');
  assert.match(tutor, /l\.octave === 'mandra'/, 'low-octave dot on the drawing');
  assert.equal(drawnName(MIDDLE_SA), 'Sa');
  assert.equal(drawnName(MIDDLE_SA + 12), 'high Sa');
  assert.equal(drawnName(MIDDLE_SA + 18), 'high tivra Ma');
  assert.equal(drawnName(MIDDLE_SA - 11), 'low komal Re');
  assert.equal(drawnName(MIDDLE_SA + 6), 'tivra Ma');
});

test('the end of a recording: held keys are let go, and one with nothing played is none at all (M31)', () => {
  assert.equal(finishTake([], 5000), null);
  assert.equal(finishTake([{ t: 10, k: 3, d: 0 }], 5000), null, 'a key let go that was pressed before it began');
  assert.deepEqual(finishTake([{ t: 10, k: 3, d: 1 }, { t: 400, k: 3, d: 0 }, { t: 500, k: 5, d: 1 }], 900), { ms: 900, events: [{ t: 10, k: 3, d: 1 }, { t: 400, k: 3, d: 0 }, { t: 500, k: 5, d: 1 }, { t: 900, k: 5, d: 0 }] });
  assert.equal(finishTake([{ t: 10, k: 3, d: 1 }], MAX_RECORD_MS + 9000).ms, MAX_RECORD_MS);
  const page = readFileSync(new URL('../../src/harmonium/pages/instrument.tsx', import.meta.url), 'utf8');
  assert.match(page, /if \(!take\) \{ setNote\(ct\('Nothing was played/, 'an empty one is said out loud');
  assert.match(page, /useEffect\(\(\) => \(\) => stopRef\.current\(\), \[\]\)/, 'leaving the page saves');
});
test('web: every key has its name and can be played by a screen reader or the computer keyboard (M32)', () => {
  const played = [], heldKeys = [], reached = [], focused = [];
  const el = (tagName) => ({ tagName, parentElement: { querySelector: (q) => ({ focus: () => focused.push(q) }) } });
  const names = new Set();
  for (let k = 0; k < KEY_COUNT; k++) {
    const p = webKeyProps({ k, name: keyName(k, 0), hint: k === 14 ? 'This is the next note' : undefined, tabStop: k === MIDDLE_SA, first: 0, last: KEY_COUNT - 1, play: (y) => played.push(y), hold: (y, on) => heldKeys.push([y, on]), reach: (y) => reached.push(y) });
    assert.equal(p.role, 'button');
    names.add(p['aria-label']);
    assert.equal(p.tabIndex, k === MIDDLE_SA ? 0 : -1, 'one Tab stop for the whole keyboard');
    p.onClick();
    if (k === 14) assert.match(p['aria-label'], /Re, .*This is the next note$/);
    if (k !== 5) continue;
    let stopped = 0;
    const press = (key, tag = 'DIV', repeat = false) => p.onKeyDown({ key, repeat, currentTarget: el(tag), preventDefault: () => stopped++ });
    played.length = 0;
    const letGo = (key) => p.onKeyUp({ key, preventDefault: () => stopped++ });
    heldKeys.length = 0;
    press('Enter', 'BUTTON'); press('Enter', 'BUTTON', true); press('Tab');
    assert.deepEqual(heldKeys, [[5, true]], 'the note starts once and is held; a held key does not repeat, Tab is left alone');
    letGo('Tab'); letGo('Enter'); press(' '); letGo(' ');
    assert.deepEqual(heldKeys, [[5, true], [5, false], [5, true], [5, false]], 'let go, the note ends');
    p.onBlur();
    assert.deepEqual(heldKeys.at(-1), [5, false], 'and it ends when the focus moves on');
    assert.deepEqual(played, [], 'the button does not click as well');
    press('ArrowRight'); press('ArrowLeft'); press('Home'); press('End');
    assert.deepEqual(reached, [6, 4, 0, KEY_COUNT - 1]);
    assert.deepEqual(focused, ['[data-harmkey="6"]', '[data-harmkey="4"]', '[data-harmkey="0"]', `[data-harmkey="${KEY_COUNT - 1}"]`]);
    assert.equal(stopped, 9);
  }
  assert.equal(names.size, KEY_COUNT, 'no two keys share a name');
  assert.equal(keyStep('ArrowLeft', 0, 0, 36), 0);
  assert.equal(keyStep('ArrowRight', 36, 0, 36), 36);
  for (const f of ['Keyboard.tsx', 'GameBoard.tsx', 'tutor/DrawnHarmonium.tsx']) {
    const src = readFileSync(new URL('./' + f, import.meta.url), 'utf8');
    assert.match(src, /const web = WEB \? webKeyProps\(\{ k: r\.key, name: keyName\(r\.key, shift\)/, f);
    assert.match(src, /style=\{style\} \{\.\.\.web\}>/, f);
    assert.match(src, /play: onTap, hold: onHold/, f);
    assert.match(src, /WEB \? \{ role: 'group' \} : \{ accessible: !sr \}/, `${f}: the keyboard is a group on the web, not one closed element`);
  }
});

console.log(`${n} harmonium tests passed`);
