// Tests for the harmonium tutor in Punjabi and Hindi: the screen words (./strings.ts, joined into src/chrome/strings.ts)
// and the coach's sentences while playing (./say.ts). Run: npm run test:harmonium-tutor
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BELLOWS_WORDS, judge, nextTarget, pressKey, results, sessionFromNotation, handWords } from './engine.ts';
import { LEVELS, startLevel } from './lessons.ts';
import { cheer, coachMiss, noteName } from '../coach.ts';
import { TUTOR_TEXT, TUTOR_NEEDS_REVIEW } from './strings.ts';
import { FIXED_SAY, noteWord, sayTutor, SAY_NEEDS_REVIEW } from './say.ts';
import { CHROME_TEXT, chromeText } from '../../chrome/strings.ts';

const GURMUKHI = /[਀-੿]/, DEVA = /[ऀ-ॿ]/, LATIN = /[A-Za-z]{2,}/;
const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

// Every sentence comes back whole in the language: Gurmukhi or Devanagari, and no English word left in it.
function wholly(en) {
  const pa = sayTutor('pa', en), hi = sayTutor('hi', en);
  assert.ok(GURMUKHI.test(pa) && !LATIN.test(pa), `Punjabi not whole for: ${en}\n  got: ${pa}`);
  assert.ok(DEVA.test(hi) && !LATIN.test(hi), `Hindi not whole for: ${en}\n  got: ${hi}`);
  for (const d of en.match(/\d+/g) ?? []) {
    assert.ok(pa.includes(d) && hi.includes(d), `a number was lost (${d}): ${en}`);
  }
}

test('they are marked as drafts that need a native reader', () => {
  assert.equal(TUTOR_NEEDS_REVIEW, true);
  assert.equal(SAY_NEEDS_REVIEW, true);
  for (const f of ['./strings.ts', './say.ts']) assert.match(read(f), /NOT been read by a native speaker/);
});

test('every screen word has Punjabi and Hindi with the same {holes}, and is in the app table', () => {
  for (const [en, v] of Object.entries(TUTOR_TEXT)) {
    assert.ok(GURMUKHI.test(v.pa), `Punjabi has no Gurmukhi: ${en}`);
    assert.ok(DEVA.test(v.hi), `Hindi has no Devanagari: ${en}`);
    assert.equal(holes(v.pa), holes(en), `Punjabi holes differ: ${en}`);
    assert.equal(holes(v.hi), holes(en), `Hindi holes differ: ${en}`);
    assert.ok(CHROME_TEXT[en], `not joined into src/chrome/strings.ts: ${en}`);
  }
});

test('every level has its title, goal and tip in Punjabi and Hindi', () => {
  for (const l of LEVELS) for (const s of [l.title, l.goal, l.tip]) assert.ok(TUTOR_TEXT[s] || CHROME_TEXT[s], `level ${l.n}: no Punjabi or Hindi for: ${s}`);
});

test('every ct() text on the tutor screens has Punjabi and Hindi', () => {
  const src = read('./screens.tsx');
  assert.match(src, /useChrome\(\)/);
  const missing = [];
  for (const m of src.matchAll(/\bct\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) {
    const key = (m[1] ?? m[2]).replace(/\\'/g, "'");
    if (!CHROME_TEXT[key]) missing.push(key);
  }
  assert.deepEqual(missing, [], 'ct() text with no Punjabi/Hindi:\n' + missing.join('\n'));
  // The coach's sentences go through sayTutor, the note names of the weak list through noteWord.
  assert.match(src, /sayTutor\(lang, target\.words/);
  assert.match(src, /sayTutor\(lang, session\.feedback\.words/);
  assert.match(src, /sayTutor\(lang, w/);
  assert.match(src, /noteWord\(lang, w\.name\)/);
});

test('English, and the switch off, keep the tutor exactly as before', () => {
  for (const en of ['Press Ga (middle octave). Right hand, finger 3 (middle finger).', 'Lovely.', 'Anything at all']) {
    assert.equal(sayTutor('en', en), en);
    assert.equal(sayTutor('pa', en, false), en);
    assert.equal(sayTutor('hi', en, false), en);
  }
  assert.equal(chromeText('pa', 'Harmonium tutor', undefined, false), 'Harmonium tutor');
  assert.equal(chromeText('pa', 'Harmonium tutor'), TUTOR_TEXT['Harmonium tutor'].pa);
  assert.equal(chromeText('hi', 'Level {n}: {title}', { n: 3, title: 'x' }), 'स्तर 3: x');
});

test('a sentence not known here stays English, whole, never half translated', () => {
  assert.equal(sayTutor('pa', 'Lovely. Something new the coach says.'), 'Lovely. Something new the coach says.');
  assert.equal(sayTutor('hi', 'The next note is Ga, somewhere new.'), 'The next note is Ga, somewhere new.');
});

test('every note name, with komal and tivra', () => {
  for (let k = 0; k < 12; k++) {
    const name = noteName(k);
    assert.ok(GURMUKHI.test(noteWord('pa', name)) && !LATIN.test(noteWord('pa', name)), name);
    assert.ok(DEVA.test(noteWord('hi', name)) && !LATIN.test(noteWord('hi', name)), name);
    assert.equal(noteWord('en', name), name);
  }
  assert.equal(noteWord('pa', 'komal Re'), 'ਕੋਮਲ ਰੇ');
  assert.equal(noteWord('hi', 'tivra Ma'), 'तीव्र म');
});

test('the next key, for every key of the harmonium, every finger, and once more', () => {
  for (let key = 0; key <= 36; key++) {
    const s = sessionFromNotation('t', 'S', {});
    // A one-key round for each key, by changing the step's key, as nextTarget only reads the steps.
    for (const finger of [null, 1, 2, 3, 4, 5]) for (const again of [false, true]) {
      const t = nextTarget({ ...s, steps: [{ ...s.steps[0], keys: [key], finger, again }] });
      wholly(t.words);
    }
  }
  wholly(handWords(null));
  assert.equal(sayTutor('pa', 'Press Ga (middle octave). Right hand, finger 3 (middle finger).'), 'ਗਾ (ਵਿਚਕਾਰਲਾ ਸਪਤਕ) ਦਬਾਓ। ਸੱਜਾ ਹੱਥ, ਉਂਗਲ 3 (ਵਿਚਕਾਰਲੀ ਉਂਗਲ)।');
});

test('help for every wrong key: every key wanted and pressed, first, second and third miss', () => {
  for (let want = 0; want <= 36; want++) for (let got = 0; got <= 36; got++) {
    if (want === got) continue;
    for (const misses of [1, 2, 3]) wholly(coachMiss(want, got, misses).hint);
  }
});

test('every word of cheer, the bellows, and the fixed sentences', () => {
  for (let i = 0; i < 8; i++) { wholly(cheer(0, i)); wholly(cheer(1, i)); }
  wholly(BELLOWS_WORDS);
  for (const en of Object.keys(FIXED_SAY)) wholly(en);
});

test('a whole round, with and without slips, and pass or try again on every level', () => {
  for (const l of LEVELS) {
    for (const slips of [0, 1, 3]) {
      let s = startLevel(l, 5, { nowMs: 0 });
      let t = 0, i = 0;
      while (!s.done) {
        const tg = nextTarget(s);
        if (i < slips) s = pressKey(s, tg.key === 12 ? 14 : 12, t++);
        for (const k of tg.keys) s = pressKey(s, k, (t += 700));
        if (s.feedback) wholly(s.feedback.words);
        i++;
      }
      wholly(s.feedback.words);
      const r = results(s);
      for (const w of judge(l.pass, r).words) wholly(w);
      for (const w of judge({ accuracy: 100, speed: 999, beat: true }, { ...r, accuracy: 50, speed: 3, onTime: 0.2 }).words) wholly(w);
      for (const w of r.weak) assert.ok(TUTOR_TEXT[w.why], `no Punjabi or Hindi for the reason: ${w.why}`);
    }
  }
  for (const w of judge({ accuracy: 90, speed: 0, beat: false }, { done: false }).words) wholly(w);
});

test('the native reader list has every draft, word for word', () => {
  const doc = readFileSync(new URL('../../../docs/HARMONIUM-NATIVE-READER-LIST.md', import.meta.url), 'utf8');
  const cell = (s) => s.replace(/\|/g, '\\|');
  const missing = [];
  for (const [en, v] of Object.entries(TUTOR_TEXT)) if (!doc.includes(`| ${cell(en)} | ${cell(v.pa)} | ${cell(v.hi)} |`)) missing.push(en);
  for (const [en, v] of Object.entries(FIXED_SAY)) if (!doc.includes(`| ${cell(en)} | ${cell(v.pa)} | ${cell(v.hi)} |`)) missing.push(en);
  assert.deepEqual(missing, [], 'a tutor draft changed: update docs/HARMONIUM-NATIVE-READER-LIST.md (node scripts/tutor-native-list.mjs)\n' + missing.join('\n'));
});

console.log(`\n${n} tests passed`);
