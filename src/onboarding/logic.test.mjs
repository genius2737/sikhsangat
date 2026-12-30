// Tests for the welcome tour (src/onboarding, app/onboarding.tsx, app/welcome.tsx). Run: npm run test:onboarding
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from './logic.ts';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const data = JSON.parse(read('../../backend/onboarding-texts.json'));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('flow state: nine steps in order, Back and Next walk them, the ends return null', () => {
  assert.deepEqual([...L.STEPS], ['language', 'size', 'reminders', 'nitnem', 'listen', 'simran', 'pothi', 'learn', 'respect']);
  assert.equal(L.prevStep('language'), null);
  assert.equal(L.nextStep('language'), 'size');
  assert.equal(L.prevStep('size'), 'language');
  assert.equal(L.nextStep('respect'), null);
  let s = 'language', seen = 1;
  while (L.nextStep(s)) { s = L.nextStep(s); seen++; }
  assert.equal(seen, L.STEPS.length);
});

test('saved state: bad data falls back to not done, English, no permissions seen', () => {
  assert.deepEqual(L.cleanSaved(null), L.DEFAULT_SAVED);
  assert.deepEqual(L.cleanSaved({ done: 'yes', lang: 'fr', permissions: 'all' }), L.DEFAULT_SAVED);
  assert.deepEqual(L.cleanSaved({ done: true, lang: 'pa', permissions: ['location', 'camera'] }), { done: true, lang: 'pa', permissions: ['location'] });
});

test('shown once: the tour shows while not done, never before the saved state is read, never while the switch is off', () => {
  const saved = L.DEFAULT_SAVED;
  assert.equal(L.showOnboarding({ flagOn: true, ready: true, saved, path: '/' }), true);
  assert.equal(L.showOnboarding({ flagOn: false, ready: true, saved, path: '/' }), false); // off: nothing changes
  assert.equal(L.showOnboarding({ flagOn: true, ready: false, saved, path: '/' }), false);
  assert.equal(L.showOnboarding({ flagOn: true, ready: true, saved: { ...saved, done: true }, path: '/' }), false);
});

test('skip ends the tour like finishing: the saved state is done and Welcome follows', () => {
  const done = { ...L.DEFAULT_SAVED, done: true };
  const g = { flagOn: true, ready: true, path: '/onboarding', saved: done, signedIn: false, mode: 'once', shownThisRun: false };
  assert.equal(L.showWelcome({ ...g, justFinished: true }), true);
});

test('repeat from Settings: not done again shows the tour; the Welcome screen is not forced a second time', () => {
  const again = { ...L.DEFAULT_SAVED, lang: 'pa', done: false };
  assert.equal(L.showOnboarding({ flagOn: true, ready: true, saved: again, path: '/settings', asked: true }), true);
  const g = { flagOn: true, ready: true, path: '/onboarding', saved: { ...again, done: true }, signedIn: false, mode: 'once', shownThisRun: true, justFinished: false };
  assert.equal(L.showWelcome(g), false);
});

test('guest path: after Continue as guest (shownThisRun) Welcome never shows again this run, even on "signedout"', () => {
  const g = { flagOn: true, ready: true, path: '/', saved: { ...L.DEFAULT_SAVED, done: true }, signedIn: false, mode: 'signedout', justFinished: false };
  assert.equal(L.showWelcome({ ...g, shownThisRun: false }), true); // a later start, signed out, owner chose every start
  assert.equal(L.showWelcome({ ...g, shownThisRun: true }), false);
  assert.equal(L.showWelcome({ ...g, shownThisRun: false, signedIn: true }), false);
  assert.equal(L.showWelcome({ ...g, shownThisRun: false, mode: 'once' }), false);
  assert.equal(L.showWelcome({ ...g, shownThisRun: false, flagOn: false }), false);
});

test('M49: the tour starts in the phone\'s own language', () => {
  const cases = { pa: [['pa'], ['pa-IN', 'en-IN'], ['pa_IN'], ['pa-Guru-IN'], ['pa_IN_#Guru'], ['gu-IN', 'pa-IN']], hi: [['hi-IN', 'en'], ['hi_IN'], ['mr', 'hi']], en: [[], ['en-GB', 'pa'], ['fr'], ['pa-Arab-PK'], ['pa_PK_#Arab'], ['pap'], ['']] };
  for (const [lang, lists] of Object.entries(cases)) for (const l of lists) assert.equal(L.phoneLang(l), lang, JSON.stringify(l));
  const store = read('./store.tsx');
  assert.match(store, /kept \?\? \(ready && flagOn \? \{ \.\.\.DEFAULT_SAVED, lang: phoneLang\(phoneLanguages\(\)\) \} : DEFAULT_SAVED\)/, 'only while there is a tour, and never over a saved choice');
  assert.match(read('./phoneLang.ts'), /Settings\.get\('AppleLanguages'\)/);
  assert.match(read('./phoneLang.web.ts'), /navigator\.languages/);
});

test('H2: a new person who opens a shared page keeps it; the tour and Welcome wait for Home', () => {
  const g = { flagOn: true, ready: true, saved: L.DEFAULT_SAVED };
  for (const path of ['/bani/2', '/nitnem', '/hukamnama', '/sggs', '/daily-quote', '/settings']) assert.equal(L.showOnboarding({ ...g, path }), false, path);
  assert.equal(L.showOnboarding({ ...g, path: '/' }), true, 'Home, reached from the shared page or on a later day');
  assert.equal(L.showOnboarding({ ...g, path: '/settings', asked: true }), true, 'asked for in Settings: at once');
  const w = { flagOn: true, ready: true, saved: { ...L.DEFAULT_SAVED, done: true }, signedIn: false, mode: 'signedout', shownThisRun: false, justFinished: false };
  assert.equal(L.showWelcome({ ...w, path: '/bani/2' }), false, 'Welcome on every start does not take a shared page either');
  assert.equal(L.showWelcome({ ...w, path: '/' }), true);
  assert.equal(L.showWelcome({ ...w, path: '/onboarding', justFinished: true }), true);
  const store = read('./store.tsx');
  assert.match(store, /showOnboarding\(\{ flagOn, ready, saved, path, asked \}\)/);
  assert.match(store, /showWelcome\(\{ flagOn, ready, saved, path,/);
});

test('Apple button on iPhone only', () => {
  assert.equal(L.showApple('ios'), true);
  for (const os of ['android', 'web', 'windows']) assert.equal(L.showApple(os), false);
});

test('permission explainer: once per permission, only while on; Not now does not mark it seen', () => {
  const s = L.DEFAULT_SAVED;
  assert.equal(L.needsExplainer(true, s, 'notifications'), true);
  assert.equal(L.needsExplainer(false, s, 'notifications'), false);
  const after = L.withPermission(s, 'notifications');
  assert.equal(L.needsExplainer(true, after, 'notifications'), false);
  assert.equal(L.needsExplainer(true, after, 'location'), true);
  assert.equal(L.withPermission(after, 'notifications'), after);
});

test('language applies to the meanings: that language first, English kept as the second', () => {
  assert.deepEqual(L.meaningSettings('pa'), { punjabi: true, hindi: false, english: true });
  assert.deepEqual(L.meaningSettings('hi'), { punjabi: false, hindi: true, english: true });
  assert.deepEqual(L.meaningSettings('en'), { punjabi: false, hindi: false, english: true });
});

test('text size steps stay within the limits', () => {
  assert.equal(L.stepFont(24, 1, 16, 48, 2), 26);
  assert.equal(L.stepFont(16, -1, 16, 48, 2), 16);
  assert.equal(L.stepFont(48, 1, 16, 48, 2), 48);
});

test('texts: the dashboard edits sit over the built-in words, only for known keys', () => {
  const keys = data.keys.map((k) => k.key);
  const edits = L.cleanEdits({ pa: { skip: ' ਛੱਡੋ ', zzz: 'x' }, en: { next: '' } }, keys);
  assert.equal(edits.pa.skip, 'ਛੱਡੋ'); assert.ok(!('zzz' in edits.pa)); assert.ok(!('next' in edits.en));
  const merged = L.mergeTexts(data.texts, edits);
  assert.equal(merged.pa.skip, 'ਛੱਡੋ'); assert.equal(merged.en.next, data.texts.en.next);
  assert.equal(L.fill('Step {n} of {total}', { n: 2, total: 9 }), 'Step 2 of 9');
  assert.equal(L.fill('x {unknown}', {}), 'x {unknown}');
});

test('every key has text in Punjabi, Hindi and English, and the built-in words carry no emoji or markup', () => {
  for (const l of L.LANGS) for (const k of data.keys) {
    const t = data.texts[l][k.key];
    assert.ok(typeof t === 'string' && t.length > 0 && t.length <= 400, `${l}.${k.key}`);
    assert.ok(!/[<>]/.test(t) && !/\p{Extended_Pictographic}/u.test(t), `${l}.${k.key} plain`);
  }
  for (const l of L.LANGS) assert.deepEqual(Object.keys(data.texts[l]).sort(), Object.keys(data.texts.en).sort());
});

test('the tour covers every key the screens read (steps, tour cards, respect notes, permissions)', () => {
  const keys = new Set(data.keys.map((k) => k.key));
  for (const s of L.STEPS) {
    const tour = ['nitnem', 'listen', 'simran', 'pothi', 'learn'].includes(s);
    assert.ok(keys.has(tour ? `tour_${s}_title` : `${s}_title`), s);
  }
  for (const p of L.PERMISSIONS) { assert.ok(keys.has(`perm_${p}_title`)); assert.ok(keys.has(`perm_${p}_body`)); }
  for (let i = 1; i <= 4; i++) assert.ok(keys.has(`respect_${i}`));
});

test('the screens and switch: off by default, Skip on every step, Google only when it can work (never a disabled Coming soon button), no fake login', () => {
  assert.match(read('../content.tsx'), /feat_onboarding: 'off'/);
  const tour = read('../../app/onboarding.tsx'), welcome = read('../../app/welcome.tsx');
  assert.match(tour, /t\('skip'\)/); assert.match(tour, /t\('back'\)/);
  // Step 1 has no Back button at all, only a spacer hidden from screen readers (not an invisible, disabled button).
  assert.match(tour, /\{before \? \(\s*<Pressable onPress=\{back\}/);
  assert.match(tour, /importantForAccessibility="no-hide-descendants" aria-hidden/);
  assert.doesNotMatch(tour, /disabled=\{!before\}|opacity: before \? 1 : 0/);
  // Job 66: a real button only when the switch is on and the server has keys (useSocial); otherwise no button at all.
  assert.match(welcome, /useSocial\(flagOn && on\('social_login'\)\)/);
  assert.match(welcome, /\.filter\(\(p\) => social\.start\[p\]\)/);
  assert.doesNotMatch(welcome, / disabled(=| onPress)|welcome_soon|Coming soon/);
  assert.ok(!data.keys.some((k) => k.key === 'welcome_soon'), 'no "Coming soon" text left for the dashboard to edit');
  assert.match(welcome, /showApple\(Platform\.OS\)/);
  assert.doesNotMatch(welcome, /signInWithGoogle|GoogleSignin|auth\.google/);
  assert.match(read('../../app/settings.tsx'), /Repeat the welcome tour/);
  // Home from Welcome closes what is under it: replace('/') left Settings there, and Back from Home opened it again.
  assert.match(welcome, /const guest = \(\) => \{ welcomeDone\(\); goHome\(\); \};/);
  assert.match(welcome, /const username = \(\) => \{ welcomeDone\(\); goHome\(\); router\.push\('\/account'\); \};/);
  // A signed-in person who takes the tour again is not asked to sign in at its end.
  assert.match(tour, /const end = \(\) => \{ finish\(!signedIn\); if \(signedIn\) goHome\(\); \};/);
  assert.equal((tour.match(/end\(\)/g) ?? []).length, 2, 'Skip and Done both end that way');
  // The phone's Back on the first step did nothing at all, on a first opening and on a tour asked for again.
  assert.match(tour, /if \(before\) setStep\(before\); else if \(again\) \{ finish\(false\); goHome\(\); \} else return false; return true; \}\);/);
  assert.match(read('./store.tsx'), /again: asked,/);
  assert.match(read('../notifications.ts'), /explainFirst\('notifications'\)/);
  assert.match(read('./explain.ts'), /Promise\.resolve\(true\)/); // off: yes at once
  assert.match(read('../harmonium/mic.ts'), /explainFirst\('microphone'\)/);
});

console.log(`\n${n} tests passed`);
