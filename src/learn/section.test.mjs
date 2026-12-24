// Tests for the one section Learn Gurmukhi / Punjabi (it was two: Learn Gurmukhi and Learn Punjabi).
// Run: npm run test:learn-section (Node 22.18+)
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { LEARN_TITLE, learnOn } from './section.ts';
import { LETTERS_KEY, OLD_LETTERS_KEY, migrateLettersProgress, parseLetters } from './lettersMigrate.ts';
import { destinationItems, parseHistory } from '../search/logic.ts';
import { SYNC_KEYS } from '../accounts/logic.ts';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };
const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const store = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { m, getItem: async (k) => m.get(k) ?? null, setItem: async (k, v) => { m.set(k, v); }, removeItem: async (k) => { m.delete(k); } };
};
const saved = (learned, best, rounds) => JSON.stringify({ learned, best, rounds });

await test('either old switch shows the section', () => {
  assert.equal(LEARN_TITLE, 'Learn Gurmukhi / Punjabi');
  for (const f of ['games', 'gurmukhi']) assert.ok(learnOn((x) => x === f), f);
  assert.ok(!learnOn(() => false));
});

await test('letters progress moves to the new key and the old key goes', async () => {
  const s = store({ [OLD_LETTERS_KEY]: saved(['ੳ', 'ਅ'], 8, 3) });
  await migrateLettersProgress(s);
  assert.deepEqual(parseLetters(s.m.get(LETTERS_KEY)), { learned: ['ੳ', 'ਅ'], best: 8, rounds: 3 });
  assert.ok(!s.m.has(OLD_LETTERS_KEY));
  await migrateLettersProgress(s);
  assert.deepEqual(parseLetters(s.m.get(LETTERS_KEY)).best, 8, 'running it again changes nothing');
});

await test('both keys present: nothing learned is lost', async () => {
  const s = store({ [OLD_LETTERS_KEY]: saved(['ੳ'], 9, 2), [LETTERS_KEY]: saved(['ਅ'], 4, 5) });
  await migrateLettersProgress(s);
  assert.deepEqual(parseLetters(s.m.get(LETTERS_KEY)), { learned: ['ਅ', 'ੳ'], best: 9, rounds: 5 });
  assert.ok(!s.m.has(OLD_LETTERS_KEY));
});

await test('nothing saved: nothing written; a failed write keeps the old copy', async () => {
  const empty = store();
  await migrateLettersProgress(empty);
  assert.equal(empty.m.size, 0);
  const s = store({ [OLD_LETTERS_KEY]: saved(['ੳ'], 1, 1) });
  s.setItem = async () => { throw new Error('full'); };
  await assert.rejects(migrateLettersProgress(s));
  assert.ok(s.m.has(OLD_LETTERS_KEY));
});

await test('Save my progress online reads the new key, after moving the old one', () => {
  assert.ok(SYNC_KEYS.includes(LETTERS_KEY) && !SYNC_KEYS.includes(OLD_LETTERS_KEY));
  assert.ok(src('src/accounts/sync.ts').includes('migrateLettersProgress(AsyncStorage)'));
});

await test('one entry on Home, one on More, one in search', () => {
  for (const f of ['app/(tabs)/index.tsx', 'app/(tabs)/more.tsx']) {
    const t = src(f);
    assert.equal((t.match(/label=\{(?:ct\()?LEARN_TITLE\)?\}/g) || []).length, 1, f);
    assert.ok(!t.includes('"/gurmukhi"') && !t.includes('"Learn Punjabi"'), f);
  }
  for (const f of ['games', 'gurmukhi']) {
    const hits = destinationItems((x) => x === f, false).filter((i) => i.id === 'go:learn' || i.id === 'go:gurmukhi');
    assert.deepEqual(hits.map((i) => i.title), [LEARN_TITLE], f);
    assert.ok(hits[0].names.includes('painti') && hits[0].names.includes('bubble games'), 'words of both old entries');
  }
});

await test('old addresses still open: /gurmukhi redirects to the letters, /learn is the section', () => {
  assert.match(src('app/gurmukhi.tsx'), /<Redirect href="\/learn\/letters" \/>/);
  for (const f of ['src/learn/pages/index.tsx', 'src/learn/pages/letters.tsx']) assert.ok(existsSync(new URL('../../' + f, import.meta.url)), f);
});

await test('Recently opened: both old entries become the one section', () => {
  const old = (key, title, pathname) => ({ key, title, pathname, kind: 'go', at: 1 });
  const h = parseHistory(JSON.stringify({ opened: [old('go:gurmukhi', 'Learn Gurmukhi', '/gurmukhi'), old('go:learn', 'Learn Punjabi (games)', '/learn')] }));
  assert.deepEqual(h.opened.map((o) => [o.key, o.title, o.pathname]), [['go:learn', LEARN_TITLE, '/learn']]);
});

console.log(`${n} section tests passed`);
