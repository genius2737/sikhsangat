// Serves the app's web build (npx expo export --platform web) with the right keeping times (H1). In this repo nothing
// else serves it: scripts/autostart/start-all.ps1 starts a file called preview-static.js that lives only on the owner's
// computer. This one takes the same two arguments, so it can be put in its place:
//   node backend/webstatic.js <web build folder> <port>
//   - a file whose name carries its content's number (/_expo/static/..., /assets/...) is kept for a year;
//   - index.html, the service workers and everything else are asked for again every time (a short 304 when unchanged);
//   - text files are sent pressed (Brotli or gzip), made once and kept in memory: the 6.7 MB script is about 1.5 MB;
//   - an address of the app that is no file (/reader/2) gets index.html; a missing file gets a 404, never index.html.
// Zero dependencies. Tested by webstatic.test.js.
const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const path = require('path');
const util = require('util');
const zlib = require('zlib');
const guard = require('./guard');
const { rangeOf } = require('./sehaj');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };
const PRESS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.map', '.svg', '.ttf', '.otf', '.txt', '.webmanifest']);
const YEAR = 'public, max-age=31536000, immutable';
const brotli = util.promisify(zlib.brotliCompress), gzip = util.promisify(zlib.gzip);

// The same rule as docs/examples/worker-proxy.mjs and public/_headers.
function cacheFor(p) {
  if (/^\/_expo\/static\/.+[-.][0-9a-f]{8,}\.[a-z0-9]+$/i.test(p) || /^\/assets\/.+\.[0-9a-f]{32}\.[a-z0-9]+$/i.test(p)) return YEAR;
  return 'no-cache';
}

function create(dir) {
  const root = path.resolve(dir), pressed = new Map(); // `${file}:${mtime}:${size}:${how}` -> Promise<Buffer>
  const isFile = (f) => { try { const st = fs.statSync(f); return st.isFile() ? st : null; } catch { return null; } };
  const press = (file, st, how) => {
    const key = `${file}:${st.mtimeMs}:${st.size}:${how}`;
    if (!pressed.has(key)) {
      if (pressed.size > 500) pressed.clear();
      const work = fs.promises.readFile(file).then((b) => (how === 'br' ? brotli(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: b.length } }) : gzip(b)));
      work.catch(() => pressed.delete(key)); pressed.set(key, work);
    }
    return pressed.get(key);
  };
  return async function handle(req, res) {
    const plain = (code, text) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(req.method === 'HEAD' ? undefined : text); };
    if (req.method !== 'GET' && req.method !== 'HEAD') return plain(405, 'GET or HEAD');
    let p; try { p = decodeURIComponent(String(req.url).split(/[?#]/)[0]); } catch { return plain(400, 'Bad address'); }
    if (p.includes('\0') || p.split(/[\\/]/).some((x) => x.startsWith('.') && x !== '.well-known')) return plain(404, 'Not found');
    let file = path.resolve(root, '.' + path.posix.normalize('/' + p));
    if (file !== root && !file.startsWith(root + path.sep)) return plain(404, 'Not found');
    let st = isFile(file), at = p;
    for (const f of [file + '.html', path.join(file, 'index.html')]) if (!st && (st = isFile(f))) { file = f; at = '/page.html'; }
    if (!st) {
      if (path.extname(p) || /^\/(_expo|assets|api)(\/|$)/.test(p)) return plain(404, 'Not found');
      file = path.join(root, 'index.html'); at = '/page.html'; st = isFile(file);
      if (!st) return guard.backSoon(req, res); // the folder is being filled by a new build
    }
    const ext = path.extname(file).toLowerCase();
    const etag = `"${crypto.createHash('sha1').update(`${st.size}:${st.mtimeMs}`).digest('base64url').slice(0, 16)}"`;
    const head = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': cacheFor(at), ETag: etag, 'X-Content-Type-Options': 'nosniff', ...(PRESS.has(ext) ? { Vary: 'Accept-Encoding' } : {}) };
    if (guard.sameTag(req.headers['if-none-match'], etag)) { res.writeHead(304, head); return res.end(); }
    const takes = String(req.headers['accept-encoding'] || ''), how = !PRESS.has(ext) || st.size < 1024 ? '' : /\bbr\b/.test(takes) ? 'br' : /\bgzip\b/.test(takes) ? 'gzip' : '';
    if (how) {
      const b = await press(file, st, how);
      res.writeHead(200, { ...head, 'Content-Encoding': how, 'Content-Length': b.length });
      return res.end(req.method === 'HEAD' ? undefined : b);
    }
    const range = PRESS.has(ext) ? null : rangeOf(req.headers.range, st.size);
    if (range && !range.length) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    const [first, last] = range || [0, st.size - 1];
    res.writeHead(range ? 206 : 200, { ...head, 'Accept-Ranges': 'bytes', 'Content-Length': last - first + 1, ...(range ? { 'Content-Range': `bytes ${first}-${last}/${st.size}` } : {}) });
    if (req.method === 'HEAD' || !st.size) return res.end();
    const stream = fs.createReadStream(file, { start: first, end: last });
    stream.on('error', () => res.destroy()); res.on('close', () => stream.destroy());
    stream.pipe(res);
  };
}

if (require.main === module) {
  const [dir, port] = [process.argv[2], Number(process.argv[3])];
  if (!dir || !port || !fs.existsSync(dir)) { console.error('Use: node backend/webstatic.js <web build folder> <port>'); process.exit(2); }
  guard.stayUp();
  const server = http.createServer(guard.listener(create(dir)));
  server.keepAliveTimeout = 95_000; server.headersTimeout = 100_000; // as in server.js: longer than the tunnel's
  server.on('error', (e) => { if (server.listening) return console.error(e); console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use` : e); process.exit(1); });
  server.listen(port, () => console.log(`Web build ${path.resolve(dir)} on http://localhost:${port}`));
}
module.exports = { create, cacheFor };
