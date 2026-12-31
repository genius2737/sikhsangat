// Kirtan Pothi in Punjabi and Hindi (src/pothi/translations.ts): no line without its Punjabi and Hindi, the same values in
// each, no English letters by mistake, and no Gurbani changed. Run: npm run test:pothi
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RAAGS, SOURCES, SPEEDS, credits, parseShabad, shareText } from './logic.ts';
import { PA, S } from './strings.ts';
import { POTHI_HI, POTHI_PA, pothiWords, raagIn, raagTextIn, sourceIn } from './translations.ts';
import { RAGAS } from '../kirtanlibrary/logic.ts';
import { LANG_HINT_IN } from '../keyboard/logic.ts';

const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const TABLES = { pa: POTHI_PA, hi: POTHI_HI };
const GURMUKHI = /[\u0A00-\u0A7F]/, DEVA = /[\u0900-\u0963\u0966-\u097F]/; // without the danda, which both use
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
// What stays in Latin letters on purpose: the source's name and address, and what a person types in English letters.
const KEPT = ['banidb.com', 'BaniDB', 'waheguru', 'mere man', 'sach naam karataa', 's n k'];
const LINE = S.lettersHelp.split('"')[1], WORDS = S.wordsPlaceholder.split('  or  ')[0]; // the example lines
const VALUES = [7, 9];
const said = (v) => (typeof v === 'function' ? v(...VALUES.slice(0, v.length)) : v);
const flat = (t) => Object.entries(t).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x, i) => [`${k}.${i}`, x]) : [[k, v]]));

test('every word of the Pothi has its Punjabi and Hindi: the same keys, the same kind, the same values put in', () => {
  const en = flat(S);
  assert.ok(en.length > 130, String(en.length));
  for (const [lang, table] of Object.entries(TABLES)) {
    const tr = new Map(flat(table));
    assert.deepEqual([...tr.keys()].sort(), en.map(([k]) => k).sort(), lang);
    for (const [k, v] of en) {
      const w = tr.get(k);
      assert.equal(typeof w, typeof v, `${lang} ${k}`);
      if (typeof v === 'function') {
        assert.equal(w.length, v.length, `${lang} ${k}`);
        const nums = (s) => (s.match(/\d+/g) ?? []).sort().join();
        assert.equal(nums(said(w)), nums(said(v)), `${lang} ${k}`);
        if (v.length === 1) assert.match(w(1), /1/, `${lang} ${k}: one`);
      }
      assert.ok(String(said(w)).trim(), `${lang} ${k} is empty`);
    }
  }
});
test('each line is in its own script, with no English left by mistake and no emoji', () => {
  for (const [lang, table] of Object.entries(TABLES)) for (const [k, v] of flat(table)) {
    if (k === 'stop') { assert.equal(v, '\u0964'); continue; }
    let s = said(v);
    assert.match(s, lang === 'pa' ? GURMUKHI : DEVA, `${lang} ${k}`);
    for (const x of [LINE, WORDS, ...KEPT]) s = s.replaceAll(x, '');
    assert.doesNotMatch(s, /[A-Za-z]/, `${lang} ${k}: ${s}`);
    // The letters to tap in the three keypads' own help are the only ones of the other script.
    if (lang === 'pa' && k !== 'lettersHelpHi') assert.doesNotMatch(s, DEVA, k);
    if (lang === 'hi' && k !== 'lettersHelp') assert.doesNotMatch(s, GURMUKHI, k);
    assert.doesNotMatch(s, EMOJI, k);
    assert.doesNotMatch(s, /\.(?=\s|$)/, `${lang} ${k}: an English full stop`);
    assert.notEqual(said(v), said(S[k]), k);
  }
});
test('the example lines are the ones of the English table, letter for letter', () => {
  for (const t of Object.values(TABLES)) {
    assert.equal(t.lettersHelp.split('"')[1], LINE); assert.equal(t.lettersHelpHi.split('"')[1], LINE);
    assert.ok(t.wordsPlaceholder.startsWith(WORDS + '  '));
  }
  assert.equal(POTHI_PA.title, PA.title); assert.equal(POTHI_PA.favourites, PA.favourites); assert.equal(POTHI_PA.listen, PA.listen);
  assert.equal(pothiWords('en'), S);
});
test('raag and source names come from the tables the app already has, for all of them', () => {
  assert.deepEqual(RAAGS.map((r) => r.from), RAGAS.map((r) => r.start), 'the two lists of 31 raags agree');
  for (const r of RAAGS) {
    assert.equal(raagIn('en', r), r.english); assert.equal(raagIn('pa', r), r.gurmukhi);
    assert.match(raagIn('hi', r), DEVA); assert.doesNotMatch(raagIn('hi', r), /[A-Za-z]/);
    for (const text of [r.english, `Raag ${r.english}`]) assert.equal(raagTextIn('hi', text), raagIn('hi', r), text);
  }
  assert.equal(raagTextIn('pa', 'Salok Sehskritee'), 'Salok Sehskritee', 'a heading that is not a raag stays as BaniDB gives it');
  assert.equal(raagTextIn('en', 'Raag Gauree'), 'Raag Gauree');
  for (const [code, label] of Object.entries(SOURCES)) {
    assert.equal(sourceIn('en', code, label), label);
    assert.match(sourceIn('pa', code, label), GURMUKHI); assert.match(sourceIn('hi', code, label), DEVA);
  }
  assert.equal(sourceIn('pa', '', ''), '');
  assert.equal(POTHI_PA.speeds.length, SPEEDS.length); assert.equal(POTHI_HI.speeds.length, SPEEDS.length);
});
test('copied and shared text: the Shabad is the same in every language, only the words around it change', () => {
  const line = (id) => ({ verseId: id, shabadId: 5, verse: { unicode: LINE }, transliteration: { en: 'roman' }, translation: { en: { bdb: 'english' }, pu: { ss: { unicode: 'x' } } }, pageNo: 3 });
  const s = parseShabad({ shabadInfo: { shabadId: 5, pageNo: 3, raag: { english: 'Raag Gauree' }, writer: { english: 'Writer' } }, verses: [line(1), line(2)] });
  const p = { larivaar: false, roman: true, english: true, punjabi: true };
  const en = shareText(s, p), body = en.slice(0, en.indexOf('\n\nSri Guru Granth Sahib Ji'));
  assert.ok(en.endsWith('\n\nSri Guru Granth Sahib Ji, Ang 3 · Raag Gauree · Writer\nGurbani and transliteration from BaniDB (banidb.com). English translation: BaniDB. Punjabi translation: Prof. Sahib Singh.'));
  assert.equal(shareText(s, p, S, s.raag), en);
  for (const [lang, t] of Object.entries(TABLES)) {
    const out = shareText(s, p, t, raagTextIn(lang, s.raag));
    assert.ok(out.startsWith(body + '\n\n' + t.sggs), 'the lines are untouched');
    assert.ok(out.includes(`${t.ang(3)} · ${raagTextIn(lang, 'Raag Gauree')} · Writer`));
    assert.ok(out.endsWith(credits(s, p, t)));
    assert.match(credits(s, p, t), /BaniDB \(banidb\.com\).*Prof\. Sahib Singh\u0964$/);
  }
});
test('the screens take every word from the table of the app language, in a style with room for its signs', () => {
  for (const f of ['app/pothi/index.tsx', 'app/pothi/gutka.tsx', 'app/pothi/list.tsx', 'app/pothi/shabad.tsx', 'src/pothi/components.tsx', 'src/pothi/PlayAlong.tsx']) {
    const src = read(f);
    assert.doesNotMatch(src, /import \{[^}]*\bS\b[^}]*\} from '(?:@\/pothi|\.)\/strings'/, `${f} takes the English table straight`);
    assert.match(src, /usePothiWords\(\)/, f);
    assert.doesNotMatch(src, /\btype\.(?:body|bodyStrong|small|label|title|heading)\b/, `${f}: use typo(), which gives Gurmukhi and Devanagari their face and line height`);
    // No sentence in quotes or between tags: only the words of the table.
    for (const m of src.matchAll(/(?:label|title|text|body|placeholder|accessibilityLabel|accessibilityHint|a11y)=(?:"([^"]*)"|\{'([^']*)'\})/g)) assert.doesNotMatch(m[1] ?? m[2], /[A-Za-z]{2}/, `${f}: ${m[0]}`);
    for (const m of src.matchAll(/>([^<>{}\n]*[A-Za-z]{3}[^<>{}\n]*)<\//g)) assert.fail(`${f}: ${m[1]}`);
  }
});
test('the line under a three-keypad box, in each language, names the three', () => {
  for (const [lang, bits] of Object.entries(LANG_HINT_IN)) {
    assert.equal(bits[1], LANG_HINT_IN.en[1]); assert.equal(bits[3], LANG_HINT_IN.en[3]);
    if (lang !== 'en') assert.doesNotMatch(bits.join(''), /[A-Za-z]/);
  }
});
test('auto-scroll has one name: the button of the Pothi, of the reader, and the line that points to it', () => {
  const paath = read('src/paath/logic.ts'), none = read('src/readaudio/text.ts');
  for (const [lang, w] of [['pa', 'ਸਕ੍ਰੋਲ'], ['hi', 'स्क्रोल']]) {
    assert.equal(TABLES[lang].autoScroll, w);
    assert.ok(paath.includes(`barAuto: { pa: 'ਸਕ੍ਰੋਲ', en: 'Auto-scroll', hi: 'स्क्रोल' }`)); assert.ok(none.includes(`"${w}"`));
  }
  for (const f of ['src/pothi/translations.ts', 'src/chrome/pageStrings.ts', 'src/chrome/readingStrings.ts']) assert.doesNotMatch(read(f), /ਸਕਰੋਲ|अपने आप स्क्रोल/, f);
});
test('an empty list names the buttons that fill it, as they stand on the Shabad page', () => {
  for (const [lang, t] of Object.entries(TABLES)) { assert.ok(t.emptyList.includes(t.moreButton) && t.emptyList.includes(t.addToList), lang); assert.notEqual(t.emptySaved, t.emptyList); }
  assert.match(read('app/pothi/list.tsx'), /isFav \? S\.emptySaved : S\.emptyList/);
});
test('night reading colours the Back arrow and the question mark too, and the bar names the recording that plays', () => {
  const page = read('app/pothi/shabad.tsx');
  assert.match(page, /headerLeft: [^\n]*<StackBack color=\{t\.ink\} \/>/); assert.match(page, /headerRight: [^\n]*<PageButtons color=\{t\.ink\} \/>/);
  assert.match(read('src/pothi/PlayAlong.tsx'), /label=\{`\$\{x\.title\} · \$\{singer\(x\.artist\)\}`\}/, 'two recordings of one singer with a long name are told apart: the name of the recording comes first');
  assert.match(read('src/pothi/PlayAlong.tsx'), /\{mine \? ` · \$\{track\.title\}` : ''\}/);
});
test('in a list the arrows and Remove name their shabad, for someone who hears the page', () => {
  const page = read('app/pothi/list.tsx');
  for (const k of ['moveUp', 'moveDown', 'remove']) assert.ok(page.includes('label={`${S.' + k + '}: ${r.first}`}'), k);
});
test('at night the recordings on a shabad take the night colours too', () => {
  assert.match(read('app/pothi/shabad.tsx'), /<DarkContext\.Provider value=\{p\.night \|\| appDark\}><Recordings /);
});

test('every line is marked as a draft and given to the native reader', () => {
  assert.match(read('src/pothi/translations.ts'), /EVERY line is a NEW DRAFT/);
  assert.match(read('scripts/audit/native-list.mjs'), /POTHI_EN, POTHI_PA, POTHI_HI/);
});
console.log(`${n} Pothi translation tests passed`);
