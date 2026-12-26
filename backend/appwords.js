// App words (dashboard): the owner's own wording of any word the app shows, in English, Punjabi and Hindi, the names of the
// Granths and the banis among them. Zero dependencies; used by server.js, tested by appwords.test.js.
//
// The list of words is backend/app-words.json, made from the app's code by scripts/words/list.mjs with the same rules as the
// app's build (babel/appWords.js), so a word added later is here by itself. The owner's changes are apart from it, in
// DATA_DIR/word-edits.json: { format, words: { "<key>": { en?, pa?, hi? } } }, only the words that were changed. A key is the
// app's own English, `bani:<BaniDB number>`, or `~<Punjabi or Hindi>` for a line the code writes in no English.
// What a word may be: plain text, with every {place} the app fills in kept, or the number or name would be missing.
// Names and labels only: Gurbani and its meanings come from BaniDB and are not in the list.
const fs = require('fs');
const path = require('path');
const { readStore, writeAtomic } = require('./atomicjson');

const FORMAT = 'sangat-saathi-app-words', LANGS = ['en', 'pa', 'hi'];
const NAME = { en: 'English', pa: 'Punjabi', hi: 'Hindi' };
const LIMIT = { changed: 4000, longest: 1500 };
const GURMUKHI = /[ਅ-ੴ]/, DEVANAGARI = /[ऄ-ह]/;
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const fault = (field, message, status = 400) => Object.assign(new Error(message), { field, status });
const holesOf = (s) => [...new Set(String(s).match(/\{\w+\}/g) || [])].sort();
const maxOf = (original) => Math.min(LIMIT.longest, Math.max(120, String(original || '').length * 2 + 60));
const keyOf = (r) => (r.id ? `bani:${r.id}` : r.en || `~${r.pa || r.hi}`);

// Whatever is on the disk, only the known shape is kept.
function clean(raw) {
  const words = {};
  if (isObj(raw) && isObj(raw.words)) for (const [key, x] of Object.entries(raw.words)) {
    if (!key || key.length > LIMIT.longest || !isObj(x)) continue;
    const own = {};
    for (const l of LANGS) if (typeof x[l] === 'string' && x[l] && x[l].length <= LIMIT.longest) own[l] = x[l];
    if (Object.keys(own).length) words[key] = own;
  }
  return { format: FORMAT, words };
}

// One word as it was typed, against the app's own (`original`; `like`: the language whose {places} it must keep).
function cleanWord(lang, value, original, like) {
  const t = String(value == null ? '' : value).normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u2028\u2029\ufeff]/g, ' ')
    .split('\n').map((x) => x.replace(/ +/g, ' ').trim()).join(/\n/.test(original || like) ? '\n' : ' ').trim();
  if (!t || t === original) return '';
  const max = maxOf(original || like);
  if (t.length > max) throw fault(lang, `The ${NAME[lang]} words are too long for this place: at most ${max} characters, and this has ${t.length}.`);
  if (/<\s*\/?\s*[a-z]|<!/i.test(t)) throw fault(lang, `The ${NAME[lang]} words must be plain text, without < and a tag after it.`);
  if (lang === 'pa' && DEVANAGARI.test(t) && !GURMUKHI.test(t)) throw fault(lang, 'This is written in Hindi letters. Punjabi is written in Gurmukhi.');
  if (lang === 'hi' && GURMUKHI.test(t) && !DEVANAGARI.test(t)) throw fault(lang, 'This is written in Gurmukhi. Hindi is written in Devanagari.');
  const need = holesOf(original || like), have = holesOf(t), gone = need.filter((h) => !have.includes(h)), extra = have.filter((h) => !need.includes(h));
  if (gone.length) throw fault(lang, `${gone.join(' and ')} ${gone.length > 1 ? 'are' : 'is'} missing from the ${NAME[lang]} words. The app puts a number or a name there, so keep ${gone.length > 1 ? 'them' : 'it'} as written.`);
  if (extra.length) throw fault(lang, `The app has nothing to put at ${extra.join(' and ')} in the ${NAME[lang]} words.${need.length ? ` It knows only ${need.join(', ')} here.` : ' Take the { } out.'}`);
  return t;
}

function create(dataDir, { onChange = () => {}, note = () => {}, listFile = path.join(__dirname, 'app-words.json') } = {}) {
  const file = path.join(dataDir, 'word-edits.json');
  let list = null; // { rows, by: Map(key -> row), taken: Map(name of a word that is a bani's -> its key) }
  function words() {
    if (list) return list;
    let rows = [];
    try { rows = JSON.parse(fs.readFileSync(listFile, 'utf8')); } catch (e) { console.error('The list of app words could not be read, so only the changed words are shown:', e.message); }
    list = { rows, by: new Map(rows.map((r) => [keyOf(r), r])) };
    return list;
  }
  // A damaged file is never written over: reading it fails with a clear word, and the app keeps its own words meanwhile.
  function read() {
    try { const v = readStore(file); if (isObj(v) && isObj(v.words)) return clean(v); } catch (e) { if (e.code === 'ENOENT') return clean({}); if (!(e instanceof SyntaxError)) throw e; }
    throw fault('', 'word-edits.json on the server is damaged. It was left as it is, and nothing was saved. Put a backup of it back, or remove it to start again.', 500);
  }
  function save(next) {
    const now = clean(next);
    note(read(), now);
    writeAtomic(file, JSON.stringify(now, null, 1));
    onChange();
  }
  const originals = (r, l) => (r ? [r[l], ...((r.also && r.also[l]) || [])].filter(Boolean) : []);
  // Where a language cannot be changed: a line put together in the code that has no words in that language.
  const fixed = (r) => (r && !r.id && (r.v || !r.en) ? LANGS.filter((l) => !r[l]) : []);
  const stampOf = (own) => (own ? LANGS.map((l) => own[l] || '').join('\u0001') : '');
  const item = (key, r, own) => ({ key, bani: r && r.id ? r.id : undefined, gone: r ? undefined : true, en: r ? r.en : key.replace(/^~/, ''), pa: r ? r.pa : '', hi: r ? r.hi : '', in: r ? r.in : [], also: r && r.also, own: own || {}, fixed: fixed(r), was: stampOf(own), max: Object.fromEntries(LANGS.map((l) => [l, maxOf(r ? r[l] || r.en || r.pa || r.hi : key)])) });

  // One word put into `all` (the changed words, a copy): { key, row, what: the languages that became different, name }.
  function put(all, b) {
    const key = String((b && b.key) || ''), r = words().by.get(key), before = all[key];
    if (!r && !before) throw fault('key', 'The app has no such word.', 404);
    if (typeof b.was === 'string' && b.was !== stampOf(before)) throw Object.assign(fault('', 'Somebody else changed this word after you opened it. Nothing was saved.', 409), { item: item(key, r, before) });
    const next = { ...before }, no = fixed(r);
    for (const l of LANGS) {
      if (typeof b[l] !== 'string') continue;
      const t = cleanWord(l, b[l], r ? r[l] : '', r ? r.en || r.pa || r.hi : key);
      if (t && no.includes(l)) throw fault(l, `The app has no ${NAME[l]} words in this place, so they cannot be changed.`);
      if (t && !r) throw fault('key', 'The app does not use this word any more, so it can only go back to the original.');
      if (t) next[l] = t; else delete next[l];
    }
    if (Object.keys(next).length) all[key] = next; else delete all[key];
    return { key, row: r, what: LANGS.filter((l) => (next[l] || '') !== ((before || {})[l] || '')), name: r ? r.en || r.pa || r.hi : key };
  }

  return {
    read, save, item: (key) => item(key, words().by.get(key), read().words[key]),
    changed: () => Object.keys(read().words).length,
    // The changed words only, as the app reads them (src/words/own.ts): k by the app's own English, v by a made line's own
    // text. undefined when nothing is changed, so the content is then exactly as before.
    publicWords() {
      const own = read().words, { by } = words(), k = {}, v = {};
      for (const [key, x] of Object.entries(own)) {
        const r = by.get(key);
        if (!key.startsWith('~')) k[key] = x;
        if (r && r.same) for (const name of r.same) if (!own[name]) k[name] = x;
        if (r && (r.v || key.startsWith('~'))) for (const l of LANGS) if (x[l]) for (const t of [...originals(r, l), ...(l === 'en' && r.same ? r.same : [])]) v[t] = x[l];
      }
      return Object.keys(own).length ? { k, v } : undefined;
    },
    // { key, was, en?, pa?, hi? }: a language left out is kept; '' or the app's own word goes back to the original.
    // was: the item's `was` when it was opened; when it is another now, somebody else changed it and nothing is saved.
    change(b) {
      const now = read(), all = { ...now.words }, r = put(all, b);
      if (Object.keys(all).length > LIMIT.changed) throw fault('key', `At most ${LIMIT.changed} words can be changed.`);
      if (r.what.length) save({ words: all });
      return { item: item(r.key, r.row, all[r.key]), changed: Object.keys(all).length, what: r.what, name: r.name };
    },
    // Many words at once, with one save (backend/readerpack.js). Nothing is saved when one of them throws.
    changeMany(list) {
      const all = { ...read().words };
      let n = 0; for (const b of list) if (put(all, b).what.length) n++;
      if (Object.keys(all).length > LIMIT.changed) throw fault('key', `At most ${LIMIT.changed} words can be changed.`);
      if (n) save({ words: all });
      return n;
    },
    // Every word with the owner's own beside it, for the file a native reader gets.
    rows: () => { const own = read().words; return words().rows.map((r) => ({ ...item(keyOf(r), r, own[keyOf(r)]) })); },
    // What would be kept of one word, or the reason it is refused; nothing is saved.
    try: (b) => put({ ...read().words }, b).what.length,
    // One page of the list. tree: the names given in App structure, by bani number and by the app's own English name.
    page({ q = '', area = '', only = false, offset = 0, limit = 50, tree = {} } = {}) {
      const own = read().words, { rows, by } = words();
      const all = [...rows.map((r) => [keyOf(r), r]), ...Object.keys(own).filter((key) => !by.has(key)).map((key) => [key, undefined])];
      const fold = (s) => String(s || '').normalize('NFC').toLowerCase(), asked = fold(q).trim(), parts = asked.split(/\s+/).filter(Boolean);
      const areas = new Map();
      for (const r of rows) for (const a of r.in) areas.set(a, (areas.get(a) || 0) + 1);
      const hits = [];
      for (const [key, r] of all) {
        const x = own[key];
        if ((only && !x) || (area && !(r ? r.in : []).includes(area))) continue;
        if (!parts.length) { hits.push([0, key, r, x]); continue; }
        const texts = [...LANGS.flatMap((l) => [...originals(r, l), x && x[l]]), r ? '' : key].filter(Boolean).map(fold);
        const hay = texts.join('\n');
        if (!parts.every((w) => hay.includes(w))) continue;
        hits.push([texts.includes(asked) ? 0 : texts.some((t) => t.startsWith(asked)) ? 1 : 2, key, r, x]);
      }
      if (parts.length) hits.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length);
      const items = hits.slice(offset, offset + limit).map(([, key, r, x]) => { const s = tree[key]; return s ? { ...item(key, r, x), tree: s } : item(key, r, x); });
      return { total: hits.length, all: rows.length, changed: Object.keys(own).length, offset, limit, areas: [...areas].map(([name, n]) => ({ name, n })), items };
    },
  };
}

module.exports = { create, clean, cleanWord, holesOf, keyOf, FORMAT, LANGS, LIMIT };
