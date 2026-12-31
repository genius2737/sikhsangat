// Save on every recording (src/favourites/recordings.ts): what is kept, that a row and the player give the same heart, and that it plays again.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { addressKey, partsOf, placeOf, playOf, saveLink, saveListen } from './recordings.ts';
import { addToFavourites, cleanFav, cleanMeta, cleanPlay, exportFavourites, importFavourites, kindOf, LIMITS, moveItem, removeFromFavourites, restoreItem } from './logic.ts';
import { toPlayerItem } from '../officiallinks/logic.ts';
import { playerItems } from '../pageaudio/logic.ts';
import { mediaItem } from '../links/plan.ts';
const progress = createRequire(import.meta.url)('../../backend/progress.js');

const SERVER = 'https://example.org', HEX = '/api/kirtan-local/0123456789abcdef';
const item = (o) => ({ key: 'k', id: 'i', kind: 'kirtan', title: 'A shabad', artist: 'A ragi', theme: '', note: '', url: 'https://x.org/a.mp3', license: '', ...o });

test('one of our own recordings: its row and the player save the same thing, without the address of the server', () => {
  const row = { id: 'm1', title: 'Simran', section: 'Meditative Gurbani', group: 'Our own', site: '', url: SERVER + HEX, stream: SERVER + HEX, credit: '' };
  const it = saveListen(toPlayerItem(row, 'meditative_links'), SERVER);
  assert.equal(it.key, 'rec:' + HEX);
  assert.equal(it.play.url, HEX);
  assert.equal(it.play.home, '/meditative');
  const p = playOf(it.key, it, 'http://127.0.0.1:8787/');
  assert.equal(p.how, 'audio');
  assert.equal(p.item.url, 'http://127.0.0.1:8787' + HEX);
  assert.equal(p.item.key, 'links:m1', 'the player knows it as the one its own page plays');
  assert.equal(saveListen(p.item, 'http://127.0.0.1:8787').key, it.key, 'played from Saved, it still shows as saved');
});
test('YouTube: every way to write the address of a video is one video, under Videos', () => {
  const keys = ['https://youtu.be/abcdefghijk?si=1', 'https://www.youtube.com/watch?v=abcdefghijk&t=3', 'https://www.youtube-nocookie.com/embed/abcdefghijk'].map((u) => saveLink(u, 'V').key);
  assert.equal(new Set(keys).size, 1);
  assert.equal(kindOf(keys[0]), 'video');
  const p = playOf(keys[0], { title: 'V' });
  assert.equal(p.how, 'embed');
  assert.equal(saveLink(p.url, 'V').key, keys[0]);
  const lists = ['https://www.youtube.com/playlist?list=PLabcdefghijkl', 'https://www.youtube.com/playlist?list=PLzzzzzzzzzzzz'].map((u) => saveLink(u, 'L').key);
  assert.notEqual(lists[0], lists[1]);
});
test('SoundCloud, Spotify and Apple Music are recordings that open their player', () => {
  for (const u of ['https://soundcloud.com/someone/a-shabad', 'https://open.spotify.com/track/1234567890abcdef?si=9', 'https://music.apple.com/in/album/x/123']) {
    const s = saveLink(u, 'S'); assert.equal(kindOf(s.key), 'rec'); const p = playOf(s.key, s); assert.equal(p.how, 'embed', u); assert.equal(saveLink(p.url, 'S').key, s.key);
  }
});
test('a SikhNet track has one heart in the list and in the player', () => {
  const page = 'https://play.sikhnet.com/track/a-shabad';
  const row = saveLink(page, 'A shabad', 'A ragi');
  assert.deepEqual(playOf(row.key, row), { how: 'find', url: page }, 'saved from the list: its page is read when it is played');
  const [it] = playerItems({ url: page, site: 'play.sikhnet.com', title: 'A shabad', tracks: [{ title: 'A shabad', artist: '', album: '', duration: '', audio: 'https://media.sikhnet.com/1.mp3', page, kind: 'audio' }], folders: [], readAt: '', oldPlayer: '' });
  const heard = saveListen(it, SERVER);
  assert.equal(heard.key, row.key);
  assert.equal(playOf(heard.key, heard).item.url, 'https://media.sikhnet.com/1.mp3');
  assert.equal(playOf('rec:https://play.sikhnet.com/artist/someone', { title: 'x' }).how, 'page', 'an artist is a list of recordings');
});
test('a Library track, a station and the Hukamnama keep the keys they always had', () => {
  assert.deepEqual(saveListen(item({ kind: 'library', key: 'library:t1', id: 't1' }), SERVER), { key: 'track:t1', title: 'A shabad', sub: 'A ragi' });
  assert.equal(saveListen(item({ kind: 'library', key: 'library:local:9', id: 'local:9', url: SERVER + HEX }), SERVER).play.url, HEX, 'our own is kept with its file');
  assert.equal(saveListen(item({ kind: 'radio', key: 'radio-stream:s', id: 's' }), SERVER).key, 'radio:s');
  assert.equal(saveListen(item({ kind: 'radio', id: 's-64' }), SERVER, 'radio:s').key, 'radio:s');
  assert.equal(saveListen(item({ kind: 'hukamnama', id: 'katha:2026-12-24' }), SERVER).key, 'hukamnama:2026-12-24');
});
test('a sign-in or a file on this phone is never kept', () => {
  const p = saveListen(item({ key: 'private:abc', url: `${SERVER}/api/admin/x?token=123.ff` }), SERVER);
  assert.equal(p.key, 'rec:private:abc');
  assert.ok(!JSON.stringify(p).includes('token'));
  assert.deepEqual(playOf(p.key, p), { how: 'private', id: 'abc' });
  assert.equal(saveListen(item({ url: 'file:///data/a.mp3' }), SERVER), null);
  assert.equal(saveListen(item({ url: 'https://x.org/a.mp3?token=1' }), SERVER), null);
  assert.equal(placeOf('javascript:alert(1)'), '');
  assert.equal(cleanPlay({ url: 'javascript:alert(1)', home: '//evil.example' }), undefined);
});
test('a direct audio address: the row and the player agree, and it plays with nothing but its key', () => {
  const u = 'https://x.org/a.mp3', row = saveLink(u, 'A');
  assert.equal(saveListen(mediaItem(u, 'A'), SERVER).key, row.key);
  assert.equal(playOf(row.key, undefined).item.url, u);
});
test('a video file plays as a video, and a very long address still has a key and plays', () => {
  assert.equal(playOf(saveLink('https://x.org/v.mp4', 'V').key, { title: 'V' }).how, 'inline');
  const long = 'https://x.org/' + 'a'.repeat(300) + '.mp3', s = saveLink(long, 'L');
  assert.ok(s.key.length <= LIMITS.key);
  assert.notEqual(addressKey('rec', long), addressKey('rec', long + 'b'));
  assert.equal(playOf(s.key, s).item.url, long);
});
test('what plays is kept through folders, undo, a copy put back, a restart and the account', () => {
  const rec = saveListen(item({ key: 'links:z', id: 'z', url: SERVER + HEX }), SERVER);
  const s = addToFavourites(cleanFav({}), rec);
  const same = (slice, how) => assert.deepEqual(slice.favMeta[rec.key], { title: rec.title, sub: rec.sub, play: rec.play }, how);
  same(moveItem(s, rec.key, null, 'f-kirtan'), 'moved to a folder');
  same(restoreItem(removeFromFavourites(s, rec.key), { key: rec.key, meta: s.favMeta[rec.key], folderIds: [] }), 'Undo');
  same(importFavourites(cleanFav({}), exportFavourites(s)).slice, 'a copy put back');
  same(cleanFav(JSON.parse(JSON.stringify(s))), 'a restart');
  const server = progress.clean({ saved: { favorites: s.favorites, folders: s.favFolders, meta: s.favMeta } }).saved;
  same({ favMeta: server.meta }, 'the account');
  for (const p of [{ url: 'javascript:1' }, { url: '/etc' }, { url: 'https://a.org/?token=1', id: 'x' }, { home: '//b' }, 'x', null]) {
    const there = progress.clean({ saved: { favorites: ['rec:x'], folders: [], meta: { 'rec:x': { title: 't', play: p } } } }).saved.meta['rec:x'];
    assert.deepEqual(there, cleanMeta({ 'rec:x': { title: 't', play: p } })['rec:x']);
  }
});
test('the headings of the Saved page: only where something is heard or watched', () => {
  const list = ['bani:2', 'rec:https://x.org/a.mp3', 'video:https://y', 'track:1', 'radio:s'].map((key) => ({ key }));
  assert.deepEqual(partsOf(list).map((p) => [p.part, p.list.length]), [['recordings', 2], ['videos', 1], ['radio', 1], ['rest', 1]]);
  assert.deepEqual(partsOf([{ key: 'bani:2' }, { key: 'ang:3' }]), []);
});
