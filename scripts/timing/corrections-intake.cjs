// Takes a "timing-corrections" export (scripts/timing/correct.py: what a person heard, in the review page or listening
// sheet) and keeps only what a listener vouched for, as word starts that are fit to be merged into a timing file.
//
//   node scripts/timing/corrections-intake.cjs <corrections.json> [--out <accepted.json>]
//
// Rules (nothing is guessed or filled in):
//  - an item counts only if the person ticked "checked" after listening;
//  - inside it, only words up to `checked_until` count (when that is 0, the whole item was listened to);
//  - a word marked wrong is left out and listed; a moved word takes the person's start, an unmarked word keeps the
//    model's start, because the person listened and let it stand;
//  - words that had no time from the model and were not set by the person are left out (never given a time);
//  - the accepted word starts must not go backwards inside one item, or the item is refused whole.
// The accepted file has no Gurbani typed by hand: the word text is the one the review page already showed.
const fs = require('node:fs');

function intake(raw) {
  if (!raw || raw.format !== 'timing-corrections' || raw.version !== 1 || !Array.isArray(raw.items)) {
    throw new Error('Not a timing-corrections export (format "timing-corrections", version 1)');
  }
  const accepted = [], refused = [];
  for (const it of raw.items) {
    const base = { item: it.item, track: it.track, kind: it.kind };
    if (!it.checked) { refused.push({ ...base, why: 'not marked checked after listening' }); continue; }
    const until = Number.isFinite(it.checked_until) && it.checked_until > 0 ? it.checked_until : Infinity;
    const words = [], wrong = [];
    let skipped = 0;
    for (const w of it.words || []) {
      const moved = w.verdict === 'moved';
      const start = moved ? w.start : w.model_start;
      if (w.verdict === 'wrong') { wrong.push({ k: w.k, line: w.line, word: w.word }); continue; }
      if (!Number.isFinite(start)) { skipped++; continue; }
      if (start > until) { skipped++; continue; }
      words.push({ k: w.k, line: w.line, word: w.word, w: w.w, start, end: moved || !Number.isFinite(w.model_end) ? null : w.model_end, moved });
    }
    const back = words.findIndex((w, i) => i && w.start < words[i - 1].start);
    if (back > 0) { refused.push({ ...base, why: `word ${words[back].k} starts before the word before it` }); continue; }
    if (!words.length) { refused.push({ ...base, why: 'no word with a time was vouched for' }); continue; }
    accepted.push({ ...base, offset: it.offset, duration: it.duration, checked_until: Number.isFinite(it.checked_until) ? it.checked_until : 0, words, wrong, skipped });
  }
  return { format: 'timing-accepted', version: 1, accepted, refused };
}

function main(argv) {
  const file = argv[2];
  if (!file) { console.error('usage: corrections-intake.cjs <corrections.json> [--out <accepted.json>]'); process.exit(2); }
  const out = argv.indexOf('--out') > 0 ? argv[argv.indexOf('--out') + 1] : null;
  const res = intake(JSON.parse(fs.readFileSync(file, 'utf8')));
  for (const a of res.accepted) console.log(`accepted ${a.item} (${a.kind}): ${a.words.length} words, ${a.wrong.length} marked wrong, ${a.skipped} not vouched for`);
  for (const r of res.refused) console.log(`refused  ${r.item} (${r.kind}): ${r.why}`);
  if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
}

if (require.main === module) main(process.argv);
module.exports = { intake };
