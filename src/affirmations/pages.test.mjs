// H17: the faint words show only on named pages, never on a page with Gurbani. Walks every file in app/.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/pages.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CLOSED_PAGES, OPEN_PAGES, ownSound, pageAllowed, pageOf, pageOfFile } from './pages.ts';
import { DEFAULT_PREFS, SCREEN_GROUPS, cleanPrefs, groupOf, mayShowHere } from './everywhere.ts';
import { TEXT } from './everywhereText.ts';

process.chdir(fileURLToPath(new URL('../..', import.meta.url))); // the backend's test run starts in backend/
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const files = fs.readdirSync('app', { recursive: true }).map(String).filter((f) => f.endsWith('.tsx') && !/(^|[\\/])_layout\.tsx$/.test(f));
const p = { ...DEFAULT_PREFS, on: true, noticeAccepted: true };
const here = (path, x = {}) => mayShowHere(p, { path, typing: false, playing: false, ...x });

test('every page in app/ is on exactly one list (a new page must be looked at and named)', () => {
  assert.ok(files.length > 100, 'the walk found the pages');
  for (const f of files) {
    const page = pageOfFile(f);
    const on = OPEN_PAGES.includes(page), off = CLOSED_PAGES.includes(page);
    assert.ok(on || off, `app/${f} (${page}) is on neither list in src/affirmations/pages.ts: read the note there and add it`);
    assert.ok(!(on && off), `${page} is on both lists`);
  }
});
test('no open page is left over, and no open page holds or loads Gurbani', () => {
  const byPage = new Map(files.map((f) => [pageOfFile(f), f]));
  for (const page of OPEN_PAGES) {
    assert.ok(byPage.has(page), `${page} has no file in app/`);
    const src = fs.readFileSync('app/' + byPage.get(page), 'utf8').replace(/^\s*\/\/.*$/gm, '');
    assert.ok(!/[ੴ॥]|ਵਾਹਿਗੁਰੂ|ਸਤਿ ?ਨਾਮੁ/.test(src), `${page} writes Gurbani`);
    assert.ok(!/from '@\/(Reader|api\/banidb|sources\/|pothi\/|paath\/PaathText|dailyquote\/|sangrand|nitnem\/|library\/KirtanLines|harmonium\/|learn\/(?!section))/.test(src), `${page} loads Gurbani, kirtan or a lesson`);
  }
});
test('the pages the old list missed are closed now, and so is any address nobody has named', () => {
  for (const path of ['/', '/amritvela-routine/read', '/daily-quote', '/sangrand', '/sing/kl-12', '/learn/step', '/harmonium/shabad', '/harmonium/shabads',
    '/saved-page', '/search', '/sggs', '/sggs/700', '/bani/2', '/status-cards', '/simran', '/nitnem', '/some-new-page', '/more/inside', '']) {
    assert.equal(pageAllowed(path), false, path);
    assert.equal(here(path), false, path);
  }
});
test('open pages work with an id, a query and a closing slash', () => {
  assert.equal(pageOf('/kirat/k12'), '/kirat/[id]');
  assert.equal(pageOf('/kirat/mine'), '/kirat/mine');
  for (const path of ['/more', '/more/', '/calendar?day=2026-12-24', '/kirat/k12', '/affirmations/voice#top']) assert.equal(here(path), true, path);
});
test('no saved choice opens a closed page: the old "also over reading" switch is gone', () => {
  const old = cleanPrefs(JSON.stringify({ on: true, noticeAccepted: true, overReader: true }));
  assert.ok(!('overReader' in old));
  assert.equal(mayShowHere(old, { path: '/sggs', typing: false, playing: false }), false);
  assert.equal(mayShowHere(old, { path: '/more', typing: false, playing: true }), false, 'nor while audio plays');
});
test('the switches "do not show on these screens" are only for pages that can show the words', () => {
  const used = new Set(OPEN_PAGES.map((x) => groupOf(x)));
  assert.deepEqual([...SCREEN_GROUPS].sort(), [...used].sort());
  for (const g of SCREEN_GROUPS) assert.ok(TEXT.groups[g].en && TEXT.groups[g].pa && TEXT.groups[g].hi);
  assert.deepEqual(Object.keys(TEXT.groups).sort(), [...SCREEN_GROUPS].sort());
  assert.deepEqual(cleanPrefs({ excluded: ['learn', 'settings', 'more'] }).excluded, ['affirmations', 'more'], 'an older choice is carried over');
});
test('H16: the background voice keeps quiet on every page with a player or sound of its own', () => {
  const makes = /expo-audio|WebView|from '@\/(amritvela\/(Player|SoundPlayer)|listen\/(OfficialEmbed|EmbedCard)|links\/(Viewer|EmbedView)|gurmukhi\/(useSound|clipRecorder)|harmonium\/(audio|clip|drone|droneUi|screens|tutor\/screens)|library\/KirtanSing|sing\/SingMic|voice\/components|learn\/screens|affirmations\/player)'/;
  for (const f of files) {
    const src = fs.readFileSync('app/' + f, 'utf8');
    if (makes.test(src)) assert.ok(ownSound(pageOfFile(f)), `app/${f} plays sound of its own: name it in OWN_SOUND in src/affirmations/pages.ts`);
  }
  for (const path of ['/', '/more', '/affirmations/voice', '/amritvela-routine', '/hukamnama']) assert.equal(ownSound(path), false, path);
  const voice = fs.readFileSync('src/affirmations/BackgroundVoice.tsx', 'utf8');
  assert.match(voice, /ownSound\(path\)/);
  assert.match(voice, /useInPage\(\)/, 'a video or sound opened inside a page counts too');
});
console.log(`\n${n} page tests passed`);
