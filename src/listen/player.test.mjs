// Gaps in the shared player's rules (src/listen/logic.ts and queue.ts): retry, playable address, row filters, stepping
// through the queue, labels and the skip messages. Tests only. Run: npm run test:player   (Node 22.18+ runs .ts imports)
import assert from 'node:assert/strict';
import {
  EMPTY_SAVED, LOAD_TIMEOUT_MS, SLEEP_MINUTES, STALL_MS, STATION_RETRIES, STATION_RETRY_MS,
  autoRetry, isPlayableUrl, isRecording, isShownRow, linkHost, opensOfficialPage, phaseLabel, queueStep,
} from './logic.ts';
import { END_MODES, END_OF_LIST, RESTART_AT, SEEK_STEP, STOP_AFTER_SKIPS, skipNote } from './queue.ts';
import { MAX_SKIPS } from './queue.ts';

let n = 0;
function test(name, fn) { try { fn(); n++; } catch (e) { console.error(`FAIL ${name}\n`, e); process.exitCode = 1; } }

test('only radio is live; every other kind is a recording', () => {
  assert.equal(isRecording('radio'), false);
  for (const k of ['kirtan', 'library', 'vyakhya']) assert.equal(isRecording(k), true);
});
test('a radio station retries a set number of times, a recording never', () => {
  assert.equal(autoRetry('radio', 0), true);
  assert.equal(autoRetry('radio', STATION_RETRIES - 1), true);
  assert.equal(autoRetry('radio', STATION_RETRIES), false);
  assert.equal(autoRetry('kirtan', 0), false);
});
test('timers and sleep choices are sane', () => {
  assert.ok(LOAD_TIMEOUT_MS >= STALL_MS && STATION_RETRY_MS > 0);
  assert.deepEqual([...SLEEP_MINUTES], [...SLEEP_MINUTES].sort((a, b) => a - b));
  assert.ok(SLEEP_MINUTES.every((m) => Number.isInteger(m) && m > 0));
});
test('a playable address is one http(s) address with no spaces', () => {
  for (const u of ['https://a.com/x.mp3', 'HTTP://a.com/x', 'http://1.2.3.4:8000/live']) assert.equal(isPlayableUrl(u), true, u);
  for (const u of ['', 'ftp://a.com/x', 'javascript:alert(1)', 'https://a.com/a b', 'https://', 'a.com/x.mp3', 'file:///c/x.mp3']) assert.equal(isPlayableUrl(u), false, u);
});
test('hidden and needs-review rows are not shown; junk is not a row', () => {
  assert.equal(isShownRow({ status: 'hidden' }), false);
  assert.equal(isShownRow({ status: 'needs review' }), false);
  assert.equal(isShownRow({ status: 'live' }), true);
  assert.equal(isShownRow({}), true);
  for (const r of [null, undefined, 0, 'x']) assert.equal(isShownRow(r), false);
});
test('only an "official page" row opens the official page', () => {
  assert.equal(opensOfficialPage({ opens: 'official page' }), true);
  assert.equal(opensOfficialPage({ opens: 'player' }), false);
  assert.equal(opensOfficialPage(null), false);
  assert.equal(opensOfficialPage({}), false);
});
test('linkHost drops the scheme, www and the path', () => {
  assert.equal(linkHost('https://www.sikhnet.com/a/b?c=1'), 'sikhnet.com');
  assert.equal(linkHost('http://play.sikhnet.com'), 'play.sikhnet.com');
});
test('queueStep moves one track and stops at both ends', () => {
  const q = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];
  assert.equal(queueStep(q, 'a', 1).key, 'b');
  assert.equal(queueStep(q, 'c', -1).key, 'b');
  assert.equal(queueStep(q, 'c', 1), null);
  assert.equal(queueStep(q, 'a', -1), null);
  assert.equal(queueStep(q, 'zzz', 1), null);
  assert.equal(queueStep(q, null, 1), null);
  assert.equal(queueStep([], 'a', 1), null);
});
test('every state has a label; idle shows nothing', () => {
  assert.equal(phaseLabel.idle, '');
  for (const p of ['loading', 'playing', 'buffering', 'paused', 'error']) assert.ok(phaseLabel[p].length > 0, p);
});
test('nothing saved starts empty', () => { assert.deepEqual(EMPTY_SAVED, { last: null, tab: null }); });
test('queue constants and messages', () => {
  assert.deepEqual([...END_MODES], ['next', 'shuffle', 'repeat', 'stop']);
  assert.ok(RESTART_AT > 0 && RESTART_AT < 1);
  assert.equal(SEEK_STEP, 10);
  assert.equal(skipNote(1), 'Skipped a recording that would not play.');
  assert.equal(skipNote(3), 'Skipped 3 recordings that would not play.');
  assert.ok(STOP_AFTER_SKIPS.startsWith(`${MAX_SKIPS} recordings`));
  assert.equal(END_OF_LIST, 'End of the list.');
});

if (!process.exitCode) console.log(`player gaps: ${n} tests passed`);
