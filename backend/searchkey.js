// The one matcher behind every search (Search screen, long lists, the server's Kirtan library, Library tracks and
// Baby names): Gurmukhi, Devanagari and roman spellings meet in one key. Shared by the app (src/search) and the
// server, so both answer the same. Text is only read here; Gurbani is never changed. Zero dependencies.

// ---------- text keys ----------

// Gurmukhi letters in plain roman. c: consonant, v: vowel letter, m: vowel sign, n: nasal sign, x: no sound.
const GURMUKHI = {
  'ਕ': ['k', 'c'], 'ਖ': ['kh', 'c'], 'ਗ': ['g', 'c'], 'ਘ': ['gh', 'c'], 'ਙ': ['n', 'c'],
  'ਚ': ['ch', 'c'], 'ਛ': ['chh', 'c'], 'ਜ': ['j', 'c'], 'ਝ': ['jh', 'c'], 'ਞ': ['n', 'c'],
  'ਟ': ['t', 'c'], 'ਠ': ['th', 'c'], 'ਡ': ['d', 'c'], 'ਢ': ['dh', 'c'], 'ਣ': ['n', 'c'],
  'ਤ': ['t', 'c'], 'ਥ': ['th', 'c'], 'ਦ': ['d', 'c'], 'ਧ': ['dh', 'c'], 'ਨ': ['n', 'c'],
  'ਪ': ['p', 'c'], 'ਫ': ['ph', 'c'], 'ਬ': ['b', 'c'], 'ਭ': ['bh', 'c'], 'ਮ': ['m', 'c'],
  'ਯ': ['y', 'c'], 'ਰ': ['r', 'c'], 'ਲ': ['l', 'c'], 'ਵ': ['v', 'c'], 'ੜ': ['r', 'c'],
  'ਸ': ['s', 'c'], 'ਹ': ['h', 'c'], 'ਲ਼': ['l', 'c'], 'ਸ਼': ['sh', 'c'], 'ਖ਼': ['kh', 'c'], 'ਗ਼': ['g', 'c'],
  'ਜ਼': ['z', 'c'], 'ਫ਼': ['f', 'c'],
  'ਅ': ['a', 'v'], 'ਆ': ['aa', 'v'], 'ਇ': ['i', 'v'], 'ਈ': ['ee', 'v'], 'ਉ': ['u', 'v'], 'ਊ': ['oo', 'v'],
  'ਏ': ['e', 'v'], 'ਐ': ['ai', 'v'], 'ਓ': ['o', 'v'], 'ਔ': ['au', 'v'], 'ੳ': ['', 'x'], 'ੲ': ['', 'x'],
  'ਾ': ['aa', 'm'], 'ਿ': ['i', 'm'], 'ੀ': ['ee', 'm'], 'ੁ': ['u', 'm'], 'ੂ': ['oo', 'm'],
  'ੇ': ['e', 'm'], 'ੈ': ['ai', 'm'], 'ੋ': ['o', 'm'], 'ੌ': ['au', 'm'],
  'ੰ': ['n', 'n'], 'ਂ': ['n', 'n'], 'ੱ': ['', 'x'], '੍': ['', 'x'], '਼': ['', 'x'], 'ੑ': ['', 'x'], 'ੵ': ['', 'x'],
  'ੴ': ['ik oankar', 'x'],
};
const GURMUKHI_DIGITS = '੦੧੨੩੪੫੬੭੮੯';

// Devanagari to Gurmukhi: the two blocks share their layout (Gurmukhi = Devanagari + 0x100) for the letters both
// have; the few Hindi-only letters are written with their nearest Gurmukhi letter.
const DEVA_EXTRA = {
  'ष': 'ਸ਼', 'ऋ': 'ਰਿ', 'ृ': 'ਿ', 'ऍ': 'ਏ', 'ऑ': 'ਓ', 'ॅ': 'ੇ', 'ॉ': 'ੋ', 'ँ': 'ਂ', 'ः': '', 'ॐ': 'ਓਂ', '।': ' ', '॥': ' ',
  'ऩ': 'ਨ', 'ऱ': 'ਰ', 'ऴ': 'ਲ਼', 'ॠ': 'ਰੀ', 'ॄ': 'ੀ', 'ऎ': 'ਏ', 'ऒ': 'ਓ', 'ॆ': 'ੇ', 'ॊ': 'ੋ', 'ॢ': '', 'ॣ': '',
};
function devanagariToGurmukhi(s) {
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (c < 0x0900 || c > 0x097f) { out += ch; continue; }
    if (ch in DEVA_EXTRA) { out += DEVA_EXTRA[ch]; continue; }
    if (c >= 0x0966 && c <= 0x096f) { out += String(c - 0x0966); continue; }
    const g = String.fromCodePoint(c + 0x100);
    out += g in GURMUKHI ? g : '';
  }
  return out;
}

const hasScript = (s, from, to) => { for (const ch of s) { const c = ch.codePointAt(0); if (c >= from && c <= to) return true; } return false; };
const hasGurmukhiText = (s) => hasScript(s, 0x0a00, 0x0a7f);
const hasDevanagari = (s) => hasScript(s, 0x0900, 0x097f);

// Gurmukhi to roman, with the unwritten "a" after a consonant that is followed by another consonant.
function gurmukhiToRoman(s) {
  const chars = [...s.normalize('NFC')];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    let ch = chars[i];
    // Letters written as base + nukta (ਸ + ਼) count as the one letter.
    if (chars[i + 1] === '਼' && (ch + '਼').normalize('NFC') in GURMUKHI) { ch = (ch + '਼').normalize('NFC'); i++; }
    const d = GURMUKHI_DIGITS.indexOf(ch);
    if (d >= 0) { out += String(d); continue; }
    const g = GURMUKHI[ch];
    if (!g) { out += /[਀-੿]/.test(ch) ? '' : ch; continue; }
    out += g[0];
    if (g[1] === 'c') {
      const next = GURMUKHI[chars[i + 1]];
      if (next && next[1] === 'c') out += 'a';
    }
  }
  return out;
}

// Lower case, accents gone, other scripts in roman letters, punctuation as spaces.
function fold(s) {
  let x = String(s ?? '');
  if (hasDevanagari(x)) x = devanagariToGurmukhi(x);
  if (hasGurmukhiText(x)) x = gurmukhiToRoman(x);
  return x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/\(n\)/g, 'n').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

// One word in the folded roman spelling shared by every way of writing it.
function phonetic(word) {
  if (/^\d+$/.test(word)) return word; // 22 is not 2
  let w = word;
  w = w.replace(/ch/g, 'C').replace(/sh/g, 's').replace(/ph/g, 'f').replace(/([bdgjkt])h/g, '$1').replace(/rh/g, 'r');
  w = w.replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/C/g, 'c');
  // The glide in "pyare", "piyare" and ਪਿਆਰੇ is the same sound: one spelling, "piare" (critique H14).
  w = w.replace(/iy(?=[aeiou])/g, 'i').replace(/([^aeiouy])y(?=[aeiou])/g, '$1i');
  w = w.replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks');
  w = w.replace(/aa/g, 'a').replace(/ee|ii|ey$/g, 'i').replace(/oo|uu/g, 'u').replace(/ai/g, 'e').replace(/au|ou/g, 'o');
  w = w.replace(/([^aeiou])y$/, '$1i');
  return w.replace(/(.)\1+/g, '$1');
}
// The consonants only (the first letter is always kept), for matching across scripts.
const skeleton = (key) => (/^\d+$/.test(key) ? key : key ? (key[0] + key.slice(1).replace(/[aeiouh]/g, '')).replace(/(.)\1+/g, '$1') : '');

function keyOf(s) {
  const tokens = fold(s).split(' ').filter(Boolean).map(phonetic).filter(Boolean);
  const skels = tokens.map(skeleton);
  return { key: tokens.join(' '), tokens, skels, skel: skels.join('') };
}

// Edit distance with swaps (optimal string alignment), giving up once it is over `max`.
function distance(a, b, max = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}
const allowed = (n) => (n >= 7 ? 2 : n >= 4 ? 1 : 0);

// How well one typed word matches one word of a name, 0 to 1.
function wordScore(q, qs, w, ws, last) {
  if (q === w) return 1;
  if (/^\d+$/.test(q)) return last && w.startsWith(q) ? 0.5 : 0; // a number is itself, or the start of one still being typed
  if (w.startsWith(q) && (q.length >= 2 || last)) return 0.86;
  if (qs.length >= 2 && qs === ws) return 0.8;
  const a = allowed(q.length);
  if (a) {
    const d = distance(q, w, a);
    if (d <= a) return 0.74 - 0.08 * d;
    if (last && w.length > q.length) { const p = distance(q, w.slice(0, q.length), a); if (p <= a) return 0.62 - 0.06 * p; }
  }
  if (last && qs.length >= 3 && ws.startsWith(qs)) return 0.6;
  return 0;
}

// Begins with it, and not in the middle of a number ("track 7" does not begin "track 75").
const begins = (a, b) => a.startsWith(b) && !(/\d$/.test(b) && /^\d/.test(a.slice(b.length)));

// How well a whole query matches one name, 0 to 1.
function matchScore(q, f) {
  if (!q.key || !f.key) return 0;
  if (q.key === f.key) return 1;
  let best = 0;
  if (begins(f.key, q.key)) best = 0.9 + 0.05 * (q.key.length / f.key.length);
  else if (q.skel.length >= 3 && q.skel === f.skel) best = 0.88;
  if (best >= 0.88) return best;
  // Every typed word must match a word of the name; words in order score a little higher.
  let sum = 0, at = -1, inOrder = true;
  for (let i = 0; i < q.tokens.length; i++) {
    let s = 0, where = -1;
    for (let j = 0; j < f.tokens.length; j++) {
      const v = wordScore(q.tokens[i], q.skels[i], f.tokens[j], f.skels[j], i === q.tokens.length - 1);
      if (v > s) { s = v; where = j; }
    }
    if (!s) { sum = 0; break; }
    if (where < at) inOrder = false;
    at = where; sum += s;
  }
  if (sum) best = Math.max(best, (sum / q.tokens.length) * (inOrder ? 0.85 : 0.78) * (q.tokens.length >= f.tokens.length ? 1 : 0.97));
  if (!best && q.key.length >= 3 && f.key.includes(q.key)) best = 0.55;
  return best;
}

// ---------- one long list ----------
// The rows of a list that hold every typed word, in the list's own order. First the sure matches (same word, start of
// a word, inside a word, same consonants across scripts); only when there are none, the typo-forgiving score.
// `other[i]`: the row's i-th word was written in Gurmukhi or Devanagari.
const cache = new Map();
function cachedKey(text) {
  let k = cache.get(text);
  if (!k) {
    const tokens = [], skels = [], other = [];
    for (const word of text.split(/\s+/)) {
      const w = keyOf(word), foreign = hasGurmukhiText(word) || hasDevanagari(word);
      for (let i = 0; i < w.tokens.length; i++) { tokens.push(w.tokens[i]); skels.push(w.skels[i]); other.push(foreign); }
    }
    if (cache.size > 20000) cache.clear();
    cache.set(text, k = { key: tokens.join(' '), tokens, skels, skel: skels.join(''), other });
  }
  return k;
}
const PHRASE = 5;
const LONG = 200; // letters: longer is a story, not a name
// In the many words of a story two consonants are found as they sound or not at all: ਥੀਮ found 28 stories by "them", and ਕਾਲੂ 37
// by words that are only spelled a little like it (2 and 3 Jan 2027). Two Indian spellings keep their own rule (acrossScripts).
const tooShort = (skel, f) => skel.length < 3 && f.key.length >= LONG;
// The same consonants, when one of the two words or both are in Gurmukhi or Devanagari. Two consonants are not enough by themselves:
// ਜੋਗੀ is not "jag". Between two Indian spellings only an ending may differ (ਨਾਮੁ, ਨਾਮ); a roman one may be a letter apart.
function acrossScripts(w, qs, t, typed, row) {
  if (typed && row) return qs.length >= 3 ? distance(w, t, allowed(w.length)) <= allowed(w.length) : w.startsWith(t) && w.length - t.length === 1;
  return (typed || (row && w.length >= 3)) && (qs.length >= 3 || distance(w, t, 1) <= 1);
}
// Inside a word, but not over BaniDB's own ending for the Mahalla ("thitim5" is Thiti, Mahalla 5, and has no "theme" in it).
const inside = (t, w) => t.replace(/m\d+$/, '').includes(w);
function sure(q, f, otherScript) {
  // Words run together ("sodar" for "so dar"): only in a short name, never across the sentences of a story.
  if (q.key.length >= 4 && f.key.length < LONG && f.key.replace(/ /g, '').includes(q.key.replace(/ /g, ''))) return true;
  // The whole phrase by its sound, whichever script: the vowels people leave out or write differently do not matter once
  // enough consonants agree (ਜਿਉ ਜਾਨਹੁ ਤਿਉ ਰਾਖੁ, "jio jaano teo raakh").
  if (q.skel.length >= PHRASE && q.tokens.length > 1 && f.key.length < LONG && f.skel.includes(q.skel)) return true;
  return q.tokens.every((w, i) => {
    const last = i === q.tokens.length - 1, qs = q.skels[i], number = /^\d+$/.test(w);
    return f.tokens.some((t, j) => t === w || (!number && ((t.startsWith(w) && (w.length >= 2 || last)) || (w.length >= 3 && inside(t, w)) || (qs.length >= 2 && qs === f.skels[j] && (!tooShort(qs, f) || (otherScript && f.other[j])) && acrossScripts(w, qs, t, otherScript, f.other[j]))
      // Two roman spellings of one word: the same consonants and at most a letter or two apart ("mitar", "mitter").
      || (qs.length >= 3 && qs === f.skels[j] && distance(w, t, allowed(w.length)) <= allowed(w.length)))));
  });
}
const MIN_ROW_SCORE = 0.42;
// Text in Punjabi or Hindi that is searched only as it is written: what was typed is in that script too, and each of its
// words begins a word there. For a meaning, whose many small words would match half a list by their sound alone.
// The dot under a letter is left out as often as it is written (ਜਿੰਦਗੀ, जिंदगी), as are the two signs for a nasal sound and for
// "o" (माँ, मां; ਰੌਸ਼ਨੀ, ਰੋਸ਼ਨੀ): these are the same word.
const plainText = (s) => String(s ?? '').normalize('NFD').replace(/[\u0a3c\u093c]/g, '').replace(/\u0901/g, '\u0902').replace(/\u0a4c/g, '\u0a4b').replace(/\u094c/g, '\u094b').normalize('NFC').toLowerCase();
function asWritten(query, text) {
  if (!hasGurmukhiText(query) && !hasDevanagari(query)) return false;
  const words = plainText(query).split(/\s+/).filter(Boolean), there = plainText(text).split(/[\s,;.()|।॥-]+/);
  return words.every((w) => there.some((t) => t.startsWith(w)));
}
// writtenOf: more words of the row, searched only as written (asWritten).
// near: no row holds the words; these are only spelled like them.
function findRows(rows, query, textOf, writtenOf) {
  const q = keyOf(query);
  if (!q.key) return { rows, near: false };
  const raw = query.trim().toLowerCase(), otherScript = hasGurmukhiText(raw) || hasDevanagari(raw);
  const digits = /^[\d ]+$/.test(q.key);
  const texts = rows.map((r) => String(textOf(r) ?? ''));
  // Never less than a plain search: a row holding every word as typed is a match.
  const words = raw.split(/\s+/), plain = (t) => !digits && words.every((w) => t.includes(w));
  // Repeated letters fold into one ("zzzz" is "j"): such a stub only counts as it was typed.
  const stub = raw.length > 2 && q.key.replace(/ /g, '').length < 2;
  const found = rows.filter((r, i) => plain(texts[i].toLowerCase()) || (!stub && sure(q, cachedKey(texts[i]), otherScript)) || (!!writtenOf && asWritten(raw, writtenOf(r))));
  // Typo forgiveness starts at four letters, as it does for one word (see allowed()).
  if (found.length || digits || q.key.replace(/ /g, '').length < 4) return { rows: found, near: false };
  // In a story a word of two consonants in English letters may differ by one vowel (bhagoo, Bhago), no more: "theme" is not "them".
  const slip = (f) => q.skels.every((x, n) => !tooShort(x, f) || (!otherScript && f.tokens.some((t, j) => f.skels[j] === x && t.length === q.tokens[n].length && distance(t, q.tokens[n], 1) <= 1)));
  const near = rows.filter((r, i) => { const f = cachedKey(texts[i]); return slip(f) && matchScore(q, f) >= MIN_ROW_SCORE; });
  return { rows: near, near: near.length > 0 };
}
const filterRows = (rows, query, textOf, writtenOf) => findRows(rows, query, textOf, writtenOf).rows;

// How well a text (a recording's title, a Shabad's first line) is what was typed, 0 to 1, for putting the best first: a
// text that begins with the phrase by its sound comes before one that only holds its words somewhere.
function soundScore(query, text) {
  const q = typeof query === 'string' ? keyOf(query) : query;
  if (!q.key || !text) return 0;
  const f = cachedKey(String(text));
  let best = matchScore(q, f);
  if (q.skel.length >= 3 && q.tokens.length > 1 && f.skel.includes(q.skel) && !(/\d$/.test(q.skel) && !begins(f.skel, q.skel))) {
    const full = q.skel.length / f.skel.length;
    // Its place among the words: at the start, else after a number or a few words.
    best = Math.max(best, (f.skel.startsWith(q.skel) ? 0.9 : 0.86) + 0.05 * full);
  }
  return best;
}

// Rows that hold the word itself come before those that only sound a little like it (ਜੋਗੀ: Jogi before Joga); each part keeps its order.
const CLOSE = 0.8;
function closestFirst(rows, query, textOf) {
  const q = keyOf(query);
  const close = rows.map((r) => soundScore(q, textOf(r)) >= CLOSE);
  return close.includes(true) && close.includes(false) ? [...rows.filter((_, i) => close[i]), ...rows.filter((_, i) => !close[i])] : rows;
}

module.exports = { asWritten, closestFirst, soundScore, devanagariToGurmukhi, hasGurmukhiText, hasDevanagari, gurmukhiToRoman, fold, phonetic, skeleton, keyOf, distance, matchScore, findRows, filterRows };
