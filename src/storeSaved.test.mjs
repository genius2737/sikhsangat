// Tests for src/storeSaved.ts: damaged or unreadable saved data is never written over. Run: npm run test:store-migrate
import assert from 'node:assert/strict';
import { DEFAULT, migrate } from './storeMigrate.ts';
import { mainStore, mergeLate, readParts } from './storeSaved.ts';
import { fromCopies, simranCopyFor } from './accounts/mirror.ts';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };
const KEY = 'k';
// Storage as the phone has it, with switches to make reading or writing fail.
const box = (start = {}) => {
  const m = new Map(Object.entries(start));
  const b = {
    m, failRead: null, failWrite: null,
    getItem: async (k) => { if (b.failRead?.(k)) throw new Error('read'); return m.has(k) ? m.get(k) : null; },
    setItem: async (k, v) => { if (b.failWrite?.(k)) throw new Error('quota'); m.set(k, v); },
    getAllKeys: async () => [...m.keys()],
  };
  return b;
};
const open = (b, o = {}) => mainStore(b, KEY, { now: () => 1000, pause: async () => {}, ...o });
const damaged = (b) => [...b.m].filter(([k]) => k.startsWith(KEY + ':damaged:')).map(([, v]) => v);
const mine = migrate({ favorites: ['bani:2', 'ang:12'], simran: { '2026-12-23': 108 }, settings: { fontSize: 30, dark: true }, pothiJoined: true });
const text = JSON.stringify(mine);

await test('reading says whether all of it came back', () => {
  assert.equal(readParts(null).whole, true, 'a first start');
  assert.equal(readParts('{}').whole, true);
  assert.equal(readParts(text).whole, true);
  for (const bad of ['', '{oops', '7', 'null', '[]', text.slice(0, -5)]) assert.equal(readParts(bad).whole, false, bad.slice(0, 10));
  const part = readParts('{"favorites":"x","simran":{"2026-12-23":5}}');
  assert.deepEqual(part, { raw: { simran: { '2026-12-23': 5 } }, whole: false });
});
await test('a whole save opens as it is, and each save keeps a last good copy', async () => {
  const b = box({ [KEY]: text }), s = open(b);
  assert.deepEqual(await s.load(), mine);
  assert.equal(s.whole(), true);
  assert.equal(await s.save({ ...mine, favorites: ['ang:1'] }), null);
  assert.deepEqual(JSON.parse(b.m.get(KEY)).favorites, ['ang:1']);
  assert.equal(b.m.get(KEY + ':good'), b.m.get(KEY));
  assert.deepEqual(damaged(b), []);
  assert.deepEqual(await open(box()).load(), DEFAULT, 'nothing saved yet');
});
await test('damaged: the last good copy opens, and the damaged text is kept as it was found', async () => {
  const cut = text.slice(0, 60);
  const b = box({ [KEY]: cut, [KEY + ':good']: text }), s = open(b);
  assert.deepEqual(await s.load(), mine);
  assert.deepEqual(damaged(b), [cut]);
  await s.save(mine);
  assert.deepEqual(damaged(b), [cut]);
  assert.equal(b.m.get(KEY), text);
});
await test('one damaged part comes from the good copy, the rest stays', async () => {
  const b = box({ [KEY]: JSON.stringify({ ...mine, favorites: 'gone', simran: { '2026-12-24': 7 } }), [KEY + ':good']: text });
  const got = await open(b).load();
  assert.deepEqual(got.favorites, mine.favorites);
  assert.deepEqual(got.simran, { '2026-12-24': 7 });
  assert.equal(damaged(b).length, 1);
});
await test('the saved data gone altogether: the good copy opens', async () => {
  assert.deepEqual(await open(box({ [KEY + ':good']: text })).load(), mine);
});
await test('damaged and no good copy: the damaged text stays beside the new data, once however often the app opens', async () => {
  const b = box({ [KEY]: '{oops' });
  assert.deepEqual(await open(b).load(), DEFAULT);
  const s = open(b);
  await s.load();
  await s.save(DEFAULT);
  assert.deepEqual(damaged(b), ['{oops']);
});
await test('no room to set the damaged text aside: nothing is written over it until there is', async () => {
  const b = box({ [KEY]: '{oops' }), s = open(b);
  b.failWrite = (k) => k !== KEY;
  await s.load();
  await s.save(mine);
  assert.equal(b.m.get(KEY), '{oops');
  b.failWrite = null;
  await s.save(mine);
  assert.equal(b.m.get(KEY), text);
  assert.deepEqual(damaged(b), ['{oops']);
});
await test('storage that gives no answer: nothing is written, and what was done meanwhile is added once it does', async () => {
  const b = box({ [KEY]: text }), s = open(b);
  b.failRead = () => true;
  const start = await s.load();
  assert.deepEqual(start, DEFAULT);
  assert.equal(s.whole(), false);
  const now = { ...start, favorites: ['sakhi:1'], simran: { '2026-12-23': 10, '2026-12-24': 3 }, settings: { ...start.settings, larivaar: true } };
  assert.equal(await s.save(now), null);
  assert.equal(b.m.get(KEY), text, 'still there');
  b.failRead = null;
  const add = await s.save(now);
  assert.equal(s.whole(), true);
  const all = add(now);
  assert.deepEqual(all.favorites, ['bani:2', 'ang:12', 'sakhi:1']);
  assert.deepEqual(all.simran, { '2026-12-23': 118, '2026-12-24': 3 });
  assert.equal(all.settings.dark, true);
  assert.equal(all.settings.larivaar, true);
  assert.equal(await s.save(all), null);
  assert.deepEqual(JSON.parse(b.m.get(KEY)), all);
});
await test('only the one text cannot be read: the good copy opens and saving goes on', async () => {
  const b = box({ [KEY]: text, [KEY + ':good']: text }), s = open(b);
  b.failRead = (k) => k === KEY;
  assert.deepEqual(await s.load(), mine);
  assert.equal(s.whole(), true);
});
await test('late: what was removed or renamed meanwhile is, and nothing else is', () => {
  const kept = migrate({ ...mine, favFolders: [{ id: 'a', name: 'A', keys: ['bani:2'] }, { id: 'b', name: 'B', keys: ['ang:12'] }], favSeeded: true });
  const base = migrate({ favorites: ['bani:2'], favFolders: [{ id: 'a', name: 'A', keys: ['bani:2'] }], favSeeded: true });
  const now = { ...base, favorites: ['ang:5'], favFolders: [{ id: 'a', name: 'Mine', keys: ['ang:5'] }, { id: 'c', name: 'C', keys: ['ang:5'] }] };
  const got = mergeLate(kept, base, now);
  assert.deepEqual(got.favorites, ['ang:12', 'ang:5']);
  assert.deepEqual(got.favFolders, [{ id: 'a', name: 'Mine', keys: ['ang:5'] }, { id: 'b', name: 'B', keys: ['ang:12'] }, { id: 'c', name: 'C', keys: ['ang:5'] }]);
});
await test('damaged with no good copy: Saved and Simran come from the copies kept for the account', async () => {
  const sim = simranCopyFor({ simran: { '2026-12-23': 108 }, simranOthers: {} }, null, () => 'phone1234', 5);
  const copies = [JSON.stringify({ favorites: ['bani:2'], folders: [], meta: {} }), JSON.stringify({ ...sim, devices: { ...sim.devices, other5678: { at: 1, days: { '2026-12-23': 20 }, clear: {} } } })];
  const got = await open(box({ [KEY]: '{oops' }), { rescue: async () => fromCopies(...copies) }).load();
  assert.deepEqual(got.favorites, ['bani:2']);
  assert.deepEqual([got.simran, got.simranOthers], [{ '2026-12-23': 128 }, { '2026-12-23': 20 }]);
  assert.deepEqual(fromCopies(null, null), {});
});
console.log(`\n${n} checks passed.`);
