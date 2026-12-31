// Brings new starter rows to a server that already has its own content (M47, 24 December 2026: the server showed 49 Sikh
// terms while the code had 59). The five lists of the Review queue (backend/review.js ITEM_COLLECTIONS) are copied from
// src/data/seed only the first time a server starts; after that a row added to the code never arrived unless somebody ran
// `npm run seed:review`. Now each start does it, with the same record (DATA_DIR/<list>-seed.json), so both can be used.
//
//   - a new starter row is added WAITING FOR REVIEW, whatever the starter file says: no one but the owner sees it until it
//     is approved in the dashboard's Review queue;
//   - a row the list already has is never changed (the owner's edits and approvals stay), with one exception: a field that
//     is still, letter for letter, a text we shipped and have since corrected (CORRECTED below) takes the corrected text,
//     and a map point still exactly where we first put it (MOVED below) goes to the corrected place;
//   - a row the owner deleted does not come back: what was added once is in the record. On a server with no record yet, the
//     first sakhis (shipped already approved, so without a review value) count as deleted when they are missing. Any other
//     missing starter row arrives as waiting for review; deleted once more, it stays away.
// The two lists of recordings waiting for the owner's permission (PERMISSION_LISTS, 27 December 2026) come the same way: a
// new starter row is added with permission "pending", so nothing reaches the app until the owner presses Approve.
// Runs before the server answers anything (server.js). Zero dependencies; tested by backend/startersync.test.js.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { writeAtomic, writeVersion } = require('./atomicjson');
const { ITEM_COLLECTIONS } = require('./review');

const textHash = (v) => crypto.createHash('sha1').update(String(v == null ? '' : v).replace(/\r\n/g, '\n').trim()).digest('hex').slice(0, 16);

// Texts we shipped that name a Guru without "Guru" and "Ji" (M44): { list: { row: { field: hash of the shipped text } } }.
const CORRECTED = {
  sakhis: {
    s1: { body: '1271d4ac97c88f6e', bodyPa: 'd11d61b25ca2d18c', bodyHi: '098a654d7eb84476' },
    s2: { body: 'a4783d6ff3a27d6d' },
    s4: { body: 'cdf27772fe074ef7' },
    s11: { title: 'a41c02f9cb384b12', titlePa: '24bfde57e14a9128', titleHi: 'ea9821451ec78c17' },
    s15: { body: 'cf2a5bab0bf6d172', bodyPa: 'cba39a5cdc601cae', bodyHi: '5b471b27c7c7339f' },
  },
  topics: { janamsakhis: { parts: '142c6298dffbdb30', partsPa: '227da041091d1887', partsHi: 'd8c94fedfa4cfd16' } }, // it promised a book beside every sakhi
};

// One name, one spelling (30 Dec 2026): a stored text that differs from the starter text only in how a name is spelt, or in a missing "Ji", takes
// the starter text, ONCE for each row. A text the owner changed in any other way is never touched, nor a spelling chosen after that.
const SPELT = [['ਹਰਗੋਬਿੰਦ', 'ਹਰਿਗੋਬਿੰਦ'], ['ਅਮਰਦਾਸ', 'ਅਮਰ ਦਾਸ'], ['ਗੁਰੂ ਰਾਮਦਾਸ', 'ਗੁਰੂ ਰਾਮ ਦਾਸ'], ['ਤੇਗ਼', 'ਤੇਗ'], ['ਹਰਿ ਕ੍ਰਿਸ਼ਨ', 'ਹਰਿਕ੍ਰਿਸ਼ਨ'], ['ਕਨ੍ਹਈਆ', 'ਘਨੱਈਆ'], ['ਕਨ੍ਹੱਈਆ', 'ਘਨੱਈਆ'], ['ਗੱਤਕਾ', 'ਗਤਕਾ'],
  ['अमरदास', 'अमर दास'], ['गुरु रामदास', 'गुरु राम दास'], ['तेग़', 'तेग'], ['हरि कृष्ण', 'हर कृष्ण'], ['हरकृष्ण', 'हर कृष्ण'], ['हरि राय', 'हर राय'], ['ख़ालस', 'खालस'], ['फ़तेह', 'फतेह'], ['लावां', 'लावाँ'], ['खिदराना', 'खिदराणा'],
  ['ਆਨੰਦ ਕਾਰਜ', 'ਅਨੰਦ ਕਾਰਜ'], ['ਪ੍ਰਸ਼ਾਦਿ', 'ਪ੍ਰਸ਼ਾਦ'], ['ਫ਼ਤਿਹ', 'ਫ਼ਤਹਿ'], ['वाहिगुरु', 'वाहेगुरु'], ['गुरुगद्दी', 'गुरगद्दी'], ['शीश गंज', 'सीस गंज'], ['पाँच प्यार', 'पंज प्यार'], ['प्रशाद', 'प्रसाद'], ['फागुन', 'फग्गण'], ['आगे | भट्ट', 'मुखिया | भट्ट'],
  ['Panj Piare', 'Panj Pyare'], ['Ik Oankar', 'Ik Onkar'], ['Sawaiye', 'Savaiye'], ['Lavan', 'Laavan'], ['Shaikh', 'Sheikh']];
const plainNames = (v) => SPELT.reduce((s, [a, b]) => s.split(a).join(b), String(v == null ? '' : v).replace(/\r\n/g, '\n').trim()).replace(/( Dev| Sahib)? Ji\b/g, '').replace(/( ਦੇਵ| ਸਾਹਿਬ)? ਜੀ(?![\u0A00-\u0A7F])/g, '').replace(/( देव| साहिब)? जी(?![\u0900-\u097F])/g, '');
const SPELL_LISTS = ['gurus', 'sakhis', 'topics', 'personalities', 'sikh_terms', 'questions', 'guru_facts', 'pictures', 'historic_gurdwaras', 'journeys'];

// Punjabi and Hindi texts added to rows a server already has (26 Dec 2026, Sikh History in three languages): filled in ONCE,
// only where the stored row has nothing in that field. A text the owner wrote, or cleared on purpose later, is never touched, and a row whose
// English the owner changed gets none: the Punjabi and Hindi say what the English said before.
const FILL_ONCE = {
  personalities: ['summaryPa', 'summaryHi', 'bodyPa', 'bodyHi'],
  historic_gurdwaras: ['historyPa', 'historyHi'],
  gurus: ['essencePa', 'essenceHi', 'summaryPa', 'summaryHi', 'teachingsPa', 'teachingsHi'], // not a Review list: only these fields are filled, no row is ever added
  names: ['meaningPa', 'meaningHi'], // baby names (31 Dec 2026): the same; new names come only by `npm run seed:names`
};

// Map points we shipped in the wrong place (26 Dec 2026: Muktsar was 20 km off, others stood on the middle of the town).
// { list: { row: [latitude, longitude, the "Map point:" line of its sources] } }, all as first shipped. A row takes the new
// point only while both numbers are still the shipped ones, so a point the owner set is never moved. The source line
// changes with the point, and only where it still reads as shipped; the rest of the sources stay.
const townLine = (town) => `Map point: the town of ${town} (OpenStreetMap), not the gurdwara itself; owner to check`;
const MOVED = {
  historic_gurdwaras: {
    'hg-patna': [25.5929, 85.2295, 'Map point: Gurdwara Bal Leela Sahib nearby in old Patna (OpenStreetMap); owner to check'],
    'hg-fatehgarh-sahib': [30.6634, 76.3803, townLine('Fatehgarh Sahib')],
    'hg-chamkaur-sahib': [30.8972, 76.4116, townLine('Chamkaur Sahib')],
    'hg-goindwal-sahib': [31.3655, 75.1406, townLine('Goindwal Sahib')],
    'hg-khadur-sahib': [31.4242, 75.0982, townLine('Khadur Sahib')],
    'hg-ber-sahib': [31.2145, 75.1948, townLine('Sultanpur Lodhi')],
    'hg-kiratpur-sahib': [31.1866, 76.5676, townLine('Kiratpur Sahib')],
    'hg-baba-bakala': [31.5547, 75.2659, townLine('Baba Bakala')],
    'hg-muktsar': [30.2867, 74.5262, townLine('Sri Muktsar Sahib')],
    'hg-rori-sahib': [32.0420, 74.2601, townLine('Eminabad')],
    'hg-sacha-sauda': [31.7494, 73.8001, 'Map point: the place named Sacha Sauda on OpenStreetMap; owner to check'],
  },
};
// Links to recordings (backend/paathaudio.js, backend/granthaudio.js): not in the Review queue, their Approve is on the list itself.
// names-seed.json is the record of backend/scripts/seed-names.js, which reads it as a list of ids, so this record has its own file.
const RECORD_FILE = { names: 'names-filled.json' };
const PERMISSION_LISTS = ['bani_audio', 'granth_audio'];
const pointLine = (v) => String(v == null ? '' : v).split(/\r?\n/).find((l) => l.startsWith('Map point:')) || '';
const num = (v) => (String(v == null ? '' : v).trim() ? Number(v) : NaN);
// Changes the row in place; true when the point moved.
function movePoint(row, s, was) {
  if (num(row.lat) !== was[0] || num(row.lon) !== was[1] || (num(s.lat) === was[0] && num(s.lon) === was[1])) return false;
  row.lat = s.lat; row.lon = s.lon;
  const line = pointLine(s.sources);
  if (line && row.sources) row.sources = String(row.sources).split(/\r?\n/).map((l) => (l.trim() === was[2] ? line : l)).join('\n');
  return true;
}

// Pure. stored: the server's rows; seed: the starter rows; applied: { id: true } from earlier runs, or null for none.
function mergeStarters(stored, seed, applied, corrected = {}, fillOnce = [], addNew = true, moved = {}, waiting = { review: 'needs review' }, spell = false) {
  const rows = (Array.isArray(stored) ? stored : []).map((r) => (r && typeof r === 'object' ? { ...r } : r));
  const done = { ...(applied || {}) };
  const at = new Map(rows.map((r, i) => [r && String(r.id), i]));
  let added = 0, fixed = 0;
  const fillAll = (row, s) => { for (const k of fillOnce) { const mark = `${s.id}#${k}`; if (!done[mark]) { done[mark] = true; if (s[k] && !String(row[k] == null ? '' : row[k]).trim() && textHash(row[k.slice(0, -2)]) === textHash(s[k.slice(0, -2)])) { row[k] = s[k]; fixed++; } } } };
  for (const s of Array.isArray(seed) ? seed : []) {
    if (!s || !s.id) continue;
    const i = at.get(String(s.id));
    if (i !== undefined) {
      if (spell && !done[`${s.id}#names`]) { done[`${s.id}#names`] = true; for (const k of Object.keys(s)) if (typeof s[k] === 'string' && rows[i] && rows[i][k] && rows[i][k] !== s[k] && plainNames(rows[i][k]) === plainNames(s[k])) { rows[i][k] = s[k]; fixed++; } }
      fillAll(rows[i], s);
      for (const [k, h] of Object.entries(corrected[s.id] || {})) {
        if (s[k] && rows[i][k] !== s[k] && textHash(rows[i][k]) === h) { rows[i][k] = s[k]; fixed++; }
      }
      if (moved[s.id] && rows[i] && movePoint(rows[i], s, moved[s.id])) fixed++;
    } else if (addNew && !done[s.id] && (applied || s.review || waiting.permission)) {
      rows.push({ ...s, ...waiting });
      added++;
    }
    done[s.id] = true;
  }
  return { rows, added, fixed, applied: done };
}

function readJson(f, d) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } }

// Returns { list: { added, fixed } } for the lists that changed. A list with a damaged file is left alone.
function syncStarters(dataDir, seedDir) {
  const report = {};
  for (const list of [...ITEM_COLLECTIONS, ...Object.keys(FILL_ONCE).filter((l) => !ITEM_COLLECTIONS.includes(l)), ...PERMISSION_LISTS]) {
    const permission = PERMISSION_LISTS.includes(list);
    try {
      const seed = readJson(path.join(seedDir, `${list}.json`), null);
      if (!Array.isArray(seed)) continue;
      const file = path.join(dataDir, `${list}.json`), recFile = path.join(dataDir, RECORD_FILE[list] || `${list}-seed.json`);
      const rec = readJson(recFile, null);
      const before = rec && rec.applied && typeof rec.applied === 'object' ? rec.applied : null;
      const stored = readJson(file, null);
      // Not stored yet: the server copies the whole starter file when the list is first read, so every row is on record now.
      const r = stored === null ? { added: 0, fixed: 0, applied: { ...(before || {}), ...Object.fromEntries(seed.filter((s) => s && s.id).map((s) => [s.id, true])) } }
        : Array.isArray(stored) ? mergeStarters(stored, seed, before, CORRECTED[list], FILL_ONCE[list] || [], permission || ITEM_COLLECTIONS.includes(list), MOVED[list], permission ? { permission: 'pending' } : undefined, SPELL_LISTS.includes(list)) : null;
      if (!r) continue;
      if (r.added || r.fixed) { writeAtomic(file, JSON.stringify(r.rows, null, 2)); writeVersion(dataDir); report[list] = { added: r.added, fixed: r.fixed }; }
      if (!before || Object.keys(r.applied).some((id) => !before[id])) writeAtomic(recFile, JSON.stringify({ applied: r.applied, updatedAt: new Date().toISOString() }));
    } catch (e) { console.error(`Starter rows of ${list} not checked:`, e.code || e.message); }
  }
  return report;
}

module.exports = { syncStarters, mergeStarters, textHash, CORRECTED, FILL_ONCE, MOVED, PERMISSION_LISTS };
