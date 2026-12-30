// Tests for what plays next (src/listen/queue.ts). Run: npm run test:queue
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import * as Q from './queue.ts';
import * as L from './logic.ts';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const it = (k) => ({ key: `library:${k}`, id: k, kind: 'library', title: `T ${k}`, artist: '', theme: '', note: '', url: `https://x/${k}.mp3`, license: '' });
const list = ['a', 'b', 'c', 'd', 'e'].map(it);
const seq = (vals) => { let i = 0; return () => vals[i++ % vals.length]; };

test('Repeat turned off goes back to Play next, never to Stop for the whole collection (critique H29)', () => {
  for (const c of ['kirtan', 'paath', 'other']) assert.equal(Q.modeOff(c), 'next', c);
  assert.equal(Q.modeOff('karaoke'), 'stop', 'a Shabad picked to sing plays and stops, as before');
  const now = readFileSync(join(ROOT, 'src/listen/NowPlaying.tsx'), 'utf8');
  assert.doesNotMatch(now, /setEndMode\([^\n]*'stop' : 'repeat'/);
  assert.match(now, /!queued && m === 'stop' \? off : m/, 'Stop on a recording with no list is not saved for the collection');
});
test('defaults: shuffle starts off everywhere (critique M17)', () => {
  assert.equal(Q.DEFAULT_END.kirtan, 'next');
  assert.equal(Q.DEFAULT_END.paath, 'next');
  assert.equal(Q.DEFAULT_END.other, 'next');
  assert.equal(Q.DEFAULT_END.karaoke, 'stop', 'karaoke starts with Shuffle off: the chosen Shabad plays, then it stops');
  assert.equal(Q.onEnd(Q.DEFAULT_END.karaoke, { queue: list, current: list[1] }), null, 'nothing else starts by itself');
  assert.equal(Q.onEnd('next', { queue: list, current: list[1] }).key, 'library:c', 'Play next, when chosen, moves on');
  assert.equal(Q.collectionOf('Kirtan and Shabads'), 'kirtan');
  assert.equal(Q.collectionOf('Nitnem and Paths'), 'paath');
  assert.equal(Q.collectionOf('Katha and Vichar'), 'other');
  assert.equal(Q.collectionOf(''), 'other');
});

test('play next: in order, skips failed ones, stops at the end of the list', () => {
  assert.equal(Q.onEnd('next', { queue: list, current: list[0] }).id, 'b');
  assert.equal(Q.onEnd('next', { queue: list, current: list[1], failed: new Set(['library:c']) }).id, 'd');
  assert.equal(Q.onEnd('next', { queue: list, current: list[4] }), null);
  assert.equal(Q.onEnd('next', { queue: [], current: null }), null);
  assert.equal(Q.onEnd('next', { queue: list, current: it('zz') }), null, 'a track outside the list does not jump into it');
});

test('repeat this: the same one again, every time, until changed; never a failed one', () => {
  let cur = list[2];
  for (let i = 0; i < 5; i++) cur = Q.onEnd('repeat', { queue: list, current: cur });
  assert.equal(cur.id, 'c');
  assert.equal(Q.onEnd('repeat', { queue: [], current: list[2] }).id, 'c', 'a single track repeats too');
  assert.equal(Q.onEnd('repeat', { queue: list, current: list[2], failed: new Set(['library:c']) }), null);
});

test('stop: nothing plays when it ends', () => {
  assert.equal(Q.onEnd('stop', { queue: list, current: list[0] }), null);
});

test('shuffle: never the same one straight away while others are left, and not the recent ones', () => {
  for (const r of [0, 0.2, 0.5, 0.99, 1]) {
    const got = Q.onEnd('shuffle', { queue: list, current: list[0], history: ['library:a'], rand: () => r });
    assert.notEqual(got.key, 'library:a');
  }
  // History b, c, d, a (now a): with 5 tracks it avoids the last 4 others, so only e is left.
  const h = ['library:b', 'library:c', 'library:d', 'library:a'];
  for (const r of [0, 0.5, 0.99]) assert.equal(Q.onEnd('shuffle', { queue: list, current: list[0], history: h, rand: () => r }).id, 'e');
  // Over many picks every other track turns up and the current one never does.
  const seen = new Set();
  let cur = list[0], hist = [cur.key];
  const rand = seq([0.1, 0.7, 0.3, 0.9, 0.5, 0.05, 0.6]);
  for (let i = 0; i < 40; i++) { const nx = Q.onEnd('shuffle', { queue: list, current: cur, history: hist, rand }); assert.notEqual(nx.key, cur.key); seen.add(nx.id); cur = nx; hist = Q.pushHistory(hist, nx.key); }
  assert.deepEqual([...seen].sort(), ['a', 'b', 'c', 'd', 'e']);
});

test('shuffle: one track or nothing playable left stops rather than looping', () => {
  assert.equal(Q.onEnd('shuffle', { queue: [list[0]], current: list[0] }), null);
  assert.equal(Q.onEnd('shuffle', { queue: list, current: list[0], failed: new Set(['library:b', 'library:c', 'library:d', 'library:e']) }), null);
  assert.equal(Q.onEnd('shuffle', { queue: [], current: null }), null);
  assert.equal(Q.onEnd('shuffle', { queue: [list[0], list[1]], current: list[0], history: ['library:b', 'library:a'], rand: () => 0 }).id, 'b', 'two tracks alternate');
});

test('next and previous buttons: always move; shuffle goes back through what was played', () => {
  assert.equal(Q.nextOf('repeat', { queue: list, current: list[1] }).id, 'c', 'Next leaves a repeated track');
  assert.equal(Q.nextOf('stop', { queue: list, current: list[1] }).id, 'c');
  assert.equal(Q.prevOf('next', { queue: list, current: list[1] }).id, 'a');
  assert.equal(Q.prevOf('next', { queue: list, current: list[0] }), null);
  assert.equal(Q.prevOf('shuffle', { queue: list, current: list[3], history: ['library:a', 'library:e', 'library:d'] }).id, 'e');
  assert.equal(Q.prevOf('shuffle', { queue: list, current: list[3], history: ['library:d'] }), null);
  assert.equal(Q.prevOf('shuffle', { queue: list, current: list[3], history: ['library:a', 'library:e', 'library:d'], failed: new Set(['library:e']) }).id, 'a');
});

test('Previous twice goes to the one before, also when the phone still says the old place (27 Dec 2026)', () => {
  assert.equal(Q.previousRestarts(40, null), true, 'played a while: back to its start');
  assert.equal(Q.previousRestarts(2, null), false, 'just begun: the one before');
  assert.equal(Q.previousRestarts(0, 1000), false, 'pressed again');
  assert.equal(Q.previousRestarts(40, 1000), false, 'pressed again before the new place has arrived');
  assert.equal(Q.previousRestarts(40, 40000), true, 'much later it is a first press again');
  assert.equal(Q.previousRestarts(40, -5000), true, 'the clock of the phone was set back');
  const src = readFileSync(join(ROOT, 'src/listen/PlayerProvider.tsx'), 'utf8');
  assert.match(src, /previousRestarts\(status\?\.currentTime \?\? 0, ago\)/, 'the player asks it');
});

test('shuffle Previous goes back through the whole history, not back and forth (review finding)', () => {
  // Played a, c, e (now e). Previous four times, as the player does it (backTo, then start pushes the key).
  let h = ['library:a', 'library:c', 'library:e'], cur = list[4];
  const got = [];
  for (let i = 0; i < 4; i++) {
    const p = Q.prevOf('shuffle', { queue: list, current: cur, history: h });
    if (!p) break;
    h = Q.pushHistory(Q.backTo(h, p.key), p.key);
    cur = p; got.push(p.id);
  }
  assert.deepEqual(got, ['c', 'a']);
  assert.equal(Q.collectionOf('Sehaj Paath'), 'paath');
});

test('failed tracks: skipped only when played on, in a list, at most 3 in a row', () => {
  assert.equal(Q.afterFailure({ auto: true, queueSize: 5, skipsInARow: 0 }), 'skip');
  assert.equal(Q.afterFailure({ auto: true, queueSize: 5, skipsInARow: Q.MAX_SKIPS - 1 }), 'skip');
  assert.equal(Q.afterFailure({ auto: true, queueSize: 5, skipsInARow: Q.MAX_SKIPS }), 'stop');
  assert.equal(Q.afterFailure({ auto: false, queueSize: 5, skipsInARow: 0 }), 'stop', 'a tapped track shows its error');
  assert.equal(Q.afterFailure({ auto: true, queueSize: 1, skipsInARow: 0 }), 'stop');
  // A list where every link is dead ends after a bounded number of tries.
  const failed = new Set();
  let cur = list[0], skips = 0, tries = 0;
  while (cur && tries < 50) {
    tries++; failed.add(cur.key);
    if (Q.afterFailure({ auto: true, queueSize: list.length, skipsInARow: skips }) === 'stop') break;
    skips++; cur = Q.onEnd('shuffle', { queue: list, current: cur, failed, rand: () => 0.5 });
  }
  assert.ok(tries <= Q.MAX_SKIPS + 1, `stopped after ${tries} tries`);
});

test('history: bounded and without immediate duplicates', () => {
  let h = [];
  for (let i = 0; i < 250; i++) h = Q.pushHistory(h, `k${i % 7}`);
  assert.equal(h.length, 100);
  assert.deepEqual(Q.pushHistory(['a'], 'a'), ['a']);
});

test('saved choices are checked', () => {
  assert.deepEqual(Q.parseModes(null), Q.DEFAULT_END);
  assert.deepEqual(Q.parseModes('{bad'), Q.DEFAULT_END);
  assert.deepEqual(Q.parseModes('{"kirtan":"repeat","paath":"loop","other":3}'), { kirtan: 'repeat', paath: 'next', karaoke: 'stop', other: 'next' });
  assert.equal(Q.parseModes('{"karaoke":"next"}').karaoke, 'next', 'the karaoke choice is kept');
});

test('seek words say what they do, in seconds, and differ from track skipping', () => {
  assert.equal(Q.SEEK_TEXT.back, 'Back 10 sec');
  assert.equal(Q.SEEK_TEXT.forward, 'Forward 10 sec');
  assert.match(Q.SEEK_TEXT.backLabel, /10 seconds/);
});

test('wiring: the player and the Kirtan library use the queue', () => {
  const provider = readFileSync(join(ROOT, 'src/listen/PlayerProvider.tsx'), 'utf8');
  const now = readFileSync(join(ROOT, 'src/listen/NowPlaying.tsx'), 'utf8');
  const view = readFileSync(join(ROOT, 'src/kirtanlibrary/KirtanLibraryView.tsx'), 'utf8');
  assert.match(provider, /onEnd\(/, 'the end of a track asks onEnd');
  assert.match(provider, /afterFailure\(/, 'failures are bounded');
  assert.match(now, /SEEK_TEXT\.back/);
  assert.match(now, /SEEK_TEXT\.forward/);
  assert.match(now, /END_TEXT/);
  assert.doesNotMatch(now, /'play-back'|'play-forward'/, 'no arrow-only seek buttons');
  assert.match(view, /playList\(/, 'Kirtan library plays into a queue');
  assert.match(view, /startIn = \(e: KirtanEntry, collection: 'kirtan' \| 'karaoke' = 'kirtan'\)/, 'a tap plays the list as kirtan');
  assert.match(view, /startIn\(e, 'karaoke'\)/, 'Sing starts the Shabad as karaoke: no shuffle');
  assert.match(view, /current\.key !== it\.key \|\| collection !== 'karaoke'\) startIn\(e, 'karaoke'\)/, 'the same Shabad already playing as kirtan becomes karaoke too');
  assert.match(provider, /if \(cur && cur.key === it.key && sameSource/, 'the same Shabad again carries on where it is');
});

test('repeat all: loops the list, Next and Previous wrap, failed ones are skipped', () => {
  assert.equal(Q.onEnd('all', { queue: list, current: list[0] }).id, 'b');
  assert.equal(Q.onEnd('all', { queue: list, current: list[4] }).id, 'a', 'after the last, the first');
  assert.equal(Q.onEnd('all', { queue: list, current: list[4], failed: new Set(['library:a']) }).id, 'b');
  assert.equal(Q.nextOf('all', { queue: list, current: list[4] }).id, 'a');
  assert.equal(Q.prevOf('all', { queue: list, current: list[0] }).id, 'e', 'before the first, the last');
  assert.equal(Q.onEnd('all', { queue: [list[0]], current: list[0] }).id, 'a', 'one track repeats');
  assert.equal(Q.onEnd('all', { queue: [], current: null }), null);
});

test('repeat all exists only with feat_repeat_all', () => {
  assert.equal(Q.effectiveMode('all', false), 'next');
  assert.equal(Q.effectiveMode('all', true), 'all');
  assert.equal(Q.effectiveMode('shuffle', false), 'shuffle');
  assert.equal(Q.parseModes('{"kirtan":"all"}').kirtan, 'next', 'rejected while off');
  assert.equal(Q.parseModes('{"kirtan":"all"}', true).kirtan, 'all');
  assert.ok(!Q.END_MODES.includes('all') && Q.END_MODES_ALL.includes('all'));
  assert.match(readFileSync(join(ROOT, 'src/content.tsx'), 'utf8'), /feat_repeat_all: 'off'/);
  assert.match(readFileSync(join(ROOT, 'backend/server.js'), 'utf8'), /key: 'feat_repeat_all'/);
  assert.match(readFileSync(join(ROOT, 'src/listen/PlayerProvider.tsx'), 'utf8'), /\.on\('repeat_all'\)/, 'on() adds feat_ itself');
});
// Audio audit (Dec 2026): a station's automatic tries start afresh on every start the listener asks for.
test('station tries: only the player\'s own tries count up; a tap on Play starts the count afresh', () => {
  assert.equal(L.triesOf(L.NO_TRIES, 'radio:a'), 0);
  const used = { key: 'radio:a', n: L.STATION_RETRIES }; // both automatic tries used up
  assert.equal(L.autoRetry('radio', L.triesOf(used, 'radio:a')), false);
  assert.equal(L.triesOf(used, 'radio:b'), 0, 'another station has its own count');
  assert.deepEqual(L.triesAfterStart(used, true), used, 'the player\'s own retry keeps counting');
  const tapped = L.triesAfterStart(used, false);
  assert.equal(L.triesOf(tapped, 'radio:a'), 0, 'a tap on Play gives the station its tries again');
  assert.equal(L.autoRetry('radio', L.triesOf(tapped, 'radio:a')), true);
  assert.match(readFileSync(join(ROOT, 'src/listen/PlayerProvider.tsx'), 'utf8'),
    /stationTries\.current = triesAfterStart\(stationTries\.current, auto\)/, 'start() applies the rule');
});
// Back / Forward 10 s and the seek bar (also the web lock screen, which offers seeking for any recording): with a
// known length the jump stops just short of the end; with no length known yet (0, NaN) it must not jump to the start.
test('seekTarget keeps a jump inside a known length and never sends an unknown length to 0:00', () => {
  assert.equal(Q.seekTarget(40, 300), 40);
  assert.equal(Q.seekTarget(-5, 300), 0);
  assert.equal(Q.seekTarget(400, 300), 299, 'just short of the end');
  assert.equal(Q.seekTarget(50, 0), 50, 'unknown length: forward stays forward');
  assert.equal(Q.seekTarget(50, NaN), 50);
  assert.equal(Q.seekTarget(-3, 0), 0);
  assert.equal(Q.seekTarget(NaN, 300), 0);
  assert.equal(Q.seekTarget(0.5, 0.5), 0);
  const src = readFileSync(join(ROOT, 'src/listen/PlayerProvider.tsx'), 'utf8');
  assert.match(src, /player\.seekTo\(seekTarget\(\(status\.currentTime \|\| 0\) \+ seconds, status\.duration\)\)/, 'seekBy uses it');
  assert.match(src, /player\.seekTo\(seekTarget\(seconds, status\.duration\)\)/, 'seekTo uses it');
});
test('a live station whose stream closes by itself is connected again, a closing one at most twice in a row', () => {
  assert.deepEqual(L.afterDrop(600, 0), { again: true, n: 1 });
  assert.deepEqual(L.afterDrop(600, 2), { again: true, n: 1 }, 'it had played well: counted afresh');
  assert.deepEqual([L.afterDrop(3, 0), L.afterDrop(3, 1), L.afterDrop(3, 2)].map((x) => x.again), [true, true, false]);
  const src = readFileSync(join(ROOT, 'src/listen/PlayerProvider.tsx'), 'utf8');
  assert.match(src, /didJustFinish && itemRef\.current\?\.kind === 'radio'\)[\s\S]{0,300}if \(quiet \|\| hushed\.current\) return;[\s\S]{0,250}startRef\.current\(it, true\)/, 'never after a pause or the sleep timer');
});
test('the first report of a web sound that has just started is not a pause', () => {
  const s = (o) => ({ playing: false, isLoaded: true, isBuffering: false, didJustFinish: false, error: null, ...o });
  const m = (o) => ({ paused: false, ended: false, readyState: 4, ...o });
  assert.equal(L.webReport(s({}), m({})).playing, true, 'heard already, at position 0');
  assert.equal(L.webReport(s({ playing: true }), m({ readyState: 0 })).isLoaded, false, 'nothing has come yet: Connecting');
  assert.equal(L.webReport(s({}), m({ readyState: 2 })).isBuffering, true);
  for (const x of [m({ paused: true }), m({ ended: true }), undefined]) assert.equal(L.webReport(s({}), x).playing, false, 'a real pause stays one');
  assert.equal(L.webReport(s({ error: 'x' }), m({})).playing, false);
  assert.match(readFileSync(join(ROOT, 'src/listen/PlayerProvider.tsx'), 'utf8'), /Platform\.OS === 'web' \? webReport\(told/);
});
const load = (total, asked = []) => async (offset) => { asked.push(offset); const items = Array.from({ length: Math.max(0, Math.min(50, total - offset)) }, (_, i) => it(offset + i)); return { items, count: items.length, total }; };
await (async () => {
  let asked = [], more = Q.pagesAfter(load(120, asked), 50), q = Array.from({ length: 50 }, (_, i) => it(i)), p;
  do { p = await more(); q = Q.joined(q, p.items); } while (!p.done);
  test('a list longer than its first page goes on to its real end', () => { assert.deepEqual(asked, [50, 100]); assert.equal(q.length, 120); assert.equal(q[119].key, 'library:119'); });
  for (const [start, next, want] of [[50, 100, [100, 0]], [100, 0, [0, 50]]]) {
    asked = []; more = Q.pagesAfter(load(120, asked), next, start);
    do { p = await more(); } while (!p.done);
    test(`a list begun at row ${start} goes round to its beginning`, () => assert.deepEqual(asked, want));
  }
  asked = []; more = Q.pagesAfter(async (o) => { asked.push(o); if (asked.length === 1) throw new Error('offline'); return { items: [], count: 0, total: 120 }; }, 50);
  await more().catch(() => {}); p = await more();
  test('a page that did not come is asked for again; an empty one ends the list', () => { assert.deepEqual(asked, [50, 50]); assert.equal(p.done, true); });
})();
test('the next page is asked for near the end, with Shuffle at every recording', () => {
  assert.equal(Q.nearEnd('next', 10, 50), false);
  assert.equal(Q.nearEnd('next', 45, 50), true);
  assert.equal(Q.nearEnd('shuffle', 3, 50), true);
  assert.equal(Q.nearEnd('next', -1, 50), false);
  for (const f of ['src/kirtanlibrary/KirtanLibraryView.tsx', 'src/library/components.tsx', 'src/listen/useRagi.ts']) assert.match(readFileSync(join(ROOT, f), 'utf8'), /playList\([\s\S]*more/, f);
});
console.log(`\n${n} queue tests passed`);
