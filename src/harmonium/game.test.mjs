// Tests for src/harmonium/game.ts (feat_harm_game, the falling-notes timing game). Run: npm run test:harmonium-game (Node 22.18+)
// The timing, the scoring, the best record and the sources of notes. The shabad lessons here are test numbers, not a real shabad.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseSargam, toExercises, MIDDLE_SA, isBlack } from './logic.ts';
import { toShabads } from './shabads.ts';
import * as G from './game.ts';
import { GAME_TEXT } from './gameStrings.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const parsed = (s) => parseSargam(s);
const plan8 = G.planBoard([MIDDLE_SA], 800);
// Three notes, one beat each at 60 beats a minute: 1000 ms apart at 1x.
const song = (speed = 1, text = 'S R G') => G.buildSong(parsed(text), 60, speed, plan8);
const at = (s, i) => s.notes[i].at;

test('the six speeds are 0.25, 0.5, 0.75, 1, 1.25 and 1.5, and anything else is 1x', () => {
  assert.deepEqual([...G.SPEEDS], [0.25, 0.5, 0.75, 1, 1.25, 1.5]);
  assert.equal(G.speedOf(0.5), 0.5);
  for (const bad of [0, 2, -1, '1', null, undefined, NaN]) assert.equal(G.speedOf(bad), 1);
  assert.equal(G.speedLabel(0.25), '0.25x');
});

test('speed scales the time between notes: slower is further apart, faster is closer, the lead-in stays', () => {
  for (const sp of G.SPEEDS) {
    const s = song(sp);
    assert.equal(at(s, 0), G.LEAD_MS, 'first note after the lead-in at every speed');
    assert.ok(Math.abs(at(s, 1) - at(s, 0) - 1000 / sp) < 1e-9, `gap at ${sp}x`);
    assert.ok(Math.abs(at(s, 2) - at(s, 1) - 1000 / sp) < 1e-9);
  }
  assert.ok(song(0.25).endMs > song(1.5).endMs);
});

test('holds and rests keep their time; notes carry the key of the middle octave', () => {
  const s = G.buildSong(parsed("S:2 _ R' -"), 60, 1, G.planBoard([12, 26], 900));
  assert.deepEqual(s.notes.map((x) => x.rawKey), [12, 26]);
  assert.equal(s.notes[1].at - s.notes[0].at, 3000); // two beats then a rest
  assert.equal(s.notes[0].dur, 2000);
  assert.equal(s.notes[1].dur, 2000); // R' then a hold
});

test('a tune with a chord, or nothing to play, is not a game', () => {
  assert.equal(G.songKeys(parsed('S+G+P R')), null);
  assert.equal(G.buildSong(parsed('S+G+P R'), 60, 1, plan8), null);
  assert.equal(G.songKeys(parsed('_ _')), null);
  assert.equal(G.songKeys(parsed('S X')), null);
  assert.deepEqual(G.songKeys(parsed('S R')), [12, 14]);
  assert.equal(G.buildSong(parsed('S R'), 60, 3, plan8), null, 'an unknown speed makes no song');
});

test('timing windows never overlap and never pass their caps', () => {
  for (const gap of [50, 200, 600, 1000, 3600, Infinity]) {
    const w = G.windowsFor(gap);
    assert.ok(w.perfect <= w.good && w.good <= w.ok);
    assert.ok(w.perfect <= G.PERFECT_MAX && w.good <= G.GOOD_MAX && w.ok <= G.OK_MAX);
    if (Number.isFinite(gap)) assert.ok(w.ok <= gap / 2, `half the gap at ${gap}`);
  }
  assert.equal(G.windowsFor(Infinity).ok, G.OK_MAX);
  assert.equal(G.windowsFor(NaN).ok, G.OK_MAX);
  const fast = song(1.5, 'S S S S');
  const [a, b] = [fast.notes[0], fast.notes[1]];
  assert.ok(a.at + a.ok <= b.at - b.ok + 1e-9, 'two notes in a row cannot share a tap');
});

test('a tap on the right key at the right time is perfect; early and late slip down the grades', () => {
  const s = song();
  const t = (delta) => G.tap(s, G.START_RUN(3), 12, at(s, 0) + delta).event;
  assert.equal(t(0).grade, 'perfect');
  assert.equal(t(-s.notes[0].perfect).grade, 'perfect');
  assert.equal(t(s.notes[0].perfect + 1).grade, 'good');
  assert.equal(t(-(s.notes[0].good + 1)).grade, 'ok');
  assert.equal(t(s.notes[0].ok).kind, 'hit');
  assert.equal(t(s.notes[0].ok + 1).kind, 'stray', 'outside the window is not a hit');
  assert.equal(t(-300).delta, -300);
  assert.ok(t(250).delta > 0, 'late is positive');
});

test('only taps from the first note on are judged, so trying the keys first costs nothing', () => {
  const s = song();
  assert.equal(G.judged(s, 0), false);
  assert.equal(G.judged(s, at(s, 0) - s.notes[0].ok - 1), false);
  assert.equal(G.judged(s, at(s, 0) - s.notes[0].ok), true);
  assert.equal(G.judged(s, s.endMs), true);
  assert.equal(G.judged(s, s.endMs + 1), false);
});

test('the wrong key is a stray: it breaks the combo and never scores', () => {
  const s = song();
  let r = G.tap(s, G.START_RUN(3), 12, at(s, 0)).run;
  assert.equal(r.combo, 1);
  const x = G.tap(s, r, 13, at(s, 1)); // a key that is not the note
  assert.equal(x.event.kind, 'stray');
  assert.equal(x.run.combo, 0);
  assert.equal(x.run.stray, 1);
  assert.equal(x.run.score, r.score);
  assert.equal(x.run.results[1], null, 'the note is still waiting for the right key');
  const again = G.tap(s, x.run, 14, at(s, 1)).run;
  assert.equal(again.results[1].kind, 'hit');
});

test('a note tapped twice scores once; the second tap is a stray', () => {
  const s = song();
  const one = G.tap(s, G.START_RUN(3), 12, at(s, 0));
  const two = G.tap(s, one.run, 12, at(s, 0) + 10);
  assert.equal(two.event.kind, 'stray');
  assert.equal(two.run.score, one.run.score);
});

test('a note nobody taps in time is missed, and a miss ends the combo', () => {
  const s = song();
  let r = G.tap(s, G.START_RUN(3), 12, at(s, 0)).run;
  assert.equal(r.combo, 1);
  assert.equal(G.advance(s, r, at(s, 1)).results[1], null, 'still waiting on its beat');
  assert.equal(G.advance(s, r, at(s, 1) + s.notes[1].ok).results[1], null, 'the window is still open at its end');
  const late = G.advance(s, r, at(s, 1) + s.notes[1].ok + 1);
  assert.deepEqual(late.results[1], { kind: 'miss' });
  assert.equal(late.combo, 0);
  assert.equal(late.bestCombo, 1);
  assert.equal(late.results[2], null);
  assert.equal(G.advance(s, late, 0), late, 'nothing changes when nothing is due');
});

test('a tap after a note passed misses it first, then judges the tap', () => {
  const s = song();
  const out = G.tap(s, G.START_RUN(3), 14, at(s, 1) + 20); // R is the second note (key 14), the first was never played
  assert.deepEqual(out.run.results[0], { kind: 'miss' });
  assert.equal(out.event.kind, 'hit');
  assert.equal(out.event.i, 1);
});

test('the nearest note wins when two notes of the same key are both in reach', () => {
  const s = G.buildSong(parsed('S S S'), 60, 0.25, plan8); // 4 s apart: windows never overlap
  const r = G.tap(s, G.START_RUN(3), 12, s.notes[1].at - 100);
  assert.equal(r.event.i, 1);
});

test('score: points by grade, the combo multiplier grows to double and no further', () => {
  assert.equal(G.multiplier(0), 1);
  assert.equal(G.multiplier(10), 1.5);
  assert.equal(G.multiplier(G.COMBO_CAP), 2);
  assert.equal(G.multiplier(500), 2);
  assert.equal(G.multiplier(-3), 1);
  const keys = Array.from({ length: 25 }, () => 'S').join(' ');
  const s = G.buildSong(parsed(keys), 60, 1, plan8);
  let r = G.START_RUN(25), total = 0;
  for (let i = 0; i < 25; i++) {
    const out = G.tap(s, r, 12, at(s, i));
    assert.equal(out.event.grade, 'perfect');
    assert.equal(out.event.points, Math.round(100 * G.multiplier(i)));
    total += out.event.points;
    r = out.run;
  }
  assert.equal(r.score, total);
  assert.equal(r.bestCombo, 25);
  assert.equal(G.finished(r), true);
  assert.equal(G.resolved(r), 25);
  assert.equal(G.tap(s, G.START_RUN(25), 12, at(s, 0) + s.notes[0].good + 1).event.points, G.POINTS.ok, 'a late-ish tap scores the lowest grade, at the start of a combo');
});

test('summary: accuracy counts hits out of every note and every stray tap', () => {
  const s = song();
  let r = G.START_RUN(3);
  r = G.tap(s, r, 12, at(s, 0)).run;       // hit
  r = G.tap(s, r, 20, at(s, 1)).run;       // stray
  r = G.tap(s, r, 14, at(s, 1)).run;       // hit
  const sum = G.summarize(s, r);           // third note never played: missed
  assert.deepEqual([sum.total, sum.hits, sum.missed, sum.stray], [3, 2, 1, 1]);
  assert.equal(sum.accuracy, 2 / 4);
  assert.equal(G.percent(sum.accuracy), 50);
  assert.equal(sum.perfect, 2);
  assert.equal(sum.score, r.score);
  const perfect = G.summarize(s, [0, 1, 2].reduce((run, i) => G.tap(s, run, [12, 14, 16][i], at(s, i)).run, G.START_RUN(3)));
  assert.equal(perfect.accuracy, 1);
  assert.equal(perfect.missed, 0);
  const none = G.summarize(s, G.START_RUN(3));
  assert.deepEqual([none.hits, none.missed, none.accuracy, none.score], [0, 3, 0, 0]);
  assert.equal(G.percent(1.5), 100);
  assert.equal(G.percent(-1), 0);
});

test('summary says whether taps lean early or late, only with enough taps', () => {
  const s = song(1, 'S R G M');
  const run = (delta) => [12, 14, 16, 17].reduce((r, k, i) => G.tap(s, r, k, at(s, i) + delta).run, G.START_RUN(4));
  assert.equal(G.summarize(s, run(-120)).leaning, 'early');
  assert.equal(G.summarize(s, run(120)).leaning, 'late');
  assert.equal(G.summarize(s, run(10)).leaning, 'even');
  assert.equal(G.summarize(s, G.tap(s, G.START_RUN(4), 12, at(s, 0)).run).leaning, null, 'one tap says nothing');
  assert.equal(G.summarize(s, run(-120)).meanDelta, -120);
});

test('words: every sentence has a Punjabi and a Hindi version, and the next speed makes sense', () => {
  const sums = [0.95, 0.75, 0.5, 0.1].map((accuracy) => ({ total: 5, hits: 5, perfect: 0, good: 0, ok: 0, missed: 0, stray: 0, score: 0, bestCombo: 0, accuracy, leaning: null, meanDelta: 0 }));
  const said = new Set([...sums.map(G.resultWords), G.resultWords({ ...sums[0], total: 0 }), ...['early', 'late', 'even'].map(G.leaningWords)]);
  assert.equal(said.size, 8);
  assert.equal(G.leaningWords(null), '');
  for (const w of [...said, ...G.FEEDBACK_WORDS]) assert.ok(GAME_TEXT[w], `no Punjabi or Hindi for: ${w}`);
  const e = (kind, grade, delta) => (kind === 'hit' ? { kind, i: 0, grade, delta, points: 1 } : { kind, i: -1 });
  const words = [e('hit', 'perfect', 0), e('hit', 'good', -80), e('hit', 'good', 80), e('hit', 'ok', -200), e('hit', 'ok', 200), e('stray')].map(G.tapWords);
  assert.equal(new Set(words).size, 6);
  for (const w of [...words, G.MISSED_WORD]) assert.ok(G.FEEDBACK_WORDS.includes(w), w);
  assert.equal(G.tapWords(null), '');
  assert.equal(G.suggestSpeed(sums[0], 1), 1.25);
  assert.equal(G.suggestSpeed(sums[0], 1.5), null, 'no speed above 1.5x');
  assert.equal(G.suggestSpeed(sums[3], 0.5), 0.25);
  assert.equal(G.suggestSpeed(sums[3], 0.25), null, 'no speed below 0.25x');
  assert.equal(G.suggestSpeed(sums[1], 1), null);
  assert.equal(G.suggestSpeed({ ...sums[0], total: 0 }, 1), null);
});

test('the board: one octave for a short tune, wide for a long one, folded when the keys would be too narrow', () => {
  const oct = G.planBoard([12, 14, 16, 24], 800);
  assert.deepEqual([oct.from, oct.to, oct.whites, oct.folded], [12, 24, 8, false]);
  assert.equal(oct.whiteW, 100);
  const wide = G.planBoard([5, 12, 19], 1000);
  assert.equal(wide.folded, false);
  assert.ok(!isBlack(wide.from) && !isBlack(wide.to));
  const tight = G.planBoard([5, 12, 19], 400); // 400 / 64 = 6 white keys fit; 9 are needed
  assert.equal(tight.folded, true);
  assert.equal(tight.whites, 8);
  assert.ok(tight.whiteW >= G.MIN_WHITE_W);
  assert.deepEqual(G.planBoard([], 800).from, 12);
  assert.equal(G.planBoard([36], 800).to, 36);
  assert.ok(G.planBoard([0, 36], 900).folded);
  for (const keys of [[0], [36], [1, 3], [10, 11], [0, 36], [20, 35]]) {
    const p = G.planBoard(keys, 640);
    assert.ok(p.from >= 0 && p.to <= 36 && p.from < p.to, JSON.stringify(p));
    assert.ok(p.whiteW >= G.MIN_WHITE_W && p.whiteW <= G.MAX_WHITE_W);
  }
});

test('folding puts every note inside the board on the same swara', () => {
  assert.equal(G.foldKey(26, 12, 24), 14);
  assert.equal(G.foldKey(2, 12, 24), 14);
  assert.equal(G.foldKey(24, 12, 24), 24, 'the high Sa stays the high Sa');
  assert.equal(G.foldKey(12, 12, 24), 12);
  for (let k = 0; k < 37; k++) {
    const f = G.foldKey(k, 12, 24);
    assert.ok(f >= 12 && f <= 24);
    assert.ok((f - k) % 12 === 0);
  }
  const tight = G.planBoard([5, 12, 19, 31], 400);
  const s = G.buildSong(parsed("P, S P S''"), 60, 1, tight);
  for (const x of s.notes) assert.ok(x.key >= tight.from && x.key <= tight.to);
  assert.ok(s.notes.some((x) => x.key !== x.rawKey));
  // The learner taps the folded key, not the raw one.
  const hit = G.tap(s, G.START_RUN(4), s.notes[0].key, s.notes[0].at);
  assert.equal(hit.event.kind, 'hit');
});

test('best record: kept per piece and speed, new best only on a higher score, accuracy and combo keep their own highest', () => {
  const sum = (score, accuracy, bestCombo) => ({ total: 3, hits: 3, perfect: 3, good: 0, ok: 0, missed: 0, stray: 0, score, bestCombo, accuracy, leaning: null, meanDelta: 0 });
  let r = G.recordGame(G.EMPTY_GAME, 'ex-a', 1, sum(500, 0.8, 5), '2026-12-22');
  assert.equal(r.newBest, true);
  assert.equal(r.previous, null);
  assert.equal(r.state.plays, 1);
  assert.deepEqual(r.state.best['ex-a@1'], { score: 500, accuracy: 0.8, combo: 5, plays: 1, at: '2026-12-22' });
  const lower = G.recordGame(r.state, 'ex-a', 1, sum(300, 0.95, 9), '2026-12-23');
  assert.equal(lower.newBest, false);
  assert.equal(lower.previous.score, 500);
  assert.deepEqual(lower.state.best['ex-a@1'], { score: 500, accuracy: 0.95, combo: 9, plays: 2, at: '2026-12-22' });
  const higher = G.recordGame(lower.state, 'ex-a', 1, sum(900, 0.9, 3), '2026-12-24');
  assert.equal(higher.newBest, true);
  assert.equal(higher.state.best['ex-a@1'].at, '2026-12-24');
  const other = G.recordGame(higher.state, 'ex-a', 0.5, sum(10, 0.1, 1), '2026-12-24');
  assert.equal(other.newBest, true, 'each speed has its own best');
  assert.equal(Object.keys(other.state.best).length, 2);
  assert.equal(other.state.plays, 4);
  assert.equal(G.bestKey('shabad:sh-1:all', 0.25), 'shabad:sh-1:all@0.25');
});

test('best record: saved text of any shape reads back safely', () => {
  const s = G.recordGame(G.EMPTY_GAME, 'shabad:sh-12:3', 1.25, { total: 1, hits: 1, perfect: 1, good: 0, ok: 0, missed: 0, stray: 0, score: 77, bestCombo: 1, accuracy: 1, leaning: null, meanDelta: 0 }, '2026-12-22').state;
  assert.deepEqual(G.parseGame(JSON.stringify(s)), s);
  for (const bad of [null, undefined, '', 'not json', '[]', '7', '"x"', '{"best":[]}', '{"best":{"a@9":{"score":1}}}', '{"best":{"a":{"score":1}}}', '{"best":{"a@1":null}}']) {
    const g = G.parseGame(bad);
    assert.equal(g.v, 1);
    assert.deepEqual(g.best, {}, String(bad));
  }
  const odd = G.parseGame(JSON.stringify({ plays: -4, best: { 'x@1': { score: -5, accuracy: 9, combo: 'a', plays: 0, at: 'someday' }, 'y@0.75': { score: 1e12, accuracy: -2, combo: 3.7, plays: 2, at: '2026-12-01' } } }));
  assert.deepEqual(odd.best['x@1'], { score: 0, accuracy: 1, combo: 0, plays: 1, at: '' });
  assert.deepEqual(odd.best['y@0.75'], { score: 1e7, accuracy: 0, combo: 4, plays: 2, at: '2026-12-01' });
  assert.equal(odd.plays, 0);
});

test('best record: never grows past its limit, the oldest go first', () => {
  const sum = { total: 1, hits: 1, perfect: 1, good: 0, ok: 0, missed: 0, stray: 0, score: 1, bestCombo: 1, accuracy: 1, leaning: null, meanDelta: 0 };
  let s = G.EMPTY_GAME;
  for (let i = 0; i < G.MAX_BEST + 20; i++) s = G.recordGame(s, `p${i}`, 1, sum, `2026-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`).state;
  assert.equal(Object.keys(s.best).length, G.MAX_BEST);
  assert.ok(s.best[`p${G.MAX_BEST + 19}@1`], 'the one just saved is kept');
});

// ---- what can be played: the alankars and the shabad lines that really exist ----
const seed = JSON.parse(readFileSync(new URL('../data/seed/harmonium_exercises.json', import.meta.url), 'utf8'));
const exercises = toExercises(seed);
test('every alankar exercise in the seed makes a song at every speed', () => {
  const src = G.alankarSources(exercises);
  assert.equal(src.length, seed.filter((e) => e.type === 'alankar').length);
  assert.ok(src.length >= 5);
  for (const x of src) {
    assert.equal(x.group, 'alankar');
    for (const sp of G.SPEEDS) {
      const plan = G.planBoard(x.keys, 700);
      const s = G.buildSong(x.piece.parsed, x.piece.bpm, sp, plan);
      assert.ok(s && s.notes.length >= 4, x.id);
      for (const note of s.notes) assert.ok(note.key >= plan.from && note.key <= plan.to, `${x.id} ${sp}x`);
    }
  }
  assert.deepEqual(G.alankarSources(exercises.filter((e) => e.type !== 'alankar')), []);
});

const lessonRaw = (id, extra = {}) => ({
  id, shabad: 123, track: 'abcdef123456', title: 'ਪਹਿਲੀ ਤੁਕ', ragi: 'Bhai Test Ji', raag: null,
  audioUrl: 'https://sikhlive.com/x.mp3', credit: 'Source: SikhLive.com', sa: { pc: 1, name: 'C#', shift: 1 }, bpm: 90, sungBy: 3,
  lines: [
    { line_id: 1, gur: 'ਪਹਿਲੀ ਤੁਕ ॥', rahao: false, notation: 'S R G M:2', start: 10, end: 14, sure: true },
    { line_id: 2, gur: 'ਰਹਾਉ ॥', rahao: true, notation: 'P D P+G', start: 15, end: 19, sure: false },
    { line_id: 3, gur: 'ਤੀਜੀ ਤੁਕ ॥', rahao: false, notation: '', start: null, end: null, sure: false },
    { line_id: 4, gur: 'ਚੌਥੀ ਤੁਕ ॥', rahao: false, notation: "P D N S'", start: 20, end: 24, sure: true },
  ], checked: false, ...extra,
});
test('shabad sources: the whole shabad and each line with notes, none for a line without notes, none with a chord', () => {
  const lessons = toShabads({ lessons: [lessonRaw('sh-123')] });
  const src = G.shabadSources(lessons);
  // The chord line is left out; the whole shabad has that chord, so it is left out too; the empty line has no piece.
  assert.deepEqual(src.map((x) => x.id), ['shabad:sh-123:1', 'shabad:sh-123:4']);
  assert.ok(src.every((x) => x.group === 'shabad' && x.groupId === 'sh-123' && x.piece.shabadId === 'sh-123'));
  assert.ok(src.every((x) => x.piece.gur.length === 1 && x.piece.about.length > 0), 'the line text and the "to be checked" note come with it');
  const clean = toShabads({ lessons: [lessonRaw('sh-9', { lines: lessonRaw('sh-9').lines.filter((l) => l.line_id !== 2) })] });
  assert.deepEqual(G.shabadSources(clean).map((x) => x.id), ['shabad:sh-9:all', 'shabad:sh-9:1', 'shabad:sh-9:3']);
  assert.deepEqual(G.shabadSources([]), []);
  for (const x of G.shabadSources(clean)) assert.ok(G.buildSong(x.piece.parsed, x.piece.bpm, 1, G.planBoard(x.keys, 800)), x.id);
});

test('a shabad is played along and never scored; an alankar is scored', () => {
  assert.equal(G.isScored({ group: 'shabad' }), false);
  assert.equal(G.isScored({ group: 'alankar' }), true);
  const play = readFileSync(new URL('../../src/harmonium/pages/game-play.tsx', import.meta.url), 'utf8');
  assert.match(play, /const out = scored \? best\.save\(/, 'no best score is saved for a shabad');
  assert.match(play, /phase === 'play' && song && scored \?/, 'no running score');
  assert.match(play, /scored \? <Result /, 'no result');
});
test('shabad sources carry the Ang of their lines; a bad or missing Ang is left out', () => {
  const lines = lessonRaw('sh-7').lines.filter((l) => l.line_id !== 2).map((l, i) => ({ ...l, ang: [600, 'x', 601][i] }));
  const lessons = toShabads({ lessons: [lessonRaw('sh-7', { lines })] });
  assert.deepEqual(lessons[0].lines.map((l) => l.ang), [600, null, 601]);
  const src = G.shabadSources(lessons);
  assert.deepEqual(src.map((x) => [x.id, x.angs]), [['shabad:sh-7:all', [600, 601]], ['shabad:sh-7:1', [600]], ['shabad:sh-7:3', [601]]]);
  assert.deepEqual(toShabads({ lessons: [lessonRaw('sh-8', { lines: lines.map((l) => ({ ...l, ang: 1431 })) })] })[0].lines.map((l) => l.ang), [null, null, null]);
  assert.ok(G.alankarSources(exercises).every((x) => x.angs.length === 0));
});
test('Ang range: one Ang, two Angs, none', () => {
  assert.deepEqual(G.angRange([600]), { from: 600, to: 600 });
  assert.deepEqual(G.angRange([601, 600, 601]), { from: 600, to: 601 });
  assert.equal(G.angRange([]), null);
  assert.equal(G.angRange([0, 2000, 1.5]), null);
});

console.log(`harmonium game: ${n} tests ok`);
