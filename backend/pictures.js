// The pictures of the Gurus and the Gurdwaras (feat_pictures, waiting for the owner: backend/review.js), sent from this server.
//   GET /api/pictures/<id>              the picture file of one approved row
//   GET /api/pictures/<id>?size=small   a smaller copy of it, for a list (the full one when the small one cannot be had)
// The file is read once from Wikimedia Commons (only from there) and kept in DATA_DIR/pictures, so a phone never asks another
// site for it and the picture is there when that site is slow. A row that is not approved has no address: 404. The owner
// sees a waiting one in the Review queue (GET /api/admin/picture/<id>, with the dashboard sign-in).
// Zero dependencies; tested by backend/pictures.test.js.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { writeAtomic } = require('./atomicjson');

const HOSTS = ['commons.wikimedia.org', 'upload.wikimedia.org', 'thumb.wikimedia.org'];
const MAX_BYTES = 12e6;
const WAIT_MS = 20000;
const AGENT = 'SangatSaathi/1.0 (Sikh prayer app; keeps one copy of each picture)';

function imageOk(v) {
  try { const u = new URL(String(v)); return u.protocol === 'https:' && HOSTS.includes(u.hostname) && !u.username && !u.port; } catch { return false; }
}
// What the first bytes say it is; anything else is not a picture and is not kept.
function kindOf(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return '';
}
const fileOf = (dir, image) => path.join(dir, 'pictures', crypto.createHash('sha256').update(String(image)).digest('hex').slice(0, 32));

// Follows a redirect only to the same hosts (Commons sends a sized copy from thumb.wikimedia.org: seen 27 Dec 2026).
async function download(image, fetcher) {
  let url = image;
  for (let i = 0; i < 5; i++) {
    if (!imageOk(url)) throw new Error('not a Wikimedia address');
    const r = await fetcher(url, { redirect: 'manual', headers: { 'User-Agent': AGENT, Accept: 'image/*' }, signal: AbortSignal.timeout(WAIT_MS) });
    if (r.status >= 300 && r.status < 400) { url = new URL(r.headers.get('location') || '', url).href; continue; }
    if (r.status !== 200) throw new Error('answered ' + r.status);
    if (Number(r.headers.get('content-length')) > MAX_BYTES) throw new Error('too large');
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_BYTES) throw new Error('too large');
    if (!kindOf(buf)) throw new Error('not a picture');
    return buf;
  }
  throw new Error('too many redirects');
}

const asking = new Map(); // one download at a time for each picture, however many phones ask
async function bytes(image, dir, fetcher = fetch) {
  const f = fileOf(dir, image);
  try { return fs.readFileSync(f); } catch { /* not kept yet */ }
  if (!asking.has(f)) {
    asking.set(f, download(image, fetcher).then((buf) => {
      fs.mkdirSync(path.dirname(f), { recursive: true });
      writeAtomic(f, buf);
      return buf;
    }).finally(() => asking.delete(f)));
  }
  return asking.get(f);
}

// The same picture in a smaller width, which Commons makes itself (its own widths: 330, 960). A sheet of several paintings
// stays wide enough for one of them. No change where the address has no width, or a smaller one already.
function smallOf(row) {
  const u = new URL(row.image), w = row.crop ? 960 : 330;
  if (!(Number(u.searchParams.get('width')) > w)) return row.image;
  return row.image.replace(/([?&]width=)\d+/, `$1${w}`);
}

async function serve(req, res, { row, dir, send, more, size, fetcher }) {
  if (req.method !== 'GET' || more || !row || !imageOk(row.image)) return send(res, 404, { error: 'not found' });
  let buf;
  const small = size === 'small' ? smallOf(row) : row.image;
  try { buf = small === row.image ? await bytes(row.image, dir, fetcher) : await bytes(small, dir, fetcher).catch(() => bytes(row.image, dir, fetcher)); } catch (e) {
    console.error('Picture not read:', String(row.id), e.message);
    return send(res, 502, { error: 'The picture could not be read just now. Please try again later.' }, { 'Cache-Control': 'no-store' });
  }
  res.writeHead(200, { 'Content-Type': kindOf(buf), 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'Cross-Origin-Resource-Policy': 'cross-origin' });
  return res.end(buf);
}

module.exports = { smallOf, imageOk, kindOf, bytes, serve, fileOf, HOSTS };
