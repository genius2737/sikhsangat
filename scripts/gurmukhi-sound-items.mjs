// The list of everything in Learn Gurmukhi that can have a spoken recording (feat_gurmukhi_sound).
// Builds backend/gurmukhi-sound-items.json from src/data/gurmukhi.ts and the Learn word list, so the dashboard, the server
// checks and the "still to record" CSV all use one list. Safe to run twice: it only rewrites that one file.
//
//   node scripts/gurmukhi-sound-items.mjs            rewrite backend/gurmukhi-sound-items.json
//   node scripts/gurmukhi-sound-items.mjs --check    exit 1 when the saved file is out of date
//   node scripts/gurmukhi-sound-items.mjs --csv <file>   also write the "still to record" CSV (every item without an approved recording)
//
// Keys are plain ASCII so they are safe in a web address: l01..l35 letters, n1..n6 dotted letters, v1..v9 vowel signs,
// c<letter>-<vowel> Painti Akhri cells (e.g. c04-2 is the 4th letter with the 2nd sign), w_<10 hex> words and
// g_<10 hex> Gurbani words and the Mool Mantar (hash of the NFC text).
// The Gurmukhi text is copied from the app's own data and never changed here.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { LETTERS, NUKTA_LETTERS, VOWELS } from '../src/data/gurmukhi.ts';
import { columnsOf, parseKey, syllableKey } from '../src/learn/barakhadi.ts';
import { GURBANI_WORDS, MOOL_MANTAR, MOOL_MANTAR_TEXT } from '../src/data/course.ts';

const here = (p) => new URL(p, import.meta.url);
const pad = (n) => String(n).padStart(2, '0');
const nfc = (s) => s.normalize('NFC');

export function buildItems() {
  const items = [];
  const add = (it) => items.push({ review: 'needs review', ...it });
  LETTERS.forEach((l, i) => add({ key: `l${pad(i + 1)}`, kind: 'letter', text: l.glyph, name: l.name, roman: l.roman, english: l.sound }));
  NUKTA_LETTERS.forEach((l, i) => add({ key: `n${i + 1}`, kind: 'letter', text: l.glyph, name: l.name, roman: l.roman, english: l.sound }));
  VOWELS.forEach((v, i) => add({ key: `v${i + 1}`, kind: 'vowel', text: `ਕ${v.sign}`, name: v.name, roman: v.roman, english: v.sound }));
  // Painti Akhri: every consonant with every vowel sign, and the 3 vowel carriers with the signs they take (ੳ + ੁ is ਉ).
  LETTERS.forEach((l, i) => {
    VOWELS.forEach((v, j) => columnsOf(l.glyph).some((c) => c.name === v.name) && add({ key: `c${pad(i + 1)}-${j + 1}`, kind: 'cell', text: parseKey(syllableKey(l.glyph, v.name)).text, name: `${l.name} + ${v.name}`, roman: '', english: '' }));
  });
  // Words: the examples under every letter and vowel sign, then the Learn word list.
  const seen = new Set();
  const word = (text, roman, english) => {
    const t = nfc(text);
    if (!t || seen.has(t)) return;
    seen.add(t);
    add({ key: 'w_' + createHash('sha1').update(t).digest('hex').slice(0, 10), kind: 'word', text, name: '', roman, english });
  };
  for (const l of [...LETTERS, ...NUKTA_LETTERS]) for (const e of l.examples) word(e.word, e.roman, e.meaning);
  for (const v of VOWELS) word(v.example.word, v.example.roman, v.example.meaning);
  const rows = JSON.parse(readFileSync(here('../src/data/seed/learn_words.json'), 'utf8'));
  for (const r of rows) word(r.gurmukhi, r.roman, r.english);
  // Gurbani: the words of the two Gurbani steps and the whole Mool Mantar. No computer voice ever reads these (src/learn/sacred.ts),
  // so a respected reader's recording is the only sound they can have. A word already listed above keeps its one place.
  const gurbani = (text, roman, english) => {
    const t = nfc(text);
    if (seen.has(t)) return;
    seen.add(t);
    add({ key: 'g_' + createHash('sha1').update(t).digest('hex').slice(0, 10), kind: 'gurbani', text, name: '', roman, english });
  };
  for (const g of GURBANI_WORDS) gurbani(g.gurmukhi, g.roman, g.english);
  for (const m of MOOL_MANTAR) gurbani(m.gurmukhi, m.roman, m.meaning);
  gurbani(MOOL_MANTAR_TEXT, MOOL_MANTAR.map((m) => m.roman).join(' '), 'The Mool Mantar, read slowly from start to end');
  return items;
}

// A spreadsheet cell that starts with = + - @ could run as a formula, so it is made plain text.
const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

// rows: the dashboard's saved clips as { key: { status } }; items without an approved one are listed.
export function missingCsv(items, clips = {}) {
  const head = ['key', 'kind', 'gurmukhi', 'name', 'roman', 'english', 'status', 'text_check', 'recorded_by', 'licence_note'];
  const lines = [head.join(',')];
  for (const it of items) {
    const c = clips[it.key];
    if (c && c.status === 'approved') continue;
    // text_check: the Gurmukhi / roman / meaning here have not been read by a Punjabi speaker yet.
    lines.push([it.key, it.kind, it.text, it.name, it.roman, it.english, c ? c.status : 'no recording', it.review, '', ''].map(cell).join(','));
  }
  return '﻿' + lines.join('\r\n') + '\r\n';
}

if (process.argv[1]?.endsWith('gurmukhi-sound-items.mjs')) {
  const out = here('../backend/gurmukhi-sound-items.json');
  const text = JSON.stringify(buildItems(), null, 1) + '\n';
  const args = process.argv.slice(2);
  if (args.includes('--check')) {
    let saved = ''; try { saved = readFileSync(out, 'utf8'); } catch {}
    if (saved.replace(/\r\n/g, '\n') !== text) { console.error('backend/gurmukhi-sound-items.json is out of date. Run: node scripts/gurmukhi-sound-items.mjs'); process.exit(1); }
    console.log('ok  : backend/gurmukhi-sound-items.json is up to date');
  } else {
    writeFileSync(out, text);
    console.log('wrote backend/gurmukhi-sound-items.json:', JSON.parse(text).length, 'items');
  }
  const i = args.indexOf('--csv');
  if (i >= 0 && args[i + 1]) { writeFileSync(args[i + 1], missingCsv(JSON.parse(text))); console.log('wrote', args[i + 1]); }
}
