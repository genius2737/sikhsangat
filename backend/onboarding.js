// Welcome tour texts (feat_onboarding, off by default). The built-in words are backend/onboarding-texts.json (the app
// reads the same file); the dashboard's Welcome texts page saves edits per language in DATA_DIR/onboarding.json, which the
// app lays over its built-in words.
//
// Public API:  GET /api/onboarding -> { on: true, edits: { pa, hi, en } }   (404 while feat_onboarding is off)
// Admin API (dashboard sign-in):
//   GET /api/admin/onboarding -> { on, keys, defaults, edits, maxText }
//   PUT /api/admin/onboarding { lang, texts: { key: text } }  (an empty text puts the built-in words back)
const fs = require('fs');
const path = require('path');
const { readStore, writeAtomic } = require('./atomicjson');
const { NO_LOG } = require('./changelog');

const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'onboarding-texts.json'), 'utf8'));
const LANGS = ['pa', 'hi', 'en'];
const KEYS = DATA.keys.map((k) => k.key);
const MAX_TEXT = 400;
const MAX_BODY = 40_000;

const fieldError = (field, msg) => Object.assign(new Error(msg), { field });

// Plain text only: tags and angle brackets removed, control characters dropped, one line of spaces.
function plain(v) {
  return String(v).replace(/[<>]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
}

// Edits of any shape, checked: known languages and keys only, text only, not empty, not too long.
function cleanEdits(raw) {
  const out = { pa: {}, hi: {}, en: {} };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const lang of LANGS) {
    const src = raw[lang];
    if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
    for (const k of KEYS) if (typeof src[k] === 'string' && plain(src[k])) out[lang][k] = plain(src[k]).slice(0, MAX_TEXT);
  }
  return out;
}

const rowsOf = (edits) => DATA.keys.map((k) => ({ id: k.key, title: k.label, en: DATA.texts.en[k.key], pa: edits.pa[k.key] || DATA.texts.pa[k.key], hi: edits.hi[k.key] || DATA.texts.hi[k.key] }));
const LANG_NAMES = { pa: 'Punjabi', hi: 'Hindi', en: 'English' };
// changes: the dashboard's change log (backend/changelog.js), for Undo and History.
function routes({ dataDir, send, body, config, changes = NO_LOG }) {
  const file = path.join(dataDir, 'onboarding.json');
  const read = () => { try { return cleanEdits(readStore(file)); } catch { return cleanEdits(null); } };
  let edits = read();
  const save = () => { writeAtomic(file, JSON.stringify(edits, null, 1), { mode: 0o600 }); };
  const isOn = () => config().feat_onboarding === 'on';

  const changedNames = (a, b) => { const n = DATA.keys.filter((k) => (a[k.key] || '') !== (b[k.key] || '')).map((k) => `"${k.label}"`); return n.slice(0, 3).join(', ') + (n.length > 3 ? ` and ${n.length - 3} more` : '') + (n.length ? ' changed' : ''); };
  // Undo (backend/server.js undoDoc): cleanEdits puts the words back in their fixed order, so the file is as it was.
  const undoDoc = () => ({ read: () => edits, save: (v) => { const before = edits; edits = cleanEdits(v); save(); changes.note('onboarding', before, edits); } });

  // The words of the tour as rows, for the native reader's file (backend/readerpack.js), and its way back: rowsBack saves what
  // differs from the built-in words, checkRow says why a line cannot be taken.
  const readerRows = () => rowsOf(edits);
  function checkRow(r) {
    for (const l of ['pa', 'hi']) {
      if (plain(r[l]).length > MAX_TEXT) throw fieldError(l, `Keep each text under ${MAX_TEXT} characters`);
      const gone = (r.en.match(/\{\w+\}/g) || []).filter((h) => !r[l].includes(h)); if (gone.length) throw fieldError(l, `${gone.join(' and ')} must stay in the words`);
    }
    return r;
  }
  function rowsBack(rows) {
    const next = { ...edits, pa: {}, hi: {} };
    for (const r of rows) for (const l of ['pa', 'hi']) if (plain(r[l]) && plain(r[l]) !== DATA.texts[l][r.id]) next[l][r.id] = plain(r[l]);
    undoDoc().save(next);
  }

  function publicRoute(req, res, parts) {
    if (parts[2] || req.method !== 'GET') return send(res, 404, { error: 'not found' });
    if (!isOn()) return send(res, 404, { error: 'The welcome tour is turned off' });
    return send(res, 200, { on: true, edits });
  }

  async function adminRoute(req, res, parts) {
    if (parts[3]) return send(res, 404, { error: 'not found' });
    if (req.method === 'GET') return send(res, 200, { on: isOn(), keys: DATA.keys, defaults: DATA.texts, edits, maxText: MAX_TEXT }, { 'Cache-Control': 'no-store' });
    if (req.method !== 'PUT') return send(res, 404, { error: 'not found' });
    const b = await body(req, MAX_BODY);
    if (!LANGS.includes(b && b.lang)) throw fieldError('lang', 'Choose Punjabi, Hindi or English.');
    if (!b.texts || typeof b.texts !== 'object' || Array.isArray(b.texts)) throw fieldError('texts', 'The texts are missing.');
    // was: only the boxes that were changed are sent, with what stood in them. The others stay as they are now, and a text that
    // somebody else changed since the page was opened is not written over.
    const was = b.was && typeof b.was === 'object' && !Array.isArray(b.was) ? b.was : null, next = was ? { ...edits[b.lang] } : {};
    for (const k of KEYS) {
      if (!(k in b.texts)) continue;
      if (typeof b.texts[k] !== 'string') throw fieldError(k, 'Each text must be words.');
      if (plain(b.texts[k]).length > MAX_TEXT) throw fieldError(k, `Keep each text under ${MAX_TEXT} characters.`);
      const now = edits[b.lang][k] || '';
      if (was && plain(was[k]) !== now && plain(b.texts[k]) !== now) throw Object.assign(fieldError(k, `Somebody else changed "${DATA.keys.find((x) => x.key === k).label}" after you opened this page. Nothing was saved. Open the page again to see it as it is now.`), { status: 409 });
      if (was) delete next[k];
      // Same as the built-in words: kept out of the file, so a later improvement to the built-in words still shows.
      if (plain(b.texts[k]) && plain(b.texts[k]) !== DATA.texts[b.lang][k]) next[k] = plain(b.texts[k]);
    }
    const before = edits;
    edits = { ...edits, [b.lang]: next };
    save();
    changes.note('onboarding', before, edits);
    changes.say(`Welcome texts, ${LANG_NAMES[b.lang]}: ${changedNames(before[b.lang], next) || 'saved, nothing was different'}`, b.lang);
    return send(res, 200, { ok: true, edits });
  }

  return { publicRoute, adminRoute, undoDoc, edits: () => edits, readerRows, checkRow, rowsBack };
}

module.exports = { routes, rowsOf, cleanEdits, plain, LANGS, KEYS, MAX_TEXT };
