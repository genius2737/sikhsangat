// The lessons of Learn Gurmukhi in Punjabi and Hindi (src/learn/lessonText.ts): nothing a learner reads in them is left in
// English only, nothing in the tables is Gurbani, and the owner's own words win. Run: node src/learn/lesson.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { askedIn, meaningIn, saidIn } from '../chrome/said.ts';
import './lesson.ts';
import { LESSON_GROUPS, LESSON_LETTERS, LESSON_MEANINGS, LESSON_SIGNS } from './lessonText.ts';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, WRITING_TIP } from '../data/course.ts';
import { CONFUSIONS } from '../data/confusions.ts';
import { mouthHint } from '../gurmukhi/sound.ts';
import { LETTER_NAME_HI, VOWEL_NAME_HI, SIGN_NAME_HI } from '../voice/scripts.ts';
import { coachPick } from './coach.ts';
import { isGurbani } from './sacred.ts';
import * as L from './logic.ts';
await (await import('../words/words.ts')).loadWords('pa'); // the Punjabi and Hindi words are a file of their own: a page reads them in before it draws

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const data = { letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND, words: L.toWords(seed('learn_words')), sentences: L.toSentences(seed('learn_sentences')), passages: L.toPassages(seed('learn_passages')) };
const course = { ...data, steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP };
const GUR = /[\u0A00-\u0A7F]/, DEVA = /[\u0904-\u0939\u093E-\u094D]/;
const TEXT = Object.assign({}, ...LESSON_GROUPS.map((g) => g.text));
const ALL = { ...TEXT, ...LESSON_LETTERS, ...LESSON_SIGNS, ...LESSON_MEANINGS };

// Spellings in English letters are what the lesson teaches (ka, ghar, sassa), so they stay in every language. Everything else
// written in English letters is a line somebody forgot.
const examples = [...LETTERS, ...NUKTA_LETTERS, ...SIGNS].flatMap((l) => l.examples).concat(VOWELS.map((v) => v.example));
const SPELLED = new Set([
  ...examples.map((e) => e.roman), ...data.words.map((w) => w.roman), ...data.sentences.map((w) => w.roman.replace(/[.,?!]/g, '')), ...Object.values(BASE_SOUND), ...VOWELS.map((v) => v.roman),
  ...LETTERS.flatMap((l) => [l.name, l.roman]), ...GURBANI_WORDS.map((g) => g.roman), ...MOOL_MANTAR.map((m) => m.roman),
  ...LETTERS.flatMap((l) => [{ roman: 'a' }, ...VOWELS].map((v) => BASE_SOUND[l.glyph] + v.roman)),
  'ghara', 'kamal', 'bi', 'li', 'bil', 'pr', 'rh', 'parhnaa', // in the pages of mukta, addak and the letters at the foot
].flatMap((s) => s.toLowerCase().normalize('NFC').split(/\s+/)));
const englishIn = (s) => (s.replace(/\{\w+\}/g, '').normalize('NFC').match(/[A-Za-z\u00C0-\u024F\u1E00-\u1EFF]+/g) ?? []).filter((w) => !SPELLED.has(w.toLowerCase()));

test('every line of the tables is written in both languages, with the same holes and no English by mistake', () => {
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const [en, v] of Object.entries(ALL)) {
    assert.ok(v.pa && v.hi, `not written: ${en}`);
    assert.equal(holes(v.pa), holes(en), `Punjabi holes: ${en}`);
    assert.equal(holes(v.hi), holes(en), `Hindi holes: ${en}`);
    assert.deepEqual(englishIn(v.pa), [], `English in the Punjabi of: ${en}`);
    assert.deepEqual(englishIn(v.hi), [], `English in the Hindi of: ${en}`);
    assert.ok(!DEVA.test(v.pa), `Hindi letters in the Punjabi of: ${en}`);
    if (!v.pa.replace(/\{\w+\}|[^\p{L}]/gu, '')) continue; // only an order and marks, or a number
    assert.ok(GUR.test(v.pa) || /^[a-z]+$/.test(v.pa), `no Punjabi: ${en}`);
    assert.ok(DEVA.test(v.hi), `no Hindi: ${en}`);
  }
});

// ---------- what a learner reads ----------
const left = [];
const used = new Set();
const mark = (line) => { for (const s of [line, ...line.replace(/([.!?…])\s+/g, '$1\n').split('\n')]) if (Object.hasOwn(TEXT, s)) used.add(s); };
const see = (line, where) => {
  mark(line);
  for (const lang of ['pa', 'hi']) { const w = englishIn(saidIn(lang, line, 'learn')); if (w.length) left.push(`${lang} ${where}: ${line}`); }
};
// The steps' own Gurbani lines: what is said of a word of Gurbani stays as it stands (src/learn/sacred.ts).
const SACRED = new Set([...GURBANI_WORDS.flatMap((g) => [g.english.charAt(0).toUpperCase() + g.english.slice(1) + '.', g.note]), ...MOOL_MANTAR.flatMap((m) => [m.meaning, m.note])].filter(Boolean));

test('every page of every step: title, spelling line, sentences and new words', () => {
  COURSE.forEach((step, i) => {
    see(step.title, 'step title'); see(step.summary, 'summary');
    for (const pg of L.stepPages(course, i)) {
      see(pg.title, step.id);
      if (pg.roman) see(pg.roman, step.id + ' roman');
      for (const line of pg.body) if (!SACRED.has(line)) see(line, step.id);
      for (const t of pg.terms ?? []) { see(t.term, step.id + ' new word'); see(t.meaning, step.id + ' new word'); }
    }
  });
  assert.deepEqual(left, [], 'still English:\n' + left.join('\n'));
});

test('what is said of Gurbani is never turned', () => {
  for (const s of SACRED) for (const lang of ['pa', 'hi']) assert.equal(saidIn(lang, s, 'learn'), s, s);
  const held = [...data.words, ...data.sentences].filter((w) => isGurbani(w.gurmukhi)).concat(examples.filter((e) => isGurbani(e.word)).map((e) => ({ gurmukhi: e.word, english: e.meaning })));
  assert.ok(held.length >= 6);
  for (const w of held) assert.ok(!Object.hasOwn(LESSON_MEANINGS, w.english), `a meaning of ${w.gurmukhi} is in the table`);
  for (const p of data.passages) for (const l of p.lines) if (isGurbani(l.gurmukhi)) assert.ok(!Object.hasOwn(LESSON_MEANINGS, l.english), l.gurmukhi);
});

test('no line of the tables is Gurbani', () => {
  // The names of Gurbani, of the Guru Granth Sahib and of the Gurus may stand in a line whose English names them; ੴ and ॥ only
  // where the English line shows the same sign.
  for (const [en, v] of Object.entries(ALL)) for (const s of [v.pa, v.hi]) {
    let rest = s;
    if (/Gurbani/.test(en)) rest = rest.replace(/ਗੁਰਬਾਣੀ/g, '');
    if (/Guru|Gurus/.test(en)) rest = rest.replace(/ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ|ਗੁਰੂਆਂ|ਗੁਰੂ/g, '');
    for (const sign of ['ੴ', '॥']) if (en.includes(sign)) rest = rest.replace(sign, '');
    assert.ok(!isGurbani(rest), `Gurbani in: ${s}`);
  }
});

test('the coach\'s tips and the mouth hints', () => {
  left.length = 0;
  for (const c of CONFUSIONS) see(c.tip, `tip ${c.a} ${c.b}`);
  for (const l of LETTERS) see(mouthHint(l), `mouth ${l.glyph}`);
  see(CONFUSIONS[0].tip + ' ' + CONFUSIONS[1].tip, 'two tips together');
  assert.deepEqual(left, [], 'still English:\n' + left.join('\n'));
});

test('the names of the letters, the vowel signs and the signs', () => {
  for (const l of [...LETTERS, ...NUKTA_LETTERS]) assert.ok(LESSON_LETTERS[l.name], l.name);
  for (const v of ['mukta', ...VOWELS.map((x) => x.name), ...SIGNS.map((s) => s.name)]) assert.ok(LESSON_SIGNS[v], v);
  // One spelling in the app: the Voice Tutor says the same names.
  for (const l of LETTERS) assert.equal(LESSON_LETTERS[l.name].hi, LETTER_NAME_HI[l.glyph], l.name);
  // A name with dotted letters (ḍaḍḍa) turns like the others, in both languages.
  for (const l of LETTERS) for (const lang of ['pa', 'hi']) assert.equal(saidIn(lang, l.name, 'learn'), LESSON_LETTERS[l.name][lang], l.name);
  for (const [k, hi] of Object.entries(VOWEL_NAME_HI)) assert.equal(LESSON_SIGNS[k].hi, hi, k);
  for (const k of ['bindi', 'tippi', 'adhak']) assert.equal(LESSON_SIGNS[k].hi, SIGN_NAME_HI[k], k);
  assert.equal(saidIn('pa', 'Kakka', 'learn'), 'ਕੱਕਾ', 'the title of a letter\'s page');
  assert.equal(saidIn('hi', 'ਸ is sassa (sassā).', 'learn'), 'ਸ का नाम ससा (sassā) है।');
  // A Punjabi name shows its own letter, so where the name is asked the spelling in English letters stays.
  assert.equal(askedIn('pa', 'sassa'), 'sassa');
  assert.equal(askedIn('hi', 'sassa'), 'ससा');
  assert.equal(askedIn('pa', 'kanna'), 'ਕੰਨਾ');
  assert.ok(!/[ਸ]/.test(saidIn('pa', 'Pop the letter sassa', 'learn')) && !/[ਸ]/.test(saidIn('pa', 'Find sassa (sassā)', 'learn')), 'the question does not hold the answer');
});

test('what every word, sentence, passage and tapped word means', () => {
  const need = [];
  const want = (gurmukhi, english) => { if (!isGurbani(gurmukhi)) need.push([gurmukhi, english]); };
  for (const w of [...data.words, ...data.sentences]) want(w.gurmukhi, w.english);
  for (const e of examples) want(e.word, e.meaning);
  for (const p of data.passages) { want(p.title, p.titleEnglish); p.lines.forEach((l) => want(l.gurmukhi, l.english)); for (const [w, m] of Object.entries(p.glossary)) want(w, m); }
  const missing = need.filter(([, en]) => !Object.hasOwn(LESSON_MEANINGS, en));
  assert.deepEqual(missing, [], 'no Punjabi and Hindi for the meaning of a lesson word');
  const asked = new Set(need.map(([, en]) => en));
  assert.deepEqual(Object.keys(LESSON_MEANINGS).filter((en) => !asked.has(en)), [], 'a meaning nobody asks for (the English in the list was changed)');
  // Punjabi: the meaning never holds the word itself, or the question would hold its own answer.
  const bare = (s) => s.replace(/["'“”‘’,;:!?।.()]/g, ' ').split(/\s+/).filter(Boolean);
  for (const [g, en] of need) {
    const pa = LESSON_MEANINGS[en].pa;
    assert.ok(!(' ' + bare(pa).join(' ') + ' ').includes(' ' + bare(g).join(' ') + ' '), `${g}: its Punjabi meaning holds the word (${pa})`);
    assert.ok(pa.length <= 75, `too long for a bubble: ${pa}`);
  }
});

test('two words that can stand together in a question never share a meaning', () => {
  for (const lang of ['pa', 'hi']) for (const list of [L.courseWords(data), data.sentences]) {
    const by = new Map();
    for (const w of list) {
      const m = meaningIn(lang, w.english);
      assert.ok(!by.has(m) || by.get(m) === w.english, `${lang}: "${m}" is both "${by.get(m)}" and "${w.english}"`);
      by.set(m, w.english);
    }
  }
});

test('the owner\'s own words win, and an old server\'s list still works', () => {
  // The English is the key: a meaning changed in the dashboard, or a new word, is shown as the owner wrote it.
  assert.equal(meaningIn('hi', 'water'), 'पानी');
  assert.equal(meaningIn('hi', 'clean water'), 'clean water');
  assert.equal(saidIn('hi', 'ਪਾਣੀ (paani) means clean water.', 'learn'), 'ਪਾਣੀ (paani) का अर्थ clean water है।');
  assert.equal(meaningIn('en', 'water'), 'water');
  assert.equal(saidIn('pa', 'water'), 'water', 'only the Learn pages know the lesson words');
});

test('questions, answers and clues come out in the chosen language', () => {
  const say = (lang, s) => saidIn(lang, s, 'learn');
  assert.equal(say('hi', 'Which word means "water"?'), 'किस शब्द का अर्थ "पानी" है?');
  assert.equal(say('pa', 'ਕੁੱਤਾ (kuttaa) means dog.'), `ਕੁੱਤਾ (kuttaa) ਦਾ ਅਰਥ ${LESSON_MEANINGS.dog.pa} ਹੈ।`);
  assert.equal(say('pa', 'ਕਾ (kanna)'), 'ਕਾ (ਕੰਨਾ)');
  assert.equal(say('hi', 'ਕਾ (kanna)'), 'ਕਾ (कन्ना)');
  assert.equal(say('hi', 'ghar: home'), 'ghar: घर');
  assert.equal(say('hi', 'ਕ + kanna = ਕਾ, "kaa".'), 'ਕ + कन्ना = ਕਾ, "kaa"।');
  assert.equal(say('hi', 'Review. water'), 'दोहराई। पानी');
  assert.equal(say('en', 'Which word means "water"?'), 'Which word means "water"?');
  left.length = 0;
  const rand = L.seeded(11);
  for (const age of ['little', 'adults', 'seniors']) {
    const x = L.experience(age);
    const rounds = [...Array.from({ length: 9 }, (_, i) => L.makeRound(i + 1, data, x, rand)), ...COURSE.map((_, i) => L.stepCheck(course, i, x, rand)), ...L.GAMES.map((g) => L.gameRound(g.id, 10, data, x, rand))];
    for (const q of rounds.flat()) {
      for (const lang of ['pa', 'hi']) {
        for (const s of [q.prompt.text, q.explain].filter(Boolean)) {
          const out = q.passageId ? meaningIn(lang, s) : say(lang, s); // a short passage is asked by its title
          if (englishIn(out).length) left.push(`${lang}: ${s} > ${out}`);
        }
        // What the coach says to each wrong answer.
        for (const o of q.kind === 'pick' ? q.options : []) if (o.id !== q.answer) {
          const c = coachPick(q, o.id, 2, { ...data, confusions: CONFUSIONS, clusters: L.clusters, unitsOf: L.unitsOf }, age);
          for (const s of [c.why, c.fix, c.tip, c.cheer].filter(Boolean)) if (englishIn(say(lang, s)).length) left.push(`${lang}: ${s} > ${say(lang, s)}`);
        }
      }
    }
  }
  assert.deepEqual([...new Set(left)], [], 'still English:\n' + left.join('\n'));
});

test('no line of the lesson table is left behind when the lesson changes', () => {
  // A line with holes is matched, not looked up; the rest must still be a line of the lessons, letter for letter.
  const dead = Object.keys(TEXT).filter((en) => !/\{\w+\}/.test(en) && !used.has(en));
  assert.deepEqual(dead, []);
});

test('the pages use the tables, and every line is marked as a draft', () => {
  const src = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.match(src('./allPages.ts'), /import '\.\/lesson'/);
  assert.match(src('./lessonText.ts'), /EVERY Punjabi and Hindi entry below is a NEW DRAFT .* NOT been read by a native speaker/);
  assert.match(src('../../scripts/audit/native-list.mjs'), /LESSON_GROUPS/, 'the native reader\'s list holds them');
  assert.match(src('./pages/step.tsx'), /pg\.body\.map\(say\)/);
  assert.match(src('./CoachCard.tsx'), /say\(note\.tip\)/);
  assert.match(src('../gurmukhi/SoundParts.tsx'), /say\(mouthHint\(letter\)\)/);
});

test('a finished round is kept by its English name and read in the language of the day, also one kept in another language before', () => {
  const steps = COURSE.length, turns = ['pa', 'hi'].map((lang) => (en) => saidIn(lang, en, 'learn'));
  const names = L.roundNames(steps);
  assert.equal(new Set(names).size, names.length);
  for (const turn of turns) for (const en of names) { const said = turn(en); assert.notEqual(said, en, en); assert.equal(L.englishRound(said, steps, turns), en, said); }
  const row = L.trackLabel('barakhadi:ਕ'); // a row of Painti Akhri holds a letter in every language
  assert.equal(L.englishRound(row, steps, turns), row);
  assert.deepEqual(turns.map((t) => t(row)), ['ਪੈਂਤੀ ਅੱਖਰੀ: ਕ', 'पैंती अक्खरी: ਕ']);
  assert.equal(L.englishRound('ਕੁਝ ਹੋਰ', steps, turns), 'ਕੁਝ ਹੋਰ');
});
// A round takes its name in English: ct() there would write down the language of the day again.
for (const p of ['play', 'step', 'missed', 'placement', 'letters', 'barakhadi']) test(`the round of ${p} is named in English`, () => {
  assert.doesNotMatch(readFileSync(new URL(`./pages/${p}.tsx`, import.meta.url), 'utf8'), /saveRound\(ct|<Round\s[^>]*name=\{(ct\(|title\})/);
});
console.log(`${n} checks passed: ${Object.keys(TEXT).length} lesson lines, ${Object.keys(LESSON_LETTERS).length + Object.keys(LESSON_SIGNS).length} names, ${Object.keys(LESSON_MEANINGS).length} meanings`);
