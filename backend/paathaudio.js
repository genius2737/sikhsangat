// Paath audio (feat_paath_audio, on by default since 21 Dec 2026): listen to a bani on its owner's official page, with credit.
// Zero dependencies; used by server.js and backend/paathaudio.test.js.
// Audio is NEVER downloaded, stored or proxied by the server or the app: a row is only a link to the official player
// (a SikhNet, Amritvela Trust or official channel page), with the reciter and the source named.
// Only rows marked "approved" (the owner has the permission) reach the app; every seed row starts "pending".

const LANGUAGES = ['pa', 'hi', 'en'];
const PERMISSIONS = ['pending', 'approved'];
const MAX_BANI_ID = 999;
const MAX_LINE_TIMES = 5000;

const NOTICE = 'Links only, to the official page or player, with the reciter and the source named. Never upload, download or proxy audio, and never add a copy from another app. A row stays "pending" (not shown in the app) until the owner has the permission; then press Approve.';

// "12", "1:05", "1:02:03.5" -> seconds, or NaN.
function seconds(t) {
  const m = /^(?:(\d+):)?(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(String(t).trim());
  if (!m) return NaN;
  const parts = [m[1], m[2], m[3]].filter((x) => x !== undefined).map(Number);
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}
// Line times: when each line of the bani starts in the recording, one per line (or separated by commas), ascending.
// Returns { times } or { error }. An empty value is no timing at all.
function parseLineTimes(v) {
  const raw = String(v == null ? '' : v).split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);
  if (!raw.length) return { times: [] };
  if (raw.length > MAX_LINE_TIMES) return { error: `At most ${MAX_LINE_TIMES} line times` };
  const times = [];
  for (let i = 0; i < raw.length; i++) {
    const s = seconds(raw[i]);
    if (!Number.isFinite(s)) return { error: `Line time ${i + 1} ("${raw[i]}") must look like 75, 1:15 or 1:02:03` };
    if (times.length && s <= times[times.length - 1]) return { error: `Line time ${i + 1} must come after line time ${i}` };
    times.push(Math.round(s * 10) / 10);
  }
  return { times };
}

const checkBaniId = (v) => (/^\d{1,3}$/.test(v) && Number(v) >= 1 && Number(v) <= MAX_BANI_ID ? '' : 'Use the BaniDB bani id, a whole number (Japji Sahib is 2, Sukhmani Sahib 31)');
function checkUrl(v) {
  let u;
  try { u = new URL(v); } catch { return 'The link is not a valid web address'; }
  return u.protocol === 'https:' ? '' : 'The link must start with https://';
}

// Field definitions, in the style of SCHEMA in server.js (they drive the dashboard form and the checks).
const FIELDS = [
  { key: 'title', label: 'Title (as the official page names it)', type: 'text', required: true },
  { key: 'baniId', label: 'BaniDB bani id', type: 'text', required: true, check: checkBaniId,
    hint: 'Nitnem: 2 Japji, 4 Jaap, 6 Tav-Prasad Savaiye, 9 Chaupai, 10 Anand, 21 Rehras, 23 Kirtan Sohila. Also 31 Sukhmani Sahib, 36 Dukh Bhanjani, 13 Chandi di Vaar. Every id: GET https://api.banidb.com/v2/banis.' },
  { key: 'artist', label: 'Reciter or jatha', type: 'text', required: true },
  { key: 'language', label: 'Language of the recording (pa Punjabi, hi Hindi, en English)', type: 'select', options: LANGUAGES, required: true, default: 'pa' },
  { key: 'url', label: 'Official page or player link (never a copy)', type: 'url', required: true, check: checkUrl,
    hint: 'The page on SikhNet, Amritvela Trust or the reciter\'s official channel. The app opens it; nothing is downloaded, stored or proxied.' },
  { key: 'credit', label: 'Credit shown in the app', type: 'text', required: true, hint: 'e.g. "SikhNet Play" or "Amritvela Trust, on SikhNet Play".' },
  { key: 'permission', label: 'Permission', type: 'select', options: PERMISSIONS, default: 'pending',
    hint: 'pending: not shown in the app. approved: the owner has the permission (note how in the permission note).' },
  { key: 'permissionNote', label: 'Permission note (who, when, how; dashboard only)', type: 'textarea' },
  { key: 'stream', label: 'Official audio address (dashboard Play only, never sent to the app)', type: 'url',
    check: (v) => (v ? checkUrl(v) : ''),
    hint: 'Only the address the official page itself publishes for this recording (its player), never one guessed or copied from another app. Play streams it in the dashboard player bar; the app never gets it and still opens the official page. Blank for a playlist or album page.' },
  { key: 'streamFrom', label: 'Audio address: where it is published', type: 'text',
    hint: 'e.g. "Published by play.sikhnet.com/track/japji-sahib-0 (its player), 2026-11-26".' },
  { key: 'lineTimes', label: 'Line times (optional): when each line starts in this recording', type: 'textarea',
    check: (v) => parseLineTimes(v).error || '',
    hint: 'One per line, in seconds or m:ss, in the order of the bani\'s lines in the reader. The app uses them for Follow along, started together with the official player; it never plays the audio itself.' },
];

// What the app may see: approved rows only, without the permission note, line times as numbers.
function publicView(rows) {
  return (Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.permission === 'approved' && !checkBaniId(String(r.baniId || '')) && !checkUrl(String(r.url || '')))
    .map((r) => {
      const p = parseLineTimes(r.lineTimes);
      return { id: r.id, baniId: Number(r.baniId), title: r.title, artist: r.artist, language: r.language, url: r.url, credit: r.credit,
        lineTimes: p.error ? [] : p.times };
    });
}

// The dashboard's Approve toggle: the same row with the other permission.
const toggled = (row) => ({ ...row, permission: row.permission === 'approved' ? 'pending' : 'approved' });

module.exports = { FIELDS, NOTICE, LANGUAGES, PERMISSIONS, parseLineTimes, seconds, publicView, toggled, checkBaniId, checkUrl };
