// Radio stations and Kirtan library (the two Listen lists in the dashboard): their fields, what the app may read, the
// starter lists' checks and the idempotent seed (npm run seed:radio, npm run seed:kirtan). Zero dependencies.
//
// The starter rows are links to each source's own page or official player (SikhNet radio, SGPC, Amritvela Trust), with
// the source credited. We are a mediator: no audio is downloaded, stored, copied or proxied by our server. Every row
// says "owner to ask" in its permission note until the owner has written permission. See docs/LISTEN-SOURCES.md.

const STATUS = ['shown', 'needs review', 'hidden'];
const OPENS = ['official page', 'in-app player'];
const RADIO_KINDS = ['SikhNet channel', 'Live Gurdwara channel', 'Official Gurbani radio', 'Amritvela', 'Other'];
const KIRTAN_KINDS = ['Official live kirtan', 'Official kirtan archive', 'Recording', 'Other'];
const OWNER_TO_ASK = 'owner to ask';

const LICENSE_HINT = 'Only licensed audio may be added. Note who gave permission and how (e.g. "Written permission from the station, 2026-10"). Never copy streams or files from other apps.';
const STATUS_HINT = 'shown: the app lists it. needs review: kept here but left out of the app (a link that failed its check is set to this; it is never deleted). hidden: left out of the app.';
const OPENS_HINT = 'official page: the app opens the source\'s own page or player in the browser (nothing plays inside our app). in-app player: only for a direct stream you have written permission to play. Blank means in-app player, as before.';
const CHECK_HINT = 'Filled by npm run check:listen-links (a plain HTTP request). Not shown in the app.';
const gurmukhi = (v) => (/[਀-੿]/.test(v) && !/[A-Za-z]/.test(v) ? '' : 'Write the Gurmukhi name in Gurmukhi (no English letters)');

const COMMON = [
  { key: 'opens', label: 'Opens', type: 'select', options: OPENS, hint: OPENS_HINT },
  { key: 'credit', label: 'Credit to the source (shown in the app)', type: 'text' },
  { key: 'status', label: 'Status', type: 'select', options: STATUS, hint: STATUS_HINT },
  { key: 'license', label: 'License: where the permission came from (only licensed audio may be added)', type: 'text', hint: LICENSE_HINT },
  { key: 'checked', label: 'Link check: last result', type: 'text', hint: CHECK_HINT },
  { key: 'checkedOn', label: 'Link check: date (YYYY-MM-DD)', type: 'text', hint: CHECK_HINT },
];

const RADIO_FIELDS = [
  { key: 'name', label: 'Station name', type: 'text', required: true },
  { key: 'name_gurmukhi', label: 'Name in Gurmukhi (where it exists)', type: 'text', check: gurmukhi },
  { key: 'kind', label: 'Kind (the Radio screen groups stations by it)', type: 'select', options: RADIO_KINDS },
  { key: 'url', label: 'Official page or stream URL (a stream must be licensed to you)', type: 'url', required: true },
  { key: 'note', label: 'Note (e.g. the place)', type: 'text' },
  ...COMMON,
];

const KIRTAN_FIELDS = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'title_gurmukhi', label: 'Title in Gurmukhi (where it exists)', type: 'text', check: gurmukhi },
  { key: 'kind', label: 'Kind', type: 'select', options: KIRTAN_KINDS },
  { key: 'theme', label: 'Theme', type: 'text' },
  { key: 'artist', label: 'Artist', type: 'text' },
  { key: 'url', label: 'Official page or audio URL (audio must be licensed to you)', type: 'url', required: true },
  ...COMMON,
];

const s = (v) => (v == null ? '' : String(v)).trim();
// What the app may read: every row except those marked hidden or needs review (rows with no status are shown, as before).
const isShown = (r) => !!r && !['hidden', 'needs review'].includes(s(r.status));
// The link check and the status are for the dashboard. A row that opens the official page shows its credit, so its
// permission note stays in the dashboard too, and its empty fields are left out (licensed streams keep every field:
// the player shows the licence). This keeps /api/content small (it must stay under 150 KB, see backend/test.js).
const DASHBOARD_ONLY = ['status', 'checked', 'checkedOn'];
function publicRow(r) {
  const page = s(r.opens) === 'official page';
  const out = {};
  for (const [k, v] of Object.entries(r)) {
    if (DASHBOARD_ONLY.includes(k) || (page && (k === 'license' || v == null || v === ''))) continue;
    out[k] = v;
  }
  return out;
}
const publicView = (rows) => (Array.isArray(rows) ? rows.filter(isShown).map(publicRow) : []);

// Same station or recording: the same link (ignoring the scheme, "www.", case and a trailing slash) or the same name.
const urlKey = (u) => s(u).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/#?]+$/, '');
const nameKey = (n) => s(n).toLowerCase().normalize('NFC').replace(/[^a-z0-9਀-੿]+/g, '');
const titleOf = (r) => s(r && (r.name != null ? r.name : r.title));

// What the owner can change. The link check's two fields are left out, so re-checking a link never counts as an edit.
const NOT_FINGERPRINTED = new Set(['id', 'checked', 'checkedOn']);
function fingerprint(r) {
  const o = {};
  for (const k of Object.keys(r || {}).sort()) if (!NOT_FINGERPRINTED.has(k) && s(r[k])) o[k] = s(r[k]);
  return JSON.stringify(o);
}

// stored: the dashboard's rows; seed: the starter rows; applied: { id: fingerprint } from the last run.
//   - a stored row the seed wrote and nobody touched since is refreshed when the starter row changed;
//   - a row the owner edited (or added by hand under the same id) is never changed;
//   - a row the seed added once and the owner deleted is not added back;
//   - a starter row whose link or name the owner already has is skipped (no duplicates);
//   - stored rows keep their order (the owner's order); new rows go at the end.
// Returns { rows, added, updated, kept, applied }. The inputs are not changed.
function mergeSeed(stored, seed, applied = {}) {
  const done = { ...(applied && typeof applied === 'object' && !Array.isArray(applied) ? applied : {}) };
  const rows = Array.isArray(stored) ? stored.slice() : [];
  const index = new Map(rows.map((r, i) => [s(r && r.id), i]));
  const urls = new Set(rows.map((r) => urlKey(r && r.url)).filter(Boolean));
  const names = new Set(rows.map((r) => nameKey(titleOf(r))).filter(Boolean));
  let added = 0, updated = 0, kept = 0;
  for (const row of Array.isArray(seed) ? seed : []) {
    if (!row || !row.id || !titleOf(row) || !row.url) continue;
    const fp = fingerprint(row);
    const at = index.get(row.id);
    if (at !== undefined) {
      const mine = done[row.id];
      const now = fingerprint(rows[at]);
      if (!mine && now === fp) { done[row.id] = fp; if (sameCheck(rows[at], row)) continue; rows[at] = { ...rows[at], checked: row.checked, checkedOn: row.checkedOn }; updated++; continue; } // copied on first start
      if (mine && now === mine) {
        if (mine !== fp || !sameCheck(rows[at], row)) { rows[at] = { ...row }; updated++; }
        done[row.id] = fp;
      } else kept++;
      continue;
    }
    if (done[row.id]) { kept++; continue; }
    if (urls.has(urlKey(row.url)) || names.has(nameKey(titleOf(row)))) { kept++; done[row.id] = fp; continue; }
    rows.push({ ...row });
    index.set(row.id, rows.length - 1); urls.add(urlKey(row.url)); names.add(nameKey(titleOf(row)));
    done[row.id] = fp;
    added++;
  }
  return { rows, added, updated, kept, applied: done };
}
const sameCheck = (a, b) => s(a.checked) === s(b.checked) && s(a.checkedOn) === s(b.checkedOn);

// Problems in a starter list (the seed script refuses to run with any; the tests check the shipped files).
function problems(rows, which) {
  const fields = which === 'radio' ? RADIO_FIELDS : KIRTAN_FIELDS;
  const out = [], ids = new Set(), urls = new Map(), names = new Map();
  for (const r of Array.isArray(rows) ? rows : [null]) {
    if (!r || typeof r !== 'object') { out.push('a row is not an object'); continue; }
    const who = `${r.id} ${titleOf(r)}`;
    if (!/^[a-z0-9-]+$/.test(s(r.id))) out.push(`${who}: id must be lower-case letters, digits and dashes`);
    if (ids.has(r.id)) out.push(`${who}: duplicate id`);
    ids.add(r.id);
    for (const f of fields) {
      const v = s(r[f.key]);
      if (f.required && !v) out.push(`${who}: no ${f.key}`);
      if (f.type === 'url' && v && !/^https:\/\//.test(v)) out.push(`${who}: ${f.key} must be an https link`);
      if (f.type === 'select' && v && !f.options.includes(v)) out.push(`${who}: ${f.key} "${v}" is not one of ${f.options.join(', ')}`);
      if (f.check && v && f.check(v)) out.push(`${who}: ${f.check(v)}`);
    }
    for (const k of Object.keys(r)) if (k !== 'id' && !fields.some((f) => f.key === k)) out.push(`${who}: unknown field ${k}`);
    if (r.opens !== 'official page') out.push(`${who}: starter rows open the official page only`);
    if (r.license !== OWNER_TO_ASK) out.push(`${who}: the permission note must say "${OWNER_TO_ASK}"`);
    for (const k of ['kind', 'credit', 'status', 'checked', 'checkedOn']) if (!s(r[k])) out.push(`${who}: no ${k}`);
    if (r.checkedOn && !/^\d{4}-\d{2}-\d{2}$/.test(r.checkedOn)) out.push(`${who}: checkedOn must be YYYY-MM-DD`);
    if (/\.(mp3|m4a|aac|ogg|opus|wav|m3u8?|pls)(\?|$)/i.test(s(r.url))) out.push(`${who}: a starter row links a page, never an audio file or stream`);
    const u = urlKey(r.url), n = nameKey(titleOf(r));
    if (urls.has(u)) out.push(`${who}: same link as ${urls.get(u)}`);
    if (names.has(n)) out.push(`${who}: same name as ${names.get(n)}`);
    urls.set(u, who); names.set(n, who);
  }
  return out;
}

// The link check: dead means no answer, or an HTTP status of 400 or more. Returns the row with checked and checkedOn
// filled; a dead link is set to "needs review" (never deleted), a live one is left at the status it had.
function applyCheck(row, result, day) {
  const dead = !result.status || result.status >= 400;
  const checked = result.status ? `HTTP ${result.status}${dead ? ' (dead)' : ''}` : `no answer (${s(result.error) || 'error'})`;
  return { ...row, checked, checkedOn: day, ...(dead ? { status: 'needs review' } : {}) };
}

module.exports = { STATUS, OPENS, RADIO_KINDS, KIRTAN_KINDS, OWNER_TO_ASK, RADIO_FIELDS, KIRTAN_FIELDS, isShown, publicView, urlKey, nameKey, fingerprint, mergeSeed, problems, applyCheck };
