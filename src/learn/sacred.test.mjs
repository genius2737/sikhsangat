// C5: Gurbani is never a puzzle and never read by a computer voice. Walks the whole course, every level, every game and
// every list a voice reads from. Run: npm run test:learn-sacred (Node 22.18+)
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, MOOL_MANTAR_TEXT, WRITING_TIP } from '../data/course.ts';
import { CONFUSIONS } from '../data/confusions.ts';
import { adaptExperience, lookAlike, TOP } from './adapt.ts';
import { noteMiss, partnersOf, practiceRound, EMPTY_COACH } from './coach.ts';
import {
  clusters, courseGame, courseQuestion, courseReview, courseWords, experience, GAMES, gamePool, gameQuestion, gameRound, isReadAlong, LAST_LEVEL, makeRound, passageRound,
  placementQuestions, playable, questionFor, seeded, spellQuestion, stepCheck, stepPages, toPassages, toSentences, toWords, unitsOf,
} from './logic.ts';
import { asksGurbani, isGurbani, mayVoice, notGurbani } from './sacred.ts';
import { pickSource } from '../gurmukhi/sound.ts';
import * as V from '../voice/scripts.ts';
import { gameIntro, punjabiPage } from '../voice/logic.ts';

const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
// The app's own lists, plus Gurbani that a dashboard editor might add to them by mistake.
const extraWords = [...GURBANI_WORDS, ...MOOL_MANTAR].map((g, i) => ({ id: 'bad' + i, gurmukhi: g.gurmukhi, roman: g.roman, english: `meaning ${i}`, theme: 'family' }));
const d = {
  letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND,
  words: toWords([...seed('learn_words'), ...extraWords]),
  sentences: toSentences([...seed('learn_sentences'), { id: 'badline', gurmukhi: MOOL_MANTAR_TEXT, roman: 'x', english: 'the Mool Mantar', theme: 'family' }]),
  passages: toPassages([...seed('learn_passages'), { id: 'badpass', title: 'ਪਾਠ', titleEnglish: 'x', gurmukhi: `ਮੇਰਾ ਘਰ ਹੈ।\n${MOOL_MANTAR_TEXT}\nਵਾਹਿਗੁਰੂ ਜੀ`, roman: 'a\nb\nc', english: 'one\ntwo\nthree', glossary: '' }]),
  steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP,
};
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const T = '2026-12-24';
const SACRED = [MOOL_MANTAR_TEXT, ...MOOL_MANTAR.map((m) => m.gurmukhi), ...GURBANI_WORDS.map((g) => g.gurmukhi)];

test('the guard knows every Gurbani word of the course, whole, cut into pieces, spaced or inside a line', () => {
  for (const s of SACRED) {
    assert.ok(isGurbani(s), s);
    assert.ok(isGurbani(clusters(s).join(' ')) || clusters(s).length === 1, `in pieces: ${s}`);
    assert.ok(!mayVoice(s), s);
  }
  for (const s of ['ਵਾਹਿਗੁਰੂ ਜੀ', 'ਮੇਰਾ ਵਾਹਿਗੁਰੂ।', 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', 'ਸਤਿਨਾਮੁ', 'ਵਾਹਿ\u200Dਗੁਰੂ', 'ਨਾਨਕ ਨਾਮ ਚੜ੍ਹਦੀ ਕਲਾ ॥']) assert.ok(isGurbani(s) && !mayVoice(s), s);
  for (const s of ['Waheguru', 'वाहेगुरु', 'सतिगुरु', 'Mool Mantar', 'Ik Oankaar']) assert.ok(!mayVoice(s), s);
});
test('everyday Punjabi is not held back', () => {
  for (const s of ['ਮੇਰਾ ਨਾਮ ਜੀਤ ਹੈ', 'ਬੱਚੇ ਸੇਵਾ ਕਰਦੇ ਹਨ', 'ਅਸੀਂ ਗੁਰਦੁਆਰੇ ਜਾਂਦੇ ਹਾਂ', 'ਘਰ', 'ਕਿਤਾਬ', 'ਗੁੜ', 'ਕ', 'ਗੁ', '', null, undefined]) assert.ok(!isGurbani(s), String(s));
  for (const l of LETTERS) assert.ok(mayVoice(l.glyph) && VOWELS.every((v) => mayVoice(l.glyph + v.sign)), l.glyph);
  const app = toWords(seed('learn_words')), held = app.filter((w) => isGurbani(w.gurmukhi)).map((w) => w.gurmukhi);
  assert.deepEqual(held, ['ਸੇਵਾ', 'ਸੰਗਤ', 'ਕੀਰਤਨ', 'ਅਰਦਾਸ'], 'of the 182 words, only the four the Gurbani step teaches');
});

const clean = (qs, where) => { for (const q of [qs].flat()) if (q) assert.ok(!asksGurbani(q), `${where}: ${JSON.stringify(q).slice(0, 300)}`); };
test('no check, review, game, level, placement or practice in the whole course holds Gurbani, for any age or difficulty', () => {
  let seen = 0;
  const items = Object.fromEntries([...d.words.map((w) => 'word:' + w.id), ...d.words.map((w) => 'spell:' + w.id), ...d.sentences.map((s) => 'sentence:' + s.id), ...GURBANI_WORDS.map((g) => 'gword:' + g.id), ...MOOL_MANTAR.map((_, i) => 'mool:' + i), 'mool:run0', 'mool:run4']
    .map((k) => [k, { box: 0, due: T, seen: 1, right: 0 }]));
  const state = { v: 1, passed: [], page: {}, items, best: {} };
  const ad = { letters: LETTERS, vowels: VOWELS, words: d.words, sentences: d.sentences, base: BASE_SOUND, clusters, partners: (u) => partnersOf(u, { confusions: CONFUSIONS }) };
  for (const [age, x] of [['little', experience('little', 'easy')], ['teens', adaptExperience(experience('teens'), TOP)], ['adults', experience('adults')], ['seniors', adaptExperience(experience('seniors'), TOP)]]) {
    {
      const all = [];
      for (let i = 0; i < COURSE.length; i++) {
        for (let r = 0; r < 2; r++) all.push([`check ${COURSE[i].id}`, stepCheck(d, i, x, seeded(i * 11 + r + 1), state, T)]);
        all.push([`review ${COURSE[i].id}`, courseReview(d, i, x, seeded(i + 1), state, T, 40)]);
        for (const g of GAMES) all.push([`${g.id} after ${COURSE[i].id}`, courseGame(g.id, i, d, x, seeded(i * 7 + 3))]);
      }
      for (let lv = 1; lv <= LAST_LEVEL; lv++) for (let r = 0; r < 4; r++) all.push([`level ${lv}`, makeRound(lv, d, x, seeded(lv * 13 + r + 1), items, T)]);
      for (const p of d.passages) all.push([`passage ${p.id}`, passageRound(d, p.id, x, seeded(4))]);
      all.push(['placement', placementQuestions(d, x, seeded(8))]);
      for (const g of GAMES) for (const reached of [1, 2, 3, 5, 10]) {
        all.push([`free ${g.id}`, gameRound(g.id, reached, d, x, seeded(reached))]);
        const pool = gamePool(g.id, reached, d, x).keys;
        all.push([`adaptive ${g.id}`, (g.id === 'match-pairs' ? [pool.slice(0, 6)] : pool.map((k) => [k])).map((ks) => gameQuestion(g.id, ks, reached, d, x, seeded(3)))]);
      }
      for (const k of Object.keys(items)) all.push([k, [questionFor(k, d, x, seeded(2)), courseQuestion(k, d, COURSE.length - 1, x, seeded(2))]]);
      for (const [where, qs] of all) {
        clean(qs, `${age} ${where}`);
        const real = qs.filter(Boolean);
        seen += real.length;
        clean(real.map((q) => lookAlike(q, { ...x, lookAlike: 2 }, ad, seeded(6))), `${age} ${where}, with look-alikes`);
      }
    }
  }
  assert.ok(seen > 4000, `${seen} questions looked at`);
  const coach = { letters: LETTERS, vowels: VOWELS, signs: SIGNS, words: courseWords(d), confusions: CONFUSIONS, clusters, unitsOf };
  const missed = LETTERS.reduce((s, l) => noteMiss(s, 'L:' + l.glyph, T), EMPTY_COACH);
  clean(practiceRound(missed, coach, { ...experience('adults'), roundLength: 40 }, seeded(1)), 'practice what I missed');
});
test('even handed straight to a builder, a Gurbani word makes no question, and the last guard drops one that slips by', () => {
  const w = d.words.find((y) => y.gurmukhi === 'ਵਾਹਿਗੁਰੂ');
  assert.ok(w, 'the test list holds it');
  assert.equal(spellQuestion(w, seeded(1)), null);
  assert.equal(gameQuestion('trace-it', ['trace:' + w.id], 10, d, experience('adults'), seeded(1)), null);
  assert.equal(gameQuestion('letter-pop', ['word:' + w.id], 10, d, experience('adults'), seeded(1)), null);
  assert.ok(!playable(d).words.includes(w) && d.words.includes(w), 'the list itself still has it, to read');
  const good = { kind: 'pick', prompt: { text: 'x' }, options: [{ text: 'ਘਰ' }], answer: 'a' };
  for (const bad of [
    { kind: 'pick', prompt: { text: 'x' }, options: [{ text: 'ੴ' }], answer: 'a' },
    { kind: 'pick', prompt: { text: 'What does this mean?', gurmukhi: 'ਨਿਰਭਉ' }, options: [{ text: 'without fear' }], answer: 'a' },
    { kind: 'build', prompt: { text: 'x' }, tiles: [{ text: 'ਗੁ' }, { text: 'ਵਾ' }, { text: 'ਰੂ' }, { text: 'ਹਿ' }], answer: ['ਵਾ', 'ਹਿ', 'ਗੁ', 'ਰੂ'], joiner: '' },
    { kind: 'match', prompt: { text: 'x' }, pairs: [{ left: 'ਸਤਿ', right: 'true' }] },
    { kind: 'trace', prompt: { text: 'x' }, text: 'ਵਾਹਿਗੁਰੂ' },
  ]) assert.deepEqual(notGurbani([bad, good]), [good]);
});
test('the Gurbani pages give no text to a voice, only a place for a recording; nothing else in the course is Gurbani', () => {
  const none = new Map();
  COURSE.forEach((s, i) => stepPages(d, i).forEach((p, k) => {
    const where = `${s.id} page ${k}`;
    if (p.say) assert.ok(mayVoice(p.say), `${where} would read ${p.say}`);
    if (isReadAlong(s)) assert.equal(p.say, undefined, where);
    if (k >= s.pages.length && isReadAlong(s)) assert.ok(p.recording && isGurbani(p.recording), `${where} has a place for a recording`);
    if (p.recording) {
      assert.equal(pickSource(p.recording, none, '', true, true).kind, 'none', `${where}: silent with both computer voices there`);
      const clip = new Map([[p.recording.normalize('NFC'), { text: p.recording, url: '/x', speaker: 'a reader' }]]);
      assert.equal(pickSource(p.recording, clip, '', true, true).kind, 'recording', `${where}: a person's recording plays`);
    }
    for (const lang of ['hi-IN', 'en-IN']) for (const last of [true, false]) for (const it of punjabiPage(s, k, p, last, lang, V, LETTERS)) assert.ok(mayVoice(it.text), `${where}: ${it.text}`);
  }));
  for (const g of GAMES) for (const lang of ['hi-IN', 'en-IN']) for (const it of gameIntro(g.id, g.title, g.about, lang, V)) assert.ok(mayVoice(it.text), it.text);
});
test('every Gurbani word and the whole Mool Mantar has a place in the list a reader records', () => {
  const places = new Set(JSON.parse(readFileSync(new URL('../../backend/gurmukhi-sound-items.json', import.meta.url), 'utf8')).map((i) => i.text.normalize('NFC')));
  for (const s of SACRED) assert.ok(places.has(s.normalize('NFC')), s);
});
test('there is one door to the computer voice: no Learn, letters or Voice Tutor file calls it but say.ts, which asks the guard', () => {
  const root = new URL('../../', import.meta.url);
  for (const dir of ['src/learn/', 'src/gurmukhi/', 'src/voice/', 'src/harmonium/', 'src/harmcourse/', 'src/harmhome/', 'src/learn/pages/', 'src/harmonium/pages/']) {
    for (const f of readdirSync(new URL(dir, root), { recursive: true }).map(String).filter((y) => /\.tsx?$/.test(y))) {
      const calls = /Speech\.speak\(|speechSynthesis/.test(readFileSync(new URL(dir + f, root), 'utf8'));
      assert.equal(calls, dir + f === 'src/learn/say.ts', dir + f);
    }
  }
  assert.ok(!/Speech\.speak\(/.test(readFileSync(new URL('app/voice.tsx', root), 'utf8')));
  assert.match(readFileSync(new URL('src/learn/say.ts', root), 'utf8'), /if \([^\n]*!mayVoice\(text\)[^\n]*\) return false;\n\s*Speech\.speak\(/);
  const step = readFileSync(new URL('src/learn/pages/step.tsx', root), 'utf8');
  assert.match(step, /readAlong \? <GameButton title=\{ct\('I have read along'\)\}/, 'the last page offers read along, not the check');
});

console.log(`\n${n} sacred word tests passed`);
