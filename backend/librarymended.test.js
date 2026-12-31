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

// The six with nothing to mend: hidden by themselves, only while the link is still the one they were imported with.
const { HIDDEN } = require('./librarymended');
const BAD = [...'123456'].map((x) => `https://sikhlive.com/dead-${x}.mp3`);
test('exactly the six ids of job H are hidden by themselves, and none of them is one that was mended', () => {
  assert.deepEqual(Object.keys(HIDDEN).sort(), ['282f8ad5ca26', '92508a50599d', 'b6b6c10023a0', 'c383ce1e7be6', 'cc69c3f8decf', 'dd6e47ca9e98']);
  for (const id of Object.keys(HIDDEN)) assert.ok(!IDS.includes(id));
});
test('hidden by itself, brought back with Show, hidden again; a changed link is not hidden', () => {
  // The bad links are not in git, only their ids; so the rule is tried with a stand-in whose id is made from its link in the same way.
  const id = 'c383ce1e7be6', real = require('crypto').createHash, fake = BAD[0];
  require('crypto').createHash = (a) => { const h = real(a); const u = h.update.bind(h); h.update = (s) => { if (s === fake) return { digest: () => `${id}0000` }; u(s); return h; }; return h; };
  try {
    const at = (url, st = L.EMPTY_SETTINGS) => L.buildIndex(lib(row(id, url), row('aaaaaaaaaaaa', 'https://sikhlive.com/x.mp3')), st);
    const dead = at(fake), of = (x) => x.adminTracks({}).tracks.find((t) => t.id === id);
    assert.equal(dead.track(id), null); assert.equal(dead.count, 1); assert.deepEqual(dead.hiddenByTrack().map((t) => t.id), [id]);
    assert.deepEqual([of(dead).shown, of(dead).hidden, of(dead).badLink], [false, true, true]);
    assert.deepEqual(dead.adminTracks({ shown: 'hidden' }).tracks.map((t) => t.id), [id]); assert.equal(dead.adminTracks({}).hiddenOne, 1);
    const show = L.applySetting(L.EMPTY_SETTINGS, { kind: 'track', name: id, value: null });
    assert.deepEqual(show.tracks, { [id]: true }); assert.deepEqual(L.cleanSettings(JSON.parse(JSON.stringify(show))).tracks, { [id]: true }, 'kept in the file');
    assert.ok(at(fake, show).track(id)); assert.equal(of(at(fake, show)).hidden, false);
    assert.equal(at(fake, L.applySetting(show, { kind: 'track', name: id, value: false })).track(id), null);
    assert.ok(at('https://sikhlive.com/new.mp3').track(id), 'a link changed since is shown');
    assert.deepEqual(L.applySetting(L.EMPTY_SETTINGS, { kind: 'track', name: 'aaaaaaaaaaaa', value: null }).tracks, {}, 'other tracks keep no mark');
  } finally { require('crypto').createHash = real; }
});

console.log(`${n} checks passed`);
