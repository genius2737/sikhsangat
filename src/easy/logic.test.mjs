// Tests for Easy mode (feat_easy_mode). Run: npm run test:easy (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EASY_MAX, EASY_TEXT, easyItems, easyText, greetingFor } from './logic.ts';
import { chromeText } from '../chrome/strings.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const all = () => true;
const only = (...names) => (f) => names.includes(f);
const ids = (o) => easyItems(o).map((i) => i.id);

test('everything on: the plain order of a day, within the limit', () => {
  const got = ids({ on: all, hasApi: true, lastBaniId: 3 });
  assert.deepEqual(got, ['hukamnama', 'continue', 'nitnem', 'kirtan', 'saved', 'gurdwaras', 'search', 'settings', 'more']);
  assert.ok(got.length <= EASY_MAX);
});
test('a switched-off feature leaves its row out, never greyed', () => {
  const got = ids({ on: only('hukamnama'), hasApi: false });
  assert.deepEqual(got, ['hukamnama', 'saved', 'settings', 'more']);
});
test('Continue reading only appears once a bani has been read', () => {
  assert.ok(!ids({ on: all, hasApi: true, lastBaniId: null }).includes('continue'));
  assert.ok(ids({ on: all, hasApi: true, lastBaniId: 0 }).includes('continue'), 'bani id 0 still counts');
});
test('Hukamnama opens the audio page only when it is on and the server is set', () => {
  const href = (o) => easyItems(o).find((i) => i.id === 'hukamnama').href;
  assert.equal(href({ on: all, hasApi: true }), '/daily-hukamnama');
  assert.equal(href({ on: all, hasApi: false }), '/hukamnama');
  assert.equal(href({ on: only('hukamnama'), hasApi: true }), '/hukamnama');
});
test('kirtan row: Listen tab first, the Kirtan library only with the server', () => {
  const k = (o) => easyItems(o).find((i) => i.id === 'kirtan')?.href;
  assert.equal(k({ on: only('listen', 'kirtan_library'), hasApi: true }), '/listen');
  assert.equal(k({ on: only('kirtan_library'), hasApi: true }), '/kirtan-library');
  assert.equal(k({ on: only('kirtan_library'), hasApi: false }), undefined);
});
test('Saved, Settings and Everything else are always there (a way out of Easy Home)', () => {
  const got = ids({ on: () => false, hasApi: false });
  assert.deepEqual(got, ['saved', 'settings', 'more']);
});
test('every row has words in English, Punjabi and Hindi, and a heading', () => {
  for (const [id, by] of Object.entries(EASY_TEXT)) for (const l of ['en', 'pa', 'hi']) assert.ok(by[l].title || id === 'continue', `${id} ${l}`);
  assert.match(easyText('hukamnama', 'pa').title, /[਀-੿]/);
  assert.match(easyText('hukamnama', 'hi').title, /[ऀ-ॿ]/);
  for (const i of easyItems({ on: all, hasApi: true, lastBaniId: 1 })) assert.ok(EASY_TEXT[i.id], i.id);
});
test('no emoji in the words', () => {
  assert.ok(!/\p{Extended_Pictographic}/u.test(JSON.stringify(EASY_TEXT)));
});
test('the switch is off by default in the app, listed in the dashboard and in the check map; Home only swaps when it is on', () => {
  assert.match(read('../content.tsx'), /feat_easy_mode: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_easy_mode'/);
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_easy_mode'/);
  assert.match(read('../../app/(tabs)/index.tsx'), /on\('easy_mode'\) \? <EasyHome \/> : <FullHome \/>/);
});
test('the greeting follows the app language: Punjabi where strings.ts has it, English otherwise', () => {
  assert.deepEqual([5, 11, 12, 16, 17, 23].map(greetingFor), ['Good morning', 'Good morning', 'Good afternoon', 'Good afternoon', 'Good evening', 'Good evening']);
  for (const h of [8, 14, 20]) {
    const en = greetingFor(h);
    assert.equal(chromeText('en', en), en);
    assert.match(chromeText('pa', en), /[\u0A00-\u0A7F]/, `${en} in Punjabi`);
    assert.match(chromeText('hi', en), /[\u0900-\u097F]/, `${en} in Hindi`);
  }
  const src = read('./EasyHome.tsx');
  assert.match(src, /ct\(greetingEn\)/, 'EasyHome passes the greeting through ct()');
  assert.ok(!/>\{greetingFor\(/.test(src) && !/'Good morning'/.test(src), 'no hard-coded English greeting on screen');
});

console.log(`${n} passed`);
