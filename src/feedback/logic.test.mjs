// Tests for Send feedback (src/feedback/logic.ts, app/feedback.tsx and the links). Run: npm run test:feedback
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { CATEGORIES, MAX_CONTACT, MAX_TEXT, SCREENS, TEXT, appVersion, buildPayload, draftError, languageCode, plainText, screenName } from './logic.ts';
import { draftErrorText, feedbackWords } from './strings.ts';

const require = createRequire(import.meta.url);
const B = require('../../backend/feedback.js');

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

test('five categories, the same ids and labels as the backend', () => {
  assert.deepEqual(CATEGORIES.map((c) => c.label), ['Gurbani or text mistake', 'Kirtan or audio problem', 'Translation or meaning', 'App problem', 'Idea']);
  assert.deepEqual(CATEGORIES.map((c) => ({ ...c })), B.CATEGORIES);
});
test('the same limits as the backend', () => {
  assert.equal(MAX_TEXT, 1000); assert.equal(MAX_TEXT, B.MAX_TEXT); assert.equal(MAX_CONTACT, B.MAX_CONTACT);
});
test('plain text: tags and angle brackets go, line breaks stay in the message', () => {
  assert.equal(plainText('a <b>bold</b> < 3 <script>x</script>', 100), 'a bold 3 x');
  assert.equal(plainText('one\r\n\r\n\r\n\r\ntwo  ', 100, true), 'one\n\ntwo');
  assert.equal(plainText('one\ntwo', 100), 'one two');
  assert.equal(plainText('a\u200Bb\u202Ec', 100), 'a b c');
  assert.equal(plainText(42, 100), '');
});
test('the app and the backend clean text the same way', () => {
  for (const s of ['<i>Ang</i> 5\n\n\n\nline', 'x < y > z', ' spaced   out ', 'ਸਤਿ <b>ਨਾਮੁ</b>']) {
    assert.equal(plainText(s, 1000, true), B.plain(s, 1000, true));
    assert.equal(plainText(s, 120), B.plain(s, 120));
  }
});
test('language: the language only, never the country', () => {
  assert.equal(languageCode('en-GB'), 'en'); assert.equal(languageCode('pa_IN'), 'pa'); assert.equal(languageCode('hi'), 'hi');
  assert.equal(languageCode(''), 'unknown'); assert.equal(languageCode(undefined), 'unknown'); assert.equal(languageCode('English'), 'unknown');
});
test('screen names: only known screens, else other', () => {
  assert.equal(screenName('hukamnama'), 'hukamnama'); assert.equal(screenName('<b>'), 'other'); assert.equal(screenName('constructor'), 'other'); assert.equal(screenName(undefined), 'other');
  assert.ok(Object.keys(SCREENS).every((k) => /^[a-z][a-z0-9-]{0,30}$/.test(k)), 'every screen name passes the backend check');
});
test('app version: plain versions only', () => {
  assert.equal(appVersion('1.0.0'), '1.0.0'); assert.equal(appVersion('1.0 beta'), 'unknown'); assert.equal(appVersion(null), 'unknown');
});
test('draft checks: category, message and contact', () => {
  assert.equal(draftError({ category: '', text: 'x', contact: '' }).field, 'category');
  assert.equal(draftError({ category: 'bug', text: '  ', contact: '' }).field, 'text');
  assert.equal(draftError({ category: 'bug', text: '<b></b>', contact: '' }).field, 'text');
  assert.equal(draftError({ category: 'bug', text: 'x'.repeat(1001), contact: '' }).field, 'text');
  assert.equal(draftError({ category: 'bug', text: 'x', contact: 'y'.repeat(121) }).field, 'contact');
  assert.equal(draftError({ category: 'idea', text: 'x'.repeat(1000), contact: '' }), null);
});
test('the payload holds exactly the agreed fields and nothing about the phone', () => {
  const p = buildPayload({ category: 'audio', text: ' Track <i>3</i> stops ', contact: ' Bhai ji ' }, { screen: 'listen', version: '1.0.0', locale: 'en-GB' });
  assert.deepEqual(p, { category: 'audio', text: 'Track 3 stops', contact: 'Bhai ji', screen: 'listen', appVersion: '1.0.0', language: 'en' });
  assert.doesNotThrow(() => B.cleanFeedback(p), 'the backend accepts what the app sends');
  assert.deepEqual(B.cleanFeedback(p), p);
});
test('the privacy note says what is sent and what is not', () => {
  const note = TEXT.privacy('Listen', '1.0.0', 'en');
  for (const w of ['Listen', '1.0.0', 'en', 'No device identifiers, location or account details', 'internet address is not stored']) assert.ok(note.includes(w), w);
});

// ---------- the screens ----------
test('app/feedback.tsx: off unless feat_feedback is on, sends buildPayload only, shows the privacy note and thanks', () => {
  const s = read('../../app/feedback.tsx');
  assert.match(s, /if \(!on\('feedback'\)\)/);
  assert.match(s, /JSON\.stringify\(buildPayload\(/);
  assert.equal((s.match(/fetch\(/g) || []).length, 1, 'one request only');
  assert.match(s, /TEXT\.privacy\(/); assert.match(s, /TEXT\.thanks/); assert.match(s, /maxLength=\{MAX_TEXT\}/);
  assert.doesNotMatch(s, /expo-location|expo-device|getUniqueId|installationId|deviceId|sessionId/, 'no device identifiers or location');
});
test('More has a Send feedback item behind the switch, and the link component is behind it too', () => {
  assert.match(read('../../app/(tabs)/more.tsx'), /on\('feedback'\) && API_URL \? <ArchTile icon="chatbox-ellipses" label=\{ct\(.Send feedback.\)\}/);
  assert.match(read('./FeedbackLink.tsx'), /if \(!on\('feedback'\) \|\| !API_URL\) return null;/);
});
test('each main screen has the small link, with a known screen name', () => {
  const files = { 'app/(tabs)/index.tsx': 'home', 'app/(tabs)/nitnem.tsx': 'nitnem', 'app/(tabs)/listen.tsx': 'listen', 'app/(tabs)/simran.tsx': 'simran',
    'app/hukamnama.tsx': 'hukamnama', 'app/sggs.tsx': 'sggs', 'app/sakhis.tsx': 'sakhis', 'app/gurus.tsx': 'gurus', 'app/bani/[id].tsx': 'bani' };
  for (const [f, name] of Object.entries(files)) {
    assert.ok(read('../../' + f).includes(`<FeedbackLink screen="${name}"`), f);
    assert.ok(name in SCREENS, name);
  }
  assert.ok(read('../../app/sggs.tsx').includes('<FeedbackLink screen="ang"'));
});
test('feat_feedback is off by default in the app and the backend', () => {
  assert.match(read('../content.tsx'), /feat_feedback: 'off'/);
  const server = read('../../backend/server.js');
  assert.match(server, /key: 'feat_feedback'/);
  assert.doesNotMatch(server.match(/const MVP_ON = \[[^\]]*\]/)[0], /feat_feedback/);
});
test('Punjabi and Hindi: every English line has one, every category and screen is named, and what is sent does not change', () => {
  const en = feedbackWords('en'), pa = feedbackWords('pa'), hi = feedbackWords('hi');
  for (const w of [pa, hi]) {
    assert.deepEqual(Object.keys(w).sort(), Object.keys(en).sort());
    assert.deepEqual(Object.keys(w.categories).sort(), CATEGORIES.map((c) => c.id).sort());
    assert.deepEqual(Object.keys(w.screens).sort(), Object.keys(SCREENS).sort());
    for (const [k, v] of Object.entries(w)) if (typeof v === 'string') assert.ok(v.trim(), k);
    const note = w.privacy('X', '1.0.0', 'en');
    for (const part of ['X', '1.0.0', 'en']) assert.ok(note.includes(part));
  }
  assert.match(pa.title, /[਀-੿]/); assert.match(hi.title, /[ऀ-ॿ]/);
  assert.equal(en.title, TEXT.title);
  const d = { category: '', text: 'x', contact: '' };
  assert.equal(draftErrorText(draftError(d), d, hi, { text: MAX_TEXT, contact: MAX_CONTACT }), hi.errChoose);
  const long = { category: 'bug', text: 'x'.repeat(1001), contact: '' };
  assert.equal(draftErrorText(draftError(long), long, pa, { text: MAX_TEXT, contact: MAX_CONTACT }), pa.errAtMost(1000));
  const p = buildPayload({ category: 'bug', text: 'abc', contact: '' }, { screen: 'listen', version: '1.0.0', locale: 'hi-IN' });
  assert.deepEqual(p, { category: 'bug', text: 'abc', contact: '', screen: 'listen', appVersion: '1.0.0', language: 'hi' });
});

for (const [name, fn] of tests) {
  try { fn(); n++; console.log('ok  :', name); } catch (e) { console.error('FAIL:', name, '\n ', e.message); process.exitCode = 1; }
}
console.log(`\nfeedback: ${n} of ${tests.length} passed`);
