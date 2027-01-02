// Tests for the in-app keyboard (feat_keyboard): layouts, Phonetic typing, edits, saved choices, the search working on
// what it types, and the source checks that keep every text box on TextBox. Run: npm run test:keyboard
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as K from './logic.ts';
import { parseAng } from '../sggs/ang.ts';
import { buildIndex, fold, keyOf, searchIndex } from '../search/logic.ts';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (e) { console.error(`FAIL ${name}\n`, e); process.exitCode = 1; }
}
// fileURLToPath decodes %20 and the drive letter, so a repo folder with a space in its name works.
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const all = (lang) => K.PAGES.flatMap((p) => K.LAYOUTS[lang][p].flat());
const type = (keys, opts, st = K.state('')) => keys.reduce((s, k) => K.typeKey(s, k, opts), st);
const word = (s) => [...s];

// ---------- layouts ----------
test('three languages, three pages each, every key in NFC and no key twice on a page', () => {
  assert.deepEqual(K.LANGS, ['en', 'hi', 'pa']);
  for (const l of K.LANGS) for (const p of K.PAGES) {
    const keys = K.LAYOUTS[l][p].flat();
    assert.ok(keys.length >= 26, `${l}/${p} has its keys`);
    for (const k of keys) assert.equal(k, k.normalize('NFC'), `${l}/${p} ${k} is NFC`);
    assert.equal(new Set(keys).size, keys.length, `${l}/${p} has no repeated key`);
    for (const r of K.LAYOUTS[l][p]) assert.ok(r.length <= 12, `${l}/${p}: a row fits a phone`);
  }
});
test('English is QWERTY, Shift gives capitals', () => {
  assert.deepEqual(K.LAYOUTS.en.base.map((r) => r.join('')), ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']);
  assert.deepEqual(K.LAYOUTS.en.shift.map((r) => r.join('')), ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']);
  assert.ok(K.LAYOUTS.en.symbols.flat().includes('₹') && K.LAYOUTS.en.symbols[0].join('') === '1234567890');
});
test('Hindi: InScript order, every consonant, every matra, halant and the conjuncts', () => {
  assert.deepEqual(K.LAYOUTS.hi.base[0].slice(0, 5), ['ौ', 'ै', 'ा', 'ी', 'ू'], 'matras under the left hand, as in InScript');
  assert.deepEqual(K.LAYOUTS.hi.base[1].slice(0, 5), ['ो', 'े', '्', 'ि', 'ु']);
  const keys = all('hi');
  for (const c of word('कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहळ')) assert.ok(keys.includes(c), `consonant ${c}`);
  for (const m of word('ािीुूेैोौॉृंँः़्')) assert.ok(keys.includes(m), `sign ${m}`);
  for (const v of word('अआइईउऊएऐओऔऋऑ')) assert.ok(keys.includes(v), `vowel ${v}`);
  for (const c of ['क्ष', 'त्र', 'ज्ञ', 'श्र']) assert.ok(K.LAYOUTS.hi.shift.flat().includes(c), `conjunct ${c}`);
  assert.ok(K.LAYOUTS.hi.symbols.flat().includes('१') && K.LAYOUTS.hi.symbols.flat().includes('।'), 'Devanagari digits and danda');
});
test('Punjabi: Gurmukhi letters, matras, adhak, tippi, bindi, nukta letters and pairin', () => {
  const keys = all('pa');
  for (const c of word('ਕਖਗਘਙਚਛਜਝਞਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜਸਹ')) assert.ok(keys.includes(c), `consonant ${c}`);
  for (const m of word('ਾਿੀੁੂੇੈੋੌ੍')) assert.ok(keys.includes(m), `matra ${m}`);
  assert.ok(keys.includes('ੱ') && keys.includes('ੰ') && keys.includes('ਂ') && keys.includes('਼'), 'adhak, tippi, bindi, nukta');
  for (const n of ['ਸ਼', 'ਖ਼', 'ਗ਼', 'ਜ਼', 'ਫ਼', 'ਲ਼']) assert.ok(keys.includes(n.normalize('NFC')), `nukta letter ${n}`);
  for (const v of word('ਅਆਇਈਉਊਏਐਓਔੳੲ')) assert.ok(keys.includes(v), `vowel ${v}`);
  for (const p of ['੍ਰ', '੍ਹ', '੍ਵ']) assert.ok(keys.includes(p), `pairin ${p}`);
  assert.ok(keys.includes('ੴ') && keys.includes('੧') && keys.includes('॥'), 'Ik Onkar, Gurmukhi digits, double danda');
});
test('signs are drawn on a dotted circle, letters as they are', () => {
  assert.equal(K.keyFace('ा'), '◌ा');
  assert.equal(K.keyFace('ੱ'), '◌ੱ');
  assert.equal(K.keyFace('ਕ'), 'ਕ');
  assert.equal(K.keyFace('a'), 'a');
  assert.ok(K.isMark('੍') && K.isMark('ं') && !K.isMark('क्ष'));
});
test('Phonetic shows the English letters, symbols stay in the language', () => {
  assert.deepEqual(K.keysFor('pa', 'base', true), K.LAYOUTS.en.base);
  assert.deepEqual(K.keysFor('hi', 'shift', true), K.LAYOUTS.en.shift);
  assert.deepEqual(K.keysFor('pa', 'symbols', true), K.LAYOUTS.pa.symbols);
  assert.deepEqual(K.keysFor('pa', 'base', false), K.LAYOUTS.pa.base);
  assert.deepEqual(K.keysFor('xx', 'nope', false), K.LAYOUTS.en.base, 'unknown values fall back to English');
});
test('the language key cycles EN, HI, PA', () => {
  assert.equal(K.nextLang('en'), 'hi');
  assert.equal(K.nextLang('hi'), 'pa');
  assert.equal(K.nextLang('pa'), 'en');
  assert.equal(K.nextLang('zz'), 'en');
});

// ---------- Phonetic ----------
const PA = {
  vaahiguroo: 'ਵਾਹਿਗੁਰੂ', satanaam: 'ਸਤਨਾਮ', sangat: 'ਸੰਗਤ', singh: 'ਸਿੰਘ', panth: 'ਪੰਥ', pakkaa: 'ਪੱਕਾ', prem: 'ਪ੍ਰੇਮ',
  anmol: 'ਅਨਮੋਲ', japujee: 'ਜਪੁਜੀ', khaalsaa: 'ਖਾਲਸਾ', tuhaaDaa: 'ਤੁਹਾਡਾ', kRipaa: 'ਕ੍ਰਿਪਾ', shabad: 'ਸ਼ਬਦ', zaroor: 'ਜ਼ਰੂਰ',
  aMg: 'ਅੰਗ', saaMjh: 'ਸਾਂਝ', gaa: 'ਗਾ', ik: 'ਇਕ', oankaar: 'ਓਅੰਕਾਰ',
};
test('Phonetic Punjabi: matras, tippi or bindi, adhak and pairin', () => {
  for (const [r, g] of Object.entries(PA)) assert.equal(K.transliterate(r, 'pa'), g.normalize('NFC'), r);
});
test('Phonetic Hindi: matras, anusvara and conjuncts with halant', () => {
  assert.equal(K.transliterate('vaahiguroo', 'hi'), 'वाहिगुरू');
  assert.equal(K.transliterate('namaste', 'hi'), 'नमस्ते');
  assert.equal(K.transliterate('sangat', 'hi'), 'संगत');
  assert.equal(K.transliterate('prem', 'hi'), 'प्रेम');
  assert.equal(K.transliterate('pakkaa', 'hi'), 'पक्का');
  assert.equal(K.transliterate('japujee', 'hi'), 'जपुजी');
  assert.equal(K.transliterate('kRipaa', 'hi'), 'कृपा');
  assert.equal(K.transliterate('dhanyavaad', 'hi'), 'धन्यवाद', 'n before y stays a full letter');
  assert.equal(K.transliterate('anmol', 'hi'), 'अन्मोल');
  assert.equal(K.transliterate('Om', 'hi'), 'ओम');
});
test('Phonetic leaves English, digits and punctuation alone', () => {
  assert.equal(K.transliterate('hello', 'en'), 'hello');
  assert.equal(K.transliterate('ang 5', 'pa'), 'ਅੰਗ 5');
  assert.ok(K.isPhoneticKey('a') && K.isPhoneticKey('T') && K.isPhoneticKey('~') && !K.isPhoneticKey('1') && !K.isPhoneticKey(' ') && !K.isPhoneticKey('ab'));
});

// ---------- edits ----------
test('a key types at the cursor and replaces a selection', () => {
  const o = { lang: 'en', phonetic: false };
  assert.deepEqual(K.typeKey(K.state('ac', 1, 1), 'b', o), { text: 'abc', start: 2, end: 2, roman: '' });
  assert.deepEqual(K.typeKey(K.state('a--c', 1, 3), 'b', o), { text: 'abc', start: 2, end: 2, roman: '' });
  assert.deepEqual(K.state('abc'), { text: 'abc', start: 3, end: 3, roman: '' }, 'no cursor: at the end');
  assert.deepEqual(K.state(null, 9, 2), { text: '', start: 0, end: 0, roman: '' }, 'odd values are pulled into range');
});
test('maxLength is kept', () => {
  const o = { lang: 'en', phonetic: false, maxLength: 3 };
  const st = type(['a', 'b', 'c', 'd'], o);
  assert.equal(st.text, 'abc');
  const p = type(word('vaahiguroo'), { lang: 'pa', phonetic: true, maxLength: 5 });
  assert.ok(p.text.length <= 5, 'Phonetic stops at the limit too');
});
test('Punjabi keys build a word with matras, adhak and a nukta letter in NFC', () => {
  const o = { lang: 'pa', phonetic: false };
  assert.equal(type(['ਵ', 'ਾ', 'ਹ', 'ਿ', 'ਗ', 'ੁ', 'ਰ', 'ੂ'], o).text, 'ਵਾਹਿਗੁਰੂ');
  assert.equal(type(['ਸ', 'ੱ', 'ਚ'], o).text, 'ਸੱਚ');
  assert.equal(type(['ਸ਼'.normalize('NFC'), 'ਬ', 'ਦ'], o).text, 'ਸ਼ਬਦ'.normalize('NFC'));
  assert.equal(type(['ਸ', '਼'], o).text, 'ਸ਼'.normalize('NFC'), 'letter + nukta is the same text as the nukta letter');
});
test('Hindi keys build conjuncts with halant', () => {
  const o = { lang: 'hi', phonetic: false };
  assert.equal(type(['न', 'म', 'स', '्', 'त', 'े'], o).text, 'नमस्ते');
  assert.equal(type(['क्ष', 'म', 'ा'], o).text, 'क्षमा');
});
test('Delete takes one letter or sign at a time, the selection, or a whole emoji', () => {
  assert.deepEqual(K.backspace(K.state('ਕਿ'), 'pa'), { text: 'ਕ', start: 1, end: 1, roman: '' }, 'the matra first');
  assert.deepEqual(K.backspace(K.state('abcd', 1, 3), 'en'), { text: 'ad', start: 1, end: 1, roman: '' });
  assert.deepEqual(K.backspace(K.state('a🙏'), 'en'), { text: 'a', start: 1, end: 1, roman: '' });
  assert.deepEqual(K.backspace(K.state('ab', 0, 0), 'en'), { text: 'ab', start: 0, end: 0, roman: '' });
});
test('Phonetic types live, Delete spells again, space ends the word', () => {
  const o = { lang: 'pa', phonetic: true };
  let st = K.state('ang ', 4, 4);
  for (const ch of 'vaahiguro') st = K.typeKey(st, ch, o);
  assert.equal(st.text, 'ang ਵਾਹਿਗੁਰੋ');
  st = K.typeKey(st, 'o', o);
  assert.equal(st.text, 'ang ਵਾਹਿਗੁਰੂ', 'oo turns the matra long, while typing');
  st = K.backspace(st, 'pa');
  assert.equal(st.text, 'ang ਵਾਹਿਗੁਰੋ');
  assert.equal(st.roman, 'vaahiguro');
  st = K.typeKey(st, 'o', o);
  st = K.typeKey(st, ' ', o);
  assert.deepEqual(st, { text: 'ang ਵਾਹਿਗੁਰੂ ', start: 13, end: 13, roman: '' });
  st = K.typeKey(st, 'j', o);
  st = K.typeKey(st, 'i', o);
  assert.equal(st.text, 'ang ਵਾਹਿਗੁਰੂ ਜਿ', 'a new word after the space');
});
test('Phonetic starts a new word when the text before the cursor changed', () => {
  const o = { lang: 'hi', phonetic: true };
  let st = type(word('ram'), o);
  assert.equal(st.text, 'रम');
  st = { ...st, text: 'रम!', start: 3, end: 3 }; // typed elsewhere; roman is stale
  st = K.typeKey(st, 'a', o);
  assert.equal(st.text, 'रम!अ');
  assert.equal(K.typeKey(K.state('xy', 1, 1, 'k'), 'a', o).text, 'xअy', 'a stale word is not overwritten');
});
test('Phonetic in the middle of a text', () => {
  const o = { lang: 'pa', phonetic: true };
  let st = K.state('ਗੁਰ  ਜੀ', 4, 4);
  for (const ch of 'naanak') st = K.typeKey(st, ch, o);
  assert.equal(st.text, 'ਗੁਰ ਨਾਨਕ ਜੀ');
  assert.equal(st.start, 'ਗੁਰ ਨਾਨਕ'.length);
});

// ---------- saved choices and box kinds ----------
test('saved choices: language and Phonetic only, odd values fall back', () => {
  assert.deepEqual(K.cleanPrefs({ lang: 'pa', phonetic: true, evil: 1 }), { lang: 'pa', phonetic: true });
  for (const raw of [null, 'x', [], { lang: 'fr' }, { phonetic: 'yes' }]) assert.deepEqual(K.cleanPrefs(raw), { lang: 'en', phonetic: false });
  assert.equal(K.cleanMode('app'), 'app');
  for (const v of ['device', '', null, 'APP', 1]) assert.equal(K.cleanMode(v), 'device');
});
test('number, email and password boxes open on symbols or English without changing the saved language', () => {
  const saved = { lang: 'pa', phonetic: true };
  assert.deepEqual(K.startFor(saved, 'text'), { lang: 'pa', page: 'base', phonetic: true });
  assert.deepEqual(K.startFor(saved, 'latin'), { lang: 'en', page: 'base', phonetic: false });
  assert.deepEqual(K.startFor(saved, 'number'), { lang: 'en', page: 'symbols', phonetic: false });
  assert.equal(K.boxKind({ keyboardType: 'number-pad' }), 'number');
  assert.equal(K.boxKind({ inputMode: 'numeric' }), 'number');
  assert.equal(K.boxKind({ keyboardType: 'email-address' }), 'latin');
  assert.equal(K.boxKind({ secureTextEntry: true }), 'latin');
  assert.equal(K.boxKind({ autoComplete: 'username' }), 'latin');
  assert.equal(K.boxKind({ placeholder: 'Search' }), 'text');
});
test('the panel preview: passwords as dots, long text from its end, new lines marked', () => {
  assert.equal(K.previewOf('secret', true), '••••••');
  assert.equal(K.previewOf('a\nb', false), 'a ⏎ b');
  const long = K.previewOf('ਵ'.repeat(100), false, 10);
  assert.equal([...long].length, 10);
  assert.ok(long.startsWith('…'));
});
test('the script of a text picks the font with its letters', () => {
  assert.equal(K.scriptOf('ਵਾਹਿਗੁਰੂ'), 'pa');
  assert.equal(K.scriptOf('नमस्ते ji'), 'hi');
  assert.equal(K.scriptOf('hello 123'), '');
  assert.equal(K.scriptOf(null), '');
});

// ---------- with the search (src/search) ----------
test('text typed on the keyboard is found by the search, with its typo tolerance', () => {
  const items = [
    { kind: 'bani', id: 'b:1', title: 'Japji Sahib', gurmukhi: 'ਜਪੁਜੀ ਸਾਹਿਬ', hindi: 'जपुजी साहिब', target: { pathname: '/bani/1' }, names: ['Japji Sahib', 'ਜਪੁਜੀ ਸਾਹਿਬ', 'जपुजी साहिब'] },
    { kind: 'go', id: 'go:simran', title: 'Simran', gurmukhi: 'ਸਿਮਰਨ', hindi: 'सिमरन', target: { pathname: '/simran' }, names: ['Simran', 'ਸਿਮਰਨ', 'सिमरन'] },
    { kind: 'name', id: 'n:1', title: 'Gurpreet', gurmukhi: 'ਗੁਰਪ੍ਰੀਤ', hindi: 'गुरप्रीत', target: { pathname: '/names' }, names: ['Gurpreet', 'ਗੁਰਪ੍ਰੀਤ', 'गुरप्रीत'] },
  ];
  const idx = buildIndex(items);
  const top = (q) => searchIndex(idx, q)[0]?.item.id;
  // Punjabi keys, Hindi keys and Phonetic all reach the same bani.
  assert.equal(top(type(['ਜ', 'ਪ', 'ੁ', 'ਜ', 'ੀ'], { lang: 'pa', phonetic: false }).text), 'b:1');
  assert.equal(top(type(['ज', 'प', 'ु', 'ज', 'ी'], { lang: 'hi', phonetic: false }).text), 'b:1');
  assert.equal(top(type(word('japujee'), { lang: 'pa', phonetic: true }).text), 'b:1');
  assert.equal(top(type(word('japujee'), { lang: 'hi', phonetic: true }).text), 'b:1');
  // A slip (short matra for a long one) is still found.
  assert.equal(top(type(word('simaran'), { lang: 'pa', phonetic: true }).text), 'go:simran');
  assert.equal(top(type(word('gurapreet'), { lang: 'hi', phonetic: true }).text), 'n:1');
  // Nukta letters from the keyboard fold like the same letter from anywhere else.
  assert.equal(fold(type(['ਸ਼'.normalize('NFC')], { lang: 'pa', phonetic: false }).text), fold('ਸ਼'));
  assert.equal(keyOf(type(['ਸ', '਼', 'ਬ', 'ਦ'], { lang: 'pa', phonetic: false }).text).key, keyOf('ਸ਼ਬਦ').key);
});
test('typed text survives saving: JSON and back is the same NFC text', () => {
  const t = type(word('vaahiguroo'), { lang: 'pa', phonetic: true }).text + ' ' + type(['क्ष', 'म', 'ा'], { lang: 'hi', phonetic: false }).text;
  const back = JSON.parse(JSON.stringify({ t })).t;
  assert.equal(back, t);
  assert.equal(back, back.normalize('NFC'));
});

// ---------- source checks ----------
const tsx = (dir) => readdirSync(join(ROOT, dir)).flatMap((f) => {
  const p = join(dir, f);
  return statSync(join(ROOT, p)).isDirectory() ? tsx(p) : /\.tsx?$/.test(p) ? [p] : [];
});
const sources = [...tsx('app'), ...tsx('src')].map((p) => [p.replace(/\\/g, '/'), read(p)]);
test('every text box in the app is a TextBox (only src/keyboard uses TextInput)', () => {
  let boxes = 0;
  for (const [p, s] of sources) {
    if (p.startsWith('src/keyboard/') || p === 'src/display/Text.tsx') continue; // the Display text-size wrapper is the one place that wraps the native TextInput
    assert.ok(!/<TextInput\b/.test(s), `${p} uses <TextInput>; use <TextBox> from @/keyboard/Keyboard`);
    assert.ok(!/import\s*\{[^}]*\bTextInput\b[^}]*\}\s*from 'react-native'/.test(s), `${p} imports TextInput`);
    boxes += (s.match(/<TextBox\b/g) || []).length;
  }
  assert.ok(boxes >= 25, `the text boxes were found (${boxes})`);
});
test('a Modal with a text box holds its own keyboard area; the root layout holds one', () => {
  assert.match(read('app/_layout.tsx'), /<KeyboardArea/);
  for (const [p, s] of sources) {
    if (!/<Modal\b/.test(s) || !/<TextBox\b/.test(s)) continue;
    for (const m of s.matchAll(/<Modal\b[\s\S]*?<\/Modal>/g)) if (/<TextBox\b/.test(m[0])) assert.match(m[0], /<KeyboardArea/, `${p}: a Modal with a TextBox`);
  }
});
test('the switch: off by default everywhere, on the Feature check page', () => {
  assert.match(read('src/content.tsx'), /feat_keyboard: 'off'/);
  const server = read('backend/server.js');
  assert.match(server, /key: 'feat_keyboard', label: 'Feature: In-app keyboard[^']*', type: 'select', options: \['on', 'off'\]/);
  assert.ok(!/MVP_ON = \[[^\]]*feat_keyboard/.test(server), 'not on by default');
  assert.match(read('backend/admin.html'), /feat_keyboard: 'In-app keyboard:/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_keyboard', open: 'sakhis'/);
  assert.match(read('app/settings.tsx'), /on\('keyboard'\) \?/);
});
test('fonts with the letters: bundled Gurmukhi and Devanagari in the app and the dashboard', () => {
  const ui = read('src/ui.tsx'), theme = read('src/theme.ts');
  assert.match(theme, /gurmukhi: 'TiroGurmukhi_400Regular'/);
  assert.match(theme, /devanagari: 'Mukta_400Regular'/);
  for (const f of ['TiroGurmukhi_400Regular', 'Mukta_400Regular']) assert.ok(ui.includes(`require('../assets/fonts/${f}.ttf')`), f);
  const admin = read('backend/admin.html');
  for (const f of ['MuktaMahee_400Regular', 'Mukta_400Regular']) assert.ok(admin.includes(`url('/api/fonts/${f}.ttf')`), f);
  assert.match(admin, /--sans:'Mukta Mahee', 'Mukta',/);
});
test('without feat_keypads the language is remembered on the phone only, never on the web', () => {
  const prefs = read('src/keyboard/prefs.ts');
  assert.match(prefs, /REMEMBERS = Platform\.OS !== 'web'/);
  assert.match(prefs, /if \(!REMEMBERS && !three\) return;/);
});

// ---------- three keypads (feat_keypads) ----------
test('the switcher offers Punjabi, English and Hindi, in that order, with its own names', () => {
  assert.deepEqual(K.SWITCHER, ['pa', 'en', 'hi']);
  assert.deepEqual(K.SWITCHER.map((l) => K.SWITCH_LABEL[l]), ['ਪੰਜਾਬੀ', 'English', 'हिंदी']);
});
test('the switcher: Punjabi is the default, the last choice is kept, a latin or number box still opens in English', () => {
  assert.equal(K.cleanPrefs(null, 'pa').lang, 'pa');
  assert.equal(K.cleanPrefs({ lang: 'xx' }, 'pa').lang, 'pa');
  assert.equal(K.cleanPrefs({ lang: 'hi' }, 'pa').lang, 'hi');
  assert.equal(K.cleanPrefs(null).lang, 'en', 'switch off: as before');
  assert.equal(K.startFor(null, 'text', 'pa').lang, 'pa');
  assert.equal(K.startFor({ lang: 'hi' }, 'text', 'pa').lang, 'hi');
  assert.equal(K.startFor({ lang: 'hi' }, 'latin', 'pa').lang, 'en');
  assert.equal(K.startFor({ lang: 'hi' }, 'number', 'pa').page, 'symbols');
});
test('a box for capital codes (TV code) opens in English', () => {
  assert.equal(K.boxKind({ autoCapitalize: 'characters' }), 'latin');
});
test('the letter keypads: 35 Gurmukhi letters, the matching Devanagari ones, and QWERTY', () => {
  const flat = (l) => K.LETTER_ROWS[l].flat();
  assert.equal(flat('pa').length, 35);
  assert.equal(flat('hi').length, 35);
  assert.deepEqual(K.LETTER_ROWS.en, K.LAYOUTS.en.base);
  for (const l of K.SWITCHER) for (const k of flat(l)) assert.equal(k, k.normalize('NFC'));
});
test('Devanagari becomes Gurmukhi for searching; other text is left alone', () => {
  assert.equal(K.toGurmukhi('मेरे मन'), 'ਮੇਰੇ ਮਨ');
  assert.equal(K.toGurmukhi('संगत'), 'ਸੰਗਤ');
  assert.equal(K.toGurmukhi('शबद ड़'), 'ਸ਼ਬਦ ੜ'.normalize('NFC'));
  assert.equal(K.toGurmukhi('ਸਚੁ ॥ mere 12'), 'ਸਚੁ ॥ mere 12');
});
test('Gurmukhi and Devanagari digits count as numbers', () => {
  assert.equal(K.asciiDigits('੧੪੩੦ / १२ / 7'), '1430 / 12 / 7');
});
test('feat_keypads: off by default everywhere, on the Feature check page', () => {
  assert.match(read('src/content.tsx'), /feat_keypads: 'off'/);
  const server = read('backend/server.js');
  assert.match(server, /key: 'feat_keypads', label: 'Feature: Three keypads[^']*', type: 'select', options: \['on', 'off'\]/);
  assert.ok(!/MVP_ON = \[[^\]]*feat_keypads/.test(server), 'not on by default');
  assert.match(read('backend/admin.html'), /feat_keypads: 'Three keypads:/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_keypads', open: 'pothi'/);
});
test('one switcher component, used by the typing panel and the Pothi letter keypad', () => {
  assert.match(read('src/keyboard/Keyboard.tsx'), /<LangSwitcher\b/);
  assert.match(read('app/pothi/index.tsx'), /<LangSwitcher\b/);
  const makers = sources.filter(([, s]) => /function LangSwitcher\b/.test(s)).map(([p]) => p);
  assert.deepEqual(makers, ['src/keyboard/LangSwitcher.tsx']);
});

test('a search typed in Hindi falls back to Gurmukhi, only when the switch is on and nothing was found', () => {
  const data = ['ਹਰਜੀਤ', 'लंगर'];
  const find = (q) => data.filter((d) => d.includes(q));
  assert.deepEqual(K.searchAny(true, 'हरजीत', find), ['ਹਰਜੀਤ']);
  assert.deepEqual(K.searchAny(false, 'हरजीत', find), []);
  assert.deepEqual(K.searchAny(true, 'लंगर', find), ['लंगर'], 'Hindi data is still found as typed');
});
test('date boxes (numbers and punctuation) open on the digits, in English', () => {
  assert.equal(K.boxKind({ keyboardType: 'numbers-and-punctuation' }), 'number');
});
test('a box for whole numbers shows the digits and Delete only: no symbol, letter or space key that it would ignore', () => {
  const kb = read('src/keyboard/Keyboard.tsx');
  assert.match(kb, /digits: p\.keyboardType === 'number-pad'/);
  assert.match(kb, /filter\(\(r\) => !digits \|\| \/\^\[0-9\]\$\/\.test\(r\[0\]\)\)/);
  assert.equal(K.keysFor('en', 'symbols', false).filter((r) => /^[0-9]$/.test(r[0])).flat().join(''), '1234567890');
});
test('the search boxes that take any script say so, and codes open in English', () => {
  for (const f of ['src/library/components.tsx', 'src/familytree/components.tsx', 'app/names.tsx', 'app/ask.tsx', 'app/feedback.tsx', 'app/search.tsx']) assert.match(read(f), /<LangHint\b/, f);
  assert.match(read('app/account.tsx'), /keyboardType=\{latin \? 'ascii-capable'/);
});

test('a one-line box on Android has its room as height, not as padding, so the page moves under a thumb that starts on it (27 Dec 2026)', () => {
  const none = { paddingTop: 0, paddingBottom: 0, paddingVertical: 0 };
  assert.deepEqual(K.oneLineRoom({ minHeight: 48, lineHeight: 26 }, 48), { ...none, minHeight: 48 });
  assert.deepEqual(K.oneLineRoom({}, 48), { ...none, minHeight: 48 }, 'the phone\'s own padding goes, the box is never small');
  assert.deepEqual(K.oneLineRoom({ paddingVertical: 14, lineHeight: 28 }, 48), { ...none, minHeight: 56 }, 'as high as with its padding');
  assert.deepEqual(K.oneLineRoom({ padding: 10, paddingTop: 20, fontSize: 20 }, 48), { ...none, minHeight: 58 });
  assert.deepEqual(K.oneLineRoom({ height: 40 }, 48), none, 'a set height stays');
  const box = read('src/keyboard/Keyboard.tsx');
  assert.match(box, /const room = Platform\.OS === 'android' && !props\.multiline \? oneLineRoom\(flat, MIN_TOUCH\) : null;/);
  assert.match(box, /\{ \.\.\.flat, \.\.\.room \}/);
  assert.match(box, /const style = room \? \[props\.style, room\] : props\.style;/);
});
test('the Ang box takes Hindi digits too', () => assert.deepEqual(parseAng('७००'), { ang: 700 }));

test('a Hindi hint in an empty box is drawn in the Hindi face (30 Dec 2026)', () => {
  // "इस फ़ोल्डर में खोजें" in Saved was asked of a face with no Hindi letters, and showed as empty squares where the device has none.
  const box = readFileSync(new URL('./Keyboard.tsx', import.meta.url), 'utf8');
  const rule = /const script = typed \|\| \(!value && \/(\[[^\]]+\])\/\.test\(props\.placeholder \?\? ''\) \? 'hi' : ''\);/.exec(box);
  assert.ok(rule); const hindi = new RegExp(rule[1]);
  assert.ok(hindi.test('इस फ़ोल्डर में खोजें')); assert.ok(hindi.test('अ'));
  // The danda ends a Punjabi sentence too: such a hint (the description of a Kirat post) keeps the app's face, which has Gurmukhi.
  assert.ok(!hindi.test('ਕੰਮ ਬਾਰੇ ਦੱਸੋ। ਥਾਂ ਅਤੇ ਸਮਾਂ॥')); assert.ok(!hindi.test('Search'));
  assert.match(box, /if \(!script\) return <TextInput ref=\{setRef\} \{\.\.\.props\} style=\{style\} \/>;/);
});

console.log(`${passed} keyboard tests passed`);
