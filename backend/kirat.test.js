// Kirat (backend/kirat.js): the rules for posts, the public API, the admin API and the dashboard page.
// Run: node kirat.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const K = require('./kirat');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throws = (fn) => { try { fn(); return null; } catch (e) { return e; } };
const DAY = 24 * 3600 * 1000;

const post = (over = {}) => ({ type: 'hiring', title: 'Cook needed at a Gurdwara kitchen', description: 'Part time cook, weekends. Experience with langar preferred.', category: 'food', city: 'Surrey', country: 'Canada', contactName: 'Bhai Harjit Singh', phone: '+1 604 555 0123', whatsapp: '', email: '', consent: true, ...over });

// ---------- the rules, no server ----------
{
  ok(K.TYPES.map((x) => x.id).join() === 'hiring,seeking,business,service,request,seva-offer,seva-request,satsang,ardas-request' && K.TABS.map((x) => x.label).join('|') === 'Jobs|Businesses and Services|Requests|Seva|Satsang|Ardas', 'six tabs, nine kinds of post (seva, satsang and ardas added to the original three tabs)');
  const c = K.cleanPost(post({ title: ' <b>Cook</b>  wanted <script>alert(1)</script> ', description: 'Line one\r\n\r\n\r\n\r\nLine <i>two</i> here', admin: true, ip: '1.2.3.4', status: 'approved' }));
  ok(!/[<>]/.test(JSON.stringify(c)) && c.title === 'Cook wanted alert(1)' && c.description === 'Line one\n\nLine two here', 'cleanPost: markup and angle brackets are removed, line breaks kept');
  ok(Object.keys(c).sort().join() === 'category,city,contactName,country,description,email,phone,title,type,whatsapp', 'cleanPost: unknown fields (status, address, flags) are dropped, consent is not copied in');
  ok(throws(() => K.cleanPost(post({ type: 'spam' }))).field === 'type', 'an unknown type is refused');
  ok(throws(() => K.cleanPost(post({ title: 'ab' }))).field === 'title' && throws(() => K.cleanPost(post({ title: '' }))).field === 'title', 'a title under 3 characters or empty is refused');
  ok(throws(() => K.cleanPost(post({ title: 'x'.repeat(101) }))).field === 'title', 'a title over 100 characters is refused, not cut');
  ok(throws(() => K.cleanPost(post({ description: 'short' }))).field === 'description' && throws(() => K.cleanPost(post({ description: 'x'.repeat(1501) }))).field === 'description', 'a description under 10 or over 1500 characters is refused');
  ok(K.cleanPost(post({ description: 'ਸ'.repeat(1500) })).description.length === 1500 && Buffer.byteLength(JSON.stringify(post({ description: 'ਸ'.repeat(1500) }))) < K.MAX_BODY, '1500 Gurmukhi letters fit in a description and in the body limit');
  ok(throws(() => K.cleanPost(post({ category: 'crypto' }))).field === 'category', 'an unknown category is refused');
  ok(throws(() => K.cleanPost(post({ city: '' }))).field === 'city' && throws(() => K.cleanPost(post({ country: 'x' }))).field === 'country', 'city and country are required');
  ok(throws(() => K.cleanPost(post({ city: 'y'.repeat(61) }))).field === 'city', 'a city over 60 characters is refused');
  ok(throws(() => K.cleanPost(post({ title: { a: 1 } }))).field === 'title', 'a title that is not text is refused');
  ok(throws(() => K.cleanPost(post({ phone: '', whatsapp: '', email: '' }))).field === 'phone', 'no contact at all is refused');
  ok(throws(() => K.cleanPost(post({ phone: 'call me' }))).field === 'phone' && throws(() => K.cleanPost(post({ phone: '12345' }))).field === 'phone' && throws(() => K.cleanPost(post({ phone: '1'.repeat(16) }))).field === 'phone', 'a phone number needs 7 to 15 digits');
  ok(throws(() => K.cleanPost(post({ phone: '', whatsapp: 'abc' }))).field === 'whatsapp', 'a bad WhatsApp number is refused with its own field');
  ok(throws(() => K.cleanPost(post({ phone: '', email: 'not-an-email' }))).field === 'email' && throws(() => K.cleanPost(post({ phone: '', email: 'a b@c.com' }))).field === 'email', 'a bad email address is refused');
  ok(K.cleanPost(post({ phone: '', email: ' Gur@Example.COM ' })).email === 'gur@example.com', 'an email address is lowercased and trimmed');
  ok(K.cleanPost(post({ phone: '', whatsapp: '+44 (20) 7946-0958' })).whatsapp === '+44 (20) 7946-0958', 'a WhatsApp number alone is enough');
  ok(throws(() => K.cleanPost(post({ consent: false }))).field === 'consent' && throws(() => K.cleanPost(post({ consent: 'true' }))).field === 'consent' && throws(() => K.cleanPost({ ...post(), consent: undefined })).field === 'consent', 'the consent box must be ticked (true, not just something)');
  ok(K.cleanPost(post({ consent: undefined }), { requireConsent: false }).title.length > 0, 'the admin may edit a post without asking for consent again');

  // visibility and expiry
  const now = 1_000_000_000_000;
  const mk = (over) => ({ id: 'x', status: 'approved', type: 'hiring', title: 'T', description: 'D', category: 'food', city: 'Surrey', country: 'Canada', contactName: '', phone: '+1 604 555 0123', whatsapp: '', email: '', approvedAt: now - DAY, expiresAt: 0, createdAt: now - 2 * DAY, updatedAt: now - DAY, ...over });
  ok(K.expiryFor('hiring', now) === now + 45 * DAY && K.expiryFor('seeking', now) === now + 45 * DAY && K.expiryFor('business', now) === 0 && K.expiryFor('service', now) === 0 && K.expiryFor('request', now) === 0, 'job posts end 45 days after approval; the other kinds do not expire');
  ok(K.JOB_DAYS === 45, 'JOB_DAYS is 45');
  ok(K.isVisible(mk({ expiresAt: now + 1000 }), now) && !K.isVisible(mk({ expiresAt: now - 1 }), now) && !K.isVisible(mk({ expiresAt: now }), now), 'a job post is visible until its end time');
  ok(!K.isVisible(mk({ status: 'pending' }), now) && !K.isVisible(mk({ status: 'rejected' }), now), 'pending and rejected posts are never visible');
  const list = [mk({ id: 'a', approvedAt: 5 }), mk({ id: 'b', status: 'pending', approvedAt: 9 }), mk({ id: 'c', status: 'rejected' }), mk({ id: 'd', expiresAt: now - 5, approvedAt: 8 }), mk({ id: 'e', type: 'business', city: 'surrey', approvedAt: 7 }), mk({ id: 'f', type: 'request', city: 'Delhi', country: 'India', title: 'Need a tailor', category: 'beauty', approvedAt: 6 })];
  ok(K.listPosts(list, {}, now).map((p) => p.id).join() === 'e,f,a', 'listPosts: only approved, live posts, newest approval first');
  ok(K.listPosts(list, { tab: 'jobs' }, now).map((p) => p.id).join() === 'a' && K.listPosts(list, { tab: 'business' }, now).map((p) => p.id).join() === 'e' && K.listPosts(list, { tab: 'requests' }, now).map((p) => p.id).join() === 'f', 'listPosts: by tab');
  ok(K.listPosts(list, { city: 'SURREY' }, now).map((p) => p.id).join() === 'e,a', 'listPosts: city filter ignores capital letters');
  ok(K.listPosts(list, { category: 'beauty' }, now).map((p) => p.id).join() === 'f' && K.listPosts(list, { q: 'tailor' }, now).map((p) => p.id).join() === 'f' && K.listPosts(list, { q: 'tailor delhi' }, now).length === 1 && K.listPosts(list, { q: 'tailor nowhere' }, now).length === 0, 'listPosts: category and every search word must match');
  ok(K.citiesOf(list, 'jobs', now).map((c) => c.name + c.count).join() === 'Surrey1' && K.citiesOf(list, '', now).map((c) => c.count).join() === '2,1', 'citiesOf: counts live posts only, one entry for Surrey and surrey');
  const pub = K.publicPost({ ...mk({ title: 'A <b>x</b>' }), ip: '9.9.9.9', status: 'approved', consent: true, rejectReason: 'secret', createdAt: 1, updatedAt: 2 });
  ok(Object.keys(pub).sort().join() === 'category,city,contactName,country,description,email,expiresAt,id,phone,postedAt,tab,title,type,whatsapp' && pub.title === 'A x' && !/9\.9\.9\.9|secret/.test(JSON.stringify(pub)), 'publicPost: only the published fields, plain text, no status, address or reason');

  // pruning
  const st = { posts: [mk({ id: 'old-rej', status: 'rejected', updatedAt: now - 31 * DAY }), mk({ id: 'new-rej', status: 'rejected', updatedAt: now - 5 * DAY }), mk({ id: 'old-exp', expiresAt: now - 31 * DAY }), mk({ id: 'recent-exp', expiresAt: now - 5 * DAY }), mk({ id: 'biz', type: 'business' })], reports: [{ id: 'r1', postId: 'old-rej' }, { id: 'r2', postId: 'biz' }] };
  K.prune(st, now);
  ok(st.posts.map((p) => p.id).join() === 'new-rej,recent-exp,biz' && st.reports.map((r) => r.id).join() === 'r2', 'prune: rejected posts and long-expired job posts are deleted with their reports');
}

// ---------- the endpoints ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kirat-'));
const port = pickPort(6100, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-kirat' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t, raw) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: raw != null ? raw : b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text, h: r.headers };
};

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t =(await j('POST', '/api/admin/login', { password: 'testpw-kirat' })).j.token;

  // The switch
  let r = await j('GET', '/api/content');
  ok(r.j.config.feat_kirat === 'on', 'feat_kirat follows the feat_ convention and is on by default');
  r = await j('GET', '/api/admin/schema', null, t);
  ok(r.j.configFields.some((f) => f.key === 'feat_kirat' && f.options.join() === 'on,off') && r.j.mvpOn.includes('feat_kirat'), 'the switch is listed for /admin (on/off)');
  ok(!('kirat' in (await j('GET', '/api/content')).j), 'posts are never part of /api/content');
  const cfg = (await j('GET', '/api/admin/config', null, t)).j;
  await j('PUT', '/api/admin/config', { ...cfg, feat_kirat: 'off' }, t);
  r = await j('POST', '/api/kirat/posts', post()); ok(r.s === 404, 'while off, POST answers 404 and stores nothing');
  ok((await j('GET', '/api/kirat')).s === 404 && (await j('GET', '/api/kirat/posts')).s === 404, 'while off, the public reads answer 404');
  ok(!fs.existsSync(path.join(dir, 'kirat.json')), 'nothing written while off');
  await j('PUT', '/api/admin/config', { ...cfg, feat_kirat: 'on' }, t);
  r = await j('GET', '/api/kirat');
  ok(r.s === 200 && r.j.on === true && r.j.tabs.length === 6 && r.j.types.length === 9 && r.j.sevaCategories.length >= 5 && r.j.categories.length >= 10 && r.j.limits.title === 100 && r.j.limits.jobDays === 45, 'switched on: GET /api/kirat lists tabs, types, categories and limits');

  // Empty at first
  r = await j('GET', '/api/kirat/posts'); ok(r.s === 200 && r.j.total === 0 && r.j.items.length === 0 && r.j.cities.length === 0, 'no posts at first: an empty list (nothing made up)');

  // Submit
  r = await j('POST', '/api/kirat/posts', post({ title: 'Cook <img src=x onerror=alert(1)> needed' }));
  ok(r.s === 201 && r.j.ok && /approved/.test(r.j.message), 'POST stores a post and says it waits for approval');
  r = await j('POST', '/api/kirat/posts', post()); ok(r.s === 201, 'a second, different post');
  r = await j('POST', '/api/kirat/posts', post()); ok(r.s === 409 && r.j.field === 'title', 'the same post sent twice is refused');
  r = await j('POST', '/api/kirat/posts', post({ consent: false })); ok(r.s === 400 && r.j.field === 'consent' && /box/.test(r.j.error), 'no consent: refused with the consent field and a clear message');
  r = await j('POST', '/api/kirat/posts', post({ title: 'ab', phone: '1' })); ok(r.s === 400 && r.j.field === 'title', 'a validation error names its field');
  r = await j('POST', '/api/kirat/posts', post({ type: 'x' })); ok(r.s === 400 && r.j.field === 'type', 'an unknown type is refused');
  r = await j('POST', '/api/kirat/posts', null, null, '{"title":"' + 'x'.repeat(15000) + '"}').catch(() => ({ s: 0 })); ok(r.s === 413 || r.s === 400 || r.s === 0, 'a body over the size limit is refused');
  r = await j('POST', '/api/kirat/posts', null, null, 'not json'); ok(r.s === 400, 'a body that is not JSON is refused');

  // Hidden until approved
  r = await j('GET', '/api/kirat/posts'); ok(r.s === 200 && r.j.total === 0, 'pending posts are not in the public list');
  r = await j('GET', '/api/kirat/posts?q=cook'); ok(r.j.total === 0 && !/Gurdwara kitchen/.test(r.text), 'pending posts are not found by search either');
  r = await j('GET', '/api/admin/kirat', null, t);
  ok(r.s === 200 && r.j.items.length === 2 && r.j.counts.pending === 2 && r.j.items.every((x) => x.status === 'pending'), 'admin: both posts are pending');
  const [p2, p1] = r.j.items; // newest first
  ok(!/[<>]/.test(JSON.stringify(r.j.items)), 'admin: stored as plain text, no markup');
  ok(p1.consent === true && !('ip' in p1) && !JSON.stringify(p1).includes('127.0.0.1') && !JSON.stringify(p1).includes('::1'), 'the internet address is not stored');
  r = await j('GET', `/api/kirat/posts/${p1.id}`); ok(r.s === 404, 'a pending post cannot be opened by its address');
  r = await j('POST', `/api/kirat/posts/${p1.id}/report`, { reason: 'spam' }); ok(r.s === 404, 'a pending post cannot be reported (it is not public)');
  ok((await j('GET', '/api/admin/kirat')).s === 401 && (await j('POST', `/api/admin/kirat/${p1.id}/approve`)).s === 401 && (await j('DELETE', `/api/admin/kirat/${p1.id}`)).s === 401 && (await j('PUT', `/api/admin/kirat/${p1.id}`, { title: 'hacked title' })).s === 401, 'every admin action needs the dashboard sign-in');
  r = await j('GET', '/api/admin/stats', null, t); ok(r.j.kiratPending === 2 && r.j.kiratReported === 0, 'stats: the pending count for the menu');

  // Approve
  r = await j('POST', `/api/admin/kirat/${p1.id}/approve`, null, t);
  ok(r.s === 200 && r.j.status === 'approved' && r.j.approvedAt > 0 && Math.abs(r.j.expiresAt - r.j.approvedAt - 45 * DAY) < 1000, 'approve: public from now, a job post ends 45 days later');
  r = await j('GET', '/api/kirat/posts');
  ok(r.j.total === 1 && r.j.items[0].id === p1.id && r.j.cities[0].name === 'Surrey', 'the approved post is public; the other, still pending, is not');
  const item = r.j.items[0];
  ok(Object.keys(item).sort().join() === 'category,city,contactName,country,description,expiresAt,id,postedAt,tab,title,type', 'public list item: only the published fields, and no phone, WhatsApp or email (those come with the post itself)');
  ok(!Object.keys(item).some((k) => ['consent', 'status', 'rejectReason', 'createdAt', 'updatedAt', 'ip', 'reports', 'ownerHash', 'ownerKey'].includes(k)) && !/<|>/.test(r.text) && !r.text.includes('555 0123'), 'public list: no status, consent flag, owner key, address, markup or phone number');
  ok(item.tab === 'jobs' && (await j('GET', `/api/kirat/posts/${p1.id}`)).j.phone === '+1 604 555 0123', 'one post opened: shows the contact it was given with consent');
  ok(r.h.get('x-content-type-options') === 'nosniff' && /no-store/.test(r.h.get('cache-control')), 'public replies are not cached and are not sniffed');
  r = await j('GET', `/api/kirat/posts/${p1.id}`); ok(r.s === 200 && r.j.id === p1.id && r.j.title.includes('Cook'), 'one approved post can be opened');
  r = await j('GET', '/api/kirat/posts/nope'); ok(r.s === 404, 'an unknown post: 404');

  // Browse, search, filter
  await j('POST', `/api/admin/kirat/${p2.id}/approve`, null, t);
  r = await j('POST', '/api/kirat/posts', post({ type: 'business', title: 'Singh Sweets', description: 'Fresh mithai and samosas, made daily.', category: 'food', city: 'Delhi', country: 'India', phone: '', email: 'sweets@example.com' })); ok(r.s === 201, 'a business post');
  r = await j('POST', '/api/kirat/posts', post({ type: 'request', title: 'Need a plumber in Amritsar', description: 'Leaking tap, can pay on the day.', category: 'home', city: 'Amritsar', country: 'India', whatsapp: '+91 98765 43210', phone: '' })); ok(r.s === 201, 'a request post');
  r = await j('POST', '/api/kirat/posts', post({ type: 'seeking', title: 'Truck driver looking for work', description: 'Ten years of experience, class 1 licence.', category: 'transport', city: 'Surrey', country: 'Canada' })); ok(r.s === 201, 'a looking-for-work post');
  const all = (await j('GET', '/api/admin/kirat?status=pending', null, t)).j.items;
  for (const x of all) await j('POST', `/api/admin/kirat/${x.id}/approve`, null, t);
  r = await j('GET', '/api/kirat/posts?tab=jobs'); ok(r.j.total === 3 && r.j.items.every((x) => x.tab === 'jobs'), 'tab Jobs: hiring and looking for work');
  r = await j('GET', '/api/kirat/posts?tab=jobs&type=seeking'); ok(r.j.total === 1 && r.j.items[0].title.startsWith('Truck'), 'filter by type');
  r = await j('GET', '/api/kirat/posts?tab=business'); ok(r.j.total === 1 && r.j.items[0].title === 'Singh Sweets' && (await j('GET', `/api/kirat/posts/${r.j.items[0].id}`)).j.email === 'sweets@example.com', 'tab Businesses and Services');
  r = await j('GET', '/api/kirat/posts?tab=requests'); ok(r.j.total === 1 && (await j('GET', `/api/kirat/posts/${r.j.items[0].id}`)).j.whatsapp === '+91 98765 43210', 'tab Requests');
  r = await j('GET', '/api/kirat/posts?tab=jobs&city=surrey'); ok(r.j.total === 3, 'filter by city');
  r = await j('GET', '/api/kirat/posts?city=Delhi&country=India'); ok(r.j.total === 1, 'filter by city and country');
  r = await j('GET', '/api/kirat/posts?category=transport'); ok(r.j.total === 1, 'filter by category');
  r = await j('GET', '/api/kirat/posts?q=mithai'); ok(r.j.total === 1 && r.j.items[0].title === 'Singh Sweets', 'search in the description');
  r = await j('GET', '/api/kirat/posts?q=zzzz'); ok(r.s === 200 && r.j.total === 0, 'a search with no match: an empty list');
  r = await j('GET', '/api/kirat/posts?tab=nope'); ok(r.s === 400, 'an unknown tab is refused');
  r = await j('GET', '/api/kirat/posts?limit=2&offset=1'); ok(r.j.items.length === 2 && r.j.total === 5 && r.j.limit === 2 && r.j.offset === 1, 'paging: limit and offset');
  r = await j('GET', '/api/kirat/posts?limit=9999'); ok(r.j.limit === 50, 'the page size is capped at 50');
  r = await j('GET', '/api/kirat/posts?tab=jobs'); ok(r.j.cities.map((c) => c.name).join() === 'Surrey', 'the city list is for the tab');

  // Reports
  const target = (await j('GET', '/api/kirat/posts?tab=business')).j.items[0];
  r = await j('POST', `/api/kirat/posts/${target.id}/report`, { reason: 'nope' }); ok(r.s === 400 && r.j.field === 'reason', 'a report needs one of the listed reasons');
  r = await j('POST', `/api/kirat/posts/${target.id}/report`, { reason: 'spam', note: 'n'.repeat(301) }); ok(r.s === 400 && r.j.field === 'note', 'a report note over 300 characters is refused');
  r = await j('POST', `/api/kirat/posts/${target.id}/report`, { reason: 'spam', note: 'Looks like <b>spam</b>' }); ok(r.s === 201 && /report/i.test(r.j.message), 'report: stored, with a thank-you');
  r = await j('POST', `/api/kirat/posts/${target.id}/report`, { reason: 'spam' }); ok(r.s === 200, 'the same person reporting the same post again changes nothing');
  r = await j('POST', '/api/kirat/posts/nope/report', { reason: 'spam' }); ok(r.s === 404, 'a report for a post that is not there: 404');
  r = await j('GET', '/api/admin/kirat?status=reported', null, t);
  ok(r.j.items.length === 1 && r.j.items[0].id === target.id && r.j.items[0].reports.length === 1 && r.j.items[0].reports[0].reason === 'spam' && r.j.items[0].reports[0].note === 'Looks like spam' && r.j.counts.reported === 1, 'admin: the reported post and its report (plain text, no address)');
  ok(!JSON.stringify(r.j.items[0].reports).match(/127\.0\.0\.1|::1/), 'a report holds no internet address');
  r = await j('GET', '/api/kirat/posts?tab=business'); ok(!/report/i.test(JSON.stringify(r.j)), 'the public never sees reports');
  r = await j('GET', '/api/admin/stats', null, t); ok(r.j.kiratReported === 1, 'stats: the reported count for the menu');
  r = await j('POST', `/api/admin/kirat/${target.id}/clear-reports`, null, t); ok(r.s === 200 && r.j.reports.length === 0, 'admin: dismiss the reports');

  // Edit, reject, delete
  r = await j('PUT', `/api/admin/kirat/${target.id}`, { title: 'Singh Sweets and Bakery', city: 'Jalandhar' }, t);
  ok(r.s === 200 && r.j.title === 'Singh Sweets and Bakery' && r.j.city === 'Jalandhar' && r.j.status === 'approved' && r.j.email === 'sweets@example.com', 'admin edit: changes the fields it is given, keeps the rest and the status');
  r = await j('GET', `/api/kirat/posts/${target.id}`); ok(r.j.title === 'Singh Sweets and Bakery', 'the edit shows publicly at once');
  r = await j('PUT', `/api/admin/kirat/${target.id}`, { title: 'x' }, t); ok(r.s === 400 && r.j.field === 'title', 'admin edit: the same rules apply');
  r = await j('PUT', `/api/admin/kirat/${target.id}`, { phone: '', email: '' }, t); ok(r.s === 400 && r.j.field === 'phone', 'admin edit: a post cannot be left without contact');
  r = await j('PUT', `/api/admin/kirat/${target.id}`, { status: 'pending', approvedAt: 5 }, t);
  ok(r.s === 200 && r.j.status === 'approved' && r.j.approvedAt > 5, 'admin edit: cannot change status or times (only approve and reject do)');
  r = await j('POST', `/api/admin/kirat/${target.id}/reject`, { reason: 'Not a Sikh-run business <b>x</b>' }, t);
  ok(r.s === 200 && r.j.status === 'rejected' && r.j.rejectReason === 'Not a Sikh-run business x', 'admin: reject, with a reason');
  r = await j('GET', `/api/kirat/posts/${target.id}`); ok(r.s === 404, 'a rejected post is gone from the public');
  r = await j('GET', '/api/kirat/posts?tab=business'); ok(r.j.total === 0, 'a rejected post is not in the public list');
  r = await j('GET', '/api/admin/kirat?status=rejected', null, t); ok(r.j.items.length === 1 && r.j.counts.rejected === 1, 'admin: rejected posts are listed');
  r = await j('POST', `/api/admin/kirat/${target.id}/approve`, null, t); ok(r.s === 200 && (await j('GET', `/api/kirat/posts/${target.id}`)).s === 200, 'admin: a rejected post can be approved again');
  r = await j('DELETE', `/api/admin/kirat/${target.id}`, null, t); ok(r.s === 200 && (await j('GET', `/api/kirat/posts/${target.id}`)).s === 404 && (await j('GET', '/api/admin/kirat?status=all', null, t)).j.items.every((x) => x.id !== target.id), 'admin: delete removes the post');
  r = await j('DELETE', '/api/admin/kirat/nope', null, t); ok(r.s === 404, 'deleting one that is not there: 404');
  r = await j('POST', `/api/admin/kirat/${p1.id}/explode`, null, t); ok(r.s === 404, 'an unknown admin action: 404');
  { const all = (await j('GET', '/api/admin/kirat?status=all', null, t)).j, byForm = await Promise.all(all.forms.map(async (f) => (await j('GET', '/api/admin/kirat?status=all&form=' + f.id, null, t)).j.items));
    ok(all.forms.every((f, i) => byForm[i].every((x) => f.kinds.some((k2) => k2.id === x.type))) && byForm.flat().length === all.items.length && (await j('GET', '/api/admin/kirat?status=all&form=junk', null, t)).j.items.length === 0, 'admin: the posts of one form of the app (I am hiring, I am looking for work) can be listed alone, and every post is in one'); }
  r = await j('GET', '/api/admin/kirat?status=weird', null, t); ok(r.s === 400, 'an unknown status filter is refused');

  // Expiry of job posts: age the stored post (server stopped, file edited, server started again)
  const jobsNow = (await j('GET', '/api/kirat/posts?tab=jobs')).j.total;
  ok(jobsNow === 3, 'three job posts are live before they age');
  srv.kill();
  await new Promise((res) => srv.once('exit', res));
  const file = path.join(dir, 'kirat.json'); const stored = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok(stored.posts.every((x) => Object.keys(x).sort().join() === 'approvedAt,category,city,consent,contactName,country,createdAt,description,email,expiresAt,id,ownerHash,phone,rejectReason,status,title,type,updatedAt,whatsapp' && /^[0-9a-f]{64}$/.test(x.ownerHash)), 'stored: the post, consent, times and the hash of its owner key only (no address or device)');
  const aged = stored.posts.find((x) => x.type === 'seeking'); aged.expiresAt = Date.now() - 1000; // its 45 days are over
  const gone = stored.posts.find((x) => x.type === 'request'); gone.expiresAt = 0;
  const hiring = stored.posts.filter((x) => x.type === 'hiring'); hiring.forEach((x) => { x.expiresAt = Date.now() - 1000; });
  const longAgo = hiring[0]; longAgo.expiresAt = Date.now() - 31 * DAY; // long over: deleted at start
  stored.posts.push({ ...gone, id: 'oldrejected', status: 'rejected', title: 'Old rejected post', updatedAt: Date.now() - 31 * DAY });
  fs.writeFileSync(file, JSON.stringify(stored));
  const srv2 = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-kirat' }, stdio: ['ignore', 'pipe', 'pipe'] });
  srv2.stdout.on('data', (d) => logs += d); srv2.stderr.on('data', (d) => logs += d);
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((res) => setTimeout(res, 100)); } }
  const t2 = (await j('POST', '/api/admin/login', { password: 'testpw-kirat' })).j.token;
  r = await j('GET', '/api/kirat/posts?tab=jobs'); ok(r.j.total === 0, 'job posts whose 45 days are over are not public (even one that is only just over)');
  r = await j('GET', `/api/kirat/posts/${aged.id}`); ok(r.s === 404, 'an expired post cannot be opened by its address');
  r = await j('GET', '/api/kirat/posts?tab=requests'); ok(r.j.total === 1, 'a request does not expire');
  r = await j('GET', '/api/admin/kirat?status=expired', null, t2); ok(r.j.items.length === 2 && r.j.items.some((x) => x.id === aged.id) && r.j.items.every((x) => x.expired === true) && r.j.counts.expired === 2, 'admin: expired posts are listed as expired');
  r = await j('GET', '/api/admin/kirat?status=all', null, t2);
  ok(!r.j.items.some((x) => x.id === longAgo.id || x.id === 'oldrejected'), 'a rejected post, and a job post 30 days after it ended, are deleted for good when the server starts');
  r = await j('POST', `/api/admin/kirat/${aged.id}/approve`, null, t2); ok(r.s === 200 && (await j('GET', `/api/kirat/posts/${aged.id}`)).s === 200, 'admin: approving an expired job post again renews it for 45 days');

  // Dashboard and Feature check
  const page = await (await fetch(base + '/admin')).text();
  ok(page.includes('id="navKirat"') && page.includes('function showKirat') && page.includes('/admin/kirat') && page.includes('feat_kirat'), 'the dashboard has the Kirat page and its switch');
  const prev = fs.readFileSync(path.join(__dirname, 'adminpreview.js'), 'utf8');
  ok(prev.includes("flag: 'feat_kirat'"), 'Feature check has a row for Kirat');

  // Rate limits (per address): submit 5 an hour, report 15 an hour
  let limited = false;
  for (let i = 0; i < K.SUBMIT_PER_HOUR + 2 && !limited; i++) { const x = await j('POST', '/api/kirat/posts', post({ title: 'Rate limit test ' + i })); limited = x.s === 429; }
  ok(limited && /try again/i.test((await j('POST', '/api/kirat/posts', post({ title: 'Rate limit test again' }))).j.error), 'POST /api/kirat/posts is rate limited per address');
  const pubId = (await j('GET', '/api/kirat/posts?tab=requests')).j.items[0].id;
  let rl = false; let n = 0;
  for (let i = 0; i < K.REPORT_PER_HOUR + 3 && !rl; i++) { n++; const x = await j('POST', `/api/kirat/posts/${pubId}/report`, { reason: 'other', note: 'again ' + i }); rl = x.s === 429; }
  ok(rl && n <= K.REPORT_PER_HOUR + 1, 'reports are rate limited per address');

  // Nothing typed is logged
  ok(!/Harjit|Singh Sweets|testpw|555 0123|sweets@example/.test(logs), 'the server log holds no posts, contacts or passwords');

  srv2.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\nkirat: all passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
