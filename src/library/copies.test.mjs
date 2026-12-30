// The kept meanings under a recording's words: only what is read, only the last ones. Run: node src/library/copies.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEEP, ORDER_KEY, keepCopy, slimAnswer } from './copies.ts';
import { aidsFromShabad, aidsOfAng } from './kirtanText.ts';

const verse = (id) => ({
  verseId: id, lineNo: 1, pageNo: 9, verse: { unicode: `ਕ ਖ ${id}`, gurmukhi: 'k K' }, larivaar: { unicode: 'x'.repeat(500) },
  transliteration: { english: `k kh ${id}`, hindi: `क ख ${id}`, ipa: 'x'.repeat(500) },
  translation: { en: { bdb: `test meaning ${id}`, ssk: 'b' }, pu: { ss: { unicode: `ਅਰਥ ${id}`, gurmukhi: 'z' }, ms: { unicode: 'x'.repeat(500) } }, hi: { ss: `अर्थ ${id}` }, es: { sn: 'x'.repeat(500) } },
});
const raw = { shabadInfo: { x: 'x'.repeat(500) }, verses: [verse(1), verse(2)], page: [verse(1), verse(2)] };
const slim = slimAnswer(raw);
const want = new Map([[1, 'ਕ ਖ 1'], [2, 'ਕ ਖ 2']]);
assert.equal(aidsFromShabad(raw, want).size, 2);
assert.deepEqual(aidsFromShabad(slim, want), aidsFromShabad(raw, want), 'a kept shabad gives the same letters and meanings');
assert.deepEqual(aidsOfAng(slim, [...want.values()]), aidsOfAng(raw, [...want.values()]), 'a kept Ang too');
assert.ok(JSON.stringify(slim).length * 4 < JSON.stringify(raw).length, 'and takes far less room');
assert.deepEqual(slimAnswer(null), {});

const m = new Map([['banidb:kang:900', 'old'], ['banidb:bani:2:', 'stays'], ['sangat-saathi:v1', 'stays']]);
const box = { setItem: async (k, v) => { m.set(k, v); }, getItem: async (k) => m.get(k) ?? null, getAllKeys: async () => [...m.keys()], multiRemove: async (ks) => { ks.forEach((k) => m.delete(k)); } };
const copies = () => [...m.keys()].filter((k) => /^banidb:k(ang|shabad):/.test(k));
await Promise.all(Array.from({ length: KEEP - 1 }, (_, i) => keepCopy(box, `banidb:kang:${i + 1}`, raw)));
assert.equal(copies().length, KEEP);
await keepCopy(box, 'banidb:kang:1', raw); // read again: not the next to go
await keepCopy(box, 'banidb:kshabad:7', raw);
await keepCopy(box, 'banidb:kshabad:8', raw);
assert.equal(copies().length, KEEP, 'only the last ones are kept');
assert.ok(!m.has('banidb:kang:900') && !m.has('banidb:kang:2') && m.has('banidb:kang:1') && m.has('banidb:kshabad:8'), 'the oldest go first');
assert.ok(m.has('banidb:bani:2:') && m.has('sangat-saathi:v1') && JSON.parse(m.get(ORDER_KEY)).length === KEEP);

const hooks = readFileSync(new URL('./hooks.ts', import.meta.url), 'utf8');
assert.equal((hooks.match(/keepCopy\(AsyncStorage, k, raw\)/g) ?? []).length, 2);
assert.doesNotMatch(hooks, /setItem\(k, JSON\.stringify\(raw\)\)/, 'no whole answer is kept');
console.log('ok  : kept meanings');
