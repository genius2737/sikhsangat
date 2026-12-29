// Granth audio (feat_paath_audio): recordings of the parts of the Granths that Paath audio cannot hold, because they are not one
// of BaniDB's banis: Bhai Gurdas Ji's Vaaran, the Vaar of Bhai Gurdas Singh Ji, Bhai Nand Lal Ji, the Rehatname and the pages
// of Dasam Bani. Also a few banis whose recording has a name the Paath audio list does not take.
//
// The same promises as Paath audio (backend/paathaudio.js): a row is only a link, never a copy; it plays in the source's own
// player or straight from the source's address; only rows the owner approved reach the app; every starter row is pending.
//
// What a row is a recording OF is said by its `place`, never guessed from its title: "B:5" is Vaar 5, "B:2-3" two Vaaran,
// "D:115-126" pages of Dasam Bani, "S:1-28", "N:30000" and "R:31080-31090" BaniDB's shabad numbers, "bani:13" a bani. Several
// places are written with a comma between them. The app reads the same words in src/readaudio/granth.ts.
// Zero dependencies. Used by server.js; tested by backend/granthaudio.test.js.
const paath = require('./paathaudio');

const LANGUAGES = ['pa', 'fa', 'hi', 'en'];
const KINDS = ['paath', 'sung', 'santhya'];
const COVERS = ['whole', 'part', 'not checked'];
// The numbers each source has (src/sources/logic.ts PAGES and SHABAD_RUNS; N and R by BaniDB's shabad number). Sri Guru Granth
// Sahib is not one of them: its Angs have the Sehaj Paath, and the reading page of an Ang does not ask this list.
const SOURCES = { D: [1, 1428], B: [0, 40], S: [1, 28], N: [30000, 32999], R: [31000, 43999], bani: [1, 999] };

const NOTICE = 'Recordings of the Vaaran, Dasam Bani, Bhai Nand Lal Ji and the Rehatname. Links only: nothing is uploaded, downloaded or copied. A row stays "pending" (not shown in the app) until you have listened and have the permission; then press Approve. "Why it is this text" says what to listen for.';

// "B:2-3, bani:13" -> { places: [{ src, from, to }] } or { error }.
function parsePlace(v) {
  const parts = String(v == null ? '' : v).split(',').map((x) => x.trim()).filter(Boolean);
  if (!parts.length) return { error: 'Say what it is a recording of, e.g. B:5 for Vaar 5' };
  const places = [];
  for (const p of parts) {
    const m = /^([A-Za-z]+):(\d{1,5})(?:-(\d{1,5}))?$/.exec(p);
    const lim = m && Object.prototype.hasOwnProperty.call(SOURCES, m[1]) ? SOURCES[m[1]] : null;
    if (!lim) return { error: `"${p}" is not a place: use B:5, B:2-3, S:1-28, D:115-126, N:30000, R:31080-31090 or "bani:13"` };
    const from = Number(m[2]), to = m[3] === undefined ? from : Number(m[3]);
    if (from < lim[0] || to > lim[1] || to < from) return { error: `"${p}": ${m[1]} goes from ${lim[0]} to ${lim[1]}, the smaller number first` };
    places.push({ src: m[1], from, to });
  }
  return { places };
}

// https only, and written as the app can open it: a pasted address with a space in it would be approved and then never show.
const checkUrl = (v) => paath.checkUrl(v) || (/\s/.test(v) ? 'The link has a space in it. Copy it again from the address bar.' : '');

const FIELDS = [
  { key: 'title', label: 'Title shown in the app', type: 'text', required: true },
  { key: 'place', label: 'What it is a recording of', type: 'text', required: true, check: (v) => parsePlace(v).error || '',
    hint: 'B:5 Vaar 5 of Bhai Gurdas Ji (B:2-3 two Vaaran in one recording), S:1-28 the Vaar of Bhai Gurdas Singh Ji, D:115-126 pages of Dasam Bani, N:30000 or R:31080-31090 BaniDB\'s shabad numbers, "bani:13" a bani. A comma between several.' },
  { key: 'artist', label: 'Reader, ragi or jatha', type: 'text', required: true },
  { key: 'set', label: 'Set (rows that belong together)', type: 'text', hint: 'e.g. "Vaaran 1 to 40: S. Manjit Singh". Only the dashboard shows it: filter by it to see one voice.' },
  { key: 'kind', label: 'Kind', type: 'select', options: KINDS, required: true, default: 'paath', hint: 'paath: read. sung: kirtan. santhya: teaching, with repetition. The app says so when it is not paath.' },
  { key: 'covers', label: 'How much of the text', type: 'select', options: COVERS, required: true, default: 'not checked', hint: 'whole: by its title and length. part: only some of it, and the app says so. not checked: listen to the end first.' },
  { key: 'length', label: 'Length', type: 'text', check: (v) => (!v || Number.isFinite(paath.seconds(v)) ? '' : 'Write it as 7:35 or 1:02:03'), hint: 'As the source gives it, e.g. 26:06.' },
  { key: 'language', label: 'Language of the recording (pa Punjabi, fa Persian, hi Hindi, en English)', type: 'select', options: LANGUAGES, required: true, default: 'pa' },
  { key: 'url', label: 'Link: the source\'s own page, video or audio address', type: 'url', required: true, check: checkUrl, hint: 'A YouTube video plays in YouTube\'s own player, an audio address straight from its site. Never a copy.' },
  { key: 'credit', label: 'Credit shown in the app', type: 'text', required: true, hint: 'e.g. "Gurmat Veechar" or "YouTube: Jatha Har Sangat".' },
  { key: 'matchNote', label: 'Why it is this text, and what to listen for (dashboard only)', type: 'textarea' },
  { key: 'permission', label: 'Permission', type: 'select', options: paath.PERMISSIONS, default: 'pending', hint: 'pending: not shown in the app. approved: you have listened and have the permission.' },
  { key: 'permissionNote', label: 'Permission note (who, when, how; dashboard only)', type: 'textarea' },
];

// What the app may see: approved rows with a place it can read, without the owner's notes and the set's name.
function publicView(rows) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.permission === 'approved' && r.title && !parsePlace(r.place).error && !checkUrl(String(r.url || '')))
    .map(({ id, title, place, artist, language, kind, covers, length, url, credit }) => ({ id, title, place, artist, language, kind, covers, length: length || '', url, credit }));
}

// The dashboard's "Approve these": the same change its Approve button makes, for many rows in one save (so one Undo).
// Pure: { rows, changed } or { error }. A row whose place or link the app could not use is refused, not skipped.
function setPermission(rows, ids, permission, view = publicView) {
  if (!paath.PERMISSIONS.includes(permission)) return { error: 'Permission is pending or approved' };
  if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length) return { error: 'Say which rows, each once' };
  const want = new Set(ids);
  if (rows.filter((r) => want.has(r.id)).length !== want.size) return { error: 'The list has changed since this page was opened. Open it again, then try once more.' };
  const bad = permission === 'approved' ? rows.find((r) => want.has(r.id) && !view([{ ...r, permission }]).length) : null;
  if (bad) return { error: `"${bad.title}" cannot be shown yet: check its place and its link` };
  let changed = 0;
  const out = rows.map((r) => { if (!want.has(r.id) || r.permission === permission) return r; changed++; return { ...r, permission }; });
  return { rows: out, changed };
}

module.exports = { setPermission, FIELDS, NOTICE, LANGUAGES, KINDS, COVERS, SOURCES, parsePlace, checkUrl, publicView };
