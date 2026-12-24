// Tests for src/familytree/saved.ts: a damaged tree is never written over (H20). Run: npm run test:familytree
import assert from 'node:assert/strict';
import { addNote, addRelative, createTree, updatePerson } from './logic.ts';
import { familyStore, goodText, readSaved, restoreTrees } from './saved.ts';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };
const KEY = 'k';
// Storage as the phone has it, with switches to make reading or writing fail.
const box = (start = {}) => {
  const m = new Map(Object.entries(start));
  const b = {
    m, failRead: false, failWrite: null,
    getItem: async (k) => { if (b.failRead) throw new Error('read'); return m.has(k) ? m.get(k) : null; },
    setItem: async (k, v) => { if (b.failWrite?.(k)) throw new Error('quota'); m.set(k, v); },
    removeItem: async (k) => { m.delete(k); },
  };
  return b;
};
const damagedKeys = (b) => [...b.m.keys()].filter((k) => k.startsWith(KEY + ':damaged:'));
const tree = (id = 't1', name = 'Narang') => {
  let t = createTree(name, { name: 'Dada', gender: 'm', born: '1930' }, 1, { tree: id, person: id + 'p' });
  t = addRelative(t, t.rootId, 'son', { name: 'Papa' }, null, id + 'q').tree;
  return addNote(t, t.rootId, '2024', 'Visited', 'n1');
};
const saved = (...trees) => JSON.stringify({ version: 1, trees, prefs: { largeText: true, highContrast: false, phonesInPrint: false } });
const people = (s) => s.trees.map((t) => Object.keys(t.people).length);

await test('reading says what came back: a first start, whole, in part, or nothing', () => {
  assert.equal(readSaved(null).damage, 'none', 'no saved trees yet');
  assert.equal(readSaved(saved()).damage, 'none');
  assert.equal(readSaved(saved(tree())).damage, 'none');
  for (const bad of ['', '{oops', '7', '[]', '{"prefs":{}}', saved(tree()).slice(0, -40), '{"version":1,"trees":[{"people":3}]}']) assert.equal(readSaved(bad).damage, 'all', bad.slice(0, 20));
  const t = tree();
  assert.equal(readSaved(saved(t, { people: 3 })).damage, 'part', 'one of two trees');
  assert.equal(readSaved(saved({ ...t, people: { ...t.people, x: 'gone' } })).damage, 'part', 'a person who is not a person');
  assert.equal(readSaved(saved({ ...t, people: { [t.rootId]: { ...t.people[t.rootId], notes: [null] } } })).damage, 'part', 'a lost note');
  assert.equal(readSaved(saved({ ...t, people: { a: { name: 'A', parents: ['ghost'] } } })).damage, 'part', 'a link to nobody');
  assert.equal(readSaved(JSON.stringify({ version: 2, trees: [t] })).damage, 'part', 'saved by a newer app');
  assert.equal(readSaved(saved(t, { people: 3 })).state.prefs.largeText, true);
});

await test('a normal start and save keeps the trees and a last good copy beside them', async () => {
  const b = box({ [KEY]: saved(tree()) });
  const s = familyStore(b, KEY);
  await s.load();
  assert.equal(s.trouble(), null);
  assert.equal(b.m.get(KEY + ':good'), goodText(s.get()), 'the copy is there from the first start on');
  s.change({ ...s.get(), trees: [tree('t2'), ...s.get().trees] });
  assert.equal(await s.flush(), true);
  assert.equal(readSaved(b.m.get(KEY)).state.trees.length, 2);
  assert.equal(readSaved(b.m.get(KEY + ':good')).state.trees.length, 2);
  s.change({ ...s.get(), trees: [] });
  await s.flush();
  assert.equal(readSaved(b.m.get(KEY + ':good')).state.trees.length, 0, 'a deleted tree does not live on in the copy');
  assert.equal(damagedKeys(b).length, 0);
});

await test('a damaged tree is set aside before anything new is saved, and the last good copy can be put back', async () => {
  const good = saved(tree());
  const torn = saved(tree(), tree('t9')).slice(0, 300);
  const b = box({ [KEY]: torn, [KEY + ':good']: good });
  const s = familyStore(b, KEY, () => 1000);
  await s.load();
  assert.deepEqual(s.get().trees, []);
  assert.deepEqual(s.trouble(), { kind: 'damaged', some: false, good: { trees: 1, people: 2 } });
  assert.equal(b.m.get(KEY + ':damaged:1000'), torn, 'exactly as it was found');
  assert.equal(b.m.get(KEY), torn, 'and nothing has been written over it yet');
  // The person starts a new tree instead of answering: the damaged and the good copy both stay.
  s.change({ ...s.get(), trees: [tree('new', 'New')] });
  await s.flush();
  assert.equal(b.m.get(KEY + ':damaged:1000'), torn);
  assert.equal(b.m.get(KEY + ':good'), good, 'the good copy waits while the offer is open');
  // The next start still offers it.
  const s2 = familyStore(b, KEY, () => 2000);
  await s2.load();
  assert.equal(s2.trouble().good.people, 2);
  assert.equal(await s2.damaged(), torn);
  assert.equal(await s2.restore(), true);
  assert.deepEqual(s2.get().trees.map((t) => t.id), ['new', 't1'], 'the new tree stays');
  assert.equal(s2.trouble(), null);
  assert.equal(readSaved(b.m.get(KEY)).state.trees.length, 2);
  assert.equal(b.m.get(KEY + ':damaged:1000'), torn, 'still there after restoring');
  await s2.forget(KEY + ':damaged:1000');
  assert.equal(damagedKeys(b).length, 0, 'gone only when the person says so');
});

await test('"Not now" closes the offer; both copies stay and the good one can still be put back', async () => {
  const b = box({ [KEY]: '{oops', [KEY + ':good']: saved(tree()) });
  let clock = 5;
  const s = familyStore(b, KEY, () => clock++);
  await s.load();
  await s.forget(KEY + ':damaged:5');
  assert.equal(damagedKeys(b).length, 1, 'not deleted while the offer is open');
  assert.equal(await s.leave(), true);
  assert.equal(s.trouble(), null);
  assert.deepEqual(s.kept().map((c) => c.good), [false, true]);
  s.change({ ...s.get(), trees: [tree('new')] });
  await s.flush();
  const again = familyStore(b, KEY, () => clock++);
  await again.load();
  assert.equal(again.trouble(), null, 'it does not ask again');
  assert.equal(damagedKeys(b).length, 1);
  assert.equal(b.m.get(KEY + ':damaged:5'), '{oops');
  assert.equal(await again.restore(again.kept()[1].key), true);
  assert.deepEqual(again.get().trees.map((t) => t.id), ['new', 't1']);
});

await test('when the damaged tree cannot be set aside, nothing is written over it', async () => {
  const b = box({ [KEY]: '{oops' });
  b.failWrite = (k) => k !== KEY; // full storage: no room for a copy
  const s = familyStore(b, KEY);
  await s.load();
  assert.equal(s.trouble().kind, 'notKept');
  s.change({ ...s.get(), trees: [tree('new')] });
  assert.equal(await s.flush(), false);
  assert.equal(b.m.get(KEY), '{oops');
  assert.equal(await s.damaged(), '{oops', 'it can still be saved as a file');
  b.failWrite = null; // room again
  await s.retry();
  assert.equal(damagedKeys(b).length, 1);
  assert.deepEqual(readSaved(b.m.get(KEY)).state.trees.map((t) => t.id), ['new'], 'what was made meanwhile is saved now');
});

await test('storage that cannot be read is not taken for an empty one', async () => {
  const b = box({ [KEY]: saved(tree()) });
  b.failRead = true;
  const s = familyStore(b, KEY);
  await s.load();
  assert.equal(s.ready(), true);
  assert.equal(s.trouble().kind, 'unread');
  s.change({ ...s.get(), trees: [tree('new')] });
  assert.equal(await s.flush(), false);
  assert.deepEqual(readSaved(b.m.get(KEY)).state.trees.map((t) => t.id), ['t1'], 'the trees are untouched');
  b.failRead = false;
  await s.retry();
  assert.equal(s.trouble(), null);
  assert.deepEqual(s.get().trees.map((t) => t.id), ['new', 't1'], 'both');
  assert.equal(readSaved(b.m.get(KEY)).state.trees.length, 2);
});

await test('trees that vanished are offered back from the good copy', async () => {
  const b = box({ [KEY + ':good']: saved(tree()) });
  const s = familyStore(b, KEY);
  await s.load();
  assert.equal(s.trouble().good.trees, 1);
  await s.restore();
  assert.deepEqual(people(s.get()), [2]);
});

await test('putting the good copy back never drops a tree that was changed since', () => {
  const g = tree();
  const same = { ...g, people: { [g.rootId]: g.people[g.rootId] } };
  assert.deepEqual(people({ trees: restoreTrees([same], [g]) }), [2], 'the damaged half is replaced by the whole');
  const later = { ...updatePerson(same, same.rootId, { place: 'Kartarpur' }), updated: g.updated + 5 };
  const both = restoreTrees([later, tree('t5')], [g], () => 'copy');
  assert.deepEqual(both.map((t) => t.id), ['t5', 't1', 'copy']);
  assert.equal(both[2].name, 'Narang (2)');
  const photo = { ...g, people: { ...g.people, [g.rootId]: { ...g.people[g.rootId], photo: 'data:image/jpeg;base64,AA' } } };
  assert.ok(!goodText({ version: 1, trees: [photo], prefs: {} }).includes('base64'), 'web photos are not copied');
  assert.equal(restoreTrees([photo], [g])[0].people[g.rootId].photo, 'data:image/jpeg;base64,AA', 'and a photo still there is kept');
});

console.log(`\n${n} saved family tree tests passed`);
