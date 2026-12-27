// Speak Punjabi (feat_speak): the lines, the cards of a lesson, what comes back when, and what is kept.
// Run: npm run test:speak
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHROME_TEXT } from '../chrome/strings.ts';
import { isGurbani, mayVoice } from './sacred.ts';
import * as S from './speak.ts';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const seed = JSON.parse(read('src/data/seed/speak_lines.json'));
const rows = S.speakRows(seed);
const GUR = /^[\u0A00-\u0A7F\u0964 ,?]+$/, ROMAN = /^[a-z ,.?]+$/, DEVA = /[\u0900-\u097F]/;

// ---------- the starter lines ----------
assert.equal(rows.length, seed.length, 'every starter line is whole, belongs to a lesson and holds no Gurbani');
assert.equal(new Set(seed.map((r) => r.id)).size, seed.length);
for (const r of seed) {
  assert.equal(r.review, 'needs review', `${r.id}: a draft until a Punjabi speaker has checked it`);
  for (const g of [r.gurmukhi, r.gurmukhiWoman].filter(Boolean)) {
    assert.match(g, GUR, r.id); assert.equal(g, g.normalize('NFC'), r.id);
    assert.ok(!isGurbani(g) && mayVoice(g), `${r.id}: never Gurbani`);
  }
  for (const w of [r.roman, r.romanWoman].filter(Boolean)) assert.match(w, ROMAN, r.id);
  assert.match(r.hindi, DEVA, r.id);
  assert.equal(!!r.gurmukhiWoman, !!r.romanWoman, `${r.id}: both writings of the woman's form`);
  assert.notEqual(r.gurmukhi, r.gurmukhiWoman, r.id);
  if (r.part === 'they say') assert.ok(!r.gurmukhiWoman, r.id);
}
for (const l of S.SPEAK_LESSONS) {
  const of = (p) => rows.filter((r) => r.lesson === l.id && r.part === p).length;
  assert.equal(of('line'), 6, l.id); assert.equal(of('change'), 2, l.id);
  assert.ok(of('you say') >= 3 && of('you say') === of('they say'), l.id);
}
// The same words are never written in two ways in roman letters.
const spelled = new Map();
for (const r of seed) for (const [g, w] of [[r.gurmukhi, r.roman], [r.gurmukhiWoman, r.romanWoman]]) {
  if (!g) continue;
  const a = g.replace(/[।?,]/g, '').split(' '), b = w.replace(/[.?,]/g, '').split(' ');
  assert.equal(a.length, b.length, `${r.id}: one roman word for each Punjabi word`);
  a.forEach((x, i) => { assert.equal(spelled.get(x) ?? b[i], b[i], `${r.id}: ${x}`); spelled.set(x, b[i]); });
}
// ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ is a greeting with a sacred name in it: shown on the page, never practised. So is anything sacred added later.
assert.deepEqual(S.speakRows([{ ...seed[0], gurmukhi: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ।' }, { ...seed[1], gurmukhiWoman: 'ਵਾਹਿਗੁਰੂ' }]), []);
assert.deepEqual(S.speakRows([null, {}, { ...seed[0], lesson: 'nope' }, { ...seed[0], part: 'x' }, { ...seed[0], roman: '' }]), []);
assert.equal(S.speakRows([seed[0], seed[0]]).length, 1);
assert.deepEqual(S.speakRows('no list'), []);

// ---------- the dashboard knows the same lessons and parts ----------
const server = read('backend/server.js');
assert.deepEqual(eval(server.match(/const SPEAK_LESSON_IDS = (\[.*?\]);/)[1]), S.SPEAK_LESSONS.map((l) => l.id));
assert.match(server, /speak_lines: 'feat_speak'/);
assert.match(server.match(/const NOT_IN_CONTENT = \[.*?\]/)[0], /'speak_lines'/, 'the lines are asked for only by their own page');
assert.match(server.match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_speak'/);
assert.match(read('src/content.tsx'), /feat_speak: 'on'/);

// ---------- one lesson ----------
const tea = S.lessonCards(rows, 'tea', false);
assert.deepEqual(tea.map((c) => c.kind), ['say', 'say', 'recall', 'recall', 'say', 'say', 'recall', 'recall', 'say', 'say', 'recall', 'recall', 'change', 'change', 'talk']);
assert.equal(tea[0].row, tea[2].row);
assert.equal(tea[12].from.gurmukhi, 'ਚਾਹ ਪੀਓਗੇ?', 'the changed line stands next to the one it comes from');
assert.equal(tea.at(-1).turns[0].part, 'they say');
assert.ok(!S.lessonCards(rows, 'tea', true).some((c) => c.kind === 'say'), 'who understands Punjabi answers at once');
assert.deepEqual(S.lessonCards(rows, 'nope', false), []);
for (const l of S.SPEAK_LESSONS) for (const c of S.lessonCards(rows, l.id, false)) if (c.kind === 'change') assert.ok(c.from, l.id);
const live = rows.find((r) => r.gurmukhiWoman && r.part === 'line');
assert.equal(S.formOf(live, 'woman').gurmukhi, live.gurmukhiWoman);
assert.equal(S.formOf(live, 'man').roman, live.roman);
assert.equal(S.formOf(rows[0], 'woman').gurmukhi, rows[0].gurmukhi);

// ---------- what comes back when ----------
const day = '2026-12-27', lines = rows.filter((r) => r.part === 'line');
let st = S.markLine(S.EMPTY_SPEAK, lines[0].id, 'easy', day);
assert.deepEqual(st.lines[lines[0].id], { box: 1, due: '2026-12-28' });
st = S.markLine(st, lines[0].id, 'easy', '2026-12-28');
assert.deepEqual(st.lines[lines[0].id], { box: 2, due: '2026-12-31' });
for (let i = 0; i < 9; i++) st = S.markLine(st, lines[0].id, 'easy', day);
assert.equal(st.lines[lines[0].id].box, 5, 'never past the last box');
st = S.markLine(st, lines[0].id, 'nearly', day); assert.equal(st.lines[lines[0].id].box, 1);
st = S.markLine(st, lines[1].id, 'hard', day);
assert.deepEqual(S.dueLines(rows, st, day).map((r) => r.id), [lines[1].id], 'hard: today; nearly: tomorrow');
assert.deepEqual(S.dueLines(rows, st, '2026-12-28').map((r) => r.id), [lines[1].id, lines[0].id], 'the hardest first');
assert.deepEqual(S.dueLines(rows.slice(5), st, day), [], 'a line taken off the list never comes back');

// ---------- lessons done, and stopping in the middle ----------
st = S.reachCard(st, 'meet', 7); assert.equal(st.at.meet, 7);
st = S.finishLesson(st, 'meet', day);
assert.deepEqual([st.done, st.at, st.days], [['meet'], {}, [day]]);
assert.equal(S.nextLesson(st), 1);
assert.deepEqual(S.finishLesson(st, 'meet', day).done, ['meet']);
assert.equal(S.nextLesson({ ...st, done: S.SPEAK_LESSONS.map((l) => l.id) }), 0);
assert.deepEqual(S.parseSpeak(JSON.stringify({ ...st, who: 'woman' })), { ...st, who: 'woman' });
for (const bad of [null, '', '{', '[]', '5', '{"lines":{"a":{"box":9,"due":"x"}},"done":["zz"],"at":{"meet":-1},"days":[1],"who":"x"}']) assert.deepEqual(S.parseSpeak(bad), S.EMPTY_SPEAK, String(bad));

// ---------- the pages ----------
const home = read('src/learn/pages/speak.tsx'), talk = read('src/learn/pages/talk.tsx');
for (const l of S.SPEAK_LESSONS) for (const w of [l.title, l.place]) assert.ok(CHROME_TEXT[w], `no Punjabi and Hindi: ${w}`);
for (const src of [home, talk]) {
  for (const m of src.matchAll(/ct\([^()]*?\? '((?:[^'\\]|\\.)+)' : (?:\w+ \? '((?:[^'\\]|\\.)+)' : )?'((?:[^'\\]|\\.)+)'/g)) for (const w of m.slice(1)) if (w) assert.ok(CHROME_TEXT[w], `no Punjabi and Hindi: ${w}`);
  assert.ok(!/Speech\.speak|fetch\(|base64/.test(src), 'speaks only through say.ts and sends nothing');
}
for (const w of Object.values({ say: 'Hear it and say it', recall: 'Say it in Punjabi', change: 'Change one word', talk: 'Now you talk' })) assert.ok(talk.includes(w) && CHROME_TEXT[w]);
assert.match(home, /review !== 'checked'/, 'drafts are called drafts');
console.log(`speak: ${rows.length} lines in ${S.SPEAK_LESSONS.length} lessons ok`);
