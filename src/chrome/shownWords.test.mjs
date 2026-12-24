// The words found in English when every screen was opened in Punjabi and in Hindi (job 8, 24 Dec 2026): dates, the calendar's
// days, the groups of links, the in-app keyboard, Credits, the reader's messages, and the language a screen starts in.
// Run: npm run test:shown-words
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CHROME_TEXT, chromeText } from './strings.ts';
import { saidIn } from './said.ts';
import { localDate, writtenDate } from './dates.ts';
import { eventTitle, calendarOf } from '../calendar/logic.ts';
import { nanakshahiSpan } from '../calendar/nanakshahi.ts';
import { cleanRows, groupsOf, sectionsOf, eventIn, detailOf } from '../officiallinks/logic.ts';
import { KB_TEXT, LANG_HINT_IN, LANG_WORD } from '../keyboard/logic.ts';
import { loadMessage } from '../offline/logic.ts';
import { bornText, gurushipLabel, toGurus } from '../gurus/logic.ts';
import { listLine } from '../gurus/cards.ts';
import * as CREDITS from '../credits/records.ts';
import { notHereLine } from '../links/webFrame.ts';
import { folderName, SEED_FOLDERS } from '../favourites/logic.ts';
import { TEXT as OWNER } from '../locallibrary/logic.ts';
await (await import('../words/words.ts')).loadWords('pa'); // the Punjabi and Hindi words are a file of their own: a page reads them in before it draws

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const seed = (n) => JSON.parse(read(`src/data/seed/${n}.json`));
const LETTERS = { pa: /[\u0A00-\u0A7F]/, hi: /[\u0900-\u097F]/ }, OTHER = { pa: /[\u0904-\u0939]/, hi: /[\u0A00-\u0A7F]/ };
// Names that stay as their owners write them.
const NAMES = /SikhNet( Play)?|SikhLive\.com|SGPC|BaniDB|YouTube|SoundCloud|Apple Music|Wikimedia( Commons)?|SIL Open Font Licence 1\.1|CC BY-SA 4\.0|CC0|1280 px|[a-z]+(?:\.[a-z]+)+(?:\/[\w.-]+)?|scripts\/scan-gurmat\.mjs|Fred the Oyster|\bA (?:ਤੋਂ|से) Z/g;
const own = (lang, text, what) => {
  assert.match(text, LETTERS[lang], `${what} is not in ${lang}: ${text}`);
  assert.doesNotMatch(text, OTHER[lang], `${what} is in the other language: ${text}`);
  assert.doesNotMatch(text.replace(NAMES, ''), /[A-Za-z]{2}/, `${what} still holds English: ${text}`);
};
const ct = (lang) => (en, v) => chromeText(lang, en, v);
let n = 0;
const ok = (name) => { n++; console.log('ok  :', name); };

for (const lang of ['pa', 'hi']) {
  // Dates: the day before the month, from our own names, so a browser with no such dates cannot answer in English.
  const d = new Date(2026, 11, 26);
  for (const o of [undefined, { weekday: 'long', day: 'numeric', month: 'long' }, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }, { weekday: 'narrow' }, { month: 'long', year: 'numeric' }]) own(lang, localDate(d, `${lang}-IN`, o), 'a date');
  assert.match(localDate(d, `${lang}-IN`), /^26 /);
  for (const w of ['16 Dec 2026', '12 Sept 2026', 'Oct 2020', '31 March 1504']) own(lang, writtenDate(w, lang), 'a written date');
  assert.equal(writtenDate('Bhai Daya 2020', lang), 'Bhai Daya 2020', 'not a date: left alone');
  // The calendar.
  for (const e of seed('events')) {
    if (lang === 'hi') own('hi', eventTitle(e, 'hi'), 'a calendar day');
    own(lang, calendarOf(e.note, ct(lang), lang), 'the calendar line');
  }
  for (let m = 1; m <= 12; m++) own(lang, nanakshahiSpan(2026, m)[lang], 'the Nanakshahi months');
  // The groups and sections of the lists of links; a group named after a person or a jatha is a name.
  const person = /Singh|Kaur|Sant |Bhai |Giani|Khehra|Bibian|Taksal|Guru /;
  for (const f of readdirSync(new URL('../data/seed/', import.meta.url)).filter((x) => /_links\.json$/.test(x) && !/^sikhnet_play/.test(x))) {
    const list = f.replace('.json', ''), rows = cleanRows(seed(list));
    for (const s of sectionsOf(list, rows)) {
      if (!['YouTube', 'SoundCloud', 'Apple Music', 'SikhNet'].includes(s)) own(lang, chromeText(lang, s), `the section ${s} of ${list}`);
    }
    for (const g of groupsOf(rows, '')) if (!person.test(g.name) && g.name !== 'SikhNet' && g.name !== 'Harman Radio' && !/history|^The (1|Bh)|Martyrs|Great/.test(g.name)) own(lang, saidIn(lang, g.name), `the group ${g.name} of ${list}`);
    for (const r of rows) if (r.event) own(lang, eventIn(r.event, ct(lang), lang), `the line ${r.event} of ${list}`);
  }
  assert.equal(eventIn('Oct 2020', ct('en'), 'en'), 'Oct 2020');
  // The in-app keyboard, the reader's messages, Credits, the Gurus, the two folders, the owner's page.
  for (const w of [...Object.values(KB_TEXT), ...Object.values(LANG_WORD)]) own(lang, chromeText(lang, w), 'a key');
  own(lang, LANG_HINT_IN[lang].filter((_, i) => i !== 1 && i !== 3).join(''), 'the hint under a box');
  for (const m of [loadMessage({ status: 404 }, false), loadMessage({ code: 'slow' }, false), loadMessage(null, true), loadMessage(null, false)]) own(lang, chromeText(lang, m), 'a reader message');
  for (const r of [...CREDITS.fontsShown(), ...CREDITS.photosShown(), ...CREDITS.audioShown()]) if (r.note) own(lang, chromeText(lang, r.note), 'a credit note');
  own(lang, chromeText(lang, CREDITS.KHANDA_CREDIT), 'the Khanda credit');
  own(lang, notHereLine('https://fonts.google.com/x', ct(lang)), 'a page not shown here');
  own(lang, notHereLine('https://sgpc.net/x', ct(lang)), 'a page not shown here');
  for (const g of toGurus(seed('gurus'))) { own(lang, chromeText(lang, g.name), 'a Guru\'s name'); own(lang, listLine(g, ct(lang)), 'the guruship'); own(lang, gurushipLabel(g, ct(lang)), 'the guruship'); own(lang, bornText(g.born, ct(lang), lang), 'the birth'); }
  for (const f of SEED_FOLDERS) own(lang, folderName(f, ct(lang)), 'a folder');
  assert.equal(folderName({ id: 'f-kirtan', name: 'Morning' }, ct(lang)), 'Morning', 'a folder the person named keeps its name');
  for (const w of Object.values(OWNER)) own(lang, chromeText(lang, w), 'my private library');
  ok(`${lang}: dates, calendar, links, keyboard, reader, Credits, Gurus, folders`);
}

// The names of the banis in Punjabi and Hindi are BaniDB's own, from its list, and nothing typed in the code.
{
  const src = read('src/nitnem/baniIn.ts');
  assert.match(src, /pa: b\.gurmukhi, hi: b\.hi/);
  assert.doesNotMatch(src, /[\u0900-\u097F\u0A00-\u0A7F]/, 'no bani name is typed in the code');
  for (const f of ['app/(tabs)/nitnem.tsx', 'app/(tabs)/index.tsx', 'src/home/NitnemNow.tsx', 'src/home/TodayBlock.tsx', 'app/amritvela-routine/index.tsx', 'app/paath/index.tsx', 'app/favorites.tsx']) assert.match(read(f), /baniIn\(/, `${f}: a bani's name in the app language`);
  ok('bani names');
}

// A screen with its own language chips starts in the app language (docs/DESIGN-RULES.md, Language), never always in English.
for (const [f, want] of [['src/review/components.tsx', 'picked ?? app'], ['app/daily-quote.tsx', 'lang: app'], ['app/status-cards.tsx', 'lang: app'], ['app/ask.tsx', 'picked ?? app'], ['src/dailyquote/SavedQuotes.tsx', 'picked ?? app'], ['app/affirmations/lists.tsx', 'picked ?? lang']]) {
  assert.ok(read(f).includes(want), `${f}: starts in the app language`);
}
assert.match(read('src/home/StoryOfTheDay.tsx'), /on\(FLAG\.sakhisMore\) \? app : 'en'/, 'Home shows the Punjabi or Hindi story only where the server sends it');
ok('screens start in the app language');
// Words in the app language take their face and line height from typo(): the English line (about 1.4) cuts the signs above and
// below Punjabi and Hindi letters. The Learn Harmonium pages keep their own sizes and are not read here.
{
  const files = (dir) => readdirSync(new URL('../../' + dir + '/', import.meta.url), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : e.name.endsWith('.tsx') ? [`${dir}/${e.name}`] : []));
  const low = [...files('app'), ...files('src')].filter((f) => !/harmonium/.test(f)).filter((f) => /<(?:Animated\.)?Text[^>]*style=\{\[?type\.\w+[^>]*\}>\{(?:ct|at|tr|say)\(/.test(read(f)));
  assert.deepEqual(low, [], 'use typo(kind, words) here, not type.kind');
  // The top bars: the platform's own line is 1.0, which cut 2.5 to 4 px off the signs of a 19 px title.
  for (const f of ['app/_layout.tsx', 'app/(tabs)/_layout.tsx']) assert.match(read(f), /headerTitleStyle: \{[^}]*GURMUKHI_LINE\(/, `${f}: a title in Punjabi or Hindi has room for its signs`);
  // 320 px wide: the line's three buttons (292 to 296 px) wrap, the player's controls (276 px) fit the 280 px card.
  assert.match(read('app/affirmations/list.tsx'), /flexWrap: 'wrap', flexShrink: 1, justifyContent: 'flex-end'/);
  assert.match(read('src/nitnem/PolishRows.tsx'), /under = k >= LARGE_TEXT/, 'at large text the word goes under the name of the bani');
  ok('line heights and narrow phones');
}
assert.ok(Object.keys(CHROME_TEXT).length > 3500);
console.log(`shown-words: ${n} groups ok`);
