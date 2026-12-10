// Tests for the phone's points queue (src/points/queue.ts). Run: npm run test:points (Node 22.18+)
import assert from 'node:assert/strict';
import { MAX_EVENTS, afterSend, guestPoints, makeEvent, nextBatch, offerCount, parse, record, empty, unsent } from './queue.ts';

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
console.log(n + ' tests passed');
