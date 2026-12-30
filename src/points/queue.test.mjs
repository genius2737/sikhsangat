// Tests for the phone's points queue (src/points/queue.ts). Run: npm run test:points (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reading, MAX_EVENTS, afterSend, guestPoints, makeEvent, nextBatch, offerCount, parse, record, empty, unsent, since, spend, timeKey, finish, countMalas, resetMalas, backMalas, needsOffer, moveTo, keepHere } from './queue.ts';
import { nickProblem, WORDS } from './strings.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const now = Date.now();
const japji = (id, mins = 30) => ({ id, type: 'paath', baniId: 2, ts: now - mins * 60000, durationSec: 900, tz: 'Asia/Kolkata', tzOffsetMin: 330 });

test('record keeps a real paath once, never twice', () => {
  let l = record(empty(), japji('aaaaaaaa1'), undefined, now);
  l = record(l, japji('aaaaaaaa1'), undefined, now);
  assert.equal(l.events.length, 1);
});
test('record drops what the server would refuse (too fast)', () => {
  assert.equal(record(empty(), { ...japji('aaaaaaaa2'), durationSec: 20 }, undefined, now).events.length, 0);
});
test('makeEvent gives a valid event', () => {
  const e = makeEvent('mala', 300, undefined, now);
  assert.equal(record(empty(), e, undefined, now).events.length, 1);
  assert.match(e.id, /^[a-z0-9]{16}$/);
});
test('guest points are worked out from the events', () => {
  const l = record(empty(), japji('aaaaaaaa3'), undefined, now);
  assert.ok(guestPoints(l, undefined, now).total >= 5);
});
test('offline events are queued, batched and not sent twice after a call', () => {
  let l = empty();
  for (let i = 0; i < 3; i++) l = record(l, japji('bbbbbbbb' + i, 300 - i * 60), undefined, now);
  assert.equal(offerCount(l), 3);
  l = afterSend(l, nextBatch(l).map((e) => e.id));
  assert.equal(unsent(l).length, 0);
});
test('a refused event is dropped from the phone', () => {
  let l = record(empty(), japji('cccccccc1'), undefined, now);
  l = afterSend(l, ['cccccccc1'], ['cccccccc1']);
  assert.equal(l.events.length, 0);
});
test('the list is capped and bad saved text gives an empty list', () => {
  assert.equal(parse('{{').events.length, 0);
  const big = JSON.stringify({ events: Array.from({ length: MAX_EVENTS + 50 }, (_, i) => ({ id: 'd' + i, ts: now })), sent: [] });
  assert.equal(parse(big).events.length, MAX_EVENTS);
});
// ---------- finishing a paath or a mala ----------
const read = (l, key, mins, from = now) => { for (let i = 0; i <= mins * 4; i++) l = spend(l, key, i ? since(l, key, from + i * 15000) : 0, from + i * 15000); return l; };
test('a paath counts only after enough reading time', () => {
  let l = read(empty(), timeKey('paath', 2), 3);
  assert.equal(finish(l, 'paath', 2, undefined, now + 3 * 60000).events.length, 0);
  l = read(l, timeKey('paath', 2), 8, now + 3 * 60000);
  l = finish(l, 'paath', 2, undefined, now + 11 * 60000);
  assert.equal(l.events.length, 1);
  assert.equal(l.time.b2, undefined);
  assert.equal(finish(l, 'paath', 2, undefined, now + 11 * 60000).events.length, 1);
});
test('one reading is one paath: a phone left on the last line does not count another', () => {
  assert.deepEqual(reading(false, false), { counted: false, gathers: true }, 'reading');
  assert.deepEqual(reading(false, true), { counted: false, gathers: true }, 'at the end, not counted yet');
  assert.deepEqual(reading(true, true), { counted: true, gathers: false }, 'left open on the last line');
  assert.deepEqual(reading(true, false), { counted: false, gathers: true }, 'back up to read it again');
  assert.match(readFileSync(new URL('./store.ts', import.meta.url), 'utf8'), /if \(!r\.gathers\) return;/);
});
test('time cannot reach back over the one finished before', () => {
  let l = read(empty(), 'b9', 5);
  l = read(l, 'mala', 5);
  l = finish(l, 'mala', undefined, undefined, now + 5 * 60000);
  assert.equal(finish(l, 'paath', 9, undefined, now + 6 * 60000).events.length, 1);
});
test('a mala counts once at 108, and not again after undo', () => {
  let l = read(empty(), 'mala', 3);
  l = countMalas(l, 'd', 107, undefined, now + 3 * 60000);
  assert.equal(l.events.length, 0);
  l = countMalas(l, 'd', 108, undefined, now + 3 * 60000);
  l = countMalas(l, 'd', 107, undefined, now + 3 * 60000);
  l = countMalas(read(l, 'mala', 3, now + 4 * 60000), 'd', 108, undefined, now + 7 * 60000);
  assert.equal(l.events.length, 1);
  l = countMalas(resetMalas(l, 'd'), 'd', 108, undefined, now + 20 * 60000);
  assert.equal(l.malas.d, 1);
});
test('"Start over" taken back: malas counted before and since are each credited once', () => {
  const day = (l, n, at) => countMalas(read(l, 'mala', 3, at), 'd', n, undefined, at + 3 * 60000);
  let l = day(empty(), 108, now);
  l = resetMalas(l, 'd');
  assert.equal(backMalas(l, 'd', 108).malas.d, 1, 'nothing counted since: as it was');
  assert.equal(day(backMalas(l, 'd', 150), 151, now + 20 * 60000).events.length, 1, 'the mala of before is not credited again');
  l = day(l, 108, now + 20 * 60000);
  l = backMalas(l, 'd', 108); // the count is 216 now: one mala before, one since
  assert.equal(l.events.length, 2);
  l = day(l, 217, now + 40 * 60000);
  assert.equal(l.events.length, 2, 'both are credited already');
  l = day(l, 324, now + 60 * 60000);
  assert.equal(l.events.length, 3);
});
test('a mala counted too fast does not count', () => {
  const l = countMalas(spend(empty(), 'mala', 30, now), 'd', 108, undefined, now);
  assert.equal(l.events.length, 0);
});
test('the sign-in offer: move them, or keep them on the phone', () => {
  const l = record(empty(), japji('eeeeeeeee1'), undefined, now);
  assert.equal(needsOffer(l, 'asha'), true);
  assert.equal(unsent(moveTo(l, 'asha')).length, 1);
  const kept = keepHere(l, 'asha');
  assert.equal(unsent(kept).length, 0);
  assert.equal(kept.events.length, 1);
  assert.equal(parse(JSON.stringify(kept)).owner, 'asha');
});
test('what is wrong with a nickname is said in the page\'s language', () => {
  const api = readFileSync(new URL('../../backend/pointsapi.js', import.meta.url), 'utf8');
  for (const said of api.match(/err\('nickname', '[^']+'/g).map((x) => x.slice(17, -1))) {
    assert.equal(nickProblem('en', said), said);
    for (const l of ['pa', 'hi']) { assert.doesNotMatch(nickProblem(l, said), /[A-Za-z]/); assert.notEqual(nickProblem(l, said), WORDS[l].couldNot, said); }
  }
  assert.equal(nickProblem('pa', 'That nickname is taken. Try another.'), WORDS.pa.taken);
  assert.equal(nickProblem('hi', 'Cannot reach the server'), WORDS.hi.couldNot);
});
test('the private diary never speaks of points', () => {
  assert.match(readFileSync(new URL('../../app/seva/index.tsx', import.meta.url), 'utf8'), /say\(diary \? w\.daysOnPhone : w\.onPhone\)/);
  for (const [l, point] of [['en', /point/i], ['pa', /ਅੰਕ/], ['hi', /अंक/]]) { assert.match(WORDS[l].onPhone, point); assert.doesNotMatch(WORDS[l].daysOnPhone, point); }
});
console.log(n + ' tests passed');
