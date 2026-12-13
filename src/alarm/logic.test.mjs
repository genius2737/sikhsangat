// Tests for src/alarm/logic.ts. Run: npm run test:alarm
import assert from 'node:assert/strict';
import * as L from './logic.ts';

const track = { key: 'kirtan:1', title: 'Sukhmani' };
let n = 0; const t = (name, fn) => { fn(); n++; };
t('default is off', () => assert.equal(L.cleanAlarm(null).enabled, false));
t('on needs a track and a day', () => {
  assert.equal(L.cleanAlarm({ enabled: true, track: null }).enabled, false);
  assert.equal(L.cleanAlarm({ enabled: true, track, days: [] }).enabled, false);
  assert.equal(L.cleanAlarm({ enabled: true, track, days: [2] }).enabled, true);
});
t('bad input is clamped or dropped', () => {
  const a = L.cleanAlarm({ enabled: true, hour: 99, minute: -4, days: [0, 8, 3, 3, 'x', 2], track: { key: 'k'.repeat(500), title: '  a \n b ' }, snooze: 7 });
  assert.equal(a.hour, 23); assert.equal(a.minute, 0); assert.deepEqual(a.days, [2, 3]); assert.equal(a.track.key.length, 200); assert.equal(a.track.title, 'a b'); assert.equal(a.snooze, 10);
});
t('parseAlarm survives bad JSON', () => { assert.deepEqual(L.parseAlarm('{oops'), L.DEFAULT_ALARM); assert.deepEqual(L.parseAlarm(null), L.DEFAULT_ALARM); });
t('snooze date', () => { assert.equal(L.snoozeDate(0, 10).getTime(), 600000); assert.equal(L.snoozeDate(0, 9999).getTime(), 3600000); });
t('days text', () => { assert.equal(L.describeDays([1, 2, 3, 4, 5, 6, 7]), 'Every day'); assert.equal(L.describeDays([7, 2]), 'Mon, Sat'); assert.equal(L.describeDays([]), 'No days chosen'); });
t('summary', () => { assert.equal(L.alarmSummary(L.DEFAULT_ALARM), 'Off'); assert.equal(L.alarmSummary(L.cleanAlarm({ enabled: true, track, days: [2] })), '04:00, Mon, Sukhmani'); });
t('ids cover 7 days; limits are stated', () => { assert.equal(L.ALARM_IDS.length, 7); assert.ok(L.LIMITS.join(' ').includes('silent') && L.LIMITS.join(' ').includes('Battery')); });
console.log(`alarm logic: ${n} tests passed`);
