// Tests for src/readerState.ts: where each bani was left (resume), what was read to the end today (reading progress)
// and the auto-scroll speed, saved on the phone. AsyncStorage and React are faked (scripts/test-mocks). Each case
// imports its own copy of the module (a ?case= query), so module state never leaks from one case to the next.
import assert from 'node:assert/strict';
import '../scripts/test-mocks/register.mjs';
import { fraction, localDay } from './reader/position.ts';

const KEY = 'sangat-saathi:reader:v1';
const store = (globalThis.__store ??= new Map());
const fresh = (name) => import(`./readerState.ts?case=${name}`);
const settle = () => new Promise((r) => setTimeout(r, 400)); // the store writes 300 ms after the last change
const disk = () => JSON.parse(store.get(KEY));

let passed = 0;
const test = async (name, fn) => {
  try { await fn(); passed++; console.log('ok  :', name); } catch (e) { console.error('FAIL:', name, e); process.exitCode = 1; }
};

await test('load: a damaged saved entry is dropped, good ones are kept, the speed is read back', async () => {
  store.clear();
  store.set(KEY, JSON.stringify({
    pos: { 'bani:2': { verse: 1, ratio: 0, y: 0, at: 1, of: 40 }, 'bani:3': { verse: 7, ratio: 0.25, y: 900, at: 2, of: 20 }, 'bani:9': 'broken', 'bani:10': { verse: -3 } },
    read: { '2026-12-01': ['bani:3', 7], 'not a day': ['bani:2'] },
    speed: 2,
  }));
  const R = await fresh('load');
  assert.equal(R.isReaderStateLoaded(), false, 'not loaded before the first read');
  await R.loadReaderState();
  const s = R.getReaderState();
  assert.equal(R.isReaderStateLoaded(), true);
  assert.deepEqual(Object.keys(s.pos).sort(), ['bani:2', 'bani:3']);
  assert.deepEqual(s.pos['bani:3'], { verse: 7, ratio: 0.25, y: 900, at: 2, of: 20 });
  assert.deepEqual(s.read, { '2026-12-01': ['bani:3'] });
  assert.equal(s.speed, 2);
  assert.equal(fraction(s.pos['bani:3']), 0.3625, 'progress shown in lists: (7 + 0.25) of 20 verses');
  assert.equal(R.loadReaderState(), R.loadReaderState(), 'storage is read once');
});

await test('resume: a position saved before the saved copy finished loading wins over it, and nothing on disk is lost', async () => {
  store.clear();
  store.set(KEY, JSON.stringify({ pos: { 'bani:2': { verse: 1, ratio: 0, y: 0, at: 1, of: 40 }, 'bani:3': { verse: 7, ratio: 0.25, y: 900, at: 2, of: 20 } }, read: { '2026-12-01': ['bani:3'] }, speed: 2 }));
  const R = await fresh('early');
  R.savePosition('bani:2', { verse: 12, ratio: 0.5, y: 1500, of: 40 });
  await R.loadReaderState();
  const s = R.getReaderState();
  assert.equal(s.pos['bani:2'].verse, 12, 'the newer spot in this session');
  assert.equal(s.pos['bani:3'].verse, 7, 'the other bani from disk');
  assert.deepEqual(s.read, { '2026-12-01': ['bani:3'] });
  await settle();
  const d = disk();
  assert.equal(d.pos['bani:2'].verse, 12, 'written back with the new spot');
  assert.equal(d.pos['bani:3'].verse, 7, 'the early write did not wipe the saved copy');
});

await test('speed: a speed chosen before the saved copy finished loading is kept (anything written before the load wins)', async () => {
  store.clear();
  store.set(KEY, JSON.stringify({ pos: {}, read: {}, speed: 2 }));
  const R = await fresh('speed');
  R.setSpeed(R.SPEEDS[0]);
  await R.loadReaderState();
  assert.equal(R.getReaderState().speed, R.SPEEDS[0]);
  await settle();
  assert.equal(disk().speed, R.SPEEDS[0]);
});

await test('speed: with no choice made in this session, the saved speed is used', async () => {
  store.clear();
  store.set(KEY, JSON.stringify({ pos: {}, read: {}, speed: 2 }));
  const R = await fresh('speed2');
  R.savePosition('bani:2', { verse: 1, ratio: 0, y: 0 }); // a change of something else first
  await R.loadReaderState();
  assert.equal(R.getReaderState().speed, 2);
});

await test('finish: reaching the end counts as read today once, keeps the verse count, and the next visit starts at the top', async () => {
  store.clear();
  const R = await fresh('finish');
  await R.loadReaderState();
  R.savePosition('bani:4', { verse: 30, ratio: 0.9, y: 8000, of: 31 });
  R.markFinished('bani:4');
  R.markFinished('bani:4');
  const s = R.getReaderState();
  assert.deepEqual({ ...s.pos['bani:4'], at: 0 }, { verse: 0, ratio: 0, y: 0, of: 31, at: 0, done: true });
  assert.equal(fraction(s.pos['bani:4']), 1, 'shown as read in lists');
  assert.deepEqual(s.read[localDay()], ['bani:4'], 'counted once, however often the end is reached');
  assert.equal(R.readToday(s, 'bani:4'), true);
  assert.equal(R.readToday(s, 'bani:2'), false);
  R.savePosition('bani:4', { verse: 3, ratio: 0, y: 400, of: 31 });
  const again = R.getReaderState().pos['bani:4'];
  assert.equal(again.done, undefined, 'reading it again shows real progress, not "read"');
  assert.equal(R.readToday(R.getReaderState(), 'bani:4'), true, 'it still counts as read today');
  await settle();
  assert.deepEqual(disk().read[localDay()], ['bani:4']);
});

await test('finish: Ardas opened from the morning list is the morning\'s, whatever the hour', async () => {
  store.clear();
  const R = await fresh('ardas');
  await R.loadReaderState();
  R.markFinished('src:bani:24:s', 'Morning');
  R.markFinished('src:bani:24:s', 'Evening');
  assert.deepEqual(R.getReaderState().read[localDay()], ['src:bani:24:s', 'ardas@Morning', 'ardas@Evening']);
});

await test('finish: only the last 60 days of "read" marks are kept', async () => {
  store.clear();
  const old = {};
  for (let i = 0; i < 70; i++) old[`2025-01-${String(i + 1).padStart(2, '0')}`] = ['bani:2']; // not all real days; only the shape is checked
  const days = Object.keys(old).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  store.set(KEY, JSON.stringify({ pos: {}, read: old, speed: 1.2 }));
  const R = await fresh('prune');
  await R.loadReaderState();
  assert.equal(Object.keys(R.getReaderState().read).length, days.length, 'loading does not drop days');
  R.markFinished('bani:2');
  const kept = Object.keys(R.getReaderState().read).sort();
  assert.equal(kept.length, 60);
  assert.equal(kept[kept.length - 1], localDay(), 'today is kept');
  assert.ok(!kept.includes(days.sort()[0]), 'the oldest day goes');
});

await test('positions: at most 200 are kept, the least recently used go first', async () => {
  store.clear();
  const R = await fresh('cap');
  await R.loadReaderState();
  const realNow = Date.now;
  let t = 1_800_000_000_000;
  Date.now = () => ++t;
  try {
    for (let i = 0; i < 205; i++) R.savePosition(`hukam:${i}`, { verse: i, ratio: 0, y: 0 });
    R.savePosition('hukam:2', { verse: 99, ratio: 0, y: 0 }); // used again: now the newest
    R.savePosition('bani:2', { verse: 1, ratio: 0, y: 0 });
  } finally { Date.now = realNow; }
  const keys = Object.keys(R.getReaderState().pos);
  assert.equal(keys.length, 200);
  assert.ok(keys.includes('bani:2') && keys.includes('hukam:204'), 'the newest are kept');
  assert.ok(keys.includes('hukam:2'), 'a position used again is kept');
  for (const gone of ['hukam:0', 'hukam:1', 'hukam:3', 'hukam:4', 'hukam:5', 'hukam:6']) assert.ok(!keys.includes(gone), `${gone} (least recently used) is dropped`);
  await settle();
  assert.equal(Object.keys(disk().pos).length, 200);
});

await test('clear: forgets every position and read mark, keeps the speed, and the cleared copy is what is saved', async () => {
  store.clear();
  store.set(KEY, JSON.stringify({ pos: { 'bani:2': { verse: 4, ratio: 0, y: 0, at: 1 } }, read: { '2026-12-01': ['bani:2'] }, speed: 0.6 }));
  const R = await fresh('clear');
  await R.clearReaderState(); // loads first, so the saved copy cannot come back afterwards
  assert.deepEqual(R.getReaderState(), { pos: {}, read: {}, speed: 0.6 });
  await settle();
  assert.deepEqual(disk(), { pos: {}, read: {}, speed: 0.6 });
});

await test('a damaged saved copy (not JSON) or a failing storage never breaks the reader', async () => {
  store.clear();
  store.set(KEY, '{oops');
  const R = await fresh('damaged');
  await R.loadReaderState();
  assert.equal(R.isReaderStateLoaded(), true);
  assert.deepEqual(R.getReaderState(), { pos: {}, read: {}, speed: R.SPEEDS[1] });
  R.savePosition('bani:2', { verse: 2, ratio: 0.5, y: 10 });
  await settle();
  assert.equal(disk().pos['bani:2'].verse, 2, 'the next save writes a good copy');

  globalThis.__storeFail = true;
  try {
    const F = await fresh('fail');
    await F.loadReaderState();
    assert.equal(F.isReaderStateLoaded(), true, 'the reader still opens');
    F.savePosition('bani:2', { verse: 5, ratio: 0, y: 0 });
    assert.equal(F.getReaderState().pos['bani:2'].verse, 5, 'positions still work for this session');
    await settle(); // the failed write is swallowed
  } finally { globalThis.__storeFail = false; }
});

await test('each change is a new snapshot (useSyncExternalStore redraws only on a new object)', async () => {
  store.clear();
  const R = await fresh('emit');
  await R.loadReaderState();
  const before = R.getReaderState();
  R.setSpeed(R.SPEEDS[2]);
  const after = R.getReaderState();
  assert.notEqual(before, after, 'a new object, so React sees the change');
  assert.equal(after.speed, R.SPEEDS[2]);
  assert.equal(before.speed, R.SPEEDS[1], 'the old snapshot is not changed in place');
  await settle();
});

console.log(`reader state: ${passed}/11 tests passed`);
