// Tests for the Punjabi and Hindi words of the main screens (src/chrome/strings.ts, feat_chrome_i18n).
// Run: npm run test:chrome-i18n
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHROME_TEXT, PENDING_NATIVE, chromeFace, chromeText } from './strings.ts';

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
// Everyday words (the owner's rule): the book words for "optional", "am" and "pm" were on Settings, status cards and the reminders.
for (const [en, v] of Object.entries(CHROME_TEXT)) assert.doesNotMatch(`${v.pa} ${v.hi}`, /वैकल्पिक|पूर्वाह्न|अपराह्न|ਵਿਕਲਪਿਕ|ਪੂ\.ਦੁ\.|ਬਾ\.ਦੁ\./, `a hard word: ${en}`);
assert.equal(chromeText('pa', 'Read now'), 'ਹੁਣੇ ਪੜ੍ਹੋ');
assert.equal(chromeText('hi', 'Read now'), 'अभी पढ़ें');
assert.equal(chromeText('en', 'Read now'), 'Read now');
assert.equal(chromeText('pa', 'Read now', undefined, false), 'Read now', 'switch off keeps English');
assert.equal(chromeText('pa', 'Not in the list'), 'Not in the list', 'unknown text falls back to English');
assert.equal(chromeText('hi', '{n} to go', { n: 5 }), '5 बाकी');

// The Learn / Gurus / Sakhis / History table (src/chrome/learnArea.ts) never repeats a line of the main table, or its own.
{
  const { LEARN_AREA } = await import('./learnArea.ts');
  const mainSrc = readFileSync(new URL('./strings.ts', import.meta.url), 'utf8');
  const seen = new Map();
  for (const [file, words] of Object.entries(LEARN_AREA)) for (const en of Object.keys(words)) {
    const q = en.includes("'") ? '"' + en + '"' : "'" + en + "'";
    assert.ok(!mainSrc.includes('\n  ' + q + ': {'), `already in src/chrome/strings.ts: ${en}`);
    assert.ok(!seen.has(en), `written twice in learnArea.ts (${seen.get(en)} and ${file}): ${en}`);
    assert.ok(!PENDING_NATIVE.includes(en), `both pending and written: ${en}`);
    seen.set(en, file);
  }
}
// every ct('...') in the five screens has Punjabi and Hindi (a plain string literal only)
const files = ['app/(tabs)/_layout.tsx', 'app/(tabs)/index.tsx', 'app/(tabs)/more.tsx', 'app/(tabs)/simran.tsx', 'app/(tabs)/listen.tsx', 'app/settings.tsx', 'src/display/DisplaySection.tsx',
  // Reading: Guru Granth Sahib (24 Dec 2026)
  'app/sggs.tsx', 'src/sggs/AngNavigator.tsx', 'src/sggs/AngSlider.tsx', 'src/sggs/RespectNote.tsx', 'src/sggs/Search.tsx',
  // Reading: Saved
  'app/favorites.tsx', 'src/dailyquote/SavedQuotes.tsx',
  // Reading: the reader, its Find panel and Sections pane
  'src/reader/FindPanel.tsx', 'src/reader/PolishSectionsPane.tsx',
  // Reading: Paath audio
  'app/paath/index.tsx', 'app/paath/bani.tsx', 'app/paath/mynitnem.tsx',
  // Job 217
  'app/(tabs)/nitnem.tsx', 'app/hukamnama.tsx', 'app/daily-hukamnama.tsx', 'app/affirmations/background.tsx', 'src/Reader.tsx', 'src/nitnem/PolishRows.tsx', 'src/home/PolishHero.tsx', 'src/home/NextUp.tsx', 'src/home/StoryOfTheDay.tsx', 'src/listen/ContinueListening.tsx', 'src/calendar/EventDetail.tsx',
  // Screen names (B3): Learn Gurmukhi / Punjabi
  'src/learn/pages/index.tsx', 'src/learn/pages/letters.tsx', 'src/learn/pages/progress.tsx', 'src/learn/pages/course.tsx',
  // Round 3: a Guru's page and the drawn keyboard of Learn Harmonium
  'app/guru/[id].tsx', 'src/harmonium/tutor.tsx',
  // The Learn / Gurus / History words (src/chrome/learnArea.ts)
  'app/gurus.tsx', 'app/history.tsx', 'app/sakhis.tsx', 'app/sakhi/[id].tsx', 'app/personalities.tsx', 'app/historic-gurdwaras.tsx', 'src/names/NameDetail.tsx', 'src/names/NameRow.tsx', 'src/names/Layout.tsx',
  'src/gurmukhi/LetterDetail.tsx', 'src/gurmukhi/Practice.tsx', 'src/gurmukhi/SoundParts.tsx', 'src/learn/components.tsx', 'src/learn/CoachCard.tsx',
  'src/learn/pages/placement.tsx', 'src/learn/pages/missed.tsx', 'src/learn/pages/barakhadi.tsx', 'src/learn/pages/level.tsx', 'src/learn/pages/play.tsx', 'src/learn/pages/step.tsx', 'src/learn/pages/speak.tsx', 'src/learn/pages/talk.tsx', 'src/learn/pages/record.tsx',
  // Round 3: Gurdwara cards and Baby names
  'src/gurdwaras/PlaceCard.tsx', 'app/names.tsx',
  // My Gurdwaras (feat_gurdwara_follow)
  'app/my-gurdwaras.tsx', 'app/gurdwaras.tsx', 'app/historic-gurdwaras.tsx', 'app/sangrand.tsx', 'app/calendar.tsx', 'src/calendar/Layout.tsx', 'src/simran/WeekBars.tsx', 'src/simran/Timer.tsx',
  // The falling notes game (feat_harm_game); Learn Harmonium home calls it chromeT, as ct there is the 30-day course's
  'src/harmonium/pages/game.tsx', 'src/harmonium/pages/game-play.tsx', 'src/harmonium/pages/index.tsx',
  // Learn Harmonium: Drone and practice (feat_harm_drone)
  'src/harmonium/pages/drone.tsx', 'src/harmonium/droneUi.tsx',
  // Learn Harmonium screens other than the tutor (src/harmonium/screenStrings.ts)
  'src/harmonium/pages/glossary.tsx', 'src/harmonium/pages/key.tsx', 'src/harmonium/pages/instrument.tsx', 'src/harmonium/pages/lesson.tsx', 'src/harmonium/pages/practice.tsx', 'src/harmonium/pages/play.tsx', 'src/harmonium/screens.tsx',
  'src/harmonium/pages/missed.tsx', 'src/harmonium/pages/shabads.tsx', 'src/harmonium/pages/shabad.tsx', 'src/harmonium/pages/step.tsx', 'app/sing/[id].tsx',
  'src/harmonium/components.tsx', 'src/harmonium/coachUi.tsx', 'src/harmonium/Keyboard.tsx', 'src/harmonium/GameBoard.tsx'];
const missing = [];
for (const f of files) {
  const src = readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  const name = f === 'src/harmonium/pages/index.tsx' ? 'chromeT' : 'ct';
  const call = name === 'ct' ? /\bct\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g : /\bchromeT\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g;
  for (const m of src.matchAll(call)) {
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
// The five screen names (B3) have drafts in the check file for the native reader.
const names = readFileSync(new URL('../../docs/NATIVE-CHECK-SCREEN-NAMES.csv', import.meta.url), 'utf8');
for (const en of ['Learn Gurmukhi / Punjabi', 'Alphabet and sounds', 'The 35 letters, the vowel signs and letter practice.', 'Step by step from zero', 'Never read Gurmukhi before? Learn it one small step at a time, from the first letter to the Mool Mantar.', 'Step by step', 'My progress', 'My progress in the games', 'Kirtan']) {
  assert.ok(CHROME_TEXT[en], `no draft written: ${en}`);
  assert.equal(chromeText('pa', en, undefined, false), en, `switch off keeps English: ${en}`);
  assert.equal(chromeText('hi', en, undefined, false), en, `switch off keeps English: ${en}`);
  assert.ok(names.includes('"' + en + '","' + CHROME_TEXT[en].pa + '","' + CHROME_TEXT[en].hi + '"'), `check file differs from the app: ${en}`);
}

// Every screen that uses useChrome(): a ct() whose text is chosen by a condition (ct(x ? 'A' : 'B')) must have both words
// written or listed as waiting, so no screen shows half Punjabi and half English by mistake.
import { readdirSync, statSync } from 'node:fs';
const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = dir + '/' + n; return statSync(p).isDirectory() ? (n === 'node_modules' ? [] : walk(p)) : /\.tsx$/.test(n) ? [p] : []; });
const root = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1').replace(/%20/g, ' ');
const unmatched = [];
for (const f of [...walk(root + 'app'), ...walk(root + 'src')]) {
  const src = readFileSync(f, 'utf8');
  if (!src.includes('useChrome')) continue;
  for (const m of src.matchAll(/\bct\(/g)) {
    let d = 1, j = m.index + 3;
    for (; j < src.length && d > 0; j++) { const c = src[j]; if (c === '(') d++; else if (c === ')') d--; }
    const call = src.slice(m.index + 3, j - 1);
    if (!/\?/.test(call)) continue;
    for (const q of call.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)) {
      const k = (q[1] ?? q[2]).replace(/\\'/g, "'");
      if (k.length < 4 || !/^[A-Z]/.test(k) || !/ /.test(k) && /^[A-Z][A-Z]+$/.test(k)) continue;
      if (!CHROME_TEXT[k] && !PENDING_NATIVE.includes(k)) unmatched.push(f.slice(root.length) + ': ' + k.slice(0, 80));
    }
  }
}
assert.deepEqual(unmatched, [], 'ct() with a condition has text with no Punjabi/Hindi:\n' + unmatched.join('\n'));

// With the switch on, ct() text is Gurmukhi or Devanagari. A <Text> that shows it straight from a fixed `type.x` style keeps
// the English line height (1.4 for type.small), so Gurmukhi vowel signs are cut (docs/DESIGN-RULES.md: at least 1.9).
// typo('x', text) picks the right face and line height for the script, so every such <Text> must use it.
const shortLines = [];
for (const f of [...walk(root + 'app'), ...walk(root + 'src')]) {
  const src = readFileSync(f, 'utf8');
  if (!src.includes('useChrome')) continue;
  for (const m of src.matchAll(/>\s*\{ct\(/g)) {
    const open = Math.max(...[...src.slice(0, m.index).matchAll(/<Text[\s>]/g)].map((x) => x.index), -1); // not <TextBox
    if (open < 0 || src.lastIndexOf('</Text>', m.index) > open) continue;
    const tag = src.slice(open, m.index + 1);
    if (/\btype\.\w+/.test(tag) && !/\btypo\(/.test(tag)) shortLines.push(f.slice(root.length) + ':' + src.slice(0, m.index).split('\n').length);
  }
}
assert.deepEqual(shortLines, [], 'ct() text in a fixed type style (use typo):\n' + shortLines.join('\n'));
// The same for a <Text> whose words come through ct by another road: a helper handed ct (readAgo(at, ct), calendarLine(d,
// ct)), ct inside a condition or a join. Any mention of ct among a <Text>'s children counts.
const roundabout = [];
for (const f of [...walk(root + 'app'), ...walk(root + 'src')]) {
  const src = readFileSync(f, 'utf8');
  if (!src.includes('useChrome')) continue;
  for (const m of src.matchAll(/<Text[\s>]/g)) {
    let d = 0, j = m.index + 5; // the end of the opening tag: the first '>' outside braces
    for (; j < src.length; j++) { const c = src[j]; if (c === '{') d++; else if (c === '}') d--; else if (c === '>' && d === 0) break; }
    if (src[j - 1] === '/') continue; // <Text ... />
    const close = src.indexOf('</Text>', j);
    if (close < 0) continue;
    const head = src.slice(m.index, j), kids = src.slice(j + 1, close);
    if (/\bct\b/.test(kids) && /\btype\.\w+/.test(head) && !/\btypo\(/.test(head)) roundabout.push(f.slice(root.length) + ':' + src.slice(0, m.index).split('\n').length);
  }
}
assert.deepEqual(roundabout, [], 'text made with ct in a fixed type style (use typo):\n' + roundabout.join('\n'));
// Pieces that show words handed to them by a screen that translates them: Home's hero and tiles, a Gurdwara card's
// buttons, a Nitnem row. The greeting keeps its italic serif only for English (latinText): that face has no Gurmukhi.
const read = (p) => readFileSync(root + p, 'utf8');
for (const [p, wants] of [
  ['src/home/PolishHero.tsx', ["typo('title', greeting)", 'latinText(greeting) && { fontFamily: fonts.serifItalic }', "typo('small', date)", "typo('small', resume.label)", "typo('heading', resume.title)", "typo('label', q.label)"]],
  ['src/gurdwaras/Action.tsx', ["typo('label', label)"]],
  // The pages with those buttons take them from there, none draws its own.
  ...['src/gurdwaras/PlaceCard.tsx', 'app/gurdwaras.tsx', 'app/my-gurdwaras.tsx', 'app/historic-gurdwaras.tsx'].map((p) => [p, ['/Action\'']]),
  ['src/nitnem/PolishRows.tsx', ["typo('title', title)", "typo('body', title)"]],
  ['app/(tabs)/index.tsx', ["typo('heading', baniName)", 'latinText(greeting(today.getHours(), ct)) && { fontFamily: fonts.serifItalic }']],
]) for (const w of wants) assert.ok(read(p).includes(w), p + ': ' + w);
assert.ok(!/serifItalic[^\n]*\{greeting/.test(read('src/home/PolishHero.tsx').replace(/latinText\(greeting\) && \{ fontFamily: fonts\.serifItalic \}/, '')), 'the greeting is not always in the italic serif');
// The shared pieces that show words handed to them (Button, a section's action, a switch row) set them with typo() too.
const ui = readFileSync(new URL('../ui.tsx', import.meta.url), 'utf8');
for (const want of ["typo('bodyStrong', title)", "typo('label', action)", "typo('body', label)", "typo('small', detail)"]) assert.ok(ui.includes(want), 'src/ui.tsx: ' + want);

// The tab bar's labels and the screens' header titles are set in one style for every text, so typo() cannot pick the
// face. Mukta Mahee and Tiro Gurmukhi have no Devanagari: with Hindi chosen they must take the Hindi face (chromeFace).
assert.equal(chromeFace('hi', 'MuktaMahee_500Medium', 'Mukta_400Regular'), 'Mukta_400Regular');
assert.equal(chromeFace('pa', 'MuktaMahee_500Medium', 'Mukta_400Regular'), 'MuktaMahee_500Medium', 'Mukta Mahee draws Gurmukhi');
assert.equal(chromeFace('en', 'TiroGurmukhi_400Regular', 'TiroDevanagariHindi_400Regular'), 'TiroGurmukhi_400Regular');
{
  const tabs = read('app/(tabs)/_layout.tsx'), rootLayout = read('app/_layout.tsx');
  assert.ok(/tabBarLabelStyle: \{ fontFamily: chromeFace\(lang, [^)]*, fonts\.devanagari\)/.test(tabs), 'tab labels: Hindi face');
  assert.ok(tabs.includes('headerTitleStyle: { fontFamily: chromeFace(lang, fonts.serif, fonts.devanagariSerif)'), 'tab headers: Hindi face');
  assert.ok(tabs.includes('const lang = useChromeLang()'), 'tab layout: the language follows the switch');
  assert.ok(rootLayout.includes('headerTitleStyle: { fontFamily: chromeFace(chromeLang, fonts.serif, fonts.devanagariSerif)'), 'screen headers: Hindi face');
  assert.ok(rootLayout.includes('const chromeLang = useChromeLang()'), 'root layout: the language follows the switch');
  for (const [f, s] of [['app/(tabs)/_layout.tsx', tabs], ['app/_layout.tsx', rootLayout]]) assert.ok(!/(tabBarLabelStyle|headerTitleStyle): \{ fontFamily: fonts\./.test(s), f + ': no fixed face for translated words');
}

console.log(`chrome-i18n: ${n} strings ok, ${PENDING_NATIVE.length} waiting for a native reader`);
