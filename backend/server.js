// Sangat Saathi backend. Zero dependencies: runs with `node server.js` (Node 18+).
// Public API:  GET /api/content, GET /api/version, GET /api/:collection
//              GET /api/names?q=&gender=&letter=&offset=&limit=&ids= (baby names, paged; not in /api/content, see backend/names.js)
//              GET /api/library/headings, /api/library/artists, /api/library/albums, /api/library/tracks, /api/library/track/:id,
//              GET /api/library/track/:id/words (word timings; 200 { id, none: true } when the track has none, 404 for an unknown track),
//              GET /api/library/track/:id/lines (kirtan line timings, grade A or B and deployable only; 200 { id, none: true } otherwise),
//              GET /api/library/bani/:baniId/tracks (tracks with word timings for one BaniDB bani, for the reader)
//              GET /api/updates, GET /api/updates/<runtime>/<id>/<file> (the phone app keeps itself new, appupdates.js)
//              GET /api/app, GET /api/app/version, GET /api/app/Sangat-Saathi.apk (the Android app from our own address, phoneapp.js)
//              GET /api/affirmations/windows, GET /api/affirmations/windows.zip (Positive affirmations: the program for Windows)
//              GET /api/pothi/shabad/:id/tracks (Kirtan Pothi: tracks attached to a Shabad, and suggested ones), GET /api/pothi/shabads?source= (Shabads with kirtan)
//              GET /api/vyakhya (Vyakhya: katha links with speaker and source credit; hidden rows and sources left out)
//              /api/account/... (Save my progress online: sign up, sign in, sync, download, delete; see backend/accounts.js)
//              GET /tv, /tv/* (the TV app's page; ?ack=1 sets the tv_ack cookie for its photosensitivity notice; see backend/tvgate.js)
//              GET /api/tv_lists (the TV app's own lists), /api/tv/:code/... (Send to TV copies; see backend/tvsync.js)
//              GET /api/onboarding (welcome tour texts, feat_onboarding; see backend/onboarding.js)
//              GET|POST /api/feedback (Send feedback, feat_feedback; see backend/feedback.js)
//              GET /api/kirat, GET|POST /api/kirat/posts, GET /api/kirat/posts/:id, POST /api/kirat/posts/:id/report (Kirat: jobs, businesses, services, requests; approved posts only; feat_kirat; see backend/kirat.js)
//              GET /api/kirtan-library?raga=&ragi=&q=&from=&source=&play=&karaoke=&offset=&limit= (Kirtan library by raga and ragi, feat_kirtan_library; see backend/kirtanlibrary.js)
//              GET /api/links/:list (official SikhNet and SikhLive.com links, one list per folder: kirtan_links, katha_links,
//                videos_links, speeches_links, dhadi_links, paath_links, history_links, amritvela_links, rakhya_links, meditative_links; each behind its switch;
//                see backend/officiallinks.js)
//              GET /api/gurmukhi-sound (approved recordings of letters and words, feat_gurmukhi_sound; see backend/gurmukhisound.js)
//              GET /api/bani_audio (Paath audio, feat_paath_audio: approved links to official players only; see backend/paathaudio.js)
//              GET /api/granth_audio (the Vaaran, Dasam Bani, Bhai Nand Lal Ji and the Rehatname by place, the same switch and the same rule; see backend/granthaudio.js)
//              GET|POST /api/ask, POST /api/ask/feedback (Ask Sangat Saathi, feat_ask_ai and ASK_AI_KEY; see backend/ask.js)
//              GET /api/hukamnama/today, /api/hukamnama/YYYY-MM-DD, /api/hukamnama/archive (Daily Hukamnama, feat_daily_hukamnama; see backend/dailyhukamnama.js)
//              GET /api/news (News headlines, feat_news; see backend/news.js)
//              GET|POST|DELETE /api/alerts (news alerts per paper, feat_news_alerts; the Hukamnama alert, feat_hukamnama_alert; backend/alerts.js)
//              GET|POST|DELETE /api/reminders/push (calendar reminders to a closed browser page, feat_reminders_fix; backend/remindpush.js)
// Admin API:   POST /api/admin/login, POST /api/admin/logout-all, GET /api/admin/schema, GET /api/admin/stats, POST /api/admin/probe,
//              GET /api/admin/library, PUT /api/admin/library (one switch or licence note),
//              GET /api/admin/library/tracks (Play / Preview: every track, a page at a time), GET /api/admin/library/track/:id/lines,
//              POST /api/admin/check-links (Check link: the HTTP result for up to 10 links; headers only, nothing kept),
//              GET /api/admin/preview/affirmations (Preview: the phone app's built-in affirmation themes and lines),
//              GET|PUT /api/admin/pothi, POST /api/admin/pothi/review, GET /api/admin/pothi/suggest, GET /api/admin/vyakhya/coverage, GET /api/admin/:collection (every row), GET /api/admin/accounts (counts only), GET /api/admin/tv-codes, DELETE /api/admin/tv-codes/:code, GET|PUT /api/admin/config,GET /api/admin/export, POST /api/admin/import,
//              GET /api/admin/feedback, GET /api/admin/feedback/export.csv, PUT|DELETE /api/admin/feedback/:id (Feedback inbox),
//              GET /api/admin/kirat, PUT|DELETE /api/admin/kirat/:id, POST /api/admin/kirat/:id/approve|reject|clear-reports (Kirat page: approve, reject, edit, delete, reports),
//              GET /api/kirtan-removed (ids of the Library recordings the owner removed), GET /api/admin/kirtan-library/ids,
//              GET /api/admin/kirtan-removed, POST /api/admin/kirtan-removed/delete|hide|restore|forever (backend/kirtanremoved.js),
//              GET /api/admin/kirtan-library (Kirtan library by raga and ragi: counts, live feeds left in the list, rows for Play / Preview),
//              GET /api/admin/search?q=&limit= (Admin search, feat_admin_search: every list at once; see backend/adminsearch.js),
//              GET /api/admin/ask, POST /api/admin/ask/preview (Ask Sangat Saathi: status, usage counts, Preview),
//              GET /api/admin/hukamnama, GET /api/admin/hukamnama/YYYY-MM-DD, POST /api/admin/hukamnama/refetch (Daily Hukamnama),
//              GET /api/admin/news, PUT /api/admin/news/settings, POST /api/admin/news/fetch,
//              POST /api/admin/news/alerts/:id/approve|reject|send (News: sources, the alert log, Pause all),
//              PUT /api/admin/:collection/order, POST|PUT|DELETE /api/admin/:collection[/:id]
// Dashboard:   GET /admin
const http = require('http');
const adminProbe = require('./adminprobe');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
// Safe writes (temporary file, then rename) and what a caller is told when a request fails (docs/BACKEND-SECURITY.md).
const { damagedIn, writeAtomic, writeVersion } = require('./atomicjson');
const httpError = require('./httperror');
// Every request gets an answer, an uncaught error never ends the server, built answers are kept (H36).
const guard = require('./guard');
const { MAX_PAGE, applySetting, baniIdOf, buildIndex, checkLibrary, checkWords, cleanSettings, wordsSummary } = require('./library');
const { checkKirtanLines, isKirtanFile, kirtanSummary, servable } = require('./kirtanlines');
const adminplay = require('./adminplay');
const linkcheck = require('./linkcheck');
const adminpreview = require('./adminpreview');
const harmonium = require('./harmonium');
const pothi = require('./pothi');
const accounts = require('./accounts');
const vyakhya = require('./vyakhya');
const artists = require('./artists');
const titles = require('./titles');
const tvsync = require('./tvsync');
const tvGate = require('./tvgate');
const babyNames = require('./names');
const feedback = require('./feedback');
const kirat = require('./kirat');
const professionals = require('./professionals');
const onboarding = require('./onboarding');
const listenfail = require('./listenfail');
const radioCheck = require('./radiocheck');
const libraryHealth = require('./libraryhealth');
const paathaudio = require('./paathaudio');
const granthaudio = require('./granthaudio');
const gurmukhiSound = require('./gurmukhisound');
const baniaudio = require('./baniaudio');
const calendarDates = require('./calendar');
const listen = require('./listenseed');
const pictures = require('./pictures');
const review = require('./review');
const kirtanLib = require('./kirtanlibrary');
const ragiDisplay = require('./ragidisplay');
const kirtanRaags = require('./kirtanraags');
const kirtanLocal = require('./kirtanlocal');
const ownNames = require('./ownnames');
const localLibrary = require('./locallibrary');
const rowHide = require('./rowhide');
const kirtanRemoved = require('./kirtanremoved');
const singPitch = require('./singpitch');
const singWords = require('./singwords');
const shabadNotes = require('./shabadnotes');
const ragiNames = require('./raginames');
const { filterRows } = require('./searchkey.js');
const adminsearch = require('./adminsearch');
const structure = require('./structure');
const appWordsMod = require('./appwords');
const readerPack = require('./readerpack');
const dailyCopy = require('./dailycopy');
const structureStore = require('./structurestore');
const structureAdmin = require('./structureadmin');
const structureMore = require('./structuremore');
const ask = require('./ask');
const dailyHukamnama = require('./dailyhukamnama');
const alerts = require('./alerts');
const news = require('./news');
const officialLinks = require('./officiallinks');
const pointsApiMod = require('./pointsapi');
// The one media resolver (owner v5, part 1.2): every media address gets native-audio, native-video, official-embed or blocked.
const media = require('./mediaresolve');
const cannotPlay = require('./cannotplay');

guard.stayUp();
const PORT = Number(process.env.PORT || 4000);
const SEED_DIR = path.join(__dirname, '..', 'src', 'data', 'seed');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const loudness = require('./loudness').store(DATA_DIR);
const sehaj = require('./sehaj');
const affirmWindows = require('./affirmwindows');
const phoneApp = require('./phoneapp');
const appUpdates = require('./appupdates');
const sehajCorrectedDir = process.env.SEHAJ_CORRECTED_DIR || path.join(DATA_DIR, 'sehaj-corrected');
const avLocal = require('./amritvelalocal');
const avLocalDir = process.env.AMRITVELA_LOCAL_DIR || path.join(DATA_DIR, 'amritvela-audio');
const avLocalAudio = sehaj.audio(avLocalDir, '', () => avLocal.allowedNames(avLocalDir), avLocal.EXT);
const sehajDir = process.env.SEHAJ_AUDIO_DIR || path.join(DATA_DIR, 'sehaj-audio');
const sehajAudio = sehaj.audio(sehajDir, sehajCorrectedDir);
// Sankat Mochan Shabad: the paath of each shabad by itself, cut from the owner's 98 recordings (docs/RAKHYA.md, Paath).
const rakhyaPaath = sehaj.audio(process.env.RAKHYA_PAATH_DIR || path.join(DATA_DIR, 'sankat-paath'), '', new Set(require('../src/data/sankat_mochan.json').rows.flatMap((r) => [r.a && r.a[0], r.k && r.k[0]].filter(Boolean))));
// FRAMECHECK_ALLOW_PRIVATE=1 is for the tests only (their stand-in sites run on this machine).
const frameCheck = require('./framecheck').create({ dataDir: DATA_DIR, allowPrivate: process.env.FRAMECHECK_ALLOW_PRIVATE === '1' });
// Recordings on a SikhNet Play or SikhLive.com page, for the app's own player (backend/pageaudio.js).
const pageAudio = require('./pageaudio').create();
// Saved pages of four sites that refuse framing, for the app's own reader (backend/savedpages.js; saved by
// backend/scripts/save-pages.js into DATA_DIR/saved_pages).
const savedPages = require('./savedpages').create({ dataDir: DATA_DIR });
const { limitKey, namedVisitor, isShared, unnamed, inGroup, limiter } = require('./clientip');
const adminOrigin = require('./adminorigin');
const signinLimit = require('./signinlimit');
const helpersMod = require('./helpers');
const changelog = require('./changelog');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-me';
// With the default password the dashboard only accepts sign-ins from this computer, so a server started
// without ADMIN_PASSWORD can't be taken over from the internet.
const DEFAULT_PASSWORD = ADMIN_PASSWORD === 'change-me';
if (DEFAULT_PASSWORD) console.warn('WARNING: using default admin password; sign-in works from this computer only. Set ADMIN_PASSWORD before deploying.');
// A set but short password still works (the owner chose it), but is easy to guess: say so at every start.
const MIN_PASSWORD = 12;
if (!DEFAULT_PASSWORD && ADMIN_PASSWORD.length < MIN_PASSWORD) console.warn(`WARNING: ADMIN_PASSWORD is short (${ADMIN_PASSWORD.length} characters). Use at least ${MIN_PASSWORD}, for example four or five unrelated words.`);
const isLoopback = (ip) => ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
// A tunnel (cloudflared, ngrok) or a proxy on this computer connects from 127.0.0.1, so the address alone does not
// prove the person is at this computer. With the default password (owner v5, part 2.8), sign-in is also refused when the
// request names another host or carries any forwarding header a tunnel, CDN or proxy adds. Then only a browser on this
// computer, at localhost, can sign in.
const FORWARD_HEADERS = ['x-forwarded-for', 'x-forwarded-host', 'x-forwarded-proto', 'forwarded', 'x-real-ip', 'cf-connecting-ip', 'cf-ray', 'cf-visitor', 'cdn-loop', 'true-client-ip', 'x-original-host', 'via', 'x-sangat-visitor'];
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const viaTunnel = (req) => !LOCAL_HOST.test(String(req.headers.host || '')) || FORWARD_HEADERS.some((h) => req.headers[h] != null);
// Behind a reverse proxy (Caddy), the client address is the last X-Forwarded-For entry, which the proxy adds.
// X-Forwarded-For is only believed when TRUST_PROXY=1 and the request really comes from a proxy next to this
// server (this machine or a private container network such as Docker's). A client that reaches port 4000 directly
// from outside cannot pick its own address and so cannot get round the per-address limits (audit M2).
const FROM_PROXY = /^(127\.|::1$|::ffff:127\.|10\.|172\.(1[6-9]|2\d|3[01])\.|::ffff:10\.|::ffff:172\.(1[6-9]|2\d|3[01])\.|f[cd][0-9a-f]{2}:)/i;
// PROXY_KEY: our own Worker in front names the visitor (backend/clientip.js namedVisitor).
const PROXY_KEY = process.env.PROXY_KEY || '';
if (PROXY_KEY && PROXY_KEY.length < 16) console.warn('WARNING: PROXY_KEY is too short to be used; give it at least 16 random characters.');
// The address itself. Signing in to the dashboard goes by this one.
function addressOf(req) {
  const named = PROXY_KEY && namedVisitor(req.headers, PROXY_KEY);
  if (named) return limitKey(named);
  const peer = req.socket.remoteAddress || '';
  const fwd = process.env.TRUST_PROXY === '1' && FROM_PROXY.test(peer) ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() : '';
  return limitKey(fwd || peer); // an IPv6 address counts as its /64, so a limit cannot be walked round (backend/clientip.js)
}
// Who a limit counts: the address, or for visitors nobody names their browser's own words (backend/clientip.js).
function clientIp(req) {
  const ip = addressOf(req);
  return isShared(ip, viaTunnel(req)) ? unnamed(req.headers) : ip;
}
const GROUP_CHANGES = limiter(600, 3600000, { group: 10 }); // changes an hour: one unnamed visitor, and all of them together

fs.mkdirSync(DATA_DIR, { recursive: true });
// Official links: rows stored before the media folders were split move to their own folder lists (backend/linksmove.js).
{ const m = require('./linksmove').moveStoredLinks(DATA_DIR, SEED_DIR); if (m.changed) console.log('Official links moved to their folders:', JSON.stringify({ moved: m.moved, placed: m.placed })); }
// The dead Flash video pages go, and the working videos come once (backend/deadlinks.js, owner 29 Dec 2026).
{ const r = require('./deadlinks').takeOutDead(DATA_DIR, SEED_DIR); if (Object.keys(r).length) console.log('Dead video pages replaced:', JSON.stringify(r)); }
// New starter rows of the Review queue's lists and of the recordings reach a server that already has data, waiting for the owner (backend/startersync.js).
{ const r = require('./startersync').syncStarters(DATA_DIR, SEED_DIR); if (Object.keys(r).length) console.log('New starter rows, waiting for the owner:', JSON.stringify(r)); }
{ const r = calendarDates.syncCalendar(DATA_DIR, SEED_DIR); if (r) console.log('Calendar brought up to date:', JSON.stringify(r)); }

// Learn Gurmukhi / Punjabi content rules. No Gurbani text goes in these collections unless it has been checked against BaniDB.
const LEARN_THEMES = ['greetings', 'family', 'body', 'food', 'animals', 'nature', 'home', 'clothes', 'colours', 'numbers', 'time', 'actions', 'feelings', 'places', 'sangat', 'school', 'travel', 'other'];
const REVIEW_OPTIONS = ['needs review', 'checked'];
// New history and learning items (sakhis, historical Gurdwaras, personalities, terms, About Sikhism): also 'hidden'
// (owner v5, part 2.1: the Review queue's Hide). Only 'checked' rows reach the public (backend/review.js).
const ITEM_REVIEW_OPTIONS = ['needs review', 'checked', 'hidden'];
const SOURCES_HINT = 'Only facts that can be checked in a reliable source. Name the work (and page or article) for each fact; no invented dates, quotes or Gurbani.';
const REVIEW_TEXT_HINT = 'needs review until the owner (and a Punjabi and Hindi reader for the translations) has checked the text and the sources.';
// Calendar event types (the app's filter and dot colours, src/calendar/logic.ts CATEGORIES). Keep the two in sync.
const EVENT_CATEGORIES = ['Gurpurab', 'Historical', 'Shaheedi', 'Bhagat', 'Sangrand', 'Puranmashi', 'Masya', 'Panchami', 'Other'];
// The lessons of Speak Punjabi, the same ids as SPEAK_LESSONS in src/learn/speak.ts (src/learn/speak.test.mjs compares them).
const SPEAK_LESSON_IDS = ['meet', 'live', 'again', 'family', 'tea', 'shop', 'way', 'phone', 'day', 'invite'];
const SPEAK_PARTS = ['line', 'change', 'they say', 'you say'];
const REVIEW_HINT = 'Set to checked only after a Punjabi speaker has read the Gurmukhi, the spelling in English letters and the meaning.';
const END_MARK = /\s*[।?!.]+$/;
const lines = (v) => String(v || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const gurmukhiOnly = (v, what) => (/[਀-੿]/.test(v) && !/[A-Za-z]/.test(v) ? '' : `${what} must be written in Gurmukhi (no English letters)`);
const squash = (v) => String(v || '').normalize('NFC').trim().replace(END_MARK, '').replace(/\s+/g, ' ').trim();
function checkSplit(v, sentence) {
  const parts = v.split('|').map((p) => p.trim());
  if (parts.length < 2 || parts.some((p) => !p)) return 'Use at least two bubbles separated by |, none empty';
  return squash(parts.join(' ')) === squash(sentence) ? '' : 'The bubbles joined with spaces must give the sentence (without its end mark)';
}
function sameLines(v, gurmukhi, what) {
  const n = lines(gurmukhi).length;
  return lines(v).length === n ? '' : `${what} needs ${n} line${n === 1 ? '' : 's'}, one for each Gurmukhi line`;
}
const checkGlossary = (v) => { const bad = lines(v).findIndex((l) => !/^[^=]+=[^=]+$/.test(l)); return bad < 0 ? '' : `Line ${bad + 1} must look like ਸ਼ਬਦ = meaning`; };
// Learn Harmonium content rules. Tunes must be the owner's own or licensed: no notation of existing songs or shabads.
const LESSON_CODES = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'H10'];
const NOTATION_HINT = "S R G M P D N natural, r g d n komal, M# tivra Ma; S' high, N, low; S:2 two beats, - hold one more beat, _ rest, S+G+P chord, | bar line. The full key is in the app (Learn Harmonium > Notation key).";
const HARMONIUM_LICENCE_HINT = 'Who wrote it and on what terms, e.g. "Written for Sangat Saathi by the owner, 2026" or "Licensed by the composer in writing, 2026-10".';
const RIGHTS_NOTICE = 'Add only tunes and exercises you wrote yourself or have written permission to use. Do not add notation of existing songs, film tunes or shabad kirtan melodies composed by others: they can be protected by copyright, even when the words are Gurbani.';
const PIECE_LESSON = { key: 'lesson', label: 'Lesson it belongs to', type: 'select', options: LESSON_CODES, required: true };
const PIECE_REQUIRED = { key: 'required', label: 'Needed to finish the lesson?', type: 'select', options: ['lesson', 'extra practice'],
  hint: 'Lesson pieces must all be played through to finish the lesson. Extra practice is optional. Within a lesson, pieces show in the order of this list.' };
const PIECE_TEMPO = { key: 'tempo', label: 'Tempo (beats per minute, 30 to 200)', type: 'text', required: true, check: harmonium.checkTempo };
const PIECE_LICENCE = { key: 'licence', label: 'Licence: who wrote it and on what terms', type: 'text', required: true, hint: HARMONIUM_LICENCE_HINT };
// The owner's own Punjabi and Hindi for a harmonium row, all optional: titlePa, titleHi ... An empty box shows the app's draft.
const OWN_WORDS_HINT = 'Optional. Leave it empty to show the app\'s own draft where there is one, or else the English. If you change the English above, change this too.';
const ownWords = (keys) => ['Pa', 'Hi'].flatMap((l) => keys.map(([key, label, type]) => ({ key: key + l, label: l === 'Pa' ? `${label} in Punjabi (Gurmukhi)` : `${label} in Hindi`, type, hint: OWN_WORDS_HINT })));
const GURU_IDS = Array.from({ length: 10 }, (_, i) => `g${i + 1}`);
const FACT_FIELDS = [['father', 'Father'], ['mother', 'Mother'], ['wife', 'Married to'], ['children', 'Children'], ['towns', 'Towns and places'], ['jotiJot', 'Joti jot (or shaheedi), date and place'], ['bani', 'Bani']];
const PICTURE_KINDS = ['Guru painting', 'Heritage', 'Topic'];
const TOPIC_KINDS = ['Bhagats', 'Takhts', 'Beliefs', 'Practices', 'Days', 'History', 'Books'];
const QUESTION_TOPICS = ['Beliefs', 'Guru Granth Sahib Ji', 'Daily life', 'At the Gurdwara', 'Family and days'];
const JOURNEY_PARTS = ['Start', 'East', 'South', 'North', 'West', 'Home'];
// Field definitions drive both validation and the admin form.
// A line of Positive affirmations, in any of its three languages: short, and never Gurbani.
const affirmLine = (v) => (String(v || '').trim().length > 60 ? 'Keep it to 60 letters or fewer.'
  : /[॥ੴ]/.test(String(v || '')) ? 'Gurbani is never used here (no verse marks or Ik Onkar sign). Write your own words.' : null);
const SCHEMA = {
  sakhis: { label: 'Sakhis', columns: ['title', 'guru', 'summary', 'review'], fields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'guru', label: 'Guru / Person', type: 'text' },
    { key: 'summary', label: 'One-line summary', type: 'text' },
    { key: 'body', label: 'Story (your own words)', type: 'textarea', required: true },
    { key: 'lesson', label: 'What it teaches (optional)', type: 'textarea' },
    // Punjabi and Hindi (owner request v4, part 2b): shown only while feat_sakhis_more shows them (backend/review.js).
    { key: 'titlePa', label: 'Title in Punjabi (Gurmukhi)', type: 'text' },
    { key: 'summaryPa', label: 'Summary in Punjabi', type: 'text' },
    { key: 'bodyPa', label: 'Story in Punjabi (your own words)', type: 'textarea' },
    { key: 'lessonPa', label: 'What it teaches, in Punjabi', type: 'textarea' },
    { key: 'titleHi', label: 'Title in Hindi', type: 'text' },
    { key: 'summaryHi', label: 'Summary in Hindi', type: 'text' },
    { key: 'bodyHi', label: 'Story in Hindi (your own words)', type: 'textarea' },
    { key: 'lessonHi', label: 'What it teaches, in Hindi', type: 'textarea' },
    { key: 'audio', label: 'Story read aloud in English (https address of the recording)', type: 'url', hint: 'A recording made by a person you know, or one you may use. It plays only when the box below says who reads it. Never a computer voice.' },
    { key: 'audioPa', label: 'Story read aloud in Punjabi (https address of the recording)', type: 'url' },
    { key: 'audioHi', label: 'Story read aloud in Hindi (https address of the recording)', type: 'url' },
    { key: 'audioBy', label: 'Who reads it (shown in the app; without a name nothing plays)', type: 'text' },
    { key: 'sources', label: 'Sources the facts were checked in (one per line)', type: 'textarea', hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, blankLabel: 'Approved (no review needed)', hint: REVIEW_TEXT_HINT } ] },
  // Owner request v4, part 2c-f: our own words, facts from the sources recorded on each row, every starter row
  // "needs review". Each list is behind its own switch (backend/review.js), "review" by default.
  historic_gurdwaras: { label: 'Historical Gurdwaras', adminList: true, columns: ['name', 'place', 'country', 'review'],
    filters: [{ key: 'country', label: 'Country', options: ['India', 'Pakistan'] }, { key: 'review', label: 'Review', options: ITEM_REVIEW_OPTIONS }], fields: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'gurmukhi', label: 'Name in Gurmukhi', type: 'text' },
    { key: 'place', label: 'Town or city, state or province', type: 'text', required: true },
    { key: 'country', label: 'Country', type: 'select', options: ['India', 'Pakistan'], required: true },
    { key: 'lat', label: 'Latitude (decimal degrees, for the map)', type: 'text', check: (v) => (!v || (/^-?\d+(\.\d+)?$/.test(v) && Math.abs(+v) <= 90) ? '' : 'a number from -90 to 90') },
    { key: 'lon', label: 'Longitude (decimal degrees, for the map)', type: 'text', check: (v) => (!v || (/^-?\d+(\.\d+)?$/.test(v) && Math.abs(+v) <= 180) ? '' : 'a number from -180 to 180') },
    { key: 'guru', label: 'Linked with (Guru or person)', type: 'text' },
    { key: 'history', label: 'History (your own words; blank line = new paragraph)', type: 'textarea', required: true },
    { key: 'historyPa', label: 'History in Punjabi (ਪੰਜਾਬੀ; shown when the app is in Punjabi; blank = English is shown)', type: 'textarea' },
    { key: 'historyHi', label: 'History in Hindi (हिंदी; shown when the app is in Hindi; blank = English is shown)', type: 'textarea' },
    { key: 'sources', label: 'Sources (one per line)', type: 'textarea', required: true, hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  personalities: { label: 'Sikh personalities and martyrs', adminList: true, columns: ['name', 'years', 'kind', 'review'],
    filters: [{ key: 'kind', label: 'Kind', options: ['Martyr', 'Warrior', 'Scholar', 'Sevadar', 'Leader'] }, { key: 'review', label: 'Review', options: ITEM_REVIEW_OPTIONS }], fields: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'gurmukhi', label: 'Name in Gurmukhi', type: 'text' },
    { key: 'years', label: 'Years (as the sources give them; write c. or "dates differ" when unsure)', type: 'text' },
    { key: 'kind', label: 'Kind', type: 'select', options: ['Martyr', 'Warrior', 'Scholar', 'Sevadar', 'Leader'], blankLabel: 'Not set' },
    { key: 'summary', label: 'One line', type: 'text', required: true },
    { key: 'summaryPa', label: 'One line in Punjabi (ਪੰਜਾਬੀ; blank = English is shown)', type: 'text' },
    { key: 'summaryHi', label: 'One line in Hindi (हिंदी; blank = English is shown)', type: 'text' },
    { key: 'body', label: 'Short page (your own words; blank line = new paragraph)', type: 'textarea', required: true },
    { key: 'bodyPa', label: 'Short page in Punjabi (ਪੰਜਾਬੀ; blank line = new paragraph; blank = English is shown)', type: 'textarea' },
    { key: 'bodyHi', label: 'Short page in Hindi (हिंदी; blank line = new paragraph; blank = English is shown)', type: 'textarea' },
    { key: 'sources', label: 'Sources (one per line)', type: 'textarea', required: true, hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  sikh_terms: { label: 'Sikh terms', adminList: true, columns: ['term', 'gurmukhi', 'review'],
    filters: [{ key: 'review', label: 'Review', options: ITEM_REVIEW_OPTIONS }], fields: [
    { key: 'term', label: 'Term (English letters)', type: 'text', required: true },
    { key: 'gurmukhi', label: 'Term in Gurmukhi', type: 'text', required: true },
    { key: 'hindi', label: 'Term in Hindi (Devanagari)', type: 'text' },
    { key: 'en', label: 'Meaning in English', type: 'textarea', required: true },
    { key: 'pa', label: 'Meaning in Punjabi', type: 'textarea' },
    { key: 'hi', label: 'Meaning in Hindi', type: 'textarea' },
    { key: 'sources', label: 'Sources (one per line)', type: 'textarea', hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  about_sikhism: { label: 'About Sikhism', columns: ['heading', 'headingPa', 'review'], fields: [
    { key: 'heading', label: 'Heading (English)', type: 'text', required: true },
    { key: 'en', label: 'Text in English (blank line = new paragraph)', type: 'textarea', required: true },
    { key: 'headingPa', label: 'Heading in Punjabi', type: 'text' },
    { key: 'pa', label: 'Text in Punjabi', type: 'textarea' },
    { key: 'headingHi', label: 'Heading in Hindi', type: 'text' },
    { key: 'hi', label: 'Text in Hindi', type: 'textarea' },
    { key: 'sources', label: 'Sources (one per line)', type: 'textarea', hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  // Facts, pictures, questions and journeys (27 December 2026): each behind its own switch in backend/review.js.
  guru_facts: { label: 'Facts about the Gurus', adminList: true, columns: ['name', 'towns', 'review'],
    filters: [{ key: 'review', label: 'Review', options: ITEM_REVIEW_OPTIONS }], fields: [
    { key: 'guru', label: 'Guru (g1 to g10)', type: 'select', options: GURU_IDS, required: true },
    { key: 'name', label: 'Name', type: 'text', required: true },
    ...FACT_FIELDS.flatMap(([key, label]) => [{ key, label, type: 'text' }, { key: key + 'Pa', label: `${label} in Punjabi`, type: 'text' }, { key: key + 'Hi', label: `${label} in Hindi`, type: 'text' }]),
    { key: 'sources', label: 'Sources (one per line)', type: 'textarea', required: true, hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  pictures: { label: 'Pictures', adminList: true, columns: ['title', 'maker', 'licence', 'review'],
    filters: [{ key: 'kind', label: 'Kind', options: PICTURE_KINDS }, { key: 'review', label: 'Review', options: ITEM_REVIEW_OPTIONS }], fields: [
    { key: 'title', label: 'What it shows', type: 'text', required: true },
    { key: 'titlePa', label: 'What it shows, in Punjabi', type: 'text' },
    { key: 'titleHi', label: 'What it shows, in Hindi', type: 'text' },
    { key: 'kind', label: 'Kind', type: 'select', options: PICTURE_KINDS, required: true },
    { key: 'guru', label: 'On the page of which Guru (g1 to g10; blank for a place)', type: 'select', options: GURU_IDS, blankLabel: 'None (a place)' },
    { key: 'gurdwara', label: 'On which historical Gurdwara (its id there, like "hg-patna"; blank = none)', type: 'text', check: (v) => (!v || /^[\w-]{1,60}$/.test(v) ? '' : 'an id like "hg-patna"') },
    { key: 'image', label: 'Address of the picture file', type: 'text', required: true, check: (v) => (pictures.imageOk(v) ? '' : 'must start with https://commons.wikimedia.org/ or https://upload.wikimedia.org/') },
    { key: 'size', label: 'Size of the whole picture, when only a part is shown (width x height)', type: 'text', check: (v) => (!v || /^\d{2,5}x\d{2,5}$/.test(v) ? '' : 'like 1920x1473') },
    { key: 'crop', label: 'Part to show: left, top, width, height, each from 0 to 1 (blank = the whole picture)', type: 'text', check: (v) => (!v || (v.split(',').length === 4 && v.split(',').every((n) => n.trim() !== '' && +n >= 0 && +n <= 1)) ? '' : 'four numbers from 0 to 1 with commas') },
    { key: 'page', label: 'Its own page (picture, maker and licence)', type: 'url', required: true },
    { key: 'maker', label: 'Who made it', type: 'text', required: true },
    { key: 'date', label: 'When', type: 'text' },
    { key: 'licence', label: 'Licence', type: 'text', required: true },
    { key: 'note', label: 'Note', type: 'textarea' },
    { key: 'checkedOn', label: 'Licence read on (YYYY-MM-DD)', type: 'text' },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  questions: { label: 'Common questions', adminList: true, columns: ['question', 'topic', 'review'],
    filters: [{ key: 'topic', label: 'Topic', options: QUESTION_TOPICS }, { key: 'review', label: 'Review', options: ITEM_REVIEW_OPTIONS }], fields: [
    { key: 'topic', label: 'Topic', type: 'select', options: QUESTION_TOPICS, required: true },
    { key: 'question', label: 'Question', type: 'text', required: true },
    { key: 'questionPa', label: 'Question in Punjabi', type: 'text' },
    { key: 'questionHi', label: 'Question in Hindi', type: 'text' },
    { key: 'answer', label: 'Answer (your own words)', type: 'textarea', required: true },
    { key: 'answerPa', label: 'Answer in Punjabi', type: 'textarea' },
    { key: 'answerHi', label: 'Answer in Hindi', type: 'textarea' },
    { key: 'sources', label: 'Sources (one per line)', type: 'textarea', required: true, hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  topics: { label: 'Know Sikhi', adminList: true, columns: ['name', 'kind', 'one', 'review'],
    filters: [{ key: 'kind', label: 'Kind', options: TOPIC_KINDS }, { key: 'review', label: 'Review', options: ITEM_REVIEW_OPTIONS }], fields: [
    { key: 'kind', label: 'Kind', type: 'select', options: TOPIC_KINDS, required: true },
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'namePa', label: 'Name, in Punjabi', type: 'text' },
    { key: 'nameHi', label: 'Name, in Hindi', type: 'text' },
    { key: 'also', label: 'Other names it is known by, in any of the three languages, with | between them', type: 'text' },
    { key: 'picture', label: 'Its picture (the id of a row of Pictures; blank = none)', type: 'text', check: (v) => (!v || /^[\w-]{1,60}$/.test(v) ? '' : 'an id of a picture') },
    { key: 'one', label: 'One or two lines that say it all', type: 'text', required: true },
    { key: 'onePa', label: 'One or two lines that say it all, in Punjabi', type: 'text' },
    { key: 'oneHi', label: 'One or two lines that say it all, in Hindi', type: 'text' },
    { key: 'glance', label: 'At a glance: up to five lines, each: what | answer', type: 'textarea' },
    { key: 'glancePa', label: 'At a glance: up to five lines, each: what | answer, in Punjabi', type: 'textarea' },
    { key: 'glanceHi', label: 'At a glance: up to five lines, each: what | answer, in Hindi', type: 'textarea' },
    { key: 'timeline', label: 'The years: one to a line, each: year | what happened', type: 'textarea' },
    { key: 'timelinePa', label: 'The years: one to a line, each: year | what happened, in Punjabi', type: 'textarea' },
    { key: 'timelineHi', label: 'The years: one to a line, each: year | what happened, in Hindi', type: 'textarea' },
    { key: 'parts', label: 'The text: short parts of up to 50 words, each with a line ## and its heading above it', type: 'textarea', required: true },
    { key: 'partsPa', label: 'The text: short parts of up to 50 words, each with a line ## and its heading above it, in Punjabi', type: 'textarea' },
    { key: 'partsHi', label: 'The text: short parts of up to 50 words, each with a line ## and its heading above it, in Hindi', type: 'textarea' },
    { key: 'related', label: 'What it leads to, with | between them (like "guru:g6 | place:hg-patna | term:Langar | topic:seva")', type: 'text' },
    { key: 'sources', label: 'Sources (one per line)', type: 'textarea', required: true, hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  journeys: { label: 'Journeys of Guru Nanak Dev Ji', adminList: true, columns: ['place', 'part', 'review'],
    filters: [{ key: 'part', label: 'Part', options: JOURNEY_PARTS }, { key: 'review', label: 'Review', options: ITEM_REVIEW_OPTIONS }], fields: [
    { key: 'part', label: 'Part of the journeys', type: 'select', options: JOURNEY_PARTS, required: true },
    { key: 'place', label: 'Place', type: 'text', required: true },
    { key: 'placePa', label: 'Place in Punjabi', type: 'text' },
    { key: 'placeHi', label: 'Place in Hindi', type: 'text' },
    { key: 'lat', label: 'Latitude (decimal degrees, for the map)', type: 'text', check: (v) => (!v || (/^-?\d+(\.\d+)?$/.test(v) && Math.abs(+v) <= 90) ? '' : 'a number from -90 to 90') },
    { key: 'lon', label: 'Longitude (decimal degrees, for the map)', type: 'text', check: (v) => (!v || (/^-?\d+(\.\d+)?$/.test(v) && Math.abs(+v) <= 180) ? '' : 'a number from -180 to 180') },
    { key: 'story', label: 'What happened here (your own words)', type: 'textarea', required: true },
    { key: 'storyPa', label: 'What happened here, in Punjabi', type: 'textarea' },
    { key: 'storyHi', label: 'What happened here, in Hindi', type: 'textarea' },
    { key: 'sources', label: 'Sources (one per line)', type: 'textarea', required: true, hint: SOURCES_HINT },
    { key: 'review', label: 'Review', type: 'select', options: ITEM_REVIEW_OPTIONS, hint: REVIEW_TEXT_HINT } ] },
  gurus: { label: 'Gurus', fields: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'years', label: 'Years', type: 'text' },
    { key: 'gurgaddi', label: 'Guruship', type: 'text' },
    { key: 'born', label: 'Born (date, mark approx. if unsure)', type: 'text' },
    { key: 'place', label: 'Place of birth', type: 'text' },
    { key: 'essence', label: 'Short description', type: 'textarea' },
    { key: 'essencePa', label: 'Short description in Punjabi (ਪੰਜਾਬੀ; blank = English is shown)', type: 'textarea' },
    { key: 'essenceHi', label: 'Short description in Hindi (हिंदी; blank = English is shown)', type: 'textarea' },
    { key: 'summary', label: 'Life summary (your own words; blank line = new paragraph)', type: 'textarea' },
    { key: 'summaryPa', label: 'Life summary in Punjabi (ਪੰਜਾਬੀ; blank line = new paragraph; blank = English is shown)', type: 'textarea' },
    { key: 'summaryHi', label: 'Life summary in Hindi (हिंदी; blank line = new paragraph; blank = English is shown)', type: 'textarea' },
    { key: 'teachings', label: 'Key teachings (one per line)', type: 'textarea' },
    { key: 'teachingsPa', label: 'Key teachings in Punjabi (one per line; blank = English is shown)', type: 'textarea' },
    { key: 'teachingsHi', label: 'Key teachings in Hindi (one per line; blank = English is shown)', type: 'textarea' } ] },
  // Radio stations and Kirtan library (backend/listenseed.js). The starter rows link each source's own page or official
  // player with credit (npm run seed:radio, npm run seed:kirtan; docs/LISTEN-SOURCES.md). adminList: the dashboard reads
  // every row from /api/admin/:collection; the app gets only the shown ones (status hidden or needs review are left out).
  radio: { label: 'Radio stations', adminList: true, columns: ['name', 'kind', 'status', 'checked'],
    filters: [{ key: 'kind', label: 'Kind', options: listen.RADIO_KINDS }, { key: 'status', label: 'Status', options: listen.STATUS, blank: 'shown', names: { hidden: 'Hidden (not 24h)' } }],
    fields: listen.RADIO_FIELDS },
  // Kirtan library: recordings and archives only (backend/kirtanlibrary.js). A live feed is refused here: it belongs in
  // Radio stations. The grouped view by raga and ragi, with the Library's kirtan tracks, is "Kirtan library by raga".
  kirtan: { label: 'Kirtan library', adminList: true, columns: ['title', 'raga', 'artist', 'kind', 'status', 'checked'],
    filters: [{ key: 'raga', label: 'Raga', options: listen.RAGA_OPTIONS, blank: 'Many ragas / not set' }, { key: 'kind', label: 'Kind', options: listen.KIRTAN_KINDS },
      { key: 'status', label: 'Status', options: listen.STATUS, blank: 'shown' }],
    fields: listen.KIRTAN_FIELDS,
    check: (row) => (kirtanLib.isLiveFeed(row) ? { field: 'url', msg: kirtanLib.LIVE_NOTE } : null) },
  // Most Gurpurabs follow the lunar (Nanakshahi/Bikrami) calendar and move every year, so they are entered once per year.
  // The full calendar is generated (npm run calendar:generate -- <year>) and added with npm run seed:calendar; see docs/CALENDAR.md.
  // adminList: the dashboard reads /api/admin/events, never the public /api/events that phones may cache for a minute.
  events: { label: 'Calendar events', adminList: true, columns: ['date', 'title', 'category', 'review'],
    filters: [{ key: 'category', label: 'Type', options: EVENT_CATEGORIES }, { key: 'review', label: 'Review', options: ['needs review', 'checked'] }],
    fields: [
    { key: 'date', label: 'Date (MM-DD every year, YYYY-MM-DD one year only. Lunar dates move: add them each year as YYYY-MM-DD)', type: 'text', required: true,
      hint: 'Examples: 04-14 (every year), 2027-01-15 (that year only). Check each date with your Gurdwara committee before publishing.',
      check: (v) => {
        const m = /^(?:(\d{4})-)?(\d{2})-(\d{2})$/.exec(v);
        if (!m) return 'Date must be MM-DD (every year, e.g. 04-14) or YYYY-MM-DD (one year, e.g. 2027-01-15)';
        const y = m[1] ? Number(m[1]) : 2000, mo = Number(m[2]), d = Number(m[3]); // 2000 is a leap year, so 02-29 is allowed as MM-DD
        if (m[1] && (y < 1900 || y > 2100)) return 'Year must be between 1900 and 2100';
        if (mo < 1 || mo > 12) return `Month must be 01 to 12 (got ${m[2]})`;
        const days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
        if (d < 1 || d > days) return `Day must be 01 to ${days} for month ${m[2]}${m[1] ? ' in ' + y : ''} (got ${m[3]})`;
        return '';
      } },
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'gurmukhi', label: 'Title in Gurmukhi (optional)', type: 'text' },
    { key: 'category', label: 'Category (sets the dot colour and the filter in the app)', type: 'select', options: EVENT_CATEGORIES },
    { key: 'note', label: 'Note (shown when the event is opened)', type: 'textarea' },
    { key: 'checked', label: 'Date checked for this year? (no shows "verify this date" in the app)', type: 'select', options: ['yes', 'no'] },
    { key: 'review', label: 'Do calendars differ on this day?', type: 'select', options: REVIEW_OPTIONS, blankLabel: 'No, they agree',
      hint: '"needs review" shows a note in the app that the day should be confirmed with a granthi. Set it to checked once a granthi has confirmed the day (and set the date checked to yes).' } ] },
  // Baby names (feat_names). Served paged from /api/names, not in /api/content (1000+ names). The dashboard lists every
  // row from /api/admin/names and can filter by review and gender. A blank review counts as "needs review".
  names: { label: 'Baby names', adminList: true, fill: babyNames.fill, columns: ['name', 'gurmukhi', 'gender', 'review'],
    filters: [{ key: 'review', label: 'Review', options: REVIEW_OPTIONS, blank: 'needs review' },
      { key: 'gender', label: 'Gender', options: ['M', 'F', 'U'], names: { M: 'Boys', F: 'Girls', U: 'Boy or girl' } }],
    fields: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'meaning', label: 'Meaning', type: 'text' },
    { key: 'meaningPa', label: 'Meaning in Punjabi (blank = the app shows the English)', type: 'text' },
    { key: 'meaningHi', label: 'Meaning in Hindi (blank = the app shows the English)', type: 'text' },
    { key: 'gender', label: 'Gender (M boy, F girl, U unisex)', type: 'select', options: ['M', 'F', 'U'] },
    { key: 'gurmukhi', label: 'Gurmukhi spelling (optional)', type: 'text', check: babyNames.checkGurmukhi },
    { key: 'pronunciation', label: 'Pronunciation note (optional, e.g. HAR-preet)', type: 'text' },
    { key: 'letter', label: 'First Gurmukhi letter, for Naam Karan (blank = from the Gurmukhi spelling)', type: 'select', options: babyNames.AKHAR, check: babyNames.checkLetter, blankLabel: 'From the Gurmukhi spelling' },
    { key: 'origin', label: 'Origin (e.g. Gurbani word, Sikh history, Punjabi tradition)', type: 'text' },
    { key: 'review', label: 'Checked by a Punjabi speaker?', type: 'select', options: REVIEW_OPTIONS, hint: 'Set to checked only after a Punjabi speaker has read the Gurmukhi, the spelling in English letters and the meaning.' } ] },
  // Learn Gurmukhi / Punjabi (feat_games). Every seed row says "needs review" until a Punjabi speaker checks it.
  learn_words: { label: 'Learn: words', columns: ['gurmukhi', 'roman', 'english', 'review'], fields: [
    { key: 'gurmukhi', label: 'Word in Gurmukhi', type: 'text', required: true, check: (v) => gurmukhiOnly(v, 'The word') },
    { key: 'roman', label: 'Spelling in English letters (e.g. paani)', type: 'text', required: true },
    { key: 'english', label: 'English meaning', type: 'text', required: true },
    { key: 'theme', label: 'Theme', type: 'select', options: LEARN_THEMES, required: true },
    { key: 'review', label: 'Checked by a Punjabi speaker?', type: 'select', options: REVIEW_OPTIONS, hint: REVIEW_HINT } ] },
  learn_sentences: { label: 'Learn: sentences', columns: ['gurmukhi', 'english', 'theme', 'review'], fields: [
    { key: 'gurmukhi', label: 'Sentence in Gurmukhi (end with । or ?)', type: 'text', required: true, check: (v) => gurmukhiOnly(v, 'The sentence') },
    { key: 'split', label: 'Word bubbles separated by | (optional; blank = one bubble per word)', type: 'text', check: (v, row) => checkSplit(v, row.gurmukhi),
      hint: 'Only needed when a bubble should hold more than one word, e.g. ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ|ਜੀ. The bubbles joined with spaces must give the sentence without its end mark.' },
    { key: 'roman', label: 'Spelling in English letters', type: 'text', required: true },
    { key: 'english', label: 'English meaning', type: 'text', required: true },
    { key: 'theme', label: 'Theme', type: 'select', options: LEARN_THEMES, required: true },
    { key: 'review', label: 'Checked by a Punjabi speaker?', type: 'select', options: REVIEW_OPTIONS, hint: REVIEW_HINT } ] },
  learn_passages: { label: 'Learn: passages', fields: [
    { key: 'title', label: 'Title in Gurmukhi', type: 'text', required: true, check: (v) => gurmukhiOnly(v, 'The title') },
    { key: 'titleEnglish', label: 'Title in English', type: 'text', required: true },
    { key: 'gurmukhi', label: 'Passage in Gurmukhi (one sentence per line)', type: 'textarea', required: true, check: (v) => gurmukhiOnly(v, 'The passage') },
    { key: 'roman', label: 'Spelling in English letters (optional, same lines as the Gurmukhi)', type: 'textarea', check: (v, row) => sameLines(v, row.gurmukhi, 'Spelling in English letters') },
    { key: 'english', label: 'English meaning (same lines as the Gurmukhi)', type: 'textarea', required: true, check: (v, row) => sameLines(v, row.gurmukhi, 'English meaning') },
    { key: 'glossary', label: 'Word meanings shown on tap (one per line: ਸ਼ਬਦ = meaning)', type: 'textarea', check: checkGlossary },
    { key: 'review', label: 'Checked by a Punjabi speaker?', type: 'select', options: REVIEW_OPTIONS, hint: REVIEW_HINT } ] },
  // Speak Punjabi (feat_speak): every line of the talking lessons (src/learn/speak.ts). The app asks for it on its own
  // (/api/speak_lines), never in /api/content. The order of the rows is the order in the lesson.
  speak_lines: { label: 'Learn: speaking lines', columns: ['gurmukhi', 'english', 'lesson', 'review'], fields: [
    { key: 'lesson', label: 'Lesson', type: 'select', options: SPEAK_LESSON_IDS, required: true },
    { key: 'part', label: 'Part of the lesson', type: 'select', options: SPEAK_PARTS, required: true, hint: 'The first kind is heard, said, then said from memory. The second has one word changed. The last two are the talk at the end, in the order of the rows.' },
    { key: 'gurmukhi', label: 'Line in Gurmukhi (no Gurbani: it is never used for practice)', type: 'text', required: true, check: (v) => gurmukhiOnly(v, 'The line') },
    { key: 'gurmukhiWoman', label: 'The line as a woman says it (only when it differs)', type: 'text', check: (v) => gurmukhiOnly(v, 'The line') },
    { key: 'roman', label: 'Spelling in English letters', type: 'text', required: true },
    { key: 'romanWoman', label: 'Spelling in English letters as a woman says it (only when it differs)', type: 'text' },
    { key: 'english', label: 'English meaning (when the learner answers in the talk: what to say)', type: 'text', required: true },
    { key: 'hindi', label: 'Hindi meaning (when the learner answers in the talk: what to say)', type: 'text' },
    { key: 'review', label: 'Checked by a Punjabi speaker?', type: 'select', options: REVIEW_OPTIONS, hint: REVIEW_HINT } ] },
  // Learn Harmonium (feat_harmonium).
  // The Pa and Hi boxes are optional: the owner's own words, shown before the app's draft (src/harmonium/lessonText.ts).
  harmonium_lessons: { label: 'Harmonium: lessons', unique: 'code', fields: [
    { key: 'code', label: 'Lesson (H1 to H10; each once)', type: 'select', options: LESSON_CODES, required: true },
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'goal', label: 'Goal (one line)', type: 'text', required: true },
    { key: 'body', label: 'Teaching text (blank line = new paragraph)', type: 'textarea', required: true },
    { key: 'tools', label: 'Tools shown in the lesson (comma separated, optional)', type: 'text', check: harmonium.checkTools, hint: `Any of: ${harmonium.TOOLS.join(', ')}.` },
    ...ownWords([['title', 'Title', 'text'], ['goal', 'Goal', 'text'], ['body', 'Teaching text (blank line = new paragraph)', 'textarea']]),
    PIECE_LICENCE ] },
  harmonium_exercises: { label: 'Harmonium: exercises', notice: RIGHTS_NOTICE, fields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'type', label: 'Kind', type: 'select', options: ['finger', 'scale', 'octave', 'alankar', 'notation', 'komal-tivra', 'rhythm', 'voice', 'chord'], required: true },
    PIECE_LESSON, PIECE_REQUIRED,
    { key: 'notation', label: 'Sargam notation', type: 'textarea', required: true, check: harmonium.checkNotation, hint: NOTATION_HINT },
    PIECE_TEMPO,
    { key: 'taal', label: 'Taal for the clap guide (free = none)', type: 'select', options: ['free', 'dadra', 'rupak', 'keherva', 'teentaal'], check: harmonium.checkTaal },
    { key: 'about', label: 'Short tip shown with it', type: 'text' },
    ...ownWords([['title', 'Title', 'text'], ['about', 'Short tip', 'text']]),
    PIECE_LICENCE ] },
  harmonium_melodies: { label: 'Harmonium: melodies', notice: RIGHTS_NOTICE, fields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'about', label: 'Short description', type: 'text' },
    PIECE_LESSON, PIECE_REQUIRED,
    { key: 'notation', label: 'Sargam notation (with beat lengths)', type: 'textarea', required: true, check: harmonium.checkNotation, hint: NOTATION_HINT },
    { key: 'taal', label: 'Taal (free = none)', type: 'select', options: ['free', 'dadra', 'rupak', 'keherva', 'teentaal'], check: harmonium.checkTaal },
    PIECE_TEMPO,
    { key: 'rights', label: 'Whose tune is this?', type: 'select', options: ['original: written for this app', 'my own composition', 'licensed to me (see licence)'], required: true, hint: RIGHTS_NOTICE },
    ...ownWords([['title', 'Title', 'text'], ['about', 'Short description', 'text']]),
    PIECE_LICENCE ] },
  // Vyakhya (feat_vyakhya): katha links by bani or Ang range, and the sources they come from. Links only, with credit.
  vyakhya: { label: 'Vyakhya: katha links', columns: ['title', 'speaker', 'baniId', 'status'], notice: vyakhya.VYAKHYA_NOTICE, check: vyakhya.checkVyakhya,
    fields: vyakhya.VYAKHYA_FIELDS.map((f) => (f.key === 'status' ? { ...f, default: 'needs review' } : f)) },
  // Permission notes are for the dashboard only: the public API sends name, kind and address (vyakhya.publicView).
  sources: { label: 'Vyakhya: sources', columns: ['name', 'kind', 'permission'], notice: vyakhya.SOURCES_NOTICE, unique: 'name', private: true,
    fields: vyakhya.SOURCE_FIELDS.map((f) => (f.key === 'permission' ? { ...f, default: 'not asked' } : f.key === 'hidden' ? { ...f, default: 'no' } : f)) },
  // TV app (tv/): its own lists, separate from the phone's Subliminal Affirmation. Not sent in /api/content.
  // private: the dashboard reads every row (hidden ones too) from /api/admin/tv_lists; the TV reads the shown ones.
  tv_lists: { label: 'TV: affirmation lists', howto: true, private: true, notice: tvsync.TV_LIST_NOTICE, check: tvsync.checkTvList, fields: tvsync.TV_LIST_FIELDS },
  // Paath audio (feat_paath_audio): links to each bani's official player, with credit. private: the dashboard reads
  // every row (pending ones and permission notes too) from /api/admin/bani_audio; the app gets approved rows only.
  bani_audio: { label: 'Paath audio', private: true, notice: paathaudio.NOTICE, columns: ['title', 'artist', 'baniId', 'permission'],
    filters: [{ key: 'permission', label: 'Permission', options: paathaudio.PERMISSIONS }], fields: paathaudio.FIELDS },
  // Granth audio (feat_paath_audio): the Vaaran, Dasam Bani, Bhai Nand Lal Ji and the Rehatname, by place. private, as above.
  granth_audio: { label: 'Vaaran and Granth audio', private: true, notice: granthaudio.NOTICE, columns: ['title', 'artist', 'covers', 'length', 'permission'],
    filters: [{ key: 'permission', label: 'Permission', options: paathaudio.PERMISSIONS }, { key: 'covers', label: 'How much', options: granthaudio.COVERS }, { key: 'set', label: 'Set', options: [], fromRows: true }], fields: granthaudio.FIELDS },
  // Official links (backend/officiallinks.js): deep links to SikhNet Play and SikhLive.com pages, with credit, one list per
  // folder of the app (Kirtan library, Katha, Videos, Speeches, Dhadi Vaar and SikhSong, Paath, History). adminList: the dashboard reads every
  // row; the app gets the shown ones from /api/links/:list while the list's switch is on (docs/OFFICIAL-LINKS.md).
  ...Object.fromEntries(officialLinks.NAMES.map((n) => [n, { label: officialLinks.LISTS[n].label, adminList: true, columns: ['title', 'section', 'group', 'status', 'checked'],
    notice: `Links only (Read the page here). In the app: ${officialLinks.LISTS[n].where}.`,
    filters: [{ key: 'section', label: 'Section', options: officialLinks.LISTS[n].sections }, { key: 'status', label: 'Status', options: officialLinks.STATUS, blank: 'shown' }],
    fields: officialLinks.fields(n),
    // Gatka and Turban tying videos (owner v5, part 2.2): a row can be shown only with a permission or licence note.
    ...(n === 'videos_links' ? { check: (row) => (['Gatka', 'Turban tying'].includes(row.section) && (row.status || 'shown') === 'shown' && !review.hasPermission(row)
      ? { field: 'license', msg: 'Gatka and Turban tying videos need a permission or licence note (who allows it, and how) before they can be shown. Set Status to needs review until then.' } : null) } : {}) }])),
  // Positive affirmations (feat_affirm_everywhere): the owner's own short lines, shown faintly behind every screen.
  // Never Gurbani: verse marks and the Ik Onkar sign are refused here, and the app drops them again on its side.
  affirm_lines: { label: 'Positive affirmations', howto: true, columns: ['text', 'category', 'active'], notice: 'Short, kind lines of your own (60 letters at most). They fade in and out behind every screen when the switch is on. Give each line in Punjabi and Hindi too, and people see and hear it in the language of their page. Never put Gurbani here. The app shows each line faintly and slowly, and never over Gurbani text.', fields: [
    { key: 'text', label: 'Line', type: 'text', required: true, check: affirmLine },
    // Shown and spoken on the Punjabi and Hindi pages (src/affirmations/everywhere.ts cleanRows). Empty: the line above is used.
    { key: 'pa', label: 'The same line in Punjabi (for the Punjabi pages; empty = the line above is shown)', type: 'text',
      check: (v) => affirmLine(v) || (v && !/[ਅ-ੴ]/.test(String(v)) ? 'Write it in Gurmukhi letters.' : null) },
    { key: 'hi', label: 'The same line in Hindi (for the Hindi pages; empty = the line above is shown)', type: 'text',
      check: (v) => affirmLine(v) || (v && !/[ऄ-ह]/.test(String(v)) ? 'Write it in Hindi letters.' : null) },
    { key: 'category', label: 'List (for example calm, courage, gratitude)', type: 'text' },
    { key: 'active', label: 'Show in app?', type: 'select', options: ['yes', 'no'] } ] },
  // Pangti of the day and status cards (feat_daily_quote, feat_status_cards): which lines may stand alone on a card. It
  // starts empty; the app's own block (src/dailyquote/alone.ts) holds until a granthi has filled it. docs/PANGTI-LINES.md.
  pangti_lines: { label: 'Pangti lines', howto: true, notice: 'Which Gurbani lines may be shown alone on a card or wallpaper. Paste each line exactly as BaniDB writes it. "yes" counts only with the name of the granthi who approved it, and on a day that has approved lines only those are offered. "no" holds a line back for good. With nothing here, the app leaves out lines that name a caste, a community or use harsh words, and every card links to the full shabad.', fields: [
    { key: 'line', label: 'Line in Gurmukhi (pasted from BaniDB)', type: 'text', required: true, check: (v) => (/[਀-੿]/.test(String(v)) ? null : 'Paste the line in Gurmukhi.') },
    { key: 'alone', label: 'May it stand alone?', type: 'select', options: ['no', 'yes'], required: true },
    { key: 'by', label: 'Granthi who approved it (needed for yes; stays in this dashboard)', type: 'text' },
    { key: 'ang', label: 'Ang (optional)', type: 'text' },
    { key: 'note', label: 'Note (optional; stays in this dashboard)', type: 'text' } ],
    check: (row) => (row.alone === 'yes' && !row.by ? { field: 'by', msg: 'A line can be marked yes only with the name of the granthi who approved it.' } : null) },
  // The owner's own checked Gurdwaras by city (src/gurdwaras/checked.ts, docs/CITY-GURDWARAS.md). It starts empty.
  city_gurdwaras: { label: 'Gurdwaras by city', howto: true, notice: 'Your own checked list for the Gurdwaras page, for example the well-known ones of your city. It shows above the map results, whatever the map says. Add a Gurdwara only when you or someone you trust has checked its name, address and place on the map, and write who.', columns: ['city', 'name', 'by', 'active'], fields: [
    { key: 'city', label: 'City or town, as people type it', type: 'text', required: true },
    { key: 'name', label: 'Name of the Gurdwara', type: 'text', required: true },
    { key: 'gurmukhi', label: 'Name in Gurmukhi (optional)', type: 'text' },
    { key: 'address', label: 'Address', type: 'text', required: true },
    { key: 'lat', label: 'Latitude (decimal degrees, from the map)', type: 'text', required: true, check: (v) => (/^-?\d+(\.\d+)?$/.test(v) && Math.abs(+v) <= 90 ? '' : 'a number from -90 to 90') },
    { key: 'lon', label: 'Longitude (decimal degrees, from the map)', type: 'text', required: true, check: (v) => (/^-?\d+(\.\d+)?$/.test(v) && Math.abs(+v) <= 180 ? '' : 'a number from -180 to 180') },
    { key: 'by', label: 'Who checked it, and when (stays in this dashboard)', type: 'text', required: true },
    { key: 'active', label: 'Show in app?', type: 'select', options: ['yes', 'no'] } ] },
  announcements: { label: 'Announcements', columns: ['title', 'body', 'active'], fields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'body', label: 'Message', type: 'textarea' },
    { key: 'active', label: 'Show in app?', type: 'select', options: ['yes', 'no'] } ] },
};
// Collections whose order the admin can change (the app shows them in stored order).
const ORDERABLE = ['speak_lines', 'gurus', 'radio', 'kirtan', 'harmonium_exercises', 'harmonium_melodies', 'tv_lists', 'bani_audio', 'granth_audio'];
// Collections the phone app never receives in /api/content (the TV app reads tv_lists on its own; names come paged from
// /api/names; the calendar, a few hundred dated rows, comes from /api/events; the Kirtan library list, which grows with
// the recorded collection, comes from /api/kirtan, and by raga and ragi from /api/kirtan-library; Radio stations, with
// their official stream and embed player addresses, come from /api/radio, so /api/content stays under 150 KB).
const NOT_IN_CONTENT = ['speak_lines', 'tv_lists', 'names', 'events', 'kirtan', 'radio', 'granth_audio', ...officialLinks.NAMES]; // official links: /api/links/:list
const START_LISTS = ['announcements', 'sources', 'pangti_lines']; // the short lists Home and its cards read: in /api/content/start
// Which feature flag shows each collection in the app (the dashboard puts a status dot next to it).
const COLLECTION_FEATURE = { sakhis: 'feat_sakhis', historic_gurdwaras: 'feat_historic_gurdwaras', personalities: 'feat_personalities', sikh_terms: 'feat_sikh_terms', about_sikhism: 'feat_about_sikhism', guru_facts: 'feat_guru_facts', pictures: 'feat_pictures', questions: 'feat_questions', journeys: 'feat_journeys', topics: 'feat_topics', gurus: 'feat_gurus', radio: 'feat_listen', kirtan: 'feat_listen', events: 'feat_calendar', names: 'feat_names',
  learn_words: 'feat_games', learn_sentences: 'feat_games', learn_passages: 'feat_games', speak_lines: 'feat_speak',
  harmonium_lessons: 'feat_harmonium', harmonium_exercises: 'feat_harmonium', harmonium_melodies: 'feat_harmonium',
  vyakhya: 'feat_vyakhya', sources: 'feat_vyakhya', bani_audio: 'feat_paath_audio', granth_audio: 'feat_paath_audio', pangti_lines: 'feat_daily_quote', city_gurdwaras: 'feat_gurdwaras',
  ...Object.fromEntries(officialLinks.NAMES.map((n) => [n, officialLinks.LISTS[n].flag])) };

// ---------- storage ----------
const file = (c) => path.join(DATA_DIR, c + '.json');
// Changes made in the dashboard: who, when, what, and Undo (backend/changelog.js).
const changes = changelog.create(DATA_DIR);
function load(c) {
  if (!fs.existsSync(file(c))) {
    const seed = path.join(SEED_DIR, c + '.json');
    const initial = fs.existsSync(seed) ? fs.readFileSync(seed, 'utf8') : '[]';
    writeAtomic(file(c), initial);
  }
  return JSON.parse(fs.readFileSync(file(c), 'utf8'));
}
// A real collection name, never one every object has ("constructor", "__proto__", "toString").
const isCollection = (c) => typeof c === 'string' && Object.prototype.hasOwnProperty.call(SCHEMA, c);
const isLinkList = (c) => typeof c === 'string' && Object.prototype.hasOwnProperty.call(officialLinks.LISTS, c);
function save(c, rows) {
  let before = null; try { before = load(c); } catch { /* the file was damaged: nothing to go back to */ }
  writeAtomic(file(c), JSON.stringify(rows, null, 2));
  if (before) changes.note(`list:${c}`, before, rows); else changes.final(`${SCHEMA[c].label} could not be read before this change, so there is no Undo.`);
  bumpVersion();
}
function bumpVersion() { writeVersion(DATA_DIR); }
function version() {
  try { return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'version.json'), 'utf8')).version; } catch { return 0; }
}

// ---------- app config (feature toggles, branding) ----------
const filmLink = (v) => { if (!v) return ''; const e = media.officialEmbed(v); return e && e.url && e.kind === 'video' ? '' : 'paste the link of one YouTube video'; };
const CONFIG_FIELDS = [
  { key: 'appName', label: 'App name', type: 'text' },
  { key: 'tagline', label: 'Tagline', type: 'text' },
  { key: 'accent', label: 'Accent colour (hex)', type: 'text' },
  { key: 'maintenance', label: 'Maintenance message (shows a banner if not empty)', type: 'text' },
  { key: 'feat_hukamnama', label: 'Feature: Hukamnama', type: 'select', options: ['on', 'off'] },
  { key: 'feat_kirtan_alarm', label: 'Feature: Gurbani alarm (a wake-up notification that starts a chosen kirtan; Settings)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_nitnem', label: 'Feature: Nitnem', type: 'select', options: ['on', 'off'] },
  { key: 'feat_resume_listening', label: 'Feature: Continue where I left off (the last track resumes at its saved position, on this phone only)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sggs', label: 'Feature: Guru Granth Sahib reader', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurdwara_details', label: 'Feature: Gurdwara details (directions, phone and website when OpenStreetMap has them)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurdwara_google_map', label: 'Feature: Google map for Gurdwaras (Google\'s own map, area search and directions, shown inside the app beside OpenStreetMap; Google receives the place and, for directions, the start point)', type: 'select', options: ['on', 'off'] },
  // Which map opens first on the Gurdwara map screen (src/gurdwaras/maps.ts); the other is one tap away.
  { key: 'gurdwara_map_first', label: 'Gurdwara map: which one opens first (google needs the Google map switch on)', type: 'select', options: ['google', 'openstreetmap'], default: 'google' },
  { key: 'feat_gurdwara_follow', label: 'Feature: Follow and Mark visited on Gurdwaras, and My Gurdwaras (kept on the phone only)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sehaj', label: 'Feature: Sehaj Paath - Giani Mehnga Singh (in Guru Granth Sahib; plays the files in SEHAJ_AUDIO_DIR)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_barakhadi', label: 'Feature: Painti Akhri chart in Learn Gurmukhi (each letter with every vowel sign, to see and to hear, and a practice round)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sehaj_speed_fix', label: 'Feature: Sehaj Paath corrected speed (plays the copies in SEHAJ_CORRECTED_DIR; their word timing is scaled, not verified)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_listen', label: 'Feature: Radio & Kirtan', type: 'select', options: ['on', 'off'] },
  { key: 'feat_simran', label: 'Feature: Simran counter', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sakhis', label: 'Feature: Sakhis', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurus', label: 'Feature: Gurus', type: 'select', options: ['on', 'off'] },
  { key: 'feat_calendar', label: 'Feature: Calendar', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurdwaras', label: 'Feature: Gurdwara finder', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurmukhi', label: 'Feature: Learn Gurmukhi / Punjabi (letters only)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_names', label: 'Feature: Baby names', type: 'select', options: ['on', 'off'] },
  { key: 'feat_library', label: 'Feature: Library (SikhLive.com audio)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_karaoke_library', label: 'Feature: Karaoke from the Library and any timed track (not verified label)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_titles_i18n', label: 'Feature: Track, album and ragi titles in the chosen language (only the Punjabi and Hindi titles you type in Titles; not read by a native speaker yet)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_chrome_i18n', label: 'Feature: Punjabi and Hindi words on the main screens (not read by a native speaker yet)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_karaoke_scripts', label: 'Feature: Karaoke in three languages (words in Hindi and English letters, English and Hindi meaning under each line)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_meanings_punjabi', label: 'Feature: Punjabi meaning first, then Hindi and English, with a switch for each (needs Karaoke in three languages or Three scripts)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_games', label: 'Feature: Learn Gurmukhi / Punjabi (whole section)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_speak', label: 'Feature: Speak Punjabi (short talking lessons: hear a line, say it, say it from memory, then a small talk; free, on the phone; needs Learn Gurmukhi / Punjabi)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_learn_roomy', label: 'Feature: Roomy Learn layout (more space between sections, taller rows and buttons, a little more line height, today\'s step on one card and the settings folded behind one row on the Learn home; most room for little learners and seniors; needs Learn Gurmukhi / Punjabi)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_learn_gurmukhi_v2', label: 'Feature: Learn Gurmukhi / Punjabi as one path (the step-by-step course leads on the Learn home; passing letters, vowel signs, special signs and words opens game levels 2 to 5; help to add the phone\'s Punjabi voice; needs Learn Gurmukhi / Punjabi)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurmukhi_sound', label: 'Feature: Gurmukhi sound (tap a letter, sign or word to hear it; pronunciation tutor; sound quiz; needs Learn Gurmukhi / Punjabi)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurmukhi_record', label: 'Feature: Record the letters in the app (a person you give a recorder code records each Gurmukhi letter, vowel sign, Painti Akhri box and word in Learn Gurmukhi, hears it back, redoes it and sends it; approved recordings play in the course before the phone\'s voice; needs Gurmukhi sound)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harmonium', label: 'Feature: Learn Harmonium', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harmonium_shabads', label: 'Feature: Shabads in Learn Harmonium (harmonium notes for about five well-known shabads, worked out from Library recordings and marked "to be checked by a teacher" until checked in the dashboard; hear the ragi sing each line, then play it; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_guided', label: 'Feature: Guided harmonium keyboard (Demo plays the piece first, then it is your turn; Learn lights the next key and waits; Play along at 0.25x to 1x; sargam with the Western name beside it; fit all keys or scroll; finger numbers on the alankar drills only; works offline; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_drone', label: 'Feature: Drone and practice in Learn Harmonium (a tanpura-style drone with a choice of Sa and volume, alankar patterns up and down at an adjustable tempo, and a microphone check of the note you sing; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harmonium_course_v2', label: 'Feature: Learn Harmonium toward kirtan (chapters H11 to H13: taal, your own Sa and singing, daily riyaz; held notes are checked; app-written tunes labelled as practice melodies; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_share_card', label: 'Feature: Share as a picture (long-press a verse, then Share picture; and a button on Learn Gurmukhi progress; makes a card with the app name)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_inapp_links', label: 'Feature: Links open inside the app (always on): audio and video play in our player; SikhNet Play and SikhLive.com pages list their recordings for our player; other pages in the viewer; nothing opens another site or app', type: 'select', options: ['on'] },
  { key: 'feat_web_hide_pages', label: 'Feature: Website only (always on): leave out link rows the website can neither play nor show, with one line counting them (the phone app lists them all)', type: 'select', options: ['on'] },
  { key: 'feat_inpage_play', label: 'Feature: Play button on rows with an official player (always on): YouTube, SoundCloud, Apple Music, Spotify, played on the same page; SikhNet Play and SikhLive.com rows play in our own player', type: 'select', options: ['on'] },
  { key: 'feat_stay_in_app', label: 'Feature: Nothing opens outside the app (always on): no button anywhere opens another site or app; a link that cannot play or show here says so, with Try again and Back', type: 'select', options: ['on'] },
  { key: 'feat_saved_pages', label: 'Feature: Saved pages (SikhNet, Gurmat Veechar, Sri Guru Granth Darpan and sikh-history.com pages saved on this server by npm run pages:save open in the app\'s own reader, with the site named; on the website their rows show only when saved)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_inapp_external_player', label: 'Feature: SoundCloud links play inside our own player screen (always on) with Back, Previous, Play and Next; a track that cannot play says so, with Try again (nothing opens SoundCloud)', type: 'select', options: ['on'] },
  { key: 'feat_list_search', label: 'Feature: Search in long lists (Sehaj Paath by Ang, Amrit Keertan, Karaoke recordings, News headlines)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_search_firstletter', label: 'Feature: Find a shabad (in Guru Granth Sahib: type the first letter of each word, a word, or an Ang number, with a row of Gurmukhi letters to tap)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_search_scopes', label: 'Feature: Two search modes (everywhere, or only in this section) with a search box in every long list', type: 'select', options: ['on', 'off'] },
  { key: 'feat_familytree', label: 'Feature: Family tree (kept on the phone only)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gutkas_pothi', label: 'Feature: Gutkas and Pothi Sahib (one home for Nitnem, every bani BaniDB lists, Amrit Keertan and the pothis, with search; replaces the Kirtan Pothi tile in More)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_pothi', label: 'Feature: Kirtan Pothi (find a Shabad, read along with its kirtan)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_affirmations', label: 'Feature: Positive affirmations (Chardi Kala affirmations)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_affirm_everywhere', label: 'Feature: Positive affirmations on every screen (faint lines from your own list, with a photosensitivity notice; never over Gurbani text, kirtan or text boxes)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_bg_voice', label: 'Feature: Background voice for affirmations (a calm voice at a low audible volume, only after the person presses Start; Run all day on Android; needs Positive affirmations on every screen)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_affirm_edit', label: 'Feature: Change affirmation lists (edit, reorder, add, duplicate and reset the ready lists and your own; safety limits cannot be changed)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_affirm_layout', label: 'Feature: Affirmations layout (each group of choices on a paper card, the player\'s controls grouped under labels, the words on a quiet panel; every notice and safety limit unchanged)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_affirm_small_window', label: 'Feature: Affirmations on a computer (one Start on the website: a small window that stays over other programs in Chrome and Edge, or the words in the page; needs Positive affirmations)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_affirm_windows', label: 'Feature: Affirmations program for Windows (offers the download on Positive affirmations; the file is made from desktop/affirmations; needs Positive affirmations)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_points', label: 'Feature: Points, streak and leaderboard (worked out on the server from paaths and malas done; opt-in nickname board; formula in Points settings)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_accounts', label: 'Feature: Save my progress online (optional accounts)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sync_saved_simran', label: 'Feature: Save my progress online also keeps Saved items and Simran counts (needs Save my progress online on; the settings stay on the phone)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_voice', label: 'Feature: Hear your lessons (a voice reads them aloud, in Hindi or English; called Voice Tutor before)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_amritvela_local', label: 'Feature: Amritvela Trust local recordings (plays only files the owner approved one by one in Amritvela (local); needs Amritvela Trust on; folder AMRITVELA_LOCAL_DIR)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_amritvela', label: 'Feature: Amritvela Trust (their YouTube channel, in the official YouTube player)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sikhnet_links', label: 'Feature: SikhNet Play catalogue (always on): their categories, artists and track titles; each track plays in our own player', type: 'select', options: ['on'] },
  { key: 'feat_radio', label: 'Feature: Radio (SikhNet, Gurdwara, SGPC and other Sikh and Punjabi stations; official https streams play in the app, others open their own websites)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_radio_volume', label: 'Feature: Radio volume (the app’s Volume on every Radio station player: streams, and YouTube station players on the web)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_radio_regions', label: 'Feature: Radio regions and favourites (stations grouped by region and kind, a star to keep favourites first, and a Recently played row)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_admin_volume', label: 'Feature: Dashboard player volume (a volume slider and Mute in the player bar, including the Kirtan library)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_vyakhya', label: 'Feature: Vyakhya (katha of each bani and Ang, linked from its source)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_rakhya', label: 'Feature: Sankat Mochan Shabad (shabads by need with their vidhi, repeat, count and reminder, and Rakhiya de Shabad: words and meanings from BaniDB, recordings from the list Sankat Mochan Shabad: recordings)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_meditative', label: 'Feature: Meditative Gurbani (calm simran and shabads in folders, played inside the app; the list is Meditative Gurbani: recordings, and your own recordings in it play as plain sound)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_feedback', label: 'Feature: Send feedback (granthi ji and reviewers suggest changes)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_professionals', label: 'Feature: Punjabi and Sikh Professionals (a directory of advocates, doctors, chartered accountants and others; people register with name, profession, city, experience, languages, phone and registration number; nothing shows until you approve it in the Professionals page; you can edit, hide and delete, and change the list of professions)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_kirat', label: 'Feature: Kirat (jobs, businesses, services, requests, seva, satsang and ardas posted by the sangat; each post is hidden until approved in the Kirat page; job, seva and ardas posts end after 45 days, a satsang after its date)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_social_login', label: 'Feature: Sign in with Google and Apple (another way into the same account; needs the keys in docs/LOGIN-SETUP.md and Save my progress online)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_onboarding', label: 'Feature: Welcome tour and Welcome screen (first-launch tour of language, text size, reminders and the app; Continue as guest, Sign in; short explainers before the phone asks for permissions)', type: 'select', options: ['on', 'off'] },
  { key: 'onboarding_welcome', label: 'Welcome screen: show it only after the tour (once), or on every start while signed out (signedout)', type: 'select', options: ['once', 'signedout'], default: 'once' },
  { key: 'feat_kirtan_library', label: 'Feature: Kirtan library (recorded kirtan by raga and by ragi)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_kirtan_local', label: 'Feature: our own kirtan copies (the downloads sorted by ragi with npm run kirtan:sort, listed in kirtan-local.json; they play from this server, and the outside link of the same Shabad by the same ragi leaves the Kirtan library)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_local_library', label: 'Feature: the owner\'s private local library (his own kirtan and shabad recordings from his PC, by ragi, listed in local-library.json made by scripts/scan-gurmat.mjs; shown and played only to the signed-in owner, in the dashboard and in the app; never public)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_kirtan_raag_list', label: 'Feature: Kirtan library raag list (more recorded kirtan sorted by raga, from the checked list in kirtan-raags.json made by npm run raag:list; tracks the library already places keep their raga)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_search', label: 'Feature: Search (one search for the whole app, history kept on the phone)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sources', label: 'Feature: Granths and Banis (every BaniDB source, each under its own name)', type: 'select', options: ['on', 'off'] },
  // Official links (backend/officiallinks.js): Katha, Videos, Speeches, Dhadi Vaar and SikhSong, and History are their
  // own folders; the kirtan and paath links follow feat_sources, inside the Kirtan library and Paath.
  { key: 'feat_katha', label: 'Feature: Katha (official SikhNet and SikhLive.com links, every orator)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_videos', label: 'Feature: Videos (YouTube videos)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_speeches', label: 'Feature: Speeches (official links)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_dhadi', label: 'Feature: Dhadi Vaar and SikhSong (official SikhLive.com and SikhNet Play links)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_history', label: 'Feature: Sikh History (the 10 Guru Sahib, the Gurus family and early Sikhs, early Gursikhs, chronology, the Bhagats, Sikh life)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_paath_audio', label: 'Feature: Paath audio (Listen on the official player, and Follow along on every bani)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_nitnem_folder', label: 'Feature: Nitnem folder with ragis (Add to my Nitnem recordings: a bani by a chosen ragi goes to the Nitnem folder from the reader and the player, reorder, play the whole folder in order and resume; needs Favourites with folders and the Library on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_fav_folders', label: 'Feature: Favourites with folders (one press of the heart saves a recording, a video, a station, a bani, a story or any other item, Nitnem and Kirtan example folders, rename, delete with undo, move, sort, search, export and import; kept on the phone)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_granths_regroup', label: 'Feature: Granths only, with Banis and Amrit Keertan inside Gutkas and Pothi Sahib, and the App structure editor here (needs Granths and Banis and Gutkas and Pothi Sahib on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_bani_audio_fix', label: 'Feature: Bani audio fix (a bani page also plays Approved Library recordings without word timings, says plainly when a bani has no audio yet, and the Bani audio gaps form in the dashboard)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_bani_folders', label: 'Feature: One folder per bani in Paath audio (every reciter version inside; needs Paath audio on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_my_nitnem', label: 'Feature: My Nitnem recordings (the person keeps a list of Nitnem recordings, by bani and reciter; needs Paath audio on)', type: 'select', options: ['on', 'off'] },
  // Daily Hukamnama (backend/dailyhukamnama.js): SGPC's date, Ang and audio links, text from BaniDB; audio never stored here.
  { key: 'feat_daily_quote', label: 'Feature: Pangti of the day (one line of the day\'s Hukamnama as a card or phone wallpaper, with Save, Share and an optional daily reminder)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_quote_meaning_toggle', label: 'Feature: Pangti of the day, letters and meanings chosen on the page (one, two or all three; what BaniDB does not have for the line is said)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_saved_quotes', label: 'Feature: Saved quotes (Save on the Pangti of the day card, and a Saved quotes list on the Saved screen, kept on the phone)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_design_saved', label: 'Feature: Saved screen layout (a summary card with the count of each kind, filter pills, an icon and count by each section heading; only while Favourites with folders is off)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_meaning_by_section', label: 'Feature: Meaning language by section (Settings: one meaning choice for the Pangti of the day and one for Nitnem, apart from the shared reading choice)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_status_cards', label: 'Feature: Status cards (a free picture of one to four Gurbani lines with their Ang, for a status or message: the closing lines of today\'s Hukamnama first, or any lines chosen; the next Gurpurab and Shaheedi day of the Calendar, Shukrana, Sukh, Dukh Bhanjan; colours and layouts, a meaning, the person\'s name and an optional photo; Make a picture on the Hukamnama page and in every Gurbani reader)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_daily_hukamnama', label: "Feature: Today's Hukamnama (Sri Harmandir Sahib: SGPC audio link with credit, text from BaniDB, karaoke, archive)", type: 'select', options: ['on', 'off'] },
  { key: 'feat_easy_mode', label: 'Feature: Easy Home (changes nothing now: Easy mode is each person\'s own choice, in Settings and in the welcome tour)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_display_settings', label: 'Feature: Display settings (each person chooses text sizes, line spacing, the Home sections and their order, layout, reading width, theme and motion, under Settings, Display)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_home_nitnem_now',label: 'Feature: Nitnem for this time of day on Home (morning, evening or night banis; needs Nitnem on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_home_today', label: 'Feature: Today block on Home: date, Nanakshahi month, the next checked Calendar day, first line of today\'s Hukamnama, the morning banis', type: 'select', options: ['on', 'off'] },
  // gapsA (src/home/liveKirtan.ts, src/review/panjTakht.ts): three small additions, each off by default.
  { key: 'feat_header_i18n', label: 'Feature: Screen names in the top bar in Punjabi or Hindi (Search, Settings, Sangrand and the rest; needs the Punjabi and Hindi words switch on; not read by a native speaker yet)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_home_live_kirtan', label: 'Feature: Live kirtan on Home (a row each for Radio and Amritvela Trust, one tap to open; each shows only while Radio or Amritvela Trust is on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_home_dasam', label: 'Feature: Dasam Granth tile on Home (in Explore, opens the Dasam Bani source screen; needs Granths and Banis on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_panj_takht', label: 'Feature: Panj Takht on Historical Gurdwaras (a chip that gathers the entries already written for the five Takhts; needs Historical Gurdwaras)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_amritvela_routine', label: 'Feature: Amritvela routine (the person picks the banis of their morning Nitnem and their order, and simran minutes; Start walks through them one after another, resumes where stopped today; the Gurbani alarm can open it; on Home in the morning and on the Amritvela screen)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_nitnem_ardas', label: 'Feature: Ardas in the Nitnem list (opens the Ardas from BaniDB)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_desktop_menu', label: 'Feature: Wide screens (1024 px and wider, website or tablet held sideways): side menu instead of the bottom bar, wider reading column', type: 'select', options: ['on', 'off'] },
  { key: 'feat_desktop_layout', label: 'Feature: Desktop layout on the website (900 px and wider: side menu, no bottom bar, text lines of about 720 px at most; narrower windows and phones unchanged)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_names_hukam_letter', label: 'Feature: Baby names button that picks the first letter of today\'s Hukamnama (Naam Karan)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_names_layout', label: 'Feature: Baby names new layout (search and filters in one card, filter chips you can tap to remove, each letter in its own card, a clearer name sheet, centred on wide screens)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_seva_private_diary', label: 'Feature: Seva page: hide points and streak, show private diary wording', type: 'select', options: ['on', 'off'] },
  { key: 'feat_reminders_fix', label: 'Feature: Calendar reminders that work (set, list, edit and delete reminders for any calendar day or your own date, on the day or 1 day before, every year; test reminder; daily Nitnem reminder)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_seek10', label: 'Feature: Back 10 s and Forward 10 s buttons on the mini player and the reader audio bar', type: 'select', options: ['on', 'off'] },
  { key: 'feat_lockscreen_controls', label: 'Feature: Lock-screen and notification controls on the website (Play, Pause, Next, Previous, title and ragi)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_repeat_all', label: 'Feature: Repeat all (the player can loop the whole list; Next and Previous wrap round)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_download_manager', label: 'Feature: Download manager (Saved shows sizes and storage used, Delete all, Retry, and Download only on Wi-Fi; phone app only)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_calendar_nanakshahi', label: 'Feature: Nanakshahi date and month list on the Calendar (2003 Nanakshahi date and months, and every event of the month shown; needs Calendar on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_calendar_layout', label: 'Feature: Calendar layout (the next event in a navy card with its countdown, the month grid on a paper card, a date tile on each event row; same dates; needs Calendar on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_practice_score', label: 'Feature: Practice score (word accuracy of a sing-along take, in Library karaoke)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sing_guide', label: 'Feature: Tune guide in kirtan karaoke (the ragi\'s own notes for the lit line, your note while you sing, on-the-tune share; needs the PC tune files)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sing_turns', label: 'Feature: Sing after the ragi in kirtan karaoke (the ragi sings a line, the app pauses, you sing it back)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sing_slow', label: 'Feature: Practice speed in kirtan karaoke (75% or 90% with the pitch kept; takes are recorded at normal speed)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sing_backing', label: 'Feature: Music only in Sing Kirtan (a backing track made on the PC without the ragi\'s voice: harmonium, tabla and the rest; needs the singbacking files)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_sing_log', label: 'Feature: Practice log in kirtan karaoke (your tune-guide and turns sessions, kept on the phone only)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_course', label: 'Feature: Learn Harmonium 30-day course (30 short lessons in order: note names, hand position, rhythm, komal and tivra, bellows, loud and soft, alankars, then shabads that have tune guides, with 4 review checkpoints; each day opens after the one before; progress on the phone; English, Punjabi and Hindi; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_home', label: 'Feature: Learn Harmonium home with progress and tutor (days practised, time practised, best game score and practice streak kept on the phone; a daily practice reminder; a tip that fits the lesson or pattern being played; entries to the 30-day course, guided play, drone and patterns and the timing game, each shown only while its own switch is on; the home in Punjabi and Hindi; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harmonium_tutor_landscape', label: 'Feature: Harmonium tutor in landscape (a Tutor button on the sideways playing screens: says which key to press next and what a wrong key was)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_tutor_core', label: 'Feature: Harmonium typing-tutor engine and lesson plan (src/harmonium/tutor: the next key with hand and finger, right or wrong, timing, accuracy, notes a minute, weak notes practised again, 15 levels from the first note to two practice melodies written for this app; the Harmonium tutor screen uses these rules under its own switch, feat_harm_tutor, so switching this one changes nothing in the app; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_tutor', label: 'Feature: Harmonium tutor screen in Learn Harmonium (Learn Harmonium > Practice > Harmonium tutor: 15 levels from the first note to two practice melodies, the next key glows with the finger to use, live accuracy and notes a minute, results with the weak notes, a practice round of weak notes, progress kept on the phone; works offline; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_teacher', label: 'Feature: Harmonium teacher guide in the tutor (greets the learner, picks the next lesson from the levels passed and the weak notes saved on the phone, says what to practise and why, and gives feedback after each round; fixed rules on the phone, no online service and no key; works offline; needs Learn Harmonium and the Harmonium tutor)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_drawn', label: 'Feature: Drawn harmonium on the playing screens (a wooden harmonium drawn in the app around the keys: bellows that open while keys sound, a row of brass stops, ivory and ebony keys; several fingers at once; the next key glows with its finger number; upright and sideways; buttons in the wooden ends move the keys when not all fit; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_reed_sound', label: 'Feature: Richer reed sound in Learn Harmonium (still synthesised by the app, not recorded: three reeds per key with a gentle beat, the air of the bellows, a soft swell when a key is pressed and a trailing release when it is let go, and a seamless loop for held notes and the drone; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_harm_game', label: 'Feature: Falling notes game in Learn Harmonium (notes fall toward the keys and the learner taps the right key as each arrives; alankar patterns and shabad lines that already have notes; six speeds from 0.25x to 1.5x; score, accuracy and best score kept on the phone; works offline; needs Learn Harmonium)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_keyboard', label: 'Feature: In-app keyboard (English, Hindi and Punjabi keys on every text box, with Phonetic typing)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_web_offline', label: 'Feature: Website works offline (keeps the app shell, shows an offline banner, and answers in 5 seconds when the network is blocked)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_keypads', label: 'Feature: Three keypads (Punjabi, English and Hindi switcher on the Pothi and every in-app keyboard)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_simran_timer', label: 'Feature: Timed Simran (choose minutes, start and pause, see the time against today\'s goal)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_path_side_pane', label: 'Feature: Sections pane in every bani reader (list of ashtpadis, pauris and shabads from BaniDB, first-letter search, join in the middle, continue from here)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_reader_find', label: 'Feature: Find in this text (search the open bani, Ang or Hukamnama and jump to the line)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_voice_paath', label: 'Feature: Voice Paath (read aloud and each word lights as it is matched; resume and start again. Shows only on a phone build that has a speech recogniser)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_reader_small_player', label: 'Feature: Small player in the reader (the listener can fold the player under the text to one small bar; the choice is remembered)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_clean_names',label: 'Feature: Clean ragi names (one name per person with the title kept, bani kept apart from the name, people grouped with a count, Unknown ragi when blank)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_three_scripts', label: 'Feature: Three scripts on every Gurbani page (Gurmukhi, English and Hindi letters; Gurmukhi can be hidden while another is on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_a11y_pass', label: 'Feature: Accessibility pass (screen-reader labels, Punjabi language tag on Gurmukhi text, visible keyboard focus)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_design_polish', label: 'Feature: Design polish (Home hero and quick tiles, skeleton loading, paper reading page, refined tab bar)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_credits_page', label: 'Feature: Credits page (pictures, fonts, text and audio sources, each with its licence)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_gurus_layout', label: 'Feature: Gurus layout in cards (the timeline in a card with a key, the Gurus in one card with number seats; a Guru\'s page opens with a card of facts at a glance; no pictures; needs Gurus on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_reduced_motion', label: 'Feature: Reduced motion (no page transitions, animated scrolling or pulsing when the device asks for it)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_keep_awake', label: 'Feature: Keep screen on while reading (the screen does not sleep while a bani, Ang or Hukamnama is open; each person can turn it off in Settings)', type: 'select', options: ['on', 'off'] },
  // Preview only: the line is sent only by a server that was also given PREVIEW_BUILD_INFO (the PC's preview scripts).
  { key: 'feat_preview_stamp', label: 'Feature: Preview build line ("Built ..., commit ..." at the foot of the app and this dashboard; preview server only)', type: 'select', options: ['on', 'off'] },
  // Release (docs/DEV-NOTES.md): developer notes hidden even with ?debug=1; codes, letters and file names read as plain words.
  { key: 'feat_hide_dev_notes', label: 'Feature: Hide developer notes (for release: no review, timing, native speaker, source code, folder or file name notes in the app, even with ?debug=1)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_admin_search', label: 'Feature: Admin search (this dashboard: one search box for every list)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_admin_tree_more', label: 'Feature: More sections in the App structure editor (Dasam Bani page, Vaaran, Rehitnamas, Sakhis, Gurus and Learn: rename, hide and reorder; Amrit Keertan shabads read-only; needs Granths regroup on)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_admin_parity', label: 'Feature: Admin parity (this dashboard: Kirtan library search, grade and sort; search on long tables; Hide / Show for tracks and rows)', type: 'select', options: ['on', 'off'] },
  // Audio clean (backend/audiocleanpage.js): only the dashboard's A and B review page; the cleaning is a PC tool
  // (scripts/audio-clean), and this server never receives, serves or stores the audio.
  { key: 'feat_audio_clean', label: 'Feature: Audio clean (this dashboard: listen before and after, Approve or Reject cleaned copies)', type: 'select', options: ['on', 'off'] },
  // Ask Sangat Saathi (backend/ask.js): also hidden in the app while ASK_AI_KEY is not set on the server.
  // The free way needs no key and no server: the app finds the answer in its own approved lists (src/ask/find.ts). With feat_ask_ai on and a key set, that one is used.
  { key: 'feat_silent_sound', label: 'Feature: Silent sound (in the player of every recording, two choices: Normal sound, or Silent, the same recording moved up above what most grown-ups hear; not for live radio or YouTube; recordings over 20 minutes only in the Android app)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_howto', label: 'Feature: How this works (a button on every page; slides that move by themselves show what each button of the page does, in English, Punjabi and Hindi)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_more_used', label: 'Feature: You open most in More (the parts a person opens most stand first in More by themselves; counted only on the phone and never sent; cleared under Settings, Text size and appearance)', type: 'select', options: ['on', 'off'] },
  // The film of the whole app, one link for each language (src/howto/video.ts): Home shows its row only once all three are here.
  { key: 'how_video_en', label: 'Video "See how the app works" in English (YouTube link; Home shows the video once all three languages have a link)', type: 'text', default: '', check: filmLink },
  { key: 'how_video_hi', label: 'Video "See how the app works" in Hindi (YouTube link; Home shows the video once all three languages have a link)', type: 'text', default: '', check: filmLink },
  { key: 'how_video_pa', label: 'Video "See how the app works" in Punjabi (YouTube link; Home shows the video once all three languages have a link)', type: 'text', default: '', check: filmLink },
  { key: 'feat_ask_pages', label: 'Feature: Ask Sangat Saathi, free (answers with the words of the approved pages of the app, found on the phone; no key, no cost)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_ask_ai', label: 'Feature: Ask Sangat Saathi (answers from Gurbani and app sources, with citations; needs ASK_AI_KEY)', type: 'select', options: ['on', 'off'] },
  { key: 'ask_ai_per_person', label: 'Ask Sangat Saathi: questions per person per day', type: 'text', default: String(ask.DEFAULT_PER_PERSON), check: ask.checkLimit },
  // News (backend/news.js): headlines with links to each paper. Alerts also need ASK_AI_KEY and a push key on the server.
  { key: 'feat_news', label: "Feature: News (headlines from Punjabi and Sikh papers, each opening the paper's own page)", type: 'select', options: ['on', 'off'] },
  { key: 'feat_sikh_news', label: 'Feature: Sikh news only (needs News on: keeps only Sikh, Sikhi, Gurdwara and SGPC stories, in five categories, with no repeats)', type: 'select', options: ['on', 'off'] },
  { key: 'feat_news_alerts', label: 'Feature: News alerts (a notification when new stories come: all papers or the ones a person chooses; needs News on)', type: 'select', options: ['on', 'off'] },
  { key: 'news_alerts_per_day', label: 'News alerts: at most how many a day for one person', type: 'text', default: String(alerts.PER_DAY), check: alerts.checkPerDay },
  { key: 'feat_hukamnama_alert', label: "Feature: Hukamnama alert (a notification once a day, when today's Hukamnama has come)", type: 'select', options: ['on', 'off'] },
  { key: 'ask_ai_daily_cap', label: 'Ask Sangat Saathi: answers per day for everyone together (cost cap)', type: 'text', default: String(ask.DEFAULT_DAILY_CAP), check: ask.checkLimit },
  // Owner request v4, part 2: each new section has its own switch, "review" (waiting for review) by default. Public users
  // never see a section in review; the preview build (backend started with REVIEW_BUILD=1) does. See backend/review.js.
  ...review.FLAGS.map((f) => ({ key: f.key, label: `Feature: ${f.label}`, type: 'select', options: review.VALUES, default: 'review',
    hint: 'review = waiting for the owner\'s review: shown only in the preview build, never to public users. Set on once approved.' })),
  // Sangrand audio (owner v5, part 2.3): a hosted file or an allowed player for the month's reading. The app plays it
  // only once a permission or licence note is recorded; the text reading always stays.
  { key: 'sangrand_audio_url', label: 'Sangrand: audio of the reading (an https file we host, or a YouTube, SoundCloud, Spotify or Apple Music player address)', type: 'text', default: '', check: review.sangrandAudioCheck },
  { key: 'sangrand_audio_title', label: 'Sangrand: audio title (for example the reader\'s name)', type: 'text', default: '' },
  { key: 'sangrand_audio_permission', label: 'Sangrand: permission or licence note for the audio (who allows it and how; never shown in the app). Without it the audio is not played.', type: 'text', default: '' },
];
// MVP: only these features are on by default. Each other feature is enabled when its branch is merged.
// Shipped and on by default too: the Kirtan library (Listen > Kirtan and More > Kirtan library), Katha and Videos.
const MVP_ON = ['feat_hukamnama', 'feat_nitnem', 'feat_simran', 'feat_sakhis', 'feat_sggs', 'feat_gurus', 'feat_gurdwaras', 'feat_names',
  // On since 2026-12-29 (owner: Rakhiya de Shabad as a feature of its own, with audio).
  'feat_rakhya',
  // On since 2026-12-29 (owner: a new folder Meditative Gurbani with subfolders).
  'feat_meditative',
  // On since 2026-12-22 (Kirat is finished): every post stays hidden until it is approved in the dashboard's Kirat page.
  'feat_kirat',
  // On since 2026-12-25 (finished): every entry stays hidden until it is approved in the dashboard's Professionals page.
  'feat_professionals',
  // On since 2026-12-22 (the 30-day course is finished): Learn Harmonium's 30 short days; still nothing while feat_harmonium is off.
  'feat_harm_course',
  'feat_kirtan_library', 'feat_katha', 'feat_videos', 'feat_history',
  // On since 2026-12-21 (14 Dec review: "no Ardas in the Nitnem list"): Ardas closes the Nitnem list, opened as in Gutkas.
  'feat_nitnem_ardas',
  // On since 2026-12-21 (14 Dec review: "no Amritvela routine, alarm or Nitnem start"; "Home: no date, no Gurpurab, no
  // Sangrand, no Amritvela on the first screen; no preview of today's Hukamnama line"): the person's own morning Nitnem,
  // and the Today block on Home (date and Nanakshahi month, the next checked Calendar day, today's Hukamnama line).
  'feat_amritvela_routine', 'feat_home_today',
  // On since 2026-12-03 (owner request): the Sehaj entries (Giani Mehnga Singh) in Guru Granth Sahib.
  'feat_sehaj',
  // On since 2026-11-29: the owner reports Amritvela Trust's permission (docs/AMRITVELA.md). Official players only.
  'feat_amritvela',
  // On since 2026-12-19 (owner request: "let it go live; if there is anything we'll change it"): the switches merged on
  // 19 Dec, and the four that keep every link inside the app (SoundCloud, SikhNet, SikhLive and the rest). Each one
  // still does nothing while its parent section is off or its data is missing (docs/FEATURE-SWITCHES.md).
  'feat_sing_guide', 'feat_sing_turns', 'feat_sing_slow', 'feat_sing_log',
  // On since 2026-12-20 (owner: Sing Kirtan sample, music only without the ragi's voice).
  'feat_sing_backing', 'feat_web_hide_pages', 'feat_kirtan_raag_list', 'feat_kirtan_local', 'feat_sync_saved_simran', 'feat_harmonium_course_v2', 'feat_learn_gurmukhi_v2', 'feat_gurmukhi_sound',
  // On since 2026-12-20 (owner: new features on): shabad notes in Learn Harmonium and recording the letters in the app.
  // feat_speak, 27 Dec 2026 (owner: people should learn to speak Punjabi): needs Learn Gurmukhi / Punjabi.
  'feat_speak', 'feat_harmonium_shabads', 'feat_gurmukhi_record', 'feat_chrome_i18n', 'feat_inapp_links', 'feat_inapp_external_player', 'feat_inpage_play', 'feat_sikhnet_links',
  // On since 2026-12-22 (finished): the falling notes timing game in Learn Harmonium. Does nothing while Learn Harmonium is off.
  'feat_harm_game',
  // On since 2026-12-22 (the guided keyboard is finished): Demo, Learn and Play along at 0.25x to 1x in Learn Harmonium.
  'feat_harm_guided',
  // On since 2026-12-23 (feature/harm-drone, finished): Drone and practice in Learn Harmonium. Needs Learn Harmonium.
  'feat_harm_drone',
  // On since 2026-12-23 (feature/new-tutor-screen, finished): the Harmonium tutor in Learn Harmonium. Needs Learn Harmonium.
  'feat_harm_tutor',
  // On since 2026-12-24 (feature/last-teacher, finished): the teacher guide in the Harmonium tutor. Fixed rules, offline. Needs the tutor.
  'feat_harm_teacher',
  // On since 2026-12-24 (feature/local-kirtan, finished): the owner's private local library. Answers only the signed-in owner; with no
  // local-library.json it lists nothing.
  'feat_local_library',
  // feat_stay_in_app: no button anywhere that leaves the app.
  'feat_stay_in_app',
  // On since 2026-12-20 (owner: "In Jaap Sahib there is no audio"): a bani page also plays the Library's recordings of
  // it that have no word timings, and the text moves along with them (src/library/roughFollow.ts).
  'feat_bani_audio_fix',
  // On since 2026-12-21 (owner: features on once they work): Paath audio. More > Paath audio lists every bani's
  // recordings (approved official links and the Library's recordings of each bani), and every bani has Follow along.
  'feat_paath_audio',
  // On since 2026-12-20 (owner: the singers' names did not read clearly): one name per person with the title kept,
  // shown in one style on every screen (backend/ragidisplay.js and src/raginame/logic.ts).
  'feat_clean_names',
  // On since 2026-12-20 (owner: the Calm, Confidence, Sleep and other lists must be editable, and new lists can be
  // added): every line of a ready list can be changed in place; the original can always be brought back.
  'feat_affirm_edit',
  // On since 2026-12-26 (owner, 25 Dec: "if somebody opens our link they should be able to start it", "there should be an option
  // for downloading"): Positive affirmations itself, its Start on a computer and the Windows program's download.
  'feat_affirmations', 'feat_affirm_small_window', 'feat_affirm_windows',
  // On since 2026-12-31 (owner: he saw no option for a picture of the Hukamnama lines): Status cards, free, made on the device.
  'feat_status_cards',
  // On since 2026-12-26 (owner, 25 Dec: letters and meanings, one or all three, on every Gurbani page): src/reading.
  'feat_three_scripts', 'feat_karaoke_scripts', 'feat_quote_meaning_toggle',
  // On since 2026-12-20 (owner: "Reminders in calendars are not working"): calendar reminders on the phone, and on the
  // web sent by this server at their time so they arrive with the page closed (backend/remindpush.js).
  'feat_reminders_fix',
  // On since 2026-12-26 (owner: "in news or Hukamnama it should be an option for subscribing for getting notification"):
  // alerts for all papers or chosen ones, and when today's Hukamnama comes (backend/alerts.js). Nobody gets one unasked.
  'feat_news_alerts', 'feat_hukamnama_alert',
  // On since 2026-12-20 (owner: his permission from the four sites covers copying their text into the app): saved
  // pages in the app's own reader (backend/savedpages.js, docs/SAVED-PAGES.md). With no saved pages nothing changes.
  'feat_saved_pages',
  // On since 2026-12-21 (14 Dec review: "the phone layout centred on a wide screen"): from 1024 px on a website or a
  // tablet held sideways, a side menu in place of the bottom bar and wider reading and tile columns (src/layout.ts).
  'feat_desktop_menu',
  // On since 2026-12-20 (owner: new features on by default): the 14 Dec screen jobs. Sections pane in every bani reader
  // (job 112); every BaniDB bani in Granths and in Gutkas and Pothi Sahib, grouped in folders (job 114); design polish and
  // the Credits page (jobs 121 and 122); Pangti of the day (135); Learn Gurmukhi with its Painti Akhri chart (136); Gurdwara
  // details (137).
  'feat_path_side_pane', 'feat_sources', 'feat_gutkas_pothi', 'feat_granths_regroup', 'feat_design_polish', 'feat_credits_page',
  'feat_daily_quote', 'feat_gurmukhi', 'feat_barakhadi', 'feat_gurdwara_details',
  // On since 2026-12-27 (owner: anyone can ask their own question, free): answers from the approved pages, found on the phone.
  'feat_ask_pages',
  // On since 2026-12-30 (owner: "on each page what that function does ... auto slider", "you can directly add it").
  'feat_howto',
  // On since 2026-12-31 (owner: what a person uses most moves to the top of More by itself): src/more/used.ts.
  'feat_more_used',
  // On since 2026-12-31 (owner: "wherever there is audio, add a silent subliminal; two options only").
  'feat_silent_sound',
  // On since 2026-12-22: Follow and Mark visited on Gurdwaras, with My Gurdwaras (phone only, no account).
  'feat_gurdwara_follow',
  // On since 2026-12-26 (owner, 25 Dec 2026: "you have to activate with Google links so that all options should work").
  'feat_gurdwara_google_map',
  // On since 2026-12-21 (14 Dec review: "No button to use today's Hukamnama letter for Naam Karan"): Baby names picks the
  // first letter of the first Gurbani line of the current Hukamnama (src/names/logic.ts hukamLetter) and shows that line.
  'feat_names_hukam_letter',
  // On since 2026-12-20 (owner: new features on): the listening jobs of the 14 Dec list. Lock-screen controls on the
  // website, Continue where I left off, the Gurbani alarm (phone app), radio regions and favourites, the download
  // manager (phone app) and the background voice. Each still waits for its own section: Listen, Radio, the Library,
  // and for the background voice the Positive affirmations switch, whose lines it reads aloud.
  'feat_lockscreen_controls', 'feat_resume_listening', 'feat_kirtan_alarm', 'feat_radio_regions', 'feat_download_manager', 'feat_bg_voice',
  // On since 2026-12-20 (owner: "Merge and switch on"): the sections those listening features sit in. The Listen tab
  // (Radio and Kirtan), Radio stations (official streams and players only), and the Library (SikhLive.com audio).
  'feat_listen', 'feat_radio', 'feat_library'];
// Always on since 2026-12-19 (owner request): every link plays or opens inside the app; there is no off switch for
// these, and a config.json that still says off is read as on (loadConfig, cleanConfig).
const ALWAYS_ON = ['feat_inapp_links', 'feat_inpage_play', 'feat_inapp_external_player', 'feat_web_hide_pages', 'feat_sikhnet_links', 'feat_stay_in_app'];
const forceOn = (c) => { for (const k of ALWAYS_ON) c[k] = 'on'; return c; };
const CONFIG_DEFAULT = Object.fromEntries(CONFIG_FIELDS.map((f) => [f.key,
  f.default != null ? f.default : f.key === 'appName' ? 'Sangat Saathi' : f.key === 'tagline' ? 'Your companion on the path' : f.key === 'accent' ? '#E3C06E' : f.key === 'maintenance' ? '' : MVP_ON.includes(f.key) ? 'on' : 'off']));
function loadConfig() {
  const f = path.join(DATA_DIR, 'config.json');
  try { return forceOn({ ...CONFIG_DEFAULT, ...JSON.parse(fs.readFileSync(f, 'utf8')) }); } catch { return forceOn({ ...CONFIG_DEFAULT }); }
}
function cleanConfig(input) {
  const out = {};
  for (const f of CONFIG_FIELDS) {
    const v = ALWAYS_ON.includes(f.key) ? 'on' : input[f.key] == null ? CONFIG_DEFAULT[f.key] : String(input[f.key]).trim().slice(0, 300);
    if (f.type === 'select' && !f.options.includes(v)) throw fieldError(f.key, `${f.label} has an invalid value`);
    if (f.key === 'accent' && !/^#[0-9a-fA-F]{6}$/.test(v)) throw fieldError(f.key, 'Accent must look like #E3C06E');
    if (f.check) { const msg = f.check(v); if (msg) throw fieldError(f.key, `${f.label}: ${msg}`); }
    out[f.key] = v;
  }
  return out;
}
function saveConfig(input) {
  const out = cleanConfig(input), before = loadConfig();
  changes.note('config', Object.fromEntries(CONFIG_FIELDS.map((f) => [f.key, before[f.key]])), out);
  writeAtomic(path.join(DATA_DIR, 'config.json'), JSON.stringify(out, null, 2));
  writeVersion(DATA_DIR);
  return out;
}

// ---------- library (SikhLive.com audio: text and links only, the app streams each link) ----------
// DATA_DIR/library.json is written by scripts/import-library.js; DATA_DIR/library-settings.json holds the dashboard's
// switches and licence notes. Both are read again whenever they change, so a new import shows up without a restart.
// A bad library file is logged and the last good one keeps being served.
const libFile = path.join(DATA_DIR, 'library.json');
const libSettingsFile = path.join(DATA_DIR, 'library-settings.json');
// Artist and author edits per track (backend/artists.js), kept apart from library.json so a re-import never loses them.
const libCreditsFile = path.join(DATA_DIR, 'library-credits.json');
let lib = { key: '', data: null, index: null, error: '' };
const mtimeOf = (f) => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
function librarySettings() {
  try { return cleanSettings(JSON.parse(fs.readFileSync(libSettingsFile, 'utf8'))); } catch { return cleanSettings({}); }
}
function libraryCredits() {
  try { return artists.cleanCredits(JSON.parse(fs.readFileSync(libCreditsFile, 'utf8'))); } catch { return artists.cleanCredits({}); }
}
function saveLibraryCredits(data) { changes.note('credits', libraryCredits(), data); writeAtomic(libCreditsFile, JSON.stringify(data, null, 2)); }
// Title mapping (backend/titles.js): the owner's English, Punjabi and Hindi titles, apart from library.json so a re-import keeps them.
const titleMapFile = path.join(DATA_DIR, 'title-map.json');
function titleMap() {
  try { return titles.cleanMap(JSON.parse(fs.readFileSync(titleMapFile, 'utf8'))); } catch { return titles.cleanMap({}); }
}
function saveTitleMap(data) { changes.note('titles', titleMap(), data); writeAtomic(titleMapFile, JSON.stringify(data, null, 2)); }
// Tracks removed from the Kirtan library in the dashboard: every public answer is built without them.
const removedStore = kirtanRemoved.create(DATA_DIR);
const ownNamesStore = ownNames.create(DATA_DIR); // the names the owner gave his own katha, paath and simran
// Ragi names the owner moved or merged (backend/raginames.js): only the shown name changes, never the stored files.
const ragiStore = ragiNames.create(DATA_DIR, { onChange: bumpVersion });
// How each name is shown (backend/ragidisplay.js): one clear style; the names the owner chose in the dashboard stay.
let ownedNames = { stamp: '', set: new Set() };
const shownRagi = (name) => {
  const st = `${ragiStore.stamp()}:${mtimeOf(libCreditsFile)}`;
  if (ownedNames.stamp !== st) ownedNames = { stamp: st, set: ragiDisplay.ownerChosen(ragiStore.data(), libraryCredits()) };
  return ragiDisplay.shownName(name, ownedNames.set);
};
const rename = {
  canon: (name) => shownRagi(ragiStore.canon(name)),
  nameOf: (id, base) => shownRagi(ragiStore.nameOf(id, base)),
  moved: (id, base) => { const m = ragiStore.data().moves[id]; return !!m && m.base === base; },
};
const listedKirtan = () => {
  const off = removedStore.blocked();
  return load('kirtan').filter((r) => !off.has(`list:${r.id}`)).map((r) => (r.artist ? { ...r, artist: rename.nameOf(`list:${r.id}`, String(r.artist).trim()) } : r));
};
function library() {
  const m = mtimeOf(libFile), key = `${m}:${mtimeOf(libSettingsFile)}:${mtimeOf(libCreditsFile)}:${removedStore.stamp()}:${ragiStore.stamp()}`;
  if (key === lib.key) return lib.index;
  if (!m) { lib = { key, data: null, index: null, error: '' }; return null; }
  let data = lib.data, error = '';
  if (!data || !lib.key.startsWith(`${m}:`)) {
    try { data = checkLibrary(JSON.parse(fs.readFileSync(libFile, 'utf8'))); } catch (e) { console.error('library.json not loaded:', e.message); error = e.message; }
  }
  const off = removedStore.blocked();
  const listed = data && { ...data, tracks: data.tracks.filter((t) => !off.has(`library:${t.id}`)) };
  const index = data ? buildIndex(listed, librarySettings(), libraryCredits(), rename) : null;
  // The stored tracks as shown (bani audio, Pothi and dashboard tables read these).
  const names = new Map(index ? index.ragiNames().filter((x) => x.artist !== x.base).map((x) => [x.id, x.artist]) : []);
  lib = { key, data, listed: names.size ? { ...listed, tracks: listed.tracks.map((t) => (names.has(t.id) ? { ...t, artist: names.get(t.id) } : t)) } : listed, error, index };
  return lib.index;
}
function saveLibrarySetting(...edits) {
  const before = librarySettings(), out = edits.reduce(applySetting, before);
  changes.note('library', before, out);
  writeAtomic(libSettingsFile, JSON.stringify(out, null, 2));
  return out;
}
// Word timings: DATA_DIR/wordsync/<id>.json, written by the alignment job. Each file is checked when it changes; a bad
// one is logged and treated as missing, so the app simply shows no highlight.
// Kirtan line timings (kind "kirtan", backend/kirtanlines.js) live in the same folder; they are never word timings.
const wordsDir = path.join(DATA_DIR, 'wordsync');
const wordsCache = new Map();
function timingsFile(id) {
  // 12: a Library track. 16: one of our own kirtan copies (backend/kirtanlocal.js). mehnga-NNN: Sehaj Paath (backend/sehaj.js).
  if (!/^([0-9a-f]{12}|[0-9a-f]{16}|mehnga-\d{3})$/.test(id)) return null;
  const f = path.join(wordsDir, id + '.json'), m = mtimeOf(f);
  if (!m) { wordsCache.delete(id); return null; }
  const c = wordsCache.get(id);
  if (c && c.m === m) return c;
  let data = null, kirtan = null, error = '';
  try {
    const raw = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (isKirtanFile(raw)) kirtan = checkKirtanLines(raw, id); else data = checkWords(raw, id);
  } catch (e) { error = e.message; console.error(`wordsync/${id}.json not loaded:`, e.message); }
  const entry = { m, data, kirtan, error };
  wordsCache.set(id, entry);
  return entry;
}
const trackWords = (id) => { const c = timingsFile(id); return c ? c.data : null; };
// Kirtan line timings the app may show: graded A or B and deployable (the deploy script copies nothing else).
const trackLines = (id) => { const c = timingsFile(id); return c && servable(c.kirtan) ? c.kirtan : null; };
// Our own kirtan copy with this id, while the switch is on and the owner has not deleted it; never a paath, katha or simran.
const ownKirtan = (id) => kirtanLocal.kirtanOf(localIndex().index, id, removedStore.blocked());
// The lines of what really sounds under this id, or null. A Library track's own file first. A track that plays our exact
// copy of the same recording (swap) may also take the timing made from that copy. A copy that took a track's place
// (replaces) has an id of its own, so the old sound's timing is never shown with the new sound.
// now: what is the same for a whole list, read once by the caller (linesNow).
const linesNow = () => ({ hidden: librarySettings().words, copies: localIndex().index, gone: removedStore.blocked() });
function linesOf(id, now = linesNow()) {
  const { hidden, copies, gone } = now;
  if (hidden[id] === false) return null;
  const mine = trackLines(id);
  if (mine) return mine;
  const copy = kirtanLocal.swapOf(copies, id, gone);
  const same = copy && hidden[copy.id] !== false ? trackLines(copy.id) : null;
  return same ? { ...same, id } : null;
}
// Tune guide files (feat_sing_guide, backend/singpitch.js): DATA_DIR/singpitch/<id>.json, checked when they change.
const pitchDir = path.join(DATA_DIR, 'singpitch');
const backingDir = path.join(DATA_DIR, 'singbacking'); // Sing Kirtan music-only tracks (feat_sing_backing)
const pitchCache = new Map();
function trackPitch(id) {
  if (!/^[0-9a-f]{12}$/.test(id)) return null;
  const f = path.join(pitchDir, id + '.json'), m = mtimeOf(f);
  if (!m) { pitchCache.delete(id); return null; }
  const c = pitchCache.get(id);
  if (c && c.m === m) return c.data;
  let data = null;
  try { data = singPitch.checkPitch(JSON.parse(fs.readFileSync(f, 'utf8')), id); } catch (e) { console.error(`singpitch/${id}.json not loaded:`, e.message); }
  pitchCache.set(id, { m, data });
  return data;
}
// Sing word timings (backend/singwords.js): DATA_DIR/singwords/<id>.json, checked when they change.
const singWordsDir = path.join(DATA_DIR, 'singwords');
const singWordsCache = new Map();
function trackSingWords(id) {
  if (!/^[0-9a-f]{12}$/.test(id)) return null;
  const f = path.join(singWordsDir, id + '.json'), m = mtimeOf(f);
  if (!m) { singWordsCache.delete(id); return null; }
  const c = singWordsCache.get(id);
  if (c && c.m === m) return c.data;
  let data = null;
  try { data = singWords.checkWords(JSON.parse(fs.readFileSync(f, 'utf8')), id); } catch (e) { console.error(`singwords/${id}.json not loaded:`, e.message); }
  singWordsCache.set(id, { m, data });
  return data;
}
// What karaoke a Library track has, by exactly the rules of its /words and /lines routes (so a "Sing karaoke" button in
// the app never opens empty): 'lines' (kirtan line timings, grade A or B, deployable), 'words' (word timings), else ''.
function karaokeOf(id) {
  if (librarySettings().words[id] === false) return '';
  const c = timingsFile(id);
  return c && c.data ? 'words' : linesOf(id) ? 'lines' : '';
}
const withKaraoke = (t) => { const k = karaokeOf(t.id); return k ? { ...t, karaoke: k } : t; };
// The timings folder is looked through at most once a second, and at once when a file is added or taken away (the
// folder's own time). One list request used to read the whole folder for every bani: with 2,000 files that was over
// 150 ms of work per visitor, and 50 visitors stood in line for 12 seconds (H36, loadtest.test.js).
const TIMINGS_LOOK_MS = 1000;
let timingsLook = { at: 0, dir: -1, ids: [], byBani: new Map() };
function lookAtTimings() {
  const dir = mtimeOf(wordsDir), now = Date.now();
  if (timingsLook.dir === dir && now - timingsLook.at < TIMINGS_LOOK_MS) return timingsLook;
  let ids = []; try { ids = fs.readdirSync(wordsDir).filter((n) => /^([0-9a-f]{12}|[0-9a-f]{16})\.json$/.test(n)).map((n) => n.slice(0, -5)); } catch { /* no folder */ }
  const byBani = new Map();
  for (const id of ids) { const w = trackWords(id), b = w && baniIdOf(w.bani_or_shabad); if (b) byBani.set(b, [...(byBani.get(b) || []), id]); }
  timingsLook = { at: now, dir, ids, byBani };
  return timingsLook;
}
const wordsFiles = () => lookAtTimings().ids;
const timedForBani = (baniId) => lookAtTimings().byBani.get(baniId) || [];
// The reader's audio bar: approved tracks whose timings follow this bani, are valid and are not hidden in the dashboard.
function baniTracks(index, baniId) {
  const hidden = librarySettings().words;
  return timedForBani(baniId).map((id) => {
    const t = index.track(id);
    if (!t || hidden[id] === false) return null;
    return trackWords(id) ? { id, title: t.title, artist: t.artist, album: t.album || '', audioUrl: t.url, credit: t.credit } : null;
  }).filter(Boolean).sort((a, b) => a.title.localeCompare(b.title) || a.artist.localeCompare(b.artist) || a.id.localeCompare(b.id));
}
// feat_bani_audio_fix: the timed tracks first, then Approved Library tracks whose title names this bani (baniaudio.matchTitle), then the
// owner's own attached recordings (Approved with proof kept). Untimed ones say timed:false so the reader keeps auto-scroll.
function baniTracksFixed(index, baniId, base = '') {
  const shown = ((lib.listed && lib.listed.tracks) || []).filter((t) => index.track(t.id));
  return baniaudio.mergeTracks(baniTracks(index, baniId), [...kirtanLocal.paathFor(localIndex().index, baniId, base, removedStore.blocked()).map((x) => (x.artist ? { ...x, artist: rename.nameOf(x.id, x.artist) } : x)), ...baniaudio.titleTracks(shown, baniId)], baniaudio.ownedFor(ownedAudio(), baniId));
}
// Recordings the owner attached in the dashboard (own or with permission): DATA_DIR/bani-owned-audio.json.
const ownedFile = path.join(DATA_DIR, 'bani-owned-audio.json');
function ownedAudio() { try { return baniaudio.cleanOwnedList(JSON.parse(fs.readFileSync(ownedFile, 'utf8'))); } catch { return []; } }
function saveOwnedAudio(rows) { changes.note('owned', ownedAudio(), rows); writeAtomic(ownedFile, JSON.stringify(rows, null, 2)); }
// What each bani has, for the dashboard's Bani audio gaps table.
function baniGaps() {
  const index = library();
  const all = (lib.listed && lib.listed.tracks) || [];
  const shownIds = new Set(all.filter((t) => index && index.track(t.id)).map((t) => t.id));
  const timedByBani = new Map(lookAtTimings().byBani);
  const banis = JSON.parse(fs.readFileSync(path.join(__dirname, 'banis-names.json'), 'utf8'));
  return baniaudio.audit({ banis, all, shownIds, timedByBani, owned: ownedAudio() });
}
// Dashboard: every timings file with its track, average confidence, words not sung and whether it is hidden.
function wordsAdmin() {
  const files = wordsFiles();
  const tracks = new Map(((lib.listed && lib.listed.tracks) || []).map((t) => [t.id, t]));
  const hidden = librarySettings().words;
  return files.map((id) => {
    const c = timingsFile(id) || {}, t = tracks.get(id), own = t ? null : ownKirtan(id);
    const base = { id, title: t ? t.title : own ? own.title : '', artist: t ? t.artist : own ? rename.nameOf(`local:${id}`, own.ragi) : '', inLibrary: !!t, ...(own ? { own: true } : {}), hidden: hidden[id] === false };
    if (c.kirtan) return { ...base, ...kirtanSummary(c.kirtan) };
    return c.data ? { ...base, ...wordsSummary(c.data) } : { ...base, error: c.error || 'not readable' };
  }).sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
}
// Built answers (backend/guard.js answers): the big public lists are put together once and sent again until a data file
// changes, not once per visitor. dataState is the state of those files: name, time, size and number (a rename gives a
// new one). Files that change with every visitor (accounts, points, posts, counters) are no part of any such list.
const builtAnswers = guard.answers();
const PRIVATE_FILES = /^(account|admin-|points|kirat|professionals|feedback|news|remind|ask|listen-fail|tv-codes)/;
function dataState() {
  let out = '';
  const add = (name) => { try { const st = fs.statSync(path.join(DATA_DIR, name)); out += `${name}:${st.mtimeMs}:${st.size}:${st.ino};`; } catch { /* gone meanwhile */ } };
  for (const n of fs.readdirSync(DATA_DIR)) if (n.endsWith('.json') && !PRIVATE_FILES.test(n)) add(n);
  for (const d of ['wordsync', 'singpitch', 'singbacking', 'singwords']) add(d);
  return out;
}
// key: what the answer depends on besides the files; the address by default. cache: the Cache-Control header.
function sendBuilt(req, res, build, { key = req.url, cache = 'public, max-age=60' } = {}) {
  const a = builtAnswers.get(key, dataState(), build);
  const head = { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*', 'Cache-Control': cache, ETag: a.etag, Vary: 'Accept-Encoding' };
  if (guard.sameTag(req.headers['if-none-match'], a.etag)) { res.writeHead(304, head); return res.end(); }
  if (a.gz && /gzip/.test(req.headers['accept-encoding'] || '')) { res.writeHead(200, { ...head, 'Content-Encoding': 'gzip', 'Content-Length': a.gz.length }); return res.end(a.gz); }
  res.writeHead(200, { ...head, 'Content-Length': a.body.length }); res.end(a.body);
}
// One part of the content answer. A list whose file is damaged keeps its last good rows (or is empty after a restart)
// and is named in the log; before, one damaged file gave every visitor an error in place of the whole app's content.
// Good only for the settings and hidden rows it was made with: a section switched off since is never served from it.
const lastGood = new Map(), saidDamaged = new Map();
function part(name, read, empty) {
  const shownBy = [path.join(DATA_DIR, 'config.json'), hiddenFile].map(mtimeOf).join();
  try { const v = read(); lastGood.set(name, { v, shownBy }); saidDamaged.delete(name); return v; } catch (e) {
    if (saidDamaged.get(name) !== e.message) { saidDamaged.set(name, e.message); console.error(`${name} could not be read; its last good copy is served:`, e.message); }
    const kept = lastGood.get(name);
    return kept && kept.shownBy === shownBy ? kept.v : empty;
  }
}
// Library answers are cached by the phone for a minute, revalidated with an ETag and gzipped when the phone accepts it.
function sendCached(req, res, obj) {
  const json = JSON.stringify(obj);
  const etag = '"' + crypto.createHash('sha1').update(json).digest('base64url').slice(0, 20) + '"';
  const head = { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=60', ETag: etag, Vary: 'Accept-Encoding' };
  if (guard.sameTag(req.headers['if-none-match'], etag)) { res.writeHead(304, head); return res.end(); }
  if (json.length > 1024 && /gzip/.test(req.headers['accept-encoding'] || '')) {
    res.writeHead(200, { ...head, 'Content-Encoding': 'gzip' }); return res.end(zlib.gzipSync(json));
  }
  res.writeHead(200, head); res.end(json);
}
// Public, approved tracks only:
//   /api/library/headings                 headings with counts
//   /api/library/artists?heading=         artists (id, name, count, albums)
//   /api/library/albums?artist=&heading=  one artist's albums with counts
//   /api/library/tracks?heading=&artist=&album=&q=&offset=&limit=   50 at most per page
//   /api/library/track/:id                one track
//   /api/library/track/:id/words          its word timings (hidden in the dashboard, missing or invalid: 404)
//   /api/library/track/:id/lines          its kirtan line timings (also 404 unless graded A or B and deployable)
//   /api/library/track/:id/backing        its music-only track (feat_sing_backing on, lines served, singbacking/<id>.m4a; else 404)
//   /api/library/track/:id/pitch          its tune guide (feat_sing_guide on, lines served, a usable singpitch file; else { id, none })
//   /api/library/track/:id/singwords      its word timings for the Sing screen (the same rules, a usable singwords file)
//   /api/library/bani/:baniId/tracks      [{ id, title, artist, album, audioUrl, credit }] with timings for that BaniDB bani ([] when none)
//   /api/library/banis                    { version, banis: [{ baniId, tracks }] } every bani with a recording (Paath audio);
//                                         served while the Library is off too when feat_bani_audio_fix is on
function libraryRoute(req, res, parts, url) {
  // The karaoke lines of a kirtan track are also served while only the Kirtan library (feat_kirtan_library) is on: its
  // Karaoke badge opens them. Everything else here needs the Library itself.
  // Next Ragi in the player (src/listen/useRagi.ts) also works for Kirtan library tracks while only it is on: one
  // track, the ragi list and a ragi's tracks, for the kirtan heading only (the Kirtan library's own tracks).
  const cfg = loadConfig();
  // The tune guide follows the lines: served with them, for the same tracks (feat_sing_guide also has to be on).
  const linesOnly = parts.length === 5 && parts[2] === 'track' && (parts[4] === 'lines' || parts[4] === 'pitch' || parts[4] === 'singwords' || parts[4] === 'backing');
  const kirtanOnly = cfg.feat_library === 'off' && cfg.feat_kirtan_library === 'on';
  const kh = kirtanLib.KIRTAN_HEADING;
  const ragiCall = kirtanOnly && ((parts.length === 4 && parts[2] === 'track')
    || (parts.length === 3 && (parts[2] === 'artists' || parts[2] === 'tracks') && url.searchParams.get('heading') === kh && !url.searchParams.get('q')));
  // A bani page plays its recordings (feat_bani_audio_fix) whether or not the Library screen is on: the bani's track list,
  // the word timings of a track, and the list of every bani's tracks (Paath audio's folders), nothing else.
  const baniCall = cfg.feat_bani_audio_fix === 'on' && ((parts.length === 5
    && ((parts[2] === 'bani' && parts[4] === 'tracks') || (parts[2] === 'track' && parts[4] === 'words')))
    || (parts.length === 3 && parts[2] === 'banis'));
  if (cfg.feat_library === 'off' && !(linesOnly && cfg.feat_kirtan_library === 'on') && !ragiCall && !baniCall) return send(res, 404, { error: 'The library is turned off' });
  if (ragiCall && parts[2] === 'track') {
    const t = library() && library().track(parts[3]);
    if (!t || t.heading !== kh) return send(res, 404, { error: 'The library is turned off' });
  }
  if (parts.length === 4 && parts[2] === 'track' && removedStore.blocked().has(`library:${parts[3]}`)) return send(res, 404, { error: 'This recording was removed' });
  const index = library();
  const p = (k) => String(url.searchParams.get(k) || '').trim().slice(0, 300);
  const version = index ? index.version : '';
  if (parts.length === 5 && parts[2] === 'track' && parts[4] === 'words') {
    const w = index && index.track(parts[3]) && librarySettings().words[parts[3]] !== false ? trackWords(parts[3]) : null;
    return w ? sendCached(req, res, w) : send(res, index && index.track(parts[3]) ? 200 : 404, index && index.track(parts[3]) ? { id: parts[3], none: true } : { error: 'No such track' });
  }
  if (parts.length === 5 && parts[2] === 'track' && parts[4] === 'lines') {
    const known = !!(index && index.track(parts[3])) || !!ownKirtan(parts[3]);
    const k = known ? linesOf(parts[3]) : null;
    return k ? sendCached(req, res, k) : send(res, known ? 200 : 404, known ? { id: parts[3], none: true } : { error: 'No such track' });
  }
  if (parts.length === 5 && parts[2] === 'track' && parts[4] === 'pitch') {
    const known = !!(index && index.track(parts[3]));
    const tune = known && cfg.feat_sing_guide === 'on' && librarySettings().words[parts[3]] !== false && trackLines(parts[3]) ? trackPitch(parts[3]) : null;
    return tune && singPitch.servablePitch(tune) ? sendCached(req, res, tune) : send(res, known ? 200 : 404, known ? { id: parts[3], none: true } : { error: 'No such track' });
  }
  // Word timings for the Sing screen (feat_sing_guide): served for the same tracks as the tune guide.
  if (parts.length === 5 && parts[2] === 'track' && parts[4] === 'singwords') {
    const known = !!(index && index.track(parts[3]));
    const w = known && cfg.feat_sing_guide === 'on' && librarySettings().words[parts[3]] !== false && trackLines(parts[3]) ? trackSingWords(parts[3]) : null;
    return w && singWords.servableWords(w) ? sendCached(req, res, w) : send(res, known ? 200 : 404, known ? { id: parts[3], none: true } : { error: 'No such track' });
  }
  // Music only (feat_sing_backing): the backing track made on the PC without the ragi's voice, for the same tracks as
  // the lines, from DATA_DIR/singbacking/<id>.m4a, with byte ranges so the player can seek. GET or HEAD.
  if (parts.length === 5 && parts[2] === 'track' && parts[4] === 'backing') {
    const id = parts[3];
    const known = !!(index && index.track(id));
    const ok = known && /^[0-9a-f]{12}$/.test(id) && cfg.feat_sing_backing === 'on' && librarySettings().words[id] !== false && trackLines(id);
    const file = ok ? path.join(backingDir, id + '.m4a') : '';
    if (!file || !mtimeOf(file)) return send(res, 404, { id, none: true });
    return kirtanLocal.serveFile(req, res, file, 300); // a re-made music-only track reaches phones within minutes
  }
  const own = kirtanLocal.httpsBase(req); // our own paath recordings go out as full https addresses
  const forBani = (id) => (!index ? [] : loadConfig().feat_bani_audio_fix === 'on' ? baniTracksFixed(index, id, own) : baniTracks(index, id));
  if (parts.length === 5 && parts[2] === 'bani' && parts[4] === 'tracks') {
    if (!/^[1-9]\d{0,3}$/.test(parts[3])) return send(res, 400, { error: 'baniId must be a BaniDB bani number', field: 'baniId' });
    return sendCached(req, res, forBani(Number(parts[3])));
  }
  // /api/library/banis: every bani with a recording and the same tracks as above, so Paath audio lists what the reader plays.
  if (parts.length === 3 && parts[2] === 'banis') {
    const ids = new Set([...baniaudio.TITLE_BANIS, ...ownedAudio().map((o) => o.baniId), ...kirtanLocal.paathBanis(localIndex().index)]);
    for (const b of lookAtTimings().byBani.keys()) ids.add(b);
    return sendBuilt(req, res, () => ({ version, banis: [...ids].sort((a, b) => a - b).map((baniId) => ({ baniId, tracks: forBani(baniId) })).filter((x) => x.tracks.length) }), { key: `${own} ${req.url}` });
  }
  if (parts.length > 4 || (parts.length === 4 && parts[2] !== 'track')) return send(res, 404, { error: 'not found' });
  if (parts[2] === 'headings') return sendBuilt(req, res, () => ({ version, headings: index ? index.headings() : [] }));
  if (parts[2] === 'artists') return sendBuilt(req, res, () => ({ version, artists: index ? index.artists({ heading: p('heading') }) : [] }));
  if (parts[2] === 'albums') {
    if (!p('artist')) return send(res, 400, { error: 'artist is required', field: 'artist' });
    return sendCached(req, res, { version, ...(index ? index.albums({ artist: p('artist'), heading: p('heading') }) : { artist: '', albums: [] }) });
  }
  if (parts[2] === 'tracks') {
    const q = p('q').slice(0, 100);
    if (q && q.length < 2) return send(res, 400, { error: 'Type at least 2 letters', field: 'q' });
    const num = (k, d) => { const v = url.searchParams.get(k); return v == null || v === '' ? d : Number(v); };
    const offset = num('offset', 0), limit = num('limit', MAX_PAGE);
    if (!Number.isInteger(offset) || offset < 0) return send(res, 400, { error: 'offset must be 0 or more', field: 'offset' });
    if (!Number.isInteger(limit) || limit < 1) return send(res, 400, { error: `limit must be 1 to ${MAX_PAGE}`, field: 'limit' });
    const opts = { heading: p('heading'), artist: p('artist'), album: url.searchParams.has('album') ? p('album') : null, q, offset, limit: Math.min(limit, MAX_PAGE), scoped: true }; // by sound across the three scripts (critique H14)
    return sendBuilt(req, res, () => {
      const page = index ? index.tracks(opts) : { total: 0, offset, limit: opts.limit, tracks: [] };
      return { version, ...page, tracks: page.tracks.map(withKaraoke) };
    });
  }
  if (parts[2] === 'track' && parts[3]) {
    const t = index && index.track(parts[3]);
    return t ? sendCached(req, res, { version, ...withKaraoke(t) }) : send(res, 404, { error: 'This track is not available' });
  }
  send(res, 404, { error: 'not found' });
}

// ---------- auth ----------
const secretFile = path.join(DATA_DIR, '.secret');
// "Sign out everywhere": a new secret invalidates every token issued so far.
function rotateSecret() {
  SECRET = crypto.randomBytes(32).toString('hex');
  writeAtomic(secretFile, SECRET, { mode: 0o600 });
}
// The signing key for admin tokens. An empty or cut-short file (an old crash in the middle of a write, a hand edit)
// would sign tokens with a key anyone can guess, so such a key is replaced with a new random one.
let SECRET = '';
try { SECRET = fs.readFileSync(secretFile, 'utf8').trim(); } catch { /* made below */ }
if (SECRET.length < 32) {
  if (fs.existsSync(secretFile)) console.warn('WARNING: DATA_DIR/.secret was empty or too short; a new one was made (admin sign-ins start again).');
  rotateSecret();
}
const sign = (s) => crypto.createHmac('sha256', SECRET).update(s).digest('hex');
const safeEq = signinLimit.sameSecret; // the time it takes tells nothing, not even the length
// The owner's token is "<ends>.<signature>"; a helper's is "<ends>.<helper id>.<signature>", signed over the helper's
// own number too (backend/helpers.js ver), so a new password or switching a helper off ends their sign-ins at once.
const helpers = helpersMod.create(DATA_DIR, { isOwnerPassword: (pw) => safeEq(pw, ADMIN_PASSWORD) });
const TOKEN_MS = 12 * 3600 * 1000;
function makeToken(h) { const exp = Date.now() + TOKEN_MS; return h ? `${exp}.${h.id}.${sign(`${exp}.${h.id}.${h.ver}`)}` : `${exp}.${sign(String(exp))}`; }
// Who a token belongs to: helpers.OWNER, a helper, or null.
function whoIs(t) {
  const x = String(t || '').split('.'), exp = Number(x[0]);
  if (!(exp > Date.now()) || !/^\d+$/.test(x[0])) return null;
  if (x.length === 2) return safeEq(x[1], sign(x[0])) ? helpersMod.OWNER : null;
  const h = x.length === 3 ? helpers.get(x[1]) : null;
  return h && safeEq(x[2], sign(`${x[0]}.${h.id}.${h.ver}`)) ? h : null;
}
// Sign-in limits per device (backend/signinlimit.js): a stranger's wrong tries never keep the owner out.
const signins = signinLimit.create({ secret: () => SECRET });
// A person at this very computer and a visitor through a tunnel on it both come from 127.0.0.1: counted apart.
const signinAddress = (req) => { const ip = addressOf(req); return isLoopback(ip) && viaTunnel(req) ? 'tunnel' : ip; };
// Web pages on other addresses may not use the dashboard's own addresses (backend/adminorigin.js).
const ADMIN_ORIGINS = adminOrigin.parseOrigins(process.env.ADMIN_ORIGINS, (m) => console.warn('WARNING: ' + m));

// ---------- helpers ----------
const send = (res, code, obj, extra = {}) => {
  res.writeHead(code, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Kirat-Key', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', ...extra });
  res.end(JSON.stringify(obj));
};
// Parse errors stay generic: Node's JSON.parse message quotes the input, which could be a password.
const DRAIN_EXTRA = 8_000_000;
function body(req, limit = 1_000_000) {
  return new Promise((resolve, reject) => {
    let n = 0, tooBig = false; const chunks = [];
    // The person left, or the signal went, before everything arrived: the work ends here instead of waiting for ever.
    const cut = () => { if (!req.readableEnded) reject(Object.assign(new Error('The request was cut off'), { status: 400 })); };
    req.on('error', cut); req.on('close', cut);
    // Too large: answer 413 (the dashboard shows the message) instead of cutting the connection, which looked like "Failed to fetch".
    // What is still coming is read and dropped; the connection is cut only if it keeps going far past the limit.
    req.on('data', (c) => {
      n += c.length;
      if (n > limit + DRAIN_EXTRA) return req.destroy();
      if (n > limit) { chunks.length = 0; if (!tooBig) { tooBig = true; reject(Object.assign(new Error('Request too large'), { status: 413 })); } } else if (!tooBig) chunks.push(c);
    });
    req.on('end', () => { let v; try { v = JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { return reject(new Error('Invalid JSON')); } if (!v || typeof v !== 'object') return reject(new Error('Expected a JSON object')); if (req.stillIn && !req.stillIn()) return reject(Object.assign(new Error('Your sign-in ended. Nothing was saved.'), { status: 401 })); req.given = v; resolve(v); }); // audit L8: null or a bare value is refused plainly
  });
}
// Validation errors carry the field key so the dashboard can show them next to the field.
const fieldError = (field, msg) => Object.assign(new Error(msg), { field });
function clean(c, input) {
  const out = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected an object');
  for (const f of SCHEMA[c].fields) {
    let v = input[f.key];
    // A list or object is never a field's text (String() would store "[object Object]"). Booleans and numbers are fine.
    if (v !== null && typeof v === 'object') throw fieldError(f.key, `${f.label} must be text`);
    v = v == null ? '' : String(v).trim().slice(0, f.type === 'textarea' ? 20000 : 500);
    if (!v && f.default) v = f.default;
    if (f.required && !v) throw fieldError(f.key, `${f.label} is required`);
    if (f.type === 'url' && v && !/^https?:\/\//i.test(v)) throw fieldError(f.key, `${f.label} must start with http(s)://`);
    if (f.type === 'select' && v && !f.options.includes(v)) throw fieldError(f.key, `${f.label} has an invalid value`);
    if (f.check && v) { const msg = f.check(v, input);if (msg) throw fieldError(f.key, msg); }
    out[f.key] = f.bool && v ? v === 'true' : v; // bool: a true / false select stored as a JSON boolean (Radio's twentyFourSeven)
  }
  if (SCHEMA[c].fill) SCHEMA[c].fill(out);
  if (SCHEMA[c].check) { const e = SCHEMA[c].check(out); if (e) throw fieldError(e.field, e.msg); }
  return out;
}
// Rows hidden one by one in the dashboard (backend/rowhide.js, DATA_DIR/hidden.json).
const hiddenFile = path.join(DATA_DIR, 'hidden.json');
function hiddenRows() { try { return rowHide.clean(JSON.parse(fs.readFileSync(hiddenFile, 'utf8'))); } catch { return {}; } }
function saveHiddenRows(h) {
  changes.note('hidden', hiddenRows(), h);
  writeAtomic(hiddenFile, JSON.stringify(h, null, 2));
  writeVersion(DATA_DIR);
}
const shownRows = (c) => rowHide.visible(hiddenRows(), c, load(c));
// What the app may read of a collection: Vyakhya rows without hidden ones, sources without their permission notes.
const vyakhyaView = () => vyakhya.publicView(load('vyakhya'), load('sources'));
function publicRows(c) {
  if (c === 'announcements') return load(c).filter((a) => a.active !== 'no'); // drafts stay private (audit L8)
  if (c === 'affirm_lines') return load(c).filter((a) => a.active !== 'no');
  // The app needs only the line and the answer: who approved it and the notes stay here, and a yes without a name is not sent.
  if (c === 'pangti_lines') return load(c).filter((r) => r.alone === 'no' || (r.alone === 'yes' && r.by)).map(({ id, line, alone }) => ({ id, line, alone }));
  if (c === 'city_gurdwaras') return load(c).filter((r) => r.active !== 'no' && r.by).map(({ id, city, name, gurmukhi, address, lat, lon }) => ({ id, city, name, gurmukhi, address, lat, lon }));
  if (c === 'vyakhya') return vyakhyaView().items;
  if (c === 'sources') return vyakhyaView().sources;
  if (c === 'tv_lists') return tvsync.tvListsView(load(c));
  if (c === 'bani_audio') return paathaudio.publicView(load(c)); // approved only, no permission notes
  if (c === 'granth_audio') return granthaudio.publicView(load(c)); // the same
  if (c === 'radio' || c === 'kirtan') return listen.publicView(c === 'kirtan' ? listedKirtan() : load(c), c);
  if (officialLinks.LISTS[c]) return officialLinks.publicView(load(c));
  // Sections waiting for review (backend/review.js): left out unless their switch shows them on this server.
  if (rowHide.HIDEABLE.includes(c)) return review.gateRows(c, shownRows(c), loadConfig());
  return review.gateRows(c, load(c), loadConfig());
}
const newId = () => crypto.randomBytes(5).toString('hex');
// A saved row that says the same as the one that was there keeps it as it was: a box left empty is no change.
const keptIfSame = (was, row) => (was && [...new Set([...Object.keys(was), ...Object.keys(row)])].every((k) => (typeof was[k] === 'object' && was[k] ? JSON.stringify(was[k]) === JSON.stringify(row[k]) : String(was[k] ?? '') === String(row[k] ?? ''))) ? was : row);
// An id comes back as it was: the official links have long ones, and favourites, counts and the starter lists go by it.
const ROW_ID = /^[A-Za-z0-9_-]{1,120}$/;
// Collections with a `unique` field (harmonium lesson codes) may hold each value once.
function checkUnique(c, rows, row, id) {
  const k = SCHEMA[c].unique;
  if (k && rows.some((r) => r.id !== id && r[k] === row[k])) throw fieldError(k, `${SCHEMA[c].fields.find((f) => f.key === k).label}: "${row[k]}" is already used`);
}

// ---------- reorder, export, import ----------
function reorder(c, ids) {
  if (!ORDERABLE.includes(c)) throw new Error(`${SCHEMA[c].label} cannot be reordered`);
  const rows = load(c);
  if (!Array.isArray(ids) || ids.length !== rows.length || new Set(ids).size !== ids.length) throw new Error('Order must list every id exactly once');
  const byId = new Map(rows.map((r) => [r.id, r]));
  if (!ids.every((id) => byId.has(id))) throw new Error('Order contains an unknown id');
  const out = ids.map((id) => byId.get(id));
  save(c, out); return out;
}
function exportAll() {
  const out = { format: 'sangat-saathi-content', exportedAt: new Date().toISOString(), version: version(), config: loadConfig(), collections: {} };
  for (const c of Object.keys(SCHEMA)) out.collections[c] = load(c);
  out.libraryCredits = libraryCredits();
  out.appWords = appWords.read().words;
  return out;
}
// Validates everything before writing anything, so a bad file changes nothing.
// Collections missing from the file are left as they are; config is replaced only if present.
function importAll(input) {
  if (!input || input.format !== 'sangat-saathi-content' || typeof input.collections !== 'object' || !input.collections) throw new Error('Not a Sangat Saathi export file');
  const staged = {};
  for (const [c, rows] of Object.entries(input.collections)) {
    if (!isCollection(c)) throw new Error(`Unknown collection "${c}"`);
    if (!Array.isArray(rows)) throw new Error(`${SCHEMA[c].label} must be a list`);
    const seen = new Set(); let was = new Map(); try { was = new Map(load(c).map((x) => [x.id, x])); } catch { /* a damaged list: the file takes its place */ }
    staged[c] = rows.map((r, i) => {
      let row; try { row = clean(c, r); } catch (e) { throw new Error(`${SCHEMA[c].label} #${i + 1}: ${e.message}`); }
      let id = typeof r.id === 'string' && ROW_ID.test(r.id) ? r.id : newId();
      if (seen.has(id)) throw new Error(`${SCHEMA[c].label} #${i + 1}: duplicate id "${id}"`);
      seen.add(id); return keptIfSame(was.get(id), { id, ...row });
    });
    staged[c].forEach((row, i) => { try { checkUnique(c, staged[c].slice(0, i), row, row.id); } catch (e) { throw new Error(`${SCHEMA[c].label} #${i + 1}: ${e.message}`); } });
  }
  const config = input.config == null ? null : cleanConfig(input.config);
  // Library artist and author edits: replaced only when the file has them, checked like everything else.
  const credits = input.libraryCredits == null ? null : artists.cleanCredits(input.libraryCredits, { strict: true });
  // The owner's own words: the same, only when the file has them.
  const words = input.appWords == null ? null : appWordsMod.clean({ words: input.appWords });
  if (words) appWords.read(); // a damaged file is refused here, before anything of the import is written
  for (const [c, rows] of Object.entries(staged)) save(c, rows);
  if (words) appWords.save(words);
  if (config) saveConfig(config);
  if (credits) saveLibraryCredits(credits);
  return { ok: true, counts: Object.fromEntries(Object.entries(staged).map(([c, r]) => [c, r.length])), config: !!config, libraryCredits: credits ? Object.keys(credits.tracks).length : null };
}

// The app's own faces (assets/fonts, SIL OFL), for the dashboard. Only these names are ever read.
const ADMIN_FONTS = new Set(['TiroGurmukhi_400Regular', 'MuktaMahee_400Regular', 'MuktaMahee_500Medium', 'MuktaMahee_600SemiBold', 'Mukta_400Regular'].map((n) => `${n}.ttf`));
const gzFonts = new Map(); // at most the five names above
function sendFont(req, res, name) {
  const file = path.join(__dirname, '..', 'assets', 'fonts', name);
  if (!ADMIN_FONTS.has(name) || !fs.existsSync(file)) return send(res, 404, { error: 'Not found' });
  const head = { 'Content-Type': 'font/ttf', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff', Vary: 'Accept-Encoding' };
  if (!/\bgzip\b/.test(req.headers['accept-encoding'] || '')) { res.writeHead(200, head); return res.end(fs.readFileSync(file)); }
  if (!gzFonts.has(name)) gzFonts.set(name, zlib.gzipSync(fs.readFileSync(file)));
  res.writeHead(200, { ...head, 'Content-Encoding': 'gzip' });
  res.end(gzFonts.get(name));
}

// The dashboard's inline script runs under a per-request nonce; nothing else may execute.
const ADMIN_FILES = ['admin.html', 'adminart.js', 'mediaresolve.js', 'adminplay.js', 'adminpreview.js', 'adminstructure.js', 'admintreemore.js', 'adminpeople.js', 'adminhealth.js', 'admingurdwaras.js', 'adminwords.js', 'adminwordspage.js', 'adminappwords.js', 'keyboard.js', 'adminkeyboard.js', 'audiocleanpage.js'];
// Put together once and again only when one of its files changes; cut at each <script>, where the nonce goes.
let adminPage = { state: '', pieces: [] };
function adminPieces() {
  const state = ADMIN_FILES.map((f) => mtimeOf(path.join(__dirname, f))).join();
  if (state !== adminPage.state) adminPage = { state, pieces: buildAdmin().split('<script>') };
  return adminPage.pieces;
}
function buildAdmin() {
  // Play / Preview (backend/adminplay.js) is inlined, so the dashboard and the server decide playability with one copy.
  // Preview and Feature check (backend/adminpreview.js) too: item previews, the harmonium sound, affirmation timing.
  return fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8')
    // The app's icons and pictures (backend/adminart.js, made from src/art by scripts/make-admin-art.cjs).
    .replace('/* adminart.js */', () => fs.readFileSync(path.join(__dirname, 'adminart.js'), 'utf8'))
    // The one media resolver (backend/mediaresolve.js; owner v5): window.MediaResolve, used by AdminPlay and the
    // Cannot play inside page.
    .replace('/* mediaresolve.js */', () => fs.readFileSync(path.join(__dirname, 'mediaresolve.js'), 'utf8'))
    .replace('/* adminplay.js */', () => fs.readFileSync(path.join(__dirname, 'adminplay.js'), 'utf8'))
    .replace('/* adminpreview.js */', () => fs.readFileSync(path.join(__dirname, 'adminpreview.js'), 'utf8'))
    .replace('/* adminstructure.js */', () => ['adminstructure.js', 'admintreemore.js'].map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n'))
    .replace('/* adminpeople.js */', () => fs.readFileSync(path.join(__dirname, 'adminpeople.js'), 'utf8'))
    // The hourly station check, and broken and missing Library recordings (backend/radiocheck.js, backend/libraryhealth.js).
    .replace('/* adminhealth.js */', () => fs.readFileSync(path.join(__dirname, 'adminhealth.js'), 'utf8'))
    // Gurdwaras by city: the maps, the kept areas, and help with the place on the map (backend/gurdwarafind.js).
    .replace('/* admingurdwaras.js */', () => fs.readFileSync(path.join(__dirname, 'admingurdwaras.js'), 'utf8'))
    .replace('/* adminwords.js */', () => fs.readFileSync(path.join(__dirname, 'adminwords.js'), 'utf8'))
    .replace('/* adminwordspage.js */', () => fs.readFileSync(path.join(__dirname, 'adminwordspage.js'), 'utf8'))
    // App words (backend/appwords.js): the page where any word of the app is changed.
    .replace('/* adminappwords.js */', () => fs.readFileSync(path.join(__dirname, 'adminappwords.js'), 'utf8'))
    // In-app keyboard (feat_keyboard): the app's own keys and Phonetic typing (backend/keyboard.js), and the panel.
    .replace('/* keyboard.js */', () => fs.readFileSync(path.join(__dirname, 'keyboard.js'), 'utf8'))
    .replace('/* adminkeyboard.js */', () => fs.readFileSync(path.join(__dirname, 'adminkeyboard.js'), 'utf8'))
    // Audio clean (feat_audio_clean): the A and B page's report reader and decisions file (backend/audiocleanpage.js).
    .replace('/* audiocleanpage.js */', () => fs.readFileSync(path.join(__dirname, 'audiocleanpage.js'), 'utf8'));
}
function sendAdmin(req, res) {
  const nonce = crypto.randomBytes(16).toString('base64');
  const html = Buffer.from(adminPieces().join(`<script nonce="${nonce}">`));
  const head = {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': `default-src 'self'; script-src 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; worker-src 'self'; connect-src 'self' ${adminpreview.CONNECT_SRC.join(' ')}; ${media.CSP_MEDIA_SRC} http:; ${media.CSP_FRAME_SRC}; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
    'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store',
  };
  // Pressed small away from the main thread, so other visitors do not wait for it.
  if (!/\bgzip\b/.test(req.headers['accept-encoding'] || '')) { res.writeHead(200, head); return res.end(req.method === 'HEAD' ? undefined : html); }
  zlib.gzip(html, { level: 5 }, (err, gz) => { if (err) { res.writeHead(200, head); return res.end(html); } res.writeHead(200, { ...head, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' }); res.end(gz); });
}

// Kirtan Pothi (backend/pothi.js): Shabad to Library track links, and suggestions from track titles.
const pothiApi = pothi.routes({
  dataDir: DATA_DIR, send, sendCached, body, config: loadConfig,
  library: () => { const index = library(); return index && lib.data ? { tracks: lib.listed.tracks, track: (id) => index.track(id) } : null; },
  hasWords: (id) => librarySettings().words[id] !== false && !!trackWords(id),
  // The kirtan line timings grade (A, B or C) of a track, for Play in the dashboard; '' when it has none.
  lineGrade: (id) => { const c = timingsFile(id); return c && c.kirtan ? c.kirtan.grade : ''; },
});

// Kirtan library by raga and by ragi (backend/kirtanlibrary.js, feat_kirtan_library): the Kirtan library list (no live
// feeds: those are Radio stations) and the Library's kirtan tracks, linked to a raga through the Kirtan Pothi's Shabad
// Angs. Text and links only: every entry carries the source's own link; no audio is downloaded, stored or proxied.
// Built again only when the list, the Library or the Pothi changes.
const kirtanCache = new Map();
// The entries, and the raga of a recording from its own line timings (backend/kirtanraags.js applyTimings), worked out
// again when the entries or a timing file change.
const timedEntries = new WeakMap();
function kirtanEntries(opts) {
  const entries = kirtanBase(opts);
  if (!opts.withLibrary) return entries;
  const now = linesNow();
  const ids = wordsFiles().filter((id) => now.hidden[id] !== false);
  const sig = ids.map((id) => `${id}:${mtimeOf(path.join(wordsDir, id + '.json'))}`).join('|');
  const hit = timedEntries.get(entries);
  if (hit && hit.sig === sig) return hit.out;
  const has = new Set(ids);
  for (const it of now.copies.items) if (it.swap && has.has(it.id)) has.add(it.swap.slice(8)); // the same recording, timed from our copy
  const out = ids.length ? kirtanRaags.applyTimings(entries, (id) => (has.has(id) ? linesOf(id, now) : null)) : entries;
  timedEntries.set(entries, { sig, out });
  return out;
}
function kirtanBase({ withLibrary, allRows = false }) {
  const index = library();
  let pothiAt = 0; try { const ps = fs.statSync(path.join(DATA_DIR, 'pothi.json')); pothiAt = `${ps.mtimeMs}:${ps.size}`; } catch {}
  // The checked raag list (backend/kirtanraags.js, feat_kirtan_raag_list, off by default): DATA_DIR/kirtan-raags.json.
  const raagAt = raagListAt();
  // Our own copies (backend/kirtanlocal.js, feat_kirtan_local): DATA_DIR/kirtan-local.json, made by npm run kirtan:sort.
  const local = localIndex();
  const key = `${version()}|${lib.key}|${pothiAt}|${raagAt}|${local.at}|${withLibrary}|${allRows}`;
  const hit = kirtanCache.get(key);
  if (hit) return hit;
  let links = null; try { links = pothi.cleanLinks(JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'pothi.json'), 'utf8'))); } catch {}
  const rows = listedKirtan().filter((r) => allRows || listen.isShown(r));
  let entries = kirtanLib.buildEntries({ rows, tracks: withLibrary && index ? index.all() : [], pothiLinks: links });
  if (raagAt) entries = kirtanRaags.applyList(entries, raagList());
  if (local.at && withLibrary) {
    entries = kirtanLocal.applyLocal(entries, local.index, { ragaFromTitle: kirtanLib.ragaFromTitle, blocked: removedStore.blocked() });
    // The owner's own downloads carry the ragi name of their folder: shown in the same style as every other name.
    entries = entries.map((e) => (e.from === 'local' && e.ragi ? { ...e, ragi: rename.nameOf(e.id, e.ragi) } : e));
  }
  if (kirtanCache.size > 8) kirtanCache.clear();
  kirtanCache.set(key, entries);
  return entries;
}

// Our own kirtan copies (feat_kirtan_local, with the Kirtan library on): the index while the switches are on (at 0 and no items while it is off or
// there is no file). Read again only when the file changes; a damaged file gives no copies and is logged.
const LOCAL_FILE = path.join(DATA_DIR, kirtanLocal.FILE);
let localCache = { at: -1, index: kirtanLocal.cleanFile(null) };
function localIndex() {
  let at = 0;
  const c = loadConfig();
  if (c.feat_kirtan_local === 'on' && c.feat_kirtan_library === 'on') { try { at = `${fs.statSync(LOCAL_FILE).mtimeMs}:${ownNamesStore.stamp()}`; } catch {} }
  if (!at) return { at: 0, index: kirtanLocal.cleanFile(null) };
  if (at !== localCache.at) {
    let index = kirtanLocal.cleanFile(null);
    try { index = ownNames.apply(kirtanLocal.cleanFile(JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'))), ownNamesStore.names()); } catch (e) { console.error('kirtan-local.json not loaded:', e.message); }
    localCache = { at, index };
  }
  return localCache;
}

// The owner's private local library (backend/locallibrary.js, feat_local_library): DATA_DIR/local-library.json, made on his PC by
// scripts/scan-gurmat.mjs. Read again only when the file changes; a damaged file gives no recordings and is logged.
const PRIVATE_LIB_FILE = path.join(DATA_DIR, localLibrary.FILE);
let privateLibCache = { at: -1, index: localLibrary.cleanFile(null) };
function privateLibrary() {
  let at = 0; try { at = fs.statSync(PRIVATE_LIB_FILE).mtimeMs; } catch {}
  if (!at) return localLibrary.cleanFile(null);
  if (at !== privateLibCache.at) {
    let index = localLibrary.cleanFile(null);
    try { index = localLibrary.cleanFile(JSON.parse(fs.readFileSync(PRIVATE_LIB_FILE, 'utf8'))); } catch (e) { console.error('local-library.json not loaded:', e.message); }
    privateLibCache = { at, index };
  }
  return privateLibCache.index;
}

// The checked raag list (backend/kirtanraags.js, feat_kirtan_raag_list, off by default): DATA_DIR/kirtan-raags.json,
// made by npm run raag:list. raagListAt: the file's time while the switch is on, else 0. raagList: its rows (read again
// only when the file changes; a damaged file gives none and is logged once).
const RAAG_FILE = path.join(DATA_DIR, 'kirtan-raags.json');
let raagCache = { at: -1, list: new Map() };
function raagListAt() {
  if (loadConfig().feat_kirtan_raag_list !== 'on') return 0;
  try { return fs.statSync(RAAG_FILE).mtimeMs; } catch { return 0; }
}
function raagList() {
  const at = raagListAt();
  if (!at) return new Map();
  if (at !== raagCache.at) {
    let list = new Map();
    try { list = kirtanRaags.cleanFile(JSON.parse(fs.readFileSync(RAAG_FILE, 'utf8'))); } catch (e) { console.error('kirtan-raags.json not loaded:', e.message); }
    raagCache = { at, list };
  }
  return raagCache.list;
}

// What the dashboard's Kirtan library lists: every entry, or the tracks hidden one by one.
function kirtanAdminEntries(hidden) {
  if (!hidden) return kirtanLib.markKaraoke(kirtanEntries({ withLibrary: true }), karaokeGrades(), tuneIds(), backingIds());
  const index = library();
  return index ? kirtanRaags.applyList(kirtanLib.buildEntries({ tracks: index.hiddenByTrack() }), raagList()) : [];
}

// The owner's own katha, Sehaj Paath, simran and paath recordings for the dashboard (backend/ownnames.js), behind the admin sign-in. They are
// deleted and restored with /api/admin/kirtan-removed, ids local:<id>.
//   GET  /api/admin/own-recordings?kind=&by=&q=&offset=&limit=     by=- : the ones with no name
//   POST /api/admin/own-recordings/name { id, title?, by?, series? }
const baniLatin = (() => { let m = null; return (id) => { if (!m) { try { m = new Map(JSON.parse(fs.readFileSync(path.join(__dirname, 'banis-names.json'), 'utf8')).map((b) => [Number(b.ID), String(b.transliteration || '')])); } catch { m = new Map(); } } return m.get(id) || ''; }; })();
const ownRows = () => { const off = removedStore.blocked(); return ownNames.rowsOf(localIndex().index, baniLatin).filter((r) => !off.has(`local:${r.id}`)).map((r) => (r.by ? { ...r, by: rename.nameOf('', r.by) } : r)); };
async function ownRecordingsRoute(req, res, parts, url) {
  if (req.method === 'GET' && !parts[3]) {
    const q = (k) => url.searchParams.get(k) || '';
    const page = ownNames.page(ownRows(), { kind: q('kind'), by: q('by'), q: q('q').slice(0, 200), offset: q('offset'), limit: q('limit') });
    return send(res, 200, { ...page, featureOn: !!localIndex().at, items: page.items.map((x) => ({ ...x, audio: kirtanLocal.audioPath(x.id) })) }, { 'Cache-Control': 'no-store' });
  }
  if (req.method !== 'POST' || parts[3] !== 'name' || parts[4]) return send(res, 404, { error: 'not found' });
  try { return send(res, 200, { done: ownNamesStore.rename(ownRows(), await body(req)) }); } catch (e) {
    if (!e.status) throw e;
    return send(res, e.status, { error: e.message, field: e.field });
  }
}

// Delete, Restore and Delete forever for the Kirtan library (backend/kirtanremoved.js), behind the admin sign-in.
//   GET  /api/admin/kirtan-removed?q=&offset=&limit=
//   POST /api/admin/kirtan-removed/delete|restore|forever { ids, confirm } (confirm: the count, above 500)
//   POST /api/admin/kirtan-removed/hide { ids }  Hide for many recorded tracks at once (feat_admin_parity)
//   restore also takes { all: true }.
async function kirtanRemovedRoute(req, res, parts, url) {
  const action = parts[3] || '';
  if (!action && req.method === 'GET') {
    const q = String(url.searchParams.get('q') || '').trim().slice(0, 200);
    const all = removedStore.list();
    const hits = q ? filterRows(all, q, (r) => `${r.title} ${r.ragi}`) : all;
    const offset = Math.max(0, parseInt(url.searchParams.get('offset'), 10) || 0);
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit'), 10) || 50));
    return send(res, 200, { count: all.length, total: hits.length, offset, limit, items: hits.slice(offset, offset + limit) }, { 'Cache-Control': 'no-store' });
  }
  if (parts[4] || req.method !== 'POST' || !['delete', 'hide', 'restore', 'forever'].includes(action)) return send(res, 404, { error: 'not found' });
  try {
    const b = await body(req);
    if (action === 'restore' && b.all === true) return send(res, 200, { done: removedStore.restore(removedStore.list().map((r) => r.id)) });
    const ids = kirtanRemoved.requestIds(b, { needsNumber: action === 'delete' || action === 'forever' });
    if (action === 'restore') return send(res, 200, { done: removedStore.restore(ids) });
    if (action === 'forever') return send(res, 200, { done: removedStore.forever(ids, dropKirtanRows) });
    const want = new Set(ids);
    if (action === 'hide') {
      if (loadConfig().feat_admin_parity !== 'on') return send(res, 404, { error: 'Switch on Admin parity in App settings to hide tracks.' });
      const tracks = kirtanAdminEntries(false).filter((e) => e.from === 'library' && want.has(e.id));
      if (tracks.length) saveLibrarySetting(...tracks.map((e) => ({ kind: 'track', name: e.trackId, value: false })));
      return send(res, 200, { done: tracks.length });
    }
    const listed = [...kirtanEntries({ withLibrary: true, allRows: true }), ...kirtanAdminEntries(true), ...ownNames.asEntries(ownRows())];
    return send(res, 200, { done: removedStore.remove([...new Map(listed.filter((e) => want.has(e.id)).map((e) => [e.id, e])).values()]) });
  } catch (e) {
    if (!e.status) throw e;
    return send(res, e.status, { error: e.message, field: e.field });
  }
}
// Delete forever for Portals: the rows leave kirtan.json, and the file as it was is kept beside it.
function dropKirtanRows(rowIds) {
  if (!rowIds.length) return;
  const drop = new Set(rowIds), rows = load('kirtan');
  fs.copyFileSync(file('kirtan'), file('kirtan') + '.bak');
  save('kirtan', rows.filter((r) => !drop.has(String(r.id))));
}

// Ragi names (backend/raginames.js): Move to ragi, Merge ragi names and Check ragi names, behind the admin sign-in.
//   GET  /api/admin/kirtan-ragis            every name with its track count, the merges and the moves
//   GET  /api/admin/kirtan-ragis/check      ragi values that are not a person, with a suggestion where the source gives one
//   POST /api/admin/kirtan-ragis/move { ids, name } or { items: [{ ids, name }] }   undo { hid? }
//   POST /api/admin/kirtan-ragis/merge { names, canonical }   unmerge { canonical, alias? }   leave { key }
// Source page credits gathered by scripts/ragis/not-a-name.cjs (the server never fetches).
const pageCredits = (() => { try { return require('./ragi-page-credits.json'); } catch { return { pages: {}, batch: '', items: [] }; } })();
// entry id -> stored name, for every entry a move may change.
function ragiBases() {
  const index = library();
  return new Map([
    ...(index ? index.ragiNames().map((x) => [`library:${x.id}`, x.base]) : []),
    ...load('kirtan').map((r) => [`list:${r.id}`, String(r.artist || '').trim()]),
    ...localIndex().index.items.map((x) => [`local:${x.id}`, x.ragi]),
  ]);
}
// Every listed entry of the Kirtan library and the SikhLive Library: { id, title, ragi, page, album }.
function ragiEntries() {
  const index = library();
  return [
    ...(index ? index.everyTrack().map((t) => ({ id: `library:${t.id}`, title: t.title, ragi: t.artist, page: t.page || '', album: t.album || '' })) : []),
    ...listedKirtan().filter((r) => !kirtanLib.isLiveFeed(r)).map((r) => ({ id: `list:${r.id}`, title: String(r.title || ''), ragi: String(r.artist || '').trim(), page: String(r.url || ''), album: '' })),
  ];
}
async function kirtanRagisRoute(req, res, parts) {
  const action = parts[3] || '';
  const reply = (obj) => send(res, 200, obj, { 'Cache-Control': 'no-store' });
  try {
    if (parts[4]) return send(res, 404, { error: 'not found' });
    if (req.method === 'GET' && !action) {
      const count = new Map();
      for (const e of ragiEntries()) if (e.ragi) count.set(e.ragi, (count.get(e.ragi) || 0) + 1);
      const { merges, history } = ragiStore.data();
      return reply({
        names: [...count].map(([name, n]) => ({ name, count: n })).sort((a, b) => a.name.localeCompare(b.name)),
        merges: Object.entries(merges).map(([canonical, aliases]) => ({ canonical, aliases })),
        history: history.map((h) => ({ hid: h.hid, at: h.at, kind: h.kind, undone: !!h.undone, count: h.changes.length,
          from: [...new Set(h.changes.map((c) => c.from))].slice(0, 5), to: [...new Set(h.changes.map((c) => c.to))].slice(0, 5) })),
      });
    }
    if (req.method === 'GET' && action === 'check') {
      return reply({ rows: ragiNames.scan(ragiEntries(), { pageCredits: pageCredits.pages, leave: ragiStore.data().leave, canon: ragiStore.canon }) });
    }
    if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
    const b = await body(req, 2_000_000);
    if (action === 'move') {
      const items = Array.isArray(b.items) ? b.items : [{ ids: b.ids, name: b.name }];
      if (!items.length || items.length > 2000) return send(res, 400, { error: 'items must be 1 to 2000', field: 'items' });
      return reply(ragiStore.move(items.map((x) => ({ ids: kirtanRemoved.requestIds(x, { needsNumber: false }), name: x && x.name })), ragiBases()));
    }
    if (action === 'undo') return reply(ragiStore.undo(typeof b.hid === 'string' ? b.hid : ''));
    if (action === 'merge') { ragiStore.merge(b.names, b.canonical); return reply({ ok: true }); }
    if (action === 'unmerge') { ragiStore.unmerge(String(b.canonical || ''), typeof b.alias === 'string' ? b.alias : ''); return reply({ ok: true }); }
    if (action === 'leave') { ragiStore.leave(b.key); return reply({ ok: true }); }
    return send(res, 404, { error: 'not found' });
  } catch (e) {
    if (!e.status) throw e;
    return send(res, e.status, { error: e.message, field: e.field });
  }
}

// Karaoke in the Kirtan library: track id -> 'A' | 'B' for every Library track whose kirtan line timings file in
// DATA_DIR/wordsync (the files deploy-kirtan.cjs copies) is graded A or B and deployable, and not hidden in the
// dashboard: exactly the tracks GET /api/library/track/:id/lines serves, so the badge never promises lines the app
// cannot show. Each file is read once and kept until it changes (timingsFile).
// Sing Kirtan (feat_sing_guide): the tracks whose tune guide the app may load, by the same file rules as GET
// /api/library/track/:id/pitch (a checked file marked usable). The list marks only karaoke entries with it, and those
// already passed the line rules, so a "Tune guide" badge never opens a card without the guide.
// Worked out at most every 30 seconds (a deploy shows within half a minute), not on every list request.
let tuneIdsCache = { at: 0, ids: new Set() };
const TUNE_IDS_MS = 30 * 1000;
// Music only (feat_sing_backing): the tracks with a music-only file, at most every 30 seconds too.
let backingIdsCache = { at: 0, ids: new Set() };
function backingIds() {
  if (loadConfig().feat_sing_backing !== 'on') return new Set();
  if (Date.now() - backingIdsCache.at < TUNE_IDS_MS) return backingIdsCache.ids;
  const out = new Set();
  let names = [];
  try { names = fs.readdirSync(backingDir); } catch { names = []; }
  for (const n of names) { const m = /^([0-9a-f]{12})\.m4a$/.exec(n); if (m) out.add(m[1]); }
  backingIdsCache = { at: Date.now(), ids: out };
  return out;
}
function tuneIds() {
  if (loadConfig().feat_sing_guide !== 'on') return new Set();
  if (Date.now() - tuneIdsCache.at < TUNE_IDS_MS) return tuneIdsCache.ids;
  const out = new Set();
  let names = [];
  try { names = fs.readdirSync(pitchDir); } catch { names = []; }
  for (const n of names) {
    const m = /^([0-9a-f]{12})\.json$/.exec(n);
    if (m && singPitch.servablePitch(trackPitch(m[1]))) out.add(m[1]);
  }
  tuneIdsCache = { at: Date.now(), ids: out };
  return out;
}
function karaokeGrades() {
  const out = new Map(), now = linesNow();
  const add = (id) => { const k = linesOf(id, now); if (k) out.set(id, k.grade); };
  wordsFiles().forEach(add);
  // A Library track that plays our exact copy, when only the copy has been timed.
  for (const it of now.copies.items) if (it.swap && out.has(it.id) && !out.has(it.swap.slice(8))) add(it.swap.slice(8));
  return out;
}

// Save my progress online (backend/accounts.js): optional accounts that carry learning progress to a new phone.
const accountsApi = accounts.routes({ dataDir: DATA_DIR, send, body, config: loadConfig, clientIp });
// Points, streak and leaderboard (backend/pointsapi.js, feat_points): worked out here from events, never from a number the app sends.
const pointsApi = pointsApiMod.routes({ dataDir: DATA_DIR, send, body, config: loadConfig, who: accountsApi.who, clientIp, changes });
accountsApi.hooks.exportData = pointsApi.exportFor;
accountsApi.hooks.onDelete = pointsApi.deleteFor;

// TV app (backend/tvsync.js): Send to TV copies kept under a TV code for 30 days.
// TV_WEB_DIR: a folder made by tv/scripts/copy-app.js (hashed JS and CSS, the backend address); else tv/app as it is.
const tvPage = tvGate.create({ dir: process.env.TV_WEB_DIR || path.join(__dirname, '..', 'tv', 'app') });
const tvApi = tvsync.routes({ dataDir: DATA_DIR, send, body, clientIp, keepMs: process.env.TV_KEEP_MS });

// Send feedback (backend/feedback.js): messages from the app, kept in DATA_DIR/feedback.json for the Feedback inbox.
const feedbackApi = feedback.routes({ dataDir: DATA_DIR, send, body, clientIp, config: loadConfig, changes });

// Kirat (backend/kirat.js): posts for work and livelihood, kept in DATA_DIR/kirat.json. Hidden until approved in the dashboard.
const kiratApi = kirat.routes({ dataDir: DATA_DIR, send, body, clientIp, config: loadConfig, changes });
// Punjabi and Sikh Professionals (backend/professionals.js): a directory kept in DATA_DIR/professionals.json, hidden until approved in the dashboard.
const professionalsApi = professionals.routes({ dataDir: DATA_DIR, send, body, clientIp, config: loadConfig, changes });

// Welcome tour texts (backend/onboarding.js): the dashboard's edits per language, laid over the app's built-in words.
const onboardingApi = onboarding.routes({ dataDir: DATA_DIR, send, body, config: loadConfig, changes });

// Gurmukhi sound (backend/gurmukhisound.js, feat_gurmukhi_sound): the owner's own recordings of letters and words, approved ones only.
const gurmukhiSoundApi = gurmukhiSound.create({ dataDir: DATA_DIR, send, body, config: loadConfig, clientIp });

// Shabad notes for Learn Harmonium (backend/shabadnotes.js, feat_harmonium_shabads): sargam for a few well-known shabads,
// worked out from the tune guides and line timings of Library recordings, to be checked by a teacher in the dashboard.
// Only recordings the app may show (approved, not removed, karaoke not hidden) are used and served.
const karaokeShown = (id) => { const index = library(); return !!(index && index.track(id)) && librarySettings().words[id] !== false; };
const shabadNotesApi = shabadNotes.create({
  dataDir: DATA_DIR, send, body, config: loadConfig, ragaOfAng: kirtanLib.ragaOfAng, allowed: karaokeShown,
  sources: () => {
    const index = library();
    return wordsFiles().map((id) => {
      const kirtan = trackLines(id);
      if (!kirtan || !karaokeShown(id)) return null;
      const t = index.track(id), pitch = trackPitch(id);
      return { id, kirtan, pitch: singPitch.servablePitch(pitch) ? pitch : null, track: { title: t.title, artist: t.artist, url: t.url, credit: t.credit || '' }, m: `${mtimeOf(path.join(wordsDir, id + '.json'))}:${mtimeOf(path.join(pitchDir, id + '.json'))}` };
    }).filter(Boolean);
  },
});

// In-app play failures (backend/listenfail.js, feat_radio): a count per Radio station and Kirtan library row whose
// official stream or embed player failed to play in the app, shown beside the row in the dashboard. Counts only.
// The row a failure names, as the app shows it, or null: { title }. Every list that plays has its own ids.
function playedRow(list, id) {
  if (list === 'radio') return load('radio').find((r) => r.id === id) || null;
  if (list === 'kirtan') { const e = kirtanEntries({ withLibrary: true }).find((x) => x.id === id) || load('kirtan').find((r) => r.id === id); return e ? { title: e.title } : null; }
  if (list === 'library') { const index = library(); return index ? index.track(id) : null; }
  if (list === 'sehaj') { const m = /^mehnga-(\d{3})$/.exec(id); return m && Number(m[1]) >= 1 && Number(m[1]) <= sehaj.TRACKS.length ? { title: `Sehaj Paath, recording ${Number(m[1])}` } : null; }
  if (list === 'hukamnama') return /^(hukamnama|katha):\d{4}-\d{2}-\d{2}$/.test(id) && hukamApi.read(id.split(':')[1]) ? { title: id.replace(':', ' ') } : null;
  if (list === 'amritvela') return avLocal.publicTracks(avLocalDir).find((t) => t.id === id) || null;
  if (list === 'vyakhya') return vyakhyaView().items.find((x) => String(x.id) === id) || null;
  if (list === 'links') for (const n of officialLinks.NAMES) { const r = load(n).find((x) => String(x.id) === id); if (r) return r; }
  return null;
}
// The hourly station check (backend/radiocheck.js): a station that gives a clear no three times in a row is left out of the
// app until it answers. The owner's list is never written. RADIO_CHECK=off stops the timer (Check now still works).
// The Gurdwara finder's kept areas (backend/gurdwarafind.js). GURDWARA_WARM=off stops reading the common cities ahead.
const gurdwaraFind = require('./gurdwarafind');
const gurdwaraFindApi = gurdwaraFind.routes({ dataDir: DATA_DIR, send, sendCached, clientIp, config: loadConfig, sources: gurdwaraFind.sourcesFrom(process.env),
  moreCities: () => load('city_gurdwaras').filter((r) => r.active !== 'no').map((r) => r.city), log: (m) => console.warn(m) });
if (process.env.GURDWARA_WARM !== 'off') gurdwaraFindApi.finder.warm(gurdwaraFind.WARM_FIRST_MS);
const radioCheckApi = radioCheck.create({ dataDir: DATA_DIR, rows: () => load('radio'), isShown: listen.isShown, isOn: () => { const c = loadConfig(); return c.feat_radio === 'on' || c.feat_listen === 'on'; }, send, body });
if (process.env.RADIO_CHECK !== 'off') radioCheckApi.start();
const listenFailApi = listenfail.routes({ hiddenStations: radioCheckApi.hiddenIds, dataDir: DATA_DIR, send, body, clientIp, config: loadConfig, rows: (c) => load(c), isShown: listen.isShown, isHttps: listen.isHttps, sendCached, plays: (list, id) => list !== 'radio' && !!playedRow(list, id) });
// Broken and missing Library recordings (backend/libraryhealth.js): one link is checked every 20 seconds, headers only.
// LIBRARY_CHECK=off stops the timer (Check again still works).
let healthTracks = { key: '', list: null };
const libraryHealthApi = libraryHealth.create({
  dataDir: DATA_DIR, send, body, reports: () => listenFailApi.counts().library,
  isOn: () => { const c = loadConfig(); return c.feat_library !== 'off' || c.feat_kirtan_library === 'on'; },
  tracks: () => { const index = library(); if (healthTracks.key !== lib.key) healthTracks = { key: lib.key, list: index ? index.everyTrack().map((t) => ({ id: t.id, url: t.url, title: t.title, artist: t.artist, shown: t.shown })) : null }; return healthTracks.list; },
  copies: () => { const c = loadConfig(), l = localIndex(); return { state: c.feat_kirtan_local !== 'on' || c.feat_kirtan_library !== 'on' ? 'off' : l.at ? 'on' : 'none', key: l.at, items: l.index.items.map((x) => ({ id: x.id, title: x.title, artist: x.ragi, file: x.file, disk: kirtanLocal.fileOf(l.index.root, x.file) })) }; },
  own: () => { const i = loadConfig().feat_local_library === 'on' ? privateLibrary() : null; return { state: !i ? 'off' : i.items.length ? 'on' : 'none', key: privateLibCache.at, items: i ? i.items.map((x) => ({ id: x.id, title: x.title, artist: x.ragi, disk: kirtanLocal.fileOf(i.root, x.file) })) : [] }; },
});
if (process.env.LIBRARY_CHECK !== 'off') libraryHealthApi.start();
const appUpdatesApi = appUpdates({ dir: path.join(DATA_DIR, 'app-updates'), send });
const phoneAppApi = phoneApp({ dir: path.join(DATA_DIR, 'phone-app'), send });
const affirmWindowsApi = affirmWindows.routes({ send, on: () => { const c = loadConfig(); return c.feat_affirmations === 'on' && c.feat_affirm_windows === 'on'; } });
const PLAY_LISTS = { radio: 'Radio stations', kirtan: 'Kirtan library', library: 'Library (SikhLive)', sehaj: 'Sehaj Paath', hukamnama: 'Daily Hukamnama and Katha', amritvela: 'Amritvela (local files)', vyakhya: 'Vyakhya', links: 'Katha, videos and other links' };
// The dashboard's first page (M58): what fails to play in every list, recordings that are not on the server at all, and
// what waits for somebody.
function overview() {
  const config = loadConfig(), have = sehaj.available(sehajDir, sehajCorrectedDir, config.feat_sehaj_speed_fix === 'on').length, av = avLocal.readRows(avLocalDir).rows.filter(avLocal.isApproved).length;
  const missing = { sehaj: { of: sehaj.TRACKS.length, gone: sehaj.TRACKS.length - have }, amritvela: { of: av, gone: av - avLocal.publicTracks(avLocalDir).length } };
  const safe = (fn, or) => { try { return fn(); } catch (e) { console.error('overview:', e.message); return or; } };
  return {
    plays: listenfail.summary(listenFailApi.counts(), (l, id) => safe(() => { const r = playedRow(l, id); return r && (r.title || r.name); }, '')).map((x) => ({ ...x, label: PLAY_LISTS[x.list], on: listenfail.isOn(x.list, config), ...(missing[x.list] || { of: 0, gone: 0 }) })),
    waiting: { review: safe(() => review.queue((c) => load(c), config, load('videos_links')).waiting, 0), kirat: kiratApi.counts().pending, reported: kiratApi.counts().reported, feedback: feedbackApi.counts().new, professionals: professionalsApi.counts().pending },
    damaged: damagedIn(DATA_DIR, ['', 'points', 'points/users', 'progress', 'gurmukhi-sound', 'hukamnama']),
    changes: changes.page({ limit: 5, stop: newsApi.wentOut }).items,
  };
}

// Ask Sangat Saathi (backend/ask.js, feat_ask_ai): retrieval from BaniDB and from the lists below, then a short answer
// from the model named in ASK_AI_MODEL, using the server-side key ASK_AI_KEY. Only lists whose feature is on in the app
// are searched, so every citation opens a screen the person can see. A thumbs down goes to the Feedback inbox.
let askBanis = null;
const askApi = ask.routes({
  dataDir: DATA_DIR, send, body, clientIp, config: loadConfig, schema: SCHEMA,
  listsVersion: () => version(),
  lists: () => {
    const c = loadConfig(), on = (f) => c[f] === 'on';
    if (!askBanis) { try { askBanis = JSON.parse(fs.readFileSync(path.join(__dirname, 'search-banis.json'), 'utf8')).banis || []; } catch { askBanis = []; } }
    return {
      sakhis: on('feat_sakhis') ? publicRows('sakhis') : [], gurus: on('feat_gurus') ? publicRows('gurus') : [],
      events: on('feat_calendar') ? publicRows('events') : [], vyakhya: on('feat_vyakhya') ? vyakhyaView().items : [], banis: askBanis,
    };
  },
  addFeedback: (row) => feedbackApi.addInternal(row),
});

// Alerts people asked for (backend/alerts.js): new stories of the papers they chose, and today's Hukamnama. Looked at every minute.
const alertsApi = alerts.create({ dataDir: DATA_DIR, config: loadConfig, send, body, clientIp });
if (!process.env.ALERTS_NO_TICK) alertsApi.start();
// News (backend/news.js, feat_news and feat_news_alerts): reads the papers' feeds every 30 minutes while feat_news is on.
const newsApi = news.routes({ dataDir: DATA_DIR, send, body, clientIp, config: loadConfig, changes, alerts: alertsApi });
// Calendar reminders by Web Push (feat_reminders_fix): checked every 30 seconds while the switch is on.
const remindPush = require('./remindpush').create(DATA_DIR);
if (!process.env.REMIND_PUSH_NO_TICK) remindPush.start(() => loadConfig().feat_reminders_fix === 'on');
// At most 120 changes an hour from one address (a page syncs when a reminder changes and when it opens).
const remindHits = new Map();
function remindRate(ip) {
  const t = Date.now(), list = (remindHits.get(ip) || []).filter((x) => t - x < 3600000);
  if (list.length >= 120) return false;
  list.push(t); remindHits.set(ip, list);
  if (remindHits.size > 5000) remindHits.clear();
  return true;
}

// The app's tree of Granths, banis and Amrit Keertan (backend/structure.js, feat_granths_regroup): the dashboard edits it,
// the app gets the changes with the content. Every bani BaniDB lists and every Amrit Keertan heading, names only.
const readList = (name, key) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, name), 'utf8'))[key] || []; } catch { return []; } };
const treeBanis = readList('search-banis.json', 'banis').map((b) => ({ id: b.id, gurmukhi: b.gurmukhi, translit: b.en, hindi: b.hi }));
const baseTree = structure.defaultTree(treeBanis, readList('keertan-headings.json', 'headings').map((h) => ({ id: h.id, gurmukhi: h.gurmukhi, translit: h.en })));
// More sections (backend/structuremore.js, feat_admin_tree_more): the other screens' entries, as a fourth root. Built from
// the same public rows the app gets, so the dashboard lists exactly what the app lists.
const moreOn = () => { const c = loadConfig(); return c.feat_granths_regroup === 'on' && c.feat_admin_tree_more === 'on'; };
const moreInputs = () => ({ sakhis: publicRows('sakhis'), gurus: publicRows('gurus') });
const tree = structureStore.create(DATA_DIR, {
  base: () => (moreOn() ? structureMore.extend(baseTree, moreInputs()) : baseTree),
  apply: (b, o, op) => (moreOn() ? structureMore.apply(b, o, op) : structure.apply(b, o, op)),
  onChange: bumpVersion,
});
// App words (backend/appwords.js): the owner's own wording of any word of the app; the app gets the changed ones with the content.
// The owner's own work, copied once a day into DATA_DIR/daily-copies (backend/dailycopy.js). DAILY_COPY=off stops the timer.
const dailyCopies = dailyCopy.create(DATA_DIR, { lists: Object.keys(SCHEMA) });
if (process.env.DAILY_COPY !== 'off') dailyCopies.start();
const appWords = appWordsMod.create(DATA_DIR, { onChange: bumpVersion, note: (before, after) => changes.note('words', before, after) });
// What the App structure editor calls an entry, by the word of the app it stands for: it is shown in its own lists there.
function treeNames() {
  if (!regroupOn()) return {};
  const names = part('structure', () => tree.data(), { names: {} }).names || {}, out = {};
  for (const [id, own] of Object.entries(names)) { const n = baseTree.nodes[id]; if (n) out[id.startsWith('bani:') ? id : n.names.en] = own; }
  return out;
}
let recCache = { key: '' };
function treeRecordings() {
  const index = library();
  const key = [lib.key, mtimeOf(ownedFile), mtimeOf(file('bani_audio')), mtimeOf(wordsDir)].join(':');
  if (key !== recCache.key) recCache = { key, value: structureAdmin.recordings({
    baniIds: treeBanis.map((b) => b.id),
    forBani: (id) => (index ? baniTracksFixed(index, id) : []),
    paathRows: () => load('bani_audio'),
    owned: ownedAudio,
    sehaj: require('../src/data/seed/sehaj_mehnga.json').tracks,
    pathTracks: () => (index ? index.everyTrack().filter((t) => t.heading === 'Nitnem and Paths') : []),
  }) };
  return recCache.value;
}
const regroupOn = () => loadConfig().feat_granths_regroup === 'on';

// Admin search (backend/adminsearch.js, feat_admin_search): every list the dashboard edits, searched at once on this
// server. Each list's keys are built once and kept until that list changes (its file, the Library, the Pothi, the inbox).
const adminSearch = adminsearch.createSearch({
  schema: SCHEMA,
  load,
  version: (c) => { try { const st = fs.statSync(file(c)); return `${st.mtimeMs}:${st.size}`; } catch { return 'seed'; } },
  library: () => { const index = library(); return index ? { key: lib.key, tracks: () => index.everyTrack() } : null; },
  pothi: () => pothiApi.listedShabads(),
  feedback: () => feedbackApi.rows(),
  accounts: () => accountsApi.counts(),
  tree: () => (regroupOn() ? structureAdmin.entries(tree.tree(), treeRecordings()) : null),
});

// Daily Hukamnama (backend/dailyhukamnama.js, feat_daily_hukamnama): at 05:30 IST, with retries at 06:00, 06:30,
// 07:00 and 08:00, one request to the SGPC page for the date, Ang and the Hukamnama and Katha audio links, and the text from
// BaniDB, kept per date in DATA_DIR/hukamnama. Nothing is fetched while the switch is off. Audio is never downloaded,
// stored or proxied: the app plays SGPC's own link. HUKAMNAMA_SCHEDULER=off stops the timer (the dashboard still works).
const hukamApi = dailyHukamnama.create({ dataDir: DATA_DIR, config: loadConfig, send, body, log: (m) => console.log(m), textWanted: () => alertsApi.hukamWanted() });
alertsApi.use({ hukam: { on: () => { const c = loadConfig(); return c.feat_hukamnama === 'on' || c.feat_daily_hukamnama === 'on'; }, date: () => hukamApi.ready() } });
if (process.env.HUKAMNAMA_SCHEDULER !== 'off') hukamApi.start();

// ---------- the change log and Undo (backend/changelog.js) ----------
const LOG_LABELS = {
  rows: (c) => (isCollection(c) ? SCHEMA[c].label : c || 'Dashboard'),
  setting: (k) => { const f = CONFIG_FIELDS.find((x) => x.key === k); return f ? f.label.replace(/^Feature:\s*/, '').replace(/\s*\(.*$/, '') : k; },
  field: (c, k) => { const f = isCollection(c) && SCHEMA[c].fields.find((x) => x.key === k); return f ? f.label.replace(/\s*\(.*$/, '') : k; },
};
// Writes one line when the change went through, before the answer leaves, and names it in X-Change (X-Undo: 1 when it
// can be undone), so the dashboard can offer Undo at once.
function writeDownWhenDone(req, res, parts, by) {
  const write = res.writeHead; let done = false;
  res.writeHead = function writeHead(code, ...rest) {
    if (!done && code < 400) {
      done = true;
      try {
        const steps = changes.steps(), nothing = steps.length === 0 && (parts[2] === 'config' || parts[2] === 'review-queue' || (isCollection(parts[2]) && !changes.said().what));
        if (!nothing) {
          const said = changes.said(), area = res.logArea || changelog.areaFor(parts), ownArea = ['points', 'kirat', 'professionals', 'news', 'feedback', 'onboarding', 'import', 'paste'].includes(area);
          const x = changes.add({ by, what: res.logAs || said.what || changelog.describe({ method: req.method, parts, body: req.given, steps, labels: LOG_LABELS }), undo: steps, undoes: res.undoes,
            area, item: res.logItem || said.item || changelog.itemFor(parts), final: said.final || (ownArea && !steps.length ? changelog.NOTHING : ''), warn: said.warn });
          res.setHeader('X-Change', x.id); if (changes.canUndo(x)) res.setHeader('X-Undo', '1');
        }
      } catch (e) { console.error('The change log could not be written:', e.message); }
    }
    return write.call(this, code, ...rest);
  };
}
// Every document Undo can put back: how it is read now, and how it is saved (with every check and version it needs).
// Points, Kirat, news, feedback and the welcome texts look after their own (undoDoc in each file). Besides read and save
// such a document may have refuse(steps): why not, asked first; trim(steps): the steps that still matter; and
// check(v, steps): why the result does not fit any more.
function undoDoc(doc) {
  const own = { points: pointsApi, kirat: kiratApi, professionals: professionalsApi, news: newsApi, feedback: feedbackApi, onboarding: onboardingApi }[doc.split(':')[0]];
  if (own) return own.undoDoc(doc);
  if (doc.startsWith('list:') && isCollection(doc.slice(5))) { const c = doc.slice(5); return { read: () => load(c), save: (v) => save(c, v) }; }
  return { config: { read: loadConfig, save: saveConfig }, hidden: { read: hiddenRows, save: saveHiddenRows }, titles: { read: titleMap, save: saveTitleMap }, words: { read: appWords.read, save: appWords.save }, credits: { read: libraryCredits, save: saveLibraryCredits }, owned: { read: ownedAudio, save: saveOwnedAudio },
    library: { read: librarySettings, save: (v) => { changes.note('library', librarySettings(), v); writeAtomic(libSettingsFile, JSON.stringify(v, null, 2)); } } }[doc] || null;
}
// GET /api/admin/changes?q=&who=&area=&item=&offset=&limit=     POST /api/admin/changes/undo { id }
function changesRoute(req, res, parts, url, by) {
  if (req.method === 'GET' && !parts[3]) {
    const n = (k, d, max) => { const v = Number(url.searchParams.get(k)); return Number.isInteger(v) && v >= 0 ? Math.min(v, max) : d; };
    const p = changes.page({ q: (url.searchParams.get('q') || '').slice(0, 100), who: (url.searchParams.get('who') || '').slice(0, 40), area: (url.searchParams.get('area') || '').slice(0, 40), item: (url.searchParams.get('item') || '').slice(0, 60), stop: newsApi.wentOut, offset: n('offset', 0, 1e6), limit: n('limit', 50, 200) || 50 });
    return send(res, 200, p, { 'Cache-Control': 'no-store' });
  }
  if (req.method !== 'POST' || parts[3] !== 'undo' || parts[4]) return send(res, 404, { error: 'not found' });
  return body(req, 1000).then((b) => {
    const x = changes.get(String(b.id || ''));
    if (!x) return send(res, 404, { error: 'That change is not in the list any more.' });
    if (!by.owner && x.by.id !== by.id) return send(res, 403, { error: 'You can undo your own changes. The owner can undo any.' });
    if (x.undone) return send(res, 409, { error: 'That was undone already.' });
    if (!by.owner && helpersMod.OWNER_ONLY.has(x.area)) return send(res, 403, { error: 'Only the owner can do this.' });
    if (!x.undo) return send(res, 409, { error: x.why });
    const next = [];
    for (const { doc, steps: all, extra } of [...x.undo].reverse()) {
      const d = undoDoc(doc), steps = d && d.trim ? d.trim(all) : all, why = d && d.refuse && d.refuse(steps); if (why) return send(res, 409, { error: why });
      const earlier = next.find((y) => y.doc === doc), v = d && changelog.revert(earlier ? earlier.v : d.read(), steps);
      if (!v) return send(res, 409, { error: 'It was changed again since, so nothing was undone. Please change it by hand.' });
      const not = d.check && d.check(v, steps); if (not) return send(res, 409, { error: not });
      if (earlier) Object.assign(earlier, { v, steps: [...earlier.steps, ...steps], extra: earlier.extra || extra }); else next.push({ doc, d, v, steps, extra });
    }
    // A row that comes back must still fit the list as it is now: somebody may have used its code again since.
    for (const { doc, d, v } of next) {
      const c = doc.startsWith('list:') ? doc.slice(5) : '', k = c && SCHEMA[c].unique;
      const twice = (rows) => rows.length - new Set(rows.map((r) => r[k])).size;
      if (k && twice(v) > twice(d.read())) return send(res, 409, { error: `Another item of this list uses the same "${SCHEMA[c].fields.find((f) => f.key === k).label}" now, so nothing was undone. Please change it by hand.` });
    }
    return changes.run({ by }, () => {
      res.logAs = `Undid: ${x.what}`; res.undoes = x.id; res.logArea = x.area; res.logItem = x.item; writeDownWhenDone(req, res, parts, by);
      for (const { d, v, steps, extra } of next) d.save(v, steps, extra);
      return send(res, 200, { ok: true, what: x.what });
    });
  });
}
// GET /api/admin/helpers   POST { name, password }   PUT /:id { name?, password?, on? }   DELETE /:id   (owner only)
async function helpersRoute(req, res, parts) {
  const done = (h, what, code = 200) => { if (!h) return send(res, 404, { error: 'That helper is not there any more.' }); res.logAs = `Helpers: "${h.name}" ${what}`; return send(res, code, { helpers: helpers.list() }, { 'Cache-Control': 'no-store' }); };
  if (req.method === 'GET' && !parts[3]) return send(res, 200, { helpers: helpers.list(), min: helpersMod.PW_MIN }, { 'Cache-Control': 'no-store' });
  if (req.method === 'POST' && !parts[3]) return done(await helpers.add(await body(req, 5000)), 'added', 201);
  if (req.method === 'PUT' && parts[3] && !parts[4]) { const b = await body(req, 5000); return done(await helpers.change(parts[3], b), [b.password ? 'got a new password' : '', b.on === false ? 'switched off' : b.on === true ? 'switched on' : '', b.name !== undefined ? 'renamed' : ''].filter(Boolean).join(', ') || 'saved'); }
  if (req.method === 'DELETE' && parts[3] && !parts[4]) return done(helpers.remove(parts[3]), 'removed');
  return send(res, 404, { error: 'not found' });
}

// Everything under /api/admin once the person is signed in. by: { id, name, owner }.
async function adminRoute(req, res, parts, url, by) {
      if (parts[2] === 'me' && req.method === 'GET') return send(res, 200, { id: by.id, name: by.name, owner: by.owner }, { 'Cache-Control': 'no-store' });
      if (parts[2] === 'overview' && req.method === 'GET') return send(res, 200, overview(), { 'Cache-Control': 'no-store' });
      if (parts[2] === 'changes') return await changesRoute(req, res, parts, url, by);
      if (parts[2] === 'helpers') return await helpersRoute(req, res, parts);
      // The daily copy (backend/dailycopy.js), the owner only: GET (what is kept), POST (make one now), GET /<day> (the .zip).
      if (parts[2] === 'daily-copy' && !parts[4]) {
        if (req.method === 'GET' && parts[3]) {
          const file = dailyCopies.file(parts[3]); if (!file) return send(res, 404, { error: 'That copy is not kept any more.' });
          const data = fs.readFileSync(file);
          res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': data.length, 'Content-Disposition': `attachment; filename="sangat-saathi-copy-${parts[3]}.zip"`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
          return res.end(data);
        }
        if (parts[3] || !['GET', 'POST'].includes(req.method)) return send(res, 404, { error: 'not found' });
        const made = req.method === 'POST' ? dailyCopies.make().made : undefined;
        return send(res, 200, { ...dailyCopies.view(), ...(made === undefined ? {} : { made }) }, { 'Cache-Control': 'no-store' });
      }
      // The owner's private local library (feat_local_library, docs/LOCAL-LIBRARY.md): the list by ragi, and one file's audio.
      //   GET /api/admin/local-library                  -> { total, unknown, ragis: [{ name, count, items: [{ id, title, ragi, bytes, audio }] }] }
      //   GET|HEAD /api/admin/local-library/audio/<id>  -> the file, with byte ranges. Only the owner; there is no public address.
      if (parts[2] === 'local-library') {
        if (loadConfig().feat_local_library !== 'on') return send(res, 404, { error: 'The private local library is turned off' }, { 'Cache-Control': 'no-store' });
        if (parts.length === 3 && req.method === 'GET') return send(res, 200, localLibrary.view(privateLibrary()), { 'Cache-Control': 'no-store' });
        //   GET /api/admin/local-library/paath             -> { total, unknown, banis: [{ baniId, name, count, reciters: [{ name, count, items }] }] } (his Nitnem and paath, by bani and reciter)
        if (parts[3] === 'paath' && parts.length === 4 && req.method === 'GET') return send(res, 200, localLibrary.paathView(privateLibrary()), { 'Cache-Control': 'no-store' });
        if (parts[3] === 'audio' && parts.length === 5 && (req.method === 'GET' || req.method === 'HEAD')) return localLibrary.serve(req, res, privateLibrary(), parts[4]);
        return send(res, 404, { error: 'not found' }, { 'Cache-Control': 'no-store' });
      }
      // Amritvela local recordings: the owner approves ONE file at a time, typing the licence note and where the proof is kept.
      //   GET  /api/admin/amritvela-local
      //   POST /api/admin/amritvela-local { file, action: approve | unapprove, licenceNote, proof }
      if (parts[2] === 'amritvela-local' && !parts[3]) {
        if (req.method === 'POST') {
          const b = await body(req);
          const r = avLocal.setApproval(avLocalDir, b.file, b.action, b.licenceNote, b.proof);
          if (!r.ok) return send(res, r.code, { error: r.error, field: r.field });
        } else if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
        return send(res, 200, { rows: avLocal.adminRows(avLocalDir), folder: path.basename(avLocalDir), on: loadConfig().feat_amritvela_local === 'on' }, { 'Cache-Control': 'no-store' });
      }
      if (parts[2] === 'logout-all' && req.method === 'POST') { rotateSecret(); return send(res, 200, { ok: true }); }
      if (parts[2] === 'schema') return send(res, 200, { collections: SCHEMA, configFields: CONFIG_FIELDS, mvpOn: MVP_ON, orderable: ORDERABLE, collectionFeature: COLLECTION_FEATURE, hideable: rowHide.HIDEABLE });
      if (parts[2] === 'stats') return send(res, 200, { version: version(), counts: Object.fromEntries(Object.keys(SCHEMA).map((c) => [c, load(c).length])), library: library() ? library().count : 0, kirtanLibrary: (() => { try { return kirtanEntries({ withLibrary: true }).length; } catch { return null; } })(), accounts: accountsApi.counts().accounts, feedbackNew: feedbackApi.counts().new, kiratPending: kiratApi.counts().pending, kiratReported: kiratApi.counts().reported, professionalsPending: professionalsApi.counts().pending, calendarEnds: calendarDates.datesEnd(load('events')), config: loadConfig() });
      // Feature check (job 71): the dashboard tests a public address through the server (backend/adminprobe.js).
      if (parts[2] === 'probe' && req.method === 'POST') {
        const { url: target = '' } = await body(req);
        if (!adminProbe.valid(target)) return send(res, 400, { error: 'Only public /api/ addresses can be tested' });
        return send(res, 200, await adminProbe.probe(PORT, target));
      }
      if (parts[2] === 'accounts' && req.method === 'GET') return send(res, 200, accountsApi.counts());
      if (parts[2] === 'tv-codes') return await tvApi.adminRoute(req, res, parts);
      if (parts[2] === 'feedback') return await feedbackApi.adminRoute(req, res, parts, url);
      if (parts[2] === 'kirat') return await kiratApi.adminRoute(req, res, parts, url);
      if (parts[2] === 'professionals') return await professionalsApi.adminRoute(req, res, parts, url);
      if (parts[2] === 'points') return await pointsApi.adminRoute(req, res, parts, url);
      if (parts[2] === 'onboarding') return await onboardingApi.adminRoute(req, res, parts);
      if (parts[2] === 'gurmukhi-sound') return await gurmukhiSoundApi.adminRoute(req, res, parts);
      if (parts[2] === 'harmonium-shabads') return await shabadNotesApi.adminRoute(req, res, parts);
      if (parts[2] === 'gurdwara-search') return gurdwaraFindApi.adminRoute(req, res, parts);
      if (parts[2] === 'radio-check') return await radioCheckApi.adminRoute(req, res, parts);
      // Which app file and which updates the phones are given (Overview, backend/adminhealth.js). Read only.
      if (req.method === 'GET' && parts[2] === 'phone-app' && parts.length === 3) return send(res, 200, { file: phoneApp.given(path.join(DATA_DIR, 'phone-app')), updates: appUpdates.given(path.join(DATA_DIR, 'app-updates')) }, { 'Cache-Control': 'no-store' });
      if (parts[2] === 'library-health') return await libraryHealthApi.adminRoute(req, res, parts, url, by);
      if (parts[2] === 'listen-failures') return await listenFailApi.adminRoute(req, res, parts);
      if (parts[2] === 'ask') return await askApi.adminRoute(req, res, parts);
      if (parts[2] === 'hukamnama') return await hukamApi.adminRoute(req, res, parts);
      if (parts[2] === 'news') return await newsApi.adminRoute(req, res, parts);
      if (parts[2] === 'alerts') return await alertsApi.adminRoute(req, res, parts);
      // Kirtan library by raga and ragi, for the dashboard: what the app would list (shown list rows and every shown
      // Library kirtan track, even while feat_library is off), counts per raga and per ragi, the live feeds still in the
      // list (they are left out of the app), and each entry's own row for Play and Preview.
      //   GET /api/admin/kirtan-library?raga=&ragi=&q=&from=&offset=&limit=
      if (parts[2] === 'own-recordings') return await ownRecordingsRoute(req, res, parts, url);
      if (parts[2] === 'kirtan-removed') return await kirtanRemovedRoute(req, res, parts, url);
      if (parts[2] === 'kirtan-ragis') return await kirtanRagisRoute(req, res, parts);
      // ids=1: every id the filters match (Select all N results), with the first titles for the confirm box.
      if (parts[2] === 'kirtan-library' && parts[3] === 'ids' && !parts[4] && req.method === 'GET') {
        const q = kirtanLib.parseQuery(url.searchParams);
        if (q.error) return send(res, 400, { error: q.error, field: q.field });
        const all = kirtanAdminEntries(url.searchParams.get('hidden') === '1');
        const items = kirtanLib.query(all, { ...q.opts, offset: 0, limit: all.length || 1, maxLimit: all.length || 1 }).items;
        return send(res, 200, { items: items.map((e) => ({ id: e.id, title: e.title, ragi: e.ragi })) }, { 'Cache-Control': 'no-store' });
      }
      if (parts[2] === 'kirtan-library' && !parts[3] && req.method === 'GET') {
        const q = kirtanLib.parseQuery(url.searchParams);
        if (q.error) return send(res, 400, { error: q.error, field: q.field });
        const entries = kirtanAdminEntries(false);
        // hidden=1: the Library kirtan tracks hidden one by one (feat_admin_parity), searched the same way.
        const hidden = kirtanAdminEntries(true);
        const page = kirtanLib.query(url.searchParams.get('hidden') === '1' ? hidden : entries, q.opts);
        const rows = listedKirtan();
        const config = loadConfig();
        return send(res, 200, {
          ...kirtanLib.counts(entries), total: page.total, offset: page.offset, limit: page.limit,
          items: page.items.map((e) => ({ ...kirtanLib.publicEntry(e), row: e.row })),
          from: { list: entries.filter((e) => e.from === 'list').length, library: entries.filter((e) => e.from === 'library').length, local: entries.filter((e) => e.from === 'local').length },
          via: entries.reduce((m, e) => { m[e.via || 'none'] = (m[e.via || 'none'] || 0) + 1; return m; }, {}),
          live: rows.filter(kirtanLib.isLiveFeed).map((r) => ({ id: r.id, title: r.title, url: r.url })),
          notShown: rows.filter((r) => !listen.isShown(r)).length, hiddenTracks: hidden.length, removedTracks: removedStore.list().length, ownOthers: ownRows().length, canUndo: ragiStore.data().history.some((h) => !h.undone),
          portals: kirtanLib.portals(entries).map((e) => ({ ...kirtanLib.publicEntry(e), row: e.row })),
          featureOn: config.feat_kirtan_library === 'on', libraryOn: config.feat_library === 'on', labels: kirtanLib.LABELS, unknown: kirtanLib.UNKNOWN,
        });
      }
      if (parts[2] === 'library' && !parts[3]) {
        // PUT body: { kind: 'heading' | 'artist', name, value: true | false | null }, { kind: 'licence', name: <Credit>, value: note }
        // or { kind: 'words', name: <track id>, value: false (hide its word timings) | null (show) }
        if (req.method === 'PUT') {
          const change = await body(req);
          // Hiding one track is part of Admin parity; showing it again always works.
          if (change.kind === 'track' && change.value === false && loadConfig().feat_admin_parity !== 'on') return send(res, 404, { error: 'Switch on Admin parity in App settings to hide one track.' });
          saveLibrarySetting(change);
        }
        const index = library();
        return send(res, 200, { error: lib.error, ...(index ? index.admin() : { count: 0, shown: 0, importedAt: '', settings: librarySettings(), headings: [], artists: [], sources: [] }), words: wordsAdmin() });
      }
      // App structure (feat_granths_regroup): the same tree the app shows, with the owner's changes, its search and parity.
      //   GET /api/admin/structure                    POST /api/admin/structure { op, ... } (backend/structure.js apply)
      //   GET /api/admin/structure/search?q=          GET /api/admin/structure/parity?live=1
      if (parts[2] === 'structure') {
        if (!regroupOn()) return send(res, 404, { error: 'Switch on Granths regroup in App settings first.' });
        const noStore = { 'Cache-Control': 'no-store' };
        const view = () => {
          const t = tree.tree(), recs = treeRecordings();
          for (const n of Object.values(t.nodes)) { n.title = structureAdmin.titleOf(t, n); n.recordings = (recs.byNode.get(n.id) || []).length; }
          return { roots: t.roots, nodes: t.nodes, history: tree.history(), more: moreOn() };
        };
        if (req.method === 'GET' && !parts[3]) return send(res, 200, view(), noStore);
        if (req.method === 'POST' && !parts[3]) {
          let what;
          try { what = tree.change(await body(req)); } catch (e) { return send(res, 400, { error: e.message }); }
          return send(res, 200, { ...view(), what }, noStore);
        }
        if (req.method === 'GET' && parts[3] === 'search' && !parts[4]) return send(res, 200, structureAdmin.search(tree.tree(), treeRecordings(), url.searchParams.get('q')), noStore);
        if (req.method === 'GET' && parts[3] === 'parity' && !parts[4]) {
          const asked = url.searchParams.get('live') === '1';
          const { live, liveError } = asked ? await structureAdmin.liveBaniIds() : { live: null, liveError: '' };
          const t = tree.tree();
          const differences = structureAdmin.parity(baseTree, t, treeBanis.map((b) => b.id), treeRecordings(), live);
          let headingError = '';
          // More sections (feat_admin_tree_more): every entry of the other screens, and the Amrit Keertan headings BaniDB lists.
          if (moreOn()) {
            const c = loadConfig(), off = (k) => c[k] !== 'on';
            differences.push(...structureMore.parity(t, moreInputs(), tree.data(), { sources: off('feat_sources'), sakhis: off('feat_sakhis'), gurus: off('feat_gurus'), learn: off('feat_games') && off('feat_gurmukhi') }));
            if (asked) { const h = await structureMore.liveHeadingIds(); headingError = h.headingError; if (h.liveHeadings) differences.push(...structureMore.headingParity(t, h.liveHeadings)); }
          }
          return send(res, 200, { differences, checkedLive: !!live, liveError: [liveError, headingError].filter(Boolean).join(' '), more: moreOn() }, noStore);
        }
        // The shabads BaniDB lists under one Amrit Keertan heading, read-only, asked only when the owner presses the button.
        //   GET /api/admin/structure/keertan?h=<heading id> (feat_admin_tree_more)
        if (req.method === 'GET' && parts[3] === 'keertan' && !parts[4]) {
          if (!moreOn()) return send(res, 404, { error: 'Switch on More sections in the App structure editor in App settings first.' });
          const h = Number(url.searchParams.get('h'));
          if (!Number.isInteger(h) || !tree.tree().nodes[`k:${h}`]) return send(res, 400, { error: 'Choose an Amrit Keertan heading' });
          try { return send(res, 200, { heading: h, shabads: await structureMore.keertanShabads(h) }, noStore); } catch (e) { return send(res, 502, { error: `Could not ask BaniDB: ${e.message}` }); }
        }
        return send(res, 404, { error: 'not found' });
      }
      // Bani audio gaps (feat_bani_audio_fix): which banis have audio, and the recordings the owner attaches.
      //   GET /api/admin/bani-audio -> { rows, gaps }   PUT { action: 'save', row } | { action: 'remove', id }
      if (parts[2] === 'bani-audio' && !parts[3]) {
        if (loadConfig().feat_bani_audio_fix !== 'on') return send(res, 404, { error: 'Switch on Bani audio fix in App settings first.' });
        if (req.method === 'PUT') {
          const b = await body(req);
          const rows = ownedAudio();
          if (b.action === 'remove') saveOwnedAudio(rows.filter((r) => r.id !== String(b.id || '')));
          else if (b.action === 'save') {
            if (rows.length >= baniaudio.MAX_OWNED && !rows.some((r) => r.id === (b.row && b.row.id))) return send(res, 400, { error: 'Too many attached recordings' });
            const prev = rows.find((r) => b.row && r.id === b.row.id);
            const row = baniaudio.cleanOwned(b.row, prev);
            saveOwnedAudio([...rows.filter((r) => r.id !== row.id), row]);
          } else return send(res, 400, { error: 'action must be save or remove', field: 'action' });
        } else if (req.method !== 'GET') return send(res, 404, { error: 'not found' });
        return send(res, 200, { rows: ownedAudio(), gaps: baniGaps() }, { 'Cache-Control': 'no-store' });
      }
      // Hide / Show one row of a list with no hide of its own (backend/rowhide.js).
      //   GET /api/admin/hidden -> { collection: [ids] }     PUT /api/admin/hidden { collection, id, hidden: true | false }
      if (parts[2] === 'hidden' && !parts[3]) {
        if (req.method === 'PUT') {
          const b = await body(req);
          if (b.hidden === true && loadConfig().feat_admin_parity !== 'on') return send(res, 404, { error: 'Switch on Admin parity in App settings to hide rows.' });
          saveHiddenRows(rowHide.set(hiddenRows(), String(b.collection || ''), b.id, b.hidden === true));
        } else if (req.method !== 'GET') return send(res, 404, { error: 'not found' });
        return send(res, 200, hiddenRows(), { 'Cache-Control': 'no-store' });
      }
      // Play / Preview (backend/adminplay.js): every track a page at a time, with its kirtan line timings grade, and the
      // timings themselves for one track (grade A or B, even before it is deployable, so the owner can check it by ear).
      //   GET /api/admin/library/tracks?q=&heading=&shown=yes|no&noaudio=1&secure=1&offset=&limit=
      //   GET /api/admin/library/track/:id/lines
      if (parts[2] === 'library' && parts[3] === 'tracks' && !parts[4] && req.method === 'GET') {
        const index = library();
        const num = (k) => { const v = Number(url.searchParams.get(k) || 0); return Number.isInteger(v) && v >= 0 ? v : 0; };
        const grades = new Map();
        for (const id of wordsFiles()) { const c = timingsFile(id); if (c && c.kirtan) grades.set(id, c.kirtan.grade); }
        const opts = { q: String(url.searchParams.get('q') || '').slice(0, 100), heading: String(url.searchParams.get('heading') || '').slice(0, 300),
          noAudio: url.searchParams.get('noaudio') === '1', noLicence: url.searchParams.get('nolicence') === '1', secure: url.searchParams.get('secure') === '1', shown: String(url.searchParams.get('shown') || ''), offset: num('offset'), limit: num('limit') || MAX_PAGE, grades };
        return send(res, 200, index ? index.adminTracks(opts) : { total: 0, shown: 0, playable: 0, official: 0, none: 0, notPlayable: 0, matches: 0, offset: 0, limit: MAX_PAGE, headings: [], tracks: [] });
      }
      // Check link (backend/linkcheck.js): one plain request per link, headers only (the body is never read or kept).
      //   POST /api/admin/check-links { urls: [...] } -> { results: [{ url, ok, status, type, final, ms, error, text }] }
      if (parts[2] === 'check-links' && !parts[3] && req.method === 'POST') {
        const p = linkcheck.parseBody(await body(req));
        if (p.error) return send(res, 400, { error: p.error });
        const results = await Promise.all(p.urls.map((u) => linkcheck.checkLink(u)));
        return send(res, 200, { results: results.map((r) => ({ ...r, text: linkcheck.describe(r) })) });
      }
      if (parts[2] === 'library' && parts[3] === 'track' && parts[5] === 'lines' && !parts[6] && req.method === 'GET') {
        let c = (lib.data && lib.data.tracks.some((x) => x.id === parts[4])) || ownKirtan(parts[4]) ? timingsFile(parts[4]) : null;
        // A track that plays our exact copy, when only the copy has been timed: the same lines as the app shows (linesOf).
        const copy = c && c.kirtan ? null : kirtanLocal.swapOf(localIndex().index, parts[4], removedStore.blocked());
        if (copy) c = timingsFile(copy.id);
        if (!c || !c.kirtan) return send(res, 404, { error: 'This track has no kirtan line timings' });
        if (!adminplay.showsLines(c.kirtan.grade)) return send(res, 404, { error: `Its line timings are grade ${c.kirtan.grade}, so they are not shown (A or B only)`, grade: c.kirtan.grade });
        return send(res, 200, { ...c.kirtan, id: parts[4], served: !!linesOf(parts[4]) });
      }
      // Preview (backend/adminpreview.js): the phone app's built-in Subliminal Affirmation themes and lines, read-only.
      // A copy of src/affirmations made by backend/scripts/make-preview-affirmations.js (the server image has no src/).
      if (parts[2] === 'preview' && parts[3] === 'affirmations' && !parts[4] && req.method === 'GET') {
        let p; try { p = JSON.parse(fs.readFileSync(path.join(__dirname, 'preview-affirmations.json'), 'utf8')); } catch { return send(res, 404, { error: 'The built-in affirmations file is missing' }); }
        return send(res, 200, { themes: p.themes.map((th) => ({ ...th, lines: p.words.filter((w) => w.theme === th.id) })), count: p.words.length });
      }
      // Artists (backend/artists.js): every track's shown artist and author, one track's edit, or a pasted list.
      //   GET  /api/admin/library/credits
      //   PUT  /api/admin/library/credits        { id, artist?, artistGurmukhi?, author?, note? }  (null = back to automatic)
      //   POST /api/admin/library/credits/bulk   { text: "<id> | Artist | ਗੁਰਮੁਖੀ" per line }  all lines or none
      if (parts[2] === 'library' && parts[3] === 'credits') {
        const index = library();
        if (!index || !lib.data) return send(res, 404, { error: 'No library imported yet' });
        const ids = new Set(lib.data.tracks.map((x) => x.id));
        if (req.method === 'PUT' && !parts[4]) {
          const change = await body(req);
          if (!ids.has(String(change.id || ''))) return send(res, 404, { error: 'No track with that id', field: 'id' });
          saveLibraryCredits(artists.setCredit(libraryCredits(), change));
        } else if (req.method === 'POST' && parts[4] === 'bulk') {
          const { text = '' } = await body(req, 2_000_000);
          const { changes, errors } = artists.parseBulk(text, ids);
          if (errors.length) return send(res, 400, { error: `${errors.length} ${errors.length === 1 ? 'line needs' : 'lines need'} fixing; nothing was changed`, field: 'text', errors: errors.slice(0, 100) });
          if (!changes.length) return send(res, 400, { error: 'No lines to apply', field: 'text' });
          saveLibraryCredits(artists.applyBulk(libraryCredits(), changes));
          return send(res, 200, { ok: true, updated: changes.length, ...library().credits() });
        } else if (req.method !== 'GET' || parts[4]) return send(res, 404, { error: 'not found' });
        return send(res, 200, library().credits());
      }
      // The native reader's file (backend/readerpack.js): the words of one language, the most seen first, and its way back.
      //   GET  /api/admin/words/reader?lang=pa|hi&as=csv|page        the file, as a table or as a page that works with no internet
      //   POST /api/admin/words/reader/check { csv }                what the filled file would change; nothing is saved
      //   POST /api/admin/words/reader       { csv }                the same, and saves it (one line in Changes, one Undo)
      if (parts[2] === 'words' && parts[3] === 'reader' && !(parts[4] && parts[4] !== 'check') && !parts[5]) {
        const tour = (c) => c === 'welcome', lists = (c) => (tour(c) ? onboardingApi.readerRows() : load(c)), check = (c, r) => (tour(c) ? onboardingApi.checkRow(r) : clean(c, r));
        const rowsOf = (lang) => readerPack.rows(lang, appWords.rows(), lists);
        if (req.method === 'GET' && !parts[4]) {
          const lang = url.searchParams.get('lang') === 'hi' ? 'hi' : 'pa', asPage = url.searchParams.get('as') === 'page', day = new Date().toISOString().slice(0, 10), list = rowsOf(lang);
          res.writeHead(200, { 'Content-Type': asPage ? 'text/html; charset=utf-8' : 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="sangat-saathi-${readerPack.LANG[lang].toLowerCase()}-${day}.${asPage ? 'html' : 'csv'}"`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
          return res.end(asPage ? readerPack.page(list, day) : readerPack.toCsv(list));
        }
        if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
        const b = await body(req, 12_000_000); req.given = {}; // the file itself is never written into the change log
        const a = readerPack.answers(b.csv, [...rowsOf('pa'), ...rowsOf('hi')]), into = readerPack.intoLists(a.changes, lists, check, a.stopped), words = [];
        for (const x of into.taken) {
          if (x.list) continue;
          try { const w = { key: x.word, [x.lang]: x.to }; appWords.try(w); words.push(w); x.good = true; } catch (e) { if (!e.status) throw e; a.stopped.push({ no: x.no, english: x.english.slice(0, 300), to: x.to.slice(0, 300), why: e.message }); }
        }
        const done = into.taken.filter((x) => x.list || x.good);
        if (!parts[4] && done.length) {
          if (words.length) appWords.changeMany(words);
          for (const [c, rows] of Object.entries(into.lists)) if (tour(c)) onboardingApi.rowsBack(rows); else save(c, rows);
          const langs = [...new Set(done.map((x) => readerPack.LANG[x.lang]))].join(' and ');
          changes.say(`Native reader's file (${langs}): ${done.length} line${done.length === 1 ? '' : 's'} changed`);
        } else if (!parts[4]) throw Object.assign(new Error('There is nothing to change in this file.'), { status: 409 });
        return send(res, 200, { read: a.read, ok: a.ok, saved: !parts[4], changes: done.map((x) => ({ no: x.no, lang: x.lang, part: x.part, english: x.english.slice(0, 300), now: x.now.slice(0, 600), to: x.to.slice(0, 600) })), stopped: a.stopped }, { 'Cache-Control': 'no-store' });
      }
      // App words (backend/appwords.js).
      //   GET /api/admin/words?q=&area=&changed=1&offset=&limit=   one page of the words, with the app's own and the owner's
      //   PUT /api/admin/words                                     { key, was, en?, pa?, hi? }  ('' = back to the original)
      if (parts[2] === 'words' && !parts[3]) {
        const p = (k, max) => (url.searchParams.get(k) || '').slice(0, max), n = (k, d, max) => { const v = Number(url.searchParams.get(k)); return url.searchParams.get(k) && Number.isInteger(v) && v >= 0 ? Math.min(v, max) : d; };
        try {
          if (req.method === 'GET') return send(res, 200, appWords.page({ q: p('q', 200), area: p('area', 80), only: p('changed', 1) === '1', offset: n('offset', 0, 1e6), limit: n('limit', 50, 200) || 50, tree: treeNames() }), { 'Cache-Control': 'no-store' });
          if (req.method !== 'PUT') return send(res, 404, { error: 'not found' });
          const r = appWords.change(await body(req, 50_000));
          const names = r.what.map((l) => ({ en: 'English', pa: 'Punjabi', hi: 'Hindi' })[l]).join(', ');
          changes.say(`App words: "${r.name.slice(0, 60)}" ${r.what.some((l) => r.item.own[l]) ? `changed${r.item.own.en && r.what.includes('en') ? ` to "${r.item.own.en.slice(0, 60)}"` : ''}` : 'back to the original'} (${names || 'nothing was different'})`);
          return send(res, 200, { ...r, item: { ...r.item, ...(treeNames()[r.item.key] ? { tree: treeNames()[r.item.key] } : {}) } }, { 'Cache-Control': 'no-store' });
        } catch (e) { if (!e.status) throw e; return send(res, e.status, { error: e.message, ...(e.field ? { field: e.field } : {}), ...(e.item ? { now: e.item } : {}) }); }
      }
      // Titles (backend/titles.js).
      //   GET /api/admin/titles?kind=&q=&suggest=   the owner's titles; suggest= gives a flagged machine suggestion for a Roman title
      //   PUT /api/admin/titles                    { kind, id, en?, pa?, hi? }  (null or '' = back to automatic)
      if (parts[2] === 'titles' && !parts[3]) {
        if (req.method === 'PUT') {
          const change = await body(req);
          try { saveTitleMap(titles.ownerChange(titleMap(), change)); } catch (e) { return send(res, 400, { error: e.message, field: e.field }); }
        } else if (req.method !== 'GET') return send(res, 404, { error: 'not found' });
        const map = titleMap();
        const kind = url.searchParams.get('kind') || '', q = (url.searchParams.get('q') || '').slice(0, 100), roman = (url.searchParams.get('suggest') || '').slice(0, 160);
        const rows = Object.keys(map.entries).filter((k) => (!kind || k.startsWith(kind + ':')) && titles.matches(q, map.entries[k], k.split(':').slice(1).join(':'))).slice(0, 500)
          .map((k) => ({ key: k, ...map.entries[k] }));
        return send(res, 200, { kinds: titles.SHOWN_KINDS, total: Object.keys(map.entries).length, rows, suggest: roman ? { pa: titles.suggest(roman, 'pa'), hi: titles.suggest(roman, 'hi'), flag: 'machine suggestion' } : null }, { 'Cache-Control': 'no-store' });
      }
      if (parts[2] === 'pothi') return await pothiApi.adminRoute(req, res, parts, url);
      // Admin search: every list at once, best rows first, at most `limit` per list with each list's full count. Library
      // hits carry their kirtan line timings grade for Play. Off by default; nothing is stored and nothing leaves here.
      if (parts[2] === 'search' && !parts[3] && req.method === 'GET') {
        if (loadConfig().feat_admin_search !== 'on') return send(res, 404, { error: 'Admin search is turned off. Switch on Admin search in App settings.' }, { 'Cache-Control': 'no-store' });
        const out = adminSearch(url.searchParams.get('q') || '', { limit: adminsearch.parseLimit(url.searchParams.get('limit')) });
        const libGroup = out.groups.find((g) => g.id === 'library');
        if (libGroup) for (const it of libGroup.items) { const c = timingsFile(it.id); it.row.lines = c && c.kirtan ? c.kirtan.grade : ''; }
        return send(res, 200, out, { 'Cache-Control': 'no-store' });
      }
      // Review queue (owner v5, part 2.1): every new item waiting for the owner, with counts, Approve, Hide and Approve all.
      //   GET  /api/admin/review-queue
      //   POST /api/admin/review-queue { collection, ids: [...] | 'all', action: approve | hide | wait }
      //   POST /api/admin/review-queue { flag, value: on | off | review }   (a section's switch)
      if (parts[2] === 'picture' && parts[3]) return pictures.serve(req, res, { row: load('pictures').find((p) => String(p.id) === parts[3]), dir: DATA_DIR, send, more: parts[4], size: url.searchParams.get('size') });
      if (parts[2] === 'review-queue' && !parts[3]) {
        if (req.method === 'POST') {
          const b = await body(req);
          // Read after the body: a settings change saved meanwhile is kept (saveConfig writes every switch).
          const cfg = loadConfig();
          if (b.flag) {
            if (!review.KEYS.includes(b.flag) || !review.VALUES.includes(b.value)) return send(res, 400, { error: 'Unknown switch or value' });
            saveConfig({ ...cfg, [b.flag]: b.value });
          } else {
            const allowed = [...review.ITEM_COLLECTIONS, 'videos_links'];
            if (!allowed.includes(b.collection)) return send(res, 400, { error: 'Unknown list', field: 'collection' });
            if (!['approve', 'hide', 'wait'].includes(b.action)) return send(res, 400, { error: 'Unknown action', field: 'action' });
            const rows = load(b.collection);
            const q = review.queue((c) => load(c), cfg, load('videos_links')).sections.find((x) => x.collection === b.collection);
            const queueIds = new Set((q ? q.items : []).map((i) => i.id));
            const ids = b.ids === 'all' ? [...queueIds] : (Array.isArray(b.ids) ? b.ids.map(String).filter((id) => queueIds.has(id)) : []);
            if (!ids.length) return send(res, 400, { error: 'No items to change', field: 'ids' });
            const r = review.applyAction(b.collection, rows, ids, b.action);
            if (r.changed) save(b.collection, r.rows);
            const out = review.queue((c) => load(c), loadConfig(), load('videos_links'));
            return send(res, 200, { ...out, changed: r.changed, refused: r.refused });
          }
        }
        return send(res, 200, review.queue((c) => load(c), loadConfig(), load('videos_links')), { 'Cache-Control': 'no-store' });
      }
      // Cannot play inside (owner v5, part 1.4): every media source the app cannot play inside itself, with the reason.
      //   GET /api/admin/cannot-play
      if (parts[2] === 'cannot-play' && !parts[3] && req.method === 'GET') {
        const labels = { radio: SCHEMA.radio ? SCHEMA.radio.label : 'Radio stations', ...Object.fromEntries(officialLinks.NAMES.map((n) => [n, officialLinks.LISTS[n].label])) };
        return send(res, 200, cannotPlay.report((c) => load(c), labels), { 'Cache-Control': 'no-store' });
      }
      // Rows still marked "needs review", by the switch that shows them, so the dashboard can warn before a
      // feature with unchecked language content is switched on (audit H4).
      if (parts[2] === 'review' && req.method === 'GET') {
        const out = {};
        for (const [c, flag] of Object.entries(COLLECTION_FEATURE)) {
          if (!SCHEMA[c] || !SCHEMA[c].fields.some((f) => f.key === 'review')) continue;
          // Calendar events: only days the calendars disagree on (a blank review means they agree).
          // Sakhis: a blank review means approved; rows waiting for review belong to feat_sakhis_more (backend/review.js).
          const key = c === 'sakhis' ? 'feat_sakhis_more' : flag;
          const n = load(c).filter((r) => (c === 'events' || c === 'sakhis' ? r.review === 'needs review' : r.review !== 'checked')).length;
          if (n || c !== 'sakhis') out[key] = (out[key] || 0) + n;
        }
        // Vyakhya links a granthi has not checked yet.
        const vy = vyakhya.coverage(load('vyakhya'), load('sources')).needsReview;
        if (vy) out.feat_vyakhya = vy;
        return send(res, 200, out);
      }
      if (parts[2] === 'config') {
        // PUT { changes: { key: value }, was: { key: what the page showed } }: only what was changed is saved. A setting
        // that somebody else has changed since the page was opened is not written over: 409 with what it is now (H41).
        if (req.method === 'PUT') {
          const b = await body(req);
          if (b.changes && typeof b.changes === 'object' && !Array.isArray(b.changes)) {
            const now = loadConfig(), was = b.was && typeof b.was === 'object' ? b.was : {}, text = (v) => String(v ?? '').trim();
            const keys = Object.keys(b.changes), known = new Set(CONFIG_FIELDS.map((f) => f.key));
            if (!keys.length || !keys.every((k) => known.has(k))) return send(res, 400, { error: 'Unknown setting' });
            if (!keys.every((k) => Object.hasOwn(was, k))) return send(res, 400, { error: 'Say what each setting was before' });
            const conflicts = keys.filter((k) => text(was[k]) !== text(now[k]) && text(b.changes[k]) !== text(now[k])).map((k) => ({ key: k, label: LOG_LABELS.setting(k), now: now[k], mine: text(b.changes[k]), ...changes.last('config', k) }));
            if (conflicts.length) return send(res, 409, { error: 'Someone changed these settings after you opened this page. Nothing was saved.', conflicts, config: now });
            return send(res, 200, saveConfig({ ...now, ...b.changes }));
          }
          // The whole list at once is for scripts. From a web page it can only be a dashboard opened before this version,
          // and what it shows may be hours old. (On a plain http address, like the computer's on the home Wi-Fi, a browser
          // sends Origin and no Sec-Fetch-Site.)
          if (req.headers['sec-fetch-site'] || req.headers.origin) return send(res, 409, { error: 'This page is older than the server, so nothing was saved. Load the page again, then make the change.' });
          return send(res, 200, saveConfig(b));
        }
        return send(res, 200, loadConfig(), { 'Cache-Control': 'no-store' });
      }
      if (parts[2] === 'vyakhya' && parts[3] === 'coverage' && req.method === 'GET') return send(res, 200, vyakhya.coverage(load('vyakhya'), load('sources')));
      if (parts[2] === 'export' && req.method === 'GET') return send(res, 200, exportAll(), { 'Content-Disposition': 'attachment; filename="sangat-saathi-content.json"' });
      if (parts[2] === 'import' && req.method === 'POST') return send(res, 200, importAll(await body(req, 20_000_000)));
      const c = parts[2]; if (!isCollection(c)) return send(res, 404, { error: 'unknown collection' });
      if (parts[3] === 'order' && req.method === 'PUT') return send(res, 200, reorder(c, await body(req)));
      // Paath audio, and Vaaran and Granth audio: Approve (or set back to pending) every row shown, in one save (backend/granthaudio.js).
      if ((c === 'granth_audio' || c === 'bani_audio') && parts[3] === 'permission' && req.method === 'PUT') {
        const b = await body(req), r = granthaudio.setPermission(load(c), b && b.ids, b && b.permission, c === 'bani_audio' ? paathaudio.publicView : granthaudio.publicView);
        if (r.error) return send(res, 400, { error: r.error });
        if (r.changed) save(c, r.rows);
        return send(res, 200, r.rows);
      }
      // The body first, then the list as it is now: a row saved or deleted while a slow body was still arriving is never
      // written over with an older copy of the list (docs/BACKEND-SECURITY.md, lost updates).
      const input = req.method === 'POST' || (req.method === 'PUT' && parts[3]) ? await body(req) : null;
      const rows = load(c);
      if (req.method === 'GET' && !parts[3]) return send(res, 200, rows);
      if (req.method === 'POST') {
        const row = { id: newId(), ...clean(c, input) };
        checkUnique(c, rows, row, row.id);
        rows.push(row); save(c, rows); return send(res, 201, row);
      }
      const i = rows.findIndex((r) => r.id === parts[3]);
      if (i < 0) return send(res, 404, { error: 'not found' });
      // The dashboard sends the row as it was opened (_was): a row somebody else saved since is not written over without a word.
      if (req.method === 'PUT' && input && input._was && typeof input._was === 'object' && SCHEMA[c].fields.some((f) => String(rows[i][f.key] ?? '') !== String(input._was[f.key] ?? ''))) return send(res, 409, { error: 'Somebody else changed this item after this page was opened. Nothing was saved. Open the list again to see it as it is now.', now: rows[i] });
      if (req.method === 'PUT') { const row = { id: rows[i].id, ...clean(c, input) }; checkUnique(c, rows, row, row.id); const was = rows[i]; rows[i] = keptIfSame(was, row); save(c, rows); if (c === 'radio') radioCheckApi.ownerSaved(was, row); return send(res, 200, rows[i]); }
      if (req.method === 'DELETE') { rows.splice(i, 1); save(c, rows); return send(res, 200, { ok: true }); }
  return send(res, 404, { error: 'not found' });
}

const server = http.createServer(guard.listener(async (req, res) => {
  try {
    if (adminOrigin.isAdmin(req.url)) {
      const page = adminOrigin.judge(req.headers, ADMIN_ORIGINS);
      adminOrigin.guardAnswer(res, page.cors);
      if (!page.ok && !adminOrigin.isPlayer(req)) return send(res, 403, { error: adminOrigin.REFUSED }, { 'Cache-Control': 'no-store' });
    }
    if (req.method === 'OPTIONS') return send(res, 204, {});
    // "." and ".." in an address (also written %2e) would be folded away by the URL parser, so /api/admin/%2e%2e/x
    // would reach another route than the one a proxy or a log shows. No real address has them: answered like any
    // address that does not exist (404, as backend/tvgate.test.js expects for /tv/../server.js).
    if (/(^|\/)(\.|%2e){1,2}(\/|$)/i.test(String(req.url).split('?')[0])) return send(res, 404, { error: 'not found' });
    // "//x" reads as another host and does not parse: the caller's mistake, so a 400, not a fault of the server.
    let url; try { url = new URL(req.url, 'http://x'); } catch { return send(res, 400, { error: 'Bad address' }); }
    const parts = url.pathname.split('/').filter(Boolean);
    if (req.method !== 'GET' && req.method !== 'HEAD' && parts[1] !== 'admin') {
      const who = clientIp(req);
      if (inGroup(who) && !GROUP_CHANGES.take(who)) return send(res, 429, { error: 'Many people are using this just now. Please try again in a while.' });
    }

    // The worker behind "Send a test to this browser" on the News and Hukamnama pages: the app's own (public/news-sw.js).
    if (url.pathname === '/admin/alert-sw.js') {
      let js; try { js = fs.readFileSync(path.join(__dirname, '..', 'public', 'news-sw.js')); } catch { return send(res, 404, { error: 'not found' }); }
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); return res.end(js);
    }
    // The dashboard's long lines in Punjabi, asked for only while Punjabi is chosen (words of the public code, no data).
    if (req.method === 'GET' && url.pathname === '/admin/words.json') return sendBuilt(req, res, () => require('./adminwordslong'), { key: 'admin-words', cache: 'no-cache' });
    if (parts[0] === 'admin' || url.pathname === '/') return sendAdmin(req, res);
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'fonts' && parts.length === 3) return sendFont(req, res, parts[2]);
    // The TV app's page (backend/tvgate.js): the photosensitivity notice is a native form, decided on the server.
    if (parts[0] === 'tv' && tvPage.handle(req, res)) return;
    if (parts[0] !== 'api') return send(res, 404, { error: 'not found' });

    // public
    if (req.method === 'GET' && parts[1] === 'version') return send(res, 200, { version: version() });
    if (req.method === 'GET' && parts[1] === 'content') {
      // /api/content/start: what a first opening needs before it draws (the settings, the owner's words, the notes on Home), about
      // 3 KB; the lists (some 230 KB) come after with the whole answer (src/content.tsx, docs/WEB-START.md).
      const start = parts[2] === 'start';
      // no-cache: a browser asks every time and gets a short "not changed" (304) while it has the newest.
      return sendBuilt(req, res, () => {
      // Ask Sangat Saathi stays hidden in the app while the server has no ASK_AI_KEY, even with its switch on.
      const config = loadConfig();
      const out = { version: version(), config: review.publicConfig(askApi.keySet() ? config : { ...config, feat_ask_ai: 'off' }) };
      if (config.feat_preview_stamp === 'on' && process.env.PREVIEW_BUILD_INFO) out.config.preview_build = process.env.PREVIEW_BUILD_INFO;
      if (config.feat_granths_regroup === 'on') { const t = part('structure', () => tree.data(), null); if (t) out.structure = t; }
      const own = part('words', () => appWords.publicWords(), undefined); if (own) out.words = own;
      for (const c of start ? START_LISTS : Object.keys(SCHEMA)) if (!NOT_IN_CONTENT.includes(c)) out[c] = part(c, () => publicRows(c), []);
      return out;
      }, { key: start ? 'content-start' : 'content', cache: 'no-cache' });
    }
    // Amritvela Trust local recordings (feat_amritvela_local): approved rows only, never the whole folder.
    if (parts[1] === 'amritvela' && (parts[2] === 'local' || parts[2] === 'audio')) {
      const c = loadConfig(), live = c.feat_amritvela_local === 'on' && c.feat_amritvela === 'on';
      if (parts[2] === 'local' && req.method === 'GET' && parts.length === 3) return send(res, 200, { tracks: live ? avLocal.publicTracks(avLocalDir) : [], credit: avLocal.CREDIT }, { 'Cache-Control': 'no-store' });
      if (parts[2] === 'audio' && (req.method === 'GET' || req.method === 'HEAD') && parts.length === 4) return live ? avLocalAudio(req, res, parts[3], false) : send(res, 404, { error: 'Local Amritvela recordings are turned off' });
      return send(res, 404, { error: 'Not found' });
    }
    // Our own kirtan copies (feat_kirtan_local): only the files listed in kirtan-local.json, inside its folder.
    if ((req.method === 'GET' || req.method === 'HEAD') && parts[1] === 'kirtan-local' && parts.length === 3) {
      const local = localIndex();
      return local.at ? kirtanLocal.serve(req, res, local.index, parts[2], removedStore.blocked()) : send(res, 404, { error: 'Our own kirtan copies are turned off' });
    }
    // His own katha, second Sehaj Paath, simran and banis by Ang (kirtan-local.json, "more"): by person and series. An empty list when off.
    if (req.method === 'GET' && parts[1] === 'own-recordings' && parts.length === 3 && kirtanLocal.KINDS.includes(parts[2])) {
      return sendCached(req, res, { people: kirtanLocal.moreOf(localIndex().index, parts[2], removedStore.blocked()).map((x) => (x.name ? { ...x, name: rename.nameOf('', x.name) } : x)) });
    }
    // The phone app keeps itself new (backend/appupdates.js).
    if ((req.method === 'GET' || req.method === 'HEAD') && parts[1] === 'updates') return appUpdatesApi(req, res, parts.slice(2));
    // The Android app: its page and the file (backend/phoneapp.js).
    if ((req.method === 'GET' || req.method === 'HEAD') && parts[1] === 'app' && parts.length <= 3) return phoneAppApi(req, res, parts[2]);
    // Positive affirmations: the Windows program as a .zip (backend/affirmwindows.js).
    if ((req.method === 'GET' || req.method === 'HEAD') && parts[1] === 'affirmations' && parts.length === 3) return affirmWindowsApi(req, res, parts[2]);
    // Sehaj Paath - Giani Mehnga Singh (feat_sehaj): its audio from the owner's folder, and its published word timings.
    // The timings use the Library's address so the app reads them like any other track's, whatever the Library switch.
    if ((req.method === 'GET' || req.method === 'HEAD') && parts[1] === 'sehaj' && parts[2] === 'audio' && parts.length === 4) {
      const c = loadConfig();
      return c.feat_sehaj === 'on' ? sehajAudio(req, res, parts[3], c.feat_sehaj_speed_fix === 'on') : send(res, 404, { error: 'Sehaj Paath is turned off' });
    }
    if ((req.method === 'GET' || req.method === 'HEAD') && parts[1] === 'rakhya' && parts[2] === 'paath' && parts.length === 4) {
      return loadConfig().feat_rakhya === 'on' ? rakhyaPaath(req, res, parts[3]) : send(res, 404, { error: 'Sankat Mochan Shabad is turned off' });
    }
    // Which of its recordings are on this server; the app hides the rest.
    if (req.method === 'GET' && parts[1] === 'sehaj' && parts[2] === 'tracks' && parts.length === 3) {
      const c = loadConfig();
      return send(res, 200, { have: c.feat_sehaj === 'on' ? sehaj.available(sehajDir, sehajCorrectedDir, c.feat_sehaj_speed_fix === 'on') : [] }, { 'Cache-Control': 'no-store' });
    }
    // Titles in the chosen language (feat_titles_i18n): only the owner's Punjabi and Hindi titles; nothing else is sent.
    // Only the preview build lets the app show machine suggestions (flagged), for a native reader to check on a phone. It is
    // known by its build line (PREVIEW_BUILD_INFO): the public server also runs with REVIEW_BUILD=1 and showed misspelt names.
    if (req.method === 'GET' && parts[1] === 'titles' && !parts[2]) {
      return loadConfig().feat_titles_i18n === 'on' ? sendCached(req, res, titles.publicMap(titleMap(), { machine: review.reviewServer() && !!process.env.PREVIEW_BUILD_INFO })) : send(res, 404, { error: 'Titles in your language are turned off' });
    }
    if (req.method === 'GET' && parts[1] === 'library' && parts[2] === 'track' && /^mehnga-\d{3}$/.test(parts[3] || '') && parts[4] === 'words' && parts.length === 5) {
      const c = loadConfig();
      let w = c.feat_sehaj === 'on' ? trackWords(parts[3]) : null;
      if (c.feat_sehaj_speed_fix === 'on') w = sehaj.correctedWords(sehajCorrectedDir, parts[3], w);
      return w ? sendCached(req, res, w) : c.feat_sehaj === 'on' ? send(res, 200, { id: parts[3], none: true }) : send(res, 404, { error: 'Sehaj Paath is turned off' });
    }
    if (req.method === 'HEAD' && parts[1] === 'library' && parts[2] === 'track' && parts[4] === 'backing' && parts.length === 5) return await libraryRoute(req, res, parts, url);
    if (req.method === 'GET' && parts[1] === 'library') return await libraryRoute(req, res, parts, url);
    // Even volume: measured loudness numbers (backend/loudness.js), while the Library or the Kirtan library is on.
    if (req.method === 'GET' && parts[1] === 'loudness' && parts.length <= 3) {
      const lc = loadConfig();
      if (lc.feat_library === 'off' && lc.feat_kirtan_library !== 'on') return send(res, 404, { error: 'The library is turned off' });
      const v = parts[2] ? loudness.one(parts[2]) : loudness.summary();
      return v ? sendCached(req, res, v) : send(res, 404, { error: parts[2] ? 'This recording has not been measured' : 'No loudness numbers yet' });
    }
    // The Gurdwara finder (backend/gurdwarafind.js): Gurdwaras of an area, and where a town is.
    if (parts[1] === 'gurdwaras') return await gurdwaraFindApi.publicRoute(req, res, parts, url);
    // Outside pages in the app (request D): may this page be framed on the web? Headers only (backend/framecheck.js).
    if (req.method === 'GET' && parts[1] === 'framecheck' && parts.length === 2) {
      const r = await frameCheck.check(url.searchParams.get('url'));
      // A passing failure ('unknown') is not kept by browsers, so the page is checked again next time.
      return send(res, r.status, r.body, r.status === 200 && r.body.framing !== 'unknown' ? { 'Cache-Control': 'public, max-age=3600' } : { 'Cache-Control': 'no-store' });
    }
    // A SikhNet Play or SikhLive.com page as a list of recordings for the app's own player (backend/pageaudio.js).
    if (req.method === 'GET' && parts[1] === 'page-audio' && parts.length === 2) {
      const r = await pageAudio.read(url.searchParams.get('url'), { client: clientIp(req), fresh: url.searchParams.get('fresh') === '1' });
      // A list with nothing in it is not kept by browsers, so Try again asks the server again.
      return send(res, r.status, r.body, r.status === 200 && (r.body.tracks.length || r.body.folders.length) ? { 'Cache-Control': 'public, max-age=1800' } : { 'Cache-Control': 'no-store' });
    }
    // Saved copies of pages from SikhNet, Gurmat Veechar, Sri Guru Granth Darpan and sikh-history.com (backend/savedpages.js).
    // Off: answers 404, and the app then treats every page as not saved (its links work as before).
    if (parts[1] === 'saved-pages') {
      if (loadConfig().feat_saved_pages !== 'on') return send(res, 404, { error: 'Saved pages are turned off', reason: 'off' }, { 'Cache-Control': 'no-store' });
      return await savedPages.route(req, res, parts, url, { send, sendCached });
    }
    if (req.method === 'GET' && parts[1] === 'pothi') return await pothiApi.publicRoute(req, res, parts, url);
    if (parts[1] === 'account') return await accountsApi.publicRoute(req, res, parts);
    if (parts[1] === 'points') return await pointsApi.publicRoute(req, res, parts, url);
    if (parts[1] === 'tv') return await tvApi.publicRoute(req, res, parts);
    if (parts[1] === 'feedback') return await feedbackApi.publicRoute(req, res, parts);
    if (parts[1] === 'kirat') return await kiratApi.publicRoute(req, res, parts, url);
    if (parts[1] === 'professionals') return await professionalsApi.publicRoute(req, res, parts, url);
    if (parts[1] === 'onboarding') return await onboardingApi.publicRoute(req, res, parts);
    if (parts[1] === 'gurmukhi-sound') return await gurmukhiSoundApi.publicRoute(req, res, parts);
    if (parts[1] === 'harmonium' && parts[2] === 'shabads') return await shabadNotesApi.publicRoute(req, res, parts);
    if (parts[1] === 'listen') return await listenFailApi.publicRoute(req, res, parts);
    if (parts[1] === 'ask') return await askApi.publicRoute(req, res, parts);
    if (parts[1] === 'hukamnama') return await hukamApi.publicRoute(req, res, parts, url);
    if (parts[1] === 'news') return await newsApi.publicRoute(req, res, parts);
    if (parts[1] === 'alerts') return await alertsApi.publicRoute(req, res, parts);
    // Calendar reminders sent to a browser while its page is closed (feat_reminders_fix, backend/remindpush.js):
    // GET the key, POST the subscription with the coming reminder times, DELETE to stop.
    if (parts[1] === 'reminders' && parts[2] === 'push' && !parts[3]) {
      const head = { 'Cache-Control': 'no-store' };
      if (loadConfig().feat_reminders_fix !== 'on') return send(res, 404, { error: 'Reminders are turned off' }, head);
      if (req.method === 'GET') return send(res, 200, { on: true, vapidKey: remindPush.publicKey() }, head);
      if (req.method !== 'POST' && req.method !== 'DELETE') return send(res, 405, { error: 'GET, POST or DELETE' }, head);
      if (!remindRate(clientIp(req))) return send(res, 429, { error: 'Too many changes just now. Please try again in a while.' }, head);
      const v = await body(req, 60000);
      if (req.method === 'DELETE') return send(res, 200, { ok: true, deleted: remindPush.forget(v.endpoint) > 0 }, head);
      return send(res, 200, { ok: true, ...remindPush.sync(v, String(req.headers.origin || '')) }, head);
    }
    if (req.method === 'GET' && parts[1] === 'vyakhya' && !parts[2]) return send(res, 200, vyakhyaView());
    // GET /api/kirtan-library?raga=&ragi=&q=&from=&source=&play=&karaoke=&offset=&limit=  (feat_kirtan_library). The
    // Library's kirtan tracks are part of it whether or not the Library screen (feat_library) is on: each streams from
    // its own sikhlive.com link, straight to the phone.
    if (req.method === 'GET' && parts[1] === 'kirtan-library' && !parts[2]) {
      const config = loadConfig();
      if (config.feat_kirtan_library !== 'on') return send(res, 404, { error: 'The Kirtan library is turned off' });
      const q = kirtanLib.parseQuery(url.searchParams);
      if (q.error) return send(res, 400, { error: q.error, field: q.field });
      q.opts.scoped = true; // by sound across Gurmukhi, roman and Hindi, whatever the search boxes look like (critique H14)
      // Our own copies' paths become full https addresses when asked over https, for apps built before them.
      const own = kirtanLocal.httpsBase(req);
      return sendBuilt(req, res, () => ({ version: version(), ...kirtanLocal.absolute(kirtanLib.view(kirtanLib.markKaraoke(kirtanEntries({ withLibrary: true }), karaokeGrades(), tuneIds(), backingIds()), q.opts), own) }), { key: `${own} ${req.url}` });
    }
    // GET /api/links/:list (official links: shown rows only, 404 while the list's switch is off). The plain /api/:list
    // address answers the same way, so a switched-off list is never served.
    if (req.method === 'GET' && ((parts[1] === 'links' && isLinkList(parts[2]) && !parts[3]) || (isLinkList(parts[1]) && !parts[2]))) {
      const list = parts[1] === 'links' ? parts[2] : parts[1];
      const cfg = loadConfig();
      if (!officialLinks.appView(list, [], cfg)) return send(res, 404, { error: 'This list is turned off' });
      // One of our own recordings is sent only while kirtan-local.json names it and he has not deleted it.
      const local = localIndex(), gone = removedStore.blocked();
      const here = (r) => { const id = officialLinks.ownId(r), it = id && local.index.byId.get(id); return !id || (!!it && !kirtanLocal.isBlocked(it, gone)); };
      return sendBuilt(req, res, () => ({ version: version(), ...officialLinks.appView(list, load(list).filter(here), cfg) }), { key: `${req.url} ${local.at}` });
    }
    if (req.method === 'GET' && parts[1] === 'events' && !parts[2]) return sendBuilt(req, res, () => publicRows('events'));
    // Radio stations (shown rows only, gzip and ETag): the app asks again on every content version change (src/listen/hooks.ts).
    if (req.method === 'GET' && parts[1] === 'radio' && !parts[2]) return sendBuilt(req, res, () => publicRows('radio')); // gzip and ETag: the app asks again on every version change
    if (req.method === 'GET' && parts[1] === 'names' && !parts[2]) {
      const q = babyNames.parseQuery(url.searchParams);
      if (q.error) return send(res, 400, { error: q.error, field: q.field });
      return sendBuilt(req, res, () => ({ version: version(), ...babyNames.queryNames(shownRows('names'), { ...q.opts, scoped: loadConfig().feat_search_scopes === 'on' }) }));
    }
    // GET /api/kirtan-removed -> { ids }: the removed Library recordings, so a phone's saved copy says so.
    if (req.method === 'GET' && parts[1] === 'kirtan-removed' && !parts[2]) {
      return sendBuilt(req, res, () => {
      // names: Library tracks whose ragi was moved or merged, so favourites saved under the old name show the new one.
      const index = library();
      const names = Object.fromEntries(index ? index.ragiNames().filter((x) => x.artist !== x.base).map((x) => [x.id, x.artist]) : []);
      // lists: the Kirtan library's own list rows the owner removed, so the Continue card never plays one again.
      // Our own copies among them go by their whole id ("local:<id>"), as the app knows them.
      const gone = removedStore.blocked(), blocked = [...gone], copies = localIndex().index;
      const goneCopies = copies ? copies.items.map((it) => it.id).filter((id) => !kirtanLocal.kirtanOf(copies, id, gone)).map((id) => `local:${id}`) : [];
      return { ids: blocked.filter((id) => id.startsWith('library:')).map((id) => id.slice(8)), lists: [...blocked.filter((id) => id.startsWith('list:')).map((id) => id.slice(5)), ...goneCopies], names };
      });
    }
    if (parts[1] === 'pictures' && parts[2]) return pictures.serve(req, res, { row: publicRows('pictures').find((p) => String(p.id) === parts[2]), dir: DATA_DIR, send, more: parts[3], size: url.searchParams.get('size') });
    if (req.method === 'GET' && isCollection(parts[1])) return sendBuilt(req, res, () => publicRows(parts[1]), { cache: 'no-cache' });

    // admin
    if (parts[1] === 'admin') {
      if (parts[2] === 'login' && req.method === 'POST') {
        const ip = addressOf(req);
        if (DEFAULT_PASSWORD && (!isLoopback(ip) || !isLoopback(req.socket.remoteAddress || '') || viaTunnel(req))) return send(res, 403, { error: 'Set ADMIN_PASSWORD on the server first. With the default password, sign-in works only on the server itself, at http://localhost (not through a tunnel or another address).' });
        const TOO_MANY = { error: 'Too many attempts. Try later.' };
        const { name, password, device } = await body(req, 10_000);
        const key = signins.keyOf(signinAddress(req), device);
        if (!(await signins.slow(key))) return send(res, 429, TOO_MANY);
        // Looked at after the wait and in one go with the comparison, so many tries sent at once cannot slip through.
        if (signins.blocked(key)) return send(res, 429, TOO_MANY);
        // Only text is a password: String(['pw']) is 'pw', so a list holding the password must not match it.
        // With a name it is a helper (their own password, backend/helpers.js); with none it is the owner.
        if (typeof name === 'string' && name.trim()) {
          signins.miss(key); // counted before the slow comparison, taken back when the password is right
          const h = await helpers.signIn(name, password);
          if (!h) return send(res, 401, { error: 'Wrong name or password' });
          signins.right(key);
          return send(res, 200, { token: makeToken(h), device: signins.remember(device), name: h.name, owner: false });
        }
        if (typeof password !== 'string' || !safeEq(password, ADMIN_PASSWORD)) { signins.miss(key); return send(res, 401, { error: 'Wrong password' }); }
        return send(res, 200, { token: makeToken(), device: signins.remember(device), name: helpersMod.OWNER.name, owner: true });
      }
      // A player cannot send headers, so the private library's audio alone also takes the owner's token as ?t=. Same token,
      // same check, same expiry; it is never logged (the request log keeps only the path).
      const audioToken = parts[2] === 'local-library' && parts[3] === 'audio' && (req.method === 'GET' || req.method === 'HEAD') ? url.searchParams.get('t') || '' : '';
      const tok = (req.headers.authorization || '').replace('Bearer ', '') || audioToken;
      const by = whoIs(tok);
      if (!by) return send(res, 401, { error: 'Unauthorized' }, { 'Cache-Control': 'no-store' });
      req.stillIn = () => !!whoIs(tok); // asked again when a slow body has arrived: a helper removed meanwhile changes nothing
      if (!by.owner && helpersMod.OWNER_ONLY.has(parts[2])) return send(res, 403, { error: 'Only the owner can do this.' }, { 'Cache-Control': 'no-store' });
      if (!changelog.isChange(req.method, parts)) return await adminRoute(req, res, parts, url, by);
      return await changes.run({ by }, () => { writeDownWhenDone(req, res, parts, by); return adminRoute(req, res, parts, url, by); });
    }
    send(res, 404, { error: 'not found' });
  } catch (e) {
    // Messages written for people (a missing field, "Request too large") are shown; a fault inside the server (a
    // TypeError, a file error with a path in it) answers a plain 500 and its details go to the log only (backend/httperror.js).
    const a = httpError.describe(e);
    if (a.internal) console.error(`${req.method} ${String(req.url).split('?')[0].slice(0, 200)} failed:`, e && e.stack ? e.stack : e);
    if (res.headersSent) return res.end();
    // A person who opened a page in the browser sees a page, not JSON.
    if (a.internal && guard.wantsPage(req)) return guard.backSoon(req, res, 500);
    send(res, a.status, a.body);
  }
}));
// A tunnel or proxy keeps its connections to this server open and uses them again (cloudflared for 90 seconds). Node
// closes a quiet one after 5 seconds, and a request sent in that very moment is dropped: the visitor sees a broken page.
// So this server waits longer than they do. (headersTimeout must be the longer of the two on some Node versions.)
server.keepAliveTimeout = 95_000;
server.headersTimeout = 100_000;
server.on('error', (e) => {
  if (server.listening) return console.error('Server error (it goes on):', e);
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use: is the backend running already?` : e);
  process.exit(1);
});

// Source page credits shipped with the app: applied once, listed under Moves history so they can be undone.
try { if (pageCredits.batch) ragiStore.seed(pageCredits.batch, pageCredits.items, ragiBases()); } catch (e) { console.error('ragi page credits not applied:', e.message); }
server.listen(PORT, () => console.log(`Sangat Saathi backend on http://localhost:${PORT}  (dashboard: /admin)`));
