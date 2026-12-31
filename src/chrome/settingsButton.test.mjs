// Settings stands at the top of every page, and the page's name keeps clear of the buttons (owner, 31 December 2026).
// Run: npm run test:settings-button
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { barFit, barRoom } from './barFit.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const files = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : e.name.endsWith('.tsx') ? [`${dir}/${e.name}`] : []));

// The bar every page gets.
const layout = read('app/_layout.tsx');
assert.match(layout, /headerRight: [^\n]*<SearchButton[^\n]*route\.name === 'settings' \? <HowButton[^\n]*<PageButtons/);
assert.match(layout, /headerTitle: [^\n]*<BarTitle/);
assert.match(read('src/search/SearchButton.tsx'), /<Search color=\{color\} \/><SettingsButton/);
assert.match(read('src/chrome/SettingsButton.tsx'), /router\.push\('\/settings'\)/);

// A page that makes its own buttons, or hides the bar, puts Settings there itself.
const NO_SETTINGS = new Set(['onboarding', 'welcome', 'gurmukhi', '(tabs)']); // the first opening; a redirect; the tabs have their own bar
for (const f of [...files('app'), ...files('src')]) {
  const s = read(f);
  if (f !== 'app/_layout.tsx' && /headerRight:/.test(s)) assert.match(s, /<(PageButtons|SearchButton)/, `${f} makes its own top buttons without Settings`);
  if (f !== 'app/_layout.tsx' && f !== 'app/(tabs)/_layout.tsx' && /headerShown: false/.test(s)) assert.match(s, /<(SettingsButton|PageButtons|SearchButton)/, `${f} hides the top bar and has no Settings`);
}
for (const m of layout.matchAll(/<Stack\.Screen name="([^"]+)"[^\n]*headerShown: false/g)) assert.ok(NO_SETTINGS.has(m[1]), `${m[1]} has no top bar, so no Settings`);
for (const f of ['app/(tabs)/index.tsx', 'src/easy/EasyHome.tsx']) assert.match(read(f), /<(SearchButton|PageButtons) \/>/, f);

// The name of the page: whole on a phone of 320 with three buttons beside it, and never higher than Android's bar of 56.
for (const w of [320, 360, 390]) for (const name of ['Gutkas and Pothi Sahib', 'Journeys of Guru Nanak Dev Ji', 'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀਆਂ ਉਦਾਸੀਆਂ', 'गुरु नानक देव जी की उदासियाँ', 'Home']) for (const scale of [1, 1.3, 2]) {
  const f = barFit(name, barRoom(w, 144), scale);
  assert.ok(f.lines === 1 ? f.size >= 16 && f.size <= 19 * 1.3 : f.line * 2 <= 56 && f.size >= 14, `${name} at ${w}: ${JSON.stringify(f)}`);
}
assert.deepEqual(barFit('Settings', barRoom(1280, 48)), { size: 19, lines: 1 });
assert.equal(barFit('Gutkas and Pothi Sahib', barRoom(360, 144)).lines, 2);
console.log('settings button: at the top of every page, and names keep clear of it');
