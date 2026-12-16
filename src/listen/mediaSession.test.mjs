// Web lock-screen controls (feat_lockscreen_controls): off by default, wired into the shared player, only offers what works.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

test('feat_lockscreen_controls is off by default and listed in the dashboard', () => {
  assert.match(read('../content.tsx'), /feat_lockscreen_controls: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_lockscreen_controls'/);
});
test('the shared player attaches the session only on the web with the switch on', () => {
  const src = read('./PlayerProvider.tsx');
  assert.match(src, /on\('lockscreen_controls'\)/);
  assert.match(src, /Platform\.OS !== 'web' \|\| !lockOn/);
  assert.match(src, /shouldPlayInBackground: true/);
});
test('next, previous and seek are offered only where they work', () => {
  const src = read('./mediaSession.ts');
  assert.match(src, /if \(o\.hasNext\) a\.push\('nexttrack'\)/);
  assert.match(src, /if \(o\.hasPrev\) a\.push\('previoustrack'\)/);
  assert.match(src, /if \(!o\.live\)/);
});
