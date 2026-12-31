// Dead and cut recordings of the Library get a working address of the same recording (backend/librarymended.js).
// Run: node backend/librarymended.test.js
const assert = require('assert/strict');
const L = require('./library');
const { buildEntries } = require('./kirtanlibrary');
const media = require('./mediaresolve');
const { MENDED } = require('./librarymended');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const row = (id, url, more = {}) => ({ id, heading: 'Kirtan and Shabads', artist: 'Bhai Harjinder Singh', album: 'Album', title: 'Shabad', url, page: 'https://sikhlive.com/a.htm', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true, ...more });
const lib = (...rows) => L.checkLibrary(L.makeLibrary(rows));
const IDS = Object.keys(MENDED);

test('each bad link is the link of its own id, and each new address plays in the app’s own player', () => {
  assert.equal(IDS.length, 3);
  for (const id of IDS) {
    assert.equal(L.trackId(MENDED[id].was), id);
    assert.equal(media.resolveMedia(MENDED[id].now.url).kind, 'native-audio', id);
    assert.notEqual(MENDED[id].now.url, MENDED[id].was);
  }
});

test('a library.json that already lies on the server is mended when it is read; id, title and Shown stay', () => {
  const out = lib(...IDS.map((id) => row(id, MENDED[id].was)));
  for (const t of out.tracks) {
    assert.equal(t.url, MENDED[t.id].now.url); assert.equal(t.page, MENDED[t.id].now.page);
    assert.equal(t.title, 'Shabad'); assert.equal(t.approved, true);
  }
});

test('a link that is not the bad one any more, and every other recording, stays as it is', () => {
  const own = 'https://sikhlive.com/new.mp3', other = row('aaaaaaaaaaaa', 'https://sikhlive.com/x.mp3');
  const out = lib(row(IDS[0], own), other);
  assert.equal(out.tracks[0].url, own);
  assert.deepEqual(out.tracks[1], other);
});

test('app and dashboard: the new address, its source by name, and Maskeen Ji under his own name', () => {
  const index = L.buildIndex(lib(...IDS.map((id) => row(id, MENDED[id].was, id === '6a0404379e3d' ? { heading: 'Katha and Vichar', artist: 'Gaini Thakur Singh Ji' } : {}))));
  const k = index.track('6a0404379e3d');
  assert.equal(k.artist, 'Giani Sant Singh Maskeen'); assert.equal(k.album, 'Brahm Da Gyan');
  for (const t of index.adminTracks({}).tracks) { assert.equal(t.url, MENDED[t.id].now.url); assert.equal(t.credit, index.track(t.id).credit); }
  const entries = buildEntries({ tracks: [...index.all(), index.track('6a0404379e3d')].concat(row('bbbbbbbbbbbb', 'https://sikhlive.com/y.mp3')) });
  const by = Object.fromEntries(entries.map((e) => [e.trackId, e]));
  assert.equal(by['3b313f203c2e'].source, 'SikhNet'); assert.equal(by['8c96e846fefa'].source, 'SikhNet');
  assert.equal(by['3b313f203c2e'].play, 'bar'); assert.match(by['3b313f203c2e'].credit, /SikhNet/);
  assert.equal(by.bbbbbbbbbbbb.source, 'SikhLive.com');
});

console.log(`${n} checks passed`);
