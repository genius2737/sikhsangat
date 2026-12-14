// Tests for src/layout.ts: a wide website window keeps pages in a centred column; phones are unchanged.
// Run: npm run test:layout
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAGE_MAX_WIDTH, pageFrame } from './layout.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('on the web the page is a centred column no wider than PAGE_MAX_WIDTH', () => {
  const f = pageFrame('web');
  assert.equal(f.maxWidth, PAGE_MAX_WIDTH);
  assert.equal(f.alignSelf, 'center');
  assert.equal(f.width, '100%');
  assert.ok(PAGE_MAX_WIDTH >= 720 && PAGE_MAX_WIDTH <= 1100, 'wide enough for the tablet layout, narrow enough to read');
});

test('on a phone (Android, iPhone) nothing changes', () => {
  for (const os of ['android', 'ios']) assert.deepEqual(pageFrame(os), { flex: 1 });
});

test('the root layout puts the navigator and the mini player inside the frame', () => {
  const src = readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8');
  const at = (x) => src.indexOf(x);
  const open = at('<View style={pageFrame(Platform.OS, display.page)}>');
  assert.ok(open > 0, 'the frame exists');
  assert.ok(open < at('<Stack') && at('</Stack>') < at('<MiniPlayer />') && at('<MiniPlayer />') < src.indexOf('</View>', open));
});

console.log(`
${n} layout tests passed`);
