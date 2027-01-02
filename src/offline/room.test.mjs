// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/offline/room.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { keepRoom } from './room.ts';

// A store that refuses a write past its size, as Android's and the browser's do.
const store = (max) => {
  const m = new Map(), size = () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0);
  return {
    m,
    async setItem(k, v) { const was = m.get(k); m.set(k, v); if (size() > max) { if (was === undefined) m.delete(k); else m.set(k, was); throw new Error('full'); } },
    async getAllKeys() { return [...m.keys()]; },
    async multiRemove(keys) { keys.forEach((k) => m.delete(k)); },
  };
};
const big = 'x'.repeat(300);
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('ok  :', name); };

await test('a heart saved on a full phone is kept: copies that can be fetched again go first', async () => {
  const s = store(1000);
  await s.setItem('banidb:kang:1', big); await s.setItem('banidb:kshabad:7', big); await s.setItem('banidb:bani:31:s', 'y'.repeat(200));
  await assert.rejects(s.setItem('sangat-saathi:v1', big), /full/, 'without it the write is lost');
  keepRoom(s);
  await s.setItem('sangat-saathi:v1', big);
  assert.equal(s.m.get('sangat-saathi:v1'), big);
  assert.deepEqual([...s.m.keys()].sort(), ['banidb:bani:31:s', 'sangat-saathi:v1'], 'only as many copies as needed');
});
await test('the Nitnem banis and the person\'s own things are never let go', async () => {
  const s = store(700);
  for (const k of ['banidb:bani:2:s', 'sangat-saathi:v1', 'sangat-saathi:learn:v1']) await s.setItem(k, 'z'.repeat(200));
  keepRoom(s);
  await assert.rejects(s.setItem('sangat-saathi:other', big), /full/);
  assert.equal(s.m.size, 3);
});
await test('a copy never pushes another copy out', async () => {
  const s = store(700);
  await s.setItem('banidb:kang:1', big); await s.setItem('banidb:kang:2', big);
  keepRoom(s);
  await assert.rejects(s.setItem('banidb:kang:3', big), /full/);
  assert.deepEqual([...s.m.keys()], ['banidb:kang:1', 'banidb:kang:2']);
});
const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
await test('the app puts it on its one store before anything is saved, and the Nitnem list agrees', () => {
  assert.match(read('../../app/_layout.tsx'), /^keepRoom\(AsyncStorage\);/m);
  const ids = [...read('../data/nitnem.ts').matchAll(/\{ id: (\d+), token/g)].map((x) => x[1]);
  assert.equal(ids.length, 8);
  assert.ok(read('./room.ts').includes(`banidb:bani:(${ids.join('|')}):`), 'NITNEM_KEPT');
});
await test('Android: the store has 50 MB from 1.0.20 on, by the line its package reads, and nothing else of the project changes', () => {
  const plugin = createRequire(import.meta.url)('../../plugins/withStorageRoom.js');
  const was = [{ type: 'comment', value: 'x' }, { type: 'property', key: 'newArchEnabled', value: 'true' }], now = plugin.apply(was);
  assert.deepEqual(now, [...was, { type: 'property', key: 'AsyncStorage_db_size_in_MB', value: '50' }]);
  assert.deepEqual(plugin.apply(now), now, 'made twice: one line');
  assert.ok(JSON.parse(read('../../app.json')).expo.plugins.includes('./plugins/withStorageRoom'));
  // An update of the package that reads another name, or has another kind of store, must not go unseen.
  const pkg = '../../node_modules/@react-native-async-storage/async-storage/android';
  assert.ok(read(`${pkg}/config.gradle`).includes(`getPropertyOfDefault('${plugin.NAME}', null)`));
  assert.match(read(`${pkg}/build.gradle`), /buildConfigField "Long", "AsyncStorage_db_size", "\$\{project\.ext\.AsyncStorageConfig\.databaseSizeMB\}L"/);
  assert.match(read(`${pkg}/src/main/java/com/reactnativecommunity/asyncstorage/ReactDatabaseSupplier.java`), /DATABASE_NAME = "RKStorage"[\s\S]*mMaximumDatabaseSize = {1,2}BuildConfig\.AsyncStorage_db_size \* 1024L \* 1024L/, 'the same file as before, so what is saved stays');
});
console.log(`${passed} room tests passed`);
