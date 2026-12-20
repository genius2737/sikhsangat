// Sing word timings (feat_sing_guide): when each word of each sung line of a Kirtan library recording starts and ends,
// found on the owner's PC by scripts/sing/sing_words.py (forced alignment of the line's words on the ragi's separated
// voice) and copied to DATA_DIR/singwords/<track id>.json. The Sing screen fills each word bold at its own start.
// Zero dependencies. Checked on every read, so a hand-edited or broken file never reaches the app; anything not listed
// here is dropped.
//   { id, kind: "sing-words", version: 1, deployable: "yes"|"no", lines_with_words, mean_score,
//     segments: [{ line_id, start, end, words?: [{ w, start, end, score }] }] }
// The times are measured by a computer from the ragi's own singing. They are never typed in or made up.
const LIMITS = { segments: 5000, words: 200, wordLength: 60 };
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isInt = (v) => typeof v === 'number' && Number.isInteger(v);
const err = (field, message) => Object.assign(new Error(message), { field });

function checkWords(raw, id) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.kind !== 'sing-words') throw err('kind', 'Not a word timing file (kind must be "sing-words")');
  if (raw.id !== id) throw err('id', `id must be "${id}"`);
  if (raw.version !== 1) throw err('version', 'version must be 1');
  if (!['yes', 'no'].includes(raw.deployable)) throw err('deployable', 'deployable must be yes or no');
  if (!Array.isArray(raw.segments) || !raw.segments.length || raw.segments.length > LIMITS.segments) throw err('segments', `segments must have 1 to ${LIMITS.segments} entries`);
  let last = 0;
  const segments = raw.segments.map((s, i) => {
    const at = `segments[${i}]`;
    if (!s || typeof s !== 'object') throw err('segments', `${at}: not an object`);
    if (!isInt(s.line_id) || s.line_id < 1) throw err('segments', `${at}: line_id must be a BaniDB line id`);
    if (!isNum(s.start) || !isNum(s.end) || s.start < 0 || s.end <= s.start) throw err('segments', `${at}: start and end must be seconds, end after start`);
    if (s.start < last - 0.05) throw err('segments', `${at}: starts before the segment before it ends`);
    last = s.end;
    const out = { line_id: s.line_id, start: s.start, end: s.end };
    if (s.words === undefined) return out;
    if (!Array.isArray(s.words) || !s.words.length || s.words.length > LIMITS.words) throw err('segments', `${at}: words must have 1 to ${LIMITS.words} entries`);
    let prev = -Infinity;
    out.words = s.words.map((w, k) => {
      const wat = `${at}.words[${k}]`;
      if (!w || typeof w.w !== 'string' || !w.w.trim() || w.w.length > LIMITS.wordLength) throw err('segments', `${wat}: w must be the word`);
      if (!isNum(w.start) || !isNum(w.end) || w.end < w.start) throw err('segments', `${wat}: start and end must be seconds, end not before start`);
      if (w.start < prev) throw err('segments', `${wat}: starts before the word before it`);
      if (w.start < s.start - 1 || w.end > s.end + 1) throw err('segments', `${wat}: must be inside its line (one second either side)`);
      prev = w.start;
      return { w: w.w, start: w.start, end: w.end, score: isNum(w.score) ? Math.max(0, Math.min(1, w.score)) : null };
    });
    return out;
  });
  return { id, kind: 'sing-words', version: 1, deployable: raw.deployable, segments };
}
const servableWords = (w) => !!w && w.deployable === 'yes';
module.exports = { checkWords, servableWords, LIMITS };
