// Tests for src/alarm/logic.ts. Run: npm run test:alarm
import assert from 'node:assert/strict';
import * as L from './logic.ts';
import fs from 'node:fs';
import { ALARM_TEXT, alarmText } from './strings.ts';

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
t('a pick keeps how to play it; bad addresses are dropped', () => {
  const lib = { key: 'library:t1', title: 'Tu Mera Raakha', url: 'https://www.sikhlive.com/a.mp3', artist: 'Bhai X', kind: 'library' };
  const p = L.pickedTrack(lib);
  assert.deepEqual(p, { key: 'library:t1', title: 'Tu Mera Raakha', url: 'https://www.sikhlive.com/a.mp3', artist: 'Bhai X', kind: 'library' });
  assert.deepEqual(L.parseAlarm(JSON.stringify({ track: p })).track, p, 'kept through storage');
  assert.deepEqual(L.trackItem(p), { key: 'library:t1', id: 't1', kind: 'library', title: 'Tu Mera Raakha', artist: 'Bhai X', theme: '', note: '', url: 'https://www.sikhlive.com/a.mp3', license: '' });
  assert.deepEqual(L.pickedTrack({ ...lib, url: 'javascript:x' }), { key: 'library:t1', title: 'Tu Mera Raakha' }, 'no https address: key and title only');
  assert.equal(L.trackItem({ key: 'kirtan:1', title: 'Old' }), null, 'an older alarm has nothing to play by itself');
  assert.equal(L.pickedTrack({ ...lib, key: 'radio-stream:s1', kind: 'radio' }).kind, 'radio');
});
t('L8: the alarm page opened with no alarm says so, and never looks for a kirtan nobody chose', () => {
  const set = L.cleanAlarm({ enabled: true, track, days: [2] });
  assert.equal(L.alarmPage(null, undefined), 'loading');
  assert.equal(L.alarmPage(L.DEFAULT_ALARM, undefined), 'none');
  assert.equal(L.alarmPage({ ...set, enabled: false }, ''), 'none');
  assert.equal(L.alarmPage(L.DEFAULT_ALARM, undefined, true), 'web', 'the website: no way to set one is promised');
  assert.equal(L.alarmPage(set, undefined), 'set', 'opened by hand: it says when it rings');
  assert.equal(L.alarmPage(set, track.key), 'ring');
  assert.equal(L.alarmPage(L.DEFAULT_ALARM, track.key), 'ring', 'a snooze or a test still plays');
  const page = fs.readFileSync(new URL('../../app/alarm.tsx', import.meta.url), 'utf8');
  assert.ok(page.indexOf("'No alarm set'") > -1 && page.indexOf("'No alarm set'") < page.indexOf('Looking for your kirtan'), 'said before the search');
  assert.match(page, /settings\?page=reminders/);
});
t('Punjabi and Hindi drafts for every alarm word, used only with the switch on', () => {
  for (const [en, v] of Object.entries(ALARM_TEXT)) {
    assert.ok(/[\u0A00-\u0A7F]/.test(v.pa), `Punjabi has no Gurmukhi: ${en}`);
    assert.ok(/[\u0900-\u097F]/.test(v.hi), `Hindi has no Devanagari: ${en}`);
    for (const hole of en.match(/\{\w+\}/g) || []) assert.ok(v.pa.includes(hole) && v.hi.includes(hole), `hole ${hole} kept: ${en}`);
  }
  assert.equal(alarmText('pa', 'Days'), 'ਦਿਨ');
  assert.equal(alarmText('pa', 'Days', undefined, false), 'Days');
  assert.equal(alarmText('hi', 'Snoozed for {n} minutes.', { n: 5 }), '5 मिनट के लिए स्नूज़ किया।');
  for (const d of L.DAYS) assert.ok(ALARM_TEXT[d.short] && ALARM_TEXT[d.long], d.long);
  for (const l of L.LIMITS) assert.ok(ALARM_TEXT[l], l);
  assert.equal(L.alarmSummary(L.cleanAlarm({ enabled: true, track, days: [2] }), (en) => alarmText('hi', en)), '04:00, सोम, Sukhmani');
  // Every at('...') in the alarm's screens has a draft.
  const used = ['../../app/alarm.tsx', '../../app/settings.tsx'].flatMap((f) => [...fs.readFileSync(new URL(f, import.meta.url), 'utf8').matchAll(/\bat\((['"])((?:(?!\1).)+)\1/g)].map((m) => m[2].replace(/\\'/g, "'")));
  assert.ok(used.length > 20);
  for (const en of used) assert.ok(ALARM_TEXT[en], `no draft for: ${en}`);
  assert.ok(fs.readFileSync(new URL('../../docs/NATIVE-CHECK-ALARM.csv', import.meta.url), 'utf8').split('\n').length > Object.keys(ALARM_TEXT).length, 'every draft is in the native check sheet');
});
t('the alarm is on by default; the website shows a note, not a switch that cannot work', () => {
  assert.match(fs.readFileSync(new URL('../content.tsx', import.meta.url), 'utf8'), /feat_kirtan_alarm: 'on'/);
  assert.match(fs.readFileSync(new URL('../../backend/server.js', import.meta.url), 'utf8'), /MVP_ON = \[[^\]]*'feat_kirtan_alarm'/s);
  const set = fs.readFileSync(new URL('../../app/settings.tsx', import.meta.url), 'utf8');
  assert.match(set, /if \(Platform\.OS === 'web'\) \{\s*return \(/);
  const lay = fs.readFileSync(new URL('../../app/_layout.tsx', import.meta.url), 'utf8');
  assert.match(lay, /cancelAlarmNotifications\(\)/, 'switched off in the dashboard: nothing rings');
});
console.log(`alarm logic: ${n} tests passed`);
