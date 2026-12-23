// Kirat: your own name under "Other" (category and kind), the saved names the owner can remove, up to 4 photos checked on the
// server, and a YouTube or Vimeo link (backend/kirat.js). Run: node kirat-media.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const { Readable } = require('stream');
const fs = require('fs'); const os = require('os'); const path = require('path'); const zlib = require('zlib');
const K = require('./kirat');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throws = (fn) => { try { fn(); return null; } catch (e) { return e; } };
const post = (over = {}) => ({ type: 'hiring', title: 'Cook needed at a Gurdwara kitchen', description: 'Part time cook, weekends. Experience with langar preferred.', category: 'food', city: 'Surrey', country: 'Canada', contactName: 'Bhai Harjit Singh', phone: '+1 604 555 0123', whatsapp: '', email: '', consent: true, ...over });

// ---------- small real pictures, made here ----------
const SECRET = 'GPSLatitude-SECRET';
function jpeg({ exif = true, orient = 6, w = 32, h = 32, comment = true, noSos = false } = {}) {
  const seg = (m, data) => Buffer.concat([Buffer.from([0xff, m, (data.length + 2) >> 8, (data.length + 2) & 255]), data]);
  const parts = [Buffer.from([0xff, 0xd8])];
  parts.push(seg(0xe0, Buffer.from('JFIF\0\x01\x01\0\0\x01\0\x01\0\0', 'latin1')));
  if (exif) {
    const tiff = Buffer.alloc(8 + 2 + 12 + 4); tiff.write('MM', 0, 'latin1'); tiff.writeUInt16BE(42, 2); tiff.writeUInt32BE(8, 4); tiff.writeUInt16BE(1, 8);
    tiff.writeUInt16BE(0x0112, 10); tiff.writeUInt16BE(3, 12); tiff.writeUInt32BE(1, 14); tiff.writeUInt16BE(orient, 18);
    parts.push(seg(0xe1, Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff, Buffer.from(SECRET)])));
  }
  if (comment) parts.push(seg(0xfe, Buffer.from('SECRET-COMMENT')));
  parts.push(seg(0xdb, Buffer.alloc(65, 1)));
  parts.push(seg(0xc0, Buffer.from([8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 0x11, 0])));
  if (!noSos) parts.push(seg(0xda, Buffer.from([1, 1, 0, 0, 0x3f, 0])), Buffer.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
  parts.push(Buffer.from([0xff, 0xd9]));
  return Buffer.concat(parts);
}
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png({ w = 16, h = 16, text = true, animated = false, garbage = false } = {}) {
  const chunk = (name, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(name, 4, 'latin1'); data.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  const raw = Buffer.alloc(h * (w + 1), 7);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), ...(animated ? [chunk('acTL', Buffer.alloc(8))] : []), ...(text ? [chunk('tEXt', Buffer.from('Comment\0SECRET-TEXT'))] : []), chunk('IDAT', garbage ? Buffer.from('not zlib at all') : zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function webp({ w = 20, h = 20, exif = true } = {}) {
  const chunk = (tag, data) => { const b = Buffer.alloc(8 + data.length + (data.length & 1)); b.write(tag, 0, 'latin1'); b.writeUInt32LE(data.length, 4); data.copy(b, 8); return b; };
  const x = Buffer.alloc(10); x[0] = exif ? 0x08 : 0; x.writeUIntLE(w - 1, 4, 3); x.writeUIntLE(h - 1, 7, 3);
  const l = Buffer.alloc(120); l[0] = 0x2f; l.writeUInt32LE(((w - 1) | ((h - 1) << 14)) >>> 0, 1);
  const body = Buffer.concat([Buffer.from('WEBP'), chunk('VP8X', x), chunk('VP8L', l), ...(exif ? [chunk('EXIF', Buffer.from('SECRET-EXIF'))] : [])]);
  const head = Buffer.alloc(8); head.write('RIFF', 0, 'latin1'); head.writeUInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
}
const has = (buf, s) => buf.includes(Buffer.from(s));

// ---------- the rules, no server ----------
{
  const yt = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  ok(['https://youtu.be/dQw4w9WgXcQ?si=abc', 'http://m.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1&t=9s', 'youtube.com/shorts/dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ', ' https://www.youtube.com/live/dQw4w9WgXcQ '].every((u) => K.parseVideo(u) === yt), 'video link: every YouTube form becomes one plain address, without tracking or playlist parts');
  ok(K.parseVideo('https://vimeo.com/123456789?share=copy') === 'https://vimeo.com/123456789' && K.parseVideo('https://player.vimeo.com/video/123456789') === 'https://vimeo.com/123456789', 'video link: Vimeo too');
  ok(['', 'https://example.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ', 'https://evil.com/?u=youtube.com/watch?v=dQw4w9WgXcQ', 'javascript:alert(1)', 'https://user:pw@youtube.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com:8443/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=short', 'https://www.youtube.com/@channel', 'https://vimeo.com/abc', 'https://youtu.be/dQw4w9WgXcQ extra', 'ftp://youtu.be/dQw4w9WgXcQ', 5, null].every((u) => K.parseVideo(u) === ''), 'video link: other sites, look-alike hosts, odd ports, credentials, scripts and bad ids are refused');

  const c = K.cleanPost(post({ category: 'other', customCategory: '  Bee <b>keeping</b> ', photos: ['0123456789ab'], videoUrl: 'https://youtu.be/dQw4w9WgXcQ' }));
  ok(c.category === 'other' && c.customCategory === 'Bee keeping' && c.photos.join() === '0123456789ab' && c.videoUrl === yt, 'cleanPost: a category typed under Other, a photo and a video link are kept (plain text)');
  ok(K.cleanPost(post({ category: 'other', customCategory: 'FARMING' })).category === 'farming' && !('customCategory' in K.cleanPost(post({ category: 'other', customCategory: 'FARMING' }))), 'cleanPost: a typed name that is already in the list becomes that listed category');
  ok(!('customCategory' in K.cleanPost(post({ category: 'food', customCategory: 'Bees' }))) && !('customCategory' in K.cleanPost(post({ category: 'other', customCategory: '' }))), 'cleanPost: a typed name is dropped unless Other is chosen, and plain Other still works');
  ok(throws(() => K.cleanPost(post({ category: 'other', customCategory: 'x' }))).field === 'customCategory' && throws(() => K.cleanPost(post({ category: 'other', customCategory: 'y'.repeat(41) }))).field === 'customCategory' && throws(() => K.cleanPost(post({ category: 'other', customCategory: 'call 604 555 0123 now' }))).field === 'customCategory', 'cleanPost: a typed category needs 2 to 40 characters and no phone number');
  ok(K.cleanPost(post({ type: 'seva-offer', category: 'other', customCategory: 'Bee keeping' })).customCategory === 'Bee keeping', 'cleanPost: seva has its own Other');
  const t = K.cleanPost(post({ type: 'service', customType: 'Carpool' }));
  ok(t.type === 'service' && t.customType === 'Carpool' && throws(() => K.cleanPost(post({ type: 'hiring', customType: 'Carpool' }))).field === 'type', 'cleanPost: a kind typed by the person is a service; any other kind with one is refused');
  ok(throws(() => K.cleanPost(post({ videoUrl: 'https://example.com/v' }))).field === 'videoUrl', 'cleanPost: a video link from another site is refused');
  ok(throws(() => K.cleanPost(post({ photos: ['a', 'b'] }))).field === 'photos' && throws(() => K.cleanPost(post({ photos: ['0123456789ab', '1123456789ab', '2123456789ab', '3123456789ab', '4123456789ab'] }))).field === 'photos' && throws(() => K.cleanPost(post({ photos: 'x' }))).field === 'photos', 'cleanPost: at most 4 photos, each a real photo id');
  ok(K.cleanPost(post({ photos: ['0123456789ab', '0123456789ab'] })).photos.length === 1, 'cleanPost: the same photo twice counts once');
  ok(K.cleanPost(post({ type: 'ardas-request', title: 'Ardas for health', description: 'Please join an ardas for my mother.', firstName: 'Harjit', photos: ['0123456789ab'], videoUrl: yt })).photos === undefined, 'cleanPost: an ardas request never holds photos or a video');
  const pub = K.publicPost({ id: 'x', status: 'approved', type: 'service', title: 'T', description: 'D', category: 'other', customCategory: 'Bees', customType: 'Carpool', photos: ['0123456789ab', '../etc/passwd'], videoUrl: yt, city: 'A', country: 'B', phone: '1234567', approvedAt: 1, expiresAt: 0 });
  ok(pub.customCategory === 'Bees' && pub.customType === 'Carpool' && pub.photos.join() === '0123456789ab' && pub.videoUrl === yt, 'publicPost: shows the name of its own, the photo ids that are real ids and the video');
  ok(K.publicPost({ id: 'x', status: 'approved', type: 'hiring', title: 'T', description: 'D', category: 'food', customCategory: 'Bees', photos: ['0123456789ab'], videoUrl: 'https://evil.com/x', city: 'A', country: 'B', approvedAt: 1, expiresAt: 0 }).videoUrl === undefined, 'publicPost: a stored link to another site is never shown');
  ok(K.matchesQuery({ title: 'x', description: 'y', category: 'other', type: 'hiring', customCategory: 'Bee keeping' }, 'bee') && K.listPosts([{ id: 'a', status: 'approved', type: 'hiring', category: 'other', customCategory: 'Bee keeping', approvedAt: 1, expiresAt: 0 }], { custom: 'BEE KEEPING' }).length === 1, 'search and the category filter find a category typed by someone');

  // photos
  const j = K.checkImage(jpeg(), 'image/jpeg');
  ok(j.ext === 'jpg' && j.w === 32 && j.h === 32 && !has(j.buf, SECRET) && !has(j.buf, 'SECRET-COMMENT') && has(j.buf, 'JFIF') && j.buf[j.buf.length - 1] === 0xd9, 'photo: a JPEG is rewritten without its hidden location data and comment, picture kept');
  ok(has(j.buf, 'Exif') && j.buf.indexOf(Buffer.from([0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, 0x06])) > 0, 'photo: only the orientation is kept, so the picture is not turned');
  ok(K.checkImage(jpeg({ exif: false, comment: false })).ext === 'jpg', 'photo: a JPEG without any hidden data is fine');
  const p = K.checkImage(png(), 'image/png');
  ok(p.ext === 'png' && p.w === 16 && !has(p.buf, 'SECRET-TEXT') && has(p.buf, 'IDAT'), 'photo: a PNG loses its text blocks');
  const w = K.checkImage(webp(), 'image/webp');
  ok(w.ext === 'webp' && w.w === 20 && w.h === 20 && !has(w.buf, 'SECRET-EXIF') && !has(w.buf, 'EXIF') && (w.buf[20] & 0x08) === 0 && w.buf.readUInt32LE(4) + 8 === w.buf.length, 'photo: a WebP loses its EXIF block and its flag, and its size is right');
  ok(throws(() => K.checkImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'.padEnd(200, ' ')))).field === 'photos', 'photo: an SVG (a page that can run code) is refused');
  ok(throws(() => K.checkImage(Buffer.from('GIF89a' + 'x'.repeat(300)))).field === 'photos' && throws(() => K.checkImage(Buffer.from('MZ' + 'x'.repeat(300)))).field === 'photos' && throws(() => K.checkImage(Buffer.from('<html>'.padEnd(300, 'x')))).field === 'photos', 'photo: GIF, programs and pages are refused by their bytes');
  ok(throws(() => K.checkImage(jpeg(), 'image/png')).field === 'photos' && throws(() => K.checkImage(png(), 'image/jpeg')).field === 'photos', 'photo: a file that is not the kind it says is refused');
  ok(throws(() => K.checkImage(jpeg({ noSos: true }))).field === 'photos' && throws(() => K.checkImage(jpeg().subarray(0, 60))).field === 'photos' && throws(() => K.checkImage(png({ garbage: true }))).field === 'photos' && throws(() => K.checkImage(png({ animated: true }))).field === 'photos', 'photo: a cut-off JPEG, picture data that is not real, and an animated PNG are refused');
  ok(throws(() => K.checkImage(jpeg({ w: 4, h: 4 }))).field === 'photos' && throws(() => K.checkImage(jpeg({ w: 20000, h: 10 }))).field === 'photos', 'photo: a picture under 16 or over 16000 pixels a side is refused');
  const big = Buffer.concat([jpeg(), Buffer.alloc(K.PHOTO_MAX)]);
  ok(throws(() => K.checkImage(big)).status === 413 && throws(() => K.checkImage(Buffer.alloc(0))).field === 'photos', 'photo: over the size limit is refused with 413, nothing at all is refused');
}

// ---------- the endpoints ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kirat-media-'));
const port = pickPort(6190, 60), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-kirat', TRUST_PROXY: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
let n = 10;
const ip = () => `10.9.${n >> 8}.${n++ & 255}`; // every call is from a new address, so the per-address limits do not get in the way
const j = async (m, p, b, t, extra = {}) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip(), ...(t ? { Authorization: 'Bearer ' + t } : {}), ...extra }, body: b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text, h: r.headers };
};
const up = async (bytes, type = 'image/jpeg', from) => {
  const r = await fetch(base + '/api/kirat/photos', { method: 'POST', headers: { 'Content-Type': type, 'X-Forwarded-For': from || ip() }, body: bytes });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json };
};
const raw = async (p, headers = {}) => { const r = await fetch(base + p, { headers: { 'X-Forwarded-For': ip(), ...headers } }); return { s: r.status, h: r.headers, b: Buffer.from(await r.arrayBuffer()) }; };
const photoFiles = () => { try { return fs.readdirSync(path.join(dir, 'kirat-photos')); } catch { return []; } };

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t = (await j('POST', '/api/admin/login', { password: 'testpw-kirat' })).j.token;
  let r = await j('GET', '/api/kirat');
  ok(r.s === 200 && r.j.saved && r.j.saved.categories.length === 0 && r.j.saved.types.length === 0 && r.j.limits.photos === 4 && r.j.limits.custom === 40, 'GET /api/kirat: no saved names at first, and the photo and name limits');

  // uploading
  r = await up(jpeg(), 'text/plain'); ok(r.s === 415 && r.j.field === 'photos', 'upload: a type that is not JPEG, PNG or WebP is refused (415)');
  r = await up(Buffer.from('<svg onload=alert(1)>'.padEnd(300, ' ')), 'image/jpeg'); ok(r.s === 400 && r.j.field === 'photos', 'upload: bytes that are not a photo are refused whatever the type says');
  r = await up(Buffer.concat([jpeg(), Buffer.alloc(K.PHOTO_MAX)])); ok(r.s === 413 && r.j.field === 'photos', 'upload: a photo over the size limit is refused with 413');
  ok(photoFiles().length === 0, 'upload: nothing is stored for the refused ones');
  const a = await up(jpeg()), b = await up(png(), 'image/png'), c = await up(webp(), 'image/webp'), d = await up(jpeg({ orient: 3 })), e = await up(jpeg({ orient: 8 }));
  ok([a, b, c, d, e].every((x) => x.s === 201 && /^[0-9a-f]{12}$/.test(x.j.id)), 'upload: JPEG, PNG and WebP are accepted, each answers with an id');
  ok(photoFiles().length === 5 && photoFiles().every((f) => /^[0-9a-f]{12}\.(jpg|png|webp)$/.test(f)), 'upload: stored as files beside kirat.json with names the person cannot choose');

  // a post with photos and a video; hidden until approved
  r = await j('POST', '/api/kirat/posts', post({ photos: ['ffffffffffff'] })); ok(r.s === 400 && r.j.field === 'photos', 'a post that lists a photo that was never uploaded is refused');
  r = await j('POST', '/api/kirat/posts', post({ videoUrl: 'https://example.com/clip' })); ok(r.s === 400 && r.j.field === 'videoUrl', 'a post with a video link from another site is refused with its field');
  r = await j('POST', '/api/kirat/posts', post({ photos: [a.j.id, b.j.id, c.j.id, d.j.id, e.j.id] })); ok(r.s === 400 && r.j.field === 'photos', 'five photos are refused');
  r = await j('POST', '/api/kirat/posts', post({ category: 'other', customCategory: 'Bee keeping', photos: [a.j.id, b.j.id, c.j.id], videoUrl: 'https://youtu.be/dQw4w9WgXcQ?si=zz' }));
  ok(r.s === 201, 'a post with a category of its own, three photos and a video link is stored');
  const id1 = r.j.id, key1 = r.j.ownerKey;
  r = await j('POST', '/api/kirat/posts', post({ title: 'A second cook wanted', photos: [a.j.id] })); ok(r.s === 400 && r.j.field === 'photos', 'a photo already used by another post cannot be used again');
  r = await raw(`/api/kirat/photos/${a.j.id}`); ok(r.s === 404, 'a photo of a post that is not approved yet is not shown to the public');
  r = await raw(`/api/kirat/photos/${a.j.id}`, { 'X-Kirat-Key': 'f'.repeat(48) }); ok(r.s === 404, 'a wrong owner key does not show it either');
  r = await raw(`/api/kirat/photos/${a.j.id}`, { 'X-Kirat-Key': key1 });
  ok(r.s === 200 && r.h.get('content-type') === 'image/jpeg' && r.h.get('x-content-type-options') === 'nosniff' && /private/.test(r.h.get('cache-control')) && r.b[0] === 0xff && !has(r.b, SECRET), 'the author sees their own photo while it waits (as an image, no hidden data, not cached by others)');
  r = await raw(`/api/kirat/photos/${d.j.id}`, { 'X-Kirat-Key': key1 }); ok(r.s === 404, 'an unused photo is not shown to anyone');
  r = await j('GET', '/api/kirat/posts'); ok(r.j.total === 0 && !/photos|youtube/.test(r.text), 'the pending post, its photos and its video are not in the public list');
  r = await j('GET', `/api/kirat/posts/${id1}`); ok(r.s === 404, 'nor by its address');
  r = await j('GET', '/api/kirat'); ok(r.j.saved.categories.length === 0, 'a name typed under Other is not offered to others before the post is approved');

  // the admin
  r = await j('GET', '/api/admin/kirat', null, t);
  const item = r.j.items.find((x) => x.id === id1);
  ok(item && item.photos.length === 3 && item.videoUrl === 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' && item.customCategory === 'Bee keeping', 'admin: sees the photos, the video link and the category the person typed');
  r = await raw(`/api/admin/kirat/photos/${b.j.id}`); ok(r.s === 401 || r.s === 403, 'admin: a photo needs the dashboard sign-in');
  r = await fetch(`${base}/api/admin/kirat/photos/${b.j.id}`, { headers: { Authorization: 'Bearer ' + t } }); const adminBytes = Buffer.from(await r.arrayBuffer());
  ok(r.status === 200 && r.headers.get('content-type') === 'image/png' && adminBytes.subarray(1, 4).toString() === 'PNG', 'admin: sees a photo before it is approved');
  r = await j('POST', `/api/admin/kirat/${id1}/approve`, null, t); ok(r.s === 200 && r.j.status === 'approved', 'admin: approves the post');
  r = await j('GET', `/api/kirat/posts/${id1}`);
  ok(r.s === 200 && r.j.photos.join() === [a.j.id, b.j.id, c.j.id].join() && r.j.videoUrl === 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' && r.j.customCategory === 'Bee keeping' && r.j.category === 'other', 'once approved the post shows its photos, video link and its own category');
  r = await j('GET', '/api/kirat/posts?tab=jobs');
  ok(r.j.items[0].photos.length === 3 && r.j.items[0].videoUrl && !/604 555/.test(r.text), 'the list shows the photo ids and video link, still no phone number');
  r = await raw(`/api/kirat/photos/${a.j.id}`);
  ok(r.s === 200 && /public/.test(r.h.get('cache-control')) && r.h.get('content-security-policy') === "default-src 'none'" && !has(r.b, SECRET), 'approved: anyone can see the photo');
  r = await raw(`/api/kirat/photos/${d.j.id}`); ok(r.s === 404, 'a photo that is in no post is still not shown');
  r = await raw('/api/kirat/photos/..%2F..%2Fkirat'); ok(r.s === 404, 'a photo address cannot walk to other files');
  r = await j('GET', '/api/kirat/posts?custom=bee%20keeping'); ok(r.j.total === 1, 'the list can be filtered by the category someone typed');
  r = await j('GET', '/api/kirat/posts?q=bee'); ok(r.j.total === 1, 'and found by search');

  // saved names
  r = await j('GET', '/api/kirat'); ok(r.j.saved.categories.length === 1 && r.j.saved.categories[0].label === 'Bee keeping' && r.j.saved.categories[0].scope === 'work', 'approved: the typed category is offered to everyone next time');
  r = await j('POST', '/api/kirat/posts', post({ title: 'Bees again', category: 'other', customCategory: 'bee KEEPING' })); const id2 = r.j.id;
  await j('POST', `/api/admin/kirat/${id2}/approve`, null, t);
  r = await j('GET', '/api/kirat'); ok(r.j.saved.categories.length === 1, 'the same name in other capitals is not saved twice');
  r = await j('POST', '/api/kirat/posts', post({ type: 'service', title: 'Shared rides', customType: 'Carpool', category: 'transport' })); const id3 = r.j.id;
  await j('POST', `/api/admin/kirat/${id3}/approve`, null, t);
  r = await j('POST', '/api/kirat/posts', post({ type: 'seva-offer', title: 'Help with hives', category: 'other', customCategory: 'Bee keeping' })); const id4 = r.j.id;
  await j('POST', `/api/admin/kirat/${id4}/approve`, null, t);
  r = await j('GET', '/api/kirat'); ok(r.j.saved.categories.length === 2 && r.j.saved.categories.map((x) => x.scope).sort().join() === 'seva,work' && r.j.saved.types.length === 1 && r.j.saved.types[0].label === 'Carpool', 'work and seva keep their own saved categories; a typed kind is saved as a kind');
  r = await j('GET', `/api/kirat/posts/${id3}`); ok(r.j.customType === 'Carpool' && r.j.type === 'service', 'a post with a kind of its own shows it');
  r = await j('GET', '/api/admin/kirat/saved'); ok(r.s === 401 || r.s === 403, 'the saved names need the dashboard sign-in');
  r = await j('GET', '/api/admin/kirat/saved', null, t);
  ok(r.s === 200 && r.j.items.length === 3 && r.j.items.find((x) => x.kind === 'category' && x.scope === 'work').uses === 2 && r.j.items.find((x) => x.kind === 'type').label === 'Carpool', 'admin: lists the saved names, what they are for and how many posts use each');
  const gone = r.j.items.find((x) => x.kind === 'category' && x.scope === 'work');
  r = await j('DELETE', `/api/admin/kirat/saved/${gone.id}`, null, t); ok(r.s === 200 && r.j.ok, 'admin: removes a saved name');
  r = await j('DELETE', `/api/admin/kirat/saved/${gone.id}`, null, t); ok(r.s === 404, 'removing it again says it is not there');
  r = await j('GET', '/api/kirat'); ok(r.j.saved.categories.length === 1 && r.j.saved.categories[0].scope === 'seva', 'a removed name is no longer offered');
  r = await j('GET', `/api/kirat/posts/${id1}`); ok(r.j.customCategory === 'Bee keeping', 'the posts that already use it keep their own words');

  // the author changes a post: photos can be taken away, new ones added; it waits again
  r = await j('POST', '/api/kirat/mine', { posts: [{ id: id1, key: key1 }] });
  ok(r.j.items[0].state === 'public' && r.j.items[0].post.photos.length === 3 && r.j.items[0].post.videoUrl, 'My posts: the author gets their photos and video link back');
  r = await j('PUT', `/api/kirat/posts/${id1}`, { ...post({ category: 'other', customCategory: 'Bee keeping', photos: [a.j.id, d.j.id] }), key: key1 });
  ok(r.s === 200, 'the author changes a post: keeps one photo, adds a new one, drops the video');
  await new Promise((x) => setTimeout(x, 50));
  ok(!photoFiles().some((f) => f.startsWith(b.j.id) || f.startsWith(c.j.id)) && photoFiles().some((f) => f.startsWith(d.j.id)), 'the photos taken away are deleted from the disk, the new one is kept');
  r = await raw(`/api/kirat/photos/${a.j.id}`); ok(r.s === 404, 'the changed post waits for approval again, so its photos are hidden again');
  r = await j('GET', '/api/admin/kirat?status=pending', null, t); ok(r.j.items.find((x) => x.id === id1).videoUrl === undefined, 'the video link was dropped when the author left it out');
  r = await j('PUT', `/api/kirat/posts/${id1}`, { ...post({ photos: [e.j.id, a.j.id, d.j.id] }), key: key1 }); ok(r.s === 200, 'a free photo can be added to an own post');
  r = await j('PUT', `/api/kirat/posts/${id1}`, { ...post({ photos: [c.j.id] }), key: key1 }); ok(r.s === 400 && r.j.field === 'photos', 'a photo that was deleted cannot be listed again');

  // admin edit: take one photo off, add a video link
  r = await j('PUT', `/api/admin/kirat/${id1}`, { photos: [a.j.id], videoUrl: 'vimeo.com/123456789' }, t);
  ok(r.s === 200 && r.j.photos.join() === a.j.id && r.j.videoUrl === 'https://vimeo.com/123456789', 'admin: can take photos off a post and fix its video link');
  r = await j('PUT', `/api/admin/kirat/${id1}`, { videoUrl: 'https://evil.example/x' }, t); ok(r.s === 400 && r.j.field === 'videoUrl', 'admin: the same rules apply');
  ok(photoFiles().length === 1, 'the photos the admin took off are deleted from the disk');

  // deleting a post deletes its photos
  r = await j('POST', `/api/kirat/posts/${id1}/delete`, { key: key1 }); ok(r.s === 200, 'the author deletes the post');
  ok(photoFiles().length === 0, 'its photos are deleted for good with it');
  r = await raw(`/api/kirat/photos/${a.j.id}`, { 'X-Kirat-Key': key1 }); ok(r.s === 404, 'and the address of a deleted photo answers 404');

  // rejected: photos go public never
  const f1 = await up(jpeg());
  r = await j('POST', '/api/kirat/posts', post({ title: 'Rejected post here', photos: [f1.j.id] })); const id5 = r.j.id;
  await j('POST', `/api/admin/kirat/${id5}/reject`, { reason: 'no' }, t);
  r = await raw(`/api/kirat/photos/${f1.j.id}`); ok(r.s === 404, 'a rejected post\'s photos are never shown');

  // upload limit per address
  const same = '10.77.0.1'; let last = 0;
  for (let i = 0; i < K.PHOTO_PER_HOUR + 1; i++) last = (await up(jpeg(), 'image/jpeg', same)).s;
  ok(last === 429, `uploads are limited to ${K.PHOTO_PER_HOUR} an hour for each address`);

  ok(!/SECRET|GPSLatitude|dQw4w9WgXcQ|604 555/.test(logs), 'the server log holds no photo data, video links or contacts');
  srv.kill();

  // ---------- photos nobody used are deleted after 2 hours (own clock) ----------
  const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kirat-orphan-'));
  let now = 1_800_000_000_000;
  const api = K.routes({ dataDir: dir2, send: (res, code, obj) => { res.code = code; res.json = obj; }, body: async (req) => JSON.parse(await new Promise((ok2) => { let s = ''; req.on('data', (x) => s += x); req.on('end', () => ok2(s || '{}')); })), clientIp: () => '1.1.1.1', config: () => ({ feat_kirat: 'on' }), clock: () => now });
  const call = async (method, parts, bytes, headers = {}) => {
    const req = Readable.from(bytes ? [bytes] : []); req.method = method; req.headers = headers;
    const res = { writeHead(c, h) { this.code = c; this.h = h; }, end(b) { this.body = b; } };
    await api.publicRoute(req, res, parts, new URL('http://x/'));
    return res;
  };
  let u = await call('POST', ['api', 'kirat', 'photos'], jpeg(), { 'content-type': 'image/jpeg' });
  ok(u.code === 201 && fs.readdirSync(path.join(dir2, 'kirat-photos')).length === 1, 'clock: an uploaded photo is stored');
  now += 119 * 60 * 1000; await call('GET', ['api', 'kirat']); // anything that runs the hourly check
  now += 60 * 60 * 1000; await call('GET', ['api', 'kirat']);
  ok(fs.readdirSync(path.join(dir2, 'kirat-photos')).length === 0 && api.rows().posts.length === 0, 'clock: a photo that no post used is deleted once 2 hours have passed');
  const keep = await call('POST', ['api', 'kirat', 'photos'], png(), { 'content-type': 'image/png' });
  const reopened = K.routes({ dataDir: dir2, send: () => {}, body: async () => ({}), clientIp: () => '1.1.1.1', config: () => ({ feat_kirat: 'on' }), clock: () => now });
  fs.writeFileSync(path.join(dir2, 'kirat-photos', 'stray.jpg'), 'x');
  const again = K.routes({ dataDir: dir2, send: () => {}, body: async () => ({}), clientIp: () => '1.1.1.1', config: () => ({ feat_kirat: 'on' }), clock: () => now });
  ok(keep.code === 201 && !fs.existsSync(path.join(dir2, 'kirat-photos', 'stray.jpg')) && again.rows().photos.length === 1 && reopened, 'a file the list does not know is removed when the server starts, and the list survives a restart');

  console.log(fail ? '\nkirat-media: FAILED' : '\nkirat-media: all passed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
