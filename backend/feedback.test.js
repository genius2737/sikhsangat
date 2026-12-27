// Send feedback (backend/feedback.js): the public POST, its limits, and the dashboard's Feedback inbox.
// Run: node feedback.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const F = require('./feedback');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throws = (fn) => { try { fn(); return null; } catch (e) { return e; } };

// ---------- helpers, no server ----------
{
  const r = F.cleanFeedback({ category: 'gurbani', text: '  Ang 5, line 3: <b>typo</b> <script>alert(1)</script>\r\n\r\n\r\nThanks ', contact: ' Bhai <i>Sahib</i> ', screen: 'ang', appVersion: '1.0.0', language: 'pa', deviceId: 'abc', lat: 51.5 });
  ok(!/[<>]/.test(r.text) && r.text.startsWith('Ang 5, line 3: typo alert(1)') && r.text.endsWith('\n\nThanks'), 'cleanFeedback: tags and angle brackets removed, line breaks kept (at most one blank line)');
  ok(r.contact === 'Bhai Sahib', 'cleanFeedback: the contact is plain text');
  ok(Object.keys(r).sort().join() === 'appVersion,category,contact,language,screen,text', 'cleanFeedback: unknown fields (device ids, location) are dropped');
  const odd = F.cleanFeedback({ category: 'idea', text: 'x', screen: '<b>Home</b>', appVersion: 'a b c', language: 'English (UK)' });
  ok(odd.screen === 'other' && odd.appVersion === 'unknown' && odd.language === 'unknown' && odd.contact === '', 'cleanFeedback: odd screen, version or language become other / unknown');
  ok(throws(() => F.cleanFeedback({ category: 'spam', text: 'x' })).field === 'category', 'cleanFeedback: an unknown category is refused');
  ok(throws(() => F.cleanFeedback({ category: 'bug', text: '   ' })).field === 'text', 'cleanFeedback: an empty message is refused');
  ok(throws(() => F.cleanFeedback({ category: 'bug', text: 'x'.repeat(1001) })).field === 'text', 'cleanFeedback: more than 1000 characters is refused, not cut');
  ok(F.cleanFeedback({ category: 'bug', text: 'ਸ'.repeat(1000) }).text.length === 1000, 'cleanFeedback: 1000 Gurmukhi letters fit');
  ok(throws(() => F.cleanFeedback({ category: 'bug', text: 'x', contact: 'y'.repeat(121) })).field === 'contact', 'cleanFeedback: a contact over 120 characters is refused');
  ok(F.CATEGORIES.map((c) => c.label).join('|') === 'Gurbani or text mistake|Kirtan or audio problem|Translation or meaning|App problem|Idea', 'the five categories, in order');
  const items = [{ id: 'a', createdAt: 1, category: 'bug', status: 'new' }, { id: 'b', createdAt: 3, category: 'idea', status: 'done' }, { id: 'c', createdAt: 2, category: 'bug', status: 'seen' }];
  ok(F.filterItems(items).map((x) => x.id).join() === 'b,c,a', 'filterItems: newest first');
  ok(F.filterItems(items, { category: 'bug' }).map((x) => x.id).join() === 'c,a' && F.filterItems(items, { status: 'done' }).map((x) => x.id).join() === 'b', 'filterItems: by category and by status');
  const c = F.countItems(items); ok(c.total === 3 && c.new === 1 && c.seen === 1 && c.done === 1 && c.byCategory.bug === 2, 'countItems: by status and category');
  ok(F.csvCell('=HYPERLINK("x")') === '"\'=HYPERLINK(""x"")"' && F.csvCell('-1') === '"\'-1"' && F.csvCell('plain') === '"plain"', 'CSV: formulas are defused, quotes doubled');
  const csv = F.toCsv([{ id: 'z', createdAt: 0, status: 'new', category: 'audio', text: 'line one\nline "two"', contact: '', screen: 'listen', appVersion: '1.0.0', language: 'en' }]);
  ok(csv.charCodeAt(0) === 0xfeff && csv.includes('"Kirtan or audio problem"') && csv.includes('"line one\nline ""two"""') && csv.split('\r\n')[0].includes('"message"'), 'CSV: header row, labels, multiline text quoted, BOM for Excel');
}

// ---------- the endpoints ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-feedback-'));
const port = pickPort(5900, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-feedback' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t, raw) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: raw != null ? raw : b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text, h: r.headers };
};
const msg = (over = {}) => ({ category: 'gurbani', text: 'Japji Sahib pauri 3 has a typo', contact: '', screen: 'bani', appVersion: '1.0.0', language: 'en', ...over });

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t = (await j('POST', '/api/admin/login', { password: 'testpw-feedback' })).j.token;

  // Off by default
  let r = await j('GET', '/api/content');
  ok(r.j.config.feat_feedback === 'off', 'feat_feedback is off by default');
  r = await j('GET', '/api/admin/schema', null, t);
  ok(r.j.configFields.some((f) => f.key === 'feat_feedback' && f.options.join() === 'on,off') && !r.j.mvpOn.includes('feat_feedback'), 'the switch is listed for /admin (on/off) and is not an MVP switch');
  r = await j('POST', '/api/feedback', msg()); ok(r.s === 404, 'while off, POST /api/feedback answers 404 and stores nothing');
  ok(!fs.existsSync(path.join(dir, 'feedback.json')), 'nothing written while off');
  ok(!('feedback' in (await j('GET', '/api/content')).j), 'feedback is never part of /api/content');

  const cfg = (await j('GET', '/api/admin/config', null, t)).j;
  await j('PUT', '/api/admin/config', { ...cfg, feat_feedback: 'on' }, t);
  r = await j('GET', '/api/feedback'); ok(r.s === 200 && r.j.on === true && r.j.categories.length === 5 && r.j.maxText === 1000, 'switched on: GET /api/feedback lists the categories and limits');

  // Send
  r = await j('POST', '/api/feedback', msg({ text: 'First <img src=x onerror=alert(1)>message', contact: 'Giani ji, 07700 900000' }));
  ok(r.s === 201 && r.j.ok && /Thank you/.test(r.j.message), 'POST /api/feedback stores it and answers with a thank-you');
  r = await j('POST', '/api/feedback', msg({ category: 'idea', text: 'Second', screen: 'home' })); ok(r.s === 201, 'a second message');
  r = await j('POST', '/api/feedback', msg({ category: 'nope' })); ok(r.s === 400 && r.j.field === 'category', 'an unknown category is refused with its field');
  r = await j('POST', '/api/feedback', msg({ text: 'x'.repeat(1001) })); ok(r.s === 400 && r.j.field === 'text', 'over 1000 characters is refused');
  r = await j('POST', '/api/feedback', null, null, '{"category":"bug","text":"' + 'x'.repeat(9000) + '"}').catch(() => ({ s: 0 }));
  ok(r.s === 400 || r.s === 413 || r.s === 0, 'a body over the size limit is refused');
  r = await j('GET', '/api/feedback/anything'); ok(r.s === 404, 'no public way to read feedback');

  const stored = JSON.parse(fs.readFileSync(path.join(dir, 'feedback.json'), 'utf8'));
  ok(stored.length === 2 && !/[<>]/.test(JSON.stringify(stored)), 'stored as plain text: no markup');
  ok(stored.every((x) => Object.keys(x).sort().join() === 'appVersion,category,contact,createdAt,id,language,screen,status,text'), 'stored: only the message, its category, contact, screen, app version and language (no address or device)');
  ok(!JSON.stringify(stored).includes('127.0.0.1') && !JSON.stringify(stored).includes('::1'), 'the internet address is not stored');

  // Inbox
  r = await j('GET', '/api/admin/feedback'); ok(r.s === 401, 'the inbox needs the dashboard sign-in');
  r = await j('GET', '/api/admin/feedback/export.csv'); ok(r.s === 401, 'the CSV needs the dashboard sign-in');
  r = await j('GET', '/api/admin/feedback', null, t);
  ok(r.s === 200 && r.j.items.length === 2 && r.j.items[0].text === 'Second' && r.j.counts.new === 2 && r.j.on === true, 'inbox: newest first, with the count of New');
  const [second, first] = r.j.items;
  ok(first.status === 'new' && first.contact === 'Giani ji, 07700 900000' && first.screen === 'bani', 'inbox: status New, contact and screen shown');
  r = await j('GET', '/api/admin/stats', null, t); ok(r.j.feedbackNew === 2, 'stats: the New count for the menu');
  r = await j('PUT', `/api/admin/feedback/${first.id}`, { status: 'seen' }, t); ok(r.s === 200 && r.j.status === 'seen', 'mark as Seen');
  r = await j('PUT', `/api/admin/feedback/${second.id}`, { status: 'done' }, t); ok(r.s === 200 && r.j.status === 'done', 'mark as Done');
  r = await j('PUT', `/api/admin/feedback/${second.id}`, { status: 'deleted' }, t); ok(r.s === 400 && r.j.field === 'status', 'an unknown status is refused');
  r = await j('GET', '/api/admin/feedback?status=seen', null, t); ok(r.j.items.map((x) => x.id).join() === first.id && r.j.counts.new === 0 && r.j.counts.seen === 1, 'filter by status (counts stay for everything)');
  r = await j('GET', '/api/admin/feedback?category=idea', null, t); ok(r.j.items.map((x) => x.id).join() === second.id, 'filter by category');
  r = await j('GET', '/api/admin/feedback?category=spam', null, t); ok(r.s === 400, 'an unknown category filter is refused');
  r = await j('GET', '/api/admin/feedback/export.csv?category=gurbani', null, t);
  ok(r.s === 200 && /text\/csv/.test(r.h.get('content-type')) && /attachment; filename="sangat-saathi-feedback-/.test(r.h.get('content-disposition')) && r.text.includes('First') && !r.text.includes('Second'), 'CSV export, filtered like the inbox');
  r = await j('DELETE', `/api/admin/feedback/${second.id}`, null, t); ok(r.s === 200 && (await j('GET', '/api/admin/feedback', null, t)).j.items.length === 1, 'delete one message');
  r = await j('DELETE', '/api/admin/feedback/nope', null, t); ok(r.s === 404, 'deleting one that is not there: 404');
  r = await j('GET', '/api/admin/export', null, t); ok(!('feedback' in r.j.collections) && !JSON.stringify(r.j).includes('Giani ji'), 'feedback is not in Export all content');

  // Dashboard and Feature check
  const page = await (await fetch(base + '/admin')).text();
  ok(page.includes('id="navFeedback"') && page.includes('function showFeedback') && page.includes("flag: 'feat_feedback'"), 'the dashboard has the Feedback inbox and a Feature check row');

  // Rate limit per address (two were stored, several refused; 10 an hour in all)
  let limited = false, n = 0;
  for (let i = 0; i < F.IP_PER_HOUR + 2 && !limited; i++) { const x = await j('POST', '/api/feedback', msg({ text: 'again ' + i })); limited = x.s === 429; n++; }
  ok(limited && /try again/i.test((await j('POST', '/api/feedback', msg())).j.error), 'POST /api/feedback is rate limited per address');

  // Nothing typed is logged
  ok(!/Giani|Japji|testpw/.test(logs), 'the server log holds no messages, contacts or passwords');

  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\nfeedback: all passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
