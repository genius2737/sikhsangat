// When the phone app asks for its update, with a clock of its own. Run: node src/updates/asking.test.mjs
import assert from 'node:assert/strict';
import { AGAIN_MS, GAP_MS, HOUR_MS, LOST_MS, makeAsker } from './asking.ts';
const MIN = 60_000, tests = [];
const test = (name, fn) => tests.push([name, fn]);
const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };

// A phone: its clock, whether the app is open, its internet, and a server that answers what the test says.
function phone({ answers = [], native = {}, file } = {}) {
  let t = 1_000_000, id = 0;
  const timers = new Map(), w = { asks: [], fetches: [], files: 0, open: true, net: true, most: 0, now: 0, answers, native: { starting: false, busy: false, pendingId: '', checkFailed: false, downloadFailed: false, checkedAt: 0, ...native } };
  const next = () => (w.answers.length > 1 ? w.answers.shift() : w.answers[0]);
  const job = async (f) => { w.now++; w.most = Math.max(w.most, w.now); try { return await f(); } finally { w.now--; } };
  w.ask = makeAsker({
    now: () => t, open: () => w.open, online: async () => w.net, native: () => w.native, changed: () => {},
    after: (ms, run) => { const k = ++id; timers.set(k, { at: t + ms, run }); return () => timers.delete(k); },
    check: () => job(async () => {
      w.asks.push((t - 1_000_000) / MIN); const a = w.net ? next() : 'down';
      if (a === 'silent') return new Promise(() => {});
      if (a === 'down') throw new Error('530');
      w.coming = a;
      if (a === 'unfit') return { isAvailable: false, reason: 'updatePreviouslyFailed' };
      return a === 'same' ? { isAvailable: false, reason: 'noUpdateAvailableOnServer' } : { isAvailable: true, manifest: { id: a.replace('broken-', '').toUpperCase() } };
    }),
    fetch: () => job(async () => { w.fetches.push(w.coming); if (w.coming.startsWith('broken-')) throw new Error('reset'); w.native = { ...w.native, pendingId: w.coming }; return { isNew: true }; }),
    ...(file ? { file: async () => { w.files++; return file(w); } } : {}),
  });
  w.run = async (ms) => { const end = t + ms; await settle(); for (;;) { const d = [...timers].filter(([, x]) => x.at <= end).sort((a, b) => a[1].at - b[1].at)[0]; if (!d) break; timers.delete(d[0]); t = Math.max(t, d[1].at); d[1].run(); await settle(); } t = end; await settle(); };
  w.sleep = (ms) => { t += ms; }; // the phone pauses an app's timers while it is not open
  return w;
}

test('the one try at the start failed: after a minute again, then more slowly, then each hour', async () => {
  const p = phone({ answers: ['down'], native: { checkFailed: true } });
  p.ask.wake(); await p.run(0); assert.equal(p.ask.look().asked, 'server'); assert.equal(p.asks.length, 0, 'not at once');
  await p.run(4 * HOUR_MS);
  assert.deepEqual(p.asks.map(Math.round), [1, 4, 14, 44, 104, 164, 224]); assert.equal(p.most, 1);
});
test('a server that is away for a moment: the update comes at the next try, once, and then it is ready', async () => {
  const p = phone({ answers: ['down', 'b'], native: { checkFailed: true } });
  p.ask.wake(); await p.run(10 * MIN);
  assert.deepEqual(p.asks, [1, 4]); assert.deepEqual(p.fetches, ['b']); assert.equal(p.ask.look().readyId, 'b');
  await p.run(5 * HOUR_MS); assert.deepEqual(p.fetches, ['b'], 'what is on the phone is not fetched again'); assert.ok(p.asks.length > 4, 'but a newer one is still asked for');
  p.answers = ['c']; await p.run(HOUR_MS); assert.deepEqual(p.fetches, ['b', 'c']); assert.equal(p.ask.look().readyId, 'c');
});
test('a download that broke off is tried again', async () => {
  const p = phone({ answers: ['broken-b', 'broken-b', 'b'], native: { checkedAt: 5 } });
  p.ask.wake(); await p.run(HOUR_MS); assert.equal(p.ask.look().asked, 'broke');
  await p.run(MIN); assert.equal(p.ask.look().asked, 'broke'); await p.run(3 * MIN); assert.equal(p.ask.look().readyId, 'b'); assert.equal(p.fetches.length, 3);
  const q = phone({ answers: ['b'], native: { downloadFailed: true, checkedAt: 5 } });
  q.ask.wake(); await q.run(0); assert.equal(q.ask.look().asked, 'broke', 'the one of the start too'); await q.run(MIN); assert.equal(q.ask.look().readyId, 'b');
});
test('never while the app is not open; when it is opened again after a failed try, at once', async () => {
  const p = phone({ answers: ['down', 'b'], native: { checkFailed: true } });
  p.ask.wake(); await p.run(MIN); p.open = false; await p.run(3 * HOUR_MS); assert.equal(p.asks.length, 1, 'closed: nothing');
  p.open = true; p.ask.front(); await p.run(0); assert.equal(p.ask.look().readyId, 'b');
  const q = phone({ answers: ['down'], native: { checkFailed: true } });
  q.ask.wake(); await q.run(0); for (let i = 0; i < 20; i++) { q.ask.front(); await q.run(1000); } assert.equal(q.asks.length, 0, 'in and out again is no reason to ask all the time');
  await q.run(GAP_MS); assert.equal(q.asks.length, 1);
});
test('timers stand still while the phone sleeps: what is due is asked when the app is opened', async () => {
  const p = phone({ answers: ['same', 'b'], native: { checkedAt: 5 } });
  p.ask.wake(); await p.run(0); assert.equal(p.ask.look().asked, 'newest'); assert.equal(p.ask.look().at, 5);
  p.sleep(20 * MIN); p.ask.front(); await p.run(0); assert.equal(p.asks.length, 0, 'less than an hour: nothing new to ask');
  p.sleep(HOUR_MS); p.ask.front(); await p.run(0); assert.equal(p.asks.length, 1);
});
test('open for days without being closed: asked each hour', async () => {
  const p = phone({ answers: ['same'], native: { checkedAt: 5 } });
  p.ask.wake(); await p.run(48 * HOUR_MS); assert.equal(p.asks.length, 48);
});
test('no internet is said as that, and when it is back it is asked within seconds', async () => {
  const p = phone({ answers: ['b'], native: { checkFailed: true } }); p.net = false;
  p.ask.wake(); await p.run(15 * MIN); assert.equal(p.ask.look().asked, 'offline'); const n = p.asks.length;
  await p.run(5 * MIN); p.net = true; p.ask.back(); await p.run(5000); assert.equal(p.asks.length, n + 1); assert.equal(p.ask.look().readyId, 'b');
  const q = phone({ answers: ['down'], native: { checkFailed: true } }); q.ask.wake(); await q.run(50 * MIN); const k = q.asks.length; q.ask.back(); await q.run(4000); assert.equal(q.asks.length, k + 1); await q.run(MIN); assert.equal(q.asks.length, k + 2, 'the steps begin again');
  p.ask.back(); p.ask.back(); await p.run(5 * MIN); assert.equal(p.asks.length, n + 1, 'an internet that comes and goes asks nothing when all is well');
});
test('never two at once: by hand during a try, and expo-updates\' own try at the start', async () => {
  const p = phone({ answers: ['same'], native: { starting: true, busy: true } });
  p.ask.wake(); p.ask.front(); p.ask.back(); await p.run(30 * MIN); assert.equal(p.asks.length, 0, 'it waits for the one at the start, however slow');
  p.native = { ...p.native, starting: false, busy: false, checkedAt: 9 }; p.ask.wake(); await p.run(0); assert.equal(p.ask.look().asked, 'newest');
  const a = p.ask.byHand(), b = p.ask.byHand(); assert.equal(a, b); assert.equal(p.ask.look().checking, true); await p.run(0); assert.equal(p.asks.length, 1); assert.equal(p.most, 1);
});
test('a try nobody ever answers is given up, and the next one is made', async () => {
  const p = phone({ answers: ['silent', 'b'], native: { checkedAt: 5 } });
  p.ask.wake(); await p.run(HOUR_MS + LOST_MS); assert.equal(p.ask.look().asked, 'server'); await p.run(AGAIN_MS[0]); assert.equal(p.ask.look().readyId, 'b');
  const q = phone({ answers: ['silent'], native: { checkedAt: 5 } });
  q.ask.wake(); await q.run(HOUR_MS); q.native = { ...q.native, busy: true }; await q.run(HOUR_MS); assert.equal(q.asks.length, 1); assert.equal(q.ask.look().checking, true, 'one that is still going on is left to go on');
});
test('the update came while the app started: it is ready, after one look whether it can start here', async () => {
  const p = phone({ answers: ['b'], native: { pendingId: 'b', checkedAt: 5 } });
  p.ask.wake(); assert.equal(p.ask.look().readyId, ''); await p.run(0); assert.equal(p.ask.look().readyId, 'b'); assert.equal(p.fetches.length, 0);
  const off = phone({ answers: ['down'], native: { pendingId: 'b', checkedAt: 5 } });
  off.ask.wake(); await off.run(0); assert.equal(off.ask.look().readyId, 'b', 'nobody could say: it is offered');
});
test('an update that did not start on this phone is not offered again and again; the next one is', async () => {
  const p = phone({ answers: ['unfit', 'unfit', 'c'], native: { pendingId: 'b', checkedAt: 5 } });
  p.ask.wake(); await p.run(0); assert.equal(p.ask.look().readyId, ''); assert.equal(p.ask.look().asked, 'unfit');
  await p.run(HOUR_MS); assert.equal(p.fetches.length, 0); await p.run(HOUR_MS); assert.equal(p.ask.look().readyId, 'c');
});
test('started anew by "Use it now", where the phone makes no try of its own: asked after a minute', async () => {
  const p = phone({ answers: ['same'] }); p.ask.wake(); await p.run(0); assert.equal(p.asks.length, 0); await p.run(MIN); assert.equal(p.asks.length, 1);
});
test('by hand it asks at once, whatever was before', async () => {
  const p = phone({ answers: ['down', 'same'], native: { checkFailed: true } });
  p.ask.wake(); await p.run(0); p.ask.byHand(); await p.run(0); assert.equal(p.ask.look().asked, 'server'); p.ask.byHand(); await p.run(0); assert.equal(p.ask.look().asked, 'newest');
  await p.run(HOUR_MS - 1); assert.equal(p.asks.length, 2);
});
test('a phone whose clock was years ahead and is put right asks again within the hour, and not all the time', async () => {
  const p = phone({ answers: ['same'], native: { checkedAt: 5 } });
  p.ask.wake(); await p.run(0); p.sleep(-3 * 365 * 24 * HOUR_MS); p.ask.front(); await p.run(0); assert.equal(p.asks.length, 0);
  await p.run(HOUR_MS); assert.equal(p.asks.length, 1); await p.run(3 * HOUR_MS); assert.equal(p.asks.length, 4);
  const q = phone({ answers: ['down', 'b'], native: { checkFailed: true } }); q.ask.wake(); await q.run(MIN); assert.equal(q.asks.length, 1);
  q.sleep(-24 * HOUR_MS); q.ask.front(); await q.run(GAP_MS); assert.equal(q.ask.look().readyId, 'b', 'after a failed try it is asked as soon as ever');
});
test('the newest app file: asked with each try, and again when the server did not say', async () => {
  let says = false; const p = phone({ answers: ['same'], native: { checkedAt: 5 }, file: () => says });
  p.ask.wake(); await p.run(0); assert.equal(p.files, 1); await p.run(2 * MIN); assert.equal(p.files, 1); await p.run(MIN); assert.equal(p.files, 2);
  says = true; await p.run(10 * MIN); assert.equal(p.files, 3); await p.run(50 * MIN); assert.equal(p.files, 3);
});
for (const [name, fn] of tests) { try { await fn(); console.log('ok  :', name); } catch (e) { console.error('FAIL:', name, e); process.exit(1); } }
console.log('\nasking: all passed');
