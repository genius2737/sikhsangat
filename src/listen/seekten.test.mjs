// Back 10 s / Forward 10 s on the compact players (feat_seek10): off by default, wired into the mini player and reader bar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

test('feat_seek10 is off by default in the app and listed in the dashboard', () => {
  assert.match(read('../content.tsx'), /feat_seek10: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_seek10'/);
});
test('the buttons appear only with the switch on and a known length', () => {
  const src = read('./SeekTen.tsx');
  assert.match(src, /on\('seek10'\)/);
  assert.match(src, /flagOn && duration > 0/);
  assert.match(src, /seekBy\(by\)/);
  assert.match(src, /SEEK_TEXT\.backLabel/);
});
test('the seek bar is a 48 px touch area (docs/DESIGN-RULES.md), not 44', () => {
  const src = read('./SeekBar.tsx');
  assert.match(src, /style=\{\{ height: MIN_TOUCH, justifyContent: 'center' \}\}/);
  assert.doesNotMatch(src, /height: 44/);
});
test('the mini player and the reader bar carry them', () => {
  assert.match(read('./MiniPlayer.tsx'), /<SeekTen \/>/);
  assert.match(read('../library/ReaderAudio.tsx'), /<SeekTen \/>/);
});
