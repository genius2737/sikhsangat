// Hide developer notes (feat_hide_dev_notes): the rules in logic.ts, and a source scan that every developer note
// already behind ?debug=1 also checks the switch. Run from backend: npm test.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  HIDE_FLAG, chapterName, dropSourceCode, dropSourceCodes, devNoteShown, hideDevNotes, karaokeGrade, plainFileTitle, sourceChipLabel, sourceLine, unknownSource,
} from './logic.ts';

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n'); // LF, as in the repo

// ---------- The switch ----------
assert.equal(HIDE_FLAG, 'feat_hide_dev_notes');
assert.equal(hideDevNotes({ feat_hide_dev_notes: 'on' }), true);
assert.equal(hideDevNotes({ feat_hide_dev_notes: 'off' }), false);
assert.equal(hideDevNotes({}), false, 'a missing value is off');
assert.equal(hideDevNotes(null), false);
assert.equal(hideDevNotes(undefined), false);
// Off by default in the app and on the server (not in MVP_ON), and listed on the dashboard.
assert.match(read('src/content.tsx'), /feat_hide_dev_notes: 'off'/);
const server = read('backend/server.js');
assert.match(server, /key: 'feat_hide_dev_notes'/);
assert.doesNotMatch(server.match(/const MVP_ON = \[[^\]]*\]/)[0], /feat_hide_dev_notes/);
assert.match(read('backend/admin.html'), /feat_hide_dev_notes:/);

// ---------- Notes behind ?debug=1 ----------
assert.equal(devNoteShown(true, false), true, 'debug, switch off: the note shows as before');
assert.equal(devNoteShown(true, true), false, 'debug, switch on: hidden');
assert.equal(devNoteShown(false, false), false);
assert.equal(devNoteShown(false, true), false);

// ---------- Codes, letters and file names ----------
assert.equal(sourceChipLabel('D', 'Dasam Granth', false), 'D', 'switch off: exactly as before');
assert.equal(sourceChipLabel('D', 'Dasam Granth', true), 'Dasam Granth');
assert.equal(sourceChipLabel('D', '', true), 'D', 'no name known: the code stays rather than an empty chip');
assert.equal(sourceLine('D', 'Dasam Granth', false), 'BaniDB source D · Dasam Granth');
assert.equal(sourceLine('D', 'Dasam Granth', true), 'Dasam Granth');
assert.equal(unknownSource(false), '?');
assert.equal(unknownSource(true), '');
assert.equal(karaokeGrade('A', false), 'Line timing, grade A');
assert.equal(karaokeGrade('A', true), '');
assert.equal(karaokeGrade('', false), '');
assert.equal(chapterName('H11', false), 'H11');
assert.equal(chapterName('H11', true), 'Chapter 11');
assert.equal(chapterName('H01', true), 'Chapter 1');
assert.equal(chapterName('X1', true), 'X1', 'not a chapter code: kept');
assert.equal(plainFileTitle('Japji_Sahib-01.mp3', false), 'Japji_Sahib-01.mp3');
assert.equal(plainFileTitle('Japji_Sahib-01.mp3', true), 'Japji Sahib 01');
assert.equal(plainFileTitle('folder/sub/Asa di Vaar 02.MP3', true), 'Asa di Vaar 02', 'no folder path');
assert.equal(plainFileTitle('C:\\rec\\Rehras.m4a', true), 'Rehras');
assert.equal(plainFileTitle('Asa di Vaar', true), 'Asa di Vaar', 'a real title is kept exactly');
assert.equal(plainFileTitle('.mp3', true), 'Recording');
assert.equal(dropSourceCode('BaniDB source D: pages 1 to 1428, and its banis', false), 'BaniDB source D: pages 1 to 1428, and its banis');
assert.equal(dropSourceCode('BaniDB source D: pages 1 to 1428, and its banis', true), 'BaniDB source: pages 1 to 1428, and its banis');
assert.equal(dropSourceCode('BaniDB source R, and the Rehat Maryada texts BaniDB serves', true), 'BaniDB source, and the Rehat Maryada texts BaniDB serves');
assert.equal(dropSourceCode('Every BaniDB source', true), 'Every BaniDB source', 'no code: unchanged');
// Every source code in the real Granths strings, in all three languages, goes; nothing else changes.
const { S: SRC_STRINGS } = await import('../sources/strings.ts');
for (const lang of ['en', 'pa', 'hi']) {
  const plain = dropSourceCodes(SRC_STRINGS[lang], true);
  assert.equal(dropSourceCodes(SRC_STRINGS[lang], false), SRC_STRINGS[lang], 'switch off: the same table');
  for (const [k, v] of Object.entries(plain)) {
    if (typeof v !== 'string') { assert.equal(v, SRC_STRINGS[lang][k], `${lang}.${k} kept`); continue; }
    assert.doesNotMatch(v, /(source|ਸਰੋਤ|स्रोत) [A-Z]\b/, `${lang}.${k} still shows a source code`);
    assert.equal(v.replace(/\s/g, ''), SRC_STRINGS[lang][k].replace(/(BaniDB (?:source|ਸਰੋਤ|स्रोत)) [A-Z](?=[:,])/g, '$1').replace(/\s/g, ''), `${lang}.${k}: only the letter is removed`);
  }
  for (const k of ['dasamDetail', 'bhaiGurdasDetail', 'bhaiGurdasSinghDetail', 'rehitDetail']) {
    assert.doesNotMatch(SRC_STRINGS[lang][k], /(source|ਸਰੋਤ|स्रोत) [A-Z]\b/, `${lang}.${k}: no code for anyone, whatever the switch (M12)`);
  }
}

// ---------- Source scan: every developer note behind DEBUG also checks the switch ----------
const SCREENS = [
  'app/amritvela.tsx', 'app/familytree/person.tsx', 'app/familytree/tree.tsx', 'app/granths/banis.tsx', 'app/granths/read.tsx', 'app/granths/source.tsx',
  'src/harmonium/pages/glossary.tsx', 'app/sehaj-paath.tsx', 'src/PreviewStamp.tsx', 'src/harmonium/coachUi.tsx', 'src/harmonium/tutor.tsx',
  'src/library/KirtanLines.tsx', 'src/library/OpenKaraoke.tsx', 'src/library/ReaderAudio.tsx', 'src/library/SyncedText.tsx',
  'src/library/components.tsx', 'src/names/NameDetail.tsx', 'src/review/components.tsx', 'src/sehajpaath/components.tsx',
  'src/sources/components.tsx', 'src/vyakhya/Panel.tsx',
];
const misses = [];
for (const f of SCREENS) {
  const src = read(f);
  if (!/useHideDevNotes\(\)/.test(src)) misses.push(`${f} does not read the switch`);
  src.split('\n').forEach((l, i) => {
    if (/^\s*(\/\/|\*|import\b)/.test(l) || !/\bDEBUG\b/.test(l)) return;
    if (!/!hideDev|hideDev\s*\|\||\|\|\s*hideDev|if \(!DEBUG\) return null/.test(l)) misses.push(`${f}:${i + 1} uses DEBUG without the switch`);
  });
}
// Every file in app/ and src/ that uses DEBUG is in the list above (so a new note cannot slip past).
const ROOT = new URL('../../', import.meta.url);
const walk = (dir) => readdirSync(new URL(dir, ROOT), { withFileTypes: true }).flatMap((e) => {
  const rel = `${dir}/${e.name}`;
  if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(rel);
  return /\.tsx?$/.test(e.name) && !/\.test\.|\.d\.ts$/.test(e.name) ? [rel] : [];
});
for (const f of [...walk('app'), ...walk('src')]) {
  if (f === 'src/debug.ts' || SCREENS.includes(f)) continue;
  if (/import \{[^}]*\bDEBUG\b[^}]*\} from '@\/debug'/.test(read(f))) misses.push(`${f} uses DEBUG but is not covered by feat_hide_dev_notes`);
}
// The review note component returns nothing when the switch is on, and the gating itself is untouched.
assert.match(read('src/review/components.tsx'), /if \(hideDev\) return null;/);
assert.doesNotMatch(read('src/review/components.tsx'), /hideDev[^\n]*useSection|useSection[^\n]*hideDev/, 'the switch never changes which sections show');
// Bare codes that everyone saw now go through the rules.
assert.match(read('app/granths/source.tsx'), /sourceLine\(src, SOURCES\[src\]\.en, hideDev \|\| !DEBUG\)/, 'the source letter only with ?debug=1');
assert.match(read('src/sources/components.tsx'), /sourceChipLabel\(s,/);
assert.match(read('src/sources/components.tsx'), /unknownSource\(hideDev\)/);
assert.match(read('app/kirtan-karaoke.tsx'), /karaokeGrade\(String\(e\.karaoke\), hideDev\)/);
assert.doesNotMatch(read('app/kirtan-karaoke.tsx'), /`Line timing, grade/);
for (const f of ['src/harmonium/pages/index.tsx', 'src/harmonium/pages/lesson.tsx', 'src/harmonium/pages/play.tsx', 'src/harmonium/pages/step.tsx']) {
  assert.match(read(f), /chapterName\(/, `${f} shows chapter codes without the switch`);
}
assert.match(read('src/amritvela/LocalRecordings.tsx'), /plainFileTitle\(x\.title, hideDev\)/);
assert.match(read('src/sources/components.tsx'), /L: hideDev \? plainStrings\(lang\) : S\[lang\]/, 'Granths strings drop source codes');
assert.match(read('app/affirmations/settings.tsx'), /detail=\{hideDev \? undefined : S\.punjabiNote\}/);
// The Credits page never says the logo waits for a reply (that note lives on the dashboard only).
assert.doesNotMatch(read('app/credits.tsx'), /logo|waiting for/i);
assert.deepEqual(misses, [], misses.join('\n'));
// The list of notes is written down.
const doc = read('docs/DEV-NOTES.md');
for (const f of [...SCREENS, 'app/granths/source.tsx', 'app/kirtan-karaoke.tsx', 'src/amritvela/LocalRecordings.tsx', 'app/affirmations/settings.tsx', 'src/sources/strings.ts']) {
  assert.ok(doc.includes(f), `docs/DEV-NOTES.md does not list ${f}`);
}
console.log('ok  : hide developer notes (feat_hide_dev_notes)');
