// Critique H14: a shabad is found by its sound, first in the list, however it is written. 50 shabad names, each asked in
// Gurmukhi, in Hindi letters and in roman, against thousands of real recording titles. The names and the titles are the
// project's own data (backend/shabad-names.fixture.json says where from); the Hindi is the Gurmukhi letter by letter.
// Run: node backend/shabadsearch.test.js (also in npm test --prefix backend)
const assert = require('assert/strict');
const fs = require('fs'); const path = require('path');
const K = require('./kirtanlibrary');
const S = require('./searchkey.js');

const { names } = JSON.parse(fs.readFileSync(path.join(__dirname, 'shabad-names.fixture.json'), 'utf8'));
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'sikhnet_play_links.json'), 'utf8'));
const all = [...new Set(seed.tracks.map((t) => t[0]))];
const MITAR = /^(mi\w*r\s+p\w*re\w*)(\s+n(u|oo|oon))?$/i; // "Mitar Pyare", "Mitter Piarey Nu"
const titles = [...new Set([...names.flatMap((n) => n.titles), ...all.filter((t, i) => i % 6 === 0 || MITAR.test(t))])];
const entries = K.buildEntries({ tracks: titles.map((t, i) => ({ id: String(i), heading: K.KIRTAN_HEADING, title: t, artist: 'Bhai X', url: `https://x.test/${i}.mp3`, page: `https://x.test/${i}` })) });
const top = (q, n = 1) => K.query(entries, { q, scoped: true, limit: n }).items.map((e) => e.title);
// Gurmukhi and Devanagari share their layout (searchkey.js), so the same letters in the Hindi script.
const hindi = (g) => [...g.normalize('NFD')].map((c) => { const p = c.codePointAt(0); return c === 'ੰ' ? 'ं' : c === 'ੱ' || c === 'ੵ' ? '' : p >= 0x0a00 && p <= 0x0a7f ? String.fromCodePoint(p - 0x100) : c; }).join('');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('50 names', () => assert.equal(names.length, 50));
for (const [script, write] of [['Gurmukhi', (x) => x.gurmukhi], ['Hindi', (x) => hindi(x.gurmukhi)], // BaniDB's machine roman of one word (ਪਰਤਖੵ, "paratakhaye") is not how anyone writes it, so that one uses its title.
  ['roman', (x) => (x.roman.includes('paratakhaye') ? x.titles[0] : x.roman)], ['roman, as people type it', (x) => x.titles[0].toLowerCase()]]) {
  test(`the 50 names in ${script}: the first result is that shabad`, () => {
    const wrong = names.filter((x) => { const [t] = top(write(x)); return !t || !(x.titles.includes(t) || [x.gurmukhi, x.roman].some((w) => S.keyOf(t).skel.includes(S.keyOf(w).skel))); }).map((x) => [write(x), top(write(x))[0]]);
    assert.deepEqual(wrong, []);
  });
}
test('Mitar Pyare Nu, however it is typed, comes first', () => {
  for (const q of ['mitar pyare', 'mittar pyare', 'mittar piare nu', 'mitr piyare', 'mitter pyaare noo', 'ਮਿਤ੍ਰ ਪਿਆਰੇ', 'ਮਿਤ੍ਰ ਪਿਆਰੇ ਨੂੰ', 'मित्र पिआरे', 'मित्र प्यारे नूं']) {
    const got = top(q, 5);
    assert.equal(got.length, 5, q);
    assert.ok(got.every((t) => MITAR.test(t)), `${q}: ${got.join(' ; ')}`);
  }
});
test('a ragi, a raga or a word of the title still finds its rows', () => {
  assert.equal(K.query(entries, { q: 'bhai x', scoped: true }).total, entries.length);
  assert.ok(K.query(entries, { q: 'simran', scoped: true }).total > 20);
  assert.equal(K.query(entries, { q: 'zzqx', scoped: true }).total, 0);
});
console.log(`${n} shabad search tests passed`);
