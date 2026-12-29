// Sections waiting for the owner's review (owner request v4, 1 Dec 2026, part 2).
// Each new section has its own dashboard switch with three values:
//   on      everyone sees it (after the owner has approved it)
//   off     nobody sees it
//   review  the default: waiting for review. Seen only through a review server (the preview build: started with
//           REVIEW_BUILD=1), never by public users. The public server sends the switch as 'off' and leaves the rows out.
// Zero dependencies; used by server.js and officiallinks.js, tested by backend/review.test.js.

const VALUES = ['review', 'on', 'off'];

// The switches, the collection each one shows, and its dashboard label.
const FLAGS = [
  { key: 'feat_sakhis_more', label: 'Sakhis: Punjabi and Hindi, and the new sakhis (all ten Gurus, Bhai Mani Singh, Baba Deep Singh, Baba Banda Singh Bahadur)' },
  { key: 'feat_historic_gurdwaras', label: 'Historical Gurdwaras of India and Pakistan (list, history in our own words, search, map)', collection: 'historic_gurdwaras' },
  { key: 'feat_personalities', label: 'Sikh personalities and martyrs (our own short pages, in Sikh History)', collection: 'personalities' },
  { key: 'feat_sikh_terms', label: 'Sikh terms and meanings (English, Punjabi, Hindi; searchable)', collection: 'sikh_terms' },
  { key: 'feat_about_sikhism', label: 'About Sikhism (a short introduction in English, Punjabi and Hindi)', collection: 'about_sikhism' },
  // The gaps against other Sikh apps (27 December 2026): our own words, and pictures whose licence was read on their own page.
  { key: 'feat_guru_facts', label: 'Facts about each Guru (parents, family, towns, joti jot; on the Guru pages)', collection: 'guru_facts' },
  { key: 'feat_pictures', label: 'Pictures of the Gurus and the Gurdwaras (old paintings and photos with a free licence)', collection: 'pictures' },
  { key: 'feat_questions', label: 'Common questions about Sikhi, with short answers', collection: 'questions' },
  { key: 'feat_journeys', label: 'Journeys of Guru Nanak Dev Ji (each stop, with its map)', collection: 'journeys' },
  // Short pages with a picture, and the names in our own texts that open them (27 December 2026).
  { key: 'feat_topics', label: 'Know Sikhi (short pages about people, places and ideas, which names in our own texts open)', collection: 'topics' },
  { key: 'feat_sangrand', label: 'Sangrand Hukamnama (the month\'s pauri of Barah Maha Majh from BaniDB, on the Hukamnama screen)' },
  { key: 'feat_gatka_turban', label: 'Gatka and turban tying videos (official embeds with credit, in Videos)' },
];
const KEYS = FLAGS.map((f) => f.key);

// The sakhi fields that are new and waiting for review: Punjabi and Hindi text, and where the facts were checked.
const SAKHI_LANG_FIELDS = ['titlePa', 'summaryPa', 'bodyPa', 'lessonPa', 'titleHi', 'summaryHi', 'bodyHi', 'lessonHi'];
// A recording without the name of its reader is not sent (nobody would know whose voice it is, or that it may be used).
const withReader = (r) => { if (!r || String(r.audioBy || '').trim() || !(r.audio || r.audioPa || r.audioHi)) return r; const o = { ...r }; for (const k of ['audio', 'audioPa', 'audioHi']) delete o[k]; return o; };

const reviewServer = (env = process.env) => env.REVIEW_BUILD === '1';

// What the app may show for one switch value on this server.
function visible(value, env = process.env) {
  if (value === 'on') return true;
  if (value === 'review') return reviewServer(env);
  return false;
}

// The config the app receives: a review switch is sent as 'review' on a review server (the app shows it with a
// "Waiting for review" note), and as 'off' everywhere else.
function publicConfig(config, env = process.env) {
  const out = { ...config };
  for (const k of KEYS) if (out[k] === 'review' && !reviewServer(env)) out[k] = 'off';
  // Sangrand audio (owner v5, part 2.3): sent only with a permission or licence note, and only when it plays inside
  // the app (an https file or stream, or an allowed official player). The note itself stays in the dashboard.
  const a = sangrandAudio(config);
  out.sangrand_audio_url = a ? a.url : '';
  out.sangrand_audio_title = a ? a.title : '';
  delete out.sangrand_audio_permission;
  return out;
}

// The Sangrand reading's audio, as the dashboard set it, or null when it may not be played (no permission note, or a
// source that cannot play inside the app).
const SANGRAND_FIELDS = ['sangrand_audio_url', 'sangrand_audio_title', 'sangrand_audio_permission'];
function sangrandAudioCheck(url) {
  if (!url) return '';
  const M = require('./mediaresolve');
  const r = M.resolveMedia(url, { stream: 'any' });
  return (r.kind === 'native-audio' && r.https) || r.kind === 'official-embed' ? '' : 'must be an https audio file or stream, or a YouTube, SoundCloud, Spotify or Apple Music player (' + (r.reason || 'cannot play inside the app') + ')';
}
function sangrandAudio(config) {
  const url = String((config && config.sangrand_audio_url) || '').trim();
  const note = String((config && config.sangrand_audio_permission) || '').trim();
  if (!url || !note || sangrandAudioCheck(url)) return null;
  const M = require('./mediaresolve');
  const r = M.resolveMedia(url, { stream: 'any' });
  return { url: r.kind === 'official-embed' ? r.url : url, title: String(config.sangrand_audio_title || '').trim(), kind: r.kind };
}

// Each new item also has its own review value (owner request v5, part 2.1, the Review queue in the dashboard):
//   needs review  waiting: shown only by a review server (the preview build)
//   checked       approved by the owner: shown to everyone once its section's switch is on
//   hidden        hidden by the owner: shown to nobody
// So a section switched on shows the public only its approved items: new history and learning pages stay hidden from
// the public until the owner approves them (owner rule 7).
const ITEM_REVIEW = ['needs review', 'checked', 'hidden'];
const ITEM_COLLECTIONS = ['sakhis', ...FLAGS.filter((f) => f.collection).map((f) => f.collection)];
function itemVisible(r, env = process.env) {
  const v = r && r.review;
  if (v === 'hidden') return false;
  if (v === 'needs review') return reviewServer(env);
  return true;
}

// The rows the app receives for one collection.
function gateRows(collection, rows, config, env = process.env) {
  const list = Array.isArray(rows) ? rows : [];
  const flag = FLAGS.find((f) => f.collection === collection);
  if (flag) return visible(config && config[flag.key], env) ? list.filter((r) => itemVisible(r, env)) : [];
  if (collection === 'sakhis' && !visible(config && config.feat_sakhis_more, env)) {
    // The approved English stories only: new rows wait for review, and so do the Punjabi and Hindi texts.
    return list.filter((r) => r && r.review !== 'needs review' && r.review !== 'hidden').map((r) => {
      const o = { ...r };
      for (const k of SAKHI_LANG_FIELDS) delete o[k];
      delete o.audioPa; delete o.audioHi;
      return withReader(o);
    });
  }
  if (collection === 'sakhis') return list.filter((r) => itemVisible(r, env)).map(withReader);
  return list;
}

// ---------- the Review queue (dashboard; owner request v5, part 2.1) ----------
// The part of a sheet that is shown: left, top, width and height as parts of it, and the part's own shape.
function cropOf(r) {
  const n = String(r.crop || '').split(',').map(Number), s = /^(\d+)x(\d+)$/.exec(String(r.size || ''));
  if (n.length !== 4 || !s || !n.every((v) => v >= 0 && v <= 1) || !n[2] || !n[3]) return null;
  return { x: n[0], y: n[1], w: n[2], h: n[3], ratio: (n[2] * s[1]) / (n[3] * s[2]) };
}
const titleOf = (r) => String((r && (r.title || r.name || r.term || r.heading || r.question || r.place)) || '').trim();
// A video row may be published only with a recorded permission or licence (owner v5, part 2.2): its licence field
// says who allows it, not the starter list's "owner to ask".
const NO_PERMISSION = /^\s*(owner to ask|unknown|none|tbc|todo)?\s*$/i;
const hasPermission = (r) => !NO_PERMISSION.test(String((r && r.license) || ''));
const count = (out, v) => { out.total++; if (v === 'needs review') out.waiting++; else if (v === 'hidden') out.hidden++; else out.approved++; };

// load(collection) -> rows; config -> the switches; videoRows -> the Videos: official links rows (Gatka, Turban tying).
function queue(load, config, videoRows = [], env = process.env) {
  const sections = FLAGS.map((f) => {
    const col = f.collection || (f.key === 'feat_sakhis_more' ? 'sakhis' : f.key === 'feat_gatka_turban' ? 'videos_links' : '');
    const out = { key: f.key, label: f.label, value: (config && config[f.key]) || 'review', collection: col, total: 0, waiting: 0, approved: 0, hidden: 0, items: [] };
    if (col === 'videos_links') {
      for (const r of (videoRows || []).filter((x) => x && ['Gatka', 'Turban tying'].includes(x.section))) {
        const st = String(r.status || 'shown');
        const v = st === 'shown' ? 'checked' : st === 'hidden' ? 'hidden' : 'needs review';
        count(out, v);
        out.items.push({ id: String(r.id), title: titleOf(r), review: v, section: r.section, licence: String(r.license || '').trim(), permission: hasPermission(r) });
      }
    } else if (col) {
      for (const r of load(col) || []) {
        const v = r.review === 'needs review' || r.review === 'hidden' ? r.review : 'checked';
        // An older approved English sakhi (no Punjabi or Hindi yet) is not a new item.
        if (col === 'sakhis' && v === 'checked' && !r.titlePa && !r.titleHi) continue;
        count(out, v);
        // A picture is approved by eye: its own page (the picture large, who made it, the licence) opens from the queue.
        if (col === 'pictures') out.items.push({ id: String(r.id), title: titleOf(r), review: v, sources: !!r.licence, page: /^https:\/\//.test(r.page || '') ? r.page : '', licence: String(r.licence || ''), maker: String(r.maker || ''), date: String(r.date || ''), note: String(r.note || ''), crop: cropOf(r), guru: String(r.guru || ''), file: String((load(col).find((x) => x.image && x.image === r.image) || r).id) });
        else out.items.push({ id: String(r.id), title: titleOf(r), review: v, sources: !!String(r.sources || '').trim() });
      }
    }
    return out;
  });
  const sum = (k) => sections.reduce((n, x) => n + x[k], 0);
  return { sections, total: sum('total'), waiting: sum('waiting'), approved: sum('approved'), hidden: sum('hidden'), reviewServer: reviewServer(env) };
}

// One queue action on rows. action: approve | hide | wait. Returns { rows, changed, refused }.
// Videos rows use their status (shown / hidden / needs review), and approve needs a permission or licence note.
function applyAction(collection, rows, ids, action) {
  if (!['approve', 'hide', 'wait'].includes(action)) throw new Error('action must be approve, hide or wait');
  const want = new Set((ids || []).map(String));
  const out = []; let changed = 0; const refused = [];
  for (const r of rows || []) {
    if (!want.has(String(r.id))) { out.push(r); continue; }
    if (collection === 'videos_links') {
      if (action === 'approve' && !hasPermission(r)) { refused.push(String(r.id)); out.push(r); continue; }
      const status = action === 'approve' ? 'shown' : action === 'hide' ? 'hidden' : 'needs review';
      if (r.status !== status) changed++;
      out.push({ ...r, status });
    } else {
      const review = action === 'approve' ? 'checked' : action === 'hide' ? 'hidden' : 'needs review';
      if (r.review !== review) changed++;
      out.push({ ...r, review });
    }
  }
  return { rows: out, changed, refused };
}

module.exports = { VALUES, FLAGS, KEYS, SAKHI_LANG_FIELDS, ITEM_REVIEW, ITEM_COLLECTIONS, SANGRAND_FIELDS, visible, itemVisible, publicConfig, gateRows, reviewServer, queue, applyAction, hasPermission, sangrandAudio, sangrandAudioCheck };
