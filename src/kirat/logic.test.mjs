// Tests for Kirat on the app side (src/kirat/logic.ts and its screens). Run: npm run test:kirat (part of backend npm test).
// The backend rules are tested in backend/kirat.test.js; here the app must agree with them.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from './logic.ts';

const require = createRequire(import.meta.url);
const B = require('../../backend/kirat.js');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const draft = (over = {}) => ({ ...L.emptyDraft('hiring'), title: 'Cook needed', description: 'Part time cook for weekends.', category: 'food', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0123', consent: true, ...over });

test('the name is the four Gurmukhi letters U+0A15 U+0A3F U+0A30 U+0A24, with the subtitle', () => {
  assert.deepEqual([...L.NAME_GURMUKHI].map((c) => c.codePointAt(0)), [0x0a15, 0x0a3f, 0x0a30, 0x0a24]);
  assert.equal(L.NAME, 'Kirat');
  assert.equal(L.SUBTITLE, 'Jobs, Businesses, Services');
});

test('tabs, types, categories, reasons and limits are the same as the backend', () => {
  assert.deepEqual(L.TABS.map((x) => [x.id, x.label]), B.TABS.map((x) => [x.id, x.label]));
  assert.deepEqual(L.TYPES.map((x) => [x.id, x.tab, x.label, x.pick]), B.TYPES.map((x) => [x.id, x.tab, x.label, x.pick]));
  assert.deepEqual(L.CATEGORIES.map((x) => [x.id, x.label]), B.CATEGORIES.map((x) => [x.id, x.label]));
  assert.deepEqual(L.REASONS.map((x) => [x.id, x.label]), B.REASONS.map((x) => [x.id, x.label]));
  for (const k of Object.keys(L.LIMITS)) assert.equal(L.LIMITS[k], B.LIMITS[k], k);
  assert.equal(L.JOB_DAYS, B.JOB_DAYS);
  assert.deepEqual(L.TABS.map((x) => x.label), ['Jobs', 'Businesses and Services', 'Requests']);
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
  assert.deepEqual(L.parseListing(null), { items: [], total: 0, cities: [] });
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
  for (const t of ['jobs', 'business', 'requests']) assert.ok(L.TEXT.emptyFor(t).length > 40);
  assert.ok(/hiring/.test(L.TEXT.emptyFor('jobs')) && /list yours/.test(L.TEXT.emptyFor('business')) && /ask for it/.test(L.TEXT.emptyFor('requests')));
  assert.equal(L.TEXT.count(1, 1), '1 post'); assert.equal(L.TEXT.count(5, 5), '5 posts'); assert.equal(L.TEXT.count(40, 20), 'Showing 20 of 40 posts');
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
  assert.ok(B.TYPES.length === 5);
});

console.log(`\nkirat (app): ${n} groups passed`);
