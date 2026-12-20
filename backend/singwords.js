// Sing phrases (feat_sing_guide): what the ragi actually sings in a Kirtan library recording, phrase by phrase (which
// words of which line, in order, with every repeat, and an opening line from another shabad), with each word's start.
// Found on the owner's PC by scripts/sing/sing_phrases.py from the ragi's separated voice and copied to
// DATA_DIR/singwords/<track id>.json. The Sing screen shows each phrase and fills each word bold as it is sung.
// Zero dependencies. Checked on every read, so a hand-edited or broken file never reaches the app; anything not listed
// here is dropped.
//   { id, kind: "sing-words", version: 2, deployable: "yes"|"no",
//     lines: [{ id (BaniDB line id), gur }],
//     phrases: [{ line_id, from (its first word's place in the line), start, end, words: [{ w, start, end, score }] }] }
// The times are measured by a computer from the ragi's own singing. They are never typed in or made up.
const LIMITS = { lines: 500, phrases: 5000, words: 200, gur: 1000, word: 60 };
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isInt = (v) => typeof v === 'number' && Number.isInteger(v);
const err = (field, message) => Object.assign(new Error(message), { field });

function checkWords(raw, id) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.kind !== 'sing-words') throw err('kind', 'Not a sing phrases file (kind must be "sing-words")');
  if (raw.id !== id) throw err('id', `id must be "${id}"`);
  if (raw.version !== 2) throw err('version', 'version must be 2');
  if (!['yes', 'no'].includes(raw.deployable)) throw err('deployable', 'deployable must be yes or no');
  if (!Array.isArray(raw.lines) || !raw.lines.length || raw.lines.length > LIMITS.lines) throw err('lines', `lines must have 1 to ${LIMITS.lines} entries`);
  const lines = raw.lines.map((l, i) => {
    if (!l || !isInt(l.id) || l.id < 1) throw err('lines', `lines[${i}]: id must be a BaniDB line id`);
    if (typeof l.gur !== 'string' || !l.gur.trim() || l.gur.length > LIMITS.gur) throw err('lines', `lines[${i}]: gur must be the line`);
    return { id: l.id, gur: l.gur };
  });
  const known = new Set(lines.map((l) => l.id));
  if (!Array.isArray(raw.phrases) || !raw.phrases.length || raw.phrases.length > LIMITS.phrases) throw err('phrases', `phrases must have 1 to ${LIMITS.phrases} entries`);
  let last = -Infinity;
  const phrases = raw.phrases.map((p, i) => {
    const at = `phrases[${i}]`;
    if (!p || typeof p !== 'object') throw err('phrases', `${at}: not an object`);
    if (!known.has(p.line_id)) throw err('phrases', `${at}: line_id must be one of lines`);
    if (!isInt(p.from) || p.from < 0) throw err('phrases', `${at}: from must be the place of its first word`);
    if (!Array.isArray(p.words) || !p.words.length || p.words.length > LIMITS.words) throw err('phrases', `${at}: words must have 1 to ${LIMITS.words} entries`);
    const words = p.words.map((w, k) => {
      const wat = `${at}.words[${k}]`;
      if (!w || typeof w.w !== 'string' || !w.w.trim() || w.w.length > LIMITS.word) throw err('phrases', `${wat}: w must be the word`);
      if (!isNum(w.start) || !isNum(w.end) || w.start < 0 || w.end < w.start) throw err('phrases', `${wat}: start and end must be seconds, end not before start`);
      if (w.start < last) throw err('phrases', `${wat}: starts before the word before it`);
      last = w.start;
      return { w: w.w, start: w.start, end: w.end, score: isNum(w.score) ? Math.max(0, Math.min(1, w.score)) : null };
    });
    return { line_id: p.line_id, from: p.from, start: words[0].start, end: words[words.length - 1].end, words };
  });
  return { id, kind: 'sing-words', version: 2, deployable: raw.deployable, lines, phrases };
}
const servableWords = (w) => !!w && w.deployable === 'yes';
module.exports = { checkWords, servableWords, LIMITS };
