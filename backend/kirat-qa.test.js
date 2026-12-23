// Kirat quality check (docs/KIRAT-QA.md): the author's own edit and delete, phone numbers kept out of lists and slow to
// harvest, ended posts deleted while the server runs, and no way to import posts or collect phone numbers.
// Run: node kirat-qa.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const K = require('./kirat');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const DAY = 24 * 3600 * 1000, HOUR = 3600 * 1000;
const ROOT = path.join(__dirname, '..');
const post = (over = {}) => ({ type: 'business', title: 'Kaur Tailoring', description: 'Alterations and suits, ready in a week.', category: 'beauty', city: 'Brampton', country: 'Canada', contactName: 'Simran', phone: '+1 905 555 0147', whatsapp: '', email: '', consent: true, ...over });

// ---------- ended posts are deleted while the server runs (a clock moved on, no restart) ----------
async function pruneWhileRunning() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kiratqa-prune-'));
  let now = Date.UTC(2027, 0, 1);
  const T0 = now;
  const mk = (id, over) => ({ id, type: 'hiring', title: 'Cook needed ' + id, description: 'Weekend cook for langar.', category: 'food', city: 'Surrey', country: 'Canada', contactName: '', phone: '+1 604 555 0123', whatsapp: '', email: '', consent: true, status: 'approved', createdAt: T0 - DAY, updatedAt: T0 - DAY, approvedAt: T0 - DAY, expiresAt: T0 + 10 * DAY, rejectReason: '', ...over });
  fs.writeFileSync(path.join(dir, 'kirat.json'), JSON.stringify({ posts: [mk('job1'), mk('biz1', { type: 'business', expiresAt: 0 })], reports: [{ id: 'r1', postId: 'job1', createdAt: T0, reason: 'spam', note: '' }] }));
  const sent = [];
  const api = K.routes({ dataDir: dir, send: (res, code, obj) => sent.push({ code, obj }), body: async () => ({}), clientIp: () => '10.0.0.1', config: () => ({ feat_kirat: 'on' }), clock: () => now });
  const get = async (p) => { await api.publicRoute({ method: 'GET' }, {}, p.split('/'), new URL('http://x/' + p)); return sent[sent.length - 1]; };
  ok((await get('api/kirat/posts')).obj.total === 2, 'prune clock: both posts are live at first');
  now = T0 + 10 * DAY + 1;
  ok((await get('api/kirat/posts')).obj.total === 1, 'prune clock: the job post is hidden the moment its 45 days are over');
  ok(JSON.parse(fs.readFileSync(path.join(dir, 'kirat.json'), 'utf8')).posts.some((p) => p.id === 'job1'), 'prune clock: kept for 30 days after it ended (the admin can still renew it)');
  now = T0 + 10 * DAY + 31 * DAY;
  await get('api/kirat/posts');
  const file = JSON.parse(fs.readFileSync(path.join(dir, 'kirat.json'), 'utf8'));
  ok(file.posts.map((p) => p.id).join() === 'biz1' && file.reports.length === 0 && !JSON.stringify(file).includes('Cook needed job1'), 'prune clock: 30 days after it ended, the job post, its phone number and its reports are deleted from the file without a restart');
  fs.rmSync(dir, { recursive: true, force: true });
}

// ---------- an ended post does not block sending the same post again ----------
// The "already sent" check is there to stop a double tap. A job post whose 45 days are over is not live any more, and is
// kept 30 days only so the admin can renew it; its author (on a new phone, without the key) must be able to post it again.
async function repostAfterEnd() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kiratqa-repost-'));
  let now = Date.UTC(2027, 0, 1);
  const T0 = now;
  const job = { type: 'seeking', title: 'Truck driver looking for work', description: 'Class 1 licence, ten years of long haul.', category: 'transport', city: 'Surrey', country: 'Canada', contactName: '', phone: '+1 604 555 0177', whatsapp: '', email: '', consent: true };
  fs.writeFileSync(path.join(dir, 'kirat.json'), JSON.stringify({ posts: [{ id: 'old1', ...job, status: 'approved', createdAt: T0 - 50 * DAY, updatedAt: T0 - 50 * DAY, approvedAt: T0 - 46 * DAY, expiresAt: T0 - DAY, rejectReason: '' }], reports: [] }));
  const sent = []; let next = {};
  const api = K.routes({ dataDir: dir, send: (res, code, obj) => sent.push({ code, obj }), body: async () => next, clientIp: () => '10.0.0.2', config: () => ({ feat_kirat: 'on' }), clock: () => now });
  const call = async (method, p, b) => { next = b || {}; await api.publicRoute({ method }, {}, p.split('/'), new URL('http://x/' + p)); return sent[sent.length - 1]; };
  let r = await call('POST', 'api/kirat/posts', job);
  ok(r.code === 201, 'repost: the same job post can be sent again once the old one has ended');
  const { id: newId, ownerKey: newKey } = r.obj;
  r = await call('POST', 'api/kirat/posts', job);
  ok(r.code === 409, 'repost: sending it twice while the new one waits is still refused');
  r = await call('PUT', 'api/kirat/posts/' + newId, { ...job, description: 'Class 1 licence, ten years of long haul, clean record.', key: newKey });
  ok(r.code === 200, 'repost: the author can change the new post although the ended one has the same title and contact');
  fs.rmSync(dir, { recursive: true, force: true });
}

// ---------- the server ----------
const dir =fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kiratqa-'));
const port = pickPort(6300, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-kiratqa' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text };
};

(async () => {
  await pruneWhileRunning();
  await repostAfterEnd();
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t = (await j('POST', '/api/admin/login', { password: 'testpw-kiratqa' })).j.token;
  const file = () => fs.readFileSync(path.join(dir, 'kirat.json'), 'utf8');

  // ---- creating a post gives its author a key, once; only its hash is stored ----
  let r = await j('POST', '/api/kirat/posts', post());
  ok(r.s === 201 && typeof r.j.id === 'string' && /^[0-9a-f]{48}$/.test(r.j.ownerKey), 'a new post answers with its id and an owner key for the author\'s phone');
  const { id, ownerKey: key } = r.j;
  ok(!file().includes(key) && file().includes(K.hashKey(key)), 'the owner key itself is never stored, only its SHA-256');
  r = await j('GET', '/api/admin/kirat', null, t);
  ok(r.j.items.length === 1 && !('ownerHash' in r.j.items[0]) && !r.text.includes(K.hashKey(key)), 'the dashboard never gets the owner key or its hash');
  ok((await j('GET', `/api/kirat/posts/${id}`)).s === 404, 'still hidden until approved (the key does not change that)');

  // ---- My posts ----
  const mine = async (posts) => (await j('POST', '/api/kirat/mine', { posts })).j.items;
  let m = await mine([{ id, key }]);
  ok(m.length === 1 && m[0].state === 'waiting' && m[0].post.phone === '+1 905 555 0147' && m[0].post.title === 'Kaur Tailoring', 'My posts: the author sees their waiting post with its contact');
  m = await mine([{ id, key: '0'.repeat(48) }, { id: 'nope', key }, { id, key: 'short' }, { id }, null, 'x']);
  ok(m.length === 4 && m.every((x) => x.state === 'gone' && !x.post), 'My posts: a wrong, short or missing key, or an unknown id, all answer "gone" alike (nothing to tell them apart)');
  ok((await j('POST', '/api/kirat/mine', { posts: 'all' })).j.items.length === 0, 'My posts: a list that is not a list asks about nothing');

  // ---- the owner edits: checked like a new post, then waits for approval again ----
  ok((await j('PUT', `/api/kirat/posts/${id}`, { ...post({ title: 'Changed by someone else' }), key: 'f'.repeat(48) })).s === 404, 'an edit with the wrong key: 404, as if the post were not there');
  ok((await j('PUT', `/api/kirat/posts/${id}`, post({ title: 'No key at all' }))).s === 404, 'an edit with no key: 404');
  ok(!file().includes('someone else') && !file().includes('No key at all'), 'nothing was changed by those edits');
  await j('POST', `/api/admin/kirat/${id}/approve`, null, t);
  ok((await j('GET', `/api/kirat/posts/${id}`)).s === 200 && (await mine([{ id, key }]))[0].state === 'public', 'approved: public, and My posts says so');
  r = await j('PUT', `/api/kirat/posts/${id}`, { ...post({ title: 'ab' }), key }); ok(r.s === 400 && r.j.field === 'title', 'an owner edit follows the same rules, naming the field');
  r = await j('PUT', `/api/kirat/posts/${id}`, { ...post({ consent: false }), key }); ok(r.s === 400 && r.j.field === 'consent', 'an owner edit needs the consent box again');
  r = await j('PUT', `/api/kirat/posts/${id}`, { ...post({ title: 'Kaur Tailoring and Alterations', phone: '', email: 'kaur@example.com', status: 'approved', approvedAt: 1, ownerHash: 'x' }), key });
  ok(r.s === 200 && /approved again/.test(r.j.message), 'the owner edit is saved, and the author is told it must be approved again');
  ok((await j('GET', `/api/kirat/posts/${id}`)).s === 404 && (await j('GET', '/api/kirat/posts?tab=business')).j.total === 0, 'an edited post is hidden from the public until it is read again');
  r = await j('GET', '/api/admin/kirat?status=pending', null, t);
  ok(r.j.items.length === 1 && r.j.items[0].title === 'Kaur Tailoring and Alterations' && r.j.items[0].phone === '' && r.j.items[0].email === 'kaur@example.com' && r.j.items[0].approvedAt === 0, 'the dashboard has it waiting, with the new words and contact (status and times cannot be sent in)');
  ok(JSON.parse(file()).posts.find((p) => p.id === id).ownerHash === K.hashKey(key), 'the same key still owns it (an edit cannot replace the owner)');
  r = await j('POST', '/api/kirat/posts', post({ title: 'Second business', phone: '+1 905 555 0199' })); const other = r.j;
  r = await j('PUT', `/api/kirat/posts/${other.id}`, { ...post({ title: 'Kaur Tailoring and Alterations', phone: '', email: 'kaur@example.com' }), key: other.ownerKey });
  ok(r.s === 409, 'an owner edit cannot copy another post word for word');
  ok((await j('PUT', `/api/kirat/posts/${id}`, { ...post(), key: other.ownerKey })).s === 404, 'one post\'s key does not open another');

  // ---- ended posts: the author sees it ended and can send it again by editing ----
  await j('POST', `/api/admin/kirat/${id}/reject`, { reason: 'private note' }, t);
  m = await mine([{ id, key }]);
  ok(m[0].state === 'not-approved' && !JSON.stringify(m).includes('private note'), 'My posts: a post that was not approved says so, without the admin\'s own note');

  // ---- the owner deletes ----
  await j('POST', `/api/admin/kirat/${id}/approve`, null, t);
  const pub = (await j('GET', '/api/kirat/posts?tab=business')).j.items[0];
  await j('POST', `/api/kirat/posts/${pub.id}/report`, { reason: 'wrong' });
  ok((await j('POST', `/api/kirat/posts/${id}/delete`, { key: '1'.repeat(48) })).s === 404 && (await j('GET', `/api/kirat/posts/${id}`)).s === 200, 'a delete with the wrong key: 404, the post stays');
  r = await j('POST', `/api/kirat/posts/${id}/delete`, { key });
  ok(r.s === 200 && r.j.ok, 'the owner deletes their post');
  ok((await j('GET', `/api/kirat/posts/${id}`)).s === 404 && !file().includes('kaur@example.com') && !JSON.parse(file()).reports.some((x) => x.postId === id), 'deleted for good: gone from the public, the file holds neither its contact nor its reports');
  ok((await mine([{ id, key }]))[0].state === 'gone' && (await j('POST', `/api/kirat/posts/${id}/delete`, { key })).s === 404, 'My posts says it is gone; deleting again is a 404');

  // ---- phone numbers are never in a list, and one post at a time is slow to harvest ----
  for (const x of (await j('GET', '/api/admin/kirat?status=pending', null, t)).j.items) await j('POST', `/api/admin/kirat/${x.id}/approve`, null, t);
  for (const tab of ['', 'jobs', 'business', 'requests', 'seva', 'satsang', 'ardas']) {
    r = await j('GET', `/api/kirat/posts?limit=50${tab ? '&tab=' + tab : ''}`);
    ok(r.s === 200 && !/555 01|"phone"|"whatsapp"|"email"|@example/.test(r.text), `the list${tab ? ' for ' + tab : ''} holds no phone, WhatsApp or email`);
  }
  ok((await j('GET', '/api/kirat/posts?q=0199')).j.total === 0, 'search does not look inside phone numbers');
  let limited = false, n = 0;
  for (let i = 0; i < K.VIEWS_PER_HOUR + 5 && !limited; i++) { n++; limited = (await j('GET', `/api/kirat/posts/${other.id}`)).s === 429; }
  ok(limited && n > K.VIEWS_PER_HOUR - 30 && n <= K.VIEWS_PER_HOUR + 1, `opening posts (with their contact) is limited to ${K.VIEWS_PER_HOUR} an hour per address`);

  // ---- nothing is imported, no phone number is collected from anywhere ----
  r = await j('POST', '/api/admin/kirat', { ...post(), title: 'Pasted from a WhatsApp group' }, t);
  ok(r.s === 404 && !file().includes('WhatsApp group'), 'the dashboard cannot create Kirat posts: every post is typed by its author in the app');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { kirat: [post()] } }, t);
  ok(r.s === 400 && /Unknown collection/.test(r.j.error) && !file().includes('Kaur Tailoring",'), 'Import all content refuses Kirat posts');
  ok(!('kirat' in (await j('GET', '/api/admin/export', null, t)).j.collections), 'Export all content holds no Kirat posts');
  const seed = fs.readdirSync(path.join(ROOT, 'src', 'data', 'seed'));
  ok(!seed.some((f) => /kirat|jobs|business|whatsapp|contacts/i.test(f)), 'no seed file of posts or contacts ships with the app');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const appJson = fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8');
  ok(!Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some((d) => /contacts|sms|whatsapp/i.test(d)) && !/READ_CONTACTS|READ_SMS|NSContactsUsageDescription/.test(appJson), 'the app has no contacts, SMS or WhatsApp package and asks for no such permission');
  const screens = fs.readdirSync(path.join(ROOT, 'app', 'kirat')).map((f) => fs.readFileSync(path.join(ROOT, 'app', 'kirat', f), 'utf8')).join('\n') + fs.readFileSync(path.join(ROOT, 'src', 'kirat', 'logic.ts'), 'utf8');
  ok(!/getStringAsync|expo-contacts|Contacts\.|DocumentPicker|import\s*\(\s*['"]whatsapp/i.test(screens), 'the Kirat screens never read the clipboard, the contacts or a file: they only copy out');
  const src = fs.readFileSync(path.join(__dirname, 'kirat.js'), 'utf8');
  ok(!/require\(['"](https?|child_process|net)['"]\)|fetch\(/.test(src), 'backend/kirat.js fetches nothing from anywhere: posts arrive only through the form');

  ok(!new RegExp([key, 'Kaur', '905 555', 'kaur@example'].join('|')).test(logs), 'the server log holds no owner key, post or contact');
  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\nkirat QA: all passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
