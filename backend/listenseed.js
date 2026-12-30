// Radio stations and Kirtan library (the two Listen lists in the dashboard): their fields, what the app may read, the
// starter lists' checks and the idempotent seed (npm run seed:radio, npm run seed:kirtan). Zero dependencies.
//
// The starter rows are links to each source's own page or official player (SikhNet radio, SGPC, Amritvela Trust), with
// the source credited. We are a mediator: no audio is downloaded, stored, copied or proxied by our server. Every row
// says "owner to ask" in its permission note until the owner has written permission. See docs/LISTEN-SOURCES.md and,
// for the Kirtan library by raga and ragi, docs/KIRTAN-LIBRARY.md.

const K = require('./kirtanlibrary');

const STATUS = ['shown', 'needs review', 'hidden'];
const OPENS = ['official page', 'in-app player'];
const RADIO_KINDS = ['SikhNet channel', 'Live Gurdwara channel', 'Official Gurbani radio', 'Amritvela', 'Other'];
// No live kind: live feeds (SGPC live kirtan, Golden Temple live, any live stream) belong in Radio stations only
// (backend/kirtanlibrary.js isLiveFeed). The Kirtan library is the recorded collection.
const KIRTAN_KINDS = ['Official kirtan archive', 'Ragi or jatha page', 'Playlist', 'Recording', 'Other'];
const RAGA_OPTIONS = K.RAGAS.map((r) => r.en);
const OWNER_TO_ASK = 'owner to ask';

const LICENSE_HINT = 'Only licensed audio may be added. Note who gave permission and how (e.g. "Written permission from the station, 2026-10"). Never copy streams or files from other apps.';
const STATUS_HINT = 'shown: the app lists it. needs review: kept here but left out of the app (a link that failed its check is set to this; it is never deleted). hidden: left out of the app.';
const OPENS_HINT = 'official page: the source\'s own page or player. With Radio switched on (feat_radio), a row with an official https stream plays it in the app\'s player bar (the listener connects straight to the broadcaster; nothing passes through our server), a row with an official embed player shows that player in a frame, and any other row opens the page. in-app player: only for a direct stream you have written permission to play. Blank means in-app player, as before.';
const CHECK_HINT = 'Filled by npm run check:listen-links (a plain HTTP request). Not shown in the app.';
const STREAM_HINT = 'Only an address the source\'s own official page publishes (its player), never one guessed or taken from another app. Dashboard Play streams it in the player bar. With Radio switched on, the app plays it in its own player bar too, when it is https (an http address stays in the dashboard). Leave blank when the page publishes none.';
const EMBED_HINT = 'Only the address of the official player frame the source\'s own page shows, and only where the broadcaster allows framing (no X-Frame-Options or frame-ancestors refusal). https only. With Radio switched on and no stream, the app shows that player in a frame; the listener presses its own play button. Leave blank otherwise.';
const EMBED_FROM_HINT = 'Where the embed player is published, that framing is allowed, and the date, e.g. "The player frame on panjabradio.co.uk/listen-live (framing allowed), 2026-11-26".';
const STREAM_FROM_HINT = 'Where the stream address is published and when it was checked, e.g. "Published by play.sikhnet.com/radio/mixed (its player), 2026-11-26".';
const gurmukhi = (v) => (/[਀-੿]/.test(v) && !/[A-Za-z]/.test(v) ? '' : 'Write the Gurmukhi name in Gurmukhi (no English letters)');

const COMMON = [
  { key: 'opens', label: 'Opens', type: 'select', options: OPENS, hint: OPENS_HINT },
  { key: 'credit', label: 'Credit to the source (shown in the app)', type: 'text' },
  { key: 'status', label: 'Status', type: 'select', options: STATUS, hint: STATUS_HINT },
  { key: 'license', label: 'License: where the permission came from (only licensed audio may be added)', type: 'text', hint: LICENSE_HINT },
  { key: 'checked', label: 'Link check: last result', type: 'text', hint: CHECK_HINT },
  { key: 'checkedOn', label: 'Link check: date (YYYY-MM-DD)', type: 'text', hint: CHECK_HINT },
  { key: 'stream', label: 'Official stream address (https plays in the app when Radio is on)', type: 'url', hint: STREAM_HINT },
  { key: 'streamFrom', label: 'Stream address: where it is published', type: 'text', hint: STREAM_FROM_HINT },
  { key: 'embed', label: 'Official embed player (shown in a frame in the app when Radio is on)', type: 'url', hint: EMBED_HINT },
  { key: 'embedFrom', label: 'Embed player: where it is published', type: 'text', hint: EMBED_FROM_HINT },
];

// Radio keeps only stations that broadcast 24 hours a day, 7 days a week (continuous or automated channels). A station
// that is not, or not confirmed by its official page, stays in the dashboard with status hidden, never deleted; the
// owner can show it again with one click. The SGPC Sri Harmandir Sahib live kirtan rows are always kept (owner decision).
// twentyFourSeven is stored as true or false (blank: not checked yet). See docs/LISTEN-SOURCES.md.
const TWENTY_FOUR_SEVEN_HINT = 'true: the official site or player shows it runs 24 hours a day, 7 days a week (continuous or automated). false: only during programmes or live events, or not confirmed by an official source. Radio shows only 24/7 stations; a false one is set to hidden (never deleted).';
const TWENTY_FOUR_SEVEN_NOTE_HINT = 'The reason and the official source, with the date, e.g. "Not 24/7: offline between programmes (play.sikhnet.com/radio/...), 2026-11-26".';
const ALWAYS_KEPT = (r) => /^sgpc-/.test(s(r && r.id)); // SGPC Sri Harmandir Sahib live kirtan: kept by owner decision
const RADIO_REGIONS = ['India', 'Canada', 'UK', 'USA', 'Australia']; // the Radio screen groups stations by it (feat_radio_regions); blank: Worldwide
const RADIO_FIELDS = [
  { key: 'name', label: 'Station name', type: 'text', required: true },
  { key: 'name_gurmukhi', label: 'Name in Gurmukhi (where it exists)', type: 'text', check: gurmukhi },
  { key: 'kind', label: 'Kind (the Radio screen groups stations by it)', type: 'select', options: RADIO_KINDS },
  { key: 'url', label: 'Official page or stream URL (a stream must be licensed to you)', type: 'url', required: true },
  { key: 'note', label: 'Note (e.g. the place)', type: 'text' },
  { key: 'region', label: 'Region (the Radio screen groups stations by it; blank: Worldwide)', type: 'select', options: RADIO_REGIONS, blankLabel: 'Worldwide' },
  ...COMMON,
  { key: 'twentyFourSeven', label: 'Broadcasts 24 hours a day, 7 days a week', type: 'select', options: ['true', 'false'], bool: true, blankLabel: 'Not checked yet', hint: TWENTY_FOUR_SEVEN_HINT },
  { key: 'twentyFourSevenNote', label: '24/7 check: reason and source', type: 'text', hint: TWENTY_FOUR_SEVEN_NOTE_HINT },
];

const RAGA_HINT = 'The raga of the Shabad in Sri Guru Granth Sahib (31 ragas, in SGGS order). Leave blank for an archive of many ragas. With an Ang and no raga, the raga is taken from the Ang.';
const ANG_HINT = 'One Ang (e.g. 847) or a range (e.g. 847-848) of Sri Guru Granth Sahib.';
function angCheck(v) {
  const m = /^(\d{1,4})(?:\s*[-–]\s*(\d{1,4}))?$/.exec(v);
  if (!m) return 'Ang must be a number (e.g. 847) or a range (e.g. 847-848)';
  const a = Number(m[1]), b = m[2] ? Number(m[2]) : a;
  return a >= 1 && b <= 1430 && a <= b ? '' : 'Ang must be from 1 to 1430, the lower one first';
}
const KIRTAN_FIELDS = [
  { key: 'title', label: 'Shabad or title', type: 'text', required: true },
  { key: 'title_gurmukhi', label: 'Title in Gurmukhi (where it exists)', type: 'text', check: gurmukhi },
  { key: 'kind', label: 'Kind (live feeds go in Radio stations, not here)', type: 'select', options: KIRTAN_KINDS },
  { key: 'raga', label: 'Raga', type: 'select', options: RAGA_OPTIONS, blankLabel: 'No raga', hint: RAGA_HINT },
  { key: 'artist', label: 'Ragi or jatha', type: 'text' },
  { key: 'ang', label: 'Ang (Sri Guru Granth Sahib)', type: 'text', check: angCheck, hint: ANG_HINT },
  { key: 'shabad_id', label: 'Shabad number (BaniDB, optional)', type: 'text', check: (v) => (/^\d{1,6}$/.test(v) ? '' : 'Shabad number must be digits only') },
  { key: 'source', label: 'Source (who publishes it, e.g. SGPC, SikhNet)', type: 'text' },
  { key: 'theme', label: 'Theme', type: 'text' },
  { key: 'url', label: 'Official page or audio URL (audio must be licensed to you)', type: 'url', required: true },
  ...COMMON,
];

const s = (v) => (v == null ? '' : String(v)).trim();
// What the app may read: every row except those marked hidden or needs review (rows with no status are shown, as before).
const isShown = (r) => !!r && !['hidden', 'needs review'].includes(s(r.status));
// The link check and the status are for the dashboard. A row that opens the official page shows its credit, so its
// permission note stays in the dashboard too, and its empty fields are left out (licensed streams keep every field:
// the player shows the licence). This keeps /api/content small (it must stay small, 175 KB, see backend/test.js).
// stream / embed: the official stream and embed player go to the app only when they are https; the app plays them
// (listener straight to the broadcaster) only while feat_radio is on. An http address stays in the dashboard.
// streamFrom / embedFrom (where each was published) are notes for the owner and stay in the dashboard.
// twentyFourSeven / twentyFourSevenNote (the 24/7 check) are for the owner too: the app lists only shown rows anyway.
const DASHBOARD_ONLY = ['status', 'checked', 'checkedOn', 'streamFrom', 'embedFrom', 'twentyFourSeven', 'twentyFourSevenNote'];
const isHttps = (u) => /^https:\/\/\S+$/i.test(s(u));
function publicRow(r) {
  const page = s(r.opens) === 'official page';
  const out = {};
  for (const [k, v] of Object.entries(r)) {
    if (DASHBOARD_ONLY.includes(k) || (page && (k === 'license' || v == null || v === ''))) continue;
    if ((k === 'stream' || k === 'embed') && !isHttps(v)) continue;
    out[k] = v;
  }
  return out;
}
// which: 'radio' or 'kirtan'. The Kirtan library never hands out a live feed: a live row the owner edited before the
// move stays in the dashboard with a warning, but the app gets live feeds from Radio stations only.
const publicView = (rows, which) => (Array.isArray(rows) ? rows.filter((r) => isShown(r) && !(which === 'kirtan' && K.isLiveFeed(r))).map(publicRow) : []);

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
//   - stored rows keep their order (the owner's order); new rows go at the end;
//   - a row the seed wrote that has since left the starter list (the live feeds moved from Kirtan library to Radio
//     stations) is taken out, but only when nobody touched it: a row the owner edited stays.
// Returns { rows, added, updated, kept, removed, applied }. The inputs are not changed.
// opts.nameKey(row): what counts as the same name, for lists where one name has many rows (default: the name alone).
function mergeSeed(stored, seed, applied = {}, opts = {}) {
  const keyOf = opts.nameKey || ((r) => nameKey(titleOf(r)));
  const done = { ...(applied && typeof applied === 'object' && !Array.isArray(applied) ? applied : {}) };
  const rows = Array.isArray(stored) ? stored.slice() : [];
  const index = new Map(rows.map((r, i) => [s(r && r.id), i]));
  const urls = new Set(rows.map((r) => urlKey(r && r.url)).filter(Boolean));
  const names = new Set(rows.map((r) => keyOf(r)).filter(Boolean));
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
        const next = keepHidden(rows[at], row);
        if (fingerprint(next) !== now || !sameCheck(rows[at], next)) { rows[at] = next; updated++; }
        done[row.id] = fingerprint(next);
      } else kept++;
      continue;
    }
    if (done[row.id]) { kept++; continue; }
    if (urls.has(urlKey(row.url)) || names.has(keyOf(row))) { kept++; done[row.id] = fp; continue; }
    rows.push({ ...row });
    index.set(row.id, rows.length - 1); urls.add(urlKey(row.url)); names.add(keyOf(row));
    done[row.id] = fp;
    added++;
  }
  const inSeed = new Set((Array.isArray(seed) ? seed : []).map((r) => r && s(r.id)).filter(Boolean));
  let removed = 0;
  const left = rows.filter((r) => {
    const id = s(r && r.id);
    if (!id || inSeed.has(id) || !done[id] || done[id] !== fingerprint(r)) return true;
    removed++;
    return false;
  });
  return { rows: left, added, updated, kept, removed, applied: done };
}
const sameCheck = (a, b) => s(a.checked) === s(b.checked) && s(a.checkedOn) === s(b.checkedOn);
// A reseed never switches a hidden row back to shown (or to needs review): the refreshed starter row keeps "hidden".
// Only the owner shows it again (one click in the dashboard), and that edit is never touched by a reseed.
const keepHidden = (prev, row) => ({ ...row, ...(s(prev && prev.status) === 'hidden' ? { status: 'hidden' } : {}) });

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
    if (s(r.stream) && !s(r.streamFrom)) out.push(`${who}: a stream address must say where it is published (streamFrom)`);
    if (s(r.streamFrom) && !s(r.stream)) out.push(`${who}: streamFrom without a stream address`);
    if (s(r.stream) && urlKey(r.stream) === urlKey(r.url)) out.push(`${who}: the stream address must not be the page link`);
    if (s(r.embed) && !s(r.embedFrom)) out.push(`${who}: an embed player must say where it is published and that framing is allowed (embedFrom)`);
    if (s(r.embedFrom) && !s(r.embed)) out.push(`${who}: embedFrom without an embed player`);
    if (s(r.embed) && s(r.stream)) out.push(`${who}: a row has a stream or an embed player, not both`);
    if (which === 'radio') {
      if (typeof r.twentyFourSeven !== 'boolean') out.push(`${who}: twentyFourSeven must be true or false (checked on the official site or player)`);
      if (!s(r.twentyFourSevenNote)) out.push(`${who}: no twentyFourSevenNote (the reason and the official source)`);
      if (r.twentyFourSeven === false && s(r.status) === 'shown' && !ALWAYS_KEPT(r)) out.push(`${who}: Radio shows 24/7 stations only: set a station that is not 24/7 to hidden`);
    }
    if (which !== 'radio' && K.isLiveFeed(r)) out.push(`${who}: a live feed belongs in Radio stations, not the Kirtan library`);
    if (which !== 'radio' && !s(r.source)) out.push(`${who}: no source`);
    if (which !== 'radio' && !s(r.artist)) out.push(`${who}: no ragi or jatha (say who, e.g. "Hazoori ragis, Sri Harmandir Sahib" or "Many ragis")`);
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

// The Radio stations counter in the dashboard: "18 shown, 42 hidden" (and needs review when there are any).
function statusCounts(rows) {
  const c = { shown: 0, hidden: 0, review: 0 };
  for (const r of Array.isArray(rows) ? rows : []) { if (!r) continue; const st = s(r.status); if (st === 'hidden') c.hidden++; else if (st === 'needs review') c.review++; else c.shown++; }
  return c;
}

module.exports = { isHttps, ALWAYS_KEPT, statusCounts, keepHidden, STATUS, OPENS, RADIO_KINDS, RADIO_REGIONS, KIRTAN_KINDS, RAGA_OPTIONS, OWNER_TO_ASK, RADIO_FIELDS, KIRTAN_FIELDS, isShown, publicView, urlKey, nameKey, fingerprint, mergeSeed, problems, applyCheck };
