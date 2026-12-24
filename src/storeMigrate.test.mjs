// Tests for the store's migrate (loading saved data of any version). Run: npm run test:store-migrate
import assert from 'node:assert/strict';
import { DEFAULT, VERSION, migrate } from './storeMigrate.ts';
import { DEFAULT_SETTINGS } from './settings.ts';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`FAIL ${name}\n`, e);
    process.exitCode = 1;
  }
}

test('nothing or junk saved gives the defaults at the current version', () => {
  for (const raw of [undefined, null, 'x', 42, true, [], {}]) {
    const s = migrate(raw);
    assert.equal(s.version, VERSION);
    assert.deepEqual(s.settings, DEFAULT_SETTINGS);
    assert.deepEqual(s.favorites, []);
    assert.deepEqual(s.simran, {});
    assert.deepEqual(s.simranGoals, {});
    assert.deepEqual(s.progress, {});
    assert.deepEqual(s.lastRead, {});
  }
});
test('the default state is not mutated by migrate', () => {
  const before = JSON.stringify(DEFAULT);
  migrate({ settings: { simranGoal: 5, simranNote: ' hi ' } });
  assert.equal(JSON.stringify(DEFAULT), before);
});
test('v1 data (no version, no Simran extras) loads and is stamped current', () => {
  const s = migrate({
    settings: { fontSize: 30, dark: true },
    favorites: ['bani:2', 'ang:12'],
    simran: { '2024-01-05': 108 },
    progress: { 'bani:2': 340 },
  });
  assert.equal(s.version, VERSION);
  assert.equal(s.settings.fontSize, 30);
  assert.equal(s.settings.dark, true);
  assert.equal(s.settings.english, DEFAULT_SETTINGS.english); // missing field falls back
  assert.deepEqual(s.favorites, ['bani:2', 'ang:12']);
  assert.deepEqual(s.simran, { '2024-01-05': 108 });
  assert.deepEqual(s.simranGoals, {});
  assert.deepEqual(s.progress, { 'bani:2': 340 });
  assert.deepEqual(s.lastRead, {});
});
test('an old version number is replaced, not kept', () => {
  assert.equal(migrate({ version: 1 }).version, VERSION);
  assert.equal(migrate({ version: 99 }).version, VERSION);
});
test('a full current-version save round-trips', () => {
  const saved = {
    version: VERSION,
    settings: { ...DEFAULT_SETTINGS, simranGoal: 54, simranNote: 'Waheguru' },
    favorites: ['hukamnama'],
    favFolders: [{ id: 'f-nitnem', name: 'Nitnem', keys: ['hukamnama'] }],
    favMeta: { hukamnama: { title: 'Hukamnama' } },
    favSeeded: true,
    pothiJoined: true,
    simran: { '2025-03-01': 10 },
    simranGoals: { '2025-03-01': 54 },
    simranOthers: { '2025-03-01': 4 },
    simranResets: { '2025-03-01': 1700000000000 },
    progress: { 'ang:1': 12 },
    lastRead: { 'ang:1': 1700000000000 },
  };
  assert.deepEqual(migrate(saved), saved);
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(saved))), saved);
});
test('simranOthers and simranResets (feat_sync_saved_simran): day keys only, never below 0, missing gives empty', () => {
  assert.deepEqual(migrate({}).simranOthers, {});
  assert.deepEqual(migrate({}).simranResets, {});
  assert.deepEqual(migrate({ simranOthers: { '2025-03-01': -5, '2025-03-04': 7, bad: 3, '2025-03-02': 'x', '2025-03-03': 1e12 } }).simranOthers, { '2025-03-04': 7 });
  assert.deepEqual(migrate({ simranResets: { '2025-03-01': 0, '2025-03-02': 1700000000000 } }).simranResets, { '2025-03-02': 1700000000000 });
});
test('favorites: non-strings dropped, duplicates removed, non-array gives empty', () => {
  assert.deepEqual(migrate({ favorites: ['a', 1, null, 'a', 'b', {}] }).favorites, ['a', 'b']);
  for (const f of ['bani:2', 7, {}, null]) assert.deepEqual(migrate({ favorites: f }).favorites, []);
});
test('Simran goal: clamped to range, bad values fall back to the default', () => {
  assert.equal(migrate({ settings: { simranGoal: 21 } }).settings.simranGoal, 21);
  assert.equal(migrate({ settings: { simranGoal: '33' } }).settings.simranGoal, 33);
  for (const g of [0, -5, 1e9, NaN, 'abc', null, {}]) {
    assert.equal(migrate({ settings: { simranGoal: g } }).settings.simranGoal, DEFAULT_SETTINGS.simranGoal);
  }
});
test('Simran note: whitespace collapsed, trimmed, capped, non-strings emptied', () => {
  assert.equal(migrate({ settings: { simranNote: '  a   b\n c ' } }).settings.simranNote, 'a b c');
  assert.equal(migrate({ settings: { simranNote: 'x'.repeat(500) } }).settings.simranNote.length, 80);
  assert.equal(migrate({ settings: { simranNote: 5 } }).settings.simranNote, '');
});
test('simran days: bad keys, NaN and negatives dropped; counts rounded', () => {
  const s = migrate({ simran: { '2024-01-05': 10.6, 'not-a-day': 5, '2024-01-06': -3, '2024-01-07': NaN, '2024-01-08': '7' } });
  assert.deepEqual(s.simran, { '2024-01-05': 11, '2024-01-08': 7 });
});
test('simran goals: out-of-range goals dropped', () => {
  const s = migrate({ simranGoals: { '2024-01-05': 108, '2024-01-06': 0, '2024-01-07': 1e9 } });
  assert.deepEqual(s.simranGoals, { '2024-01-05': 108 });
});
test('wrong container types give empty maps, not a crash', () => {
  for (const bad of ['x', 5, [], null, [1, 2]]) {
    const s = migrate({ simran: bad, simranGoals: bad, progress: bad, lastRead: bad });
    assert.deepEqual(s.simran, {});
    assert.deepEqual(s.simranGoals, {});
    assert.deepEqual(s.progress, {});
    assert.deepEqual(s.lastRead, {});
  }
});
test('settings of the wrong type fall back to defaults', () => {
  for (const bad of ['x', 5, [], null]) assert.deepEqual(migrate({ settings: bad }).settings, DEFAULT_SETTINGS);
});

test('Favourites folders: old saved items all survive and the example folders appear', () => {
  const keys = ['bani:2', 'ang:12', 'sakhi:s1', 'src:granth:1', 'hukamnama:2024-01-05'];
  const s = migrate({ version: 2, favorites: keys });
  assert.deepEqual(s.favorites, keys);
  assert.deepEqual(s.favFolders.map((f) => f.name), ['Nitnem', 'Kirtan']);
  assert.equal(s.favSeeded, true);
});
test('Favourites folders: the person\'s own folders load as they were, and a folder never holds an unsaved key', () => {
  const s = migrate({ favorites: ['bani:2'], favSeeded: true, favFolders: [{ id: 'a', name: 'Mine', keys: ['bani:2', 'gone:1'] }], favMeta: { 'news:1': { title: 'x' }, bad: 4 } });
  assert.deepEqual(s.favFolders, [{ id: 'a', name: 'Mine', keys: ['bani:2'] }]);
  assert.deepEqual(s.favMeta, { 'news:1': { title: 'x' } });
});
test('Favourites folders: deleted example folders do not come back after a restart', () => {
  const s = migrate({ favorites: ['bani:2'], favSeeded: true, favFolders: [] });
  assert.deepEqual(s.favFolders, []);
});

console.log(`${passed} passed`);
