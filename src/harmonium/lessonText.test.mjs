// Tests for the Punjabi and Hindi of the lessons (src/harmonium/lessonStrings.ts, lessonText.ts): every line a learner can
// read in a step, the glossary and the lists that come with the app has both drafts, none holds English by mistake, the
// owner's own words come first, and a server that sends English only still works. Run: npm run test:harmonium-lessons
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { saidIn } from '../chrome/said.ts';
import { CHAPTERS, CHAPTERS_MORE, COURSE, COURSE_MORE, GLOSSARY, SWARA_PA } from './course.ts';
import { HARM_LESSON_GROUPS, LESSON_TEXT, LESSONS_NEED_REVIEW } from './lessonStrings.ts';
import { hintLine, lessonLine, rowAbout, rowBody, rowGoal, rowTitle } from './lessonText.ts';
import { slipHint, toExercises, toLessons, toMelodies } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const seed = (f) => JSON.parse(read(`../data/seed/harmonium_${f}.json`));
const steps = [...COURSE, ...COURSE_MORE];
const lessons = toLessons(seed('lessons')), pieces = [...toExercises(seed('exercises')), ...toMelodies(seed('melodies'))];

// Every line, with where it is, so a line changed in English says where its drafts are missing.
const LINES = [
  ...[...CHAPTERS, ...CHAPTERS_MORE].flatMap((c) => [[c.code, c.title], [c.code, c.goal]]),
  ...steps.flatMap((s) => [s.title, ...s.explain, s.doing, ...s.hints, ...(s.lead ? [s.lead] : []), s.recap, s.reminder, ...(s.tryIt.kind === 'checks' ? s.tryIt.checks : [])].map((l) => [`step ${s.id}`, l])),
  ...GLOSSARY.flatMap((g) => [[`word ${g.id}`, g.term], [`word ${g.id}`, g.plain]]),
  ...lessons.flatMap((l) => [l.title, l.goal, ...l.body].map((x) => [`lesson ${l.code}`, x])),
  ...pieces.flatMap((p) => [p.title, p.about].filter(Boolean).map((x) => [p.id, x])),
];

test('every line of a step, the glossary, a lesson, an exercise and a melody has a Punjabi and a Hindi draft', () => {
  assert.ok(steps.length >= 35 && lessons.length === 10 && pieces.length >= 59 && LINES.length > 550, `only ${LINES.length} lines looked at`);
  const missing = LINES.filter(([, l]) => !LESSON_TEXT[l]?.pa?.trim() || !LESSON_TEXT[l]?.hi?.trim()).map(([w, l]) => `${w}: ${l}`);
  assert.deepEqual(missing, [], 'add these to src/harmonium/lessonStrings.ts (Punjabi and Hindi drafts):\n' + missing.join('\n'));
});
test('no draft is left behind by a changed English line, and the same line has one draft only', () => {
  const used = new Set([...LINES.map(([, l]) => l), 'Chapter {n}']);
  assert.deepEqual(Object.keys(LESSON_TEXT).filter((k) => !used.has(k)), []);
  const seen = new Map();
  for (const g of HARM_LESSON_GROUPS) for (const [en, v] of Object.entries(g.text)) {
    if (seen.has(en)) assert.deepEqual(v, seen.get(en), `two drafts for: ${en}`);
    seen.set(en, v);
  }
});
test('each draft is in its own script, with no English word in it', () => {
  for (const [en, v] of Object.entries(LESSON_TEXT)) {
    // Single letters are the written sargam (S R G, M#, S') and the Western note C: they stay in every language.
    for (const l of ['pa', 'hi']) assert.ok(!/[A-Za-z]{2}/.test(v[l].replace(/\{n\}/g, '')), `English letters in ${l}: ${v[l]}`);
    assert.ok(!/[\u0904-\u0963\u0966-\u097F]/.test(v.pa), `Devanagari in the Punjabi: ${v.pa}`);
    assert.ok(!/[\u0A00-\u0A7F]/.test(v.hi), `Gurmukhi in the Hindi: ${v.hi}`);
    if (/[a-z]{2}/.test(en)) { assert.match(v.pa, /[\u0A05-\u0A39]/, en); assert.match(v.hi, /[\u0905-\u0939]/, en); }
    for (const s of [v.pa, v.hi]) assert.equal(s, s.normalize('NFC').trim(), en);
  }
});
test('the written sargam, the numbers and the {n} hole of a line are the same in every language', () => {
  const letters = (s) => (s.match(/(?<![A-Za-z{'])(?:M#|[SRGMPDNrgdn]'?)(?![A-Za-z}])/g) ?? []).join(' ');
  const numbers = (s) => [...new Set(s.match(/\d+/g) ?? [])].sort().join();
  for (const [en, v] of Object.entries(LESSON_TEXT)) for (const l of ['pa', 'hi']) {
    assert.equal(letters(v[l]), letters(en), `${l}: ${en}`);
    assert.equal(v[l].includes('{n}'), en.includes('{n}'), en);
    // "Beat 1" may be said as "the first beat"; every other number must stand.
    if (!/^Beat 1 (is the sam|of a taal)/.test(en)) assert.equal(numbers(v[l]), numbers(en), `${l}: ${en}`);
    if (/[.]$/.test(en) && !/ -$/.test(en)) assert.match(v[l], /[।!]$/, `${l} has no full stop: ${en}`);
  }
});
test('a note named in English is the same note in the drafts', () => {
  const HI = { Sa: 'सा', Re: 'रे', Ga: 'ग', Ma: 'म', Pa: 'प', Dha: 'ध', Ni: 'नि' };
  const has = (text, word) => new RegExp(`(?<![\\u0900-\\u097F\\u0A00-\\u0A7F])${word}(?![\\u0900-\\u0963\\u0966-\\u097F\\u0A00-\\u0A7F])`).test(text);
  for (const [en, v] of Object.entries(LESSON_TEXT)) for (const note of Object.keys(SWARA_PA)) {
    const there = new RegExp(`\\b${note}\\b`).test(en);
    if (!there) continue;
    assert.ok(has(v.pa, SWARA_PA[note]), `${note} is missing in the Punjabi of: ${en}`);
    assert.ok(has(v.hi, HI[note]), `${note} is missing in the Hindi of: ${en}`);
  }
});
test('komal, tivra, left, right, low and high are not swapped or lost', () => {
  const PAIRS = [[/\bkomal\b/i, /ਕੋਮਲ/, /कोमल/], [/\btivra\b/i, /ਤੀਵਰ/, /तीव्र/], [/\bleft\b/i, /ਖੱਬ/, /बाईं|बायाँ|बाएँ/], [/\bright (?:hand|,)|\b(?:the|to the|moving|walk(?:ing)?|key|on the) right\b/i, /ਸੱਜ/, /दाईं|दायाँ|दाएँ/],
    [/\bclap/i, /ਤਾਲੀ/, /ताली|तालिया/], [/\bwave\b/i, /ਖਾਲੀ/, /खाली/], [/\bdrone\b/i, /ਡਰੋਨ/, /ड्रोन/], [/\bbellows\b/i, /ਧੌਂਕਣੀ/, /धौंकनी/], [/\baroh\b/i, /ਆਰੋਹ/, /आरोह/], [/\bavroh\b/i, /ਅਵਰੋਹ/, /अवरोह/],
    [/\bhigh Sa\b/, /ਉੱਚ[ਾੇ] ਸਾ/, /ऊँच[ाे] सा/], [/\blow Sa\b/i, /ਨੀਵਾਂ ਸਾ/, /नीचा सा/], [/\bmiddle Sa\b/i, /ਵਿਚਕਾਰਲ[ਾੇ] ਸਾ/, /बीच (?:का|के) सा/]];
  const lost = [];
  for (const [en, v] of Object.entries(LESSON_TEXT)) for (const [e, p, h] of PAIRS) if (e.test(en) && (!p.test(v.pa) || !h.test(v.hi))) lost.push(`${e}: ${en}`);
  assert.deepEqual(lost, [], lost.join('\n'));
});
test('English, the switch off and an unknown line: the English line, whole', () => {
  assert.equal(lessonLine('en', 'Finger numbers'), 'Finger numbers');
  assert.equal(lessonLine('pa', 'A line nobody has written'), 'A line nobody has written');
  assert.equal(lessonLine('hi', 'toString'), 'toString');
  assert.equal(lessonLine('pa', 'Finger numbers'), 'ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ');
});
test("the owner's own Punjabi or Hindi comes before the draft, line by line", () => {
  const row = { ...seed('lessons')[0], titlePa: 'ਮੇਰਾ ਸਿਰਲੇਖ', bodyHi: 'पहला।\n\nदूसरा।' };
  const [l] = toLessons([row]);
  assert.equal(rowTitle('pa', l), 'ਮੇਰਾ ਸਿਰਲੇਖ');
  assert.equal(rowTitle('hi', l), LESSON_TEXT[row.title].hi, 'no Hindi typed: the draft');
  assert.deepEqual(rowBody('hi', l), ['पहला।', 'दूसरा।']);
  assert.equal(rowBody('pa', l).length, l.body.length);
  assert.ok(rowBody('pa', l).every((p) => /[\u0A00-\u0A7F]/.test(p)));
  assert.equal(rowTitle('en', l), row.title, 'English never shows them');
  const [p] = toExercises([{ ...seed('exercises')[0], aboutPa: 'ਮੇਰੀ ਸਲਾਹ' }]);
  assert.equal(rowAbout('pa', p), 'ਮੇਰੀ ਸਲਾਹ');
  assert.equal(rowTitle('pa', p), LESSON_TEXT[p.title].pa);
});
test('a line the owner changed in English shows as the owner wrote it, never the draft of the old one', () => {
  const [l] = toLessons([{ ...seed('lessons')[0], title: 'My harmonium', goal: 'My goal.', body: 'My words.' }]);
  for (const lang of ['pa', 'hi']) assert.deepEqual([rowTitle(lang, l), rowGoal(lang, l), rowBody(lang, l)], ['My harmonium', 'My goal.', ['My words.']]);
});
test('rows of an older server (English only) and broken rows: nothing thrown, no empty own words kept', () => {
  assert.ok(lessons.every((l) => !('own' in l)) && pieces.every((p) => !('own' in p)));
  const [l] = toLessons([{ ...seed('lessons')[0], titlePa: '  ', bodyPa: 7, goalHi: null }]);
  assert.ok(!('own' in l));
  assert.equal(rowTitle('pa', l), LESSON_TEXT[l.title].pa);
});
test("a hint with the step's own hint after it: both parts are said, each from its own table", () => {
  const pump = steps.find((s) => s.id === 'pump'), dadra = steps.find((s) => s.id === 'dadra');
  const said = (s) => `<${s}>`;
  assert.equal(hintLine('pa', pump.hints, slipHint(pump, 'stroke', 'x', 2), said), LESSON_TEXT[pump.hints[0]].pa);
  const taal = slipHint(dadra, 'wave', 'clap', 2);
  assert.equal(hintLine('hi', dadra.hints, taal, said), `<${taal.slice(0, -dadra.hints[0].length - 1)}> ${LESSON_TEXT[dadra.hints[0]].hi}`);
  assert.equal(hintLine('pa', dadra.hints, 'Some other line.', said), '<Some other line.>');
  assert.equal(hintLine('en', dadra.hints, taal, said), taal);
});
test('the pages show lesson words only through the lesson table', () => {
  const page = (f) => read(`./pages/${f}.tsx`).replace(/<GText[^>]*>\{[^}]*\}<\/GText>/g, ''); // a shabad's own line stays as it is
  // English on purpose: the voice (src/voice) reads its own scripts, and nothing else on these pages may show a raw line.
  const raw = [/>\{(?:step|lesson|p|c|st|g|source|piece)\.(?:title|goal|about|recap|reminder|doing|plain|term)\}</, /title: (?:next|prev|resume|st|lesson|p|COURSE\[\w+\])\.title\b/, /title=\{(?:p|st|piece|lesson|c)\.title\}/];
  for (const f of ['step', 'lesson', 'practice', 'play', 'glossary', 'index', 'missed', 'day', 'game', 'game-play']) for (const re of raw) assert.doesNotMatch(page(f), re, `${f}.tsx`);
  assert.doesNotMatch(read('./tutor.tsx'), raw[0]);
});
test('the title of a shabad piece, made in code, is said in both languages', () => {
  for (const lang of ['pa', 'hi']) for (const t of ['The whole shabad', 'Line 1', 'Line 12 (rahao)']) assert.doesNotMatch(saidIn(lang, t, 'harm'), /[A-Za-z]/, `${lang}: ${t}`);
});
test('the drafts are marked as drafts, and are all in the list for the native reader', () => {
  assert.equal(LESSONS_NEED_REVIEW, true);
  const doc = read('../../docs/HARMONIUM-NATIVE-READER-LIST.md');
  const cell = (s) => s.replace(/\|/g, '\\|');
  const missing = Object.entries(LESSON_TEXT).filter(([en, v]) => !doc.includes(`| ${cell(en)} | ${cell(v.pa)} | ${cell(v.hi)} |`)).map(([en]) => en);
  assert.deepEqual(missing, [], 'run: node scripts/tutor-native-list.mjs\n' + missing.join('\n'));
  assert.match(read('../../scripts/audit/native-list.mjs'), /HARM_LESSON_GROUPS/);
});

console.log(`\n${n} tests passed`);
