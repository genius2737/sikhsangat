// Tests for the tune guide and Sing after the ragi (src/library/singGuide.ts). Run: npm run test:sing-guide
// Timings and notes are made up; no Gurbani and no measured recording.
import assert from 'node:assert/strict';
import * as G from './singGuide.ts';
import * as P from './practiceLog.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const tm = { id: 'abcdef123456', tier: 'unverified', text: 'x', lines: new Map(), sequence: [
  { lineId: 1, start: 2, end: 4 }, { lineId: 2, start: 5, end: 7 }, { lineId: 1, start: 10, end: 12 },
] };
const pts = (secs, note) => Array.from({ length: Math.round(secs * 10) }, () => note);
const raw = (extra = {}) => ({ id: tm.id, kind: 'sing-pitch', version: 1, step: 0.1, segments: [
  { line_id: 1, start: 2, end: 4, p: pts(2, 600) },
  { line_id: 2, start: 5.05, end: 7, p: [...pts(1, 620), ...pts(0.9, 0)] },
  { line_id: 1, start: 10, end: 12, p: pts(2, 600) },
], sa_guess: { pc: 0, name: 'C', share: 0.5 }, ...extra });

test('a good answer is read; anything else gives no tune', () => {
  const t = G.parseTune(raw(), tm.id);
  assert.equal(t.segments.length, 3);
  assert.equal(t.sa, 'C');
  assert.equal(G.parseTune({ id: tm.id, none: true }, tm.id), null);
  assert.equal(G.parseTune(raw(), 'ffffffffffff'), null);
  assert.equal(G.parseTune(raw({ version: 2 }), tm.id), null);
  assert.equal(G.parseTune(raw({ segments: [] }), tm.id), null);
});

test('a note out of range becomes "no note", never a made-up one', () => {
  const t = G.parseTune(raw({ segments: [{ line_id: 1, start: 2, end: 3, p: [600, 5000, 'x', 610] }] }), tm.id);
  assert.deepEqual(t.segments[0].p, [600, 0, 0, 610]);
});

test('segments are matched to occurrences by line and start, not by position', () => {
  const t = G.parseTune(raw(), tm.id);
  const m = G.matchTune(tm, t);
  assert.equal(m[0].start, 2);
  assert.equal(m[1].start, 5.05); // within 0.15 s
  assert.equal(m[2].start, 10);
  // The app dropped the first occurrence: the others still find their own segments.
  const fewer = { ...tm, sequence: tm.sequence.slice(1) };
  const m2 = G.matchTune(fewer, t);
  assert.equal(m2[0].lineId, 2);
  assert.equal(m2[1].start, 10);
  // A segment of another line at the same time is not used.
  const other = G.parseTune(raw({ segments: [{ line_id: 9, start: 2, end: 4, p: pts(2, 600) }] }), tm.id);
  assert.deepEqual(G.matchTune(tm, other), [null, null, null]);
  assert.deepEqual(G.matchTune(tm, null), [null, null, null]);
});

test('the ragi note at a moment, and none outside the line or in a gap', () => {
  const m = G.matchTune(tm, G.parseTune(raw(), tm.id));
  assert.equal(G.guideAt(m[0], 3), 60);
  assert.equal(G.guideAt(m[0], 4), null);
  assert.equal(G.guideAt(m[1], 6.5), null); // a gap in the ragi's notes
  assert.equal(G.guideAt(null, 3), null);
});

test('cents without the octave: an octave up is on the tune, a semitone off is not', () => {
  assert.equal(G.centsOff(72, 60), 0);
  assert.equal(G.centsOff(48, 60), 0);
  assert.equal(Math.round(G.centsOff(60.3, 60)), 30);
  assert.ok(G.onTune(G.centsOff(60.4, 60)));
  assert.ok(!G.onTune(G.centsOff(61, 60)));
  assert.equal(Math.round(G.centsOff(66, 60)), -600); // a tritone is as far as it gets
});

test('a voice a little late still meets the ragi note', () => {
  const seg = { lineId: 1, start: 2, end: 3, p: [...pts(0.5, 600), ...pts(0.5, 650)] };
  // At 2.6 s the ragi has moved to 65; the singer is still on 60, 0.1 s late: counted as on the tune.
  assert.equal(G.bestCents(seg, 2.6, 60), 0);
  assert.equal(G.bestCents(seg, 2.6, 63), -200);
  assert.equal(G.bestCents({ ...seg, p: pts(1, 0) }, 2.5, 60), null);
});

test('the shape of a line for drawing, and heights folded to the ragi range', () => {
  const s = G.tuneShape({ lineId: 1, start: 0, end: 1, p: [600, 620, 0, 640, 600, 0, 610, 600, 600, 600] });
  assert.equal(s.points[2], null);
  assert.equal(s.low, 60);
  assert.equal(s.high, 64);
  assert.equal(G.heightOf(62, s.low, s.high), 0.5);
  assert.equal(G.heightOf(74, s.low, s.high), 0.5); // an octave up sits at the same place
  assert.equal(G.tuneShape({ lineId: 1, start: 0, end: 1, p: [0, 0, 600] }), null); // too few notes to draw
  const flat = G.tuneShape({ lineId: 1, start: 0, end: 1, p: pts(1, 600) });
  assert.ok(flat.high - flat.low >= 4);
});

test('after singing: share on the tune per line and overall, with too little heard said honestly', () => {
  const m = G.matchTune(tm, G.parseTune(raw(), tm.id));
  const samples = [];
  for (let t = 2; t < 4; t += 0.1) samples.push({ t, midi: 72 }); // line 1, an octave up: on the tune
  for (let t = 5.1; t < 6; t += 0.1) samples.push({ t, midi: 63 }); // line 2, a note and more off
  samples.push({ t: 11, midi: null }); // silence
  const r = G.tuneResult(tm, m, samples);
  assert.equal(r.lines.length, 2);
  assert.equal(r.lines[0].share, 1);
  assert.equal(r.lines[1].share, 0);
  assert.ok(r.share > 0.5 && r.share < 0.75);
  const fb = G.tuneFeedback(tm, r);
  assert.match(fb[0], /On the tune: \d+%/);
  assert.match(fb[1], /0:05/);
  const little = G.tuneResult(tm, m, [{ t: 3, midi: 60 }, { t: 3.1, midi: 60 }]);
  assert.equal(little.share, null);
  assert.equal(G.tuneScore(little), null);
  assert.match(G.tuneFeedback(tm, little)[0], /Too little/);
  assert.match(G.tuneFeedback(tm, G.tuneResult(tm, m, []))[0], /No note was heard/);
});

test('turns: start at the line being sung or the next one, then go line by line', () => {
  assert.equal(G.firstTurn(tm, 0, 3), 0);
  assert.equal(G.firstTurn(tm, 0, 3.99), 1); // the line is all but over
  assert.equal(G.firstTurn(tm, -1, 8), 2);
  assert.equal(G.firstTurn(tm, 2, 12.5), 0); // after the last line: from the first line again, never a dead button
  assert.equal(G.firstTurn({ ...tm, sequence: [] }, -1, 0), null);
  assert.equal(G.nextTurn(tm, 0), 1);
  assert.equal(G.nextTurn(tm, 2), null);
  assert.equal(G.turnStart(tm, 0), 1.7);
  assert.equal(G.turnStart({ ...tm, sequence: [{ lineId: 1, start: 0.1, end: 1 }] }, 0), 0);
  assert.ok(!G.ragiDone(tm, 0, 3.9) && G.ragiDone(tm, 0, 3.96));
  assert.equal(G.turnSeconds(tm, 0), 3); // two seconds sung, plus one
});

test('turns: a seek away from the ragi line is noticed, a late clock is not', () => {
  assert.ok(!G.movedAway(tm, 1, 4.8)); // just before the lead-in
  assert.ok(!G.movedAway(tm, 1, 7.5)); // just after the line
  assert.ok(G.movedAway(tm, 1, 2)); // back at the first line
  assert.ok(G.movedAway(tm, 1, 10)); // on to the third line
});

test('after singing: a reading counts for one line only, and the weakest line is named', () => {
  const m = G.matchTune(tm, G.parseTune(raw(), tm.id));
  const close = { ...tm, sequence: [{ lineId: 1, start: 2, end: 4 }, { lineId: 1, start: 4.1, end: 6 }] };
  const mc = G.matchTune(close, G.parseTune({ ...raw(), segments: [
    { line_id: 1, start: 2, end: 4, p: pts(2, 600) }, { line_id: 1, start: 4.1, end: 6, p: pts(1.9, 600) },
  ] }, tm.id));
  const r = G.tuneResult(close, mc, [{ t: 4.2, midi: 60 }]);
  assert.equal(r.lines.length, 1); // 4.2 s is inside the second line, not a late voice on the first
  assert.equal(r.lines[0].occurrence, 1);
  const samples = [];
  for (let t = 2; t < 4; t += 0.1) samples.push({ t, midi: 72 });
  for (let t = 5.1; t < 6; t += 0.1) samples.push({ t, midi: 63 });
  assert.equal(G.weakestLine(G.tuneResult(tm, m, samples)).occurrence, 1);
  assert.equal(G.weakestLine(G.tuneResult(tm, m, samples.slice(0, 20))), null);
});

test('practice speeds: slower ones and normal, labelled plainly', () => {
  assert.deepEqual([...G.PRACTICE_SPEEDS], [0.75, 0.9, 1]);
  assert.equal(G.speedLabel(0.75), '75%');
  assert.equal(G.speedLabel(1), 'Normal');
});

test('practice log: kept newest first, broken entries dropped, empty sessions not kept', () => {
  const day = 86400000, now = Date.UTC(2026, 11, 19, 12);
  const e = (at, kind = 'tune', extra = {}) => ({ at, trackId: 'abcdef123456', title: 'T', kind, lines: 4, score: 64, ...extra });
  let log = [];
  log = P.addEntry(log, e(now - 2 * day));
  log = P.addEntry(log, e(now - day, 'turns', { score: null }));
  log = P.addEntry(log, e(now, 'tune', { lines: 0 })); // nothing practised: not kept
  assert.equal(log.length, 2);
  assert.equal(log[0].kind, 'turns');
  assert.deepEqual(P.parseLog(JSON.stringify([...log, { at: 'x' }, { ...e(now), trackId: '../x' }, { ...e(now), score: 500 }])).map((x) => x.score), [null, null, 64]); // newest first; a score out of range is dropped to none
  assert.deepEqual(P.parseLog('not json'), []);
  assert.equal(P.forTrack(log, 'ffffffffffff').length, 0);
  const w = P.weekSummary([...log, e(now - 10 * day)], now);
  assert.deepEqual(w, { sessions: 2, days: 2 });
  assert.match(P.entryText(log[1]), /tune guide: 64% on the tune over 4 lines/);
  assert.match(P.entryText(log[0]), /sang after the ragi: 4 lines/);
  assert.match(P.entryText({ ...log[1], score: null, lines: 1 }), /too little heard to say over 1 line$/);
  const many = Array.from({ length: 250 }, (_, i) => e(now - i * 1000));
  assert.equal(P.parseLog(many).length, P.MAX_ENTRIES);
});

console.log(`\n${n} sing-guide tests passed`);
