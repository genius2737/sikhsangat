// Vyakhya (explanation by katha), behind feat_vyakhya. Zero dependencies; used by server.js, the seed script and tests.
// We are a mediator: every row is a link to a katha recording or a source's own page, with the speaker and source named.
// Nothing here holds katha text, meanings or audio: no audio is downloaded, stored or proxied, and no book text is copied.
// The app has its own copy of NITNEM and SECTIONS in src/vyakhya/logic.ts; npm run test:vyakhya checks the two match.

// The Nitnem banis (BaniDB ids, as in src/data/nitnem.ts). `angs` is where the bani starts in Guru Granth Sahib, if it
// does, and the end of that opening stretch. Rehras Sahib (SGPC version) goes on after Ang 12 with lines from Angs 917,
// 922 and 1429 (checked against BaniDB on 2026-12-22, scripts/banidb/verify.mjs); only its start, Ang 8, is used.
const NITNEM = [
  { id: 2, title: 'Japji Sahib', angs: [1, 8] },
  { id: 4, title: 'Jaap Sahib' },
  { id: 6, title: 'Tav-Prasad Savaiye' },
  { id: 9, title: 'Chaupai Sahib' },
  { id: 10, title: 'Anand Sahib', angs: [917, 922] },
  { id: 21, title: 'Rehras Sahib', angs: [8, 12] },
  { id: 23, title: 'Kirtan Sohila', angs: [12, 13] },
];

// Guru Granth Sahib in Ang ranges: the opening banis, then each raag, then the closing saloks and savaiye.
// Every raag boundary was checked against BaniDB (GET https://api.banidb.com/v2/angs/:n, the raag of each verse) on 2026-11-09.
const SECTIONS = [
  { id: 'japji', title: 'Japji Sahib', from: 1, to: 8 },
  { id: 'so-dar', title: 'So Dar, So Purakh (Rehras)', from: 8, to: 12 },
  { id: 'sohila', title: 'Sohila', from: 12, to: 13 },
  { id: 'sri', title: 'Sri Raag', from: 14, to: 93 },
  { id: 'majh', title: 'Raag Majh', from: 94, to: 150 },
  { id: 'gauri', title: 'Raag Gauri', from: 151, to: 346 },
  { id: 'asa', title: 'Raag Asa', from: 347, to: 488 },
  { id: 'gujri', title: 'Raag Gujri', from: 489, to: 526 },
  { id: 'devgandhari', title: 'Raag Devgandhari', from: 527, to: 536 },
  { id: 'bihagra', title: 'Raag Bihagra', from: 537, to: 556 },
  { id: 'vadhans', title: 'Raag Vadhans', from: 557, to: 594 },
  { id: 'sorath', title: 'Raag Sorath', from: 595, to: 659 },
  { id: 'dhanasari', title: 'Raag Dhanasari', from: 660, to: 695 },
  { id: 'jaitsri', title: 'Raag Jaitsri', from: 696, to: 710 },
  { id: 'todi', title: 'Raag Todi', from: 711, to: 718 },
  { id: 'bairari', title: 'Raag Bairari', from: 719, to: 720 },
  { id: 'tilang', title: 'Raag Tilang', from: 721, to: 727 },
  { id: 'suhi', title: 'Raag Suhi', from: 728, to: 794 },
  { id: 'bilaval', title: 'Raag Bilaval', from: 795, to: 858 },
  { id: 'gond', title: 'Raag Gond', from: 859, to: 875 },
  { id: 'ramkali', title: 'Raag Ramkali', from: 876, to: 974 },
  { id: 'nat', title: 'Raag Nat Narayan', from: 975, to: 983 },
  { id: 'mali-gaura', title: 'Raag Mali Gaura', from: 984, to: 988 },
  { id: 'maru', title: 'Raag Maru', from: 989, to: 1106 },
  { id: 'tukhari', title: 'Raag Tukhari', from: 1107, to: 1117 },
  { id: 'kedara', title: 'Raag Kedara', from: 1118, to: 1124 },
  { id: 'bhairao', title: 'Raag Bhairao', from: 1125, to: 1167 },
  { id: 'basant', title: 'Raag Basant', from: 1168, to: 1196 },
  { id: 'sarang', title: 'Raag Sarang', from: 1197, to: 1253 },
  { id: 'malar', title: 'Raag Malar', from: 1254, to: 1293 },
  { id: 'kanara', title: 'Raag Kanara', from: 1294, to: 1318 },
  { id: 'kalyan', title: 'Raag Kalyan', from: 1319, to: 1326 },
  { id: 'prabhati', title: 'Raag Prabhati', from: 1327, to: 1351 },
  { id: 'jaijavanti', title: 'Raag Jaijavanti', from: 1352, to: 1353 },
  { id: 'saloks', title: 'Saloks, Savaiye and Mundavani', from: 1353, to: 1430 },
];
const LAST_ANG = 1430;

const SCOPES = ['bani', 'ang'];
const LANGUAGES = ['pa', 'hi', 'en'];
const KINDS = ['audio', 'text'];
const STATUSES = ['needs review', 'checked', 'hidden'];
const SOURCE_KINDS = ['audio', 'text', 'audio and text'];
const PERMISSIONS = ['not asked', 'asked', 'approved'];

const angNum = (v) => (/^\d{1,4}$/.test(String(v).trim()) ? Number(v) : NaN);
const isAng = (n) => Number.isInteger(n) && n >= 1 && n <= LAST_ANG;
// {ang} becomes the Ang number and {ang4} the Ang in four digits (0001), so one text row can link every Ang's page.
const hasAngTemplate = (url) => /\{ang4?\}/.test(url);

function checkUrl(v, row) {
  let u;
  try { u = new URL(v.replace(/\{ang4?\}/g, '1')); } catch { return 'The link is not a valid web address'; }
  if (u.protocol !== 'https:') return 'The link must start with https://';
  if (hasAngTemplate(v) && !(row.scope === 'ang' && row.kind === 'text')) return '{ang} and {ang4} can be used only in a written (text) row for Angs';
  return '';
}

// Field definitions, in the style of SCHEMA in server.js (they drive the dashboard form and the checks).
const VYAKHYA_FIELDS = [
  { key: 'scope', label: 'What it explains', type: 'select', options: SCOPES, required: true,
    hint: 'bani: a Nitnem bani (fill in BaniDB bani id). ang: a range of Angs of Guru Granth Sahib (fill in From and To).' },
  { key: 'baniId', label: 'BaniDB bani id (for a bani)', type: 'text',
    hint: `Nitnem: ${NITNEM.map((b) => `${b.id} ${b.title}`).join(', ')}.`,
    check: (v, row) => (row.scope === 'bani' && !NITNEM.some((b) => String(b.id) === v) ? `Use one of the Nitnem bani ids: ${NITNEM.map((b) => b.id).join(', ')}` : '') },
  { key: 'angFrom', label: 'From Ang (for Angs)', type: 'text', check: (v) => (isAng(angNum(v)) ? '' : `From Ang must be a number from 1 to ${LAST_ANG}`) },
  { key: 'angTo', label: 'To Ang (for Angs; the same as From for one Ang)', type: 'text',
    check: (v, row) => { const n = angNum(v); if (!isAng(n)) return `To Ang must be a number from 1 to ${LAST_ANG}`; return n < angNum(row.angFrom) ? 'To Ang must not be before From Ang' : ''; } },
  { key: 'title', label: 'Title (as the source names it)', type: 'text', required: true },
  { key: 'speaker', label: 'Speaker (katha vachak or author)', type: 'text', required: true },
  { key: 'language', label: 'Language (pa Punjabi, hi Hindi, en English)', type: 'select', options: LANGUAGES, required: true },
  { key: 'kind', label: 'Kind', type: 'select', options: KINDS, required: true,
    hint: 'audio: a katha recording (a direct audio link plays in the app; a page link opens the source\'s own player). text: written vyakhya, always opened on the source\'s own page.' },
  { key: 'url', label: 'Link (never a copy: the source\'s own audio link or page)', type: 'url', required: true, check: checkUrl,
    hint: 'Only links. Audio is streamed from the source and never downloaded, stored or proxied. For written vyakhya by Ang use {ang4} or {ang}, e.g. https://gurugranthdarpan.net/{ang4}.html.' },
  { key: 'source', label: 'Source (its name in Vyakhya: sources)', type: 'text', required: true },
  { key: 'status', label: 'Checked by a granthi?', type: 'select', options: STATUSES,
    hint: 'needs review: not yet checked (still listed). checked: a granthi has listened to or read it and confirmed it explains this bani or these Angs. hidden: never shown.' },
];
// A row must name its bani or its Angs, whichever its scope needs.
function checkVyakhya(row) {
  if (row.scope === 'bani' && !row.baniId) return { field: 'baniId', msg: 'Fill in the BaniDB bani id for a bani' };
  if (row.scope === 'ang' && !row.angFrom) return { field: 'angFrom', msg: 'Fill in From Ang' };
  if (row.scope === 'ang' && !row.angTo) return { field: 'angTo', msg: 'Fill in To Ang' };
  return null;
}

const SOURCE_FIELDS = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'kind', label: 'What it offers', type: 'select', options: SOURCE_KINDS, required: true },
  { key: 'url', label: 'Official address', type: 'url', required: true, check: (v) => (/^https:\/\//i.test(v) ? '' : 'The official address must start with https://') },
  { key: 'use', label: 'What we use it for', type: 'text' },
  { key: 'permission', label: 'Permission', type: 'select', options: PERMISSIONS, hint: 'The owner is asking each source. Note the date and how it was given.' },
  { key: 'permissionDate', label: 'Permission date (YYYY-MM-DD)', type: 'text', check: (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? '' : 'Date must look like 2026-11-09') },
  { key: 'permissionNote', label: 'Permission note (who, how, what it covers)', type: 'textarea' },
  { key: 'hidden', label: 'Hide everything from this source in the app?', type: 'select', options: ['no', 'yes'] },
];

const SOURCES_NOTICE = 'We only link to each source, with credit. Hide a source here and all its rows leave the app at once. Its permission notes stay in this dashboard and are never sent to the app.';
const VYAKHYA_NOTICE = 'Links only, with the speaker and source named. Do not write meanings of your own here, do not copy book text, and do not upload, download or proxy audio. Rows stay "needs review" until a granthi has checked the link.';

// ---------- what the app may see ----------
const PUBLIC_SOURCE = (s) => ({ id: s.id, name: s.name, kind: s.kind, url: s.url });
const sameName = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
// Rows the app shows: not hidden, and not from a hidden source. Each carries its source's official address for the credit.
// Sources go out with their name, kind and address only.
// The Angs a recording's own title names, in the archive's numbered form: '00034 Ang 0026 - ...' is Ang 26,
// '00035 Ang 0026 to Ang 0027 - ...' is Ang 26 to 27. Null for any other title. A row was once saved with the Angs of
// the folder it came from (26 to 39), so its title wins wherever a row is shown or made.
// Keep in step with angsOfTitle in src/vyakhya/logic.ts.
function angsOfTitle(title) {
  const m = /^\d{4,6}\s+Ang\s+0*(\d{1,4})(?:\s+to\s+(?:Ang\s+)?0*(\d{1,4}))?\s+-/i.exec(String(title || '').trim());
  if (!m) return null;
  const from = Number(m[1]), to = Number(m[2] || m[1]);
  return isAng(from) && isAng(to) && from <= to ? [from, to] : null;
}
const angsOfRow = (r) => (r.scope === 'ang' && r.kind === 'audio' && angsOfTitle(r.title)) || [r.angFrom || '', r.angTo || ''];

function publicView(rows, sources) {
  const src = (Array.isArray(sources) ? sources : []).filter((s) => s && s.hidden !== 'yes');
  const hiddenNames = (Array.isArray(sources) ? sources : []).filter((s) => s && s.hidden === 'yes').map((s) => s.name);
  const items = (Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.status !== 'hidden' && !hiddenNames.some((n) => sameName(n, r.source)))
    .map((r) => {
      const s = src.find((x) => sameName(x.name, r.source));
      return { id: r.id, scope: r.scope, baniId: r.baniId || '', angFrom: String(angsOfRow(r)[0]), angTo: String(angsOfRow(r)[1]), title: r.title, speaker: r.speaker,
        language: r.language, kind: r.kind, url: r.url, source: r.source, sourceUrl: s ? s.url : '', checked: r.status === 'checked' ? 'yes' : 'no' };
    });
  return { items, sources: src.map(PUBLIC_SOURCE) };
}

// ---------- dashboard: what still lacks audio katha ----------
// A direct audio file plays in the app's player; any other link (an album page) opens the source's own player.
// Keep in step with isDirectAudio in src/vyakhya/logic.ts.
const isDirectAudio = (url) => /^https:\/\/[^\s]+\.(mp3|m4a|aac|ogg|opus|wav)(\?[^\s]*)?$/i.test(String(url || ''));
const overlaps = (r, from, to) => { const a = angNum(r.angFrom), b = angNum(r.angTo); return isAng(a) && isAng(b) && a <= to && b >= from; };
function coverage(rows, sources) {
  const live = publicView(rows, sources).items;
  const count = (list, kind) => list.filter((r) => r.kind === kind).length;
  const inApp = (list) => list.filter((r) => r.kind === 'audio' && isDirectAudio(r.url)).length;
  const banis = NITNEM.map((b) => {
    const list = live.filter((r) => r.scope === 'bani' && r.baniId === String(b.id));
    return { id: b.id, title: b.title, audio: count(list, 'audio'), inApp: inApp(list), text: count(list, 'text'), checked: list.filter((r) => r.checked === 'yes').length };
  });
  const sections = SECTIONS.map((s) => {
    const list = live.filter((r) => r.scope === 'ang' && overlaps(r, s.from, s.to));
    return { id: s.id, title: s.title, from: s.from, to: s.to, audio: count(list, 'audio'), inApp: inApp(list), text: count(list, 'text') };
  });
  const label = (s) => `${s.title} (Ang ${s.from} to ${s.to})`;
  const names = (Array.isArray(sources) ? sources : []).map((s) => s.name);
  const unknownSource = (Array.isArray(rows) ? rows : []).filter((r) => !names.some((n) => sameName(n, r.source))).map((r) => ({ id: r.id, title: r.title, source: r.source }));
  const needsReview = (Array.isArray(rows) ? rows : []).filter((r) => r.status !== 'checked' && r.status !== 'hidden').length;
  return {
    banis, sections, unknownSource, needsReview,
    missingBanis: banis.filter((b) => !b.audio).map((b) => b.title),
    missingSections: sections.filter((s) => !s.audio).map(label),
    // Audio only as a link to a source's page (nothing that plays in the app itself yet).
    pageOnlyBanis: banis.filter((b) => b.audio && !b.inApp).map((b) => b.title),
    pageOnlySections: sections.filter((s) => s.audio && !s.inApp).map(label),
  };
}

module.exports = {
  NITNEM, SECTIONS, LAST_ANG, SCOPES, LANGUAGES, KINDS, STATUSES, SOURCE_KINDS, PERMISSIONS,
  VYAKHYA_FIELDS, SOURCE_FIELDS, VYAKHYA_NOTICE, SOURCES_NOTICE,
  checkVyakhya, checkUrl, hasAngTemplate, isDirectAudio, angsOfTitle, publicView, coverage,
};
