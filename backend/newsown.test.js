// node backend/newsown.test.js: the owner's own news items, hiding a headline and the Photo Gallery (backend/news.js,
// owner request v4, part 3d and 3e). Fixture feeds, no internet.
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const N = require('./news');

const FIX = path.join(__dirname, '..', 'scripts', 'samples', 'news');
let n = 0;
const ok = async (fn, name) => { await fn(); n++; console.log('ok  :', name); };
const T = Date.UTC(2026, 10, 25, 8, 0);
const PNG = Buffer.from('89504e470d0a1a0a0000000d4948445200000001000000010806000000', 'hex');
const JPG = Buffer.from('ffd8ffe000104a46494600', 'hex');

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-newsown-'));
  const config = { feat_news: 'on' };
  const fetchImpl = async (url) => {
    const src = N.SOURCES.find((s) => s.feed === url);
    if (!src) throw new Error('unexpected fetch ' + url);
    return new Response(fs.readFileSync(path.join(FIX, src.id + '.xml'), 'utf8'), { status: 200, headers: { 'Content-Type': 'application/rss+xml' } });
  };
  const send = (res, code, obj) => { res.code = code; res.json = obj; };
  const r = N.routes({ dataDir: dir, send, body: async (req) => req.body || {}, clientIp: () => '1.2.3.4', config: () => config, env: {}, fetchImpl, now: () => T, autoStart: false });
  const call = async (method, parts, body, area = 'admin') => {
    const res = { writeHead(code, h) { this.code = code; this.headers = h; }, end(b) { this.raw = b; } };
    const req = { method, body, headers: {} };
    await (area === 'public' ? r.publicRoute(req, res, ['api', ...parts]) : r.adminRoute(req, res, ['api', 'admin', ...parts]));
    return res;
  };
  await r.poll();
  const pub = async () => (await call('GET', ['news'], null, 'public')).json;

  await ok(async () => {
    assert.equal(N.SOURCES.length, 8);
    for (const id of ['sikhpa', 'sikhcoalition', 'unitedsikhs', 'khalsavox']) {
      const it = (await pub()).items.find((i) => i.source === id);
      assert.ok(it && !it.link.includes('utm_'), `${id}: its headline, with the paper's own link`);
    }
  }, 'four more Sikh sources, each read from its own feed');

  let mine;
  await ok(async () => {
    assert.equal((await call('POST', ['news', 'own'], { title: '', text: 'x' })).code, 400);
    assert.equal((await call('POST', ['news', 'own'], { title: 'T', text: 'x', link: 'javascript:alert(1)' })).json.field, 'link');
    const res = await call('POST', ['news', 'own'], { title: 'Langar seva this Sunday', text: 'Everyone is welcome.\nBring a friend.', topic: 'panth' });
    assert.equal(res.code, 200); mine = res.json.item;
    const p = await pub();
    const it = p.items.find((i) => i.id === mine.id);
    assert.ok(it && it.own === true && it.sourceName === 'Sangat Saathi' && it.text === 'Everyone is welcome.\nBring a friend.' && it.link === '');
    assert.equal(p.items[0].id, mine.id, 'newest first');
    await call('PUT', ['news', 'own', mine.id], { title: 'Langar seva on Sunday' });
    assert.equal((await pub()).items.find((i) => i.id === mine.id).title, 'Langar seva on Sunday');
  }, 'the owner adds, edits and shows their own news item, with its own text and no outside link needed');

  await ok(async () => {
    const victim = (await pub()).items.find((i) => i.source === 'sikhpa');
    assert.equal((await call('PUT', ['news', 'hide', victim.id], { hidden: 'yes' })).code, 400);
    assert.equal((await call('PUT', ['news', 'hide', 'nope'], { hidden: true })).code, 404);
    const res = await call('PUT', ['news', 'hide', victim.id], { hidden: true });
    assert.ok(res.json.headlines.find((h) => h.id === victim.id).hidden);
    assert.ok(!(await pub()).items.some((i) => i.id === victim.id), 'hidden from the app');
    await call('PUT', ['news', 'hide', mine.id], { hidden: true });
    assert.ok(!(await pub()).items.some((i) => i.id === mine.id), 'own items can be hidden too');
    await call('PUT', ['news', 'hide', victim.id], { hidden: false });
    assert.ok((await pub()).items.some((i) => i.id === victim.id), 'shown again');
    await call('PUT', ['news', 'settings'], { paused: true });
    assert.ok(JSON.parse(fs.readFileSync(path.join(dir, 'news-settings.json'), 'utf8')).hidden.includes(mine.id), 'other settings keep the hidden list');
    assert.equal((await call('DELETE', ['news', 'own', mine.id])).code, 200);
  }, 'any headline can be hidden from the app and shown again');

  await ok(async () => {
    assert.deepEqual((await call('GET', ['news', 'gallery'], null, 'public')).json.photos, [], 'starts empty');
    const data = (b, t = 'image/png') => `data:${t};base64,${b.toString('base64')}`;
    assert.equal((await call('POST', ['news', 'gallery'], { image: data(PNG), caption: 'Nagar kirtan' })).json.field, 'credit', 'a credit or permission note is required');
    assert.equal((await call('POST', ['news', 'gallery'], { image: data(JPG), credit: 'x' })).json.field, 'image', 'a JPEG sent as PNG is refused');
    assert.equal((await call('POST', ['news', 'gallery'], { image: data(Buffer.from('<svg/>'), 'image/svg+xml'), credit: 'x' })).json.field, 'image', 'no SVG');
    assert.equal((await call('POST', ['news', 'gallery'], { image: data(Buffer.concat([PNG, Buffer.alloc(3_000_001)])), credit: 'x' })).json.field, 'image', 'at most 3 MB');
    const res = await call('POST', ['news', 'gallery'], { image: data(PNG), caption: 'Nagar kirtan', credit: 'Photo by the owner, 2026' });
    const p = res.json.photo;
    assert.ok(p && p.credit === 'Photo by the owner, 2026' && p.src === `/api/news/gallery/${p.id}`);
    const list = (await call('GET', ['news', 'gallery'], null, 'public')).json.photos;
    assert.equal(list.length, 1); assert.equal((await pub()).gallery, 1);
    const img = await call('GET', ['news', 'gallery', p.id], null, 'public');
    assert.ok(img.code === 200 && img.headers['Content-Type'] === 'image/png' && img.headers['X-Content-Type-Options'] === 'nosniff' && Buffer.compare(img.raw, PNG) === 0);
    assert.equal((await call('GET', ['news', 'gallery', '..%2Fnews.json'], null, 'public')).code, 404);
    assert.equal((await call('PUT', ['news', 'gallery', p.id], { credit: '' })).json.field, 'credit');
    await call('DELETE', ['news', 'gallery', p.id]);
    assert.equal((await call('GET', ['news', 'gallery', p.id], null, 'public')).code, 404);
    assert.deepEqual(fs.readdirSync(path.join(dir, 'news-gallery')), [], 'the file is deleted too');
    config.feat_news = 'off';
    assert.equal((await call('GET', ['news', 'gallery'], null, 'public')).code, 404, 'the gallery is part of News');
  }, 'Photo Gallery: dashboard only, each photo needs its credit, real JPEG/PNG/WebP only, starts empty');

  r.stop();
  console.log(`\n${n} own news and gallery tests passed`);
})().catch((e) => { console.error('FAIL:', e); process.exit(1); });
