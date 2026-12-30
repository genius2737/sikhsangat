// Tests for src/harmhome (Learn Harmonium home, progress and tutor tips; feat_harm_home). Run: npm run test:harm-home (Node 22.18+)
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addDays, addSeconds, cleanReminder, DEFAULT_REMINDER, duration, EMPTY_PROGRESS, ENTRIES, flagOn, isDay, MAX_DAY_SECONDS, MIN_PRACTICE_SECONDS,
  octavePhrase, OCTAVE_PHRASES, parseProgress, parseReminder, practiceDays, recordScore, TIP_TEXTS, totalSeconds, tutorTip, visibleEntries, weekSeconds,
} from './logic.ts';
import { harmText, HARM_KEYS, HARM_TEXT } from './strings.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readFileSync(join(root, p), 'utf8');
const TODAY = '2026-12-22';

// ---------- entries: only while their own switch is exactly on ----------
test('an entry appears only when its own switch is on; a missing switch counts as off', () => {
  assert.deepEqual(visibleEntries({}), []);
  assert.deepEqual(visibleEntries(undefined), []);
  assert.deepEqual(visibleEntries({ feat_harm_course: 'off', feat_harm_game: 'off' }), []);
  assert.deepEqual(visibleEntries({ feat_harm_course: 'on' }).map((e) => e.id), ['course']);
  assert.deepEqual(visibleEntries({ feat_harm_game: 'on', feat_harm_drone: 'on' }).map((e) => e.id), ['drone', 'game']);
  assert.deepEqual(visibleEntries({ feat_harm_course: 'on', feat_harm_guided: 'on', feat_harm_drone: 'on', feat_harm_game: 'on' }).map((e) => e.id), ['course', 'guided', 'drone', 'game']);
  assert.equal(flagOn({ feat_x: true }, 'x'), false, 'only the text "on" counts');
});
test('each entry has its own switch and a screen route inside Learn Harmonium', () => {
  assert.equal(new Set(ENTRIES.map((e) => e.flag)).size, ENTRIES.length);
  for (const e of ENTRIES) { assert.match(e.flag, /^harm_[a-z]+$/); assert.match(e.route, /^\/harmonium\/[a-z]+$/); assert.ok(existsSync(join(root, `routes${e.route}.tsx`)), `${e.route} has a page`); }
});

// ---------- saved progress ----------
test('days are real calendar dates and addDays crosses months and years', () => {
  assert.ok(isDay('2026-02-28') && !isDay('2026-02-30') && !isDay('26-1-1') && !isDay(5));
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});
test('time is added per day, rounded, capped at six hours a day, and bad input changes nothing', () => {
  let p = addSeconds(EMPTY_PROGRESS, TODAY, 90.4);
  assert.equal(p.seconds[TODAY], 90);
  p = addSeconds(p, TODAY, 30);
  assert.equal(p.seconds[TODAY], 120);
  assert.equal(addSeconds(p, TODAY, -5), p);
  assert.equal(addSeconds(p, TODAY, NaN), p);
  assert.equal(addSeconds(p, 'x', 5), p);
  assert.equal(addSeconds(p, TODAY, 1e9).seconds[TODAY], MAX_DAY_SECONDS);
  assert.equal(totalSeconds(addSeconds(p, '2026-12-20', 60)), 180);
});
test('only 400 days of time are kept', () => {
  let p = EMPTY_PROGRESS;
  for (let i = 0; i < 450; i++) p = addSeconds(p, addDays('2025-01-01', i), 60);
  assert.equal(Object.keys(p.seconds).length, 400);
  assert.ok(!('2025-01-01' in p.seconds) && addDays('2025-01-01', 449) in p.seconds);
});
test('the best game score is kept only when it is beaten', () => {
  let p = recordScore(EMPTY_PROGRESS, 120, TODAY);
  assert.deepEqual([p.best, p.bestDay], [120, TODAY]);
  assert.equal(recordScore(p, 120, '2026-12-23'), p, 'a tie changes nothing');
  assert.equal(recordScore(p, 80, '2026-12-23'), p);
  assert.deepEqual([recordScore(p, 200.4, '2026-12-23').best, recordScore(p, 200.4, '2026-12-23').bestDay], [200, '2026-12-23']);
  assert.equal(recordScore(p, -3, TODAY), p);
  assert.equal(recordScore(p, NaN, TODAY), p);
  assert.equal(recordScore(EMPTY_PROGRESS, 0, TODAY).best, 0, 'a score of zero is a played game');
});
test('saved data of any shape is cleaned, never thrown', () => {
  for (const raw of [null, '', 'not json', '[]', '5', '{"seconds":5}', '{"seconds":[1]}']) assert.deepEqual(parseProgress(raw), EMPTY_PROGRESS);
  const p = parseProgress(JSON.stringify({ seconds: { '2026-12-01': 61.6, 'bad': 5, '2026-12-02': -4, '2026-12-03': 'x', '2026-12-04': 1e9 }, best: 'x', bestDay: '2026-12-01' }));
  assert.deepEqual(p.seconds, { '2026-12-01': 62, '2026-12-04': MAX_DAY_SECONDS });
  assert.deepEqual([p.best, p.bestDay], [null, null]);
  assert.deepEqual(parseProgress(JSON.stringify({ best: 40, bestDay: 'oops' })).bestDay, null);
  const round = parseProgress(JSON.stringify(addSeconds(recordScore(EMPTY_PROGRESS, 9, TODAY), TODAY, 70)));
  assert.deepEqual([round.best, round.seconds[TODAY]], [9, 70]);
});
test('this week counts the last seven days, today included', () => {
  let p = EMPTY_PROGRESS;
  for (const [d, s] of [['2026-12-22', 60], ['2026-12-16', 120], ['2026-12-15', 999]]) p = addSeconds(p, d, s);
  assert.equal(weekSeconds(p, TODAY), 180);
});
test('days of practice: the days Learn Harmonium counted plus days the instrument was open long enough, once each', () => {
  let p = addSeconds(EMPTY_PROGRESS, '2026-12-20', MIN_PRACTICE_SECONDS);
  p = addSeconds(p, '2026-12-21', MIN_PRACTICE_SECONDS - 1);
  p = addSeconds(p, '2026-12-19', 600);
  assert.deepEqual(practiceDays(['2026-12-19', '2026-12-18', 'junk'], p), ['2026-12-18', '2026-12-19', '2026-12-20']);
});
test('durations read as none, under a minute, minutes, or hours and minutes', () => {
  assert.deepEqual(duration(0), { kind: 'none' });
  assert.deepEqual(duration(59), { kind: 'under' });
  assert.deepEqual(duration(60), { kind: 'min', m: 1 });
  assert.deepEqual(duration(3599), { kind: 'min', m: 59 });
  assert.deepEqual(duration(3600 + 125), { kind: 'hm', h: 1, m: 2 });
  assert.deepEqual(duration(-5), { kind: 'none' });
});

// ---------- the reminder ----------
test('the practice reminder is off by default and its time is kept in range', () => {
  assert.equal(DEFAULT_REMINDER.enabled, false);
  assert.deepEqual(parseReminder(null), DEFAULT_REMINDER);
  assert.deepEqual(parseReminder('nope'), DEFAULT_REMINDER);
  assert.deepEqual(cleanReminder({ enabled: true, hour: 30, minute: -4 }), { enabled: true, hour: 23, minute: 0 });
  assert.deepEqual(cleanReminder({ enabled: 'yes', hour: 7.6, minute: 'x' }), { enabled: false, hour: 8, minute: DEFAULT_REMINDER.minute });
  assert.deepEqual(parseReminder(JSON.stringify({ enabled: true, hour: 6, minute: 45 })), { enabled: true, hour: 6, minute: 45 });
});
test('the reminder uses the existing reminder code and a tap opens Learn Harmonium', () => {
  const r = read('src/harmhome/reminder.ts'), nf = read('src/notifications.ts');
  assert.match(r, /setFeatureDaily\(/);
  assert.match(nf, /const ROUTES = \[[^\]]*'\/harmonium'/);
  assert.ok(existsSync(join(root, 'src/harmonium/pages/index.tsx')));
});

// ---------- tutor tips ----------
test('the home tip: the most missed note first, then the next lesson, then a gentle word about today', () => {
  const miss = { name: 'Ga', octave: 'middle octave', count: 3 };
  const t = tutorTip({ where: 'home', chapter: 'H7', topMissed: miss, practisedToday: false });
  assert.equal(t.id, 'missed');
  assert.deepEqual(t.values, { name: 'Ga', octave: 'middle octave', count: 3 });
  assert.equal(tutorTip({ where: 'home', chapter: 'H7', topMissed: { ...miss, count: 1 } }).id, 'chapter-H7', 'one miss is not a habit');
  assert.equal(tutorTip({ where: 'home', chapter: 'H5' }).id, 'chapter-H5');
  assert.equal(tutorTip({ where: 'home', chapter: null, practisedToday: false }).id, 'today');
  assert.equal(tutorTip({ where: 'home', chapter: null, practisedToday: true }), null);
  assert.equal(tutorTip({ where: 'home', chapter: 'H99' }), null);
});
test('the piece tip fits the kind of pattern, and many slips suggest Waiting mode', () => {
  assert.equal(tutorTip({ where: 'piece', pieceType: 'alankar', chapter: 'H7', slips: 0 }).id, 'type-alankar');
  assert.equal(tutorTip({ where: 'piece', pieceType: 'scale' }).id, 'type-scale');
  assert.equal(tutorTip({ where: 'piece', pieceType: 'melody-unknown', chapter: 'H9' }).id, 'chapter-H9');
  assert.equal(tutorTip({ where: 'piece', pieceType: 'alankar', slips: 4 }).id, 'slips');
  assert.equal(tutorTip({ where: 'piece', pieceType: 'alankar', slips: 3 }).id, 'type-alankar');
  assert.equal(tutorTip({ where: 'piece' }), null);
});
test('the step, drone and game screens each get their own tip', () => {
  assert.equal(tutorTip({ where: 'step', chapter: 'H3' }).id, 'chapter-H3');
  assert.equal(tutorTip({ where: 'drone' }).id, 'drone');
  assert.equal(tutorTip({ where: 'game' }).id, 'game');
});
test('every chapter H1 to H13 and every pattern type in the exercise list has a tip', () => {
  for (let i = 1; i <= 13; i++) assert.ok(tutorTip({ where: 'step', chapter: `H${i}` }), `H${i}`);
  const types = new Set(JSON.parse(read('src/data/seed/harmonium_exercises.json')).map((e) => e.type));
  for (const ty of types) if (ty !== 'chord') assert.ok(tutorTip({ where: 'piece', pieceType: ty })?.id === `type-${ty}`, ty);
});
test('the step screen and the play screen show the tip for the chapter and pattern being learned', () => {
  assert.match(read('src/harmonium/pages/step.tsx'), /<TutorTip x=\{x\} where="step" chapter=\{step\.chapter\} \/>/);
  assert.match(read('src/harmonium/pages/play.tsx'), /<TutorTip x=\{x\} where="piece" pieceType=\{piece\.type\} chapter=\{piece\.lesson\} slips=\{match\.slips\} \/>/);
  assert.match(read('src/harmhome/HomePanel.tsx'), /if \(!flagOn\(content\.config, 'harm_home'\)\) return null;/, 'nothing while feat_harm_home is off');
});
test('octave phrases follow the key layout (low, middle, high, top Sa)', () => {
  assert.deepEqual([0, 11, 12, 23, 24, 35, 36].map(octavePhrase), ['low octave', 'low octave', 'middle octave', 'middle octave', 'high octave', 'high octave', 'top octave']);
});

// ---------- Punjabi and Hindi ----------
const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
test('every tip, entry and phrase has a Punjabi and a Hindi draft with the same placeholders', () => {
  const wanted = [...TIP_TEXTS, ...OCTAVE_PHRASES, ...ENTRIES.flatMap((e) => [e.title, e.detail])];
  for (const en of wanted) assert.ok(HARM_TEXT[en], `no translation for: ${en}`);
  for (const k of HARM_KEYS) {
    const { pa, hi } = HARM_TEXT[k];
    assert.ok(pa && hi && pa !== k && hi !== k, k);
    assert.equal(holes(pa), holes(k), `Punjabi placeholders: ${k}`);
    assert.equal(holes(hi), holes(k), `Hindi placeholders: ${k}`);
    assert.match(pa, /[਀-੿]/, `Punjabi is Gurmukhi: ${k}`);
    assert.match(hi, /[ऀ-ॿ]/, `Hindi is Devanagari: ${k}`);
  }
});
test('every English string the home puts through its text function has a draft', () => {
  const src = read('src/harmonium/pages/index.tsx') + read('src/harmhome/HomePanel.tsx');
  const missing = [];
  for (const m of src.matchAll(/\bh\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g)) {
    const key = m[2].replace(/\\'/g, "'").replace(/\\"/g, '"');
    if (key.includes('${')) continue; // built from PACE and checked below
    if (!HARM_TEXT[key]) missing.push(key);
  }
  assert.deepEqual(missing, []);
  const pace = 'Practise for a few minutes at a time; little and often works best.';
  for (const k of [`{n} of {total} steps done. ${pace}`, `Never played before? Start with step 1. ${pace}`]) assert.ok(HARM_TEXT[k], k);
});
test('the native reader list carries every Punjabi and Hindi draft as it is in the code', () => {
  const doc = read('docs/HARMONIUM-NATIVE-READER-LIST.md');
  const missing = HARM_KEYS.filter((k) => !doc.includes(HARM_TEXT[k].pa.replace(/\|/g, '\\|')) || !doc.includes(HARM_TEXT[k].hi.replace(/\|/g, '\\|')));
  assert.deepEqual(missing, [], 'a draft changed in src/harmhome/strings.ts: update docs/HARMONIUM-NATIVE-READER-LIST.md');
});
test('English stays English: with the switch off, in English, or with no draft written, the sentence comes back as written', () => {
  assert.equal(harmText('en', 'Your practice'), 'Your practice');
  assert.equal(harmText('pa', 'Your practice', undefined, false), 'Your practice');
  assert.equal(harmText('hi', 'A sentence with no draft'), 'A sentence with no draft');
  assert.equal(harmText('pa', 'Your practice'), 'ਤੁਹਾਡਾ ਅਭਿਆਸ');
  assert.equal(harmText('hi', '{m} min', { m: 7 }), '7 मिनट');
  assert.equal(harmText('en', '{m} min', { m: 7 }), '7 min');
  assert.equal(harmText('en', '{m} min'), '{m} min');
});

// ---------- the switch, and the whole area offline ----------
test('feat_harm_home is declared off in the app, in the server list, the dashboard help and the switch list', () => {
  assert.match(read('src/content.tsx'), /feat_harm_home: 'off'/);
  assert.match(read('backend/server.js'), /key: 'feat_harm_home'/);
  assert.match(read('backend/admin.html'), /feat_harm_home:/);
  assert.match(read('docs/FEATURE-SWITCHES.md'), /`feat_harm_home` \| off/);
});
test('Learn Harmonium works offline: the only network call in the area is the shabad list, which is kept on the phone', () => {
  const files = [];
  const walk = (d) => { for (const f of readdirSync(join(root, d))) { const p = `${d}/${f}`; if (statSync(join(root, p)).isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(f)) files.push(p); } };
  for (const d of ['src/harmonium/pages', 'src/harmonium', 'src/harmhome']) walk(d);
  const net = files.filter((f) => /\bfetch\(|XMLHttpRequest|WebSocket\(|apiBase|API_URL/.test(read(f)));
  assert.deepEqual(net, ['src/harmonium/notePlayer.web.ts', 'src/harmonium/useShabads.ts']);
  const web = read('src/harmonium/notePlayer.web.ts'); // a browser opens the app's own sound files this way, and nothing else
  assert.deepEqual(web.match(/\bfetch\([^)]*\)|XMLHttpRequest|WebSocket\(|apiBase|API_URL|https?:/g), ['fetch(url)']);
  assert.match(web, /const url = Asset\.fromModule\(source\)\.uri;/);
  const u = read('src/harmonium/useShabads.ts');
  assert.match(u, /AsyncStorage\.getItem/, 'the last good shabad list is read from the phone first');
  assert.match(u, /AsyncStorage\.setItem/, 'and saved after every good answer');
  const wav = readdirSync(join(root, 'assets/harmonium')).filter((f) => f.endsWith('.wav'));
  assert.ok(wav.length >= 50, 'the 48 reed notes and two clicks are bundled in the app');
  const seed = ['harmonium_lessons', 'harmonium_exercises', 'harmonium_melodies'].every((f) => existsSync(join(root, `src/data/seed/${f}.json`)));
  assert.ok(seed, 'lessons, exercises and tunes come with the app');
});
test('the home never uses React Native TextInput and no new package was added for it', () => {
  for (const f of ['src/harmhome/HomePanel.tsx', 'src/harmhome/reminder.ts', 'src/harmhome/store.ts', 'src/harmonium/pages/index.tsx']) assert.doesNotMatch(read(f), /\bTextInput\b/, f);
  const imports = new Set();
  for (const f of ['src/harmhome/HomePanel.tsx', 'src/harmhome/reminder.ts', 'src/harmhome/store.ts', 'src/harmhome/useHarmText.ts']) {
    for (const m of read(f).matchAll(/from '([^'.@][^']*)'/g)) imports.add(m[1]);
  }
  const deps = JSON.parse(read('package.json')).dependencies;
  for (const i of imports) assert.ok(deps[i.split('/')[0]], `${i} is an installed package`);
});

console.log(`\n${n} tests passed`);
