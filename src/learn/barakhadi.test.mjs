// Tests for the Painti Akhri chart logic (feat_barakhadi). Run: npm run test:barakhadi (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COLUMNS, CONSONANTS, barakhadiQuestion, barakhadiRound, parseKey, rowKeys, rowMastered, syllableKey, barakhadiTrack } from './barakhadi.ts';
import { LETTERS } from '../data/gurmukhi.ts';
import { EMPTY_ADAPT, recordQuestion } from './adapt.ts';
import { seeded } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('all 35 letters have a row: 32 consonants with ten boxes, and the three vowel carriers with the signs they take', () => {
  assert.equal(CONSONANTS.length, 32);
  assert.ok(!CONSONANTS.some((l) => 'ੳਅੲ'.includes(l.glyph)));
  const row = (g) => rowKeys(g).map((k) => { const s = parseKey(k); return `${s.text} ${s.vowel} ${s.roman}`; });
  assert.deepEqual(row('ੳ'), ['ਉ aunkar u', 'ਊ dulainkar oo', 'ਓ hora o']);
  assert.deepEqual(row('ਅ'), ['ਅ mukta a', 'ਆ kanna aa', 'ਐ dulavan ai', 'ਔ kanaura au']);
  assert.deepEqual(row('ੲ'), ['ਇ sihari i', 'ਈ bihari ee', 'ਏ lavan e']);
  assert.equal(LETTERS.flatMap((l) => rowKeys(l.glyph)).length, 330);
  assert.match(readFileSync(new URL('./pages/barakhadi.tsx', import.meta.url), 'utf8'), /\{LETTERS\.map\(\(l, i\)/, 'the page shows all of them');
  assert.equal(COLUMNS.length, 10);
  assert.equal(rowKeys('ਕ').length, 10);
});
test('syllables are the consonant plus the sign, with the sound in English letters', () => {
  assert.equal(parseKey(syllableKey('ਕ', 'mukta')).text, 'ਕ');
  assert.equal(parseKey(syllableKey('ਕ', 'mukta')).roman, 'ka');
  assert.equal(parseKey(syllableKey('ਕ', 'kanna')).text, 'ਕਾ');
  assert.equal(parseKey(syllableKey('ਖ', 'sihari')).roman, 'khi');
  assert.equal(parseKey('bk:ਅ:sihari'), null, 'not every sign goes on a vowel carrier');
  assert.equal(parseKey('nonsense'), null);
});
test('every question has exactly one right option and no repeated option', () => {
  for (const l of LETTERS) for (const k of rowKeys(l.glyph)) {
    const q = barakhadiQuestion(k, seeded(7));
    assert.ok(q.options.includes(q.answer));
    assert.equal(new Set(q.options).size, q.options.length);
    assert.equal(q.options.length, 4);
  }
});
test('a round comes from the chosen row and uses the mastery system', () => {
  const r = barakhadiRound(EMPTY_ADAPT, 'ਗ', seeded(3));
  assert.equal(r.length, 8);
  assert.ok(r.every((q) => rowKeys('ਗ').includes(q.key)));
  let s = EMPTY_ADAPT;
  for (let i = 0; i < 60; i++) s = recordQuestion(s, barakhadiTrack('ਗ'), [{ key: syllableKey('ਗ', 'mukta'), correct: true }], true, true).state;
  assert.equal(rowMastered(s, 'ਗ'), 1);
  assert.equal(rowMastered(s, 'ਕ'), 0);
});
test('it sits behind feat_barakhadi, on by default (20 Dec 2026), and plays the same sound as Alphabet and sounds (M27)', () => {
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  assert.match(src('src/content.tsx'), /feat_barakhadi: 'on'/);
  assert.match(src('backend/server.js'), /key: 'feat_barakhadi'/);
  assert.match(src('backend/adminpreview.js'), /flag: 'feat_barakhadi'/);
  const screen = src('src/learn/pages/barakhadi.tsx');
  assert.ok(!/expo-av|expo-audio|Speech/.test(screen), 'no sound path of its own');
  assert.match(screen, /useSound\(\)/);
  assert.match(screen, /<SpeakRow sound=\{sound\} text=\{detail\.text\}/, 'the chart');
  assert.match(screen, /chosen && sound\.enabled \? [^\n]*<SpeakRow sound=\{sound\} text=\{q\.text\}/, 'after an answer, never before it');
  const items = JSON.parse(src('backend/gurmukhi-sound-items.json')).map((i) => i.text.normalize('NFC'));
  for (const c of LETTERS) for (const k of rowKeys(c.glyph)) assert.ok(items.includes(parseKey(k).text.normalize('NFC')), `${k} has a place for a recording`);
  assert.match(src('src/learn/pages/barakhadi.tsx'), /on\('barakhadi'\)/);
});
test('the chart is called Painti Akhri in every language (owner, 30 Dec 2026); the old word is only a word to search by', () => {
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  const OLD = /(?<!feat_|learn\/|test:|S\.|\w|<)[Bb]arakhadi(?![\w.(:'"`}<])|['"]Barakhadi|ਬਾਰਾਂ?ਖੜੀ|बारह ?ख/u;
  for (const f of ['src/chrome/learnArea.ts', 'src/chrome/plain/check6.ts', 'src/gurmukhi/recorder.ts', 'src/learn/pages/index.tsx', 'src/learn/pages/letters.tsx', 'src/learn/pages/barakhadi.tsx', 'src/learn/pages/record.tsx', 'src/gurmukhi/SoundParts.tsx',
    'backend/admin.html', 'backend/adminpreview.js', 'backend/adminwordslong.js', 'backend/server.js', 'docs/release/PLAY-LISTING.md', 'docs/OWNER-GUIDE.md', 'README.md']) {
    const at = src(f).split('\n').filter((l) => !l.startsWith('import ')).find((l) => OLD.test(l));
    assert.equal(at?.slice(0, 200), undefined, f);
  }
  const page = src('src/learn/pages/barakhadi.tsx');
  assert.match(page, /title: ct\('Painti Akhri'\)/);
  assert.match(page, /<H [^\n]*ct\('Letters with vowel signs'\)\}<\/H>/, 'one plain line says what the chart holds');
  for (const w of ["'Painti Akhri': { pa: 'ਪੈਂਤੀ ਅੱਖਰੀ', hi: 'पैंती अक्खरी' }", "'Letters with vowel signs': { pa: 'ਲਗਾਂ-ਮਾਤਰਾਂ ਨਾਲ ਅੱਖਰ', hi: 'मात्राओं के साथ अक्षर' }"]) assert.ok(src('src/chrome/plain/check6.ts').includes(w), w);
  // The two tiles of the home stand side by side: each says what it holds, on a phone too.
  const home = src('src/learn/pages/index.tsx');
  assert.match(home, /short=\{ct\('The 35 letters'\)\}/); assert.match(home, /short=\{ct\('With vowel signs'\)\}/);
  assert.match(src('src/search/logic.ts'), /id: 'painti', href: '\/learn\/barakhadi'[^\n]*'barakhadi'[^\n]*'ਬਾਰਾਖੜੀ'[^\n]*'बारहखड़ी'/);
});
console.log(n + ' passed');