// Kirat extra tabs (backend/kirat.js): Seva, Satsang and Ardas posts. Same switch, approval, reports, rate limits and escaping.
// Run: node kirat-extra.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const K = require('./kirat');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throws = (fn) => { try { fn(); return null; } catch (e) { return e; } };
const DAY = 24 * 3600 * 1000, HOUR = 3600 * 1000;
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);
const inDays = (n) => isoDay(Date.now() + n * DAY);

const ardas = (over = {}) => ({ type: 'ardas-request', title: 'Ardas for my mother', description: 'Please join in an ardas for my mother, who is in hospital.', firstName: 'Harpreet', anonymous: false, consent: true, ...over });
const satsang = (over = {}) => ({ type: 'satsang', title: 'Weekly satsang', description: 'Kirtan and katha, langar after.', venue: 'Gurdwara hall, 12 Main Road', startsOn: inDays(10), startTime: '18:30', city: 'Surrey', country: 'Canada', contactName: 'Sevadar', phone: '+1 604 555 0123', consent: true, ...over });
const seva = (over = {}) => ({ type: 'seva-offer', title: 'Can drive people to the gurdwara', description: 'Free lifts on Sundays, car seats for two.', category: 'driving', city: 'Surrey', country: 'Canada', whatsapp: '+1 604 555 0199', consent: true, ...over });

// ---------- the rules, no server ----------
{
  const a = K.cleanPost(ardas({ phone: '+1 604 555 0123', email: 'x@y.co', city: 'Surrey', category: 'food', contactName: 'Harpreet Singh', ip: '1.2.3.4' }));
  ok(Object.keys(a).sort().join() === 'anonymous,description,firstName,title,type' && a.firstName === 'Harpreet' && a.anonymous === false, 'ardas: only title, words, first name and the anonymous flag are kept (no contact, place or category)');
  const an = K.cleanPost(ardas({ anonymous: true, firstName: 'Harpreet' }));
  ok(an.anonymous === true && an.firstName === '', 'ardas: posted anonymously, the name is not kept at all');
  ok(K.cleanPost(ardas({ anonymous: true, firstName: undefined })).firstName === '', 'ardas: anonymous needs no name');
  ok(throws(() => K.cleanPost(ardas({ firstName: '' }))).field === 'firstName' && throws(() => K.cleanPost(ardas({ firstName: undefined }))).field === 'firstName', 'ardas: a name is needed unless anonymous');
  for (const bad of ['Harpreet Kaur', 'Har3', 'Har@preet', '<b>Har</b> x', 'H', '-Harpreet', 'x'.repeat(31)]) ok(throws(() => K.cleanPost(ardas({ firstName: bad }))).field === 'firstName', `ardas: "${bad}" is not a first name`);
  ok(K.cleanPost(ardas({ firstName: 'ਗੁਰਚਿੱਤ' })).firstName === 'ਗੁਰਚਿੱਤ' && K.cleanPost(ardas({ firstName: "Amar-jeet" })).firstName === 'Amar-jeet', 'ardas: a Gurmukhi or hyphenated first name is fine');
  ok(throws(() => K.cleanPost(ardas({ anonymous: 'yes' }))).field === 'anonymous', 'ardas: the anonymous flag must be true or false');
  ok(throws(() => K.cleanPost(ardas({ description: 'Call me on 604 555 0123 please for the ardas' }))).field === 'description' && throws(() => K.cleanPost(ardas({ title: 'Mail me a@b.co' }))).field === 'description', 'ardas: phone numbers and email addresses in the words are refused');
  ok(throws(() => K.cleanPost(ardas({ consent: false }))).field === 'consent' && K.cleanPost(ardas({ consent: undefined }), { requireConsent: false }).title.length > 0, 'ardas: the consent box is needed (not again for an admin edit)');
  ok(throws(() => K.cleanPost(ardas({ title: 'ab' }))).field === 'title' && throws(() => K.cleanPost(ardas({ description: 'short' }))).field === 'description' && throws(() => K.cleanPost(ardas({ description: 'x'.repeat(1501) }))).field === 'description', 'ardas: the same title and description limits');
  ok(!/[<>]/.test(JSON.stringify(K.cleanPost(ardas({ title: 'Ardas <script>x</script> now', description: 'For <b>my</b> family, please join in.' })))), 'ardas: markup is removed');

  const s = K.cleanPost(satsang());
  ok(Object.keys(s).sort().join() === 'city,contactName,country,description,email,phone,startTime,startsOn,title,type,venue,whatsapp', 'satsang: its own fields (venue, date, time, place, contact), no category');
  ok(throws(() => K.cleanPost(satsang({ startsOn: '' }))).field === 'startsOn' && throws(() => K.cleanPost(satsang({ startsOn: '2027-02-30' }))).field === 'startsOn' && throws(() => K.cleanPost(satsang({ startsOn: '15/01/2027' }))).field === 'startsOn' && throws(() => K.cleanPost(satsang({ startsOn: 5 }))).field === 'startsOn', 'satsang: a real date is needed');
  ok(throws(() => K.cleanPost(satsang({ startsOn: inDays(-5) }))).field === 'startsOn' && K.cleanPost(satsang({ startsOn: inDays(0) })).startsOn === inDays(0), 'satsang: a new one cannot be in the past; today is fine');
  ok(throws(() => K.cleanPost(satsang({ startsOn: inDays(400) }))).field === 'startsOn', 'satsang: not more than a year ahead');
  ok(K.cleanPost(satsang({ startsOn: inDays(-5) }), { requireConsent: false }).startsOn === inDays(-5), 'satsang: the admin may set any real date when editing');
  ok(throws(() => K.cleanPost(satsang({ startTime: '25:00' }))).field === 'startTime' && throws(() => K.cleanPost(satsang({ startTime: '6pm' }))).field === 'startTime' && K.cleanPost(satsang({ startTime: '' })).startTime === '', 'satsang: the time is HH:MM on a 24-hour clock, or empty');
  ok(throws(() => K.cleanPost(satsang({ venue: '' }))).field === 'venue' && throws(() => K.cleanPost(satsang({ venue: 'v'.repeat(121) }))).field === 'venue', 'satsang: the venue is needed, at most 120');
  ok(throws(() => K.cleanPost(satsang({ phone: '', whatsapp: '', email: '' }))).field === 'phone' && throws(() => K.cleanPost(satsang({ city: '' }))).field === 'city' && throws(() => K.cleanPost(satsang({ consent: false }))).field === 'consent', 'satsang: contact, place and consent are needed like any other post');

  const v = K.cleanPost(seva());
  ok(Object.keys(v).sort().join() === 'category,city,contactName,country,description,email,phone,title,type,whatsapp' && v.category === 'driving', 'seva: the same fields as a work post, with the seva categories');
  ok(throws(() => K.cleanPost(seva({ category: 'food' }))).field === 'category' && throws(() => K.cleanPost(seva({ category: '' }))).field === 'category', 'seva: a work category is not a seva category');
  ok(throws(() => K.cleanPost({ type: 'hiring', title: 'Cook needed', description: 'Weekend cook wanted.', category: 'driving', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0123', consent: true })).field === 'category', 'a job cannot use a seva category');
  ok(K.cleanPost(seva({ type: 'seva-request', category: 'other' })).type === 'seva-request', 'seva needed is a kind of its own');

  // time
  const now = Date.UTC(2027, 0, 10, 12);
  ok(K.expiryFor('seva-offer', now) === now + 45 * DAY && K.expiryFor('seva-request', now) === now + 45 * DAY && K.expiryFor('ardas-request', now) === now + 45 * DAY, 'seva and ardas posts end 45 days after approval');
  ok(K.expiryFor('satsang', now, { startsOn: '2027-01-15' }) === Date.UTC(2027, 0, 15) + 36 * HOUR && K.expiryFor('satsang', now, { startsOn: '2027-01-15' }) > Date.UTC(2027, 0, 16), 'a satsang ends after its day, in every time zone');
  ok(K.expiryFor('hiring', now) === now + 45 * DAY && K.expiryFor('business', now) === 0 && K.expiryFor('request', now) === 0, 'the older kinds keep their rules');
  const mk = (over) => ({ id: 'x', status: 'approved', type: 'satsang', title: 'T', description: 'D', startsOn: '2027-01-15', startTime: '18:00', venue: 'Hall', city: 'Surrey', country: 'Canada', contactName: '', phone: '+1 604 555 0123', whatsapp: '', email: '', approvedAt: now - DAY, expiresAt: Date.UTC(2027, 0, 15) + 36 * HOUR, createdAt: now - 2 * DAY, updatedAt: now - DAY, ...over });
  ok(K.isVisible(mk(), now) && !K.isVisible(mk(), Date.UTC(2027, 0, 16, 12)) && K.isExpired(mk(), Date.UTC(2027, 0, 17)), 'a satsang is public until its date has passed, then it is ended');
  ok(!K.isVisible(mk({ status: 'pending' }), now) && !K.isVisible(mk({ status: 'rejected' }), now), 'a pending or rejected satsang is never public');

  // what the public sees
  const pa = K.publicPost({ id: 'a', type: 'ardas-request', title: 'T <b>x</b>', description: 'D', firstName: 'Harpreet', anonymous: false, phone: '+1 604 555 0123', email: 'a@b.co', city: 'Surrey', contactName: 'Harpreet Singh', approvedAt: 5, expiresAt: 9, status: 'approved', ip: '9.9.9.9' });
  ok(Object.keys(pa).sort().join() === 'anonymous,description,expiresAt,firstName,id,postedAt,tab,title,type' && pa.firstName === 'Harpreet' && pa.tab === 'ardas' && pa.title === 'T x' && !/555|a@b|Surrey|Singh|9\.9\.9\.9/.test(JSON.stringify(pa)), 'public ardas: first name only; no contact, place, surname or address even if the file holds them');
  const pn = K.publicPost({ id: 'a', type: 'ardas-request', title: 'T', description: 'D', firstName: 'Harpreet', anonymous: true, approvedAt: 5, expiresAt: 9 });
  ok(pn.firstName === '' && pn.anonymous === true && !JSON.stringify(pn).includes('Harpreet'), 'public ardas: an anonymous request never shows its name, even if one is in the file');
  const ps = K.publicPost(mk());
  ok(Object.keys(ps).sort().join() === 'city,contactName,country,description,email,expiresAt,id,phone,postedAt,startTime,startsOn,tab,title,type,venue,whatsapp' && ps.tab === 'satsang', 'public satsang: its published fields only');
  const pv = K.publicPost(mk({ type: 'seva-offer', category: 'driving' }));
  ok(Object.keys(pv).sort().join() === 'category,city,contactName,country,description,email,expiresAt,id,phone,postedAt,tab,title,type,whatsapp' && pv.tab === 'seva', 'public seva: the same fields as a work post');

  // lists and search
  const list = [mk({ id: 'late', startsOn: '2027-03-01', approvedAt: 9 }), mk({ id: 'soon', startsOn: '2027-01-20', approvedAt: 1 }), mk({ id: 'same-day-later', startsOn: '2027-01-20', startTime: '19:00', approvedAt: 2 }),
    mk({ id: 'over', startsOn: '2027-01-01', expiresAt: now - 1 }), mk({ id: 'pend', status: 'pending' }),
    mk({ id: 'ar', type: 'ardas-request', startsOn: undefined, city: '', firstName: 'Harpreet', anonymous: false, expiresAt: now + DAY, approvedAt: 3 }), mk({ id: 'ar2', type: 'ardas-request', city: '', firstName: 'Amar', anonymous: true, expiresAt: now + DAY, approvedAt: 8 }),
    mk({ id: 'sv', type: 'seva-offer', category: 'driving', startsOn: undefined, expiresAt: now + DAY, title: 'Lifts' })];
  ok(K.listPosts(list, { tab: 'satsang' }, now).map((p) => p.id).join() === 'soon,same-day-later,late', 'satsang list: only live ones, the soonest date first');
  ok(K.listPosts(list, { tab: 'ardas' }, now).map((p) => p.id).join() === 'ar2,ar' && K.listPosts(list, { tab: 'seva' }, now).map((p) => p.id).join() === 'sv', 'ardas and seva tabs');
  ok(K.listPosts(list, { tab: 'ardas', q: 'harpreet' }, now).map((p) => p.id).join() === 'ar' && K.listPosts(list, { tab: 'ardas', q: 'amar' }, now).length === 0, 'search finds a first name but never an anonymous one');
  ok(K.listPosts(list, { tab: 'seva', category: 'driving' }, now).length === 1 && K.listPosts(list, { q: 'hall' }, now).length > 0, 'seva category filter, and venue search');
  ok(K.citiesOf(list, 'ardas', now).length === 0, 'ardas has no cities');
}

// ---------- the endpoints ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kirat-extra-'));
const port = pickPort(6300, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-extra' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text };
};

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t = (await j('POST', '/api/admin/login', { password: 'testpw-extra' })).j.token;
  let r = await j('GET', '/api/kirat');
  ok(r.s === 200 && r.j.tabs.map((x) => x.id).join() === 'jobs,business,requests,seva,satsang,ardas' && r.j.types.some((x) => x.id === 'ardas-request') && r.j.sevaCategories.length === K.SEVA_CATEGORIES.length, 'GET /api/kirat lists the new tabs, kinds and seva categories');
  r = await j('GET', '/api/kirat/posts?tab=ardas'); ok(r.s === 200 && r.j.total === 0 && r.j.items.length === 0, 'the new tabs start empty (nothing made up)');
  r = await j('GET', '/api/kirat/posts?category=driving'); ok(r.s === 200, 'a seva category is a valid filter');

  // sending
  r = await j('POST', '/api/kirat/posts', ardas({ description: 'Call me on 604 555 0123 for the ardas' })); ok(r.s === 400 && r.j.field === 'description', 'ardas with a phone number in it: 400 with its field');
  r = await j('POST', '/api/kirat/posts', ardas({ firstName: 'Harpreet Kaur' })); ok(r.s === 400 && r.j.field === 'firstName', 'ardas with a surname: 400');
  r = await j('POST', '/api/kirat/posts', satsang({ startsOn: inDays(-3) })); ok(r.s === 400 && r.j.field === 'startsOn', 'a satsang in the past: 400');
  r = await j('POST', '/api/kirat/posts', seva({ category: 'food' })); ok(r.s === 400 && r.j.field === 'category', 'seva with a work category: 400');
  r = await j('POST', '/api/kirat/posts', ardas({ description: 'For <b>my</b> mother, please join in an ardas <script>alert(1)</script>' })); ok(r.s === 201 && /approved/.test(r.j.message), 'a named ardas request is stored, waiting for approval');
  r = await j('POST', '/api/kirat/posts', ardas({ description: 'For <b>my</b> mother, please join in an ardas <script>alert(1)</script>' })); ok(r.s === 409, 'a request with the same words is not stored twice');
  r = await j('POST', '/api/kirat/posts', ardas({ title: 'Ardas for a new job', description: 'Please say an ardas for my interview next week.', anonymous: true, firstName: 'Harpreet' })); ok(r.s === 201, 'an anonymous ardas request');
  r = await j('POST', '/api/kirat/posts', satsang()); ok(r.s === 201, 'a satsang announcement');
  r = await j('POST', '/api/kirat/posts', seva()); ok(r.s === 201, 'seva offered');
  r = await j('POST', '/api/kirat/posts', seva({ type: 'seva-request', title: 'Need help moving the langar tables', description: 'Two people for an hour on Saturday.', category: 'repairs' })); ok(r.s === 201, 'seva needed');

  // nothing public yet
  for (const tab of ['ardas', 'satsang', 'seva']) { r = await j('GET', '/api/kirat/posts?tab=' + tab); ok(r.j.total === 0, `${tab}: nothing is public before approval`); }
  r = await j('GET', '/api/kirat/posts?q=mother'); ok(r.j.total === 0, 'a pending ardas request is not found by search');
  r = await j('GET', '/api/admin/kirat?status=pending', null, t);
  ok(r.s === 200 && r.j.items.length === 5 && r.j.counts.pending === 5 && !/[<>]/.test(JSON.stringify(r.j.items)) && Array.isArray(r.j.sevaCategories), 'admin: five posts wait, stored as plain text');
  const by = (type) => r.j.items.find((x) => x.type === type && (type !== 'ardas-request' || !x.anonymous));
  const named = by('ardas-request'), anon = r.j.items.find((x) => x.anonymous === true), sat = by('satsang'), offer = by('seva-offer'), need = by('seva-request');
  ok(named.firstName === 'Harpreet' && anon.firstName === '' && !('phone' in named) && !('city' in named) && !('category' in named) && !JSON.stringify(r.j.items).match(/127\.0\.0\.1|::1/), 'stored: an ardas request holds no contact, place, category or address; the anonymous one holds no name');
  r = await j('POST', `/api/kirat/posts/${named.id}/report`, { reason: 'spam' }); ok(r.s === 404, 'a pending ardas request cannot be reported');

  // approve
  r = await j('POST', `/api/admin/kirat/${named.id}/approve`, { _seen: 1 }, t); ok(r.s === 409, 'a post changed since the dashboard showed it is not approved unread');
  r = await j('POST', `/api/admin/kirat/${named.id}/approve`, null, t);
  ok(r.s === 200 && Math.abs(r.j.expiresAt - r.j.approvedAt - 45 * DAY) < 1000, 'approve ardas: public for 45 days');
  for (const x of [anon, offer, need]) await j('POST', `/api/admin/kirat/${x.id}/approve`, null, t);
  r = await j('POST', `/api/admin/kirat/${sat.id}/approve`, null, t);
  const [y, m, d] = sat.startsOn.split('-').map(Number);
  ok(r.s === 200 && r.j.expiresAt === Date.UTC(y, m - 1, d) + 36 * HOUR, 'approve satsang: it ends after its date');

  // Without the two times: a clock can hold the 555 of the phone number looked for here (29 December 2026, 14:36 UTC, did).
  // And without the id, which is random letters and numbers: one in some thirty runs held 555 too (31 December 2026).
  const noTimes = (text) => text.replace(/"(postedAt|expiresAt)":\d+/g, '').replace(/"id":"[0-9a-f-]+"/g, '');
  r = await j('GET', '/api/kirat/posts?tab=ardas');
  ok(r.j.total === 2 && r.j.items.every((x) => Object.keys(x).sort().join() === 'anonymous,description,expiresAt,firstName,id,postedAt,tab,title,type'), 'public ardas: only the published fields');
  ok(r.j.items.find((x) => x.anonymous).firstName === '' && r.j.items.find((x) => !x.anonymous).firstName === 'Harpreet' && !/<|>|555|Surrey|Singh/.test(noTimes(r.text)) && !r.text.includes('alert(1)<'), 'public ardas: first name or none, no markup, nothing else about the person');
  r = await j('GET', '/api/kirat/posts?tab=satsang'); ok(r.j.total === 1 && r.j.items[0].venue === 'Gurdwara hall, 12 Main Road' && r.j.items[0].startTime === '18:30' && !('phone' in r.j.items[0]) && (await j('GET', `/api/kirat/posts/${r.j.items[0].id}`)).j.phone === '+1 604 555 0123', 'public satsang: venue, date and time in the list, and the contact it was given on the post itself');
  r = await j('GET', '/api/kirat/posts?tab=seva'); ok(r.j.total === 2, 'public seva: offered and needed');
  r = await j('GET', '/api/kirat/posts?tab=seva&type=seva-request'); ok(r.j.total === 1 && r.j.items[0].category === 'repairs', 'seva: filter by kind');
  r = await j('GET', '/api/kirat/posts?tab=seva&category=driving'); ok(r.j.total === 1 && r.j.items[0].title.startsWith('Can drive'), 'seva: filter by category');
  r = await j('GET', '/api/kirat/posts?tab=ardas&q=harpreet'); ok(r.j.total === 1, 'search by first name');
  r = await j('GET', '/api/kirat/posts?tab=jobs'); ok(r.j.total === 0, 'the new posts do not appear under Jobs');

  // reports
  const shown = (await j('GET', '/api/kirat/posts?tab=ardas')).j.items[0];
  r = await j('POST', `/api/kirat/posts/${shown.id}/report`, { reason: 'offensive', note: 'Not a real request <b>x</b>' }); ok(r.s === 201, 'an ardas request can be reported');
  r = await j('GET', '/api/admin/kirat?status=reported', null, t); ok(r.j.items.length === 1 && r.j.items[0].reports[0].note === 'Not a real request x' && r.j.items[0].type === 'ardas-request', 'admin: the report shows with the post');
  r = await j('POST', `/api/kirat/posts/${sat.id}/report`, { reason: 'wrong' }); ok(r.s === 201, 'a satsang can be reported');

  // admin edits: dates
  r = await j('PUT', `/api/admin/kirat/${sat.id}`, { startsOn: inDays(-2) }, t);
  ok(r.s === 200 && r.j.expired === true && (await j('GET', `/api/kirat/posts/${sat.id}`)).s === 404, 'admin: moving a satsang to a past date ends it (no longer public)');
  r = await j('POST', `/api/admin/kirat/${sat.id}/approve`, null, t); ok(r.s === 400 && r.j.field === 'startsOn', 'admin: a satsang whose date has passed cannot be approved again');
  r = await j('PUT', `/api/admin/kirat/${sat.id}`, { startsOn: inDays(20) }, t);
  ok(r.s === 200 && !r.j.expired && (await j('GET', `/api/kirat/posts/${sat.id}`)).s === 200, 'admin: a new date makes it public again');
  r = await j('PUT', `/api/admin/kirat/${sat.id}`, { startsOn: '2027-13-40' }, t); ok(r.s === 400 && r.j.field === 'startsOn', 'admin edit: the date rules still apply');
  r = await j('PUT', `/api/admin/kirat/${named.id}`, { firstName: 'Harpreet Kaur' }, t); ok(r.s === 400 && r.j.field === 'firstName', 'admin edit: an ardas request still shows a first name only');
  r = await j('PUT', `/api/admin/kirat/${named.id}`, { anonymous: true }, t);
  ok(r.s === 200 && r.j.firstName === '' && (await j('GET', `/api/kirat/posts/${named.id}`)).j.firstName === '', 'admin: making a request anonymous removes the name');
  r = await j('PUT', `/api/admin/kirat/${named.id}`, { type: 'hiring' }, t); ok(r.s === 400, 'admin: an ardas request cannot become a job without a place, category and contact');
  r = await j('POST', `/api/admin/kirat/${anon.id}/reject`, { reason: 'Not suitable' }, t);
  ok(r.s === 200 && (await j('GET', `/api/kirat/posts/${anon.id}`)).s === 404, 'admin: reject takes an ardas request down');

  // limits: five stored posts an hour per address
  r = await j('POST', '/api/kirat/posts', seva({ title: 'One more offer of seva' })); ok(r.s === 429 && /try again/i.test(r.j.error), 'the new kinds share the same rate limit');

  const page = await (await fetch(base + '/admin')).text();
  ok(page.includes("['startsOn'") && page.includes("['firstName'") && page.includes("['venue'") && page.includes('d.sevaCategories') && page.includes('ki-anonymous'), 'the dashboard edit dialog has the date, venue and first name fields');
  ok(!/Harpreet|testpw|555 0123|Gurdwara hall/.test(logs), 'the server log holds no posts, names or contacts');

  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\nkirat extra tabs: all passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
