// The pictures sent from this server (backend/pictures.js). No network: the download is a stand-in. Run: node pictures.test.js
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const P = require('./pictures');

const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200)]);
const answer = (status, body = Buffer.alloc(0), headers = {}) => ({ status, headers: { get: (k) => headers[k.toLowerCase()] ?? null }, arrayBuffer: async () => body });
const ROW = { id: 'p1', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/A.jpg?width=960' };
const ask = async (o) => {
  const out = {};
  const res = { writeHead: (s, h) => { out.status = s; out.head = h; }, end: (b) => { out.body = b; } };
  await P.serve({ method: 'GET' }, res, { send: (_r, s, j) => { out.status = s; out.json = j; }, ...o });
  return out;
};

(async () => {
  let n = 0; const ok = (name) => { n++; console.log('ok  :', name); };
  for (const bad of ['http://commons.wikimedia.org/a.jpg', 'https://commons.wikimedia.org.evil.com/a.jpg', 'https://me@commons.wikimedia.org/a.jpg', 'https://localhost/a.jpg', 'file:///etc/passwd', '', null]) assert.equal(P.imageOk(bad), false, String(bad));
  assert.equal(P.imageOk(ROW.image), true); ok('only an https address on Wikimedia is a picture address');

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pictures-')); let asked = 0;
  const fetcher = async (url, o) => {
    asked++; assert.match(o.headers['User-Agent'], /^SangatSaathi/); assert.equal(o.redirect, 'manual');
    return url.includes('FilePath') ? answer(302, undefined, { location: 'https://thumb.wikimedia.org/a.jpg' }) : answer(200, JPG);
  };
  const [a, b] = await Promise.all([ask({ row: ROW, dir, fetcher }), ask({ row: ROW, dir, fetcher })]);
  assert.equal(a.status, 200); assert.equal(a.head['Content-Type'], 'image/jpeg'); assert.ok(b.body.equals(JPG)); assert.equal(asked, 2, 'one download, with its redirect');
  await ask({ row: ROW, dir, fetcher }); assert.equal(asked, 2, 'kept: not asked again'); ok('read once, kept, and sent from here');

  // The smaller copy for a list: a sheet of several paintings 960 wide, a single painting 330; the full one when it cannot be had.
  assert.equal(P.smallOf({ image: ROW.image, crop: '' }), ROW.image.replace('960', '330')); assert.equal(P.smallOf({ image: ROW.image, crop: '0,0,1,1' }), ROW.image, 'no larger than it is');
  const small = await ask({ row: { ...ROW, image: ROW.image + '&b=1' }, dir, size: 'small', fetcher: async (url) => (url.includes('width=330') ? answer(404) : answer(200, JPG)) });
  assert.equal(small.status, 200); assert.ok(small.body.equals(JPG)); fs.rmSync(P.fileOf(dir, ROW.image + '&b=1')); ok('a small copy for lists, else the full one');

  assert.equal((await ask({ row: undefined, dir, fetcher })).status, 404);
  assert.equal((await ask({ row: { id: 'x', image: 'https://evil.com/a.jpg' }, dir, fetcher })).status, 404);
  assert.equal((await ask({ row: ROW, dir, fetcher, more: 'x' })).status, 404); ok('a row that is not shown, or another address: not found');

  const other = (k) => ({ ...ROW, image: ROW.image + k });
  console.error = () => {};
  assert.equal((await ask({ row: other('1'), dir, fetcher: async () => answer(302, undefined, { location: 'http://10.0.0.1/' }) })).status, 502, 'a redirect to another place is not followed');
  assert.equal((await ask({ row: other('2'), dir, fetcher: async () => answer(200, Buffer.from('<html>')) })).status, 502, 'a page is not a picture');
  assert.equal((await ask({ row: other('3'), dir, fetcher: async () => answer(429) })).status, 502);
  assert.equal(fs.readdirSync(path.join(dir, 'pictures')).length, 1, 'nothing that failed is kept'); ok('a failed download says so and is tried again next time');
  fs.rmSync(dir, { recursive: true, force: true });

  const rows = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'pictures.json'), 'utf8'));
  for (const r of rows) {
    assert.ok(P.imageOk(r.image) && r.page.startsWith('https://commons.wikimedia.org/wiki/File:') && r.maker && r.licence && r.checkedOn, r.id);
    assert.match(r.licence, /^(Public domain|CC BY(-SA)? \d\.\d)/, `${r.id}: a licence that lets the app show it`);
    assert.equal(r.review, 'needs review', `${r.id} waits for the owner`);
  }
  assert.deepEqual(rows.filter((r) => r.guru).map((r) => r.guru), Array.from({ length: 10 }, (_, i) => `g${i + 1}`), 'one painting for each Guru'); ok('every starter picture has its page, maker and licence, and waits for the owner');
  console.log(`${n} picture tests passed`);
})().catch((e) => { console.log('FAIL', e); process.exit(1); });
