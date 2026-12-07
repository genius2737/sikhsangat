// The audio route's rules (backend/mediaresolve.js and backend/paathaudio.js): what a media address resolves to, and
// what the app may be told about Paath audio. Tests only, no server, no network. Run: node audioroute.test.js (from backend/)
const assert = require('assert');
const M = require('./mediaresolve');
const P = require('./paathaudio');
let n = 0;
function test(name, fn) { try { fn(); n++; } catch (e) { console.error('FAIL ' + name + '\n', e); process.exitCode = 1; } }

test('an https audio file plays natively and a video file is native video', () => {
  const a = M.resolveMedia('https://example.com/a.mp3');
  assert.strictEqual(a.kind, 'native-audio'); assert.strictEqual(a.https, true); assert.strictEqual(a.url, 'https://example.com/a.mp3');
  assert.strictEqual(M.resolveMedia('https://example.com/a.mp4').kind, 'native-video');
});
test('a plain http audio address is kept but flagged, and a secure page will not play it', () => {
  const r = M.resolveMedia('http://example.com/a.mp3');
  assert.strictEqual(r.https, false); assert.ok(r.reason);
  assert.strictEqual(M.playsOn(r, 'web-https'), false);
  assert.strictEqual(M.playsOn(M.resolveMedia('https://example.com/a.mp3'), 'web-https'), true);
});
test('other schemes, empty and ordinary web pages are blocked with a reason and no playable url', () => {
  for (const u of ['javascript:alert(1)', 'file:///c/x.mp3', 'tel:123', '', 'https://example.com/page', 'https://evil.com/?u=youtube.com']) {
    const r = M.resolveMedia(u);
    assert.strictEqual(r.kind, 'blocked', u); assert.strictEqual(r.url, '', u); assert.ok(r.reason, u);
  }
});
test('an official YouTube link becomes the privacy-friendly embed, not the page', () => {
  const r = M.resolveMedia('https://youtu.be/dQw4w9WgXcQ');
  assert.strictEqual(r.kind, 'official-embed'); assert.strictEqual(r.provider, 'YouTube');
  assert.ok(r.url.startsWith('https://www.youtube-nocookie.com/embed/'));
  assert.strictEqual(M.isAllowedEmbed(r.url), true);
});
test('resolving never throws on odd input', () => {
  for (const u of [undefined, null, 5, {}, '   ', 'http://', 'https://[bad']) assert.doesNotThrow(() => M.resolveMedia(u));
});
test('Paath audio: only a secure address and a bani id number are accepted', () => {
  assert.ok(P.checkUrl('http://example.com/a'));
  assert.strictEqual(P.checkUrl('https://example.com/a'), '');
  assert.strictEqual(P.checkBaniId('2'), '');
  for (const v of ['0', '', 'x', '1000', '2.5']) assert.ok(P.checkBaniId(v), v);
});
test('Paath audio: the app sees approved, valid rows only, and no permission notes', () => {
  const rows = [
    { id: 'a', baniId: '2', title: 'T', artist: 'A', language: 'pa', url: 'https://example.com/a', credit: 'C', permission: 'approved', note: 'private note' },
    { id: 'b', baniId: '2', title: 'T', artist: 'A', language: 'pa', url: 'https://example.com/b', credit: 'C', permission: 'pending' },
    { id: 'c', baniId: '2', title: 'T', artist: 'A', language: 'pa', url: 'http://example.com/c', credit: 'C', permission: 'approved' },
    { id: 'd', baniId: '0', title: 'T', artist: 'A', language: 'pa', url: 'https://example.com/d', credit: 'C', permission: 'approved' },
  ];
  const out = P.publicView(rows);
  assert.deepStrictEqual(out.map((r) => r.id), ['a']);
  assert.strictEqual(out[0].baniId, 2);
  assert.ok(!('permission' in out[0]) && !('note' in out[0]));
  assert.deepStrictEqual(P.publicView(null), []);
});
test('toggling approval flips pending and approved and keeps the rest', () => {
  assert.strictEqual(P.toggled({ id: 'x', permission: 'approved' }).permission, 'pending');
  assert.strictEqual(P.toggled({ id: 'x', permission: 'pending' }).permission, 'approved');
  assert.strictEqual(P.toggled({ id: 'x', permission: 'pending' }).id, 'x');
});

if (!process.exitCode) console.log('audio route: ' + n + ' tests passed');
