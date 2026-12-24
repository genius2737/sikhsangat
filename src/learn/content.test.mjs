// Content checks from the Punjabi and Gurbani review (docs/CONTENT-REVIEW.md). Run: npm run test:content (Node 22.18+)
// Gurbani text is compared with the saved BaniDB responses in scripts/samples (node scripts/check-banidb.js re-checks live).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, MOOL_MANTAR_TEXT, WRITING_TIP } from '../data/course.ts';
import { NITNEM } from '../data/nitnem.ts';
import { SWARA_PA } from '../harmonium/course.ts';
import { GAMES, courseGame, courseWords, experience, seeded, stepPages, toSentences, toWords } from './logic.ts';
import { asksGurbani } from './sacred.ts';

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const seed = (f) => json(`../data/seed/${f}.json`);
const d = {
  letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND,
  words: toWords(seed('learn_words')), sentences: toSentences(seed('learn_sentences')), passages: [],
  steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP,
};
const nfc = (s) => s.normalize('NFC');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// ---------- Gurbani against the source ----------
const ang1 = json('../../scripts/samples/angs-1-G.json').page[0];
test('the Mool Mantar is exactly Ang 1, line 1 as BaniDB gives it', () => {
  assert.equal(ang1.pageNo, 1);
  assert.equal(nfc(MOOL_MANTAR_TEXT), nfc(ang1.verse.unicode));
});
test('the Mool Mantar word by word adds up to the BaniDB line, in order, with nothing added or left out', () => {
  const words = nfc(ang1.verse.unicode).replace(/\s*॥$/, '').split(/\s+/);
  assert.deepEqual(MOOL_MANTAR.map((m) => nfc(m.gurmukhi)), words);
  assert.equal(nfc(ang1.larivaar.unicode), words.join('') + '॥', 'larivaar (joined) form agrees too');
});
test('the "All together" page shows the whole Mool Mantar unchanged', () => {
  const pages = stepPages(d, COURSE.findIndex((s) => s.kind === 'moolmantar'));
  const all = pages.find((p) => p.title === 'All together');
  assert.equal(nfc(all.big), nfc(ang1.verse.unicode));
  assert.equal(nfc(pages[0].big), nfc(ang1.verse.unicode));
});
test('Nitnem bani names and ids match BaniDB /banis', () => {
  const banis = json('../../scripts/samples/banis.json').items;
  for (const b of NITNEM) {
    const src = banis.find((x) => x.ID === b.id);
    assert.ok(src, `bani ${b.id} is in the sample`);
    assert.equal(src.token, b.token, b.title);
    assert.equal(nfc(b.gurmukhi), nfc(src.gurmukhiUni), b.title);
  }
});
test('Gurbani words keep the Gurbani spellings the notes rely on', () => {
  const g = Object.fromEntries(GURBANI_WORDS.map((w) => [w.roman, w.gurmukhi]));
  assert.equal(g.Waheguru, 'ਵਾਹਿਗੁਰੂ');
  assert.equal(g.Sat, 'ਸਤਿ', 'ਸਤਿ with sihari, as in the Mool Mantar');
  assert.equal(g.Khaalsaa, 'ਖਾਲਸਾ', 'no dot at the foot');
  for (const m of MOOL_MANTAR.filter((x) => /end (sihari|aunkar)|at the end/.test(x.note ?? ''))) assert.match(m.gurmukhi, /[ਿੁ]$/, m.roman);
});

// ---------- respect ----------
test('no Gurbani word or Mool Mantar word is used in any game after any step', () => {
  // Also the everyday words the Gurbani step teaches (ਸੇਵਾ, ਸੰਗਤ): the wider walk is in ./sacred.test.mjs.
  const sacred = new Set([...GURBANI_WORDS.map((g) => g.gurmukhi), ...MOOL_MANTAR.map((m) => m.gurmukhi)].filter((t) => !courseWords(d).some((w) => w.gurmukhi === t)));
  for (const age of ['little', 'adults']) {
    const x = experience(age);
    for (let i = 0; i < COURSE.length; i++) {
      for (const g of GAMES) {
        for (const q of courseGame(g.id, i, d, x, seeded(i * 3 + 1))) {
          assert.ok(!asksGurbani(q), `${COURSE[i].id} ${g.id}: ${q.key}`);
          const texts = q.kind === 'pick' ? q.options.map((o) => o.text).concat(q.prompt.gurmukhi ?? [])
            : q.kind === 'build' ? [q.answer.join(q.joiner)] : q.kind === 'match' ? q.pairs.map((p) => p.left) : q.kind === 'trace' ? [q.text] : [];
          for (const t of texts) assert.ok(!sacred.has(t), `${COURSE[i].id} ${g.id}: ${t}`);
        }
      }
    }
  }
});
test('the seed word lists hold no Gurbani line and no ੴ', () => {
  const all = JSON.stringify([seed('learn_words'), seed('learn_sentences'), seed('learn_passages')]);
  for (const g of ['ੴ', 'ਨਾਮੁ', 'ਪੁਰਖੁ', 'ਨਿਰਭਉ', 'ਪ੍ਰਸਾਦਿ', 'ਵਾਹਿਗੁਰੂ']) assert.ok(!all.includes(g), g);
});
test('the welcome greeting is said in full', () => {
  const a = seed('announcements').map((x) => x.body).join(' ');
  if (/Waheguru Ji Ka Khalsa/i.test(a)) assert.match(a, /Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh/i);
});

// ---------- the letters ----------
test('the 35 letters are in painti order, with their usual names', () => {
  assert.equal(LETTERS.map((l) => l.glyph).join(''), 'ੳਅੲਸਹਕਖਗਘਙਚਛਜਝਞਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜ');
  assert.deepEqual(LETTERS.map((l) => l.name), [
    'oorha', 'airha', 'eerhi', 'sassa', 'haha', 'kakka', 'khakha', 'gagga', 'ghagga', 'nganga', 'chachcha', 'chhachha', 'jajja', 'jhajja', 'njanja',
    'tainka', 'ṭhaṭṭha', 'ḍaḍḍa', 'ḍhaḍḍa', 'naana', 'tatta', 'thattha', 'dadda', 'dhadda', 'nanna', 'pappa', 'phappha', 'babba', 'bhabba', 'mamma',
    'yayya', 'rara', 'lalla', 'vava', 'rarha',
  ]);
  assert.equal(new Set(LETTERS.map((l) => l.name)).size, 35, 'no two letters share a name (M28)');
  const carried = { 'ੳ': 'ੳਉਊਓ', 'ਅ': 'ਅਆਐਔ', 'ੲ': 'ੲਇਈਏ' }; // a vowel carrier with its sign is one letter in Unicode
  for (const l of LETTERS) for (const e of l.examples) assert.ok(Array.from(carried[l.glyph] ?? l.glyph).some((g) => e.word.includes(g)), `${l.glyph}: ${e.word}`);
});
test('the vowel signs are the nine laga matra, each example uses its own sign', () => {
  assert.deepEqual(VOWELS.map((v) => v.sign).join(''), 'ਾਿੀੁੂੇੈੋੌ');
  for (const v of VOWELS) assert.ok(v.example.word.includes(v.sign), v.name);
});
// Bindi goes with kanna, bihari, lavan, dulavan, hora and kanaura, and on the vowel letters ਆ ਈ ਏ ਐ ਓ ਔ ਉ ਊ.
// Tippi goes with mukta, sihari, aunkar and dulainkar on a consonant, and on ਅ and ਇ.
const BINDI_AFTER = /[ਾੀੇੈੋੌਆਈਏਐਓਔਉਊ]$/;
function nasalErrors(word) {
  const out = [];
  const cs = Array.from(nfc(word));
  cs.forEach((c, i) => {
    if (c !== 'ਂ' && c !== 'ੰ') return;
    const before = cs.slice(0, i).filter((y) => y !== 'ੱ').join('');
    const wantBindi = BINDI_AFTER.test(before);
    if (wantBindi && c === 'ੰ') out.push(`${word}: tippi after a long vowel`);
    if (!wantBindi && c === 'ਂ') out.push(`${word}: bindi after a short vowel or dulainkar`);
  });
  return out;
}
test('bindi and tippi follow the rule the course teaches, in every word and sentence', () => {
  const texts = [
    ...seed('learn_words').map((w) => w.gurmukhi), ...seed('learn_sentences').map((s) => s.gurmukhi), ...seed('learn_passages').map((p) => p.gurmukhi),
    ...LETTERS.flatMap((l) => l.examples.map((e) => e.word)), ...SIGNS.flatMap((s) => s.examples.map((e) => e.word)), ...VOWELS.map((v) => v.example.word),
  ].flatMap((t) => t.split(/[\s।?,"!.]+/)).filter(Boolean);
  assert.deepEqual(texts.flatMap(nasalErrors), []);
  assert.deepEqual(['ਮੂੰਹ', 'ਉਂਗਲ', 'ਮਾਂ', 'ਅੰਬ', 'ਦਹੀਂ'].flatMap(nasalErrors), [], 'the rule itself');
  assert.equal(nasalErrors('ਮੂਂਹ').length, 1);
});
test('the bindi and tippi pages say the same rule', () => {
  const page = (id) => COURSE.find((s) => s.id === id).pages.map((p) => p.body.join(' ')).join(' ');
  assert.ok(!/dulainkar/.test(page('s-bindi')), 'dulainkar takes tippi, not bindi');
  assert.match(page('s-tippi'), /dulainkar/);
});

// ---------- harmonium ----------
test('Sa Re Ga Ma names in Gurmukhi', () => {
  assert.deepEqual(SWARA_PA, { Sa: 'ਸਾ', Re: 'ਰੇ', Ga: 'ਗਾ', Ma: 'ਮਾ', Pa: 'ਪਾ', Dha: 'ਧਾ', Ni: 'ਨੀ' });
});

// ---------- where progress is kept ----------
test('no screen whose progress can be saved online says it stays on the phone only (M51)', () => {
  // The stores in backend/progress.js SECTIONS leave the phone when the learner signs in to Save my progress online.
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  for (const f of ['src/learn/pages/index.tsx', 'src/learn/pages/missed.tsx', 'src/learn/pages/progress.tsx', 'src/harmonium/pages/index.tsx', 'src/harmonium/pages/missed.tsx']) {
    assert.ok(!/on this phone only|Nothing is sent anywhere/.test(read(f)), f);
    assert.match(read(f), /on this phone unless you save online/, f);
  }
  assert.match(read('src/harmhome/HomePanel.tsx'), /days of practice are too, unless you save online/);
});

// ---------- no page without a way on ----------
test('every Learn page that ends in words, or is not there, ends in a button (AUDIT-REPORT L5)', () => {
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  const pages = ['src/harmonium/pages', 'src/learn/pages'].flatMap((d) => readdirSync(new URL(`../../${d}/`, import.meta.url)).map((f) => `${d}/${f}`));
  for (const f of [...pages, 'src/harmonium/components.tsx', 'src/harmonium/tutor/screens.tsx', 'src/learn/screens.tsx']) {
    const s = read(f);
    for (const [note] of s.matchAll(/<StateNote (?:(?!kind="loading")[^>]|=>)*?\/>/g)) assert.match(note, /action=|Nothing to play yet/, `${f}: ${note.slice(0, 120)}`);
    assert.ok(!/router\.back\(\)/.test(s) || /canGoBack\(\)/.test(s), `${f}: a Back button that does nothing when the page was opened on its own`);
  }
  for (const f of ['glossary', 'key', 'drone', 'practice', 'days', 'shabads', 'shabad', 'game']) assert.match(read(`src/harmonium/pages/${f}.tsx`), /<HarmoniumButton \/>\s*<\/Screen>/, f);
  for (const f of ['course', 'letters', 'progress', 'barakhadi', 'level']) assert.match(read(`src/learn/pages/${f}.tsx`), /<LearnButton \/>\s*<\/Screen>/, f);
});

console.log(`\n${n} content tests passed`);
