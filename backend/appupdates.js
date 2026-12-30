// The phone app keeps itself new (owner, 30 Dec 2026: "the same APK should work with all the updates"): the app asks here for a newer
// copy of its pages and program (JavaScript, pictures, fonts) and takes it in by itself, over the Expo Updates protocol, version 1
// (docs.expo.dev/technical-specs/expo-updates-1). Only a change in the phone's own part (a new native library, a permission, our Kotlin)
// needs a new APK: such a build has another runtime version (app.json), and an app is only ever given an update of its own.
//   GET /api/updates                          the newest update for this app (its runtime version is in the request), 204 when it has it
//   GET /api/updates/<runtime>/<id>/<file>    one file of it
// Written by scripts/updates/make-update.mjs into DATA_DIR/app-updates/<runtime>/. Read only here. docs/APP-UPDATES.md.
const fs = require('fs');
const path = require('path');

const RUNTIME = /^[\w-][\w.-]{0,40}$/, ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, FILE = /^[\w-][\w.-]{0,120}$/;
const HEAD = { 'expo-protocol-version': '1', 'expo-sfv-version': '0', 'expo-manifest-filters': '', 'expo-server-defined-headers': '', 'Cache-Control': 'private, max-age=0', 'X-Content-Type-Options': 'nosniff' };

module.exports = ({ dir, send }) => (req, res, rest) => {
  if (rest.length === 0) {
    const runtime = String(req.headers['expo-runtime-version'] || ''), platform = String(req.headers['expo-platform'] || '');
    if (!RUNTIME.test(runtime) || platform !== 'android') return send(res, 400, { error: 'not found' });
    let text = '', id = '';
    try { text = fs.readFileSync(path.join(dir, runtime, 'current.json'), 'utf8'); id = JSON.parse(text).id; } catch {}
    if (!ID.test(id) || id === String(req.headers['expo-current-update-id'] || '').toLowerCase()) { res.writeHead(204, HEAD); return res.end(); }
    const body = Buffer.from(text);
    res.writeHead(200, { ...HEAD, 'Content-Type': 'application/expo+json', 'Content-Length': body.length });
    return res.end(req.method === 'HEAD' ? undefined : body);
  }
  const [runtime, id, name] = rest;
  if (rest.length !== 3 || !RUNTIME.test(runtime) || !ID.test(id) || !FILE.test(name)) return send(res, 404, { error: 'not found' });
  const file = path.join(dir, runtime, id, name), small = /\bgzip\b/.test(String(req.headers['accept-encoding'] || '')) && fs.existsSync(`${file}.gz`) ? `${file}.gz` : file;
  fs.stat(small, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, { error: 'not found' });
    res.writeHead(200, { 'Content-Type': name.endsWith('.bundle') ? 'application/javascript' : 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', Vary: 'Accept-Encoding', ...(small === file ? {} : { 'Content-Encoding': 'gzip' }) });
    if (req.method === 'HEAD') return res.end();
    const s = fs.createReadStream(small);
    s.on('error', () => res.destroy()); res.on('close', () => s.destroy()); s.pipe(res);
  });
};
