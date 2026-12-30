// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/chrome/oneName.test.mjs : a page has one name wherever it is
// named (Home, More, its own top bar, Search), in Punjabi and Hindi too.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DESTINATIONS } from '../search/logic.ts';
import { CHROME_TEXT } from './strings.ts';
import { word } from '../savedpages/logic.ts';

// The tab says ਮੁੱਖ, short; in a list of pages it is ਮੁੱਖ ਪੰਨਾ.
const SHORT = { home: ['pa'] };
let n = 0;
for (const d of DESTINATIONS) {
  const app = CHROME_TEXT[d.label.en];
  if (!app) continue;
  for (const l of ['pa', 'hi']) {
    if (SHORT[d.id]?.includes(l)) continue;
    assert.equal(d.label[l], app[l], `${d.label.en}: Search and the app name it differently (${l})`);
    n++;
  }
}
assert.ok(n > 40, `only ${n} names compared`);

// The Seva page's own title, first one per language in its table.
const seva = fs.readFileSync(new URL('../points/strings.ts', import.meta.url), 'utf8');
for (const l of ['pa', 'hi']) assert.ok(seva.includes(`title: '${CHROME_TEXT['Seva and streak'][l]}'`), `Seva page (${l})`);
// Back is one word: the arrow of every page (src/StackBack.tsx), the viewer and a saved page.
const back = /export const BACK = \{ en: 'Back', pa: '([^']+)', hi: '([^']+)' \}/.exec(fs.readFileSync(new URL('../StackBack.tsx', import.meta.url), 'utf8'));
assert.deepEqual([word('back', 'pa'), word('back', 'hi')], [back[1], back[2]], 'a saved page');
assert.match(fs.readFileSync(new URL('../../app/view.tsx', import.meta.url), 'utf8'), /const backWord = BACK\[useAppLang\(\)\]/, 'the viewer');
console.log(`${n} names compared, one name each`);
