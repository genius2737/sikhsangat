// Official links: eight dashboard lists of deep links to the sources' own pages, with
// credit, one per folder of the app. See docs/OFFICIAL-LINKS.md and docs/MEDIA-FOLDERS.md.
//
//   kirtan_links    Kirtan library: kirtan only, every ragi and jatha as a browse entry   (feat_sources)
//   katha_links     Katha: katha, every orator (katha vaachak), kirtan with katha          (feat_katha)
//   videos_links    Videos                                                                 (feat_videos)
//   speeches_links  Speeches                                                               (feat_speeches)
//   dhadi_links     Dhadi Vaar and SikhSong: one folder, two sections                      (feat_dhadi)
//   paath_links     Paath: the remaining paath pages, in the existing Paath folder         (feat_sources)
//   history_links   History: the History folder, built on the existing Gurus history       (feat_history)
//   amritvela_links Amritvela Trust: recordings of Bhai Gurpreet Singh on the Amritvela screen (feat_amritvela)
//   rakhya_links    Sankat Mochan Shabad: recordings by shabad (shabad: BaniDB's number); the paath is not here but on our own server, docs/RAKHYA.md (feat_rakhya)
//   meditative_links Meditative Gurbani: calm simran and shabads, played in YouTube's own visible player (feat_meditative)
//
// amritvela_links (owner, 2 Dec 2026; docs/AMRITVELA.md) also keeps each recording's date or event and duration, its
// licence note is "Amritvela Trust", and two rows are the same only when the link matches, or
// the name and the duration both match.
//
// The earlier media_links list (Videos, Speeches, Dhadi Vaar and SikhSong together) was split into videos_links,
// speeches_links and dhadi_links: MOVED says where each of its sections went, and backend/linksmove.js moves the rows a
// server already stored (the owner's edits kept, nothing copied twice).
//
// Every row opens the source's own page (the app's button says "Read the page here"). A row with an official https
// stream address that the source's own page publishes (stream, with streamFrom) plays in the app's player bar instead;
// of the starter rows only those of rakhya_links have one. Nothing is downloaded, stored, copied or proxied: no track list, no audio, no video.
// The licence field says "owner to ask" on every starter row until the owner has written permission.
// Zero dependencies. Used by server.js and backend/scripts/seed-links.js; tested by backend/officiallinks.test.js.

const review = require('./review');

const OWNER_TO_ASK = 'owner to ask';
const STATUS = ['shown', 'needs review', 'hidden'];
const OPENS = ['official page', 'in-app player'];
const SITES = ['SikhNet', 'SikhLive.com', 'Sikh-History.com', 'YouTube', 'Other'];

// The one Sikh History folder (docs/SIKH-HISTORY.md), in the order the owner asked for: the 10 Guru Sahib (the app's own
// Gurus timeline, then the official pages), the Gurus' family and early Sikhs, early Gursikhs, the chronology by date,
// the Bhakti movement and the Bhagats, Sikh life in the official History menu's own parts, then warriors and martyrs.
const HISTORY_SECTIONS = ['The 10 Guru Sahib', 'Gurus family and early Sikhs', 'Early Gursikhs', 'Chronology', 'Bhakti movement and Bhagats', 'Sikh life', 'Warriors and martyrs'];
// A link that answers 403 to every automated check (Sikh-History.com) may still be shown when the live official menu
// that publishes it was checked: its check then reads "Listed on the live <menu> (HTTP 2xx, date)...".
const LIVE_CHECK = /^(HTTP [23]\d\d\b|Listed on the live .+ \(HTTP [23]\d\d\b)/;

// The lists, one per folder, in the order the dashboard shows them. sections: the tabs the app groups rows by.
const LISTS = {
  kirtan_links: { label: 'Kirtan library: official links', flag: 'feat_sources', sections: ['Listen', 'Simran', 'Browse by artist'],
    where: 'Kirtan library (More > Kirtan library), under More kirtan by name' },
  katha_links: { label: 'Katha: official links', flag: 'feat_katha', sections: ['Katha', 'Browse by orator', 'Kirtan with katha'], where: 'Katha (More > Katha)' },
  // Gatka and Turban tying (owner request v4, part 2h): official embeds with credit, behind feat_gatka_turban, which
  // waits for the owner's review (backend/review.js). Never downloaded.
  videos_links: { label: 'Videos: official links', flag: 'feat_videos', sections: ['Videos', 'Gatka', 'Turban tying'], where: 'Videos (More > Videos)',
    sectionFlags: { Gatka: 'feat_gatka_turban', 'Turban tying': 'feat_gatka_turban' } },
  speeches_links: { label: 'Speeches: official links', flag: 'feat_speeches', sections: ['Speeches'], where: 'Speeches (More > Speeches)' },
  dhadi_links: { label: 'Dhadi Vaar and SikhSong: official links', flag: 'feat_dhadi', sections: ['Dhadi Vaar', 'SikhSong'],
    where: 'Dhadi Vaar and SikhSong (More > Dhadi Vaar and SikhSong)' },
  paath_links: { label: 'Paath: official links', flag: 'feat_sources', sections: ['Paath'], where: 'Paath (More > Paath audio), under More paath recordings' },
  history_links: { label: 'Sikh History: official links', flag: 'feat_history', where: 'Sikh History (Home > Sikh History, More > Sikh History)',
    sections: HISTORY_SECTIONS },
  amritvela_links: { label: 'Amritvela Trust: links', flag: 'feat_amritvela', sections: ['SikhNet', 'Apple Music', 'YouTube', 'SoundCloud', 'Other sites'],
    where: 'Amritvela Trust (More > Amritvela Trust), under Recordings',
    license: 'Amritvela Trust', recordings: true,
    sites: ['SikhNet', 'Apple Music', 'YouTube', 'SoundCloud', 'Spotify', 'JioSaavn', 'Deezer', 'Amazon Music', 'Other'] },
  // Sub-section holds the ragi or jatha. A row needs its stream address: the page plays it in the app's own player.
  rakhya_links: { label: 'Sankat Mochan Shabad: recordings', flag: 'feat_rakhya', recordings: true,
    sections: ['All together', 'One shabad'], shabads: true,
    where: 'Sankat Mochan Shabad (More > Sankat Mochan Shabad)' },
  // Sub-section is the folder the app shows. A YouTube row plays in YouTube's player. One of our own recordings plays as
  // plain sound: its address and stream are https://<this app>/api/kirtan-local/<id>, and the app gets it only while the server holds that file.
  meditative_links: { label: 'Meditative Gurbani: recordings', flag: 'feat_meditative', recordings: true, sections: ['Meditative Gurbani'],
    sites: ['YouTube', 'Our library', 'SikhNet', 'SoundCloud', 'Spotify', 'Apple Music', 'Other'], where: 'Meditative Gurbani (More > Meditative Gurbani)' },
};
const NAMES = Object.keys(LISTS);
// A list that was split: section -> the list that holds those rows now (backend/linksmove.js moves stored rows).
const MOVED = { media_links: { Videos: 'videos_links', Speeches: 'speeches_links', 'Dhadi Vaar': 'dhadi_links', SikhSong: 'dhadi_links' } };

const LICENSE_HINT = 'Who gave permission and how, e.g. "Written permission from SikhLive.com, 2026-12". Until then: owner to ask. Only links are listed: no audio, video or track list is copied.';
const STATUS_HINT = 'shown: the app lists it. needs review: kept here, left out of the app (a link that failed its check is set to this; it is never deleted). hidden: left out of the app.';
const OPENS_HINT = 'official page: the button says Read the page here and the app shows the page in its own viewer. in-app player: only for a stream you have written permission to play (fill the stream address too).';
const STREAM_HINT = 'Only a direct https audio address that the source\'s own official page publishes (its player), never guessed or taken from another app. The app plays it in its player bar. Leave blank when there is none.';
const STREAM_FROM_HINT = 'Where the stream address is published and when it was checked, e.g. "Published by sikhlive.com/... (its player), 2026-11-26".';
const CHECK_HINT = 'Filled by the starter list\'s link check (one plain request per link). Not shown in the app.';

function fields(list) {
  const def = LISTS[list];
  return [
    { key: 'title', label: 'Name', type: 'text', required: true, hint: 'As the source writes it.' },
    { key: 'section', label: 'Section', type: 'select', options: def.sections, required: true },
    { key: 'group', label: 'Sub-section', type: 'text', hint: 'The artist, jatha, reader, topic or collection group the app lists it under.' },
    { key: 'year', label: 'Year (History chronology)', type: 'text', hint: 'The year of the event, e.g. 1699, or a decade such as 1740s. The app shows it beside the name.' },
    { key: 'site', label: 'Site', type: 'select', options: def.sites || SITES },
    ...(def.recordings ? [{ key: 'event', label: 'Date or event', type: 'text', hint: 'Only what the source says, e.g. 22 Oct 2020, Chaliya 2020 Day 3.' },
      { key: 'duration', label: 'Duration', type: 'text', hint: 'As the source gives it, e.g. 43:09 or 1:08:07. Blank when it gives none.' }] : []),
    ...(def.shabads ? [{ key: 'shabad', label: 'Shabad: its BaniDB number', type: 'text', hint: 'For One shabad: the page of that shabad lists the recording.' }] : []),
    { key: 'url', label: 'Official page (https)', type: 'url', required: true },
    { key: 'credit', label: 'Credit to the source (shown in the app)', type: 'text', required: true },
    { key: 'opens', label: 'Opens', type: 'select', options: OPENS, hint: OPENS_HINT },
    { key: 'status', label: 'Status', type: 'select', options: STATUS, hint: STATUS_HINT },
    { key: 'license', label: 'License: where the permission came from', type: 'text', hint: LICENSE_HINT },
    { key: 'checked', label: 'Link check: last result', type: 'text', hint: CHECK_HINT },
    { key: 'checkedOn', label: 'Link check: date (YYYY-MM-DD)', type: 'text', hint: CHECK_HINT },
    { key: 'stream', label: 'Official stream address (https, plays in the app)', type: 'url', hint: STREAM_HINT },
    { key: 'streamFrom', label: 'Stream address: where it is published', type: 'text', hint: STREAM_FROM_HINT },
  ];
}

const s = (v) => (v == null ? '' : String(v)).trim();
const isHttps = (u) => /^https:\/\/\S+$/i.test(s(u));
const isShown = (r) => !!r && !['hidden', 'needs review'].includes(s(r.status));
// Stays in the dashboard: the owner's notes. The app gets the name, place, link, credit and (https) stream.
const DASHBOARD_ONLY = ['status', 'checked', 'checkedOn', 'streamFrom', 'license'];
function publicRow(r) {
  const out = {};
  for (const [k, v] of Object.entries(r)) {
    if (DASHBOARD_ONLY.includes(k) || v == null || v === '') continue;
    if (k === 'stream' && !isHttps(v)) continue;
    out[k] = v;
  }
  return out;
}
// Gatka and Turban tying rows reach the app only with a permission or licence note (owner v5, part 2.2), whatever
// their status says (a hand-edited data file cannot publish one without it).
const NEEDS_PERMISSION = ['Gatka', 'Turban tying'];
const NO_PERMISSION = /^\s*(owner to ask|unknown|none|tbc|todo)?\s*$/i;
const permitted = (r) => !NEEDS_PERMISSION.includes(s(r.section)) || !NO_PERMISSION.test(s(r.license));
const publicView = (rows) => (Array.isArray(rows) ? rows.filter((r) => r && isShown(r) && isHttps(r.url) && permitted(r)).map(publicRow) : []);

// What the app gets for one list, or null while its switch is off (the server answers 404).
function appView(list, rows, config, env = process.env) {
  const def = LISTS[list];
  if (!def || !config || config[def.flag] !== 'on') return null;
  // A section behind its own review switch is left out until that switch shows it (backend/review.js).
  const hide = Object.entries(def.sectionFlags || {}).filter(([, flag]) => !review.visible(config[flag], env)).map(([sec]) => sec);
  return { list, sections: def.sections.filter((x) => !hide.includes(x)), items: publicView(rows).filter((r) => !hide.includes(r.section)) };
}

// Counts per section and sub-section, for the dashboard and the PR report.
function counts(rows) {
  const out = {};
  for (const r of Array.isArray(rows) ? rows : []) {
    const sec = s(r && r.section) || '(none)';
    out[sec] = out[sec] || { total: 0, shown: 0, groups: {} };
    out[sec].total++;
    if (isShown(r)) out[sec].shown++;
    const g = s(r.group) || '(none)';
    out[sec].groups[g] = (out[sec].groups[g] || 0) + 1;
  }
  return out;
}

const urlKey = (u) => s(u).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/#?]+$/, '');
// One of the owner's own recordings (kirtan-local.json), by its address on our own server. '' for any other row.
const ownId = (r) => (/^https:\/\/[a-z0-9.-]+\/api\/kirtan-local\/([0-9a-f]{16})$/.exec(s(r && r.stream)) || ['', ''])[1];
const nameKey = (n) => s(n).toLowerCase().normalize('NFC').replace(/[^a-z0-9਀-੿]+/g, '');
const MEDIA_FILE = /\.(mp3|m4a|aac|ogg|opus|wav|m3u8?|pls|mp4|webm|flv|wmv|avi|mov)(\?|$)/i;

// When two rows of a list count as the same name. Recordings: name and duration together (one shabad is often sung
// many times); without a duration only the link tells them apart. undefined: the usual name rule (mergeSeed).
const nameKeyOf = (list) => (LISTS[list] && LISTS[list].recordings
  ? (r) => (s(r && r.duration) ? `${nameKey(r.title)}|${s(r.duration)}` : urlKey(r && r.url))
  : undefined);

// Problems in a starter list (the seed script refuses to run with any; the tests check the shipped files).
function problems(rows, list) {
  const def = LISTS[list];
  if (!def) return [`unknown list ${list}`];
  const all = fields(list), out = [], ids = new Set(), urls = new Map(), names = new Map(), same = nameKeyOf(list);
  for (const r of Array.isArray(rows) ? rows : [null]) {
    if (!r || typeof r !== 'object') { out.push('a row is not an object'); continue; }
    const who = `${r.id} ${s(r.title)}`;
    if (!/^[a-z0-9-]+$/.test(s(r.id))) out.push(`${who}: id must be lower-case letters, digits and dashes`);
    if (ids.has(r.id)) out.push(`${who}: duplicate id`);
    ids.add(r.id);
    for (const f of all) {
      const v = s(r[f.key]);
      if (f.required && !v) out.push(`${who}: no ${f.key}`);
      if (f.type === 'url' && v && !/^https:\/\//.test(v)) out.push(`${who}: ${f.key} must be an https link`);
      if (f.type === 'select' && v && !f.options.includes(v)) out.push(`${who}: ${f.key} "${v}" is not one of ${f.options.join(', ')}`);
    }
    for (const k of Object.keys(r)) if (k !== 'id' && !all.some((f) => f.key === k)) out.push(`${who}: unknown field ${k}`);
    if (r.opens !== 'official page' && !ownId(r)) out.push(`${who}: starter rows open the official page only`);
    if (r.license !== (def.license || OWNER_TO_ASK)) out.push(`${who}: the license field must say "${def.license || OWNER_TO_ASK}"`);
    for (const k of ['site', 'status', 'checked', 'checkedOn']) if (!s(r[k])) out.push(`${who}: no ${k}`);
    if (r.checkedOn && !/^\d{4}-\d{2}-\d{2}$/.test(r.checkedOn)) out.push(`${who}: checkedOn must be YYYY-MM-DD`);
    if (MEDIA_FILE.test(s(r.url))) out.push(`${who}: a row links a page, never an audio or video file`);
    if (s(r.stream) && !s(r.streamFrom)) out.push(`${who}: a stream address must say where it is published (streamFrom)`);
    if (s(r.streamFrom) && !s(r.stream)) out.push(`${who}: streamFrom without a stream address`);
    // A link that failed its check stays out of the app: shown needs a live answer (HTTP 2xx or 3xx).
    if (r.year && !/^\d{4}s?$/.test(s(r.year))) out.push(`${who}: year must be like 1699 or 1740s`);
    if (s(r.status) === 'shown' && !ownId(r) && !LIVE_CHECK.test(s(r.checked))) out.push(`${who}: shown, but its link check is "${s(r.checked)}": set it to needs review`);
    const u = urlKey(r.url), n = `${s(r.site)}|${same ? same(r) : nameKey(r.title)}`; // one name per site: the same ragi may have a page on each
    if (urls.has(u)) out.push(`${who}: same link as ${urls.get(u)}`);
    if (names.has(n)) out.push(`${who}: same name as ${names.get(n)}`);
    urls.set(u, who); names.set(n, who);
  }
  return out;
}

// Moving stored rows (backend/linksmove.js does the reading and writing; this part is plain and tested).
// splitMoved: the rows of a split list, sorted into the lists that hold them now. A row whose section has no new home
// goes to the first one, so nothing is ever lost. applied (the seed record of the old list) is sorted the same way.
function splitMoved(old, rows, applied = {}) {
  const map = MOVED[old];
  if (!map) return {};
  const first = Object.values(map)[0];
  const out = {};
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!r || typeof r !== 'object') continue;
    const to = map[s(r.section)] || first;
    out[to] = out[to] || { rows: [], applied: {} };
    out[to].rows.push(r);
    if (applied && applied[r.id]) out[to].applied[r.id] = applied[r.id];
  }
  return out;
}
// placeRows: a stored row whose section the list no longer has takes the starter row's section and sub-section (the
// same id), or else the list's first section. Rows already in a section of the list are never changed.
function placeRows(list, rows, seedRows) {
  const def = LISTS[list];
  if (!def || !Array.isArray(rows)) return { rows: Array.isArray(rows) ? rows : [], placed: 0 };
  const byId = new Map((Array.isArray(seedRows) ? seedRows : []).map((r) => [r && r.id, r]));
  let placed = 0;
  const out = rows.map((r) => {
    if (!r || typeof r !== 'object' || def.sections.includes(s(r.section))) return r;
    placed++;
    const st = byId.get(r.id);
    return st && def.sections.includes(s(st.section)) ? { ...r, section: st.section, group: st.group } : { ...r, section: def.sections[0] };
  });
  return { rows: out, placed };
}

module.exports = { ownId, OWNER_TO_ASK, STATUS, OPENS, SITES, HISTORY_SECTIONS, LIVE_CHECK, LISTS, NAMES, MOVED, nameKeyOf, fields, isShown, publicRow, publicView, appView, counts, problems, splitMoved, placeRows };
