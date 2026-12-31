// Kirat on the app side: the one-line searchable lists, "Other" with your own name, photos and a video link
// (src/kirat/logic.ts, Picker.tsx, photos.ts and the screens). The server rules are in backend/kirat-media.test.js; here the app
// must agree with them. Run: npm run test:kirat (part of backend npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
const accepted = (d) => { assert.equal(L.draftError(d), null, JSON.stringify(L.draftError(d))); return B.cleanPost(L.buildPayload(d)); };

test('a video link means the same to the app and the server', () => {
  const inputs = ['https://youtu.be/dQw4w9WgXcQ?si=abc', 'http://m.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1', 'youtube.com/shorts/dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'https://vimeo.com/123456789?share=copy', 'https://player.vimeo.com/video/123456789', '', 'https://example.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ',
    'javascript:alert(1)', 'https://user:pw@youtube.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com:8443/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=short', 'https://www.youtube.com/@channel', 5, null];
  for (const i of inputs) assert.equal(L.parseVideo(i), B.parseVideo(i), String(i));
  assert.equal(L.parseVideo('https://youtu.be/dQw4w9WgXcQ?si=abc'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
});

test('"Other" under what you post: sent as a service with your own name, and the server takes it', () => {
  const d = draft({ type: L.OTHER_KIND, customType: ' Car<b>pool</b> ', category: 'transport' });
  assert.equal(L.draftError(d), null);
  const p = L.buildPayload(d);
  assert.equal(p.type, 'service'); assert.equal(p.customType, 'Car pool');
  const c = B.cleanPost(p);
  assert.equal(c.type, 'service'); assert.equal(c.customType, 'Car pool');
  assert.equal(L.draftError(draft({ type: L.OTHER_KIND, customType: '' })).field, 'customType');
  assert.equal(L.draftError(draft({ type: L.OTHER_KIND, customType: 'x' })).field, 'customType');
  assert.equal(L.draftError(draft({ type: L.OTHER_KIND, customType: 'y'.repeat(41) })).field, 'customType');
  assert.equal(L.draftError(draft({ type: L.OTHER_KIND, customType: 'call 604 555 0123' })).field, 'customType');
  assert.ok(!('customType' in L.buildPayload(draft())), 'a listed kind sends no name of its own');
});

test('"Other" under category: your own name is sent with category other, for work and for seva', () => {
  for (const type of ['hiring', 'seva-offer']) {
    const c = accepted(draft({ type, category: 'other', customCategory: ' Bee keeping ' }));
    assert.equal(c.category, 'other'); assert.equal(c.customCategory, 'Bee keeping');
  }
  assert.ok(!('customCategory' in L.buildPayload(draft({ category: 'food', customCategory: 'Bees' }))), 'the name is only sent with Other');
  assert.equal(L.draftError(draft({ category: 'other', customCategory: 'x' })).field, 'customCategory');
  assert.equal(L.draftError(draft({ category: 'other', customCategory: 'z'.repeat(41) })).field, 'customCategory');
  assert.equal(L.draftError(draft({ category: 'other', customCategory: 'a@b.co' })).field, 'customCategory');
  assert.equal(L.draftError(draft({ category: 'other', customCategory: '' })), null, 'a plain Other from before can still be sent');
});

test('photos and a video link: sent only when given, at most 4 photos, the video link made plain', () => {
  assert.ok(!('photos' in L.buildPayload(draft())) && !('videoUrl' in L.buildPayload(draft())));
  const ids = ['0123456789ab', '1123456789ab'];
  const p = L.buildPayload(draft({ photos: ids, videoUrl: ' youtu.be/dQw4w9WgXcQ ' }));
  assert.deepEqual(p.photos, ids); assert.equal(p.videoUrl, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(L.draftError(draft({ videoUrl: 'https://example.com/clip' })).field, 'videoUrl');
  assert.equal(L.draftError(draft({ photos: ['0123456789ab', '1123456789ab', '2123456789ab', '3123456789ab', '4123456789ab'] })).field, 'photos');
  assert.equal(L.LIMITS.photos, B.LIMITS.photos); assert.equal(L.LIMITS.custom, B.LIMITS.custom); assert.equal(L.LIMITS.video, B.LIMITS.video); assert.equal(L.PHOTO_MAX_BYTES, B.PHOTO_MAX);
  assert.ok(!('photos' in L.buildPayload(draft({ type: 'ardas-request', title: 'Ardas for health', description: 'Please join an ardas.', photos: ids, anonymous: true }))), 'an ardas request has no photos');
});

test('the post as the server sends it: its own names, photo ids and video link; nothing half-made', () => {
  const pub = B.publicPost({ id: 'a1', status: 'approved', type: 'service', title: 'Shared rides', description: 'Rides to the gurdwara.', category: 'other', customCategory: 'Bee keeping', customType: 'Carpool', photos: ['0123456789ab', 'bad'], videoUrl: 'https://youtu.be/dQw4w9WgXcQ', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0123', approvedAt: 1, expiresAt: 0 });
  const p = L.parsePost(pub);
  assert.equal(p.customCategory, 'Bee keeping'); assert.equal(p.customType, 'Carpool'); assert.deepEqual(p.photos, ['0123456789ab']); assert.equal(p.videoUrl, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(L.kindLabel(p), 'Carpool'); assert.equal(L.categoryText(p), 'Bee keeping'); assert.match(L.whoText(p), /^Bee keeping · Surrey, Canada$/);
  assert.match(L.shareMessage(p), /Carpool · Bee keeping · Surrey, Canada/); assert.match(L.shareMessage(p), /Video: https:\/\/www\.youtube\.com\/watch\?v=dQw4w9WgXcQ/);
  const plain = L.parsePost(B.publicPost({ id: 'a2', status: 'approved', type: 'hiring', title: 'Cook', description: 'Weekend cook.', category: 'food', city: 'Surrey', country: 'Canada', phone: '1234567', approvedAt: 1, expiresAt: 5 }));
  assert.deepEqual(plain.photos, []); assert.equal(plain.videoUrl, ''); assert.equal(L.kindLabel(plain), 'Hiring'); assert.equal(L.categoryText(plain), 'Food and catering');
  const evil = L.parsePost({ ...pub, videoUrl: 'https://evil.example/x', photos: ['../../x', 5, null] });
  assert.equal(evil.videoUrl, ''); assert.deepEqual(evil.photos, []);
  assert.deepEqual(L.parsePost({ ...pub, type: 'ardas-request', photos: ['0123456789ab'], videoUrl: 'https://youtu.be/dQw4w9WgXcQ' }).photos, [], 'an ardas request shows no photos');
  const back = L.draftFromPost(p);
  assert.equal(back.type, L.OTHER_KIND); assert.equal(back.customType, 'Carpool'); assert.equal(back.customCategory, 'Bee keeping'); assert.deepEqual(back.photos, ['0123456789ab']); assert.equal(back.consent, false);
  assert.equal(L.buildPayload({ ...back, consent: true, phone: '+1 604 555 0123' }).type, 'service', 'changing a post with its own kind sends it back as a service');
});

test('names typed under Other are offered once each, in order, per place, from the server and from this phone', () => {
  const saved = L.parseSaved({ saved: { categories: [{ id: 'c1', scope: 'work', label: 'Bee keeping' }, { id: 'c2', scope: 'seva', label: 'Candle making' }, { id: 'c3', scope: 'nowhere', label: 'X' }, { id: 5 }], types: [{ id: 't1', label: 'Carpool' }, { id: 't2', label: '<b>Lost</b> and found' }] } });
  assert.equal(saved.categories.length, 2); assert.deepEqual(saved.types.map((x) => x.label), ['Carpool', 'Lost and found']);
  assert.deepEqual(L.parseSaved(null), L.NO_SAVED); assert.deepEqual(L.parseSaved({ saved: 'x' }), L.NO_SAVED);
  const own = L.parseOwnNames([{ kind: 'category', scope: 'work', label: 'bee keeping' }, { kind: 'category', scope: 'work', label: 'Pottery' }, { kind: 'category', scope: 'oops', label: 'No' }, { kind: 'type', label: 'Rental room' }, { kind: 'type', label: 'x' }, null, 'x']);
  assert.deepEqual(own.map((o) => o.label), ['bee keeping', 'Pottery', 'Rental room']);
  assert.deepEqual(L.namesFor('category', 'work', saved, own), ['Bee keeping', 'Pottery'], 'one Bee keeping, not two');
  assert.deepEqual(L.namesFor('category', 'seva', saved, own), ['Candle making']);
  assert.deepEqual(L.namesFor('type', '', saved, own), ['Carpool', 'Lost and found', 'Rental room']);
  let list = [];
  for (let i = 0; i < 40; i++) list = L.addOwnName(list, { kind: 'category', scope: 'work', label: `Name ${i}` });
  assert.equal(list.length, L.OWN_MAX); assert.equal(list[0].label, 'Name 39');
  assert.equal(L.addOwnName(list, { kind: 'category', scope: 'work', label: 'NAME 39' }).length, L.OWN_MAX, 'the same name again is not added twice');
  assert.equal(L.scopeOf('seva-offer'), 'seva'); assert.equal(L.scopeOf('hiring'), 'work'); assert.equal(L.scopeOf('other'), 'work');
  // what the real server says in GET /api/kirat is what the app reads
  assert.deepEqual(L.parseSaved({ saved: { categories: [{ id: 'abc', scope: 'work', label: 'Bees' }], types: [] } }).categories, [{ id: 'abc', scope: 'work', label: 'Bees' }]);
  assert.equal(L.ownNameProblem('Bees'), null); assert.ok(L.ownNameProblem('')); assert.ok(L.ownNameProblem('b')); assert.ok(L.ownNameProblem('a@b.co')); assert.ok(L.ownNameProblem('q'.repeat(41)));
});

test('the search in a list: every word, capitals and accents ignored, nothing typed shows everything', () => {
  const opts = [{ id: 'a', label: 'Food and catering' }, { id: 'b', label: 'Shops and retail' }, { id: 'c', label: 'Café and bakery' }, { id: 'd', label: 'Surrey' }];
  assert.equal(L.pickMatches(opts, '').length, 4); assert.equal(L.pickMatches(opts, '   ').length, 4);
  assert.deepEqual(L.pickMatches(opts, 'AND').map((o) => o.id), ['a', 'b', 'c']);
  assert.deepEqual(L.pickMatches(opts, 'food cat').map((o) => o.id), ['a']);
  assert.deepEqual(L.pickMatches(opts, 'cafe').map((o) => o.id), ['c']);
  assert.deepEqual(L.pickMatches(opts, 'nothing like it'), []);
});

test('the category filter can be a name someone typed: the server is asked for Other and that name', () => {
  assert.deepEqual(L.filterFromCategory(''), {}); assert.deepEqual(L.filterFromCategory('food'), { category: 'food' });
  assert.deepEqual(L.filterFromCategory(L.customFilter('Bee keeping')), { category: 'other', custom: 'Bee keeping' });
  const u = new URL('http://x' + L.listPath({ tab: 'jobs', ...L.filterFromCategory(L.customFilter('Bee keeping')) }));
  assert.equal(u.searchParams.get('category'), 'other'); assert.equal(u.searchParams.get('custom'), 'Bee keeping');
  assert.ok(!new URL('http://x' + L.listPath({ tab: 'jobs' })).searchParams.has('custom'));
  const posts = [{ id: 'a', status: 'approved', type: 'hiring', category: 'other', customCategory: 'Bee keeping', approvedAt: 1, expiresAt: 0 }, { id: 'b', status: 'approved', type: 'hiring', category: 'other', approvedAt: 2, expiresAt: 0 }];
  assert.deepEqual(B.listPosts(posts, { tab: 'jobs', category: 'other', custom: 'bee keeping' }).map((p) => p.id), ['a'], 'the server answers that filter');
});

test('a photo chosen on the phone is checked before it is sent, and the failures are explained', () => {
  assert.equal(L.photoProblem({ size: 1000, mime: 'image/jpeg' }), null); assert.equal(L.photoProblem({ size: null, mime: 'image/webp' }), null);
  assert.equal(L.photoProblem({ size: L.PHOTO_MAX_BYTES + 1, mime: 'image/png' }), L.TEXT.photoTooBig);
  assert.equal(L.photoProblem({ size: 10, mime: 'image/gif' }), L.TEXT.photoBadType); assert.equal(L.photoProblem({ size: 10, mime: 'image/svg+xml' }), L.TEXT.photoBadType);
  assert.equal(L.photoMime('image/jpeg', 'x'), 'image/jpeg'); assert.equal(L.photoMime(null, 'file:///a/b/IMG_1.JPG?x=1'), 'image/jpeg'); assert.equal(L.photoMime(undefined, 'a.webp'), 'image/webp'); assert.equal(L.photoMime('', 'a.bin'), '');
  assert.equal(L.photoFailText(413), L.TEXT.photoTooBig); assert.equal(L.photoFailText(400, 'Nope'), 'Nope'); assert.equal(L.photoFailText(415), L.TEXT.photoBadType);
  assert.match(L.photoFailText(429), /later/); assert.equal(L.photoFailText(503), L.TEXT.busy); assert.equal(L.photoFailText(500), L.TEXT.photoFailed);
  assert.equal(L.photoUrl('https://x.test', 'abc'), 'https://x.test/api/kirat/photos/abc');
  assert.equal(L.PHOTO_MAX_BYTES / 1_000_000, 3); assert.match(L.TEXT.photoTooBig, /3 MB/);
});

test('the screens use the one-line searchable list, the picker and the in-app link opener, and nothing is a dead button', () => {
  const picker = read('src/kirat/Picker.tsx'), post = read('app/kirat/post.tsx'), index = read('app/kirat/index.tsx'), detail = read('app/kirat/[id].tsx'), photos = read('src/kirat/photos.ts');
  assert.ok(/KeyboardArea/.test(picker) && /TextBox/.test(picker) && !/\bTextInput\b/.test(picker), 'the picker keeps the in-app keyboard rules: a Modal with a text box is wrapped in KeyboardArea');
  assert.ok(/pickMatches/.test(picker) && /SearchField/.test(picker) && /FlatList/.test(picker) && /accessibilityRole="button"/.test(picker), 'the picker searches a list');
  assert.ok(/ownNameProblem/.test(picker) && /other\?\.onSave\(/.test(picker) && /MIN_TOUCH/.test(picker), 'Other opens a box, checks it and saves it');
  assert.ok(/<Picker/.test(post) && !/<Pill/.test(post) && /other=\{\{/.test(post) && /saveKind/.test(post) && /saveCategory/.test(post) && /addOwnNameKept/.test(post), 'the form: kind and category are lines that open lists, each with Other, and a typed name is kept');
  assert.equal((post.match(/<Picker/g) || []).length, 2); assert.ok(/<Picker/.test(index) && !/<Pill|ScrollRow/.test(index), 'the list screen: its filters are lines that open lists');
  assert.equal((index.match(/<Picker/g) || []).length, 4, 'what to see, kind, category and city'); assert.doesNotMatch(index, /<Tabs/);
  assert.ok(/choosePhotos\(/.test(post) && /uploadPhoto\(/.test(post) && /removePhoto/.test(post) && /parseSaved/.test(post) && /loadOwnNames/.test(post), 'the form adds and removes photos and loads the saved names');
  assert.ok(/adding > 0/.test(post), 'a post is not sent while a photo is still going up');
  assert.ok(/launchImageLibraryAsync/.test(photos) && /\/api\/kirat\/photos/.test(photos) && /allowsMultipleSelection/.test(photos) && !/launchCameraAsync/.test(photos), 'photos come from the phone\'s library and go to the Kirat server');
  assert.ok(/openLink\(post\.videoUrl/.test(detail) && /copy\('video', post\.videoUrl/.test(detail) && !/Linking\./.test(detail), 'the video opens in the app\'s own viewer, or is copied');
  assert.ok(/photoUrl\(API_URL/.test(detail) && /photoUrl\(API_URL/.test(index), 'photos show on the post and on its card');
  assert.ok(/X-Kirat-Key/.test(post), 'the author sees their own photos while the post waits');
  assert.match(post, /if \(picked\.length > room\) \{ setPhotoError\(EN\.photoLimit\); picked = picked\.slice\(0, room\); \}/, 'a fifth photo is not dropped without a word');
  assert.doesNotMatch(photos, /slice\(0, room\)/);
  assert.ok(read('package.json').includes('"expo-image-picker"'), 'expo-image-picker is a dependency');
});

console.log(`kirat media (app): ${n} groups passed`);
