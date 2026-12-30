// The faults found when every page of Learn Harmonium was pressed and listened to (30 Dec 2026), kept from coming back.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { chromeText } from '../chrome/strings.ts';
import { DAYS } from '../harmcourse/days.ts';
import { TIP_TEXTS } from '../harmhome/logic.ts';
import { freeName, keyLabel } from './logic.ts';
import { GAME_TEXT } from './gameStrings.ts';
import { raagName } from './shabads.ts';
import { surIn } from '../chrome/said.ts';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };

await test('saved progress is never written over by a change made before it was read', async () => {
  const src = read('./hooks.ts'), a = src.indexOf('export function makeStore'), b = src.indexOf('\n}\n', a) + 3;
  const js = stripTypeScriptTypes(src.slice(a, b).replace('export ', ''));
  const disk = { k: '{"12":3}' };
  const AsyncStorage = { getItem: async (k) => disk[k] ?? null, setItem: async (k, v) => { disk[k] = v; } };
  const makeStore = new Function('AsyncStorage', 'onSynced', `${js}; return makeStore;`)(AsyncStorage, () => {});
  const store = makeStore('k', {}, (raw) => JSON.parse(raw ?? '{}'));
  store.update((v) => ({ ...v, 14: 1 })); // the first miss on a step opened straight away: nothing has asked for the list yet
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(JSON.parse(disk.k), { 12: 3, 14: 1 });
  store.update((v) => ({ ...v, 16: 1 }));
  assert.deepEqual(store.get(), { 12: 3, 14: 1, 16: 1 }, 'once read, a change shows at once');
  assert.doesNotMatch(read('./coachUi.tsx'), /misses\.set\(log(Miss|StepClean)/, 'the coach adds to the saved list');
});

await test('nothing sounds on behind another app or tab: the metronome, Listen, the demo, a recording played back', () => {
  assert.match(read('./components.tsx'), /st !== 'active'\) setOn\(false\)/);
  assert.match(read('./tutor.tsx'), /st !== 'active'\) stop\(\)/);
  assert.match(read('./pages/play.tsx'), /st !== 'active' && modeNow\.current !== 'wait'/);
  assert.match(read('./pages/instrument.tsx'), /st !== 'active'\) stopPlayback\(\)/);
});

await test('Clear my progress clears all it names', () => {
  const page = read('./pages/index.tsx');
  for (const f of ['reset', 'clearMisses', 'clearHarmCourse', 'clearTutor', 'clearTeacher', 'clearGame', 'clearHomeProgress']) assert.match(page, new RegExp(`onPress=\\{\\(\\) => \\{[^}]*\\b${f}\\(\\)`), f);
});

await test('the ways to practise have one set of names: Demo, Learn, Play along', () => {
  for (const s of [...DAYS.flatMap((d) => [d.how.en, d.tip.en]), ...TIP_TEXTS]) assert.doesNotMatch(s, /\b(Listen|Waiting|Slow) mode/, s);
});

await test('one word for a key and one spelling of tivra in Punjabi', () => {
  for (const v of Object.values(GAME_TEXT)) assert.doesNotMatch(v.pa, /ਚਾਬੀ/);
  assert.equal(surIn('pa', 'tivra Ma'), 'ਤੀਵਰ ਮਾ');
});

await test('a raag is named once, in the language of the app', () => {
  const sorath = { en: 'Sorath', pa: 'ਰਾਗੁ ਸੋਰਠਿ' };
  assert.equal(raagName(sorath, 'pa'), 'ਰਾਗੁ ਸੋਰਠਿ');
  assert.equal(raagName(sorath, 'hi'), 'राग सोरठि');
  assert.equal(raagName(sorath, 'en'), 'Raag Sorath');
  assert.equal(raagName({ en: 'Sri Raag', pa: '' }, 'en'), 'Sri Raag');
  assert.equal(raagName({ en: 'Unknown', pa: '' }, 'hi'), 'Raag Unknown');
});

await test('two recordings never share a name', () => {
  const name = (i) => `Practice ${i} (2026-12-30)`;
  assert.equal(freeName(name, []), name(1));
  assert.equal(freeName(name, [{ name: name(3) }, { name: name(2) }]), name(4), 'the first one was deleted; 3 is taken');
});

await test('the empty list of missed notes does not ask to turn the phone', () => {
  assert.match(read('./pages/missed.tsx'), /follow=\{!round\}/);
});

await test('the glossary shows the seven notes in the language of the app', () => {
  const page = read('./pages/glossary.tsx');
  assert.match(page, /\{sur\(en\)\}<\/Text>/);
  assert.equal(surIn('hi', 'Dha'), 'ध');
  assert.equal(chromeText('pa', 'Up and down'), 'ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ');
});

await test('the drawn keys never cover the end of the panel: the screen measures the room it really has', () => {
  assert.match(read('./screens.tsx'), /export function useRoomHeight/);
  assert.match(read('./screens.tsx'), /height: room - /);
  assert.match(read('./pages/game-play.tsx'), /useRoomHeight\(/);
});

await test('a shabad that cannot be reached says so and offers Try again, on all three pages', () => {
  for (const f of ['shabad', 'play', 'game-play']) assert.match(read(`./pages/${f}.tsx`), /<ShabadWait /, f);
  assert.match(read('./ShabadWait.tsx'), /Try again/);
});

await test('going back to a list closes the page instead of opening the list twice', () => {
  for (const [f, to] of [['./pages/shabad.tsx', '/harmonium/shabads'], ['./pages/step.tsx', '/harmonium'], ['./pages/game-play.tsx', null], ['./pages/day.tsx', '/harmonium/days'], ['./tutor/screens.tsx', null]]) {
    assert.match(read(f), /router\.dismissTo\(/, f);
    if (to) assert.doesNotMatch(read(f), new RegExp(`router\\.replace\\('${to}'`), f);
  }
});

await test('a full list of recordings turns the Record button off', () => {
  assert.match(read('./pages/instrument.tsx'), /title=\{[^\n]*Full: \{n\} saved[^\n]*disabled|disabled=\{[^\n]*full/i);
});

await test('a slider tells its value to a screen reader on the web too', () => {
  for (const f of ['./components.tsx', './droneUi.tsx', './Keyboard.tsx']) { assert.match(read(f), /aria-value(text|now)=/, f); assert.doesNotMatch(read(f), /accessibilityValue=/, f); }
});

await test('a recording that cannot be opened is told at once', () => {
  assert.match(read('./clip.ts'), /if \(status\.error\) look\(clock\.current, true\)/);
});

await test('one word for one thing: Back, the seven notes and the music teacher', () => {
  assert.equal(GAME_TEXT.Back.hi, 'वापस');
  assert.doesNotMatch(read('../harmcourse/strings.ts'), /ਅਧਿਆਪਕ|शिक्षक/);
  assert.doesNotMatch(read('./tutor/strings.ts'), /मध्य सा|शिक्षक/, 'the tutor page has the name its row has');
});

await test('a joined sentence ends with the full stop of its own language', () => {
  for (const f of ['./pages/day.tsx', './GuidedUi.tsx']) assert.match(read(f), /lang === 'en' \? '\.' : '।'/, f);
});

await test('Hindi on these pages keeps to everyday words', () => {
  for (const f of ['./screenStrings.ts', './lessonStrings.ts', '../harmhome/strings.ts']) assert.doesNotMatch(read(f), /अतिरिक्त|अनुकूल/, f);
  assert.equal(chromeText('hi', 'Drone sound: {name}'), 'ड्रोन की आवाज़: {name}');
});

await test('the game names the next note as its keys are named: D4 with Western names', () => {
  assert.match(read('./pages/game-play.tsx'), /labels === 'western' \? keyLabel\(n\.key, labels, shift\)\.text/);
  assert.equal(keyLabel(12, 'western', 2).text, 'D4');
});

console.log(`${n} harmonium check tests passed`);
