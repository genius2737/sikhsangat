// "Open player" leads back to the page a recording belongs to (critique H39). Run: npm run test:player-home
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cleanHome, pageAddress, kindOfKey, playerHome } from './home.ts';
import { KINDS } from './logic.ts';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const it = (kind, key, id, more = {}) => ({ kind, key, id, ...more });

test('the Hukamnama goes back to its own day, the Sangrand reading to Sangrand, never to Vyakhya', () => {
  assert.equal(playerHome(it('hukamnama', 'daily-hukamnama:hukamnama:2026-12-24', 'hukamnama:2026-12-24'), true), '/daily-hukamnama?date=2026-12-24');
  assert.equal(playerHome(it('hukamnama', 'daily-hukamnama:katha:2026-12-24', 'katha:2026-12-24'), true), '/daily-hukamnama?date=2026-12-24');
  assert.equal(playerHome(it('sangrand', 'vyakhya:sangrand-2026-12', 'sangrand-2026-12'), true), '/sangrand');
  assert.equal(playerHome(it('vyakhya', 'vyakhya:x', 'x'), true), '/vyakhya');
});
test('one saved by an older version (kind vyakhya) is told apart by its key', () => {
  assert.equal(kindOfKey('vyakhya', 'daily-hukamnama:hukamnama:2026-12-24'), 'hukamnama');
  assert.equal(kindOfKey('vyakhya', 'vyakhya:sangrand-2026-12'), 'sangrand');
  assert.equal(kindOfKey('vyakhya', 'vyakhya:abc'), 'vyakhya');
});
test('every kind has a page; a station opens Radio while Listen is off', () => {
  for (const k of KINDS) assert.match(playerHome(it(k, `${k}:1`, '1'), true), /^\/[a-z]/, k);
  assert.equal(playerHome(it('radio', 'radio-stream:1', '1', { report: {}, page: 'https://x.org' }), false), '/radio');
  assert.equal(playerHome(it('radio', 'radio-stream:1', '1', { report: {}, page: 'https://x.org' }), true), '/listen');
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
  assert.match(read('../../app/daily-hukamnama.tsx'), /kind: 'hukamnama'/);
  assert.match(read('../../app/sangrand.tsx'), /kind: 'sangrand'/);
  assert.match(read('./MiniPlayer.tsx'), /playerHome\(item/);
});
