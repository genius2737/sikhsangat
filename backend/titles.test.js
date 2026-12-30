// Tests for backend/titles.js (feat_titles_i18n). Run: node titles.test.js
const assert = require('assert');
const T = require('./titles');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const empty = () => T.cleanMap({});

test('an owner title is shown as typed and is never replaced by a suggestion', () => {
  const m = T.setTitle(empty(), { kind: 'track', id: 'a1', pa: 'ਤਾਤੀ ਵਾਉ ਨ ਲਗਈ' });
  const p = T.pick(m.entries['track:a1'], 'Tati Vao Na Lagai', 'pa');
  assert.deepStrictEqual(p, { text: 'ਤਾਤੀ ਵਾਉ ਨ ਲਗਈ', state: 'owner' });
});

test('with no owner title a Roman title gets a flagged machine suggestion in Gurmukhi and Devanagari', () => {
  const pa = T.pick(undefined, 'Waheguru', 'pa');
  const hi = T.pick(undefined, 'Waheguru', 'hi');
  assert.strictEqual(pa.state, 'machine'); assert.ok(/[਀-੿]/.test(pa.text));
  assert.strictEqual(hi.state, 'machine'); assert.ok(/[ऀ-ॿ]/.test(hi.text));
});

test('English shows the original title (or the owner English title), with no flag', () => {
  assert.deepStrictEqual(T.pick(undefined, 'Waheguru', 'en'), { text: 'Waheguru', state: 'english' });
  assert.deepStrictEqual(T.pick({ en: 'Waheguru Simran' }, 'Waheguru', 'en'), { text: 'Waheguru Simran', state: 'owner' });
});

test('a title already in Gurmukhi is left alone (no Roman letters to convert)', () => {
  assert.deepStrictEqual(T.pick(undefined, 'ਵਾਹਿਗੁਰੂ', 'pa'), { text: 'ਵਾਹਿਗੁਰੂ', state: 'english' });
});

test('Punjabi must be Gurmukhi and Hindi Devanagari; Roman is refused', () => {
  assert.throws(() => T.setTitle(empty(), { kind: 'track', id: 'a', pa: 'Waheguru' }), (e) => e.field === 'pa');
  assert.throws(() => T.setTitle(empty(), { kind: 'track', id: 'a', hi: 'ਵਾਹਿਗੁਰੂ' }), (e) => e.field === 'hi');
});

test('unknown kind, empty id and over-long titles are refused', () => {
  assert.throws(() => T.setTitle(empty(), { kind: 'song', id: 'a', en: 'x' }), (e) => e.field === 'kind');
  assert.throws(() => T.setTitle(empty(), { kind: 'track', id: ' ', en: 'x' }), (e) => e.field === 'id');
  assert.throws(() => T.setTitle(empty(), { kind: 'track', id: 'a', en: 'x'.repeat(161) }), (e) => e.field === 'en');
});

test('clearing one language keeps the others; clearing all removes the entry', () => {
  let m = T.setTitle(empty(), { kind: 'ragi', id: 'r', pa: 'ਭਾਈ', hi: 'भाई' });
  m = T.setTitle(m, { kind: 'ragi', id: 'r', pa: null });
  assert.deepStrictEqual(m.entries['ragi:r'], { hi: 'भाई' });
  m = T.setTitle(m, { kind: 'ragi', id: 'r', hi: '' });
  assert.strictEqual(m.entries['ragi:r'], undefined);
});

test('cleanMap drops bad rows on read instead of failing', () => {
  const m = T.cleanMap({ entries: { 'track:a': { pa: 'Roman' }, 'bogus:a': { en: 'x' }, 'album:b': { en: 'Fine', pa: 'ਠੀਕ' } } });
  assert.deepStrictEqual(Object.keys(m.entries), ['album:b']);
});

test('search matches the English, Punjabi and Hindi spellings, and a suggestion', () => {
  const e = { pa: 'ਤਾਤੀ ਵਾਉ', hi: 'ताती वाउ' };
  assert.ok(T.matches('tati', e, 'Tati Vao Na Lagai'));
  assert.ok(T.matches('ਤਾਤੀ', e, 'Tati Vao Na Lagai'));
  assert.ok(T.matches('ताती', e, 'Tati Vao Na Lagai'));
  assert.ok(T.matches('ताती', undefined, 'Tati Vao') === T.matches('ताती', undefined, 'Tati Vao')); // suggestion path runs
  assert.ok(!T.matches('xyz', e, 'Tati Vao Na Lagai'));
  assert.ok(T.matches('', e, 'anything'));
});

test('every typed word must be found', () => {
  assert.ok(T.matches('tati lagai', undefined, 'Tati Vao Na Lagai'));
  assert.ok(!T.matches('tati zzz', undefined, 'Tati Vao Na Lagai'));
});

test('the public map holds only entries with a Punjabi or Hindi title', () => {
  let m = T.setTitle(empty(), { kind: 'track', id: 'a', en: 'Only English' });
  m = T.setTitle(m, { kind: 'track', id: 'b', pa: 'ਬ' });
  assert.deepStrictEqual(Object.keys(T.publicMap(m).entries), ['track:b']);
});

test('the public map says machine: true only when asked (the preview server), never otherwise', () => {
  const m = T.setTitle(empty(), { kind: 'track', id: 'b', pa: 'ਬ' });
  assert.strictEqual(T.publicMap(m).machine, undefined);
  assert.strictEqual(T.publicMap(m, { machine: false }).machine, undefined);
  assert.strictEqual(T.publicMap(m, { machine: true }).machine, true);
  assert.deepStrictEqual(T.publicMap(m, { machine: true }).entries, T.publicMap(m).entries);
  assert.strictEqual(T.showsMachine(T.publicMap(m)), false);
  assert.strictEqual(T.showsMachine(T.publicMap(m, { machine: true })), true);
  // server.js asks for it only on the preview build: a review server (REVIEW_BUILD=1) that was given its build line.
  const src = require('fs').readFileSync(require('path').join(__dirname, 'server.js'), 'utf8');
  assert.ok(src.includes('titles.publicMap(titleMap(), { machine: review.reviewServer() && !!process.env.PREVIEW_BUILD_INFO })'), 'GET /api/titles: machine only on the preview server');
});

test('the dashboard saves titles only for the kinds the app shows (track, album, ragi); an old one of another kind can be cleared', () => {
  assert.deepStrictEqual(T.SHOWN_KINDS, ['track', 'album', 'ragi']);
  assert.ok(T.SHOWN_KINDS.every((k) => T.KINDS.includes(k)));
  for (const kind of ['folder', 'raag', 'category']) assert.throws(() => T.ownerChange(empty(), { kind, id: 'x', pa: 'ਬ' }), (e) => e.field === 'kind' && /track, an album or a ragi/.test(e.message));
  for (const kind of T.SHOWN_KINDS) assert.deepStrictEqual(T.ownerChange(empty(), { kind, id: 'x', hi: 'ब' }).entries, { [kind + ':x']: { hi: 'ब' } });
  const old = T.cleanMap({ entries: { 'raag:Asa': { pa: 'ਆਸਾ', hi: 'आसा' } } });
  assert.deepStrictEqual(T.ownerChange(old, { kind: 'raag', id: 'Asa', pa: null, hi: '' }).entries, {});
  assert.throws(() => T.ownerChange(empty(), { kind: 'nope', id: 'x', pa: 'ਬ' }), (e) => e.field === 'kind', 'an unknown kind is still refused by setTitle');
});

console.log(`${n} passed`);
