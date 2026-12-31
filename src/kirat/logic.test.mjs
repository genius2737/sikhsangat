// Tests for Kirat on the app side (src/kirat/logic.ts and its screens). Run: npm run test:kirat (part of backend npm test).
// The backend rules are tested in backend/kirat.test.js; here the app must agree with them.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from './logic.ts';
import { CHROME_TEXT } from '../chrome/strings.ts';

const require = createRequire(import.meta.url);
const B = require('../../backend/kirat.js');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const draft = (over = {}) => ({ ...L.emptyDraft('hiring'), title: 'Cook needed', description: 'Part time cook for weekends.', category: 'food', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0123', consent: true, ...over });

test('the name is Kirat Kamai, the honest work of Gurbani, with the subtitle', () => {
  assert.deepEqual([...L.NAME_GURMUKHI].map((c) => c.codePointAt(0)), [0x0a15, 0x0a3f, 0x0a30, 0x0a24, 0x20, 0x0a15, 0x0a2e, 0x0a3e, 0x0a08]);
  assert.equal(L.NAME, 'Kirat Kamai');
  assert.equal(L.SUBTITLE, 'Jobs, Businesses, Services');
});

test('tabs, types, categories, reasons and limits are the same as the backend', () => {
  assert.deepEqual(L.TABS.map((x) => [x.id, x.label]), B.TABS.map((x) => [x.id, x.label]));
  assert.deepEqual(L.TYPES.map((x) => [x.id, x.tab, x.label, x.pick]), B.TYPES.map((x) => [x.id, x.tab, x.label, x.pick]));
  assert.deepEqual(L.CATEGORIES.map((x) => [x.id, x.label]), B.CATEGORIES.map((x) => [x.id, x.label]));
  assert.deepEqual(L.REASONS.map((x) => [x.id, x.label]), B.REASONS.map((x) => [x.id, x.label]));
  for (const k of Object.keys(L.LIMITS)) assert.equal(L.LIMITS[k], B.LIMITS[k], k);
  assert.equal(L.JOB_DAYS, B.JOB_DAYS);
  assert.deepEqual(L.SEVA_CATEGORIES.map((x) => [x.id, x.label]), B.SEVA_CATEGORIES.map((x) => [x.id, x.label]));
  assert.deepEqual(L.TABS.map((x) => x.label), ['Jobs', 'Businesses and Services', 'Requests', 'Seva', 'Satsang', 'Ardas']);
});

const inDays = (n) => L.dateText(Date.now() + n * 24 * 3600 * 1000);
const ardasDraft = (over = {}) => ({ ...L.emptyDraft('ardas-request'), title: 'Ardas for my mother', description: 'Please join in an ardas for my mother.', firstName: 'Harpreet', consent: true, ...over });
const satsangDraft = (over = {}) => ({ ...L.emptyDraft('satsang'), title: 'Weekly satsang', description: 'Kirtan and katha, langar after.', venue: 'Gurdwara hall', startsOn: inDays(10), startTime: '18:30', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0123', consent: true, ...over });
const sevaDraft = (over = {}) => ({ ...L.emptyDraft('seva-offer'), title: 'Lifts on Sundays', description: 'Free lifts to the gurdwara.', category: 'driving', city: 'Surrey', country: 'Canada', whatsapp: '+1 604 555 0199', consent: true, ...over });

test('seva, satsang and ardas: good drafts pass both checks, and the payloads hold only their own fields', () => {
  for (const d of [ardasDraft(), ardasDraft({ anonymous: true, firstName: '' }), satsangDraft(), satsangDraft({ startTime: '' }), sevaDraft(), sevaDraft({ type: 'seva-request', category: 'other' })]) {
    assert.equal(L.draftError(d), null, JSON.stringify(d));
    assert.doesNotThrow(() => B.cleanPost(L.buildPayload(d)), JSON.stringify(d));
  }
  assert.deepEqual(Object.keys(L.buildPayload(ardasDraft())).sort(), ['anonymous', 'consent', 'description', 'firstName', 'title', 'type']);
  assert.deepEqual(Object.keys(L.buildPayload(satsangDraft())).sort(), ['city', 'consent', 'contactName', 'country', 'description', 'email', 'phone', 'startTime', 'startsOn', 'title', 'type', 'venue', 'whatsapp']);
  assert.deepEqual(Object.keys(L.buildPayload(sevaDraft())).sort(), ['category', 'city', 'consent', 'contactName', 'country', 'description', 'email', 'phone', 'title', 'type', 'whatsapp']);
  assert.equal(L.buildPayload(ardasDraft({ anonymous: true, firstName: 'Harpreet' })).firstName, '', 'an anonymous request sends no name');
  assert.ok(!('phone' in L.buildPayload(ardasDraft({ phone: '+1 604 555 0123' }))), 'an ardas request sends no contact');
});

test('the app and the backend refuse the same seva, satsang and ardas drafts, naming the same field', () => {
  const cases = [
    ardasDraft({ firstName: '' }), ardasDraft({ firstName: 'Harpreet Kaur' }), ardasDraft({ firstName: 'Har3' }), ardasDraft({ firstName: 'H' }), ardasDraft({ firstName: 'x'.repeat(31) }),
    ardasDraft({ description: 'Call me on 604 555 0123 please for the ardas' }), ardasDraft({ title: 'Mail a@b.co about it' }), ardasDraft({ consent: false }), ardasDraft({ title: 'ab' }), ardasDraft({ description: 'short' }),
    satsangDraft({ venue: '' }), satsangDraft({ venue: 'v'.repeat(121) }), satsangDraft({ startsOn: '' }), satsangDraft({ startsOn: '2027-02-30' }), satsangDraft({ startsOn: '15/01/2027' }), satsangDraft({ startsOn: inDays(-5) }), satsangDraft({ startsOn: inDays(400) }),
    satsangDraft({ startTime: '25:00' }), satsangDraft({ startTime: '6pm' }), satsangDraft({ city: '' }), satsangDraft({ phone: '' }), satsangDraft({ consent: false }),
    sevaDraft({ category: '' }), sevaDraft({ category: 'food' }), sevaDraft({ whatsapp: '', phone: '', email: '' }), sevaDraft({ consent: false }),
    { ...L.emptyDraft('hiring'), title: 'Cook needed', description: 'Weekend cook wanted.', category: 'driving', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0123', consent: true },
  ];
  for (const c of cases) {
    const a = L.draftError(c);
    let b = null; try { B.cleanPost({ ...c }); } catch (e) { b = e.field; }
    assert.ok(a, `the app accepted ${JSON.stringify(c)}`);
    assert.ok(b, `the backend accepted ${JSON.stringify(c)}`);
    assert.equal(a.field, b, `field for ${JSON.stringify(c)}`);
    assert.ok(a.msg.length > 10 && !/undefined|\[object/.test(a.msg), `message for ${JSON.stringify(c)}`);
  }
  assert.equal(L.draftError(satsangDraft({ startsOn: inDays(0) })), null);
});

test('parsePost reads the new kinds: an anonymous request has no name; a satsang needs a real date', () => {
  const a = L.parsePost({ id: 'a1', type: 'ardas-request', title: 'Ardas', description: 'Please join', firstName: 'Harpreet', anonymous: true, postedAt: 1, expiresAt: 2 });
  assert.equal(a.firstName, ''); assert.equal(a.anonymous, true); assert.equal(L.whoText(a), 'Anonymous');
  const n = L.parsePost({ id: 'a2', type: 'ardas-request', title: 'Ardas', description: 'Please join', firstName: 'Harpreet', anonymous: false });
  assert.equal(L.whoText(n), 'Harpreet'); assert.equal(n.tab, 'ardas');
  assert.equal(L.parsePost({ id: 's1', type: 'satsang', title: 'Satsang', description: 'd', startsOn: 'soon' }), null);
  const s = L.parsePost({ id: 's1', type: 'satsang', title: 'Satsang', description: 'd', venue: 'Hall', startsOn: '2027-01-15', startTime: '18:30', city: 'Surrey', country: 'Canada' });
  assert.equal(L.satsangWhen(s), '15 January 2027, 18:30'); assert.equal(L.whoText(s), 'Hall · Surrey, Canada'); assert.equal(s.tab, 'satsang');
  assert.equal(L.whenText(s, Date.UTC(2027, 0, 15, 9)), 'Today · 15 January 2027, 18:30');
  assert.equal(L.whenText(s, Date.UTC(2027, 0, 14, 9)), 'Tomorrow · 15 January 2027, 18:30');
  const v = L.parsePost({ id: 'v1', type: 'seva-offer', title: 'Lifts', description: 'd', category: 'driving', city: 'Surrey', country: 'Canada' });
  assert.equal(L.categoryLabel('driving', v.type), 'Driving and lifts'); assert.equal(L.categoryLabel('driving', 'hiring'), '');
  assert.deepEqual(L.categoriesOfTab('satsang'), []); assert.deepEqual(L.categoriesOfTab('ardas'), []); assert.equal(L.categoriesOfTab('seva'), L.SEVA_CATEGORIES); assert.equal(L.categoriesOfTab('jobs'), L.CATEGORIES);
});

test('sharing an ardas request gives no contact, a satsang gives its date and venue', () => {
  const a = L.parsePost({ id: 'a1', type: 'ardas-request', title: 'Ardas for my mother', description: 'Please join.', firstName: 'Harpreet', phone: '+1 604 555 0123' });
  const m = L.shareMessage(a);
  assert.ok(m.startsWith('Ardas for my mother\nArdas request · Harpreet\n\nPlease join.') && !/604|Phone/.test(m));
  const s = L.parsePost({ id: 's1', type: 'satsang', title: 'Weekly satsang', description: 'Kirtan.', venue: 'Hall', startsOn: '2027-01-15', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0123' });
  assert.ok(L.shareMessage(s).includes('Satsang · 15 January 2027 · Hall · Surrey, Canada') && L.shareMessage(s).includes('Phone: +1 604 555 0123'));
});

test('a good draft passes the app check and the backend check; the payload is accepted as it is', () => {
  const d = draft();
  assert.equal(L.draftError(d), null);
  const p = L.buildPayload(d);
  assert.deepEqual(Object.keys(p).sort(), ['category', 'city', 'consent', 'contactName', 'country', 'description', 'email', 'phone', 'title', 'type', 'whatsapp']);
  assert.doesNotThrow(() => B.cleanPost(p));
});

test('the app and the backend refuse the same drafts, naming the same field', () => {
  const cases = [
    { type: 'x' }, { title: '' }, { title: 'ab' }, { title: 'x'.repeat(101) }, { description: '' }, { description: 'short' }, { description: 'x'.repeat(1501) },
    { category: '' }, { category: 'crypto' }, { city: '' }, { city: 'y'.repeat(61) }, { country: 'z' }, { country: '' },
    { contactName: 'n'.repeat(81) }, { phone: 'call me' }, { phone: '12345' }, { phone: '', whatsapp: 'abc' }, { phone: '', email: 'bad' }, { phone: '', whatsapp: '', email: '' }, { consent: false },
  ];
  for (const c of cases) {
    const a = L.draftError(draft(c));
    // The backend gets the draft as typed (the app's payload cuts over-long text, which the form never lets through).
    let b = null; try { B.cleanPost({ ...draft(c) }); } catch (e) { b = e.field; }
    assert.ok(a, `the app accepted ${JSON.stringify(c)}`);
    assert.ok(b, `the backend accepted ${JSON.stringify(c)}`);
    assert.equal(a.field, b, `field for ${JSON.stringify(c)}`);
    assert.ok(a.msg.length > 10 && !/undefined|\[object/.test(a.msg), `message for ${JSON.stringify(c)}`);
  }
});

test('a draft that is accepted by both: WhatsApp only, email only, Gurmukhi text', () => {
  for (const c of [{ phone: '', whatsapp: '+44 20 7946 0958' }, { phone: '', email: 'a@b.co' }, { title: 'ਰਸੋਈਆ ਚਾਹੀਦਾ ਹੈ', description: 'ਹਫ਼ਤੇ ਦੇ ਅੰਤ ਵਿੱਚ ਕੰਮ ਕਰਨ ਵਾਲਾ।' }]) {
    assert.equal(L.draftError(draft(c)), null);
    assert.doesNotThrow(() => B.cleanPost(L.buildPayload(draft(c))));
  }
});

test('plain text: markup and angle brackets are removed, line breaks kept', () => {
  assert.equal(L.plainText(' <b>Cook</b> <script>x</script>  wanted ', 100), 'Cook x wanted');
  assert.equal(L.plainText('a\r\n\r\n\r\n\r\nb', 100, true), 'a\n\nb');
  assert.equal(L.plainText({}, 10), '');
  assert.equal(L.plainText('ਸ'.repeat(5), 3), 'ਸਸਸ');
});

test('parsePost keeps a good post and drops a broken one; the text is plain', () => {
  const good = { id: 'ab12', type: 'service', title: 'Tailor <b>here</b>', description: 'Alterations', category: 'beauty', city: 'Delhi', country: 'India', phone: '+91 98765 43210', whatsapp: '', email: '', postedAt: 5, expiresAt: 0, status: 'approved', ip: '1.1.1.1' };
  const p = L.parsePost(good);
  assert.equal(p.title, 'Tailor here');
  assert.equal(p.tab, 'business');
  assert.ok(!('status' in p) && !('ip' in p));
  for (const bad of [null, 5, {}, { id: 'x' }, { id: 'x', type: 'nope', title: 't' }, { id: 'x', type: 'hiring', title: '' }, { id: '', type: 'hiring', title: 't' }]) assert.equal(L.parsePost(bad), null);
  const l = L.parseListing({ items: [good, { junk: 1 }], total: 7, cities: [{ name: 'Delhi', count: 2 }, { nope: 1 }] });
  assert.equal(l.items.length, 1); assert.equal(l.total, 7); assert.deepEqual(l.cities, [{ name: 'Delhi', count: 2 }]);
  assert.deepEqual(L.parseListing(null), { items: [], total: 0, cities: [], next: 0 });
  // Show more starts where the server's page ended, even when a post in it was dropped here as not well formed.
  assert.equal(l.next, 2);
  assert.equal(L.parseListing({ items: [good, { junk: 1 }], total: 45, offset: 20 }).next, 22);
  const index = read('app/kirat/index.tsx');
  assert.ok(/list\.next < list\.total/.test(index) && /load\(list\.next\)/.test(index) && !/load\(list\.items\.length\)/.test(index), 'Show more asks for the page after the one the server sent');
});

test('a satsang\'s day and time may be typed as people write them, and go to the server in its own form', () => {
  for (const v of ['15-01-2027', '15/1/2027', '15.01.2027', ' 15 1 2027 ', '2027-01-15']) assert.equal(L.dayTyped(v), '2027-01-15');
  for (const v of ['', 'soon', '15-01', '15-01-27']) assert.equal(L.dayTyped(v), v);
  assert.equal(L.dayShown('2027-01-15'), '15-01-2027'); assert.equal(L.dayShown(''), '');
  for (const [v, t] of [['6:30 pm', '18:30'], ['6.30PM', '18:30'], ['6pm', '18:00'], ['6 a.m.', '06:00'], ['12 am', '00:00'], ['12:15 pm', '12:15'], ['18:30', '18:30'], ['', '']]) assert.equal(L.timeTyped(v), t);
  for (const v of ['6:30', '13 pm', 'evening', '6:75 pm']) { assert.equal(L.timeTyped(v), v); assert.equal(L.draftError(L.asTyped(satsangDraft({ startTime: v }))).field, 'startTime'); }
  // In Punjabi and Hindi, with the word for the part of the day before or after, and in their own digits.
  for (const [v, t] of [['ਸ਼ਾਮ 6:30', '18:30'], ['ਸ਼ਾਮ 6:30', '18:30'], ['6:30 ਵਜੇ ਸ਼ਾਮ', '18:30'], ['ਸਵੇਰੇ ੫:੧੫', '05:15'], ['ਸਵੇਰੇ 10 ਵਜੇ', '10:00'], ['ਦੁਪਹਿਰ 12:30', '12:30'], ['ਰਾਤ 9', '21:00'],
    ['शाम 6:30', '18:30'], ['शाम ६:३० बजे', '18:30'], ['सुबह 5 बजे', '05:00'], ['दोपहर 1:15', '13:15'], ['रात 12', '00:00'], ['रात 2:30', '02:30']]) assert.equal(L.timeTyped(v), t, v);
  for (const v of ['ਸ਼ਾਮ', 'ਸ਼ਾਮ 11', 'दोपहर 8', 'शाम 18:30', 'ਸਵੇਰੇ ਸ਼ਾਮ 6']) assert.ok(L.draftError(L.asTyped(satsangDraft({ startTime: v })))?.field === 'startTime', v);
  assert.equal(L.dayTyped('੧੫-੦੧-੨੦੨੭'), '2027-01-15'); assert.equal(L.dayTyped('१५/१/२०२७'), '2027-01-15');
  // What the hint and the message give as an example is taken as it stands, in every language.
  for (const en of ['For example 6:30 pm.', 'Write the time with am or pm, for example 6:30 pm, or leave it empty.']) for (const s of [en, CHROME_TEXT[en].pa, CHROME_TEXT[en].hi]) {
    const eg = /(?:ਜਿਵੇਂ|जैसे|or example) ([^,।]*?)[.,।]/.exec(s)?.[1];
    assert.equal(L.timeTyped(eg), '18:30', s);
  }
  for (const [v, want] of [['6:30 pm', '15 January 2027, 18:30'], ['later', '15 January 2027'], ['', '15 January 2027']]) assert.equal(L.whenTyped(satsangDraft({ startsOn: '15-01-2027', startTime: v })), want);
  const iso = inDays(10), typed = satsangDraft({ startsOn: L.dayShown(iso), startTime: '6:30 pm' });
  assert.equal(L.draftError(L.asTyped(typed)), null);
  assert.deepEqual([L.buildPayload(L.asTyped(typed)).startsOn, L.buildPayload(L.asTyped(typed)).startTime], [iso, '18:30']);
  assert.equal(L.draftError(L.asTyped(satsangDraft({ startsOn: '31-02-2027' }))).field, 'startsOn');
  const post = read('app/kirat/post.tsx');
  assert.ok(/const ready = asTyped\(draft\), e = draftError\(ready\)/.test(post) && /buildPayload\(ready\)/.test(post), 'the form checks and sends that form');
});

test('a phone number typed with Punjabi or Hindi digits is the same number, and deleting the last post says so', () => {
  const d = satsangDraft({ startsOn: L.dayShown(inDays(10)), startTime: '', phone: '੯੮੭੬੫ ੪੩੨੧੦', whatsapp: '९८७६५४३२१०' });
  assert.equal(L.draftError(L.asTyped(d)), null);
  assert.deepEqual([L.buildPayload(L.asTyped(d)).phone, L.buildPayload(L.asTyped(d)).whatsapp], ['98765 43210', '9876543210']);
  assert.match(read('app/kirat/mine.tsx'), /body=\{note \? say\(note\.msg\) : TEXT\.mineEmpty\}/);
});

test('what the server answers about a photo has Punjabi and Hindi', () => {
  const src = read('backend/kirat.js'), said = [...src.matchAll(/(?:badPhoto\(|fieldError\('photos', |msg = )'([^']+)'/g)].map((m) => m[1]).concat([...src.matchAll(/\? '(That picture[^']+)' : '(That picture[^']+)'/g)].flatMap((m) => [m[1], m[2]]));
  assert.ok(said.length >= 6);
  for (const s of said) if (s !== 'The photos must be a list.') assert.ok(CHROME_TEXT[s]?.pa && CHROME_TEXT[s]?.hi, s); // that one is never met from the form
});

test('one post: Back to Kirat goes to Kirat, and a copy button answers in its own card', () => {
  const one = read('app/kirat/[id].tsx');
  assert.match(one, /dismissTo\('\/kirat' as never\)/); assert.doesNotMatch(one, /canGoBack/);
  assert.match(one, /\{answer\('video'\)\}/); assert.match(one, /\{answer\(r\.kind\)\}/);
});
test('changing a post shows its own waiting photos on the website too', () => {
  assert.match(read('app/kirat/post.tsx'), /ownPhoto\(API_URL, id, entry\.key\)/); assert.match(read('src/kirat/photos.ts'), /headers: \{ 'X-Kirat-Key': key \}/);
});

test('listPath builds the query the server reads', () => {
  assert.equal(L.listPath({ tab: 'jobs' }), '/api/kirat/posts?tab=jobs&limit=20');
  const u = new URL('http://x' + L.listPath({ tab: 'business', type: 'service', category: 'food', city: 'New Delhi', q: ' mithai ', offset: 20 }));
  assert.equal(u.searchParams.get('tab'), 'business'); assert.equal(u.searchParams.get('type'), 'service'); assert.equal(u.searchParams.get('category'), 'food');
  assert.equal(u.searchParams.get('city'), 'New Delhi'); assert.equal(u.searchParams.get('q'), 'mithai'); assert.equal(u.searchParams.get('offset'), '20');
  assert.ok(!new URL('http://x' + L.listPath({ tab: 'jobs', q: '   ' })).searchParams.has('q'));
});

test('time words: posted and ends', () => {
  const now = 10 * 24 * 3600 * 1000, day = 24 * 3600 * 1000;
  assert.equal(L.postedText(now - 1000, now), 'Posted today'); assert.equal(L.postedText(now - day, now), 'Posted yesterday'); assert.equal(L.postedText(now - 3 * day, now), 'Posted 3 days ago'); assert.equal(L.postedText(0, now), '');
  assert.equal(L.endsText(0, now), ''); assert.equal(L.endsText(now + 12 * day, now), 'Ends in 12 days'); assert.equal(L.endsText(now + day / 2, now), 'Ends tomorrow'); assert.equal(L.endsText(now - 5, now), 'Ends today');
});

test('contact rows: only what was given, each one copied (never opened in another app)', () => {
  assert.deepEqual(L.contactRows({ phone: '', whatsapp: '', email: '' }), []);
  const rows = L.contactRows({ phone: '+1 604 555 0123', whatsapp: '+1 604 555 0123', email: 'a@b.co' });
  assert.deepEqual(rows.map((r) => r.kind), ['phone', 'whatsapp', 'email']);
  assert.ok(rows.every((r) => /^Copy /.test(r.button) && r.done.length > 20));
});

test('sharing a post gives its words, with the contact the author agreed to show', () => {
  const p = L.parsePost({ id: 'a', type: 'hiring', title: 'Cook needed', description: 'Weekends.', category: 'food', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0123', postedAt: 1, expiresAt: 2 });
  const m = L.shareMessage(p);
  assert.ok(m.startsWith('Cook needed\nHiring · Food and catering · Surrey, Canada\n\nWeekends.'));
  assert.ok(m.includes('Phone: +1 604 555 0123') && m.endsWith('Shared from Kirat in Sangat Saathi'));
});

test('words for each empty tab are helpful and no post is made up', () => {
  for (const t of ['jobs', 'business', 'requests', 'seva', 'satsang', 'ardas']) assert.ok(L.TEXT.emptyFor(t).length > 40);
  assert.ok(/free/.test(L.TEXT.emptyFor('seva')) && /ardas/.test(L.TEXT.emptyFor('ardas')) && /satsang/.test(L.TEXT.emptyFor('satsang')));
  assert.ok(/hiring/.test(L.TEXT.emptyFor('jobs')) && /list yours/.test(L.TEXT.emptyFor('business')) && /ask for it/.test(L.TEXT.emptyFor('requests')));
  assert.equal(L.TEXT.count(1, 1), '1 post'); assert.equal(L.TEXT.count(5, 5), '5 posts'); assert.equal(L.TEXT.count(40, 20), 'Showing 20 of 40 posts');
});

test('Post to Kirat has a form for who is hiring and a form for who looks for work, the same in the app and on the server', () => {
  assert.deepEqual(L.FORMS, B.FORMS);
  assert.deepEqual(L.FORMS.map((f) => f.title).slice(0, 2), ['I am hiring', 'I am looking for work']);
  const kinds = L.FORMS.flatMap((f) => f.kinds.map((k) => k.id));
  assert.deepEqual([...kinds].sort(), L.TYPES.map((x) => x.id).sort(), 'every kind is in exactly one form: none is lost, none is in two');
  for (const x of L.TYPES) assert.ok(L.formOf(x.id).kinds.some((k) => k.id === x.id));
  assert.equal(L.formOf(L.OTHER_KIND).id, 'work', 'a kind the person named is a service');
  assert.deepEqual([L.firstKind('hiring'), L.firstKind('hiring', 'requests'), L.firstKind('work', 'jobs'), L.firstKind('work', 'business'), L.firstKind('work', 'satsang'), L.firstKind('sangat', 'satsang'), L.firstKind('sangat', 'ardas')], ['hiring', 'request', 'seeking', 'service', 'seeking', 'satsang', 'ardas-request']);
  for (const x of L.TYPES) assert.equal(!!L.TEXT.workHints[x.id], L.shapeOf(x.id) === 'work', x.id);
  const said = [...L.FORMS.flatMap((f) => [f.title, f.line, ...f.kinds.map((k) => k.label)]), ...Object.values(L.TEXT.workHints).flatMap((h) => [h.title, h.description]), L.TEXT.board, L.TEXT.lookingFor, L.TEXT.lookingForLine];
  for (const s of said) assert.ok(CHROME_TEXT[s]?.pa && CHROME_TEXT[s]?.hi, s);
});

// ---- the screens and where Kirat is wired in (source checks; no phone needed) ----
test('the screens exist, use TextBox (never TextInput), and nothing opens another app', () => {
  for (const f of ['app/kirat/index.tsx', 'app/kirat/[id].tsx', 'app/kirat/post.tsx']) {
    assert.ok(existsSync(join(ROOT, f)), f);
    const s = read(f);
    assert.ok(!/\bTextInput\b/.test(s), `${f} uses TextInput`);
    assert.ok(!/Linking|window\.open|Alert\.alert/.test(s), `${f} opens something outside`);
    assert.ok(!/\p{Emoji_Presentation}/u.test(s), `${f} has an emoji`);
    assert.ok(/on\('kirat'\)/.test(s), `${f} checks the switch`);
  }
  const post = read('app/kirat/post.tsx');
  assert.ok(/TextBox/.test(post) && /accessibilityLabel/.test(post) && /consent/.test(post));
  const detail = read('app/kirat/[id].tsx');
  assert.ok(/\/report/.test(detail) && /shareWords/.test(detail) && /Clipboard/.test(detail), 'the detail screen reports, shares and copies');
});

test('Kirat is on More (its own switch), in the layout and in the app config', () => {
  assert.ok(/'\/kirat': on\('kirat'\) && API_URL/.test(read('app/(tabs)/more.tsx')));
  assert.ok(read('src/more/sections.ts').includes("'/kirat'"));
  assert.ok(read('app/_layout.tsx').includes('name="kirat/index"'));
  assert.ok(/feat_kirat: 'on'/.test(read('src/content.tsx')));
  assert.ok(B.TYPES.length === 9);
});

test('no money anywhere: the words and screens have no donation, payment or booking, and no family directory', () => {
  const words = JSON.stringify(L.TEXT) + ['app/kirat/index.tsx', 'app/kirat/[id].tsx', 'app/kirat/post.tsx'].map(read).join('\n');
  for (const bad of [/\bdonate\b/i, /\bdonation (button|form)/i,/\bpay now\b/i, /\bcheckout\b/i, /\bbook (a|your|now)/i, /\bbooking (form|button)/i, /family (tree|directory)/i, /\bUPI\b/, /\bPayPal\b/i]) assert.ok(!bad.test(words), `found ${bad}`);
  assert.ok(/no money|not a place to ask for or send money/i.test(words));
  const post = read('app/kirat/post.tsx');
  assert.ok(/shape === 'ardas'/.test(post) && /anonymous/.test(post) && /startsOn/.test(post), 'the form has the ardas and satsang fields');
  assert.ok(/shape !== 'ardas' \? \(<>/.test(post), 'the contact block is only for kinds that have contact');
});

// ---- quality check (docs/KIRAT-QA.md) ----
test('the form says how long each kind stays, exactly as the server ends it (businesses were told 45 days)', () => {
  const now = Date.UTC(2027, 0, 1);
  for (const x of L.TYPES) {
    const ends = B.expiryFor(x.id, now, { startsOn: '2027-01-15' });
    const note = L.endsNoteFor(x.id);
    if (x.id === 'satsang') assert.equal(note, L.TEXT.endsWithDate);
    else if (ends === now + 45 * 24 * 3600 * 1000) assert.ok(/45 days/.test(note), x.id);
    else { assert.equal(ends, 0, x.id); assert.ok(!/45 days/.test(note) && /delete it in My posts/.test(note), x.id); }
  }
  const post = read('app/kirat/post.tsx');
  assert.ok(/endsNoteFor\(draft\.type\)/.test(post) && !/: TEXT\.endsIn45\}/.test(post), 'the form uses endsNoteFor, not one sentence for every kind');
});

test('the keys kept on the phone: only well-formed entries, newest first, at most 30, one per post', () => {
  const k = 'a'.repeat(48);
  const list = L.parseMineEntries([{ id: 'p1', key: k, title: '<b>T</b>', type: 'hiring', sentAt: 5 }, { id: 'p1', key: k }, { id: 'p2', key: 'short' }, { id: 'bad id!', key: k }, null, 'x', { id: 'p3', key: k, type: 'nope' }]);
  assert.deepEqual(list.map((e) => e.id), ['p1', 'p3']);
  assert.equal(list[0].title, 'T'); assert.equal(list[1].type, ''); assert.equal(list[1].sentAt, 0);
  assert.deepEqual(L.parseMineEntries({}), []);
  let many = [];
  for (let i = 0; i < 40; i++) many = L.addEntry(many, { id: 'p' + i, key: k, title: 't', type: 'hiring', sentAt: i });
  assert.equal(many.length, L.MINE_MAX); assert.equal(many[0].id, 'p39');
  assert.equal(L.addEntry(many, { ...many[5], title: 'again' })[0].title, 'again');
  assert.equal(L.addEntry(many, { ...many[5] }).length, L.MINE_MAX);
  assert.deepEqual(L.parseSent({ ok: true, id: 'ab12', ownerKey: k }), { id: 'ab12', key: k });
  assert.equal(L.parseSent({ ok: true }), null); assert.equal(L.parseSent({ id: 'ab12', ownerKey: 'nope' }), null); assert.equal(L.parseSent(null), null);
  assert.equal(L.MINE_MAX, 30);
});

test('My posts reads the server\'s answer: each state in words, a missing or broken post counts as gone', () => {
  const now = Date.now();
  const stored = { id: 'p1', type: 'business', title: 'Kaur Tailoring', description: 'Alterations and suits.', category: 'beauty', city: 'Brampton', country: 'Canada', contactName: 'Simran', phone: '+1 905 555 0147', whatsapp: '', email: '', status: 'approved', approvedAt: now, expiresAt: 0 };
  const items = L.parseMineReply({ items: [{ id: 'p1', state: 'public', post: B.publicPost(stored) }, { id: 'p2', state: 'gone' }, { id: 'p3', state: 'waiting', post: { junk: 1 } }, { id: 'p4', state: 'weird' }] }, ['p1', 'p2', 'p3', 'p4', 'p5']);
  assert.deepEqual(items.map((x) => [x.id, x.state]), [['p1', 'public'], ['p2', 'gone'], ['p3', 'gone']]);
  assert.equal(items[0].post.phone, '+1 905 555 0147');
  for (const s of ['waiting', 'public', 'ended', 'not-approved', 'gone']) { assert.ok(L.stateText(s).length > 3, s); assert.ok(L.TEXT.mineStateNote[s].length > 15, s); }
  // Changing a post: the form gets its words back, the consent box must be ticked again, and the server accepts it.
  const d = L.draftFromPost(items[0].post);
  assert.equal(d.consent, false); assert.equal(d.phone, '+1 905 555 0147'); assert.equal(d.category, 'beauty');
  assert.equal(L.draftError(d).field, 'consent');
  assert.doesNotThrow(() => B.cleanPost(L.buildPayload({ ...d, consent: true })));
  const ardas = L.parsePost(B.publicPost({ id: 'a1', type: 'ardas-request', title: 'Ardas for my mother', description: 'Please join in an ardas.', firstName: 'Harpreet', anonymous: false, approvedAt: now, expiresAt: now + 1 }));
  assert.equal(L.draftError({ ...L.draftFromPost(ardas), consent: true }), null);
});

test('the screens: My posts, the form\'s edit mode, and list errors that never show the wrong posts', () => {
  const mine = read('app/kirat/mine.tsx');
  assert.ok(!/\bTextInput\b|Linking|window\.open|Alert\.alert/.test(mine) && !/\p{Emoji_Presentation}/u.test(mine) && /on\('kirat'\)/.test(mine));
  assert.ok(/\/api\/kirat\/mine/.test(mine) && /\/delete`/.test(mine) && /deleteAsk/.test(mine) && /dropMine/.test(mine) && /edit: e\.id/.test(mine), 'My posts lists, asks before deleting, deletes, forgets and opens the form to change');
  assert.ok(/mineEmpty/.test(mine) && /mineFailed/.test(mine) && /mineLoading/.test(mine), 'My posts has its empty, error and loading states');
  const post = read('app/kirat/post.tsx');
  assert.ok(/method: 'PUT'/.test(post) && /key: mine\.key/.test(post) && /addMine\(/.test(post) && /parseSent\(j\)/.test(post) && /draftFromPost/.test(post), 'the form keeps the key of a new post and sends it back to change one');
  assert.ok(/editLoading/.test(post) && /editFailed/.test(post) && /editGone/.test(post), 'the edit mode has its loading, error and gone states');
  const store = read('src/kirat/mine.ts');
  assert.ok(/AsyncStorage/.test(store) && !/fetch\(/.test(store), 'the keys stay on the phone: the store sends nothing');
  const index = read('app/kirat/index.tsx');
  // A post sent, changed or deleted in My posts: the board underneath reads its list again.
  assert.match(store, /changes\+\+/); assert.match(index, /useFocusEffect\([^]*?seen\.current === mineChanges\(\)[^]*?load\(0\)/);
  assert.ok(/setList\(EMPTY\); setState\('failed'\)/.test(index) && /setMoreFailed\(true\)/.test(index) && /TEXT\.moreFailed/.test(index), 'a failed first page clears old posts; a failed next page says so');
  assert.ok(/\/kirat\/mine/.test(index), 'Kirat links to My posts');
  assert.ok(/status === 429/.test(read('app/kirat/[id].tsx')) && /viewsLimited/.test(read('app/kirat/[id].tsx')), 'the post screen explains the view limit');
  assert.ok(read('app/_layout.tsx').includes('name="kirat/mine"'));
});

test('a list item from the server has no contact; the post screen gets it from the post itself', () => {
  const p = { id: 'x1', type: 'hiring', title: 'Cook', description: 'Weekend cook.', category: 'food', city: 'Surrey', country: 'Canada', contactName: '', phone: '+1 604 555 0123', whatsapp: '', email: 'a@b.co', status: 'approved', approvedAt: 1, expiresAt: 2 };
  const item = L.parseListing({ items: [B.listItem(p)], total: 1 }).items[0];
  assert.equal(item.phone, ''); assert.equal(item.email, ''); assert.deepEqual(L.contactRows(item), []);
  assert.ok(!/604|a@b/.test(JSON.stringify(B.listItem(p))));
  assert.equal(L.parsePost(B.publicPost(p)).phone, '+1 604 555 0123');
  assert.ok(!/contactRows|phone/.test(read('app/kirat/index.tsx')), 'the list screen never shows a contact');
});

test('the author\'s hourly limit is named as such, not as a lost connection or as too many new posts', () => {
  assert.equal(L.ownerFailText(429, L.TEXT.mineFailed), L.TEXT.mineLimited);
  assert.equal(L.ownerFailText(500, L.TEXT.mineFailed), L.TEXT.mineFailed);
  assert.equal(L.ownerFailText(503, L.TEXT.deleteFailed), L.TEXT.deleteFailed);
  assert.ok(!/connection/.test(L.TEXT.mineLimited) && /later/.test(L.TEXT.mineLimited));
  const mine = read('app/kirat/mine.tsx'), post = read('app/kirat/post.tsx');
  assert.ok(/ownerFailText\(r\.status, EN\.mineFailed\)/.test(mine) && /body=\{say\(failText\)\}/.test(mine), 'My posts says when the limit is reached');
  assert.ok(/ownerFailText\(r\.status, EN\.deleteFailed\)/.test(mine) && !/(TEXT|EN)\.limited/.test(mine), 'a limited Delete is not called "a lot of posts sent"');
  assert.ok(/ownerFailText\(r\.status, EN\.editFailed\)/.test(post) && /body=\{say\(editFailText\)\}/.test(post) && /editId \? EN\.mineLimited : EN\.limited/.test(post), 'the form changing a post says when the limit is reached');
});

test('an empty tab says there are no posts yet, whatever filter is chosen (critique M52)', () => {
  assert.equal(L.emptyKind(true, 0), 'none', 'a filter over a tab with no posts at all');
  assert.equal(L.emptyKind(false, 0), 'none');
  assert.equal(L.emptyKind(true, 3), 'filtered');
  assert.equal(L.emptyKind(true, undefined), 'filtered', 'not known yet: nothing is claimed about the whole tab');
  assert.equal(L.TEXT.emptyTitle, 'No posts yet');
  assert.ok(!/yet/i.test(L.TEXT.noMatchTitle + L.TEXT.emptyFiltered));
  const list = read('app/kirat/index.tsx');
  assert.match(list, /if \(offset === 0 && !\(kind \|\| category \|\| city \|\| q\)\) setTotals/, 'only an answer with no filter counts the tab');
  assert.match(list, /emptyKind\(filtered, totals\[tab\]\) === 'filtered'/);
});

console.log(`\nkirat (app): ${n} groups passed`);
