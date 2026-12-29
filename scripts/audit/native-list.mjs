// Writes docs/NATIVE-READER-LIST.md: every user-facing Punjabi or Hindi string that is missing or still English, from the
// offline scanners in scripts/audit/translations.mjs. Run: node scripts/audit/native-list.mjs  (no network, no packages)
import { READING_TEXT } from '../../src/reading/text.ts';
import { COMPUTER } from '../../src/affirmations/computerText.ts';
import { READ_AUDIO_TEXT } from '../../src/readaudio/text.ts';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HARM_SCREEN_GROUPS } from '../../src/harmonium/screenStrings.ts';
import { HARM_LESSON_GROUPS } from '../../src/harmonium/lessonStrings.ts';
import { DASAM_STARTS } from '../../src/sources/logic.ts';
import { SHELL_GROUPS } from '../../src/chrome/shellStrings.ts';
import { PAGE_GROUPS } from '../../src/chrome/pageStrings.ts';
import { PLAIN_GROUPS } from '../../src/chrome/plain/index.ts';
import { LESSON_GROUPS, LESSON_LETTERS, LESSON_MEANINGS, LESSON_SIGNS } from '../../src/learn/lessonText.ts';
import * as FAV from '../../src/favourites/translations.ts';
import { S as FAV_EN } from '../../src/favourites/strings.ts';
import { N as NITNEM_EN } from '../../src/favourites/nitnemStrings.ts';
import { ROOT, scanTables, tableProblems, scanEnglishInScreens } from './translations.mjs';
import { LISTEN_TEXT, LISTEN_IN_CONTEXT } from '../../src/listen/words.ts';
import { LEARN_AREA } from '../../src/chrome/learnArea.ts';
import { CHROME_TEXT } from '../../src/chrome/strings.ts';
import { S as POTHI_EN } from '../../src/pothi/strings.ts';
import { POTHI_HI, POTHI_PA } from '../../src/pothi/translations.ts';
import { SIDH_GOSHT_WORDS } from '../../src/officiallinks/words.ts';
import { WORDS as PROFESSIONAL_WORDS } from '../../src/professionals/logic.ts';
import { DRAFT_NOTE, POLICY_TEXT } from '../../src/privacy/translations.ts';
import { LANG_HINT_IN } from '../../src/keyboard/logic.ts';
import { WORDS as REMIND } from '../../src/calendar/remindStrings.ts';
import { A as ALL_DAY } from '../../src/affirmations/allDayText.ts';
import { V as BG_VOICE } from '../../src/affirmations/bgvoiceText.ts';
import ALERT_WORDS from '../../backend/alertwords.js';
import DASH_LONG from '../../backend/adminwordslong.js';
import DASH_WORDS from '../../backend/adminwordspage.js';

// The drafts of the daily screens (Round 4 block of src/chrome/strings.ts, each under a comment "<screen>: new drafts (24 Dec 2026)").
function dailyDrafts() {
  const src = fs.readFileSync(path.join(ROOT, 'src', 'chrome', 'strings.ts'), 'utf8').replace(/\r\n/g, '\n');
  const begin = src.indexOf('// Round 4 (feature/words-daily'), end = src.indexOf('};\n\n// Job 217');
  if (begin < 0 || end < begin) return [];
  let screen = 'Calendar (app/calendar.tsx, src/calendar)';
  const rows = [];
  for (const line of src.slice(begin, end).split('\n')) {
    const c = /^  \/\/ (.+?): new drafts \(24 Dec 2026\)/.exec(line);
    if (c) { screen = c[1]; continue; }
    const m = /^  ('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"):\s*\{ pa:/.exec(line);
    if (!m) continue;
    const key = m[1].slice(1, -1).replace(/\\'/g, "'").replace(/\\"/g, '"');
    const v = CHROME_TEXT[key];
    if (v) rows.push({ screen, en: key, pa: v.pa, hi: v.hi });
  }
  return rows;
}

const HOW_TO_START = JSON.parse(fs.readFileSync(new URL('../../desktop/affirmations/how-to-start.json', import.meta.url), 'utf8'));

// Entries the table scanner finds that are not words a person reads: type shapes, empty holders filled at run time,
// option keys and review markers.
const notWords = (e) =>
  (e.en == null && [e.pa, e.hi].every((v) => v == null || v === '' || /^[a-z][a-z\-]*$/.test(v))) ||
  ([e.en, e.pa, e.hi].every((v) => v == null || /^[a-z][a-z\-]*$/.test(v)));

// Whose part a file is, so each list goes to the right reader and worker.
const AREA = [
  [/harmonium/, 'Learn Harmonium (another worker\'s part: listed only)'],
  [/familytree/, 'Family tree'],
  [/learn|gurmukhi/, 'Learn Gurmukhi / Punjabi'],
  [/voice/, 'Hear your lessons'],
  [/sing|kirtan|library|listen|paath|radio|sikhnet/, 'Listen, Library and Sing'],
  [/sggs|bani|granths|gutkas|sources|pothi|reader|Reader|hukamnama|sehaj|vyakhya|sangrand/, 'Gurbani reading'],
  [/_layout/, 'Top bar screen titles'],
];
const areaOf = (f) => (AREA.find(([re]) => re.test(f)) || [null, 'Other screens'])[1];

// New Punjabi and Hindi drafts written as screen tables (each is read through src/chrome/strings.ts): one row each.
const DRAFT_GROUPS = [...HARM_SCREEN_GROUPS, ...HARM_LESSON_GROUPS, ...SHELL_GROUPS, ...PAGE_GROUPS, ...PLAIN_GROUPS, ...LESSON_GROUPS,
  { where: 'src/learn/lessonText.ts: the names of the letters', text: LESSON_LETTERS },
  { where: 'src/learn/lessonText.ts: the names of the vowel signs and signs', text: LESSON_SIGNS },
  { where: 'src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself)', text: LESSON_MEANINGS },
  { where: 'src/sources/logic.ts: where a text of Dasam Bani starts (the Hindi is the new draft; the Punjabi is BaniDB\'s page heading)', text: Object.fromEntries(DASAM_STARTS.map((s) => [s.en, { pa: s.pa, hi: s.hi }])) }];

// Tables with one object of words for each language ({ key: words }): a line made by a function is shown with sample values.
const said = (v) => (typeof v === 'function' ? v(...Array.from({ length: v.length }, (_, i) => 3 + i)) : v);
function wordTable(where, en, pa, hi) {
  return Object.keys(en).flatMap((k) => (en[k] && typeof en[k] === 'object' ? wordTable(where, en[k], pa[k], hi[k]) : [{ where, en: said(en[k]), pa: said(pa[k]), hi: said(hi[k]) }]));
}
// Tables with the three languages side by side ({ key: { en, pa, hi } }).
const sideBySide = (where, table) => Object.values(table).map((v) => ({ where, en: v.en, pa: v.pa, hi: v.hi }));
const WORD_TABLES = [
  ...sideBySide('src/reading/text.ts (choosing the letters and meanings on every Gurbani page, and the languages of our own pages)', READING_TEXT),
  ...sideBySide('src/readaudio/text.ts (recordings on every reading page)', READ_AUDIO_TEXT),
  ...sideBySide('src/affirmations/computerText.ts (Positive affirmations on a computer)', COMPUTER),
  ...wordTable('desktop/affirmations/how-to-start.json (the three steps with the Windows program, also inside its folder)', ...['en', 'pa', 'hi'].map((l) => ({ ...HOW_TO_START[l], steps: { ...HOW_TO_START[l].steps } }))),
  ...wordTable('src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number)', FAV_EN, FAV.FAV_PA, FAV.FAV_HI),
  ...wordTable('src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number)', NITNEM_EN, FAV.NITNEM_PA, FAV.NITNEM_HI),
  ...wordTable('src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number)', POTHI_EN, POTHI_PA, POTHI_HI),
  ...Object.values(SIDH_GOSHT_WORDS).map((x) => ({ where: 'src/officiallinks/words.ts (Sidh Gosht)', ...x })),
  ...Object.values(PROFESSIONAL_WORDS).map((x) => ({ where: 'src/professionals/logic.ts (Punjabi and Sikh Professionals)', ...x })),
  { where: 'src/keyboard/logic.ts LANG_HINT_IN (the line under a box that takes three keypads)', en: LANG_HINT_IN.en.join(''), pa: LANG_HINT_IN.pa.join(''), hi: LANG_HINT_IN.hi.join('') },
  ...['webPushAsk', 'webPushBlocked', 'webPushLater', 'webDaily'].map((k) => ({ where: 'src/calendar/remindStrings.ts (what the website says about reminders while it is closed)', en: REMIND.en[k], pa: REMIND.pa[k], hi: REMIND.hi[k] })),
  ...[ALL_DAY.batteryHow, BG_VOICE.batteryFree, BG_VOICE.batteryLimited].map((w) => ({ where: 'src/affirmations/allDayText.ts and bgvoiceText.ts (the phone\'s own battery setting for the app)', ...w })),
  ...Object.values(ALERT_WORDS.WORDS).map((w) => ({ where: 'backend/alertwords.js (the notification itself; {name} is a paper, {n} and {m} are numbers)', ...w })),
];

const md =(s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

export function buildList() {
  const problems = tableProblems(scanTables()).filter((e) => !notWords(e));
  const english = scanEnglishInScreens();
  const out = [];
  out.push('# Native reader list: Punjabi and Hindi that is missing or still English');
  out.push('');
  out.push('Made by `node scripts/audit/native-list.mjs` (offline audit, 22 Dec 2026). Run it again after any change; do not edit by hand.');
  out.push('It reads the code only: nothing here was checked by a native reader, and nothing here is Gurbani (Gurbani comes from BaniDB).');
  out.push('');
  out.push('How the app shows languages: most screens are English in code; the main screens follow the app language through `feat_chrome_i18n` (src/chrome/strings.ts), and some features keep their own `{ en, pa, hi }` tables. A string in part B stays English when the app language is Punjabi or Hindi.');
  out.push('');
  out.push('Already written but still waiting for a native check (not repeated here): docs/NATIVE-READER-LIST-DASHBOARD.md (the dashboard in Punjabi), docs/NATIVE-READER-PACK.html, docs/native-reader-pack.csv, docs/NATIVE-CHECK-217.csv, docs/NATIVE-CHECK-ALARM.csv, docs/NATIVE-CHECK-AMRITVELA-ROUTINE.csv, docs/NATIVE-CHECK-SCREEN-NAMES.csv, and `PENDING_NATIVE` in src/chrome/strings.ts.');
  out.push('');
  out.push('## New in this audit: drafts to check');
  out.push('');
  out.push('| Where | English | Punjabi draft | Hindi draft |');
  out.push('|---|---|---|---|');
  out.push('| src/page/wayOnText.ts (button on every switched-off or bad-link card) | Go to Home | ਮੁੱਖ ਪੰਨੇ ਤੇ ਜਾਓ | होम पेज पर जाएँ |');
  out.push('| src/page/wayOnText.ts (card of a switched-off screen) | This part of the app is not switched on. | ਐਪ ਦਾ ਇਹ ਹਿੱਸਾ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप का यह हिस्सा चालू नहीं है। |');
  out.push('| src/search/logic.ts (search result name; reused from src/chrome/strings.ts, was English) | Positive affirmations | ਸਕਾਰਾਤਮਕ ਕਥਨ | सकारात्मक कथन |');
  out.push('| src/search/logic.ts (search result name; reused from src/chrome/strings.ts, was English) | Gentle reminders | ਕੋਮਲ ਯਾਦ-ਦਹਾਨੀਆਂ | कोमल अनुस्मारक |');
  for (const r of WORD_TABLES) out.push(`| ${md(r.where)} (NEW DRAFT) | ${md(r.en)} | ${md(r.pa)} | ${md(r.hi)} |`);
  for (const g of DRAFT_GROUPS) for (const [en, v] of Object.entries(g.text)) out.push(`| ${md(g.where)} (NEW DRAFT) | ${md(en)} | ${md(v.pa)} | ${md(v.hi)} |`);
  out.push('');
  // The listening screens' table (src/listen/words.ts): every line is a new draft, written for a native reader to check.
  const listen = Object.entries(LISTEN_TEXT);
  const context = Object.entries(LISTEN_IN_CONTEXT);
  out.push(`## Listening screens: drafts for a native reader (${listen.length + context.length})`);
  out.push('');
  out.push('Radio, Kirtan library, Listen, Katha, Videos, downloads (Saved for offline), the player and Sing. Every line is a DRAFT written on 24 Dec 2026, NOT read by a native speaker. They are in src/listen/words.ts and show only with feat_chrome_i18n on and Punjabi or Hindi as the app language. No Gurbani, BaniDB text or person\'s name is in them. When a line is checked, correct it in src/listen/words.ts and run this script again.');
  out.push('');
  out.push('| English | Punjabi draft | Hindi draft | Status |');
  out.push('|---|---|---|---|');
  for (const [en, v] of listen) out.push(`| ${md(en)} | ${md(v.pa)} | ${md(v.hi)} | draft, needs a native reader |`);
  for (const [en, v] of context) out.push(`| ${md(en)} (of a kirtan: its subject) | ${md(v.pa)} | ${md(v.hi)} | draft, needs a native reader |`);
  out.push('');
  // The Learn area's words (src/chrome/learnArea.ts): every one a new draft, listed screen by screen for the native reader.
  const learnRows = Object.entries(LEARN_AREA).reduce((n, [, words]) => n + Object.keys(words).length, 0);
  out.push(`### Drafts for a native reader: Learn Gurmukhi and its games, Baby names, Gurus, Sakhis, History (${learnRows})`);
  out.push('');
  out.push('Written in src/chrome/learnArea.ts and shown while `feat_chrome_i18n` is on. Every line is a DRAFT for a native reader: none has been checked by a Punjabi or Hindi speaker. No Gurbani, BaniDB text or person\'s name is in it. "Screen" is the file the words are grouped under; the words may also show in the pieces that screen uses.');
  out.push('');
  out.push('| Screen | English | Punjabi draft | Hindi draft |');
  out.push('|---|---|---|---|');
  for (const [file, words] of Object.entries(LEARN_AREA)) for (const [en, v] of Object.entries(words)) out.push(`| ${file} | ${md(en)} | ${md(v.pa)} | ${md(v.hi)} |`);
  out.push('');
  // The Privacy policy page (src/privacy/translations.ts): a promise, so the reader checks the meaning as well as the language.
  const policy = Object.entries(POLICY_TEXT);
  out.push(`## Privacy policy page: drafts for a native reader (${policy.length + 3})`);
  out.push('');
  out.push('Written on 24 Dec 2026 in src/privacy/translations.ts, NOT read by a native speaker. The English itself still waits for the owner. This page is a promise to the people who use the app, so please check that each line says exactly what the English says, no more and no less ("only", "may", "never", numbers, days, who gets what), and then the language. {holes} are the owner\'s details. Until these are checked the page says at the top that it is a draft and that the English counts. When a line is checked, correct it in that file and run this script again.');
  out.push('');
  out.push('| English | Punjabi draft | Hindi draft |');
  out.push('|---|---|---|');
  const NOTE = { note: '(above a translation) This translation is still a draft and waits to be checked. Until then the English text is the one that counts.', readEnglish: '(button) Read this page in English', readBack: '(button) Read this page in Punjabi / in Hindi' };
  for (const [k, en] of Object.entries(NOTE)) out.push(`| ${en} | ${md(DRAFT_NOTE.pa[k])} | ${md(DRAFT_NOTE.hi[k])} |`);
  for (const [en, v] of policy) out.push(`| ${md(en)} | ${md(v.pa)} | ${md(v.hi)} |`);
  out.push('');
  const daily = dailyDrafts();
  out.push(`## Drafts for the daily screens (${daily.length}): written 24 Dec 2026, NOT read by a native speaker`);
  out.push('');
  out.push('Home, Hukamnama, Sangrand, Calendar and reminders, Gurdwaras, Simran. They are in the table of src/chrome/strings.ts (shown when `feat_chrome_i18n` is on and the app language is Punjabi or Hindi) and (below) for the reader to correct; a CSV copy, docs/NATIVE-CHECK-DAILY.csv, is only on the machine that made it, because *.csv is git-ignored; the Hukamnama button labels are in `TEXT` of src/dailyhukamnama/logic.ts. Event titles, Gurdwara names, people\'s names and all Gurbani stay as they are. The Latin names Guru Arjan Dev Ji and Barah Maha Majh are kept on purpose.');
  out.push('');
  out.push('| Screen | English | Punjabi draft | Hindi draft |');
  out.push('|---|---|---|---|');
  for (const r of daily) out.push(`| ${md(r.screen)} | ${md(r.en)} | ${md(r.pa)} | ${md(r.hi)} |`);
  out.push('');
  out.push(`## A. Tables with a Punjabi or Hindi line missing or still English (${problems.length})`);
  out.push('');
  out.push('Each row is one `{ en, pa, hi }` entry. "Missing" means the app falls back to another language for it.');
  out.push('');
  const byAreaA = new Map();
  for (const p of problems) { const a = areaOf(p.file); if (!byAreaA.has(a)) byAreaA.set(a, []); byAreaA.get(a).push(p); }
  for (const [a, rows] of byAreaA) {
    out.push(`### ${a} (${rows.length})`);
    out.push('');
    out.push('| Where | Problem | English | Punjabi now | Hindi now |');
    out.push('|---|---|---|---|---|');
    for (const p of rows) out.push(`| ${p.file}:${p.line} | ${p.why.join(', ')} | ${md(p.en ?? p.key)} | ${md(p.pa) || '(none)'} | ${md(p.hi) || '(none)'} |`);
    out.push('');
  }
  out.push(`## B. English written straight into a screen, with no Punjabi or Hindi (${english.length})`);
  out.push('');
  out.push('Each needs a Punjabi and a Hindi line, then the screen must read it through a table (for the main screens, `ct()` and src/chrome/strings.ts). `${...}` is a value filled in at run time. Kind is where it shows: `text` on screen, `title`/`label`/`body` a button or heading, `accessibilityLabel` read aloud by a screen reader, `alert` a pop-up.');
  out.push('');
  const byArea = new Map();
  for (const e of english) { const a = areaOf(e.file); if (!byArea.has(a)) byArea.set(a, []); byArea.get(a).push(e); }
  for (const [a, rows] of [...byArea].sort((x, y) => x[0].localeCompare(y[0]))) {
    out.push(`### ${a} (${rows.length})`);
    out.push('');
    out.push('| Where | Kind | English |');
    out.push('|---|---|---|');
    for (const e of rows.sort((x, y) => x.file.localeCompare(y.file) || x.line - y.line)) out.push(`| ${e.file}:${e.line} | ${e.kind} | ${md(e.text)} |`);
    out.push('');
  }
  return { text: out.join('\n'), problems: problems.length, english: english.length };
}

// The dashboard in Punjabi (backend/adminwordslong.js, backend/adminwordspage.js): a file of its own, since it has no Hindi and
// is as long as the rest together.
export function buildDashboardList() {
  const long = Object.entries(DASH_LONG), short = Object.entries(DASH_WORDS.PA).filter(([en]) => !(en in DASH_LONG)), cell = (t) => md(t).replace(/<(?=[a-z])/g, '&lt;'), rows = (l) => l.map(([en, pa]) => `| ${cell(en)} | ${cell(pa)} |`);
  return ['# Native reader list: the dashboard in Punjabi', '', 'Made by `node scripts/audit/native-list.mjs`. Run it again after any change; do not edit by hand.', '',
    'Every line is a DRAFT: no Punjabi reader has checked it. Only the owner and his helpers see these lines, and only with Punjabi chosen in the menu of the dashboard. Please check the meaning first: these are instructions, so a line that says something else than the English is worse than an English line ("only", "never", "off", numbers, what is deleted). Then the language: plain Punjabi, one word for one thing on every page.', '',
    'In a line {n1} is a number, {x1} a name or other words, {s} the s of many, <1>words</1> are bold or a link, <1/> stays as it is. They may move in the line, and must all stay. Names of files, codes and addresses stay as they are. Correct a line in the file named above its part.', '',
    `## Long lines: explanations, switches, questions, answers of the server (${long.length}), backend/adminwordslong.js`, '', '| English | Punjabi draft |', '|---|---|', ...rows(long), '',
    `## Short words: menu, headings, buttons, boxes (${short.length}), backend/adminwordspage.js`, '', '| English | Punjabi draft |', '|---|---|', ...rows(short), ''].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = buildList();
  fs.writeFileSync(path.join(ROOT, 'docs', 'NATIVE-READER-LIST.md'), r.text + '\n');
  fs.writeFileSync(path.join(ROOT, 'docs', 'NATIVE-READER-LIST-DASHBOARD.md'), buildDashboardList());
  console.log(`docs/NATIVE-READER-LIST.md: ${r.problems} table entries, ${r.english} English strings`);
}
