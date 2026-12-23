// Saved pages: the text reader (pagetext.js), the page key and the server routes (savedpages.js), and the saver's
// pieces (scripts/save-pages.js) on a local test server. Run: node savedpages.test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const { extract, decodeBody, parseHtml } = require('./pagetext');
const sp = require('./savedpages');
const saver = require('./scripts/save-pages');

let failed = 0, passed = 0;
async function test(name, fn) {
  try { await fn(); passed++; } catch (e) { failed++; console.log(`FAIL ${name}\n  ${e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n  ') : e}`); }
}
const texts = (p) => p.blocks.filter((b) => b.runs).map((b) => b.runs.map((r) => r.text).join(''));

(async () => {
  // ---------- pagetext ----------
  await test('Darpan-like page: the text cell is kept, the menu tables and Top of page are not', () => {
    const html = `<html><head><title>PAGE 1 - Darpan</title></head><body><div>
      <table><tr><td><p>ਸ੍ਰੀ ਗੁਰੂ ਗਰੰਥ ਦਰਪਨ । ਟੀਕਾਕਾਰ: ਪ੍ਰੋਫੈਸਰ ਸਾਹਿਬ ਸਿੰਘ</p></td></tr></table>
      <table><tr><td><a href="darpan.html"><img src="home.gif" width="80" height="30"></a></td><td><a href="0002.html"><img src="next.gif"></a></td></tr></table>
      <div><table><tr><td>
        <p><span>Page 1</span></p>
        <p><font color="#800000">ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ<br>ਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥</font></p>
        <p><b>ਪਦ ਅਰਥ:</b></p>
        <p>ੴ ਉੱਚਾਰਨ ਵੇਲੇ ਇਸ ਦੇ ਤਿੰਨ ਹਿੱਸੇ ਕੀਤੇ ਜਾਂਦੇ ਹਨ- ੧, ਓ ਅਤੇ ; ਇਸ ਦਾ ਪਾਠ ਹੈ 'ਇਕ ਓਅੰਕਾਰ'। ਤਿੰਨ ਹਿੱਸੇ ਵੱਖੋ ਵੱਖਰੇ ਉੱਚਾਰਿਆਂ ਇਉਂ ਬਣਦੇ ਹਨ:</p>
        <p>ਆਦਿ ਸਚੁ ਜੁਗਾਦਿ ਸਚੁ ॥ ਹੈ ਭੀ ਸਚੁ ਨਾਨਕ ਹੋਸੀ ਭੀ ਸਚੁ ॥੧॥</p>
        <p><a href="#TOP">TOP OF PAGE</a></p>
      </td></tr></table>
      <table><tr><td><a href="darpan.html">Home</a></td><td><a href="raag.html">Rag Index</a></td></tr></table>
      <table><tr><td><p>Sri Guru Granth Darpan, by Professor Sahib Singh</p></td></tr></table>
    </div></div></body></html>`;
    const p = extract(html, 'https://gurugranthdarpan.net/0001.html');
    const t = texts(p);
    assert.strictEqual(t[0], 'Page 1');
    // Gurbani lines exactly as on the page, line break kept.
    assert.strictEqual(t[1], 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ\nਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥');
    assert.ok(t.includes('ਆਦਿ ਸਚੁ ਜੁਗਾਦਿ ਸਚੁ ॥ ਹੈ ਭੀ ਸਚੁ ਨਾਨਕ ਹੋਸੀ ਭੀ ਸਚੁ ॥੧॥'));
    assert.ok(!t.some((x) => /TOP OF PAGE|Rag Index|ਟੀਕਾਕਾਰ|by Professor/.test(x)), t.join(' | '));
    assert.ok(p.blocks.some((b) => b.runs && b.runs.some((r) => r.b && r.text === 'ਪਦ ਅਰਥ:')));
    assert.deepStrictEqual(p.images, []);
    assert.strictEqual(p.title, 'PAGE 1 - Darpan');
  });

  await test('News-like page: the article, its heading, link and picture; header, menu, share and footer are left out', () => {
    const html = `<!doctype html><html><head><meta property="og:title" content="A story &amp; its title"><title>Site</title></head><body>
      <header><nav><a href="/">Home</a><a href="/news">News</a></nav></header>
      <div class="share-buttons"><a href="https://facebook.com/x">Share</a></div>
      <article><h1>A story &amp; its title</h1>
        <p>First paragraph, with a <a href="/news/other-story">link to another story</a> and more words to read here.</p>
        <img src="/sites/default/files/photo.jpg" alt="Sangat at the Gurdwara" width="640" height="480">
        <img src="/pixel.gif" width="1" height="1">
        <p>Second   paragraph
        on two lines.</p>
        <ul><li>One point</li><li>Another point</li></ul>
        <blockquote>A quote from the story.</blockquote>
      </article>
      <aside><h3>Related</h3><a href="/a">A</a></aside>
      <footer>Copyright</footer><script>var x = "<p>not text</p>";</script></body></html>`;
    const p = extract(html, 'https://www.sikhnet.com/news/a-story');
    assert.strictEqual(p.title, 'A story & its title');
    const t = texts(p);
    assert.deepStrictEqual(t, ['A story & its title', 'First paragraph, with a link to another story and more words to read here.', 'Second paragraph on two lines.', 'One point', 'Another point', 'A quote from the story.']);
    assert.strictEqual(p.blocks[0].t, 'h');
    const link = p.blocks[1].runs.find((r) => r.href);
    assert.strictEqual(link.href, 'https://www.sikhnet.com/news/other-story');
    assert.deepStrictEqual(p.images, ['https://www.sikhnet.com/sites/default/files/photo.jpg']);
    assert.ok(p.blocks.some((b) => b.t === 'img' && b.alt === 'Sangat at the Gurdwara'));
    assert.ok(p.blocks.some((b) => b.t === 'li') && p.blocks.some((b) => b.t === 'quote'));
  });

  await test('Old table layout in Windows-1252: text decoded, the side menu (mostly links) left out', () => {
    const body = `<html><head><meta http-equiv="Content-Type" content="text/html; charset=iso-8859-1"><title>Guru Nanak</title></head><body>
      <table><tr><td width="150"><a href="a.html">Gurus</a><br><a href="b.html">Martyrs</a><br><a href="c.html">Warriors</a></td>
      <td><font size="4"><b>Guru Nanak Dev Ji</b></font><p>Guru Nanak was born in 1469 at Talwandi \u0093Rai Bhoi\u0094 \u0097 now Nankana Sahib.<p>He travelled far and wide.</td></tr></table></body></html>`;
    const buf = Buffer.from(body.replace(/[\u0093\u0094\u0097]/g, (c) => ({ '\u0093': '\x93', '\u0094': '\x94', '\u0097': '\x97' })[c]), 'latin1');
    const html = decodeBody(buf, 'text/html');
    const p = extract(html, 'https://www.sikh-history.com/sikhhist/gurus/nanak1.html');
    const t = texts(p);
    assert.ok(t.some((x) => x === 'Guru Nanak was born in 1469 at Talwandi \u201cRai Bhoi\u201d \u2014 now Nankana Sahib.'), t.join(' | '));
    assert.ok(t.includes('He travelled far and wide.'));
    assert.ok(!t.some((x) => /Martyrs/.test(x)));
  });

  await test('a wrapper named like a side column, a page inside one form, and the article header with its heading stay', () => {
    const story = 'The Sangat gathered at the Gurdwara for the Gurpurab, with kirtan through the night and langar for all. '.repeat(8);
    const html = `<body><form id="aspnetForm"><div class="layout-container with-sidebar"><header class="site-header"><a href="/">SikhNet</a><a href="/news">News</a></header>
      <article><header><h1>Gurpurab at the Gurdwara</h1><p class="byline">By a reporter, 20 Dec 2026</p></header><div class="field-item"><p>${story}</p></div></article>
      <aside class="sidebar"><a href="/a">Another story with a long title here</a><a href="/b">And one more</a></aside></div></form></body>`;
    const p = extract(html, 'https://www.sikhnet.com/news/gurpurab');
    const t = texts(p);
    assert.strictEqual(t[0], 'Gurpurab at the Gurdwara');
    assert.ok(t.includes('By a reporter, 20 Dec 2026'));
    assert.ok(t.some((x) => x.startsWith('The Sangat gathered')));
    assert.ok(!t.some((x) => /Another story|News/.test(x)), t.join(' | '));
  });

  await test('link addresses keep their query: &sect=2 is not a section sign', () => {
    const p = extract('<body><p>' + 'Text to read here. '.repeat(10) + '<a href="page.php?id=4&sect=2&amp;x=1">next</a> more text after the link to read.</p></body>', 'https://www.sikh-history.com/a/b.html');
    const run = p.blocks[0].runs.find((r) => r.href);
    assert.strictEqual(run.href, 'https://www.sikh-history.com/a/page.php?id=4&sect=2&x=1');
  });

  await test('charset from the header wins; UTF-8 without a label; a BOM', () => {
    assert.strictEqual(decodeBody(Buffer.from('caf\xe9', 'latin1'), 'text/html; charset=ISO-8859-1'), 'café');
    assert.strictEqual(decodeBody(Buffer.from('ਸਤਿ', 'utf8'), 'text/html'), 'ਸਤਿ');
    assert.strictEqual(decodeBody(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('ok')]), ''), 'ok');
  });

  await test('entities and unclosed tags', () => {
    const r = parseHtml('<p>a &amp; b &#2602; &#x0A38; &#150; &nbsp;x<p>second<div>third');
    const p = extract('<body><p>a &amp; b &#2602; &#x0A38; &#150;&nbsp;x<p>second</body>', 'https://gurmatveechar.com/');
    assert.ok(r);
    assert.deepStrictEqual(texts(p), ['a & b ਪ ਸ \u2013\u00a0x', 'second']);
  });

  await test('a page with nothing to read gives null', () => {
    assert.strictEqual(extract('<html><body><nav><a href="/">Home</a></nav><script>x</script></body></html>', 'https://sikhnet.com/'), null);
  });

  // ---------- savedKey ----------
  await test('savedKey: the four sites, pages only, one key per page', () => {
    const k = sp.savedKey;
    assert.strictEqual(k('https://www.sikh-history.com/sikhhist/gurus/nanak1.html'), 'https://sikh-history.com/sikhhist/gurus/nanak1.html');
    assert.strictEqual(k('http://sikh-history.com/sikhhist/gurus/nanak1.html#top'), 'https://sikh-history.com/sikhhist/gurus/nanak1.html');
    assert.strictEqual(k('https://gurugranthdarpan.net/0001.html'), 'https://gurugranthdarpan.net/0001.html');
    assert.strictEqual(k('https://www.gurmatveechar.com'), 'https://gurmatveechar.com/');
    assert.strictEqual(k('https://www.sikhnet.com/news/some-story/'), 'https://sikhnet.com/news/some-story');
    assert.strictEqual(k('https://www.sikhnet.com/news?page=2'), 'https://sikhnet.com/news?page=2');
    for (const no of ['https://play.sikhnet.com/track/x', 'https://radio.sikhnet.com/proxy/channel1/stream_high_autodj', 'https://www.sikhnet.com/gurbani/audio/play/5404',
      'https://www.gurmatveechar.com/audios/Katha/x.mp3', 'https://gurugranthdarpan.net/{ang4}.html', 'https://example.com/a.html', 'https://user:p@sikh-history.com/a.html',
      'https://sikh-history.com:8080/a.html', 'ftp://sikh-history.com/a.html', 'https://sikh-history.com/photo.jpg', 'not a url', '']) assert.strictEqual(k(no), '', no);
  });

  // ---------- routes ----------
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'saved-pages-'));
  const dir = path.join(tmp, 'saved_pages');
  fs.mkdirSync(path.join(dir, 'pages'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'img'), { recursive: true });
  const key = 'https://gurugranthdarpan.net/0001.html';
  const id = sp.pageId(key);
  const doc = { v: 1, key, url: key, finalUrl: key, site: 'gurugranthdarpan.net', siteName: 'Sri Guru Granth Darpan', title: 'Page 1', savedAt: '2026-12-20T01:00:00.000Z', blocks: [{ t: 'p', runs: [{ text: 'ਸਤਿ' }] }] };
  fs.writeFileSync(path.join(dir, 'pages', `${id}.json`), JSON.stringify(doc));
  const imgName = `${'a'.repeat(40)}.png`;
  fs.writeFileSync(path.join(dir, 'img', imgName), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]));
  fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({ v: 1, pages: { [key]: { id, title: 'Page 1' }, 'https://evil.example/x': { id }, 'https://sikh-history.com/a.html': { id: '../x' } } }));
  const store = sp.create({ dataDir: tmp });
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    const parts = u.pathname.split('/').filter(Boolean);
    const send = (r, code, obj, extra = {}) => { r.writeHead(code, { 'Content-Type': 'application/json', ...extra }); r.end(JSON.stringify(obj)); };
    const sendCached = (q, r, obj) => send(r, 200, obj, { ETag: '"t"' });
    store.route(req, res, parts, u, { send, sendCached });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/api/saved-pages`;
  const ask = (p) => new Promise((resolve, reject) => http.get(base + p, (res) => { const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(c) })); }).on('error', reject));

  await test('GET /api/saved-pages lists only good keys', async () => {
    const r = await ask('');
    assert.strictEqual(r.status, 200);
    assert.deepStrictEqual(JSON.parse(r.body).keys, [key]);
  });
  await test('GET /api/saved-pages/page by any form of the address; 404 not-saved otherwise', async () => {
    const r = await ask(`/page?url=${encodeURIComponent('http://www.gurugranthdarpan.net/0001.html#x')}`);
    assert.strictEqual(r.status, 200);
    assert.strictEqual(JSON.parse(r.body).title, 'Page 1');
    const n = await ask(`/page?url=${encodeURIComponent('https://gurugranthdarpan.net/0002.html')}`);
    assert.strictEqual(n.status, 404);
    assert.strictEqual(JSON.parse(n.body).reason, 'not-saved');
    const bad = await ask(`/page?url=${encodeURIComponent('https://sikh-history.com/a.html')}`);
    assert.strictEqual(bad.status, 404);
  });
  await test('pictures: only saved file names, with their type', async () => {
    const r = await ask(`/img/${imgName}`);
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.headers['content-type'], 'image/png');
    assert.strictEqual(r.headers['x-content-type-options'], 'nosniff');
    assert.strictEqual((await ask('/img/..%2Findex.json')).status, 404);
    assert.strictEqual((await ask(`/img/${'b'.repeat(40)}.png`)).status, 404);
  });
  await test('index.json written again is read again', async () => {
    fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({ v: 1, pages: {} }));
    const t = new Date(Date.now() + 5000); fs.utimesSync(path.join(dir, 'index.json'), t, t);
    assert.deepStrictEqual(JSON.parse((await ask('')).body).keys, []);
    fs.writeFileSync(path.join(dir, 'index.json'), 'not json');
    const t2 = new Date(Date.now() + 10000); fs.utimesSync(path.join(dir, 'index.json'), t2, t2);
    const warn = console.warn; console.warn = () => {};
    try { assert.deepStrictEqual(JSON.parse((await ask('')).body).keys, []); } finally { console.warn = warn; }
  });

  // ---------- saver ----------
  await test('collect: links from the data folder (starter copy only when missing), {ang4} gives every Ang', () => {
    const data = fs.mkdtempSync(path.join(os.tmpdir(), 'saver-data-'));
    const seed = fs.mkdtempSync(path.join(os.tmpdir(), 'saver-seed-'));
    fs.writeFileSync(path.join(data, 'history_links.json'), JSON.stringify([{ url: 'https://www.sikh-history.com/sikhhist/gurus/nanak1.html' }, { url: 'https://play.sikhnet.com/track/x' }, { note: 'see https://www.sikhnet.com/news/a-story.' }]));
    fs.writeFileSync(path.join(seed, 'history_links.json'), JSON.stringify([{ url: 'https://www.sikh-history.com/only-in-seed.html' }]));
    fs.writeFileSync(path.join(seed, 'vyakhya.json'), JSON.stringify([{ url: 'https://gurugranthdarpan.net/{ang4}.html' }, { url: 'https://gurugranthdarpan.net/0001.html' }]));
    const { found } = saver.collect(data, seed);
    assert.ok(found.has('https://sikh-history.com/sikhhist/gurus/nanak1.html'));
    assert.ok(found.has('https://sikhnet.com/news/a-story'));
    assert.ok(!found.has('https://sikh-history.com/only-in-seed.html'));
    const darpan = [...found.keys()].filter((k) => k.includes('gurugranthdarpan'));
    assert.strictEqual(darpan.length, saver.ANGS);
    assert.strictEqual(found.get('https://gurugranthdarpan.net/0917.html'), 'https://gurugranthdarpan.net/0917.html');
  });
  await test('interleave takes the sites in turn', () => {
    const out = saver.interleave(['https://a.sikh-history.com/1', 'https://sikh-history.com/1', 'https://sikh-history.com/2', 'https://gurugranthdarpan.net/1', 'https://gurugranthdarpan.net/2'].map((u) => u.replace('a.', '')));
    assert.deepStrictEqual(out.map((u) => new URL(u).hostname), ['sikh-history.com', 'gurugranthdarpan.net', 'sikh-history.com', 'gurugranthdarpan.net', 'sikh-history.com']);
  });
  await test('image type and size from the file header', () => {
    const png = Buffer.alloc(33); Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png); png.writeUInt32BE(640, 16); png.writeUInt32BE(480, 20);
    assert.strictEqual(saver.imageType(png), 'png');
    assert.deepStrictEqual(saver.imageSize(png, 'png'), { w: 640, h: 480 });
    const gif = Buffer.from('GIF89a\x10\x00\x20\x00', 'latin1');
    assert.deepStrictEqual(saver.imageSize(gif, 'gif'), { w: 16, h: 32 });
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0, 0, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0xe0, 0x02, 0x80, 0, 0, 0]);
    assert.deepStrictEqual(saver.imageSize(jpg, 'jpg'), { w: 640, h: 480 });
    assert.strictEqual(saver.imageType(Buffer.from('<html>')), '');
  });
  await test('a redirect to the same page in another form is fine; to another page it is not', () => {
    const same = (a, b) => saver.pageOf(sp.savedKey(a)) === saver.pageOf(sp.savedKey(b));
    assert.ok(same('http://gurmatveechar.com', 'https://www.gurmatveechar.com/index.php'));
    assert.ok(same('https://sikh-history.com/a/', 'https://www.sikh-history.com/a/index.html'));
    assert.ok(!same('https://gurugranthdarpan.net/1235.html', 'https://gurugranthdarpan.net/'));
    assert.ok(!same('https://sikhnet.com/news/a', 'https://sikhnet.com/news'));
    assert.ok(same('https://gurmatveechar.com/?q=katha', 'https://www.gurmatveechar.com/index.php?q=katha'));
    assert.ok(!same('https://gurmatveechar.com/?q=katha', 'https://gurmatveechar.com/?q=kirtan'));
  });

  await test('one long box of text with line breaks becomes blocks of a readable size, with no letter lost', () => {
    const line = 'Guru Nanak travelled to many places and met many people along the way. ';
    const all = Array.from({ length: 600 }, (_, i) => line + i);
    const p = extract(`<body><table><tr><td><font>${all.join('<br>')}</font></td></tr></table></body>`, 'https://sikh-history.com/a.html');
    const t = texts(p);
    assert.ok(t.length > 10 && Math.max(...t.map((x) => x.length)) < 4000);
    assert.strictEqual(t.join('\n'), all.join('\n'));
    // A long paragraph with no line break is never cut; a long list item keeps one bullet.
    const para = 'Words of one long paragraph with a <b>bold name</b> in it. '.repeat(150);
    const q = extract(`<body><p>${para}</p><ul><li>${Array.from({ length: 300 }, () => line).join('<br>')}</li></ul></body>`, 'https://sikh-history.com/b.html');
    assert.strictEqual(q.blocks[0].t, 'p');
    assert.strictEqual(q.blocks[0].runs.map((r) => r.text).join('').length, para.replace(/<\/?b>/g, '').trim().length);
    assert.strictEqual(q.blocks.filter((b) => b.t === 'li').length, 1);
  });

  await test('options: defaults, sites by short name, errors', () => {
    const o = saver.options(['--data', 'x', '--site', 'darpan', '--limit', '5']);
    assert.strictEqual(o.site, 'gurugranthdarpan.net'); assert.strictEqual(o.limit, 5); assert.strictEqual(o.delay, 1200);
    assert.strictEqual(saver.options(['--delay', '10']).delay, 500);
    assert.throws(() => saver.options(['--site', 'other']));
    assert.throws(() => saver.options(['--what']));
  });

  // A local stand-in for the sites: a page (gzipped), a redirect to another site, a 404, a page with too little text.
  const site = http.createServer((req, res) => {
    if (req.url === '/page.html') {
      const html = '<html><head><title>T</title></head><body><nav><a href="/">x</a></nav><div class="content"><h2>Heading</h2><p>' + 'ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖ਼ਾਲਸਾ। '.repeat(20) + '</p><img src="https://elsewhere.example/p.jpg" width="300" height="200"></div></body></html>';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Encoding': 'gzip' }); return res.end(zlib.gzipSync(html));
    }
    if (req.url === '/moved.html') { res.writeHead(301, { Location: 'https://example.com/x.html' }); return res.end(); }
    if (req.url === '/short.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<p>Hi</p>'); }
    if (req.url === '/cut.html') {
      const gz = zlib.gzipSync('<p>' + require('crypto').randomBytes(150000).toString('base64') + '</p>');
      res.writeHead(200, { 'Content-Type': 'text/html', 'Content-Encoding': 'gzip', 'Content-Length': gz.length });
      res.write(gz.subarray(0, 2000)); setTimeout(() => res.socket.destroy(), 50); return;
    }
        if (req.url === '/file.pdf') { res.writeHead(200, { 'Content-Type': 'application/pdf' }); return res.end('%PDF'); }
    res.writeHead(404); res.end();
  });
  await new Promise((r) => site.listen(0, '127.0.0.1', r));
  const at = (p) => `http://127.0.0.1:${site.address().port}${p}`;
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'saver-out-'));
  fs.mkdirSync(path.join(out, 'pages')); fs.mkdirSync(path.join(out, 'img'));
  const ctx = { pagesDir: path.join(out, 'pages'), imgDir: path.join(out, 'img'), minChars: 150, savedImages: new Map() };
  await test('savePage: saves the text with site, title, address and date; a picture from another site is left out', async () => {
    const k = 'https://sikh-history.com/page.html';
    const r = await saver.savePage(k, at('/page.html'), ctx);
    assert.ok(r.ok, r.why);
    const d = JSON.parse(fs.readFileSync(path.join(ctx.pagesDir, `${r.row.id}.json`), 'utf8'));
    assert.strictEqual(d.key, k); assert.strictEqual(d.site, 'sikh-history.com'); assert.strictEqual(d.siteName, 'Sikh History (sikh-history.com)');
    assert.strictEqual(d.url, at('/page.html')); assert.ok(Date.parse(d.savedAt));
    assert.strictEqual(d.blocks[0].t, 'h');
    assert.ok(!d.blocks.some((b) => b.t === 'img'));
    assert.ok(d.blocks[1].runs[0].text.startsWith('ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖ਼ਾਲਸਾ।'));
  });
  await test('savePage: failures say why', async () => {
    assert.match((await saver.savePage('https://sikh-history.com/moved.html', at('/moved.html'), ctx)).why, /another site/);
    assert.match((await saver.savePage('https://sikh-history.com/gone.html', at('/gone.html'), ctx)).why, /does not exist \(404\)/);
    assert.match((await saver.savePage('https://sikh-history.com/short.html', at('/short.html'), ctx)).why, /too little readable text/);
    assert.match((await saver.savePage('https://sikh-history.com/file.html', at('/file.pdf'), ctx)).why, /not a web page/);
    // A connection cut off halfway through a gzipped page ends in a failure, not a wait (two tries, 10 s apart).
    assert.match((await saver.savePage('https://sikh-history.com/cut.html', at('/cut.html'), ctx)).why, /closed the connection|aborted|unexpected end/i);
  });
  server.close(); site.close();

  await test('the server: /api/saved-pages behind feat_saved_pages (on by default), off answers 404', async () => {
    const { spawn } = require('child_process');
    const { pickPort } = require('./testport.js');
    const data = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-saved-'));
    fs.mkdirSync(path.join(data, 'saved_pages', 'pages'), { recursive: true });
    fs.writeFileSync(path.join(data, 'saved_pages', 'pages', `${id}.json`), JSON.stringify(doc));
    fs.writeFileSync(path.join(data, 'saved_pages', 'index.json'), JSON.stringify({ v: 1, pages: { [key]: { id, title: 'Page 1' } } }));
    const port = pickPort(6500, 90), base2 = `http://localhost:${port}`;
    const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: data, ADMIN_PASSWORD: 'testpw-sp' }, stdio: ['ignore', 'pipe', 'pipe'] });
    let logs = ''; srv.stdout.on('data', (d) => { logs += d; }); srv.stderr.on('data', (d) => { logs += d; });
    const j = async (m, p, b, tk) => {
      const r = await fetch(base2 + p, { method: m, headers: { 'Content-Type': 'application/json', ...(tk ? { Authorization: 'Bearer ' + tk } : {}) }, body: b ? JSON.stringify(b) : undefined });
      const txt = await r.text(); let json = {}; try { json = JSON.parse(txt); } catch {}
      return { s: r.status, j: json };
    };
    try {
      for (let i = 0; i < 600; i++) { try { await fetch(base2 + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
      let r = await j('GET', '/api/saved-pages');
      assert.strictEqual(r.s, 200); assert.deepStrictEqual(r.j.keys, [key]);
      r = await j('GET', `/api/saved-pages/page?url=${encodeURIComponent(key)}`);
      assert.strictEqual(r.s, 200); assert.strictEqual(r.j.title, 'Page 1');
      const tk = (await j('POST', '/api/admin/login', { password: 'testpw-sp' })).j.token;
      const schema = (await j('GET', '/api/admin/schema', null, tk)).j;
      assert.ok(schema.configFields.some((f) => f.key === 'feat_saved_pages') && schema.mvpOn.includes('feat_saved_pages'));
      const cfg = (await j('GET', '/api/admin/config', null, tk)).j;
      assert.strictEqual(cfg.feat_saved_pages, 'on');
      r = await j('PUT', '/api/admin/config', { ...cfg, feat_saved_pages: 'off' }, tk); assert.strictEqual(r.s, 200, JSON.stringify(r.j));
      assert.strictEqual((await j('GET', '/api/saved-pages')).s, 404);
      assert.strictEqual((await j('GET', `/api/saved-pages/page?url=${encodeURIComponent(key)}`)).s, 404);
    } catch (e) { console.log(logs.slice(-1500)); throw e; } finally { srv.kill(); fs.rmSync(data, { recursive: true, force: true }); }
  });

  console.log(`savedpages.test.js: ${passed} passed, ${failed} failed`);
  if (failed) process.exitCode = 1;
})();
