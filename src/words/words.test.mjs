// Tests for the Punjabi and Hindi words being a file of their own (src/words/words.ts, all.ts). Run: npm run test:words
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as W from './words.ts';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };
const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const tick = (ms) => new Promise((r) => setTimeout(r, ms));

await test('before the words are read in every function answers in English, holes filled, and English never asks for them', async () => {
  await W.loadWords('en');
  assert.equal(W.hasWords('en'), true);
  assert.equal(W.hasWords('pa'), false, 'English did not read them in');
  for (const lang of ['en', 'pa', 'hi']) {
    assert.equal(W.chromeText(lang, 'Home'), 'Home');
    assert.equal(W.chromeText(lang, 'Read today: {done} of {total}', { done: 0, total: 8 }), 'Read today: 0 of 8');
    assert.equal(W.chromeText(lang, '{n} and {other}', { n: 1 }), '1 and {other}');
    assert.equal(W.alarmText(lang, 'Days {n}', { n: 2 }), 'Days 2');
    assert.equal(W.routineText(lang, 'Simran {n} min', { n: 5 }), 'Simran 5 min');
    assert.equal(W.guidedText(lang, 'Ang {n}', { n: 3 }), 'Ang 3');
    assert.equal(W.headerTitle(lang, 'Search', true, true), 'Search');
    assert.equal(W.saidIn(lang, '3 of 5 right today'), '3 of 5 right today');
    const words = { save: 'Save', left: (k) => `${k} left` };
    assert.equal(W.wordsIn(lang, words), words);
    assert.equal(W.surIn(lang, 'komal Re'), 'komal Re');
    assert.equal(W.noteWord(lang, 'Sa'), 'Sa');
    assert.equal(W.sayTutor(lang, 'Finish the round first.'), 'Finish the round first.');
    assert.equal(W.listenInContext(lang, 'Theme'), 'Theme');
    for (const f of [W.favWords, W.nitnemWords, W.accountWords]) assert.equal(f(lang), undefined);
    assert.equal(W.whenIn(1, lang), undefined);
  }
});

const all = await import('./all.ts');
const { CHROME_TEXT, chromeText } = await import('../chrome/strings.ts');
const { HEADER_TEXT, headerTitle } = await import('../chrome/headerTitles.ts');
const { ALARM_TEXT, alarmText } = await import('../alarm/strings.ts');
const { ROUTINE_TEXT, routineText } = await import('../amritvela/routineStrings.ts');
const { GUIDED_TEXT } = await import('../harmonium/guidedStrings.ts');

await test('once read in, every line of every table reads as its own file writes it; English and a switched-off page stay English', async () => {
  await Promise.all([W.loadWords('pa'), W.loadWords('hi')]);
  assert.ok(W.hasWords('pa') && W.hasWords('hi'));
  assert.ok(Object.keys(CHROME_TEXT).length > 3000);
  for (const lang of ['pa', 'hi']) {
    for (const [en, v] of Object.entries(CHROME_TEXT)) { assert.equal(W.chromeText(lang, en), v[lang]); assert.equal(W.chromeText('en', en), en); assert.equal(W.chromeText(lang, en, undefined, false), en); assert.equal(W.saidIn(lang, en), all.saidIn(lang, en)); }
    for (const [en, v] of Object.entries(ALARM_TEXT)) { assert.equal(W.alarmText(lang, en), v[lang]); assert.equal(W.alarmText(lang, en, undefined, false), en); }
    for (const [en, v] of Object.entries(ROUTINE_TEXT)) { assert.equal(W.routineText(lang, en), v[lang]); assert.equal(W.routineText(lang, en, undefined, false), en); }
    for (const [en, v] of Object.entries(GUIDED_TEXT)) { assert.equal(W.guidedText(lang, en), v[lang]); assert.equal(W.guidedText(lang, en, undefined, false), en); }
    for (const [en, v] of Object.entries(HEADER_TEXT)) { assert.equal(W.headerTitle(lang, en, true, true), headerTitle(lang, en, true, true)); assert.equal(W.headerTitle(lang, en, true, true), v[lang]); assert.equal(W.headerTitle(lang, en, true, false), en); }
    for (const [en, v] of Object.entries(all.LISTEN_IN_CONTEXT)) { assert.equal(W.listenInContext(lang, en), v[lang]); assert.equal(W.listenInContext('en', en), en); }
    assert.equal(W.chromeText(lang, 'Read today: {done} of {total}', { done: 0, total: 8 }), chromeText(lang, 'Read today: {done} of {total}', { done: 0, total: 8 }));
    assert.equal(W.alarmText(lang, 'x {n}', { n: 1 }), alarmText(lang, 'x {n}', { n: 1 }));
    assert.equal(W.routineText(lang, 'x {n}', { n: 1 }), routineText(lang, 'x {n}', { n: 1 }));
    assert.equal(W.sayTutor(lang, 'Finish the round first.'), all.sayTutor(lang, 'Finish the round first.'));
    assert.notEqual(W.sayTutor(lang, 'Finish the round first.'), 'Finish the round first.');
    assert.equal(W.sayTutor(lang, 'Finish the round first.', false), 'Finish the round first.');
    assert.equal(W.noteWord(lang, 'komal Re'), all.noteWord(lang, 'komal Re'));
    assert.equal(W.surIn(lang, 'komal Re and high Sa'), all.surIn(lang, 'komal Re and high Sa'));
    assert.equal(W.accountWords(lang), all.accountWords(lang));
    assert.equal(W.whenIn(1000, lang, 400_000), all.whenIn(1000, lang, 400_000));
  }
  assert.equal(W.favWords('pa'), all.FAV_PA); assert.equal(W.favWords('hi'), all.FAV_HI); assert.equal(W.favWords('en'), undefined);
  assert.equal(W.nitnemWords('pa'), all.NITNEM_PA); assert.equal(W.nitnemWords('hi'), all.NITNEM_HI); assert.equal(W.nitnemWords('en'), undefined);
});

await test('the words that do not come: the page goes on without them, they are asked for again, and it turns when they are here', async () => {
  const seen = []; let fail = 2, asked = 0;
  const load = () => { asked++; return fail-- > 0 ? Promise.reject(new Error('offline')) : Promise.resolve(); };
  const w = W.reachWords('pa', { show: () => seen.push('show'), without: () => seen.push('without') }, load, 1000, () => 5);
  await tick(80);
  assert.deepEqual(seen, ['without', 'without', 'show']); assert.equal(asked, 3);
  w.ask(); await tick(20); assert.equal(asked, 3, 'nothing more is asked for afterwards');
});

await test('slow words: English after the wait, then the language; a page that is gone hears nothing', async () => {
  const seen = []; let done;
  W.reachWords('hi', { show: () => seen.push('show'), without: () => seen.push('without') }, () => new Promise((r) => { done = r; }), 10);
  await tick(40); assert.deepEqual(seen, ['without']);
  done(); await tick(5); assert.deepEqual(seen, ['without', 'show']);
  const gone = []; const w = W.reachWords('hi', { show: () => gone.push('show'), without: () => gone.push('without') }, () => Promise.reject(new Error('offline')), 10, () => 1);
  w.stop(); await tick(40); assert.deepEqual(gone, []);
  assert.ok(W.WORDS_WAIT_MS <= 5000);
  assert.deepEqual([0, 1, 2, 3, 4, 99].map(W.wordsRetryMs), [2000, 5000, 15000, 30000, 60000, 60000]);
});

await test('the choice is what is saved, also while its words are on their way; the language shown is one whose words are here', () => {
  const store = read('src/onboarding/store.tsx');
  assert.match(store, /const savedRef = useRef\(chosen\)/); assert.match(store, /savedRef\.current = chosen;/);
  assert.match(store, /useShownLang\(chosen\.lang, ready\)/);
  assert.match(store, /if \(shown === null\) return null;/, 'nothing is drawn before the first language is known');
  const layout = read('app/_layout.tsx');
  assert.match(layout, /<OnboardingProvider>\s*<HideSplash \/>/, 'the splash stays until then');
  for (const f of ['app/settings.tsx', 'app/onboarding.tsx']) assert.match(read(f), /<LangNote \/>/, f);
});

console.log(`\n${n} tests passed`);
