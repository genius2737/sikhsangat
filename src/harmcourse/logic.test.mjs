// Tests for the 30-day harmonium course (src/harmcourse). Run: npm run test:harm-course (Node 22.18+)
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { DAYS, PHASES } from './days.ts';
import {
  AVAILABLE_ROUTES, canFinish, checkpoints, COURSE_DAYS, courseFinished, dayOpen, dayStatus, daysDone, EMPTY_COURSE, finishDay, orderShabads,
  parseCourse, pick, pieceRoute, resolvePieces, TOOL_ROUTES, toolRoute, todayDay,
} from './logic.ts';
import { parseSargam } from '../harmonium/logic.ts';
import { toShabads } from '../harmonium/shabads.ts';
import { COURSE_TEXT, courseText } from './strings.ts';

const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const exercises = seed('harmonium_exercises');
const melodies = seed('harmonium_melodies');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// ---------- the course itself ----------
test('thirty days, numbered 1 to 30 in order', () => {
  assert.equal(COURSE_DAYS, 30);
  DAYS.forEach((d, i) => assert.equal(d.n, i + 1));
});
test('four review checkpoints, the last on day 30, each after the day before it was practice', () => {
  assert.deepEqual(checkpoints().map((d) => [d.n, d.checkpoint]), [[7, 1], [14, 2], [21, 3], [30, 4]]);
  for (const d of checkpoints()) assert.ok(d.pieces.length >= 3 || d.n === 30, `checkpoint ${d.n} has pieces to pass`);
});
test('the phases cover every day once, in the order: names, hands, komal/bellows/loud-soft, alankars and shabads', () => {
  assert.deepEqual(PHASES.map((p) => p.id), ['names', 'hands', 'colours', 'songs']);
  let next = 1;
  for (const p of PHASES) { assert.equal(p.from, next); next = p.to + 1; for (let i = p.from; i <= p.to; i++) assert.equal(DAYS[i - 1].phase, p.id); }
  assert.equal(next, 31);
});
test('every topic in the brief has a day', () => {
  const titles = DAYS.map((d) => d.title.en.toLowerCase()).join(' | ');
  for (const w of ['seven names', 'sit and place', 'counting the beat', 'komal', 'tivra', 'bellows', 'loud and soft', 'alankar', 'shabad']) assert.ok(titles.includes(w), w);
});
test('basics before songs: single notes first, alankars next, shabads only after day 25', () => {
  const shabadDays = DAYS.filter((d) => d.pieces.some((p) => p.kind === 'shabad')).map((d) => d.n);
  assert.ok(Math.min(...shabadDays) >= 26);
  const alankar = DAYS.filter((d) => d.pieces.some((p) => p.kind === 'piece' && /^al-/.test(p.id))).map((d) => d.n);
  assert.ok(Math.min(...alankar) > 21, 'alankars come after the komal and bellows days');
  assert.ok(DAYS[0].pieces.length === 1 && DAYS[0].pieces[0].id === 'ex-h1-sa', 'day 1 is a single note');
});
test('every exercise named exists in the seed, and no app-written melody, chord or film tune is used', () => {
  const ids = new Set(exercises.map((e) => e.id));
  const melodyIds = new Set(melodies.map((e) => e.id));
  for (const d of DAYS) for (const p of d.pieces) {
    const id = p.kind === 'piece' ? p.id : p.fallback;
    assert.ok(ids.has(id), `day ${d.n}: ${id} is a seed exercise`);
    assert.ok(!melodyIds.has(id), `day ${d.n}: ${id} is not a melody`);
    const ex = exercises.find((e) => e.id === id);
    assert.ok(!ex.notation.includes('+'), `day ${d.n}: ${id} has no chord`);
    assert.equal(parseSargam(ex.notation).errors.length, 0, `${id} parses`);
  }
  assert.ok(!/bollywood|film|movie|chord/i.test(JSON.stringify(DAYS)));
});
test('every day has English, Punjabi (Gurmukhi) and Hindi (Devanagari) text, and no emoji', () => {
  const gur = /[਀-੿]/, dev = /[ऀ-ॣ०-ॿ]/, emoji = /\p{Extended_Pictographic}/u; // the danda (U+0964) is in both scripts, so it is left out of the Devanagari check
  for (const d of DAYS) for (const k of ['title', 'how', 'tip']) {
    const x = d[k];
    assert.ok(x.en.trim() && x.pa.trim() && x.hi.trim(), `day ${d.n} ${k} has all three`);
    assert.ok(gur.test(x.pa) && !dev.test(x.pa), `day ${d.n} ${k} pa is Gurmukhi`);
    assert.ok(dev.test(x.hi) && !gur.test(x.hi), `day ${d.n} ${k} hi is Devanagari`);
    assert.ok(!emoji.test(x.en + x.pa + x.hi), `day ${d.n} ${k} has no emoji`);
  }
  for (const p of PHASES) assert.ok(p.title.en && p.title.pa && p.title.hi);
});
test('every step a day names exists in the Start here course', () => {
  const src = readFileSync(new URL('../harmonium/course.ts', import.meta.url), 'utf8');
  for (const d of DAYS) if (d.step) assert.ok(src.includes(`id: '${d.step}'`), `day ${d.n}: step ${d.step}`);
});
test('no Gurbani is typed into the course: no verse marks and no shabad text in the lessons', () => {
  assert.ok(!/॥|੧|ਸਤਿਨਾਮੁ|ਵਾਹਿਗੁਰੂ/.test(JSON.stringify(DAYS.map((d) => [d.how.pa, d.title.pa, d.tip.pa]))));
});

// ---------- unlocking and progress ----------
test('a new learner: day 1 is today, the rest are locked', () => {
  assert.equal(todayDay(EMPTY_COURSE), 1);
  assert.equal(dayStatus(EMPTY_COURSE, 1), 'today');
  assert.equal(dayStatus(EMPTY_COURSE, 2), 'locked');
  assert.equal(dayOpen(EMPTY_COURSE, 2), false);
});
test('a day unlocks only after the previous one is finished', () => {
  let p = EMPTY_COURSE;
  assert.equal(finishDay(p, 2, '2026-12-22', true), p, 'a locked day cannot be finished');
  p = finishDay(p, 1, '2026-12-22', true);
  assert.deepEqual(p.done, { 1: '2026-12-22' });
  assert.equal(dayStatus(p, 1), 'done');
  assert.equal(dayStatus(p, 2), 'today');
  assert.equal(dayStatus(p, 3), 'locked');
  assert.equal(finishDay(p, 1, '2026-12-23', true), p, 'a finished day keeps its first date');
});
test('a day whose pieces are not passed cannot be finished', () => {
  const p = EMPTY_COURSE;
  assert.equal(finishDay(p, 1, '2026-12-22', false), p);
});
test('all thirty finished: nothing is today and the course is finished', () => {
  let p = EMPTY_COURSE;
  for (let i = 1; i <= 30; i++) p = finishDay(p, i, '2026-12-22', true);
  assert.equal(daysDone(p), 30);
  assert.equal(courseFinished(p), true);
  assert.equal(todayDay(p), null);
  assert.equal(dayStatus(p, 30), 'done');
});
test('saved data: damaged data is cleaned, a gap ends the run, and only real dates count', () => {
  assert.deepEqual(parseCourse(null), EMPTY_COURSE);
  assert.deepEqual(parseCourse('not json'), EMPTY_COURSE);
  assert.deepEqual(parseCourse('{"done":[1,2]}'), EMPTY_COURSE);
  const good = parseCourse(JSON.stringify({ v: 1, done: { 1: '2026-12-01', 2: '2026-12-02', 4: '2026-12-04', 3: 'yesterday' } }));
  assert.deepEqual(good.done, { 1: '2026-12-01', 2: '2026-12-02' });
  assert.deepEqual(parseCourse(JSON.stringify({ done: { 31: '2026-12-01', 1: '2026-12-01' } })).done, { 1: '2026-12-01' });
  assert.deepEqual(parseCourse(JSON.stringify(good)), good, 'round trip');
});

// ---------- pieces and shabads ----------
const lesson = (id, shabad, lines) => ({
  id, shabad, track: 'a'.repeat(12), title: 'T', ragi: 'R', raag: null, audioUrl: 'https://example.org/a.mp3', credit: '', sa: { shift: 0 }, bpm: 80, sungBy: 1,
  lines: lines.map((notation, i) => ({ line_id: i + 1, gur: `line ${i + 1}`, rahao: false, notation, start: i, end: i + 1, sure: true })),
});
const guides = toShabads({ lessons: [lesson('sh-20', 20, ['S R G', 'G R S']), lesson('sh-10', 10, ['', 'S R G M', 'P M G'])] });
const day = (n) => DAYS[n - 1];
test('the shabad lessons are taken in a fixed order, so "the first shabad" never changes', () => {
  assert.deepEqual(orderShabads(guides).map((l) => l.id), ['sh-10', 'sh-20']);
  assert.deepEqual(orderShabads([...guides].reverse()).map((l) => l.id), ['sh-10', 'sh-20']);
});
test('a shabad day uses the real tune-guide line, counting only lines that have notes', () => {
  assert.deepEqual(resolvePieces(day(26), guides), [{ id: 'shabad:sh-10:2', from: 'shabad', shabadId: 'sh-10' }]);
  assert.deepEqual(resolvePieces(day(27), guides), [{ id: 'shabad:sh-10:all', from: 'shabad', shabadId: 'sh-10' }]);
  assert.deepEqual(resolvePieces(day(28), guides), [{ id: 'shabad:sh-20:1', from: 'shabad', shabadId: 'sh-20' }]);
  assert.deepEqual(resolvePieces(day(30), guides).map((r) => r.id), ['al-12', 'shabad:sh-10:3', 'shabad:sh-20:2']);
});
test('with no tune guide on the phone, the shabad days fall back to an alankar, marked as a fallback', () => {
  const r = resolvePieces(day(26), []);
  assert.deepEqual(r, [{ id: 'al-06', from: 'fallback' }]);
  assert.deepEqual(resolvePieces(day(30), toShabads({ lessons: [lesson('sh-5', 5, ['S R'])] })).map((x) => [x.id, x.from]),
    [['al-12', 'exercise'], ['shabad:sh-5:1', 'shabad'], ['al-15', 'fallback']]);
});
test('the piece ids of a day are the ones the play screen opens', () => {
  assert.equal(pieceRoute('al-01'), '/harmonium/play?id=al-01');
  assert.equal(pieceRoute('shabad:sh-10:2'), '/harmonium/play?id=shabad%3Ash-10%3A2');
});
test('finishing needs every piece passed; a day with no pieces is finished by the learner', () => {
  const d7 = day(7), r7 = resolvePieces(d7, guides);
  assert.equal(canFinish(d7, r7, new Set()), false);
  assert.equal(canFinish(d7, r7, new Set(['ex-h1-octaves', 'ex-h2-up', 'ex-h2-down'])), false);
  assert.equal(canFinish(d7, r7, new Set(['ex-h1-octaves', 'ex-h2-up', 'ex-h2-down', 'ex-h2-updown'])), true);
  assert.equal(canFinish(day(18), [], new Set()), true);
});

// ---------- the other workers' screens ----------
test('a tool opens its own screen once it exists, and the working free-play screen until then', () => {
  assert.equal(toolRoute('bellows', []), '/harmonium/instrument');
  assert.equal(toolRoute('bellows', ['/harmonium/bellows']), '/harmonium/bellows');
  assert.equal(toolRoute('instrument', []), '/harmonium/instrument');
});
test('AVAILABLE_ROUTES lists exactly the preferred screens that exist in app/', () => {
  const file = (route) => ['.tsx', '/index.tsx'].some((e) => existsSync(new URL(`../../app${route}${e}`, import.meta.url)));
  for (const r of Object.values(TOOL_ROUTES)) {
    assert.ok(file(r.fallback), `${r.fallback} exists`);
    assert.equal(AVAILABLE_ROUTES.includes(r.preferred), file(r.preferred), `${r.preferred}: list it in AVAILABLE_ROUTES iff its file exists`);
  }
  for (const r of AVAILABLE_ROUTES) assert.ok(file(r), `${r} exists`);
});
test('every tool a day names has a route', () => {
  for (const d of DAYS) if (d.tool) assert.ok(TOOL_ROUTES[d.tool], `day ${d.n}`);
});

// ---------- words ----------
test('text follows the app language and falls back to English', () => {
  const x = { en: 'A', pa: 'B', hi: 'C' };
  assert.equal(pick(x, 'pa'), 'B');
  assert.equal(pick(x, 'hi'), 'C');
  assert.equal(pick(x, 'en'), 'A');
  assert.equal(pick(x, 'pa', false), 'A', 'English while the language switch is off');
  assert.equal(pick({ en: 'A', pa: '', hi: '' }, 'hi'), 'A');
});

// The single-quoted strings inside each ct(...) call: its first argument, both sides of a ternary included.
function ctKeys(src) {
  const out = [];
  for (let i = src.indexOf('ct('); i >= 0; i = src.indexOf('ct(', i + 3)) {
    if (/[\w.]/.test(src[i - 1] ?? '')) continue; // not part of a longer name
    let depth = 0, j = i + 2;
    for (; j < src.length; j++) {
      const c = src[j];
      if (c === "'") { let k = j + 1, s = ''; while (src[k] !== "'") { if (src[k] === '\\') { s += src[k + 1]; k += 2; } else s += src[k++]; } out.push(s); j = k; continue; }
      if (c === '(') depth++;
      else if (c === ')') { if (--depth === 0) break; }
      else if (c === ',' && depth === 1) break; // the values come after the comma
    }
  }
  return out;
}
test('every screen word has a Punjabi (Gurmukhi) and a Hindi (Devanagari) draft, and placeholders match', () => {
  const gur = /[਀-੿]/, dev = /[ऀ-ॣ०-ॿ]/, emoji = /\p{Extended_Pictographic}/u;
  for (const [en, x] of Object.entries(COURSE_TEXT)) {
    assert.ok(gur.test(x.pa) && !dev.test(x.pa), `pa of "${en}" is Gurmukhi`);
    assert.ok(dev.test(x.hi) && !gur.test(x.hi), `hi of "${en}" is Devanagari`);
    assert.ok(!emoji.test(en + x.pa + x.hi), `"${en}" has no emoji`);
    const ph = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    assert.equal(ph(x.pa), ph(en), `pa of "${en}" keeps its placeholders`);
    assert.equal(ph(x.hi), ph(en), `hi of "${en}" keeps its placeholders`);
  }
});
test('every ct() word in the course screens and the Learn Harmonium home is in the dictionary', () => {
  const used = new Set();
  for (const f of ['../../src/harmonium/pages/days.tsx', '../../src/harmonium/pages/day.tsx', '../../src/harmonium/pages/index.tsx']) {
    const keys = ctKeys(readFileSync(new URL(f, import.meta.url), 'utf8'));
    assert.ok(keys.length > 0, `${f} uses ct()`);
    for (const k of keys) { used.add(k); assert.ok(COURSE_TEXT[k], `${f}: "${k}" has Punjabi and Hindi`); }
  }
  assert.deepEqual(Object.keys(COURSE_TEXT).filter((k) => !used.has(k)), [], 'no dictionary entry is left unused');
});
test('courseText switches language, fills values, and stays English while the switch is off', () => {
  assert.equal(courseText('pa', 'Day {n}', { n: 3 }), 'ਦਿਨ 3');
  assert.equal(courseText('hi', 'Day {n}', { n: 3 }), 'दिन 3');
  assert.equal(courseText('en', 'Day {n}', { n: 3 }), 'Day 3');
  assert.equal(courseText('pa', 'Day {n}', { n: 3 }, false), 'Day 3');
  assert.equal(courseText('hi', 'No such words'), 'No such words');
});

// ---------- the switch ----------
test('feat_harm_course is on in the app and the server, listed in the dashboard and the switch list, and read by the screens', () => {
  const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  const server = read('../../backend/server.js'), content = read('../content.tsx'), docs = read('../../docs/FEATURE-SWITCHES.md');
  assert.ok(server.match(/const MVP_ON = \[([^\]]*)\]/)[1].includes("'feat_harm_course'"), 'in MVP_ON');
  assert.ok(server.includes("key: 'feat_harm_course'"), 'a dashboard field');
  assert.match(content, /feat_harm_course: 'on'/);
  assert.match(docs, /\| `feat_harm_course` \| on \|/);
  for (const f of ['../../src/harmonium/pages/days.tsx', '../../src/harmonium/pages/day.tsx', '../../src/harmonium/pages/index.tsx']) assert.ok(read(f).includes("on('harm_course')"), `${f} reads the switch`);
});

console.log(`\n${n} tests passed`);
