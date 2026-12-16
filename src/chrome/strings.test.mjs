// Tests for the Punjabi and Hindi words of the main screens (src/chrome/strings.ts, feat_chrome_i18n).
// Run: npm run test:chrome-i18n
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHROME_TEXT, PENDING_NATIVE, chromeText } from './strings.ts';

const GURMUKHI = /[\u0A00-\u0A7F]/, DEVA = /[\u0900-\u097F]/;
const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
let n = 0;
for (const [en, v] of Object.entries(CHROME_TEXT)) {
  n++;
  assert.ok(GURMUKHI.test(v.pa), `Punjabi has no Gurmukhi: ${en}`);
  assert.ok(DEVA.test(v.hi), `Hindi has no Devanagari: ${en}`);
  assert.equal(holes(v.pa), holes(en), `Punjabi holes differ: ${en}`);
  assert.equal(holes(v.hi), holes(en), `Hindi holes differ: ${en}`);
}
assert.ok(n > 100);
assert.equal(chromeText('pa', 'Read now'), 'ਹੁਣੇ ਪੜ੍ਹੋ');
assert.equal(chromeText('hi', 'Read now'), 'अभी पढ़ें');
assert.equal(chromeText('en', 'Read now'), 'Read now');
assert.equal(chromeText('pa', 'Read now', undefined, false), 'Read now', 'switch off keeps English');
assert.equal(chromeText('pa', 'Not in the list'), 'Not in the list', 'unknown text falls back to English');
assert.equal(chromeText('hi', '{n} to go', { n: 5 }), '5 बाकी');

// every ct('...') in the five screens has Punjabi and Hindi (a plain string literal only)
const files = ['app/(tabs)/_layout.tsx', 'app/(tabs)/index.tsx', 'app/(tabs)/more.tsx', 'app/(tabs)/simran.tsx', 'app/(tabs)/listen.tsx', 'app/settings.tsx', 'src/display/DisplaySection.tsx',
  // Job 217
  'app/(tabs)/nitnem.tsx', 'app/hukamnama.tsx', 'app/daily-hukamnama.tsx', 'app/affirmations/background.tsx', 'src/Reader.tsx', 'src/nitnem/PolishRows.tsx', 'src/home/PolishHero.tsx', 'src/home/NextUp.tsx', 'src/home/StoryOfTheDay.tsx', 'src/listen/ContinueListening.tsx', 'src/calendar/EventDetail.tsx'];
const missing = [];
for (const f of files) {
  const src = readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  for (const m of src.matchAll(/\bct\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) {
    const key = (m[1] ?? m[2]).replace(/\\'/g, "'");
    if (!CHROME_TEXT[key] && !PENDING_NATIVE.includes(key)) missing.push(`${f}: ${key}`);
  }
}
assert.deepEqual(missing, [], 'ct() text with no Punjabi/Hindi:\n' + missing.join('\n'));
// Waiting for a native reader: in one list only, English on screen, and every one has a draft in the check file.
const check = readFileSync(new URL('../../docs/NATIVE-CHECK-217.csv', import.meta.url), 'utf8');
for (const en of PENDING_NATIVE) {
  assert.ok(!CHROME_TEXT[en], `both pending and written: ${en}`);
  assert.equal(chromeText('pa', en), en);
  assert.ok(check.includes('"' + en.replace(/"/g, '""') + '",'), `no draft for the native reader: ${en}`);
}
console.log(`chrome-i18n: ${n} strings ok, ${PENDING_NATIVE.length} waiting for a native reader`);
