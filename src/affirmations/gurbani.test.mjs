// Gurbani typed in English letters or Devanagari is refused as an affirmation, like Gurmukhi (src/affirmations/gurbani.ts).
// The test lines are the Gurbani this project has saved from BaniDB, unchanged: as saved (Gurmukhi, with BaniDB's own English
// letters and Devanagari where they were saved), and the same Gurmukhi moved letter by letter into Devanagari and English
// letters here, the way a person might type it. The verse marks are left out, so that only the words are judged.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/gurbani.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkText, cleanState, hasGurbaniMarks, linesFor, looksLikeGurbani } from './logic.ts';
import { tvPayload } from './tv.ts';
import { readsLikeGurbani } from './gurbani.ts';
import { cleanUserLines } from './everywhere.ts';
import { WORDS } from './words.ts';
import { V } from './bgvoiceText.ts';
import { O } from './overlayText.ts';
import { TEXT } from './everywhereText.ts';

process.chdir(fileURLToPath(new URL('../..', import.meta.url)));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const saved = new Map();
const collect = (o) => {
  if (!o || typeof o !== 'object') return;
  const g = o.verse?.unicode;
  if (typeof g === 'string') {
    const t = o.transliteration ?? {}, had = saved.get(g) ?? {};
    const text = (...x) => x.find((v) => typeof v === 'string') ?? '';
    saved.set(g, { roman: text(t.english, t.en) || had.roman || '', hindi: text(t.hindi, t.hi) || had.hindi || '' });
  }
  Object.values(o).forEach(collect);
};
for (const dir of ['scripts/samples/', 'scripts/banidb/fixtures/', 'scripts/kirtan-sync/sample/'])
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) collect(JSON.parse(fs.readFileSync(dir + f, 'utf8')));

const bare = (s) => s.replace(/[॥।|੦-੯०-९0-9ੴ:]/g, ' ').replace(/\s+/g, ' ').trim();
// Lines of four words or more. A heading of two or three words (a raag's name, "ਪਉੜੀ") is not enough to judge by.
const lines = (l) => l.map(bare).filter((s) => s.split(' ').length >= 4);
const gurmukhi = lines([...saved.keys()]);
const toHindi = (g) => Array.from(g.replace(/\u0A70/g, '\u0A02').replace(/\u0A71/g, ''), (c) => { const x = c.charCodeAt(0); return x >= 0x0a00 && x <= 0x0a7f ? String.fromCharCode(x - 0x100) : c; }).join('');
const LETTER = { ਅ: 'a', ਆ: 'aa', ਇ: 'i', ਈ: 'ee', ਉ: 'u', ਊ: 'oo', ਏ: 'e', ਐ: 'ai', ਓ: 'o', ਔ: 'au', ਕ: 'k', ਖ: 'kh', ਗ: 'g', ਘ: 'gh', ਚ: 'ch', ਛ: 'chh', ਜ: 'j', ਝ: 'jh', ਞ: 'n', ਟ: 't', ਠ: 'th', ਡ: 'd', ਢ: 'dh', ਣ: 'n', ਤ: 't', ਥ: 'th', ਦ: 'd', ਧ: 'dh', ਨ: 'n', ਪ: 'p', ਫ: 'ph', ਬ: 'b', ਭ: 'bh', ਮ: 'm', ਯ: 'y', ਰ: 'r', ਲ: 'l', ਵ: 'v', ੜ: 'r', ਸ: 's', ਹ: 'h', 'ਾ': 'aa', 'ਿ': 'i', 'ੀ': 'ee', 'ੁ': 'u', 'ੂ': 'oo', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au', 'ੰ': 'n', 'ਂ': 'n' };
const toRoman = (line) => line.split(' ').map((word) => {
  const a = Array.from(word.replace(/\u0A3C/g, ''));
  return a.map((c, i) => {
    if (i === a.length - 1 && /[ਿੁ]/.test(c) && a.length > 2) return ''; // the short last sound is not said
    return (LETTER[c] ?? '') + (/[ਕ-ਹੜ]/.test(c) && a[i + 1] && !/[ਾਿੀੁੂੇੈੋੌ੍]/.test(a[i + 1]) ? 'a' : '');
  }).join('');
}).join(' ');
const simple = (r) => r.replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u');
const caught = (l) => l.filter(looksLikeGurbani).length / l.length;

test('the saved Gurbani lines were found', () => { assert.ok(gurmukhi.length >= 120, String(gurmukhi.length)); });
test('nearly every saved line is caught in Gurmukhi and Devanagari, and most in English letters, without the verse marks', () => {
  const got = {
    Gurmukhi: caught(gurmukhi), Devanagari: caught(gurmukhi.map(toHindi)),
    'English letters': caught(gurmukhi.map(toRoman)), 'English letters, short spelling': caught(gurmukhi.map((g) => simple(toRoman(g)))),
    'BaniDB Devanagari': caught(lines([...saved.values()].map((v) => v.hindi).filter(Boolean))),
    'BaniDB English letters': caught(lines([...saved.values()].map((v) => v.roman).filter(Boolean))),
  };
  console.log('      ' + Object.entries(got).map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(', '));
  assert.ok(got.Gurmukhi >= 0.95 && got.Devanagari >= 0.95);
  assert.ok(got['English letters'] >= 0.85 && got['English letters, short spelling'] >= 0.85);
  assert.ok(got['BaniDB Devanagari'] >= 0.85 && got['BaniDB English letters'] >= 0.8, 'about 15 lines only, two of them headings');
});
test('a refused line is refused everywhere: typing it, and the lines behind the pages', () => {
  const g = gurmukhi.find((x) => looksLikeGurbani(toRoman(x)) && looksLikeGurbani(toHindi(x)));
  for (const text of [toRoman(g), toHindi(g), g]) {
    assert.deepEqual(checkText(text), { ok: false, why: 'gurbani' });
    assert.deepEqual(cleanUserLines([{ id: 'x', text }]), []);
  }
});
test('a line saved before this rule stays in its list to be changed, but is not played or sent to the TV', () => {
  const text = toRoman(gurmukhi.find((x) => !hasGurbaniMarks(toRoman(x)) && looksLikeGurbani(toRoman(x))));
  const s = cleanState(JSON.stringify({ lists: [{ id: 'l1', name: 'Mine', items: [{ id: 'a', text }, { id: 'b', text: 'I am calm' }, { id: 'c', text: 'ਵਾਹਿਗੁਰੂ' }] }] }));
  assert.deepEqual(s.lists[0].items.map((i) => i.id), ['a', 'b'], 'nothing the person wrote is thrown away on a guess');
  assert.deepEqual(linesFor({ kind: 'list', id: 'l1' }, WORDS, s.lists).map((l) => l.id), ['b']);
  assert.deepEqual(tvPayload(s.lists[0]).lines, ['I am calm']);
  assert.match(fs.readFileSync('app/affirmations/list.tsx', 'utf8'), /looksLikeGurbani\(l\.text\) \? [^\n]*S\.noGurbani/, 'and the list says why');
});
test('the Gurmantar and Sat Naam are caught in Devanagari too', () => {
  for (const x of ['वाहेगुरु', 'वाहिगुरू', 'सतनाम', 'सति नामु', 'ਵਾਹੇਗੁਰੂ', 'ਸਤਨਾਮ']) assert.ok(looksLikeGurbani(x), x);
});
test('everyday words are still accepted in English, Punjabi and Hindi, in any letters', () => {
  const mine = [
    'I am strong and calm', 'Calm mind, strong body', 'Peace, patience, courage', 'My home is full of love', 'Today I choose hope',
    'main har din khush hoon', 'mera man shaant hai', 'rab sab da bhala kare', 'sab changa hovega', 'Sukh, shanti, pyaar', 'har din nava din', 'Rab mere naal hai',
    'main apne aap te vishwas karda haan', 'mera parivar mera sahara hai', 'Har subah nayi shuruaat', 'saccha pyaar, saccha dost', 'Guru di mehar',
    'मैं शक्ति हूँ', 'मेरी बुद्धि शांत है', 'मुझमें शक्ति और शांति है', 'मेरा मन शांत है', 'मेरी मति, मेरी गति', 'प्रति दिन प्रगति',
    'ਮੈਂ ਮਜ਼ਬੂਤ ਹਾਂ', 'ਹਰ ਦਿਨ ਨਵਾਂ ਦਿਨ', 'ਰੱਬ ਮੇਰੇ ਨਾਲ ਹੈ', 'ਮਨ ਸ਼ਾਂਤ ਤਨ ਮਜ਼ਬੂਤ', 'ਤਿੰਨ ਡੂੰਘੇ ਸਾਹ',
  ];
  for (const s of mine) assert.equal(looksLikeGurbani(s), false, s);
  const own = [...WORDS.flatMap((w) => [w.en, w.pa]), ...JSON.parse(fs.readFileSync('src/data/seed/affirm_lines.json', 'utf8')).map((l) => l.text)];
  const walk = (o) => { if (typeof o === 'string') own.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  walk(V); walk(O); walk(TEXT);
  assert.ok(own.length > 300);
  assert.deepEqual(own.filter(readsLikeGurbani), []);
});
test('odd input never throws', () => { for (const v of ['', ' ', '!!!', 'ਕ', 'a', null, undefined, '॥', '1234', 'x'.repeat(5000)]) assert.equal(typeof readsLikeGurbani(v), 'boolean'); });
console.log(`\n${n} Gurbani guard tests passed`);
