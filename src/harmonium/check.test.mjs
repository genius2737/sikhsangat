// The faults found when every page of Learn Harmonium was pressed and listened to (30 Dec 2026), kept from coming back.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { chromeText } from '../chrome/strings.ts';
import { DAYS } from '../harmcourse/days.ts';
import { TIP_TEXTS } from '../harmhome/logic.ts';
import { freeName } from './logic.ts';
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

console.log(`${n} harmonium check tests passed`);
