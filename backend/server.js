// Sangat Saathi backend. Zero dependencies: runs with `node server.js` (Node 18+).
// Public API:  GET /api/content, GET /api/version, GET /api/:collection
// Admin API:   POST /api/admin/login, GET /api/admin/schema, POST|PUT|DELETE /api/admin/:collection[/:id]
// Dashboard:   GET /admin
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 4000);
const SEED_DIR = path.join(__dirname, '..', 'src', 'data', 'seed');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-me';
if (ADMIN_PASSWORD === 'change-me') console.warn('WARNING: using default admin password. Set ADMIN_PASSWORD before deploying.');

fs.mkdirSync(DATA_DIR, { recursive: true });

// Field definitions drive both validation and the admin form.
const SCHEMA = {
  sakhis: { label: 'Sakhis', fields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'guru', label: 'Guru / Person', type: 'text' },
    { key: 'summary', label: 'One-line summary', type: 'text' },
    { key: 'body', label: 'Story (your own words)', type: 'textarea', required: true } ] },
  gurus: { label: 'Gurus', fields: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'years', label: 'Years', type: 'text' },
    { key: 'gurgaddi', label: 'Guruship', type: 'text' },
    { key: 'essence', label: 'Short description', type: 'textarea' } ] },
  radio: { label: 'Radio stations', fields: [
    { key: 'name', label: 'Station name', type: 'text', required: true },
    { key: 'url', label: 'Stream URL (must be licensed to you)', type: 'url', required: true },
    { key: 'note', label: 'Note', type: 'text' } ] },
  kirtan: { label: 'Kirtan library', fields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'theme', label: 'Theme', type: 'text' },
    { key: 'artist', label: 'Artist', type: 'text' },
    { key: 'url', label: 'Audio URL (must be licensed to you)', type: 'url', required: true } ] },
  events: { label: 'Calendar events', fields: [
    { key: 'date', label: 'Date (MM-DD yearly, or YYYY-MM-DD)', type: 'text', required: true },
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'note', label: 'Note', type: 'text' } ] },
  names: { label: 'Baby names', fields: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'meaning', label: 'Meaning', type: 'text' },
    { key: 'gender', label: 'Gender', type: 'select', options: ['M', 'F', 'U'] } ] },
  announcements: { label: 'Announcements', fields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'body', label: 'Message', type: 'textarea' },
    { key: 'active', label: 'Show in app?', type: 'select', options: ['yes', 'no'] } ] },
};

// ---------- storage ----------
const file = (c) => path.join(DATA_DIR, c + '.json');
function load(c) {
  if (!fs.existsSync(file(c))) {
    const seed = path.join(SEED_DIR, c + '.json');
    const initial = fs.existsSync(seed) ? fs.readFileSync(seed, 'utf8') : '[]';
    fs.writeFileSync(file(c), initial);
  }
  return JSON.parse(fs.readFileSync(file(c), 'utf8'));
}
function save(c, rows) {
  const tmp = file(c) + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2));
  fs.renameSync(tmp, file(c));
  fs.writeFileSync(path.join(DATA_DIR, 'version.json'), JSON.stringify({ version: Date.now() }));
}
function version() {
  try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'version.json'), 'utf8')).version; } catch { return 0; }
}

// ---------- app config (feature toggles, branding) ----------
const CONFIG_FIELDS = [
  { key: 'appName', label: 'App name', type: 'text' },
  { key: 'tagline', label: 'Tagline', type: 'text' },
  { key: 'accent', label: 'Accent colour (hex)', type: 'text' },
  { key: 'maintenance', label: 'Maintenance message (shows a banner if not empty)', type: 'text' },
  { key: 'feat_hukamnama', label: 'Feature: Hukamnama', type: 'select', options: ['on', 'off'] },
  { key: 'feat_nitnem', label: 'Feature: Nitnem', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sggs', label: 'Feature: Guru Granth Sahib reader', type: 'select', options: ['on', 'off'] },
  { key: 'feat_listen', label: 'Feature: Radio & Kirtan', type: 'select', options: ['on', 'off'] },
  { key: 'feat_simran', label: 'Feature: Simran counter', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sakhis', label: 'Feature: Sakhis', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurus', label: 'Feature: Gurus', type: 'select', options: ['on', 'off'] },
  { key: 'feat_calendar', label: 'Feature: Calendar', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurdwaras', label: 'Feature: Gurdwara finder', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurmukhi', label: 'Feature: Learn Gurmukhi', type: 'select', options: ['on', 'off'] },
  { key: 'feat_names', label: 'Feature: Baby names', type: 'select', options: ['on', 'off'] },
];
// MVP: only these features are on by default. Each other feature is enabled when its branch is merged.
const MVP_ON = ['feat_hukamnama', 'feat_nitnem', 'feat_simran', 'feat_sakhis'];
const CONFIG_DEFAULT = Object.fromEntries(CONFIG_FIELDS.map((f) => [f.key,
  f.key === 'appName' ? 'Sangat Saathi' : f.key === 'tagline' ? 'Your companion on the path' : f.key === 'accent' ? '#B7791F' : f.key === 'maintenance' ? '' : MVP_ON.includes(f.key) ? 'on' : 'off']));
function loadConfig() {
  const f = path.join(DATA_DIR, 'config.json');
  try { return { ...CONFIG_DEFAULT, ...JSON.parse(fs.readFileSync(f, 'utf8')) }; } catch { return { ...CONFIG_DEFAULT }; }
}
function saveConfig(input) {
  const out = {};
  for (const f of CONFIG_FIELDS) {
    const v = input[f.key] == null ? CONFIG_DEFAULT[f.key] : String(input[f.key]).trim().slice(0, 300);
    if (f.type === 'select' && !f.options.includes(v)) throw new Error(`${f.label} has an invalid value`);
    if (f.key === 'accent' && !/^#[0-9a-fA-F]{6}$/.test(v)) throw new Error('Accent must look like #B7791F');
    out[f.key] = v;
  }
  fs.writeFileSync(path.join(DATA_DIR, 'config.json'), JSON.stringify(out, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'version.json'), JSON.stringify({ version: Date.now() }));
  return out;
}

// ---------- auth ----------
const secretFile = path.join(DATA_DIR, '.secret');
if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
const SECRET = fs.readFileSync(secretFile, 'utf8');
const sign = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
function makeToken() { const exp = Date.now() + 12 * 3600 * 1000; return `${exp}.${sign(String(exp))}`; }
function validToken(t) {
  if (!t) return false; const [exp, sig] = t.split('.');
  return !!sig && Number(exp) > Date.now() && safeEq(sig, sign(exp));
}
const attempts = new Map();
function throttled(ip) {
  const now = Date.now(); const a = (attempts.get(ip) || []).filter((t) => now - t < 15 * 60 * 1000);
  attempts.set(ip, a); return a.length >= 10;
}

// ---------- helpers ----------
const send = (res, code, obj, extra = {}) => {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', ...extra });
  res.end(JSON.stringify(obj));
};
function body(req) {
  return new Promise((resolve, reject) => {
    let n = 0; const chunks = [];
    req.on('data', (c) => { n += c.length; if (n > 1_000_000) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}')); } catch (e) { reject(e); } });
  });
}
function clean(c, input) {
  const out = {};
  for (const f of SCHEMA[c].fields) {
    let v = input[f.key]; v = v == null ? '' : String(v).trim().slice(0, f.type === 'textarea' ? 20000 : 500);
    if (f.required && !v) throw new Error(`${f.label} is required`);
    if (f.type === 'url' && v && !/^https?:\/\//i.test(v)) throw new Error(`${f.label} must start with http(s)://`);
    if (f.type === 'select' && v && !f.options.includes(v)) throw new Error(`${f.label} has an invalid value`);
    out[f.key] = v;
  }
  return out;
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') return send(res, 204, {});
    const url = new URL(req.url, 'http://x');
    const parts = url.pathname.split('/').filter(Boolean);

    if (parts[0] === 'admin' || url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(path.join(__dirname, 'admin.html')));
    }
    if (parts[0] !== 'api') return send(res, 404, { error: 'not found' });

    // public
    if (req.method === 'GET' && parts[1] === 'version') return send(res, 200, { version: version() });
    if (req.method === 'GET' && parts[1] === 'content') {
      const out = { version: version(), config: loadConfig() };
      for (const c of Object.keys(SCHEMA)) out[c] = load(c);
      out.announcements = out.announcements.filter((a) => a.active !== 'no');
      return send(res, 200, out);
    }
    if (req.method === 'GET' && SCHEMA[parts[1]]) return send(res, 200, load(parts[1]));

    // admin
    if (parts[1] === 'admin') {
      if (parts[2] === 'login' && req.method === 'POST') {
        const ip = req.socket.remoteAddress || '';
        if (throttled(ip)) return send(res, 429, { error: 'Too many attempts. Try later.' });
        const { password = '' } = await body(req);
        if (!safeEq(String(password), ADMIN_PASSWORD)) { attempts.get(ip).push(Date.now()); return send(res, 401, { error: 'Wrong password' }); }
        return send(res, 200, { token: makeToken() });
      }
      const tok = (req.headers.authorization || '').replace('Bearer ', '');
      if (!validToken(tok)) return send(res, 401, { error: 'Unauthorized' });
      if (parts[2] === 'schema') return send(res, 200, { collections: SCHEMA, configFields: CONFIG_FIELDS });
      if (parts[2] === 'config') {
        if (req.method === 'PUT') return send(res, 200, saveConfig(await body(req)));
        return send(res, 200, loadConfig());
      }
      const c = parts[2]; if (!SCHEMA[c]) return send(res, 404, { error: 'unknown collection' });
      const rows = load(c);
      if (req.method === 'POST') {
        const row = { id: crypto.randomBytes(5).toString('hex'), ...clean(c, await body(req)) };
        rows.push(row); save(c, rows); return send(res, 201, row);
      }
      const i = rows.findIndex((r) => r.id === parts[3]);
      if (i < 0) return send(res, 404, { error: 'not found' });
      if (req.method === 'PUT') { rows[i] = { id: rows[i].id, ...clean(c, await body(req)) }; save(c, rows); return send(res, 200, rows[i]); }
      if (req.method === 'DELETE') { rows.splice(i, 1); save(c, rows); return send(res, 200, { ok: true }); }
    }
    send(res, 404, { error: 'not found' });
  } catch (e) {
    send(res, 400, { error: e.message || 'bad request' });
  }
});

server.listen(PORT, () => console.log(`Sangat Saathi backend on http://localhost:${PORT}  (dashboard: /admin)`));
