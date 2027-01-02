// "Open player" leads back to the page a recording belongs to (critique H39). Run: npm run test:player-home
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cleanHome, kindOfKey, openPlayer, pageAddress, playerHome } from './home.ts';
import { KINDS } from './logic.ts';
import { continueTarget } from './continueTarget.ts';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const ON = { listen: true, library: true };
const NO_LISTEN = { listen: false, library: true };
const it = (kind, key, id, more = {}) => ({ kind, key, id, ...more });

test('the Hukamnama goes back to its own day, the Sangrand reading to Sangrand, never to Vyakhya', () => {
  assert.equal(playerHome(it('hukamnama', 'daily-hukamnama:hukamnama:2026-12-24', 'hukamnama:2026-12-24'), ON), '/hukamnama?date=2026-12-24');
  assert.equal(playerHome(it('hukamnama', 'daily-hukamnama:katha:2026-12-24', 'katha:2026-12-24'), ON), '/hukamnama?date=2026-12-24');
  assert.equal(playerHome(it('sangrand', 'vyakhya:sangrand-2026-12', 'sangrand-2026-12'), ON), '/sangrand');
  assert.equal(playerHome(it('vyakhya', 'vyakhya:x', 'x'), ON), '/vyakhya');
});
test('one saved by an older version (kind vyakhya) is told apart by its key', () => {
  assert.equal(kindOfKey('vyakhya', 'daily-hukamnama:hukamnama:2026-12-24'), 'hukamnama');
  assert.equal(kindOfKey('vyakhya', 'vyakhya:sangrand-2026-12'), 'sangrand');
  assert.equal(kindOfKey('vyakhya', 'vyakhya:abc'), 'vyakhya');
});
test('every kind has a page; a station opens Radio while Listen is off', () => {
  for (const k of KINDS) assert.match(playerHome(it(k, `${k}:1`, '1'), ON), /^\/[a-z]/, k);
  assert.equal(playerHome(it('radio', 'radio-stream:1', '1', { report: {}, page: 'https://x.org' }), NO_LISTEN), '/radio');
  assert.equal(playerHome(it('radio', 'radio-stream:1', '1', { report: {}, page: 'https://x.org' }), ON), '/listen');
});
test('a page to go back to is only ever inside this app', () => {
  assert.equal(cleanHome('/view?url=https%3A%2F%2Fsikhlive.com%2Fa'), '/view?url=https%3A%2F%2Fsikhlive.com%2Fa');
  for (const bad of ['https://x.org', '//x.org/a', '/\\x.org', 'view', '', null, 5, '/a b', '/' + 'x'.repeat(3001)]) assert.equal(cleanHome(bad), '', String(bad).slice(0, 20));
});
test('the address of a screen: its path and what it was opened with', () => {
  assert.equal(pageAddress('/view', { url: 'https://sikhlive.com/a b', title: '' }), '/view?url=https%3A%2F%2Fsikhlive.com%2Fa%20b');
  assert.equal(pageAddress('/sing/abc', { id: 'abc' }), '/sing/abc');
  assert.equal(pageAddress('/dhadi', {}), '/dhadi');
});
test('the Hukamnama and Sangrand pages play with their own kind', () => {
  assert.match(read('../dailyhukamnama/useDayAudio.ts'), /kind: 'hukamnama'/);
  assert.match(read('../../app/sangrand.tsx'), /kind: 'sangrand'/);
  assert.match(read('./MiniPlayer.tsx'), /openPlayer\(item/);
});
test('the small player opens the player\'s own page for kirtan, Library and katha recordings (critique M16)', () => {
  assert.equal(openPlayer(it('library', 'library:1', '1'), ON), '/player');
  assert.equal(openPlayer(it('kirtan', 'page:x', 'x', { home: '/view?url=x' }), ON), '/player');
  assert.equal(openPlayer(it('hukamnama', 'daily-hukamnama:hukamnama:2026-12-24', 'hukamnama:2026-12-24'), ON), '/hukamnama?date=2026-12-24');
  assert.equal(playerHome(it('library', 'library:1', '1'), { listen: true, library: false }), '/kirtan-library');
  assert.equal(playerHome(it('kirtan', 'kirtan:list:1', '1'), ON), '/kirtan-library');
  assert.equal(playerHome(it('kirtan', 'kirtan:local:b000000000000001', 'local:b000000000000001'), ON), '/kirtan-library', 'one of our own recordings');
  assert.match(read('../../app/player.tsx'), /<NowPlaying \/>/);
  assert.doesNotMatch(read('../library/components.tsx'), /NowPlaying/, 'it no longer sits on top of the Library');
  assert.match(read('./placement.ts'), /segments\[0\] !== 'player'/);
});
test('eight controls show; Shuffle and Repeat are in one place, under More (critique M16)', () => {
  const now = read('./NowPlaying.tsx');
  const card = now.slice(now.indexOf('return (\n    <Card'), now.indexOf('{kirtan && more ? (\n'));
  // The 10-second pair is made once and stands in the row, or in a row of its own on the narrowest phones: never both.
  assert.equal((now.match(/seekBtn\(SEEK_TEXT\.(back|forward)/g) || []).length, 2);
  assert.match(card, /\{kirtan && !tight \? seekBack : null\}[\s\S]*\{kirtan && !tight \? seekOn : null\}[\s\S]*\{kirtan && tight \? <View[^>]*>\{seekBack\}\{seekOn\}<\/View> : null\}/);
  const controls = [/<VolumeButton/g, /onPress=\{stop\}/g, /round\('play-skip-back'/g, /toggle, true\)/g, /round\('play-skip-forward'/g, /setMore\(!more\)/g];
  for (const c of controls) assert.equal((card.match(c) || []).length, 1, String(c));
  assert.doesNotMatch(card, /RagiPicker|QueueList|modeBtn|textBtn|<Pill/, 'the rest is under More');
  assert.equal((now.match(/setEndMode\(/g) || []).length, 1, 'one place for Shuffle and Repeat');
  assert.ok(now.includes('{kirtan && more ? (\n'), 'found the card');
  assert.match(card, /\{kirtan \? <Pressable onPress=\{\(\) => setMore\(!more\)\}/, 'live radio has nothing under More, so it has no More options');
});
test('no button leads to the page a recording or a station came from (owner, 31 Dec 2026)', () => {
  for (const f of ['./NowPlaying.tsx', './MiniPlayer.tsx', '../library/components.tsx', '../../app/player.tsx']) {
    assert.doesNotMatch(read(f), /openLink|isDeadHere|siteLink|playerHome|open-outline|(item|track)\.page\b(?!;)/, f);
  }
  for (const f of ['./words.ts', './logic.ts', '../radio/logic.ts', '../howto/pages/listening.ts', '../../backend/app-words.json', '../../backend/admin.html', '../../backend/adminwordslong.js']) {
    assert.doesNotMatch(read(f), /Open original page|Open the page it came from|\bOpen on site\b|opens the page it came from/, f);
  }
});
test('Play and Pause stay on screen while the ragi list is open (critique L13)', () => {
  assert.match(read('./NowPlaying.tsx'), /<RagiPicker [^>]*bar=\{playBar\}/);
  assert.match(read('../dropdown/Dropdown.tsx'), /\{bar \? <View/);
});
test('a recording started in the Kirtan library goes back there, with the Library on too', () => {
  const home = '/kirtan-library?ragi=Bhai%20A';
  assert.equal(playerHome(it('library', 'library:1', '1', { home }), ON), home);
  assert.equal(playerHome(it('library', 'library:1', '1'), ON), '/library');
  const s = { listen: true, library: true, kirtanLibrary: true, sehaj: true, vyakhya: true };
  assert.equal(continueTarget('library', s, 'library:1', home).href, home);
  assert.equal(continueTarget('library', { ...s, kirtanLibrary: false }, 'library:1', home).href, '/library');
  assert.equal(continueTarget('library', s, 'library:1', '').href, '/library');
  assert.match(read('../kirtanlibrary/KirtanLibraryView.tsx'), /const home = pageAddress\('\/kirtan-library'/);
});
