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
const tour = JSON.parse(fs.readFileSync(new URL('../../backend/onboarding-texts.json', import.meta.url), 'utf8'));
const tourBack = JSON.stringify(tour).match(/"back":"[^"]+"/g).map((x) => x.slice(8, -1));
assert.deepEqual(tourBack.slice(-3), ['Back', back[1], back[2]], 'the welcome tour');
// "Try again" is one word in each language, on every page and in every line that names the button.
const files = (d) => fs.readdirSync(new URL(d, import.meta.url), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${d}${e.name}/`) : /\.tsx?$/.test(e.name) ? [d + e.name] : []));
for (const f of [...files('../'), ...files('../../app/')]) {
  const s = fs.readFileSync(new URL(f, import.meta.url), 'utf8').normalize('NFD').replace(/ਦੁਬਾਰਾ|फिर से/g, '#');
  assert.doesNotMatch(s, /(ਮੁੜ|ਫਿਰ) ਕੋਸ਼ਿਸ਼ ਕਰੋ|(फिर|दोबारा) (कोशिश|प्रयास) करें/u, `${f}: another word for Try again`);
}
assert.match(fs.readFileSync(new URL('../../app/view.tsx', import.meta.url), 'utf8'), /headerLeft: [^\n]*<StackBack onPress=\{back\} \/>/, 'the viewer');
// The top bar's first name for a page (app/_layout.tsx, shown while it loads) is the one the page then gives itself, and Search says it too.
const layout = fs.readFileSync(new URL('../../app/_layout.tsx', import.meta.url), 'utf8');
let same = 0;
for (const [, name, title] of layout.matchAll(/name="([^"]+)" options=\{\{ title: tr\('([^']+)'\)/g)) {
  const f = ['', '/index'].map((x) => new URL(`../../app/${name}${x}.tsx`, import.meta.url)).find((x) => fs.existsSync(x));
  const own = f && [...fs.readFileSync(f, 'utf8').matchAll(/Stack\.Screen options=\{\{ title: (?:ct|tr)\('([^']+)'\)/g)].map((m) => m[1]);
  if (!own?.length || name === 'names') continue; // names: its own title is the shortlist's
  assert.ok(own.includes(title), `${name}: "${title}" while it loads, then "${own[0]}"`);
  const found = DESTINATIONS.find((d) => d.href === '/' + name);
  if (found) assert.equal(found.label.en, title, `Search names /${name} differently`);
  same++;
}
assert.ok(same >= 5, `only ${same} top bars compared`);
console.log(`${n} names compared, one name each`);
