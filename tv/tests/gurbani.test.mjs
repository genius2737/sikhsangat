// The TV and the server (tv/app/js/gurbani.js) refuse the same lines as the phone app (src/affirmations/gurbani.ts): the same
// words in both files, and the same answer for every Gurbani line this project has saved, in Gurmukhi, Devanagari and English
// letters, and for the app's own everyday words. The Gurbani lines are read from the saved BaniDB answers, never written here.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tv/tests/gurbani.test.mjs   (part of npm test)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { hasGurbaniMarks, looksLikeGurbani as phone } from '../../src/affirmations/logic.ts';
import { plain, readsLikeGurbani } from '../../src/affirmations/gurbani.ts';
import { WORDS } from '../../src/affirmations/words.ts';

process.chdir(fileURLToPath(new URL('../..', import.meta.url)));
const require = createRequire(import.meta.url);
const G = require('../app/js/gurbani.js'), L = require('../app/js/logic.js'), server = require('../../backend/tvsync.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const saved = new Set();
const collect = (o) => {
  if (!o || typeof o !== 'object') return;
  if (typeof o.verse?.unicode === 'string') { saved.add(o.verse.unicode); for (const v of Object.values(o.transliteration ?? {})) if (typeof v === 'string') saved.add(v); }
  Object.values(o).forEach(collect);
};
for (const dir of ['scripts/samples/', 'scripts/banidb/fixtures/', 'scripts/kirtan-sync/sample/'])
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) collect(JSON.parse(fs.readFileSync(dir + f, 'utf8')));
const bare = (s) => s.replace(/[॥।|੦-੯०-९0-9ੴ:]/g, ' ').replace(/\s+/g, ' ').trim();
const toHindi = (g) => Array.from(g, (c) => { const x = c.charCodeAt(0); return x >= 0x0a00 && x <= 0x0a7f ? String.fromCharCode(x - 0x100) : c; }).join('');
const LETTER = { ਅ: 'a', ਆ: 'aa', ਇ: 'i', ਈ: 'ee', ਉ: 'u', ਊ: 'oo', ਏ: 'e', ਐ: 'ai', ਓ: 'o', ਕ: 'k', ਖ: 'kh', ਗ: 'g', ਘ: 'gh', ਚ: 'ch', ਜ: 'j', ਟ: 't', ਠ: 'th', ਡ: 'd', ਣ: 'n', ਤ: 't', ਥ: 'th', ਦ: 'd', ਧ: 'dh', ਨ: 'n', ਪ: 'p', ਫ: 'ph', ਬ: 'b', ਭ: 'bh', ਮ: 'm', ਰ: 'r', ਲ: 'l', ਵ: 'v', ੜ: 'r', ਸ: 's', ਹ: 'h', 'ਾ': 'aa', 'ਿ': 'i', 'ੀ': 'ee', 'ੁ': 'u', 'ੂ': 'oo', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au', 'ੰ': 'n', 'ਂ': 'n' };
const toRoman = (g) => Array.from(g, (c, i) => (c === ' ' ? ' ' : (LETTER[c] ?? '') + (/[ਕ-ਹੜ]/.test(c) && /[ਕ-ਹੜ]/.test(g[i + 1] ?? '') ? 'a' : ''))).join('');

test('the same words in both files', () => {
  const src = fs.readFileSync('src/affirmations/gurbani.ts', 'utf8'), port = fs.readFileSync('tv/app/js/gurbani.js', 'utf8'), rules = fs.readFileSync('src/affirmations/logic.ts', 'utf8');
  for (const k of ['OWN', 'SHARED', 'EVERYDAY']) assert.deepEqual(G.words[k].split(' '), new RegExp(`const ${k} = \`([^\`]*)\``).exec(src)[1].split(/\s+/).filter(Boolean), k);
  assert.equal(G.words.NOUN_AI, /NOUN_AI = setOf\('([^']*)'/.exec(src)[1]);
  for (const k of ['NUKTA', 'HINDI_I', 'HINDI_U', 'PLAIN_AI', 'TODAY']) assert.ok(port.includes(`var ${k} = ${new RegExp(`const ${k} = (/.*/g?);`).exec(src)[1]};`), k);
  for (const k of ['TODAY_WORDS', 'NOT_THESE']) assert.ok(port.includes(new RegExp(`const ${k} = new Set\\('([^']*)'`).exec(src)[1]), k);
  assert.ok(port.includes(/const GURBANI_MARKS = (\/.*\/i);/.exec(rules)[1]));
  for (const line of /const ROMAN_MOOL_MANTAR = \[([\s\S]*?)\n\];/.exec(rules)[1].trim().split('\n')) assert.ok(port.includes(line.trim().replace(/,?\s*\/\/.*$/, '')), line);
});
test('the same answer for every line, in the three scripts', () => {
  const gurbani = [...saved].flatMap((s) => [s, bare(s), toHindi(bare(s)), toRoman(bare(s))]), out = [];
  const walk = (o) => { if (typeof o === 'string') out.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  walk(WORDS); for (const f of ['affirm_lines', 'tv_lists', 'sakhis', 'sikh_terms', 'learn_sentences']) walk(JSON.parse(fs.readFileSync(`src/data/seed/${f}.json`, 'utf8')));
  const everyday = out.flatMap((s) => s.split(/(?<=[.।!?])\s|\n/));
  assert.ok(gurbani.length > 400 && everyday.length > 1500, `${gurbani.length} ${everyday.length}`);
  for (const s of [...gurbani, ...everyday, '', ' ', 'ਕ', '॥', 'constructor toString', '__proto__ har naam', 'x'.repeat(5000)]) {
    assert.equal(G.hasMarks(s), hasGurbaniMarks(s), s); assert.equal(G.readsLikeGurbani(s), readsLikeGurbani(s), s);
    assert.equal(L.looksLikeGurbani(s), phone(s), s); assert.equal(server.looksLikeGurbani(s), phone(s), s);
  }
  for (const v of [null, undefined, 12]) assert.equal(typeof G.looksLikeGurbani(v), 'boolean');
  assert.ok(typeof plain === 'function');
});
test('a line typed in English letters is refused by the server and the TV; one already in a list on the TV stays, marked, and is not shown', () => {
  const line = toRoman(bare([...saved].find((s) => /^[ਅ-ੴ\s॥੦-੯]+$/.test(s) && !hasGurbaniMarks(toRoman(bare(s))) && phone(toRoman(bare(s))))));
  assert.deepEqual(L.checkLine(line), { ok: false, why: 'gurbani' });
  assert.deepEqual(server.cleanList({ name: 'Mine', lines: ['I am calm', line] }), { name: 'Mine', lines: ['I am calm'], dropped: 1 });
  assert.equal(server.checkTvList({ name: 'x', lines: 'I am calm\n' + line }).field, 'lines');
  assert.deepEqual(server.tvListsView([{ id: 'a', name: 'x', lines: 'I am calm\n' + line }])[0].lines, ['I am calm']);
  const own = L.cleanOwnLists([{ id: 'my1', name: 'Mine', lines: ['I am calm', line, 'Waheguru'] }, { id: 'my2', name: 'Only', lines: [line] }]);
  assert.deepEqual(own[0].lines, ['I am calm', line], 'nothing the person wrote is thrown away on a guess');
  assert.deepEqual(L.listChoices([], [], [], own), [{ key: 'mine:my1', group: 'mine', name: 'Mine', lines: ['I am calm'] }]);
  assert.match(fs.readFileSync('tv/app/js/app.js', 'utf8'), /L\.looksLikeGurbani\(t\) \? [^\n]*L\.NOT_SHOWN_TEXT/, 'and the list says why');
  assert.deepEqual(L.cleanLists([{ id: 'p', name: 'From a phone', lines: ['I am calm', line] }])[0].lines, ['I am calm']);
});
console.log(`\n${n} TV Gurbani rule tests passed`);
