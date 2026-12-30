// Tests for src/dailyquote/remind.ts with the Expo modules faked. Run: npm run test:daily-quote
import assert from 'node:assert/strict';
import '../../scripts/test-mocks/register.mjs';
const { syncQuoteReminder } = await import('./remind.ts');
const { PREFS_KEY, REMINDER_ID, TEXT } = await import('./logic.ts');
const fake = await import('../../scripts/test-mocks/expo-notifications.mjs');
const n = globalThis.__n, store = globalThis.__store;
globalThis.__os = 'android';
const keep = (v) => store.set(PREFS_KEY, JSON.stringify(v));
const reminder = { enabled: true, hour: 6, minute: 45 };

fake.reset(); store.delete(PREFS_KEY);
await syncQuoteReminder('pa', true);
assert.equal(n.scheduled.length + n.cancelled.length, 0, 'nothing chosen: nothing is touched');
// Set while the app was in English, then the app is turned to Punjabi: the reminder comes in Punjabi at the same time.
keep({ lang: 'en', reminder });
await syncQuoteReminder('pa', true);
assert.equal(n.scheduled.length, 1); const [s] = n.scheduled;
assert.deepEqual([s.identifier, s.trigger.hour, s.trigger.minute, s.content.title, s.content.body, s.content.data.url], [REMINDER_ID, 6, 45, TEXT.reminderTitle.pa, TEXT.reminderBody.pa, '/daily-quote']);
assert.equal(n.requests, 0, 'no permission question at app start');
// A language chosen on the page itself stays.
fake.reset(); keep({ lang: 'hi', own: true, reminder });
await syncQuoteReminder('pa', true);
assert.equal(n.scheduled[0].content.title, TEXT.reminderTitle.hi);
// Off, no permission, or the page switched off: nothing is set.
fake.reset(); keep({ lang: 'en', reminder: { ...reminder, enabled: false } }); await syncQuoteReminder('en', true); assert.equal(n.scheduled.length, 0);
fake.reset(); keep({ lang: 'en', reminder }); n.perm = { granted: false, canAskAgain: true }; await syncQuoteReminder('en', true); assert.equal(n.scheduled.length + n.requests, 0);
fake.reset(); await syncQuoteReminder('en', false); assert.deepEqual([n.scheduled.length, n.cancelled], [0, [REMINDER_ID]]); assert.equal(JSON.parse(store.get(PREFS_KEY)).reminder.enabled, true, 'the choice is kept');
console.log('daily quote reminder ok');
