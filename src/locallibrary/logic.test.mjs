// Tests for the owner's private library in the app (src/locallibrary/logic.ts): the list is checked, and an audio address is built
// only for a listed file's route, with the owner's token. Made-up names. Run: node src/locallibrary/logic.test.mjs
import assert from 'node:assert/strict';
import { cleanView, cleanPaath, audioAddress, toPlayerItem, tokenOf, TEXT } from './logic.ts';

const ID = 'a1b2c3d4e5f60718';
const good = { total: 2, unknown: 'Ragi not identified', ragis: [{ name: 'Bhai Test Singh', count: 2, items: [
  { id: ID, title: 'One', ragi: 'Bhai Test Singh', bytes: 10, audio: `/api/admin/local-library/audio/${ID}` },
  { id: 'ffffffffffffffff', title: 'Two', ragi: 'Bhai Test Singh', bytes: 0, audio: '/api/admin/local-library/audio/ffffffffffffffff' },
] }] };

const v = cleanView(good);
assert.equal(v.total, 2); assert.equal(v.ragis[0].items[1].title, 'Two');
console.log('ok  : a list from the server');

// Anything with another address, a bad id or no title is dropped; a ragi left with nothing is dropped.
const bad = cleanView({ ragis: [{ name: 'X Singh', items: [
  { id: ID, title: 'a', audio: 'https://evil.example/x.mp3' }, { id: ID, title: 'b', audio: '/api/admin/local-library/audio/0000000000000000' },
  { id: 'nothex', title: 'c', audio: '/api/admin/local-library/audio/nothex' }, { id: ID, title: '', audio: `/api/admin/local-library/audio/${ID}` },
  { id: ID, title: 'd', audio: `/api/admin/local-library/audio/${ID}/../../x` }, null,
] }, { name: '', items: [good.ragis[0].items[0]] }, { name: 'Y Singh', items: 'no' }] });
assert.equal(bad.total, 0); assert.deepEqual(bad.ragis, []);
for (const x of [null, undefined, {}, [], 'x', { ragis: 'no' }]) assert.equal(cleanView(x), null);
console.log('ok  : a bad list is dropped');

assert.equal(audioAddress('https://example.org', `/api/admin/local-library/audio/${ID}`, 'tok.en'), `https://example.org/api/admin/local-library/audio/${ID}?t=tok.en`);
assert.equal(audioAddress('https://example.org/', `/api/admin/local-library/audio/${ID}`, 'a b'), `https://example.org/api/admin/local-library/audio/${ID}?t=a%20b`);
for (const [b, a, t] of [['', `/api/admin/local-library/audio/${ID}`, 'tok'], ['https://example.org', `/api/admin/local-library/audio/${ID}`, ''], ['https://example.org', '/api/admin/library', 'tok'],
  ['https://example.org', `/api/admin/local-library/audio/${ID}?x=1`, 'tok'], ['javascript:alert(1)', `/api/admin/local-library/audio/${ID}`, 'tok'], ['https://example.org/path', `/api/admin/local-library/audio/${ID}`, 'tok']]) assert.equal(audioAddress(b, a, t), '', `${b} ${a} ${t}`);
console.log('ok  : the audio address, only for a listed file with a token');

const it = toPlayerItem(v.ragis[0].items[0], 'https://example.org', 'tok');
assert.equal(it.key, `private:${ID}`); assert.equal(it.artist, 'Bhai Test Singh'); assert.equal(it.kind, 'kirtan');
assert.ok(it.url.startsWith('https://example.org/api/admin/local-library/audio/')); assert.equal(it.page, '');
assert.equal(toPlayerItem(v.ragis[0].items[0], '', 'tok').url, '', 'no server: nothing to play');
console.log('ok  : what the player is given');

// His Nitnem and paath, by bani then reciter: the same checks as the kirtan list.
const gp = { total: 2, unknown: 'Reciter not identified', banis: [{ baniId: 2, name: 'Japji Sahib', count: 2, reciters: [{ name: 'Bhai Test Singh', count: 2, items: [
  { id: ID, title: 'One', bytes: 10, audio: `/api/admin/local-library/audio/${ID}` },
  { id: 'ffffffffffffffff', title: 'Two', bytes: 0, audio: '/api/admin/local-library/audio/ffffffffffffffff' },
] }] }] };
const pv = cleanPaath(gp);
assert.equal(pv.total, 2); assert.equal(pv.banis[0].name, 'Japji Sahib'); assert.equal(pv.banis[0].reciters[0].items[1].title, 'Two'); assert.equal(pv.banis[0].reciters[0].items[0].ragi, 'Bhai Test Singh');
const badp = cleanPaath({ banis: [{ baniId: 2, name: 'Japji Sahib', reciters: [{ name: 'X Singh', items: [
  { id: ID, title: 'a', audio: 'https://evil.example/x.mp3' }, { id: ID, title: 'b', audio: '/api/admin/local-library/audio/0000000000000000' }, { id: 'nothex', title: 'c', audio: '/api/admin/local-library/audio/nothex' }, null] }, { name: '', items: [] }] },
  { baniId: 0, name: 'Zero', reciters: [] }, { baniId: 2, name: '', reciters: [] }, { baniId: 2, name: 'Japji Sahib', reciters: 'no' }] });
assert.equal(badp.total, 0); assert.deepEqual(badp.banis, []);
for (const x of [null, undefined, {}, [], 'x', { banis: 'no' }]) assert.equal(cleanPaath(x), null);
console.log('ok  : the Nitnem and paath list from the server, and a bad one dropped');
const pit = toPlayerItem(pv.banis[0].reciters[0].items[0], 'https://example.org', 'tok');
assert.equal(pit.artist, 'Bhai Test Singh'); assert.ok(pit.url.endsWith(`/${ID}?t=tok`));
console.log('ok  : a Nitnem recording is given to the player like any private one');

const T = `${Date.now() + 1e7}.${'a'.repeat(64)}`;
assert.equal(tokenOf({ token: T }), T);
for (const x of [null, {}, { token: 5 }, { token: 'abc' }, { token: `1.${'a'.repeat(64)}` }]) assert.equal(tokenOf(x), '');
console.log('ok  : the sign-in answer');

{
  const { findOwn } = await import('./logic.ts');
  const list = [{ name: 'Bhai Harjinder Singh', count: 2, items: [{ title: 'Mera Baid Guru Govinda', ragi: 'Bhai Harjinder Singh' }, { title: 'Aape Gur Chela', ragi: 'Bhai Harjinder Singh' }] }, { name: 'Bhai Nirmal Singh', count: 1, items: [{ title: 'Tumri Kirpa Te', ragi: 'Bhai Nirmal Singh' }] }];
  assert.equal(findOwn(list, ' '), list);
  for (const q of ['baid', 'ਬੈਦ', 'बैद']) assert.deepEqual(findOwn(list, q).map((g) => [g.name, g.count, g.items[0].title]), [['Bhai Harjinder Singh', 1, 'Mera Baid Guru Govinda']], q);
  assert.deepEqual(findOwn(list, 'ਨਿਰਮਲ').map((g) => g.count), [1]);
  assert.deepEqual(findOwn(list, 'zzqq'), []);
  console.log('ok  : his recordings are searched by title or ragi, by sound, in three scripts');
}
// 30 Dec 2026: a paused recording still showed Pause, paath was queued as kirtan, and signing out left a private one playing.
{
  const page = (await import('node:fs')).readFileSync(new URL('../../app/my-library.tsx', import.meta.url), 'utf8');
  assert.match(page, /const sounds = .*private:\$\{id\}.* && phase !== 'paused' && phase !== 'error';/);
  assert.equal(page.split('const playing = sounds(it.id);').length - 1, 2, 'both lists');
  assert.match(page.slice(page.indexOf('const playPaath')), /^[\s\S]{0,420}collection: 'paath'/);
  assert.match(page, /const signOut = \(\) => \{ if \(current\?\.key\.startsWith\('private:'\)\) stop\(\);/);
  console.log('ok  : Pause only while it sounds, paath as paath, and signing out stops a private recording');
}

for (const k of Object.keys(TEXT)) assert.ok(String(TEXT[k]).trim(), k);
assert.ok(!/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(JSON.stringify(TEXT)), 'no emoji');
console.log('ok  : the words');
