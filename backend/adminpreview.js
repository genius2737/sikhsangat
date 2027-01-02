// Preview in the dashboard: see and hear what the app gives people, row by row, read-only, and check every feature.
//   1. previewHtml(kind, row): one item drawn the way the app draws it (Sakhis, Gurus, Calendar, Names, Learn, Harmonium,
//      Vyakhya, Radio, Kirtan, Announcements, TV lists, ...), for the side panel in /admin.
//   2. Harmonium: the app's own sound (the additive synthesis of scripts/make-harmonium-sounds.js, the same 30 ms attack,
//      160 ms release and 0.6 gain as src/harmonium/audio.ts) and its sargam parser (parseSargam in src/harmonium/logic.ts).
//      The browser makes the sound itself: no sound file is sent, downloaded or stored.
//   3. Subliminal Affirmation, phone (src/affirmations/logic.ts) and TV (tv/app/js/logic.js): the same timing, soft fades,
//      volume caps and the 3-flashes-a-second limit, so the preview never does more than the app.
//   4. FEATURES: one row per feat_ switch for the Feature check page (public API it uses, what should work, where it opens).
// Copies of app values are checked against the app's own files by backend/adminpreview.test.js.
// Zero dependencies. Used by server.js (Node) and inlined into admin.html by sendAdmin (browser: window.AdminPreview).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AdminPreview = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const s = (v) => (v == null ? '' : String(v)).trim();
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // ---------- the app's own small helpers (copies; see the test) ----------
  const paragraphs = (t) => s(t).split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean); // sakhis, gurus
  const teachingsList = (t) => s(t).split('\n').map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean);
  const readingTime = (t = '') => `${Math.max(1, Math.round(String(t).trim().split(/\s+/).length / 200))} min read`; // src/ui.tsx
  const CATEGORY_COLOR = { Gurpurab: '#9A6B00', Historical: '#B4533C', Shaheedi: '#D64550', Bhagat: '#8B72CF', Sangrand: '#3E86B8',
    Puranmashi: '#7C8894', Masya: '#6F808E', Panchami: '#728325', Other: '#4F8A7B' }; // src/calendar/logic.ts
  const genderLabel = (g) => (g === 'M' ? 'Boy' : g === 'F' ? 'Girl' : 'Boy or girl'); // src/names/logic.ts
  const publicNote = (note) => s(note).replace(/^\s*starter date:?\s*verify before publishing\.?\s*/i, ''); // src/calendar/logic.ts
  const fourDigits = (t) => (s(t).match(/\d{4}/g) || []).map(Number);
  function gurushipLabel(g) { // src/gurus/logic.ts (lifeYears + guruship)
    const [born, died] = fourDigits(g.years);
    const start = fourDigits(g.gurgaddi)[0] ?? born;
    if (start == null || died == null || died < start) return s(g.gurgaddi);
    const span = died - start;
    return `${start} – ${died} (${span < 1 ? 'under a year' : span === 1 ? 'about 1 year' : `about ${span} years`})`;
  }
  // Calendar dates: MM-DD every year, YYYY-MM-DD one year only (parseDate / nextOccurrence in src/calendar/logic.ts).
  function nextDate(dateText, now = new Date()) {
    const m = /^(?:(\d{4})-)?(\d{2})-(\d{2})$/.exec(s(dateText));
    if (!m) return null;
    const year = m[1] ? Number(m[1]) : null, month = Number(m[2]) - 1, day = Number(m[3]);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const at = (y) => { const d = new Date(y, month, day); return d.getMonth() === month ? d : null; };
    if (year !== null) { const d = at(year); return d && d >= today ? d : d ? { past: d } : null; }
    for (let y = today.getFullYear(); y < today.getFullYear() + 8; y++) { const d = at(y); if (d && d >= today) return d; }
    return null;
  }
  const DAY_MS = 86400000;
  const countdown = (days) => (days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`);

  // Nitnem banis: a copy of NITNEM in src/data/nitnem.ts (ids verified against BaniDB there).
  const NITNEM = [
    { id: 2, title: 'Japji Sahib', gurmukhi: 'ਜਪੁਜੀ ਸਾਹਿਬ', when: 'Morning' },
    { id: 4, title: 'Jaap Sahib', gurmukhi: 'ਜਾਪੁ ਸਾਹਿਬ', when: 'Morning' },
    { id: 6, title: 'Tav-Prasad Savaiye', gurmukhi: 'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਸ੍ਰਾਵਗ ਸੁੱਧ)', when: 'Morning' },
    { id: 9, title: 'Chaupai Sahib', gurmukhi: 'ਬੇਨਤੀ ਚੌਪਈ ਸਾਹਿਬ', when: 'Morning' },
    { id: 10, title: 'Anand Sahib', gurmukhi: 'ਅਨੰਦੁ ਸਾਹਿਬ', when: 'Morning' },
    { id: 21, title: 'Rehras Sahib', gurmukhi: 'ਰਹਰਾਸਿ ਸਾਹਿਬ', when: 'Evening' },
    { id: 23, title: 'Kirtan Sohila', gurmukhi: 'ਸੋਹਿਲਾ ਸਾਹਿਬ', when: 'Night' },
  ];
  // Ardas closes the list while feat_nitnem_ardas is on (a copy of ARDAS there). adminpreview.test.js holds both to the app's.
  const ARDAS = { id: 24, title: 'Ardas', gurmukhi: 'ਅਰਦਾਸ', when: 'Night' };
  const nitnemList = (config) => (!config || config.feat_nitnem_ardas === 'on' ? [...NITNEM, ARDAS] : NITNEM);
  const BANIDB = 'https://api.banidb.com/v2';
  const PROBE_QUERY = encodeURIComponent('[out:json][timeout:10];node(1);out ids;');
  // BaniDB lines -> { id, gurmukhi, english, translit } as toVerse in src/api/banidb.ts does.
  const pick = (...v) => v.find((x) => typeof x === 'string' && x.trim().length > 0) || '';
  function toVerse(raw, i = 0) {
    const line = raw && raw.verse && (raw.verse.verseId != null || raw.verse.verse) ? raw.verse : raw || {};
    const en = (line.translation && line.translation.en) || {}, tl = line.transliteration || {};
    return {
      id: String(line.verseId ?? (raw && raw.verseId) ?? (raw && raw.id) ?? i),
      gurmukhi: pick(line.verse && line.verse.unicode, line.unicode, line.gurmukhi && line.gurmukhi.unicode),
      english: pick(en.bdb, en.ssk, en.ms, line.translation && line.translation.english && line.translation.english.default),
      translit: pick(tl.en, tl.english, tl.english && tl.english.text),
    };
  }
  const baniVerses = (j) => (Array.isArray(j && j.verses) ? j.verses : []).map(toVerse).filter((v) => v.gurmukhi);

  // Granths and Banis (feat_sources): a copy of the folder rules in src/sources/logic.ts (buildFolders), so the Feature
  // check can compare BaniDB's live /banis list with what the app shows and list every folder placement still to be
  // confirmed by a granthi. backend/adminpreview.test.js checks this copy against the app's own on the same list.
  const SOURCES_NITNEM = [2, 4, 6, 9, 10, 21, 23];
  const SOURCES_DASAM = [4, 6, 7, 8, 9, 12, 13, 19, 25, 26, 29, 53];
  const SOURCES_DASAM_REVIEW = [5];
  const SOURCES_REVIEW = [
    ['vaaran', (id) => id === 50 || id === 51 || (id >= 86 && id <= 107)],
    ['baarahmaha', (id) => id === 27 || id === 28],
    ['saloks', (id) => id === 30 || id === 77 || id === 78],
    ['savaiye', (id) => id >= 79 && id <= 85],
    ['raags', (id) => id >= 55 && id <= 76],
  ];
  const SOURCES_FOLDER_NAME = { nitnem: 'Nitnem', sukhmani: 'Sukhmani Sahib', dasam: 'Dasam Bani', vaaran: 'Vaaran', baarahmaha: 'Baarah Maha', other: 'Other banis', saloks: 'Saloks', raags: 'Banis by raag', savaiye: 'Savaiye' };
  const SOURCES_FIXED = ['nitnem', 'sukhmani', 'dasam', 'vaaran', 'baarahmaha'];
  function sourceFolders(list) {
    const banis = (Array.isArray(list) ? list : []).filter((b) => b && Number.isInteger(b.ID));
    const map = new Map();
    const add = (f, id, review) => { if (!map.has(f)) map.set(f, []); map.get(f).push({ id, review }); };
    for (const id of SOURCES_NITNEM) if (banis.some((b) => b.ID === id)) add('nitnem', id, false);
    for (const b of banis) {
      if (SOURCES_DASAM.includes(b.ID)) { add('dasam', b.ID, false); continue; }
      if (SOURCES_DASAM_REVIEW.includes(b.ID)) { add('dasam', b.ID, true); continue; }
      if (b.ID === 31) { add('sukhmani', b.ID, false); continue; }
      if (SOURCES_NITNEM.includes(b.ID)) continue;
      const rule = SOURCES_REVIEW.find(([, test]) => test(b.ID));
      add(rule ? rule[0] : 'other', b.ID, true);
    }
    const firstPos = (f) => banis.findIndex((b) => map.get(f).some((e) => e.id === b.ID));
    const rest = [...map.keys()].filter((f) => !SOURCES_FIXED.includes(f)).sort((a, b) => firstPos(a) - firstPos(b));
    return [...SOURCES_FIXED, ...rest].filter((f) => map.has(f)).map((f) => ({ id: f, ids: map.get(f).map((e) => e.id), review: map.get(f).filter((e) => e.review).map((e) => e.id) }));
  }
  // The Feature check note for /banis: BaniDB's count against what the app shows, anything missing, and placements to confirm.
  function sourcesCheck(list) {
    const banis = (Array.isArray(list) ? list : []).filter((b) => b && Number.isInteger(b.ID));
    const folders = sourceFolders(banis);
    const shown = new Set(folders.flatMap((f) => f.ids));
    const missing = banis.filter((b) => !shown.has(b.ID));
    const name = (id) => { const b = banis.find((x) => x.ID === id); return `${id} ${s(b && b.gurmukhiUni)}`.trim(); };
    const review = folders.filter((f) => f.review.length).map((f) => `${SOURCES_FOLDER_NAME[f.id]}: ${f.review.map(name).join(', ')}`);
    return {
      api: banis.length, shown: shown.size, missing: missing.map((b) => b.ID),
      note: `${banis.length} banis in BaniDB, ${shown.size} shown in the app. ${missing.length ? `Missing: ${missing.map((b) => name(b.ID)).join(', ')}.` : 'None missing.'}`
        + (review.length ? ` Folder placement to be confirmed by a granthi (BaniDB gives no folders): ${review.join('; ')}.` : ''),
    };
  }
  const hukamVerses = (j) => (Array.isArray(j && j.shabads) ? j.shabads : []).flatMap((x) => (Array.isArray(x && x.verses) ? x.verses : [])).map(toVerse).filter((v) => v.gurmukhi);

  // ---------- Learn Harmonium: notation (copy of parseSargam in src/harmonium/logic.ts) ----------
  const KEY_COUNT = 37, MIDDLE_SA = 12, BASE_MIDI = 48;
  const LETTERS = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, P: 7, d: 8, D: 9, n: 10, N: 11 };
  const keyOfOffset = (o) => { const k = MIDDLE_SA + o; return k >= 0 && k < KEY_COUNT ? k : null; };
  function parseNote(raw) {
    const m = /^([SRGMPDNrgdnm])(#?)([',]*)$/.exec(raw);
    if (!m) return { error: 'is not a note' };
    const [, letter, sharp, marks] = m;
    if (letter === 'm') return { error: 'is not a note: write M for Ma or M# for tivra Ma' };
    if (sharp && letter !== 'M') return { error: 'only Ma can be tivra (M#)' };
    if (marks.includes("'") && marks.includes(',')) return { error: "cannot be both high (') and low (,)" };
    const octave = [...marks].reduce((n, c) => n + (c === "'" ? 1 : -1), 0);
    const offset = LETTERS[letter] + (sharp ? 1 : 0) + octave * 12;
    if (keyOfOffset(offset) == null) return { error: 'is outside the three octaves (lowest S, , highest S\'\')' };
    return { offset };
  }
  function parseSargam(text) {
    const tokens = String(text ?? '').replace(/\|\|?/g, ' ').trim().split(/\s+/).filter(Boolean);
    const events = [], errors = [];
    if (tokens.length > 600) return { events: [], beats: 0, errors: ['Too long: at most 600 notes'] };
    let at = 0;
    tokens.forEach((tok, i) => {
      const where = `Note ${i + 1} "${tok}"`;
      if (tok === '-') {
        const last = events[events.length - 1];
        if (!last) { errors.push(`${where}: a hold (-) needs a note before it`); return; }
        last.beats += 1; at += 1; return;
      }
      const [body, len, extra] = tok.split(':');
      let beats = 1;
      if (len !== undefined) {
        beats = Number(len);
        if (extra !== undefined || !/^\d+(\.\d{1,2})?$/.test(len) || !(beats > 0 && beats <= 16)) { errors.push(`${where}: beats after : must be a number from 0.25 to 16`); return; }
      }
      if (body === '_') { events.push({ kind: 'rest', offsets: [], beats, start: at, text: tok }); at += beats; return; }
      const offsets = [];
      for (const p of body.split('+')) {
        const r = parseNote(p);
        if (r.error) { errors.push(`${where}: "${p}" ${r.error}`); return; }
        if (!offsets.includes(r.offset)) offsets.push(r.offset);
      }
      events.push({ kind: offsets.length > 1 ? 'chord' : 'note', offsets, beats, start: at, text: tok });
      at += beats;
    });
    if (!errors.length && !events.some((e) => e.kind !== 'rest')) errors.push('Write at least one note');
    let t = 0;
    for (const e of events) { e.start = t; t += e.beats; }
    return { events: errors.length ? [] : events, beats: errors.length ? 0 : t, errors };
  }
  const clampBpm = (n, fallback = 70) => (typeof n === 'number' && Number.isFinite(n) ? Math.round(Math.min(200, Math.max(30, n))) : fallback);
  const beatMs = (bpm) => 60000 / clampBpm(bpm);
  // What to play: each sounding event as MIDI pitches with its start and length in ms (Sa = C, as the app starts).
  function harmoniumPlan(notation, tempo, shift = 0) {
    const p = parseSargam(notation), b = beatMs(Number(tempo));
    return { errors: p.errors, beats: p.beats, ms: p.beats * b, notes: p.events.map((e, i) => ({ i, text: e.text, rest: e.kind === 'rest', start: e.start * b, dur: e.beats * b,
      midis: e.offsets.map((o) => BASE_MIDI + MIDDLE_SA + o + shift) })) };
  }
  // Tokens as written (bar lines kept), each sounding token numbered so the preview can light the note being played.
  function notationTokens(notation) {
    let n = 0;
    return String(notation ?? '').trim().split(/\s+/).filter(Boolean).map((t) => (/^\|\|?$/.test(t) ? { text: t, bar: true, i: -1 } : t === '-' ? { text: t, hold: true, i: n - 1 } : { text: t, i: n++ }));
  }

  // ---------- Learn Harmonium: the sound (copy of scripts/make-harmonium-sounds.js, the files in assets/harmonium) ----------
  const SOUND = { RATE: 22050, LOW: 43, HIGH: 90, LOOP_SECONDS: 0.8, FADE: 1800, ATTACK_MS: 30, RELEASE_MS: 160, VOICE_GAIN: 0.6 };
  function rng(seed) {
    let x = seed >>> 0 || 1;
    return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296 - 0.5; };
  }
  function harmonics(f) {
    const out = [];
    for (let h = 1; h * f < 0.42 * SOUND.RATE && h <= 24; h++) {
      const hz = h * f;
      const slope = 1 / Math.pow(h, 0.85);
      const bump = 1 + 0.9 * Math.exp(-Math.pow((hz - 1200) / 700, 2));
      const top = 1 / (1 + Math.pow(hz / 4000, 3));
      out.push({ h, a: slope * bump * top * (h % 2 === 0 ? 0.75 : 1) });
    }
    return out;
  }
  function normalise(x, rms, peak) {
    let sum = 0, max = 0;
    for (const v of x) { sum += v * v; max = Math.max(max, Math.abs(v)); }
    const g = Math.min(rms / Math.sqrt(sum / x.length || 1), peak / (max || 1));
    return x.map((v) => v * g);
  }
  // One note as a seamless loop of samples (-1..1) at SOUND.RATE. null outside the app's range (G2 to F#6).
  function renderNote(midi) {
    if (!(midi >= SOUND.LOW && midi <= SOUND.HIGH)) return null;
    const RATE = SOUND.RATE, FADE = SOUND.FADE;
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const cycles = Math.max(1, Math.round(f * SOUND.LOOP_SECONDS));
    const n = Math.round((cycles / f) * RATE);
    const beat = 1 / (n / RATE);
    const parts = harmonics(f);
    const noise = rng(midi * 7919);
    const total = n + FADE;
    const raw = new Float64Array(total);
    const ph = parts.map((p, i) => (i * 2.399) % (2 * Math.PI));
    let lp = 0;
    for (let i = 0; i < total; i++) {
      const t = i / RATE;
      let v = 0;
      for (let k = 0; k < parts.length; k++) {
        const { h, a } = parts[k];
        v += a * Math.sin(2 * Math.PI * h * f * t + ph[k]);
        v += 0.55 * a * Math.sin(2 * Math.PI * h * (f + beat) * t + ph[k] * 1.7);
      }
      lp += 0.08 * (noise() - lp);
      raw[i] = v + lp * 0.6;
    }
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) out[i] = raw[i];
    for (let i = 0; i < FADE; i++) {
      const w = Math.sin((i / FADE) * Math.PI / 2);
      out[i] = raw[i] * w + raw[n + i] * Math.cos((i / FADE) * Math.PI / 2);
    }
    return normalise(out, 0.32, 0.7);
  }
  // The preview's own volume never goes above this share of the computer's volume.
  const HARMONIUM_MAX_VOLUME = 0.8;

  // ---------- Subliminal Affirmation: phone (copies of src/affirmations/logic.ts) ----------
  const PHONE = {
    SPEEDS: { slow: 10000, normal: 7000, quick: 4500 }, MODES: ['normal', 'whisper', 'silent'],
    FADE_MS: 600, FLASH_MS: 1500, MIN_FLASH_GAP_MS: 334,
    SAFE_MAX: 0.8, WHISPER_MIN: 0.15, WHISPER_RATIO: 0.4, SILENT_VOICE: 0.06, SILENT_BG_MAX: 0.5, NOISE_BED: 0.12,
    VOICE_VOLUME: 0.6, // DEFAULT_PREFS.voiceVolume
    THEMES: ['calm', 'confidence', 'gratitude', 'health', 'focus', 'sleep', 'courage'],
    SCHEME: { bg: '#F5EFE4', fg: '#12303F', sub: '#4F6470' }, // SCHEMES.cream.light, the default
  };
  const durationFor = (text, speed) => Math.max(PHONE.SPEEDS[speed] ?? PHONE.SPEEDS.normal, s(text).split(/\s+/).filter(Boolean).length * 500 + 2000);
  const visibleFor = (mode, duration) => (mode === 'silent' ? Math.min(duration, PHONE.FLASH_MS + 2 * PHONE.FADE_MS) : duration);
  function flashOpacity(mode, into, duration, still) {
    const shown = visibleFor(mode, duration);
    if (into < 0 || into >= shown) return 0;
    if (still) return 1;
    return Math.max(0, Math.min(1, (into + 1) / PHONE.FADE_MS, (shown - into) / PHONE.FADE_MS));
  }
  // Volumes for the phone preview: a voice (Silent always has its quiet spoken layer), no background track, so Silent
  // sits on the soft noise bed, as in the app without a track (mix in src/affirmations/logic.ts).
  function phoneMix(mode, voiceOn = true) {
    let voice = voiceOn || mode === 'silent' ? PHONE.VOICE_VOLUME : 0, noise = 0; // voiceIn: Silent always speaks
    if (!voice) return { voice: 0, noise: 0 };
    if (mode === 'whisper') voice = clamp(Math.min(voice, voice * PHONE.WHISPER_RATIO), PHONE.WHISPER_MIN, PHONE.SAFE_MAX);
    if (mode === 'silent') { voice = PHONE.SILENT_VOICE; noise = PHONE.NOISE_BED; }
    const r = (v) => Math.round(clamp(v, 0, PHONE.SAFE_MAX) * 100) / 100;
    return { voice: r(voice), noise: r(noise) };
  }

  // The soft noise bed under Silent mode (noiseBedWav in src/affirmations/logic.ts, as samples): brown noise, gently
  // low-passed, end crossfaded into start so it loops, peak NOISE_PEAK of full scale before the (low) player volume.
  const NOISE_PEAK = 0.5;
  function noiseBed(seconds = 10, rate = 11025, seed = 1) {
    const n = Math.max(1, Math.round(seconds * rate));
    const fade = Math.min(Math.round(rate * 0.5), Math.floor(n / 2));
    let x = (Math.floor(seed) >>> 0) || 1;
    const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296 * 2 - 1; };
    const raw = new Float64Array(n + fade);
    let walk = 0, lp = 0;
    for (let i = 0; i < raw.length; i++) { walk = walk * 0.995 + rnd() * 0.1; lp += (walk - lp) * 0.2; raw[i] = lp; }
    const out = raw.slice(0, n);
    for (let i = 0; i < fade; i++) { const t = i / fade; out[i] = out[i] * t + raw[n + i] * (1 - t); }
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
    const g = peak > 0 ? NOISE_PEAK / peak : 0;
    for (let i = 0; i < n; i++) out[i] = Math.round(out[i] * g * 32767) / 32767; // the app's file is 16-bit
    return out;
  }

  // ---------- Subliminal Affirmation: TV (copies of tv/app/js/logic.js) ----------
  // The TV's subtle mode: small, faint words (VIS of full strength by default), silent unless Quiet voice is chosen.
  const TV = {
    SPEEDS: { slow: 10000, normal: 7000, quick: 4500 }, MODES: ['silent', 'voice'],
    MIN_INTERVAL_MS: 334, FADE_MS: 600, HOLD_MS: 1500, MAX_OPACITY: 0.95, SAFE_MAX: 0.5, BED_LOWPASS_HZ: 900,
    VIS: 0.25, VOICE: 0.05, VOICE_MAX: 0.35,
    MAX_LINES: 100,
  };
  const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  function tvFlashPlan(interval) {
    const iv = Math.max(TV.MIN_INTERVAL_MS, typeof interval === 'number' && interval > 0 ? interval : TV.SPEEDS.normal);
    const visible = Math.min(Math.round(iv * 0.8), TV.HOLD_MS + 2 * TV.FADE_MS), fade = Math.min(TV.FADE_MS, Math.floor(visible / 3));
    return { interval: iv, fadeIn: fade, hold: visible - 2 * fade, fadeOut: fade, rest: iv - visible };
  }
  // peak: the visibility (the TV's default in the preview), never above MAX_OPACITY.
  function tvOpacityAt(into, plan, peak) {
    const top = clamp(typeof peak === 'number' ? peak : TV.MAX_OPACITY, 0, TV.MAX_OPACITY);
    if (into < plan.fadeIn) return top * smooth(into / plan.fadeIn);
    if (into < plan.fadeIn + plan.hold) return top;
    const o = into - plan.fadeIn - plan.hold;
    return o < plan.fadeOut ? top * (1 - smooth(o / plan.fadeOut)) : 0;
  }
  // Silent plays nothing; Quiet voice at the TV's starting level, with no tone (it is off unless turned on).
  const tvMix = (mode) => (mode === 'voice' ? { voice: clamp(TV.VOICE, 0, Math.min(TV.VOICE_MAX, TV.SAFE_MAX)), noise: 0 } : { voice: 0, noise: 0 });
  // Gurbani is never used as affirmation text (looksLikeGurbani in tv/app/js/logic.js and backend/tvsync.js).
  const GURBANI_MARKS = /[॥ੴ]|ਵਾਹਿਗੁਰੂ|ਸਤਿ ?ਨਾਮੁ|waheguru|vaheguru|wahiguru|vahiguru|satnam/i;
  const tvLines = (row) => String((row && row.lines) || '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !GURBANI_MARKS.test(l)).slice(0, TV.MAX_LINES);

  // ---------- both: the 3-per-second limit and the player clock ----------
  const MAX_FLASHES_PER_SECOND = 3;
  // A second line of defence in the preview player: a new line is shown only if fewer than 3 began in the last second.
  function flashLimiter(max = MAX_FLASHES_PER_SECOND) {
    let starts = [];
    return { allow(now) { starts = starts.filter((t) => now - t < 1000); if (starts.length >= max) return false; starts.push(now); return true; } };
  }
  // One frame of the affirmation preview: which line, how visible, and whether it just began (speak it then).
  //   app: 'phone' | 'tv'; lines: strings; speed; mode; elapsed ms since Start; still: reduce motion (phone only).
  // The preview plays the list once (phone) or loops it (TV) and stops by itself after PREVIEW_MAX_MS.
  const PREVIEW_MAX_MS = 3 * 60000;
  function affirmationFrame(app, lines, { speed = 'normal', mode, elapsed = 0, still = false } = {}) {
    const n = lines.length;
    if (!n || elapsed >= PREVIEW_MAX_MS) return { index: -1, opacity: 0, done: true, start: 0 };
    if (app === 'tv') {
      const plan = tvFlashPlan(TV.SPEEDS[speed]);
      const flash = Math.floor(elapsed / plan.interval);
      return { index: flash % n, flash, opacity: tvOpacityAt(elapsed - flash * plan.interval, plan, TV.VIS), done: false, start: flash * plan.interval };
    }
    let at = 0;
    for (let i = 0; i < n; i++) {
      const d = durationFor(lines[i], speed);
      if (elapsed < at + d) return { index: i, flash: i, opacity: flashOpacity(mode, elapsed - at, d, still), done: false, start: at };
      at += d;
    }
    return { index: -1, opacity: 0, done: true, start: at };
  }
  const affirmationMix = (app, mode) => (app === 'tv' ? tvMix(mode) : phoneMix(mode));
  const affirmationModes = (app) => (app === 'tv' ? TV.MODES : PHONE.MODES);
  // Phone: MODE_TEXT in src/affirmations/strings.ts. TV: MODE_TEXT in tv/app/js/logic.js.
  const MODE_TEXT = {
    phone: {
      normal: { label: 'Normal', detail: 'The voice at the volume you choose.' },
      whisper: { label: 'Whisper', detail: 'The voice sits quietly under the background sound. It never goes below a level you can hear if you listen for it.' },
      silent: { label: 'Silent (Experimental)', detail: 'Each line flashes softly on screen while a very quiet voice reads the same line, over a low background: your background sound, or else a soft noise made by the app.' },
    },
    tv: {
      silent: { label: 'Silent', detail: 'Words only. No sound at all.' },
      voice: { label: 'Quiet voice', detail: 'The words, also read aloud by the TV\'s own voice at a low volume you choose.' },
    },
  };

  // ---------- item previews: one row drawn as the app shows it ----------
  const badge = (t, tone) => `<span class="pv-badge${tone ? ' ' + tone : ''}">${esc(t)}</span>`;
  const review = (r) => (s(r.review) === 'checked' ? '' : badge('Needs review by a Punjabi speaker', 'warn'));
  const hidden = (why) => `<div class="pv-off">${esc(why)}</div>`;
  const note = (t) => `<p class="pv-mute pv-say">${esc(t)}</p>`; // the dashboard's own words about the row, not the app's: said in the dashboard's language
  // A video of YouTube: said here, because the app itself names only the channel (owner, 31 Dec 2026).
  const onYoutube = (r) => /^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//i.test(s(r && r.url));
  const videoNote = note("A YouTube video. In the app one press plays it large on the page, with only the channel's name beside it.");
  const paras = (list) => list.map((p) => `<p>${esc(p)}</p>`).join('');
  const lines = (t) => s(t).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  // The lists drawn below as their own screen in the app; every other list shows its boxes, one under the other, by their names.
  const DRAWN = new Set(['sakhis', 'gurus', 'events', 'names', 'learn_words', 'speak_lines', 'learn_sentences', 'learn_passages', 'announcements', 'harmonium_lessons', 'harmonium_exercises', 'harmonium_melodies', 'vyakhya', 'sources', 'bani_audio', 'granth_audio', 'radio', 'kirtan', 'library', 'amritvela', 'tv_lists', 'affirmations']);
  const script = (t) => (/[\u0A00-\u0A7F]/.test(t) ? ' lang="pa"' : /[\u0900-\u0963\u0966-\u097F]/.test(t) ? ' lang="hi"' : '');
  function boxes(r, { fields, say = (t) => t }) {
    const list = (fields || Object.keys(r).filter((k) => k !== 'id').map((key) => ({ key, label: key }))).filter((f) => s(r[f.key])), [first, ...rest] = list;
    if (!first) return '<div class="pv-body"></div>';
    return `<div class="pv-body"><h2 class="pv-title"${script(s(r[first.key]))}>${esc(r[first.key])}</h2>${rest.map((f) => `<div class="pv-over ink">${esc(say(f.label))}</div>${lines(r[f.key]).map((l) => `<p${script(l)}>${esc(f.options ? say(l) : l)}</p>`).join('')}`).join('')}</div>`;
  }
  // The part of a sheet that is shown (pictures): left, top, width and height as parts of it, and the part's own shape.
  function cropOf(r) {
    const n = String(r.crop || '').split(',').map(Number), size = /^(\d+)x(\d+)$/.exec(String(r.size || ''));
    if (n.length !== 4 || !size || !n.every((v) => v >= 0 && v <= 1) || !n[2] || !n[3]) return null;
    return { x: n[0], y: n[1], w: n[2], h: n[3], ratio: (n[2] * size[1]) / (n[3] * size[2]) };
  }
  function previewHtml(kind, row, opts = {}) {
    const r = row || {}, now = opts.now || new Date();
    switch (kind) {
      case 'sakhis':
        return `<div class="pv-hero">${r.guru ? `<div class="pv-over">${esc(s(r.guru).toUpperCase())}</div>` : ''}<h2 class="pv-display">${esc(r.title)}</h2><div class="pv-mute">${esc(readingTime(r.body))}</div></div>
          <div class="pv-body">${r.summary ? `<p class="pv-lede">${esc(r.summary)}</p>` : ''}${paras(paragraphs(r.body))}
          ${s(r.lesson) ? `<div class="pv-box"><div class="pv-over ink">WHAT IT TEACHES</div><p class="pv-lede ink">${esc(r.lesson)}</p></div>` : ''}</div>`;
      case 'gurus': {
        const t = teachingsList(r.teachings);
        return `<div class="pv-hero"><div class="pv-over">${esc(s(r.years))}</div><h2 class="pv-display">${esc(r.name)}</h2>${r.gurgaddi || r.years ? `<div class="pv-mute">Guruship ${esc(gurushipLabel(r))}</div>` : ''}</div>
          <div class="pv-body">${r.essence ? `<p class="pv-lede">${esc(r.essence)}</p>` : ''}
          ${r.born || r.place ? `<p class="pv-meta">${r.born ? `Born ${esc(r.born)}` : ''}${r.born && r.place ? ' · ' : ''}${esc(r.place)}</p>` : ''}
          ${paragraphs(r.summary).length ? `<div class="pv-over ink">LIFE</div>${paras(paragraphs(r.summary))}` : ''}
          ${t.length ? `<div class="pv-over ink">KEY TEACHINGS</div><ul>${t.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
      }
      case 'events': {
        const d = nextDate(r.date, now), when = d && !d.past ? d : null;
        const days = when ? Math.round((when - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / DAY_MS) : null;
        const cat = CATEGORY_COLOR[s(r.category)] ? s(r.category) : 'Other', color = CATEGORY_COLOR[cat]; // toEvents: unknown types show as Other
        return `<div class="pv-body"><div class="pv-row"><span class="pv-dot" style="background:${color}"></span><span class="pv-over ink">${esc(cat)}</span></div>
          <h2 class="pv-title">${esc(r.title)}</h2>${s(r.gurmukhi) ? `<div class="pv-gur sm" lang="pa">${esc(s(r.gurmukhi))}</div>` : ''}
          <p class="pv-meta">${when ? `${esc(when.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }))} · ${esc(countdown(days))}` : d && d.past ? 'This one-year date has passed: the app no longer shows it.' : 'Not a date the app can read (MM-DD or YYYY-MM-DD).'}</p>
          <p class="pv-mute">${/^\d{4}-/.test(s(r.date)) ? `${esc(s(r.date).slice(0, 4))} only` : 'Every year'}</p>
          ${s(r.review) === 'needs review' ? badge('Shows "Day to be confirmed with your Gurdwara" in the app', 'warn') : s(r.checked) === 'no' ? badge('Shows "verify this date" in the app', 'warn') : ''}
          ${publicNote(r.note) ? paras(paragraphs(publicNote(r.note))) : ''}</div>`;
      }
      case 'names':
        return `<div class="pv-body pv-center"><div class="pv-avatar">${esc(s(r.name).charAt(0).toUpperCase())}</div><h2 class="pv-display ink">${esc(r.name)}</h2>
          ${r.gurmukhi ? `<div class="pv-gur">${esc(r.gurmukhi)}</div>` : ''}<p class="pv-meta">${esc(genderLabel(r.gender))}${r.pronunciation ? ` · say ${esc(r.pronunciation)}` : ''}</p>
          ${r.meaning ? `<p class="pv-lede ink">${esc(r.meaning)}</p>` : ''}${s(r.meaningPa) ? `<p class="pv-lede ink" lang="pa">${esc(r.meaningPa)}</p>` : ''}${s(r.meaningHi) ? `<p class="pv-lede ink" lang="hi">${esc(r.meaningHi)}</p>` : ''}${r.origin ? `<p class="pv-mute">${esc(r.origin)}</p>` : ''}
          ${r.letter || r.gurmukhi ? `<p class="pv-mute">Naam Karan letter: <span class="pv-gur sm">${esc(r.letter || s(r.gurmukhi).charAt(0))}</span></p>` : ''}${review(r)}</div>`;
      case 'learn_words':
        return `<div class="pv-body pv-center"><div class="pv-gur xl">${esc(r.gurmukhi)}</div>
          <p class="pv-meta">${esc(r.roman)}</p><p class="pv-lede ink">${esc(r.english)}</p><p class="pv-mute">Theme: ${esc(r.theme)}</p>${review(r)}</div>`;
      case 'speak_lines':
        return `<div class="pv-body pv-center"><p class="pv-mute">${esc(r.lesson)} · ${esc(r.part)}</p><div class="pv-gur">${esc(r.gurmukhi)}</div><p class="pv-meta">${esc(r.roman)}</p>
          ${r.gurmukhiWoman ? `<div class="pv-gur sm">${esc(r.gurmukhiWoman)}</div><p class="pv-meta">${esc(r.romanWoman)} (a woman says)</p>` : ''}<p class="pv-lede ink">${esc(r.english)}</p><p class="pv-mute">${esc(r.hindi)}</p>${review(r)}</div>`;
      case 'learn_sentences': {
        const words = s(r.split) ? s(r.split).split('|').map((w) => w.trim()).filter(Boolean) : s(r.gurmukhi).replace(/\s*[।?!.]+$/, '').split(/\s+/).filter(Boolean);
        return `<div class="pv-body pv-center"><div class="pv-bubbles">${words.map((w) => `<span class="pv-bubble">${esc(w)}</span>`).join('')}</div>
          <div class="pv-gur">${esc(r.gurmukhi)}</div><p class="pv-meta">${esc(r.roman)}</p><p class="pv-lede ink">${esc(r.english)}</p><p class="pv-mute">Theme: ${esc(r.theme)}</p>${review(r)}</div>`;
      }
      case 'learn_passages': {
        const g = lines(r.gurmukhi), ro = lines(r.roman), en = lines(r.english);
        const gl = lines(r.glossary).map((l) => l.split('=')).filter((p) => p.length > 1);
        return `<div class="pv-body"><div class="pv-gur">${esc(r.title)}</div><h2 class="pv-title">${esc(r.titleEnglish)}</h2>
          ${g.map((l, i) => `<div class="pv-line"><div class="pv-gur sm">${esc(l)}</div>${ro[i] ? `<div class="pv-meta">${esc(ro[i])}</div>` : ''}${en[i] ? `<div>${esc(en[i])}</div>` : ''}</div>`).join('')}
          ${gl.length ? `<div class="pv-over ink">WORD MEANINGS (shown on tap)</div><ul>${gl.map(([w, m]) => `<li><span class="pv-gur sm">${esc(w.trim())}</span> = ${esc(m.trim())}</li>`).join('')}</ul>` : ''}${review(r)}</div>`;
      }
      case 'announcements':
        return `<div class="pv-body">${s(r.active) === 'no' ? hidden('Not shown in the app: "Show in app?" is no.') : ''}<div class="pv-banner"><b>${esc(r.title)}</b>${r.body ? paras(paragraphs(r.body)) : ''}</div></div>`;
      case 'harmonium_lessons': {
        const tools = s(r.tools).split(/[,\s]+/).filter(Boolean);
        return `<div class="pv-hero"><div class="pv-over">${esc(r.code)}</div><h2 class="pv-display">${esc(r.title)}</h2><div class="pv-mute">${esc(r.goal)}</div></div>
          <div class="pv-body">${paras(paragraphs(r.body))}${tools.length ? `<div class="pv-over ink">TOOLS IN THIS LESSON</div><div class="pv-bubbles">${tools.map((t) => `<span class="pv-chip">${esc(t)}</span>`).join('')}</div>` : ''}</div>`;
      }
      case 'harmonium_exercises':
      case 'harmonium_melodies': {
        const plan = harmoniumPlan(r.notation, r.tempo);
        return `<div class="pv-body"><div class="pv-over ink">${esc(kind === 'harmonium_melodies' ? 'MELODY' : s(r.type).toUpperCase() || 'EXERCISE')}${r.lesson ? ` · ${esc(r.lesson)}` : ''}</div>
          <h2 class="pv-title">${esc(r.title)}</h2>${r.about ? `<p class="pv-lede ink">${esc(r.about)}</p>` : ''}
          <p class="pv-meta">${esc(clampBpm(Number(r.tempo)))} beats a minute · ${esc(plan.beats)} beats${s(r.taal) && s(r.taal) !== 'free' ? ` · taal ${esc(r.taal)}` : ''} · Sa = C</p>
          ${plan.errors.length ? `<div class="pv-off">${esc(plan.errors[0])}</div>` : ''}
          <div class="pv-notation" aria-label="Notation">${notationTokens(r.notation).map((t) => `<span class="pv-note${t.bar ? ' pv-bar' : ''}"${t.i >= 0 && !t.hold ? ` data-note="${t.i}"` : ''}>${esc(t.text)}</span>`).join(' ')}</div>
          ${r.rights ? `<p class="pv-mute">${esc(r.rights)}</p>` : ''}</div>`;
      }
      case 'vyakhya':
        return `<div class="pv-body"><div class="pv-over ink">${esc(s(r.scope) === 'bani' ? 'NITNEM BANI' : 'GURU GRANTH SAHIB')}${r.language ? ` · ${esc(s(r.language).toUpperCase())}` : ''}</div>
          <h2 class="pv-title">${esc(r.title)}</h2><p class="pv-meta">${esc([r.speaker, r.source].filter(Boolean).join(' · '))}</p>
          <p class="pv-mute">${s(r.scope) === 'ang' || r.angFrom ? `Ang ${esc(r.angFrom)}${r.angTo && String(r.angTo) !== String(r.angFrom) ? ` to ${esc(r.angTo)}` : ''}` : r.baniId ? `Bani ${esc(r.baniId)}` : ''}${r.kind ? ` · ${esc(r.kind === 'text' ? 'written vyakhya (a link to the source page)' : 'audio katha')}` : ''}</p>
          ${s(r.status) && s(r.status) !== 'checked' ? badge(`Status: ${r.status}`, 'warn') : ''}${s(r.hidden) === 'yes' ? hidden('Hidden: the app does not show it.') : ''}</div>`;
      case 'sources':
        return `<div class="pv-body"><h2 class="pv-title">${esc(r.name)}</h2><p class="pv-meta">${esc(r.kind)}</p>${r.url ? `<p class="pv-mute">${esc(r.url)}</p>` : ''}
          ${note('The app names this source on every katha link from it. Permission notes stay in the dashboard.')}${s(r.hidden) === 'yes' ? hidden('Hidden: its links are left out of the app.') : ''}</div>`;
      case 'bani_audio': {
        const n = s(r.lineTimes).split(/[\s,;]+/).filter(Boolean).length;
        return `<div class="pv-body"><div class="pv-over ink">PAATH AUDIO · BANI ${esc(r.baniId)}${r.language ? ` · ${esc(s(r.language).toUpperCase())}` : ''}</div>
          <h2 class="pv-title">${esc(r.title)}</h2><p class="pv-meta">${esc(r.artist)}</p>${r.credit ? `<p class="pv-mute">${esc(r.credit)}</p>` : ''}
          ${note(`Listen opens the official page: ${r.url}`)}
          ${n ? note(`${n} line times: Follow along can use this recording's timing.`) : note('No line times: Follow along uses a reading speed.')}
          ${s(r.permission) === 'approved' ? '' : hidden('Pending: not shown in the app until it is approved.')}</div>`;
      }
      case 'granth_audio': {
        const how = s(r.kind) === 'sung' ? 'Sung, not read' : s(r.kind) === 'santhya' ? 'Santhya: teaching, with repetition' : '';
        const much = s(r.covers) === 'part' ? 'Only a part of the text' : s(r.covers) === 'not checked' ? 'How much of the text it holds is not checked yet' : '';
        return `<div class="pv-body"><div class="pv-over ink">RECORDING OF ${esc(r.place)}${r.language ? ` · ${esc(s(r.language).toUpperCase())}` : ''}</div>
          <h2 class="pv-title">${esc(r.title)}</h2><p class="pv-meta">${esc([r.artist, r.length].map(s).filter(Boolean).join(' · '))}</p>${r.credit ? `<p class="pv-mute">${esc(r.credit)}</p>` : ''}
          ${how || much ? `<p class="pv-mute">${esc([how, much].filter(Boolean).join('. '))}.</p>` : ''}
          ${r.matchNote ? `<p class="pv-mute pv-say"><span>Dashboard only</span>: <span>${esc(r.matchNote)}</span></p>` : ''}
          ${note(`The app plays it from ${r.url}`)}
          ${s(r.permission) === 'approved' ? '' : hidden('Pending: not shown in the app until it is approved.')}</div>`;
      }
      case 'radio':
      case 'kirtan': {
        const radio = kind === 'radio', gm = s(radio ? r.name_gurmukhi : r.title_gurmukhi);
        const meta = radio ? s(r.note) || 'Live radio' : [r.artist, r.raga ? `Raag ${s(r.raga).replace(/^Sri Raag$/, 'Sri')}${s(r.ang) ? `, Ang ${s(r.ang)}` : ''}` : s(r.ang) ? `Ang ${s(r.ang)}` : '', r.theme, r.source].filter(Boolean).join(' · ') || 'Kirtan';
        const over = s(r.kind).toUpperCase() || (radio ? 'LIVE RADIO' : 'KIRTAN');
        return `<div class="pv-body"><div class="pv-over ink">${esc(over)}</div><h2 class="pv-title">${esc(radio ? r.name : r.title)}</h2>
          ${gm ? `<p class="pv-meta" lang="pa">${esc(gm)}</p>` : ''}<p class="pv-meta">${esc(meta)}</p>
          ${onYoutube(r) ? videoNote : s(r.opens) === 'official page' ? note(`Opens the source's own page: ${r.url}`) : ''}${r.credit ? `<p class="pv-mute">Credit: ${esc(r.credit)}</p>` : ''}
          ${!radio && (r.lines === 'A' || r.lines === 'B') ? `<p>${badge('Karaoke')} <span class="pv-mute pv-say">The app lights each line as it is sung (line timings grade ${esc(r.lines)}).</span></p>` : ''}
          ${r.license ? `<p class="pv-mute">${esc(r.license)}</p>` : ''}${r.checked ? note(`Link check: ${r.checked}${r.checkedOn ? ` on ${r.checkedOn}` : ''}`) : ''}
          ${s(r.status) === 'hidden' ? hidden('Hidden: the app does not show it.') : s(r.status) === 'needs review' ? hidden('Needs review: the app leaves it out until it is set to shown.') : ''}</div>`;
      }
      case 'library':
        return `<div class="pv-body"><div class="pv-over ink">${esc(s(r.heading).toUpperCase())}</div><h2 class="pv-title">${esc(r.title)}</h2>
          <p class="pv-meta">${esc([s(r.artist) || 'Unknown artist', r.album].filter(Boolean).join(' · '))}</p><p class="pv-mute">${esc(s(r.credit) || 'SikhLive.com')}</p>
          ${r.lines === 'A' || r.lines === 'B' ? `<p>${badge('Karaoke')} <span class="pv-mute pv-say">The app lights each line as it is sung (line timings grade ${esc(r.lines)}).</span></p>` : ''}
          ${r.shown === false ? hidden('Not shown in the app (its heading or artist is switched off).') : ''}</div>`;
      case 'amritvela':
        // The app's Amritvela screen (app/amritvela.tsx): the trust's channel in YouTube's official player, loaded only
        // when Watch is pressed, and playing from that press.
        return `<div class="pv-body"><div class="pv-over ink">AMRITVELA TRUST LIVE</div><h2 class="pv-title">${esc(r.title)}</h2>
          ${r.detail ? `<p class="pv-meta">${esc(r.detail)}</p>` : ''}<p class="pv-mute pv-say">Plays in YouTube's official player as soon as Watch is pressed. Nothing is downloaded or stored.</p>
          <p class="pv-mute">Amritvela Trust · plays from YouTube</p></div>`;
      case 'tv_lists': {
        const l = tvLines(r);
        return `<div class="pv-body"><h2 class="pv-title">${esc(r.name)}</h2><p class="pv-meta">${l.length} line${l.length === 1 ? '' : 's'} on the TV</p>${s(r.active) === 'no' ? hidden('Not shown on the TV: "Show on the TV?" is no.') : ''}
          <ol class="pv-list">${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>`;
      }
      case 'affirmations':
        return `<div class="pv-body"><div class="pv-over ink">THEME</div><h2 class="pv-title">${esc(r.title)}</h2><p class="pv-meta">${(r.lines || []).length} affirmations built into the app</p>
          <ol class="pv-list">${(r.lines || []).map((x) => `<li>${esc(x.en)}${x.pa ? `<div class="pv-gur sm" lang="pa">${esc(x.pa)}</div>` : ''}${x.hi ? `<div lang="hi">${esc(x.hi)}</div>` : ''}</li>`).join('')}</ol></div>`;
      default:
        return (onYoutube(r) ? videoNote : '') + boxes(r, opts);
    }
  }

  // ---------- Feature check: one row per feat_ switch ----------
  //   api: the public request the feature makes (same origin unless external). count(json) -> items it returned.
  //   reachable: statuses that still mean "the API answers" (Save my progress: 401 without a sign-in).
  //   offStatus: the status the API gives on purpose while the switch is off.
  //   open: the app route (sangatsaathi://<open>). counts: dashboard collections behind it. works: what should work.
  const arr = (j) => (Array.isArray(j) ? j.length : 0);
  const FEATURES = [
    { flag: 'feat_learn_roomy', open: 'learn', note: 'No API: spacing on the phone only. Needs Learn Gurmukhi / Punjabi on.', works: ['More space between sections, taller rows and game buttons on every Learn screen', 'Learn home: today\'s step or level on one card', 'Learn home: settings behind one row, Learner and game settings, that opens and closes', 'Most room for little learners and seniors', 'Off: the Learn screens are as they were'] },
    { flag: 'feat_learn_gurmukhi_v2', open: 'learn', note: 'No API: the Learn home leads with the step-by-step course, and the game levels are its practice. Needs Learn Gurmukhi / Punjabi on.', works: ['Continue goes to the next course step until the course is finished', 'Passing letters, vowel signs, special signs and words opens game levels 2 to 5', 'A phone with no Punjabi voice gets a note on how to add one', 'Off: the Learn home leads with the game levels, as before'] },
    { flag: 'feat_barakhadi', open: 'learn/barakhadi', note: 'No API: a Painti Akhri chart and practice round in Learn Gurmukhi. Press a box to hear it: a recording from Gurmukhi sounds, or else the phone\'s own voice, named as a computer voice.', works: ['Chart of every consonant with every vowel sign', 'Tap a syllable to see it large with its sound in English letters', 'Practice round on one row, scored by the mastery system', 'Off: the Learn screens are as they were'] },
    { flag: 'feat_hukamnama', open: 'hukamnama', api: { url: `${BANIDB}/hukamnamas/today`, external: 'BaniDB', count: (j) => hukamVerses(j).length },
      works: ["Today's Hukamnama loads from BaniDB, with translation", 'Pull to refresh; the last copy is kept for offline'] },
    { flag: 'feat_nitnem', open: '(tabs)', api: { url: `${BANIDB}/banis/2`, external: 'BaniDB', count: (j) => baniVerses(j).length }, extra: { label: 'Banis listed', n: nitnemList().length },
      works: ['Every bani of the list opens from BaniDB', 'Your place in each bani is remembered', 'Saved banis show in Saved'] },
    { flag: 'feat_sggs', open: 'sggs', api: { url: `${BANIDB}/angs/1/G`, external: 'BaniDB', count: (j) => (Array.isArray(j && j.page) ? j.page.length : 0) },
      works: ['Any Ang from 1 to 1430 opens', 'First-letter search', 'Bookmarks and recent Angs offline'] },
    { flag: 'feat_sehaj', open: 'sehaj-paath', note: 'The 143 entries are built into the app. The server plays their audio from the folder named in SEHAJ_AUDIO_DIR.',
      works: ['143 entries under their exact names, in Guru Granth Sahib', 'Each opens its Ang text', 'Play plays the recording inside the app'] },
    { flag: 'feat_sehaj_speed_fix', open: 'sehaj-paath', note: 'Needs SEHAJ_CORRECTED_DIR on the server, with the copies and corrected.json.',
      works: ['A recording with a corrected copy plays that copy', 'Its word highlighting is scaled and marked not verified', 'The others play as before'] },
    { flag: 'feat_simran', open: '(tabs)/simran', works: ['Tap to count, with a daily goal', 'Last 7 days and streak', 'Everything stays on the phone (no API)'] },
    { flag: 'feat_sakhis', open: 'sakhis', counts: ['sakhis'], api: { url: '/api/sakhis', count: arr }, works: ['Story of the day on Home', 'Search and filter by Guru', 'Text size and share'] },
    { flag: 'feat_gurus', open: 'gurus', counts: ['gurus'], api: { url: '/api/gurus', count: arr }, works: ['Timeline of the ten Gurus', 'Life summary and key teachings', 'Related sakhis'] },
    { flag: 'feat_gurdwara_details', open: 'gurdwaras', note: 'No API of its own: phone and website show only when OpenStreetMap has them.',
      works: ['A details panel for a Gurdwara found nearby or by city', 'Directions, and phone and website when known'] },
    { flag: 'feat_listen', open: '(tabs)/listen', counts: ['radio', 'kirtan'], api: { url: '/api/kirtan', count: arr }, works: ['Kirtan library plays licensed links', 'Radio stations stream live', 'Rows set to open the official page open the source’s own page, with credit', 'Sleep timer'] },
    { flag: 'feat_calendar', open: 'calendar', counts: ['events'], api: { url: '/api/events', count: arr }, works: ['Upcoming Gurpurabs with countdown', 'Month view with coloured dots', 'Reminders at 8 am'] },
    { flag: 'feat_gurdwaras', open: 'gurdwaras', api: { url: `https://overpass-api.de/api/interpreter?data=${PROBE_QUERY}`, external: 'OpenStreetMap',
        // The finder tries the main server, then this mirror (src/gurdwaras/logic.ts): the main one often answers 502 when busy, which is not a broken finder.
        fallbacks: [`https://overpass.private.coffee/api/interpreter?data=${PROBE_QUERY}`] },
      works: ['Asks for the approximate location, then lists Gurdwaras nearby ("about 2 km")', 'Search a city instead: common cities and spellings are known at once', 'Your own checked list and the Historical Gurdwaras of the city show first', 'The search asks this server first (/api/gurdwaras/near), then OpenStreetMap itself'] },
    { flag: 'feat_gurdwara_google_map', open: 'gurdwaras', note: 'No API: Google\'s own keyless map in a frame. Nothing is read from it. The switch, which map opens first and the kept areas are on Gurdwaras by city.',
      works: ['Google map on each Gurdwara card, beside OpenStreetMap', 'See this area on the Google map, after a search', 'Directions by car, on foot, or bus and train, from a typed place or where you are', 'Says once what Google receives, before the first Google map', 'If Google\'s map does not load, the OpenStreetMap map is shown'] },
    { flag: 'feat_gurmukhi', open: 'learn/letters', works: ['Every letter of the Gurmukhi script, one by one', 'Progress stays on the phone (no API)'] },
    { flag: 'feat_names', open: 'names', counts: ['names'], api: { url: '/api/names?limit=1', count: (j) => (j && Number(j.total)) || 0 },
      works: ['Search names, also as spelt in English letters', 'Gender and first-letter filters', 'Pages of 50 and a shortlist'] },
    { flag: 'feat_library', open: 'library', library: true, api: { url: '/api/library/headings', count: (j) => (Array.isArray(j) ? j : (j && j.headings) || []).length }, offStatus: 404,
      works: ['Headings, artists and albums from SikhLive.com', 'Tracks stream from their own links', 'Read-along where word timings exist', 'Dashboard: Play and Preview on every track in Library (SikhLive)'] },
    { flag: 'feat_games', open: 'learn', counts: ['learn_words', 'learn_sentences', 'learn_passages'], api: { url: '/api/learn_words', count: arr },
      works: ['Ten levels for every age group', 'Five bubble games from the Learn: words, sentences and passages lists'] },
    { flag: 'feat_speak', open: 'learn/speak', counts: ['speak_lines'], api: { url: '/api/speak_lines', count: arr }, note: 'Needs Learn Gurmukhi / Punjabi on. Sound and the microphone need a phone to check.',
      works: ['Ten lessons: hear a line, say it, say it from its meaning, change one word, then a small talk', 'Record yourself and hear it back; the recording is deleted at the next line and never sent', 'Lines marked hard come back the same day, the others after 1 to 30 days', 'The right form for a man or a woman, chosen once'] },
    { flag: 'feat_harmonium', open: 'harmonium', counts: ['harmonium_lessons', 'harmonium_exercises', 'harmonium_melodies'], api: { url: '/api/harmonium_lessons', count: arr },
      works: ['Playable keyboard with drone and metronome', 'Lessons H1 to H10', 'Exercises and melodies play from their notation'] },
    { flag: 'feat_harm_drone', open: 'harmonium/drone', note: 'No API: a screen in Learn Harmonium. Needs Learn Harmonium on. Sound and the microphone need a phone to check.', works: ['Practice list: a Drone and practice row opens the screen', 'Start and stop a tanpura-style or held drone in the Sa you choose, with the first string Pa, Ma or Ni and a volume control', 'Sargam patterns (two to five notes, every other note, step and back) played up, down or both at a tempo from 30 to 200, with the sounding note shown', 'Check my note: sing Sa or another note and the phone says if it matches (microphone only while it is on, nothing recorded)', 'Off: the row is hidden and the screen shows a short notice'] },
    { flag: 'feat_harmonium_course_v2', open: 'harmonium', note: 'No API: three more chapters in Learn Harmonium Start here, after H10. Needs Learn Harmonium on. No shabad tunes are added: those need sourced notation.', works: ['H11 Taal: clap, wave and finger-tap Keherva and Dadra, checked for even beats', 'H12 choose a Sa for your voice, then press, hold and sing Sa Re Ga', 'H13 a full alankar with the clicks and a ten-minute daily plan', 'Counting steps check that held notes are held', 'Tunes are labelled Practice melodies, written for this app', 'Off: Start here is H1 to H10 as before'] },
    { flag: 'feat_harmonium_shabads', open: 'harmonium/shabads', api: { url: '/api/harmonium/shabads', count: (j) => ((j && j.lessons) || []).length }, offStatus: 404,
      note: 'Needs Learn Harmonium on. Zero shabads is normal until Library recordings have tune guides (made on the PC, copied to the singpitch folder); they are then worked out by themselves. Check them in Harmonium shabads.',
      works: ['Learn Harmonium home: a Shabads card opens the list', 'Each shabad: its lines in Gurmukhi with the notes, the ragi\'s Sa, Hear the ragi plays that line of the recording', 'Practise this line and Practise the whole shabad open the play screen (listen, waiting and slow modes)', 'Every shabad says "worked out from a recording, to be checked by a teacher" until checked in the dashboard', 'The karaoke card\'s Play harmonium along opens the shabad when the recording has notes'] },
    { flag: 'feat_harm_reed_sound', open: 'harmonium/instrument', note: 'No API: the sound files are in the app (assets/harmonium/reed/, made by scripts/make-harmonium-sounds.js). Needs Learn Harmonium on. Synthesised, not recorded. The dashboard\'s own harmonium preview plays the first sound.', works: ['Every harmonium key: three reeds with a gentle beat and the air of the bellows', 'Pressing a key: a soft swell and the short sound of the key opening', 'Letting go: a trailing release and the sound of the key closing', 'Held notes and the drone: no click where the sound loops', 'Switch off: the first sound, exactly as before'] },
    { flag: 'feat_harm_game', open: 'harmonium/game', note: 'No API: a game in Learn Harmonium. Needs Learn Harmonium on. The pieces are the alankar exercises and the shabad lines that already have notes.', works: ['Falling notes: Learn Harmonium > Practice > Falling notes', 'Speeds 0.25x, 0.5x, 0.75x, 1x, 1.25x, 1.5x', 'Score, accuracy, result and best score for each piece and speed, kept on the phone', 'Works offline'] },
    { flag: 'feat_harm_home', open: 'harmonium', note: 'No API: the card, tip, entries and reminder are made on the phone. Needs Learn Harmonium on.', works: ['Your practice card: days, time, best game score, streak', 'A tip for now that fits the next lesson', 'Daily practice reminder (phone app)', 'Entries for the course, guided play, drone and game, each only while its own switch is on'] },
    { flag: 'feat_harm_drawn', open: 'harmonium', note: 'No API: the keys on every harmonium playing screen are drawn as a whole wooden harmonium. Needs Learn Harmonium on. No picture files.', works: ['Wooden case, bellows that open while keys sound, a row of brass stops', 'Several fingers at once and sliding between keys', 'The next key glows gold with its finger number on the alankar drills', 'Upright and sideways; buttons in the wooden ends move the keys when not all fit'] },
    { flag: 'feat_harmonium_tutor_landscape', open: 'harmonium', note: 'No API: a Tutor button on the sideways Harmonium screens. Needs Learn Harmonium on.', works: ['Tutor button on the landscape bar', 'One line: the key to press next, or what the wrong key was'] },
    { flag: 'feat_harm_tutor_core', open: 'harmonium', note: 'No API: the typing-tutor engine and lesson plan (src/harmonium/tutor) behind the Harmonium tutor screen. That screen has its own switch (feat_harm_tutor) and uses these rules whatever this one says, so switching this one changes nothing in the app. Needs Learn Harmonium on.', works: ['Tests: npm run test:harmonium-tutor-core', 'Next key with hand and finger, right or wrong, timing, accuracy, notes a minute', 'Weak notes come back in a practice round', '15 levels from the first note to two practice melodies written for this app'] },
    { flag: 'feat_harm_tutor', open: 'harmonium/tutor', note: 'No API: the tutor is in the app and progress stays on the phone. Needs Learn Harmonium on.', works: ['Learn Harmonium > Practice > Harmonium tutor', 'Fifteen levels; each opens when the one before is passed', 'The next key glows with the finger to use', 'Accuracy and notes a minute while playing; results with the weak notes', 'Practise my weak notes round', 'Works offline'] },
    { flag: 'feat_harm_teacher', open: 'harmonium/tutor', note: 'No API: fixed rules in the app, no online service and no key; what it remembers stays on the phone. Needs Learn Harmonium and the Harmonium tutor on.', works: ['A greeting at the top of the Harmonium tutor', 'The next lesson picked from the levels passed and the weak notes: what, why and how, with one button', 'Weak notes practised first after a try that did not pass', 'A warm-up on the level before after several tries', 'Feedback after each round: what went well, what to work on, the next step', 'Works offline'] },
    { flag: 'feat_harm_course', open: 'harmonium/days', note: 'No API: the lessons are in the app (src/harmcourse/days.ts) and progress stays on the phone. Needs Learn Harmonium on. Days 26 to 30 use the Harmonium shabads when the phone has them, and an alankar until then.',
      works: ['Learn Harmonium home: a 30-day course button says which day is today', 'The days list shows every day as done (with its date), today or locked, in four parts, with 4 checkpoints', 'A day opens only when the day before is finished; a day with practice pieces is finished only once each one is played through on the play screen', 'Each day: what to do, a tip, and buttons to free play and to the Start here step', 'English, Punjabi and Hindi follow the app language (with the main screens\' language switch)', 'Start the course again clears only the course days'] },
    { flag: 'feat_harm_guided', open: 'harmonium', note: 'No API: the play screen of every harmonium piece and free play. Needs Learn Harmonium on. Works offline.', works: ['Demo plays the piece first, then it is your turn', 'Learn lights the next key and waits', 'Play along at 0.25x to 1x', 'Sargam with the Western name beside it', 'Fit all keys or scroll', 'Finger numbers on the alankar drills only'] },
    { flag: 'feat_familytree', open: 'familytree', works: ['People, parents, children and spouses', 'Punjabi relation names', 'Kept on the phone only (no API)'] },
    { flag: 'feat_pothi', open: 'pothi', api: { url: '/api/pothi/shabad/1/tracks' }, offStatus: 404,
      works: ['Find a Shabad by first letters, words, Ang or raag', 'Read it with translations from BaniDB', 'Play along with attached Library tracks', 'Dashboard: Play and Preview on every track in Kirtan Pothi tracks'] },
    { flag: 'feat_gutkas_pothi', open: 'gutkas', note: 'No API of its own: the screen uses the Nitnem, Amrit Keertan and Kirtan Pothi data the app already has. Needs Kirtan Pothi on for the pothis.',
      works: ['More: Gutkas and Pothi Sahib replaces the Kirtan Pothi tile', 'Nitnem, every bani BaniDB lists, Amrit Keertan and the pothis, with a search box', 'Switch off: the Kirtan Pothi tile is back and the page is not offered'] },
    { flag: 'feat_affirmations', open: 'affirmations', builtIn: 'affirmations', note: 'No API: the lines are built into the app (a background track streams from the Library).', works: ['100 affirmations in seven themes, one at a time', 'On a Punjabi or Hindi page the lines show and are spoken in that language; with no such voice on the phone the page says so', 'Optional voice, own voice or a Library track as background', 'Silent mode: soft flashes, at most 3 a second, after a warning'] },
    { flag: 'feat_bg_voice', open: 'affirmations/voice', builtIn: 'affirmations', note: 'No separate API: uses the same lines as Positive affirmations.', works: ['A calm voice reads the active lines quietly, only after Start', 'Own recordings or the computer voice, with its own speed and volume', 'Run all day on Android with a visible Stop notification'] },
    { flag: 'feat_affirm_everywhere', open: 'affirmations/background', builtIn: 'affirmations', note: 'No separate API: the owner\'s lines come in /api/content (collection affirm_lines).', works: ['Faint lines from your own list behind every screen, one at a time', 'Never over Gurbani reading, kirtan audio or text boxes (unless a separate switch is on)', 'Photosensitivity notice first, a Pause switch in Settings'] },
    { flag: 'feat_affirm_edit', open: 'affirmations', builtIn: 'affirmations', note: 'Lists live on the phone (and in the account when signed in). The ready lists in the app stay as the originals; reset brings them back.', works: ['Change, reorder, add and switch off lines in a ready list or your own', 'Add your own list with a language, duplicate a list, reset a ready list to the original', 'Positive affirmations can use these lists; the safety limits stay fixed'] },
    { flag: 'feat_affirm_layout', open: 'affirmations', note: 'No API: look at Affirmations, its player and Sound and look at phone and desktop width. Needs Positive affirmations on.', works: ['Themes, your lists and Sound and look each on one paper card, a round icon seat by each theme', 'Sound and look: each group (voice, background sound, mode, speed, colours, text, reminder) on its own card', 'Player: Speed, Text size and More under small labels, the words on a quiet panel', 'The first-use note, the photosensitivity warning, the volume cap and every button stay as they are', 'Switch off: the earlier layout'] },
    { flag: 'feat_affirm_small_window', open: 'affirmations', builtIn: 'affirmations', note: 'No API: open Positive affirmations on a computer. Needs Positive affirmations on.', works: ['On a computer the page opens with one big Start', 'Chrome and Edge: the words come in a small window that stays over other programs, while the page is open', 'Other browsers: the words show in the page, and the page says so', 'The moving-words notice is accepted once; faint and slow, and the limits cannot be raised'] },
    { flag: 'feat_affirm_windows', open: 'affirmations', api: { url: '/api/affirmations/windows' }, offStatus: 404, works: ['Positive affirmations on a computer offers Download for Windows, with three steps to start', 'On a phone it says the program is for a Windows computer', 'The .zip opens and holds START-HERE, Start-Affirmations, the program and its lines'] },
    { flag: 'feat_accounts', open: 'account', accounts: true, api: { url: '/api/account/me', reachable: [401] },
      works: ['Sign up with a username or email and a password', 'Save and restore Learn progress', 'Download or delete my data'] },
    { flag: 'feat_sync_saved_simran', open: 'account', note: 'Uses the Save my progress online API (/api/account/sync); needs Save my progress online on.',
      works: ['Saved items, their folders and titles follow the account to another phone', 'Simran counts for each day add up across phones', 'Settings and reading positions stay on each phone'] },
    { flag: 'feat_points', open: 'seva', api: { url: '/api/points/config', count: (j) => (j && j.on ? 1 : 0) }, offStatus: 404,
      works: ['Seva and streak: today, a gentle streak, points explained and a calendar', 'Sangat leaderboard by nickname, only for people who choose it', 'Dashboard: formula, calculator and leaderboard in Seva points', 'Download my data and Delete account include points'] },
    { flag: 'feat_social_login', open: 'account', note: 'Needs the keys in docs/LOGIN-SETUP.md; without them the buttons stay off.', api: { url: '/api/account/social', count: (j) => (j && j.google ? 1 : 0) + (j && j.apple ? 1 : 0) },
      works: ['Continue with Google on Welcome and the account screen; Apple on iPhone', 'Add or remove them on an account', 'Progress already on the phone is added only when the person says so', 'The server checks every sign-in token; only the account number is kept'] },
    { flag: 'feat_lockscreen_controls', open: '(tabs)/listen', note: 'Website only. No API: uses the browser’s own media controls.',
      works: ['Play, Pause, Next and Previous from the lock screen or notification where the browser offers them', 'The title and ragi are shown there'] },
    { flag: 'feat_voice', open: 'voice', works: ["Lessons read aloud with the phone's own voice", 'Hindi first or Indian English', 'Nothing downloaded or stored (no API)'] },
    { flag: 'feat_amritvela', open: 'amritvela', note: "No API: it plays in YouTube's own player. Preview it on the Amritvela (YouTube) page.", works: ["The trust's channel in YouTube's official player", 'Live stream when on air, otherwise latest videos', 'Preview it on the Amritvela (YouTube) page', 'Dashboard: Play and Preview on both items in Amritvela (YouTube)'] },
    { flag: 'feat_amritvela_local', open: 'amritvela', api: { url: '/api/amritvela/local', count: (j) => ((j && j.tracks) || []).length }, note: 'Plays only files you approved one by one in Amritvela (local files); needs Amritvela Trust on and the folder AMRITVELA_LOCAL_DIR.', works: ['Recordings from the Trust on the Amritvela screen, with the Trust credit line', 'Only approved files show and play; a missing file leaves the online players', 'Dashboard: Amritvela (local files) lists every row as Not approved or Approved'] },
    { flag: 'feat_sikhnet_links', open: 'sikhnet-play', note: 'The list is built into the app. A track is read through /api/page-audio and needs the internet. Always on.', works: ['SikhNet categories, artists and track titles, with search', 'A track opens our Recordings screen and plays in the app player', 'Nothing is downloaded or stored by us'] },
    { flag: 'feat_radio', open: 'radio', counts: ['radio'], note: 'Stations come from the Radio stations list (the built-in SikhNet names while it is empty); a tap plays the station in the app.', works: ['Station names in groups: SikhNet, Live Gurdwara, SGPC Gurbani radio, Amritvela', 'A tap plays the station in the app', 'The Amritvela row opens the Amritvela screen'] },
    { flag: 'feat_vyakhya', open: 'vyakhya', counts: ['vyakhya'], api: { url: '/api/vyakhya', count: (j) => ((j && j.items) || (Array.isArray(j) ? j : [])).length },
      works: ['Paath only or Paath with vyakhya on every bani', 'Direct audio plays in the app; page links open the source', 'Speaker and source named on every item'] },
    { flag: 'feat_kirtan_library', open: 'kirtan-library', counts: ['kirtan'], api: { url: '/api/kirtan-library?limit=1', count: (j) => (j && Number(j.total)) || 0 }, offStatus: 404,
      note: 'Library tracks show only while the Library is on too. Live feeds are never here: they are Radio stations.',
      works: ['The 31 ragas in SGGS order with their Ang ranges, and every ragi, with counts', 'Search in Punjabi, English or Hindi', 'A tap opens the source’s own page, or plays a Library track from its own link, with credit', 'Karaoke badge and filter on Library tracks with grade A or B line timings; the badge opens the karaoke view'] },
    { flag: 'feat_search', open: 'search', api: { url: `${BANIDB}/search/${encodeURIComponent('ਵਾਹਿਗੁਰੂ')}?searchtype=2&source=all&results=5`, external: 'BaniDB', count: (j) => ((j && j.verses) || []).length },
      works: ['Search button in the top bar of the main screens', 'Typing Harmonium, Nitnem or Chandi di Vaar and pressing Enter opens it', 'Results grouped by type, each bani and Gurbani line with its source', 'History stays on the phone; remove one or clear all'] },
    { flag: 'feat_feedback', open: 'feedback', feedback: true, api: { url: '/api/feedback', count: (j) => ((j && j.categories) || []).length }, offStatus: 404,
      works: ['Send feedback in More and a small link on each main screen', 'Five categories, up to 1000 characters, optional name or contact', 'Read and sort it in the Feedback inbox here'] },
    { flag: 'feat_kirat', open: 'kirat', kirat: true, api: { url: '/api/kirat', count: (j) => ((j && j.categories) || []).length }, offStatus: 404,
      note: 'No sample posts: the lists stay empty until you approve a post in the Kirat page.',
      works: ['Kirat in More: Jobs, Businesses and Services, Requests, with search and city and category filters', 'Anyone can send a post; it stays hidden until you approve it here', 'Call, WhatsApp and email details are copied, Share, and Report on every post', 'A job post ends 45 days after approval', 'Dashboard: approve, reject, edit, delete and read reports in the Kirat page'] },
    { flag: 'feat_rakhya', open: 'rakhya', counts: ['rakhya_links'], offStatus: 404, api: { url: '/api/links/rakhya_links', count: (j) => ((j && j.items) || []).length }, note: 'The words come from BaniDB and need the internet the first time.',
      works: ['Sankat Mochan Shabad in More and on Home: shabads by need and by collection (Sankat Mochan, Gur Shabad Sidhi, Japji Sahib, Dukh Bhanjani Sahib, Rakhiya de Shabad), each with its Ang, its vidhi and its meanings; a shabad that two or more books give is once under a need, and its page has every way of reading it', 'Repeat: the paath of the shabad plays as many times as its vidhi says, or 108, at a chosen speed, and counts itself; a reminder for each shabad on the phone', 'Dashboard: add, hide, reorder or change the recordings in Sankat Mochan Shabad: recordings'] },
    { flag: 'feat_meditative', open: 'meditative', counts: ['meditative_links'], offStatus: 404, api: { url: '/api/links/meditative_links', count: (j) => ((j && j.items) || []).length },
      works: ['Meditative Gurbani in More and on Listen: folders of calm simran, Mool Mantar, Japji Sahib by pauri and shabads, each with its length', 'A row plays inside the app, in YouTube’s own player, which stays in sight; your own recordings, in the folders called sound only, play as plain sound', 'Dashboard: add, hide, reorder or change rows in Meditative Gurbani: recordings; the Sub-section is the folder'] },
    { flag: 'feat_professionals', open: 'professionals', api: { url: '/api/professionals', count: (j) => ((j && j.professions) || []).length }, offStatus: 404,
      note: 'No sample entries: the lists stay empty until you approve an entry in the Professionals page.',
      works: ['Punjabi and Sikh Professionals in More: search by name, profession and city, in English, Punjabi or Hindi', 'Anyone can list themselves (name, profession, city, experience, languages, phone, registration number); it stays hidden until you approve it here', 'My entry: the person changes or removes it on the phone that sent it; a change waits here again', 'The phone is read only on one entry, and is copied; the registration number is never shown in the app', 'Dashboard: approve, hide, edit, delete, and change the list of professions in the Professionals page'] },
    { flag: 'feat_onboarding', open: 'onboarding',api: { url: '/api/onboarding', count: (j) => Object.keys((j && j.edits) || {}).length }, offStatus: 404,
      works: ['First launch: language, text size, an optional reminder, five tour cards and a word on respect, with Skip on every step and Back from step 2', 'Welcome screen: Continue as guest, Sign in with username; Google (and Apple on iPhone) show only once Sign in with Google and Apple is on and has its keys, never as a disabled button', 'Repeat the tour from Settings', 'A short explainer with Not now before the phone asks for notifications, location or the microphone', 'Edit every word in Welcome texts here'] },
    { flag: 'feat_gurmukhi_record', open: 'learn/record', note: 'Needs Gurmukhi sound on. Make a recorder code in Gurmukhi sounds (Recorders), then enter it in the app: Learn Gurmukhi, Record the letters.',
      works: ['Learn Gurmukhi home: Record the letters (for the person you chose)', 'Enter the recorder code once; it stays on that phone or browser until Sign out', 'Each letter, vowel sign, Painti Akhri box and word: record, hear it back, redo, then use it', 'A code that may publish puts the recording straight into the course; any other code sends it for your Approve here', 'Works on the phone app and the website (microphone asked first)'] },
    { flag: 'feat_gurmukhi_sound', open: 'learn/letters', api: { url: '/api/gurmukhi-sound', count: (j) => Object.keys((j && j.clips) || {}).length }, offStatus: 404,
      note: 'Needs Learn Gurmukhi / Punjabi. Zero recordings is normal until you upload and approve some in Gurmukhi sounds; the phone\'s own Punjabi voice (labelled computer voice) is used meanwhile, or the screen says Sound not added yet.',
      works: ['Alphabet and sounds: tap a letter, vowel sign, Painti Akhri box or example word to hear it, normal or slow', 'Pronunciation tutor on each letter: listen, say it, compare, with the mouth position in words; a recording of yourself stays on the phone only and is deleted when you leave', 'Sound quiz: hear a letter and pick it', 'A recording shows its speaker; a phone voice says Computer voice; no sound says Sound not added yet'] },
    { flag: 'feat_sources', open: 'granths', api: { url: `${BANIDB}/banis`, external: 'BaniDB', count: arr, detail: (j) => sourcesCheck(j) },
      works: [
        'One Granths and Banis place: Sri Guru Granth Sahib Ji (G), Dasam Bani (D), Chandi di Vaar (bani 13), Banis in folders, Bhai Gurdas Ji (B), Bhai Gurdas Singh Ji (S), Bhai Nand Lal Ji (N), Amrit Keertan (A), Rehitnamas and other Panthic writings (R)',
        'Source D covers Dasam Bani pages 1 to 1428 (checked against BaniDB): Jaap Sahib from page 1, Bachittar Natak from page 39, Zafarnama from page 1389. Bachittar Natak and Zafarnama are read as pages of D; they are not in the /banis list. Sarbloh Granth is not served by BaniDB and is not offered.',
        'B: Vaaran 1 to 40; S: pauris 1 to 28 of one Vaar; N and R: shabad by shabad in BaniDB order; A: 113 headings with their shabads; R also lists the Rehat Maryada texts from /rehats',
        'Reading aids, only where BaniDB has them: Punjabi meaning (G, D, most of B and N, some of S; none for R), English meaning (all), Hindi meaning (G only), Hindi transliteration and English transliteration (all)',
        'One first-letter search with a source filter (All, G, A, B, S, D, N, R) and the source named on every result; A has no lines of its own in BaniDB search',
        'Follow along (reading pace, not audio sync) on every text; word-by-word karaoke only where a Library track has word timings for that bani',
        'Every bani BaniDB lists is shown (completeness: the live count against the app); versions offered where they differ',
      ] },
    // Official links (backend/officiallinks.js), one folder each: 404 while off. The kirtan and paath lists follow feat_sources.
    { flag: 'feat_katha', open: 'katha', counts: ['katha_links'], offStatus: 404, api: { url: '/api/links/katha_links', count: (j) => ((j && j.items) || []).length },
      works: ['Katha in More: SikhNet Play katha collections, Browse by orator (every katha vaachak of the SikhLive.com katha index and the SikhNet Play Artists Directory) and Kirtan with katha',
        'Every row opens the source’s own page (Read the page here), with its credit; search and sections', 'Dashboard: Play opens the official page and Check link on every row of Katha: official links'] },
    { flag: 'feat_videos', open: 'videos', counts: ['videos_links'], offStatus: 404, api: { url: '/api/links/videos_links', count: (j) => ((j && j.items) || []).length },
      works: ['Videos in More: The Golden Temple, katha by Giani Sant Singh Ji Maskeen and Bhai Pinderpal Singh Ji, and Sikh songs',
        'Every row plays inside the app in YouTube’s own player; videos are never downloaded or hosted', 'Dashboard: Play and Check link on every row of Videos: official links'] },
    { flag: 'feat_speeches', open: 'speeches', counts: ['speeches_links'], offStatus: 404, api: { url: '/api/links/speeches_links', count: (j) => ((j && j.items) || []).length },
      works: ['Speeches in More: audio and video speeches and interviews from SikhLive.com and YouTube, by speaker',
        'Every row opens the official page; nothing is downloaded or hosted', 'Dashboard: Play and Check link on every row of Speeches: official links'] },
    { flag: 'feat_dhadi', open: 'dhadi', counts: ['dhadi_links'], offStatus: 404, api: { url: '/api/links/dhadi_links', count: (j) => ((j && j.items) || []).length },
      works: ['Dhadi Vaar and SikhSong in More: two sections, every dhadi jatha and kavishar (SikhLive.com and SikhNet Play) and the SikhSong artists A to Z',
        'Every row opens the official page; nothing is downloaded or hosted', 'Dashboard: Play and Check link on every row of Dhadi Vaar and SikhSong: official links'] },
    { flag: 'feat_history', open: 'history', counts: ['history_links', 'gurus'], offStatus: 404, api: { url: '/api/links/history_links', count: (j) => ((j && j.items) || []).length },
      note: 'The Sikh-History.com topics wait in needs review until the owner has opened a few in a browser (that site refuses automated checks).',
      works: ['History in More: the Sikh Gurus (the existing Gurus timeline, not a second one), Early Gursikhs, the Bhakti movement and the Bhagats (Bhagat Jaidev and the others), the chronology, Sikh life and times, warriors and martyrs',
        'Every topic opens its own page, with credit', 'Dashboard: Play and Check link on every row of History: official links'] },
    { flag: 'feat_paath_audio', open: 'paath', counts: ['bani_audio', 'granth_audio'], api: { url: '/api/bani_audio', count: arr },
      works: ['Listen on every bani opens the official player, with credit', 'Follow along at an adjustable speed, or word sync where a graded timing exists', 'Paath audio in More, in the same folders as the banis'] },
    { flag: 'feat_granths_regroup', open: 'granths', note: 'Needs Granths and Banis and Gutkas and Pothi Sahib on. The app gets your changes with the content (/api/content).',
      works: ['Granths lists only the granths and writings; Banis and Amrit Keertan are folders in Gutkas and Pothi Sahib', 'Dashboard: App structure renames, reorders, hides, adds folders, moves and copies, with Undo, History and a Parity check', 'Switch off: the screens are as before'] },
    { flag: 'feat_bani_audio_fix', open: 'paath', note: 'Needs the Library on as well. No API of its own: the bani page reads /api/library/bani/:id/tracks.',
      works: ['A bani page plays Approved Library recordings whose whole title is the bani name, even without word timings (auto-scroll stays)', 'A bani with no recording says plainly that audio is not added yet', 'Dashboard: Bani audio gaps lists every bani with the reason, and attaches a recording the owner holds (hidden until Approved with Proof kept)'] },
    { flag: 'feat_bani_folders', open: 'paath', counts: ['bani_audio'], api: { url: '/api/bani_audio', count: arr }, note: 'Needs Paath audio on as well.',
      works: ['Paath audio lists one folder per bani (Nitnem always, any other bani once it has a recording), even with one reciter', 'Opening a folder shows every reciter version, grouped by reciter'] },
    { flag: 'feat_nitnem_folder', open: 'favorites', note: 'No API: kept on the phone. Needs Favourites with folders and the Library on.',
      works: ['Add to my Nitnem recordings in the bani reader audio bar and in the player', 'The Nitnem folder in Favourites shows the ragi, Move up and Move down, and Play the whole Nitnem folder', 'Plays only Library tracks the server serves; resumes where each was left', 'Off: nothing changes'] },
    { flag: 'feat_fav_folders', open: 'favorites', note: 'No API: Favourites are kept on the phone.',
      works: ['A heart on banis, Angs, stories, Shabads, tracks, news, lessons and radio stations opens the folder picker', 'Folders Nitnem and Kirtan to start with; make, rename, delete (with Undo), move, sort, search', 'Export and import as a text file', 'Off: Saved is as it was'] },
    { flag: 'feat_my_nitnem', open: 'paath', counts: ['bani_audio'], api: { url: '/api/bani_audio', count: arr }, note: 'Needs Paath audio on as well.',
      works: ['Add to my Nitnem on every recording, and Remove', 'My Nitnem lists the chosen banis, with the reciters picked for each'] },
    { flag: 'feat_reader_find', open: '(tabs)', note: 'No API: open a bani, then Find on the bottom bar.', works: ['Find searches the lines of the open text in Gurmukhi, English letters, Hindi letters or the English meaning', 'A tap on a result jumps to that line', 'Nothing found is said plainly; Gurbani is never changed', 'Switch off: no Find button'] },
    { flag: 'feat_voice_paath', open: '(tabs)', note: 'No API: open a bani, then Read aloud on the bottom bar. The button shows only on a phone build that has a speech recogniser; on this build it does not.',
      works: ['Read aloud: each word of the current line lights as it is heard, and the next line starts when this one is done', 'Pause and Resume go on from the line left; This line again; Start again goes to the first line', 'Off: no Read aloud button'] },
    { flag: 'feat_reader_small_player', open: '(tabs)', note: 'No API: open a bani with a Library recording, then the arrow on the player under the text.', works: ['The arrow folds the player to one bar with Play and the title; the arrow on that bar opens it again', 'The choice is remembered on that phone', 'Switch off: the player is shown whole, with no arrow'] },
    { flag: 'feat_path_side_pane', open: '(tabs)', note: 'No API: the sections come from the structure BaniDB sends with each bani, shown in the app.',
      works: ['A Sections button in every bani reader opens a pane listing each ashtpadi, pauri or shabad with its number and first line', 'Search by words or first letters of each word; tap to jump', 'The section on screen is marked; Continue from here and Join at section N', 'Off: the reader is as it was'] },
    { flag: 'feat_clean_names', open: 'kirtan-library', note: 'No API of its own: names are cleaned in the app from the artist names the Library and Kirtan library already send.',
      works: ['One display name per person (Bhai Avtar Singh), spelling variants merged', 'By ragi lists people with a count; a person opens every recording of every spelling', 'Blank or other shows Unknown ragi', 'Off: names are as before'] },
    { flag: 'feat_three_scripts', open: '(tabs)', note: 'No API: the lines in English and Hindi letters and the meanings come from BaniDB, shown in the app.',
      works: ['Every Gurbani page has the meaning in sight as three buttons, Punjabi, Hindi and English, one, two or all three; the Letters button above them has Gurmukhi, Hindi and English letters', 'The choice is remembered and the same on every page', 'What BaniDB does not have for a text is said in plain words', 'Off: the buttons stay, but the Gurmukhi line cannot be hidden'] },
    { flag: 'feat_karaoke_library', open: 'library', library: true, note: 'Needs the Library on as well. No API of its own: it uses the word and line timings the app already loads.',
      works: ['Open karaoke from the Library and from any playing track that has word or line timing', 'Timing that was not checked by ear says "Timing not verified"', 'Off: no Open karaoke button and no label'] },
    { flag: 'feat_titles_i18n', open: 'library', library: true, note: 'Choose Punjabi or Hindi in Settings > App language. Titles come from GET /api/titles; the owner types them in the dashboard (Titles). Where none is typed, the title stays as it came; only the preview build (REVIEW_BUILD=1) shows a machine suggestion, flagged, for checking. Not read by a native speaker.',
      works: ['Track and ragi names you typed show in the chosen language', 'A name with no typed title stays as it came (machine suggestions only on the preview build, flagged)', 'Search finds all three spellings', 'Off: titles stay as they are'] },
    { flag: 'feat_chrome_i18n', open: '(tabs)/simran', note: 'Choose Punjabi or Hindi in Settings > App language. No API of its own. The Punjabi and Hindi words are not yet read by a native speaker.',
      works: ['Tab bar, Home, More, Simran and Listen show Punjabi or Hindi', 'English stays English', 'Off: every screen is in English as before'] },
    { flag: 'feat_kirtan_raag_list', open: 'kirtan-library', note: 'Needs the Kirtan library on and kirtan-raags.json made on the PC (npm run raag:list -- --apply; docs/KIRTAN-LIBRARY.md, Raag list). With no file nothing changes. No API of its own: GET /api/kirtan-library gives the raga, via list.',
      works: ['More recordings under By raga, each from its Shabad\'s Ang in Sri Guru Granth Sahib', 'A track the library already places keeps its raga', 'Tracks still unplaced stay under Raga not known yet', 'Off: the list is not read'] },
    { flag: 'feat_kirtan_local', open: 'kirtan-library', note: 'Needs the Kirtan library on and kirtan-local.json made on the PC (npm run kirtan:sort -- --apply; docs/KIRTAN-LIBRARY.md, Our own copies). With no file nothing changes. API: /api/kirtan-local/<id> plays one listed copy.',
      works: ['The sorted copies show under their ragi in By ragi and play in the player bar', 'A Library track we hold the same recording of plays our copy, with its raga and karaoke', 'The outside link of the same Shabad by the same ragi is gone; every other link stays', 'Off: the list is not read and the copies are not served'] },
    { flag: 'feat_local_library', open: '', admin: true, offStatus: 404, api: { url: '/api/admin/local-library', signedIn: true, count: (j) => ((j && j.ragis) || []).length },
      note: 'Needs local-library.json made on the PC (scripts/scan-gurmat.mjs; docs/LOCAL-LIBRARY.md). With no file it lists nothing. Private: shown and played only to the signed-in owner, never public.',
      works: ['The owner\'s own recordings are listed by ragi in the dashboard and in the app', 'A recording plays from this server, only for the signed-in owner', 'No public address lists or serves them', 'Off: the list answers 404 and nothing plays'] },
    { flag: 'feat_sing_guide', open: 'kirtan-karaoke', note: 'Needs the Kirtan library on and the tune files made on the PC (docs/KARAOKE-PRACTICE.md, Tune guide). A track with no tune file shows no guide. API: /api/library/track/<id>/pitch.',
      works: ['The ragi\'s own notes for the lit line', 'Listen to me shows your note while you sing', 'Stop listening shows how close to the tune you were, and Play that line plays the line to practise', 'Off: no tune guide and /pitch answers none'] },
    { flag: 'feat_sing_turns', open: 'kirtan-karaoke', note: 'Needs the Kirtan library on and a track with line timings. No API of its own.',
      works: ['The ragi sings a line, the recording pauses for your turn, then the next line plays', 'Stop singing after the ragi ends the turns; a seek elsewhere ends them too', 'Off: the recording plays straight through'] },
    { flag: 'feat_sing_slow', open: 'kirtan-karaoke', note: 'Needs the Kirtan library on. No API of its own.',
      works: ['Practice speed 75% or 90% with the pitch kept', 'Takes are recorded and heard back at normal speed', 'Back to normal on a new track or on leaving the karaoke screen', 'Off: normal speed only'] },
    { flag: 'feat_sing_backing', open: 'kirtan-karaoke', note: 'Needs the Kirtan library on and the music-only files made on the PC (singbacking/<id>.m4a, docs/KARAOKE-PRACTICE.md). API: /api/library/track/<id>/backing.',
      works: ['With the ragi / Music only on the karaoke card of a recording that has a music-only track', 'Music only plays from the same moment, the lines stay in step', 'A recording without one shows no switch', 'Off: the recording always plays with the ragi'] },
    { flag: 'feat_sing_log', open: 'kirtan-karaoke', note: 'Needs the Kirtan library on. Kept on the phone only; nothing is sent.',
      works: ['A log of tune-guide and turns sessions', 'Clear empties it', 'Off: no log is kept or shown'] },
    { flag: 'feat_karaoke_scripts', open: 'library', library: true, note: 'Needs the Library on as well. No API of its own: the extra lines and meanings come from BaniDB for the same Gurbani line.',
      works: ['Under each Gurmukhi line: the words in Hindi letters and in English letters, and the Punjabi, Hindi and English meanings, chosen on the player itself (the same choice as every Gurbani page)', 'A meaning BaniDB does not have says not available', 'Off: only the Gurmukhi karaoke where the words are timed'] },
    { flag: 'feat_meanings_punjabi', open: 'library', library: true, note: 'Needs Karaoke in three languages on as well (the reader also takes Three scripts). No API of its own: the meanings come from BaniDB for the same Gurbani line.',
      works: ['Under each Gurmukhi line: the Punjabi meaning first, then Hindi, then English, in the karaoke views and the reader', 'Punjabi, Hindi and English each switched on or off, all on at first, remembered on the phone',
        'A line with no Punjabi meaning in BaniDB says not available', 'Off: rows and switches as before'] },
    { flag: 'feat_share_card', open: 'sggs', note: 'No API: the picture is made on the phone. Long press a verse, or use the button on Learn Gurmukhi / Punjabi, Alphabet and sounds.',
      works: ['Long press a verse: Copy or Share picture', 'Alphabet and sounds progress card has Share picture', 'Switch off: a long press only copies and there is no button'] },
    { flag: 'feat_inapp_links', open: 'katha', note: 'Acts on every outside link; SikhNet Play and SikhLive.com pages are read through /api/page-audio. Needs Katha, Videos or Dhadi on. Always on.',
      works: ['A direct audio or video link plays in the app player (mini player, queue, background)', 'A SikhNet Play or SikhLive.com row opens our Recordings screen: Play all, each recording in the app player, videos on the same screen, its albums as more screens',
        'YouTube, SoundCloud, Spotify and Apple Music links show their official player in our screen', 'Nothing opens another site or app: no Open the website, Open on SoundCloud or Open on SikhNet button'] },
    { flag: 'feat_web_hide_pages', open: 'amritvela', note: 'Website only; no API of its own. Open Katha or Amritvela in the website: rows with no player and no page the website can show are left out.',
      works: ['On the website, no row ends on a "cannot be shown" card, in the lists and in Search', 'History keeps every row', 'One line under the list says how many pages open in the phone app', 'Rows that play, have an official player or a page the website can show stay', 'Phone app: every row as before', 'SikhNet Play and SikhLive.com rows stay on the website too: they play in the app player'] },
    { flag: 'feat_inpage_play', open: 'amritvela', note: 'No API of its own: acts on the link rows already listed. Open Amritvela and press Play on an Apple Music or YouTube row.',
      works: ['An Apple Music, YouTube or SoundCloud row has a Play button; the official player opens at the bottom of the same page', 'Play on a second row replaces the first; Close removes the player', 'A SikhNet Play or SikhLive.com row says it plays in the app player and opens the Recordings screen'] },
    { flag: 'feat_saved_pages', open: 'history', note: 'Needs pages saved on the PC (npm run pages:save; docs/SAVED-PAGES.md). With none saved nothing changes. API: GET /api/saved-pages, /api/saved-pages/page?url=.',
      works: ['A Sikh History row (sikh-history.com), a written vyakhya (Darpan) or another saved page opens in the app\'s own reader', 'The reader names the site, the date saved and the original address', 'On the website these rows show only when their page is saved', 'Off: links work as before and /api/saved-pages answers 404'] },
    { flag: 'feat_stay_in_app', open: 'amritvela', note: 'No API of its own: acts on the in-app player screen and the website\'s page card. Always on.',
      works: ['A SoundCloud track that cannot play says so, with Try again and Back, and no Open on SoundCloud button', 'On the website, a page that cannot be shown says so on our card, with no Open the website button'] },
    { flag: 'feat_inapp_external_player', open: 'amritvela', note: 'No API of its own: acts on SoundCloud links. Open Amritvela and tap a SoundCloud row. Always on.',
      works: ['A SoundCloud row opens our player screen with title, Back, Previous, Play and Next', 'A track that cannot play says so and offers Try again; nothing opens SoundCloud'] },
    { flag: 'feat_list_search', open: 'sehaj-paath', note: 'No API of its own: the screens search the list they already have.',
      works: ['Sehaj Paath: type an Ang number to see its recording', 'Amrit Keertan, Karaoke and News have a search box', 'Switch off: no search box'] },
    { flag: 'feat_search_firstletter', open: 'sggs', note: 'No API of its own: the phone asks BaniDB (api.banidb.com) directly. Needs a phone or the website to see it.',
      works: ['More > Guru Granth Sahib: one box, Find a shabad, with First letters, Word and Ang', 'First letters: type or tap the first letter of each word of a line; lines come with their Ang and open that Ang', 'Ang: type 1 to 1430 and the Ang opens', 'Switch off: the older boxes (Go to an Ang, Search by first letters)'] },
    { flag: 'feat_search_scopes', open: 'search', note: 'No API of its own: the lists search what they hold, or ask the Kirtan library, Library and names APIs, which then match across scripts.',
      works: ['Search shows a row of sections to search in, with See all', 'Long lists have their own search box with a count', 'Switch off: search looks as before'] },
    { flag: 'feat_keep_awake', open: 'settings', note: 'No API: needs a real phone to see the screen stay on.', works: ['Reading a bani, an Ang or the Hukamnama keeps the screen on', 'Settings, Reading: Keep screen on while reading (on unless the person turns it off)', 'Switch off: the screen sleeps as the phone is set'] },
    { flag: 'feat_reduced_motion', open: 'pothi', note: 'No API: acts only when the switch is on and the phone or browser also asks for reduced motion.',
      works: ['Screen changes and pop-ups appear without sliding', 'The reader, the Library lines and the Pothi shabad scroll without easing', 'Switch off, or no system setting: motion as before'] },
    // Today's Hukamnama: 404 while off. The archive answers once the first day is saved (05:30 IST, or Refetch here).
    { flag: 'feat_resume_listening', open: '(tabs)/listen', note: 'No API: the position stays on this phone only.',
      works: ['The last recording is offered again from where it stopped, on Home and Listen', 'Live radio is not resumed', 'Settings, Reset reading progress, forgets the position'] },
    { flag: 'feat_daily_hukamnama', open: 'hukamnama', offStatus: 404, api: { url: '/api/hukamnama/archive?limit=1', count: (j) => (j && Number(j.total)) || 0 },
      note: 'Fetched at 05:30 IST (retries 06:00, 06:30, 07:00, 08:00) while the switch is on; Refetch a day on the Daily Hukamnama page.',
      works: ["The Hukamnama page (one page since 27 Dec 2026, with feat_hukamnama): date, Ang, Gurmukhi from BaniDB with Punjabi, English or Hindi (transliteration too), and the archive of earlier days",
        'Play streams the Hukamnama Audio from its SGPC link, Katha the Katha Audio, with SGPC named; if it fails, the text stays',
        'Lines light in time where the PC made graded A or B line timings for that day, else Follow along at a reading pace',
        'Nothing but the date, the Ang and the two links is read from the SGPC page; no audio is downloaded, stored or proxied by the server',
        'Dashboard: the Daily Hukamnama page shows every saved day and refetches one'] },
    { flag: 'feat_silent_sound', open: '(tabs)/listen', note: 'No API: play a recording of up to 20 minutes and open the player.',
      works: ['Under Play stand two choices: Normal sound and Silent', 'The first time, Silent says what to know and asks I understand or Cancel', 'Silent keeps the place, moving bars show the sound, and the small player says Silent', 'Live radio and YouTube have no such choice; recordings over 20 minutes have it only in the Android app', 'Switch off: every recording plays with its normal sound'] },
    { flag: 'feat_howto', open: 'radio', note: 'No API. The slides are in the app, and their words are under App words.',
      works: ['How this works at the top of a page opens slides that move by themselves, one for each button of the page', 'Stop, back, next and See it again work; after the slides were opened once, the question mark in the top bar opens the same',
        'Drawn by the app in English, Punjabi and Hindi, so there are no picture files'] },
    { flag: 'feat_more_used', open: '(tabs)/more', note: 'No API: the openings are counted on the phone and never sent, so nothing about them is shown here.',
      works: ['A part of the app opened three times stands at the top of More, under You open most, and no longer in its own group', 'It counts from Home, Search and links too; Back and a reload do not count, and a habit that ends sinks again',
        'Settings, Text size and appearance: Put More back in its usual order puts every tile back', 'Switch off: More has its usual order and nothing is counted'] },
    { flag: 'feat_ask_pages', open: 'ask', note: 'No API and no key: the phone finds the answer in the lists you approved.',
      works: ['A typed or spoken question in English, Punjabi or Hindi is answered with the words of a page of the app, with its sources and a button to that page',
        'It reads only sections that are on, and in them only what you approved: the more you approve, the more it can answer', 'With no answer it says so and shows the closest pages'] },
    // Ask Sangat Saathi: 404 while off, and also while the server has no ASK_AI_KEY (the app hides it then).
    // The sections with three values (backend/review.js): the app gets approved items only, and only while the switch is on.
    { flag: 'feat_sakhis_more', open: 'sakhis', review: true, counts: ['sakhis'], api: { url: '/api/sakhis', count: arr }, works: ['Every approved sakhi in Punjabi and Hindi too', 'While it is not on for everyone, only the first English sakhis show'] },
    { flag: 'feat_historic_gurdwaras', open: 'historic-gurdwaras', review: true, counts: ['historic_gurdwaras'], api: { url: '/api/historic_gurdwaras', count: arr }, works: ['A list by country, with search', 'Each Gurdwara with its history, its place on the map and its sources'] },
    { flag: 'feat_personalities', open: 'personalities', review: true, counts: ['personalities'], api: { url: '/api/personalities', count: arr }, works: ['A list with search and kinds', 'A short page for each person, with sources'] },
    { flag: 'feat_sikh_terms', open: 'terms', review: true, counts: ['sikh_terms'], api: { url: '/api/sikh_terms', count: arr }, works: ['Every term in Gurmukhi with its meaning in English, Punjabi and Hindi', 'Search in any of the three'] },
    { flag: 'feat_about_sikhism', open: 'about-sikhism', review: true, counts: ['about_sikhism'], api: { url: '/api/about_sikhism', count: arr }, works: ['A short introduction in the language of the app', 'The sources stand under each part'] },
    { flag: 'feat_guru_facts', open: 'gurus', review: true, counts: ['guru_facts'], api: { url: '/api/guru_facts', count: arr }, works: ['Parents, family, towns and joti jot on the page of each Guru'] },
    { flag: 'feat_pictures', open: 'pictures', review: true, counts: ['pictures'], api: { url: '/api/pictures', count: arr }, works: ['The approved paintings on the pages of the Gurus and on the Pictures page', 'The photos on the pages of the Gurdwaras', 'Maker and licence under every picture'] },
    { flag: 'feat_questions', open: 'questions', review: true, counts: ['questions'], api: { url: '/api/questions', count: arr }, works: ['Questions by topic, each opening its short answer', 'The sources stand under each answer'] },
    { flag: 'feat_journeys', open: 'journeys', review: true, counts: ['journeys'], api: { url: '/api/journeys', count: arr }, works: ['The stops of the journeys in order, each with its map'] },
    { flag: 'feat_topics', open: 'topics', review: true, counts: ['topics'], api: { url: '/api/topics', count: arr }, works: ['Short pages by kind', 'A name in our own texts opens its page inside the app'] },
    { flag: 'feat_sangrand', open: 'sangrand', review: true, note: 'No API of its own: the pauri comes from BaniDB.', works: ['The pauri of the month from Barah Maha Majh, opened from the Hukamnama page', 'A reading plays only when its address and a permission note are in App settings'] },
    { flag: 'feat_gatka_turban', open: 'videos', review: true, api: { url: '/api/links/videos_links', count: (j) => ((j && j.items) || []).filter((x) => ['Gatka', 'Turban tying'].includes(x.section)).length }, works: ['Gatka and turban tying in Videos, in the official player, with credit', 'Only videos with a permission or licence note'] },
    { flag: 'feat_ask_ai', open: 'ask', offStatus: 404, api: { url: '/api/ask', count: (j) => ((j && j.languages) || []).length },
      note: 'Needs ASK_AI_KEY on the server: with the switch on and no key, this test shows an error (404).',
      works: ['A question in English, Punjabi or Hindi gets a short answer in the same language, from the sources found first',
        'Every source is cited: Gurbani lines from BaniDB exactly as given (with their source and Ang), Sakhis, Gurus, calendar days, Vyakhya, banis',
        'A tap on a citation opens its screen; no source: it says so and suggests asking a granthi', 'A note says it can be wrong; a thumbs down goes to the Feedback inbox',
        'Per-person daily limit and a daily cap for everyone; only counts are kept (Ask Sangat Saathi page)'] },
    // News: 404 while off. Headlines only, each opening the paper's own page; the feeds are read every 30 minutes.
    { flag: 'feat_news', open: 'news', offStatus: 404, api: { url: '/api/news', count: (j) => ((j && j.sources) || []).length },
      note: 'The count is the sources switched on. Headlines arrive within a minute of switching on (the first read), then every 30 minutes.',
      works: ['Headlines from SGPC (official), Rozana Spokesman, Nawan Zamana and Sikh Siyasat News: title, a short snippet, the paper and the time',
        'A tap opens the paper\'s own page, with credit; no article text or images are copied', 'Topics and sources chosen in the app, kept on the phone only',
        'Sources switched on or off on the News page here; each feed read politely (cache headers, 10 minutes apart at least)'] },
    // Sikh news only: needs News on. Same address; with the switch off the list is unchanged.
    { flag: 'feat_sikh_news', open: 'news', offStatus: 404, api: { url: '/api/news', count: (j) => ((j && j.items) || []).length },
      note: 'Needs News on too. The count is the headlines that passed the Sikh filter; the topic tabs become the five categories.',
      works: ['Only stories with a Sikh word (Sikh, Sikhi, Gurdwara, SGPC, Akal Takht, Gurbani and more, in English, Punjabi and Hindi), or from a Sikh source, and nothing on the owner deny list',
        'Five categories: Sikh news, Sikh history, Gurdwara and SGPC, Diaspora, Events; one story told by two papers shows once',
        'Read full story opens the in-app reader (or our own story card where the paper does not allow it); the last list is kept for offline',
        'News page here: allow and deny words, add or remove your own sources with a licence note, hide a headline'] },
    // News alerts: what the app is offered; the dashboard's News page has the counts, the last sends and a test.
    { flag: 'feat_news_alerts', open: 'news', api: { url: '/api/alerts', count: (j) => ((j && j.papers) || []).length },
      note: 'The count is the papers a person can choose. Needs News on. Nothing to set up on the server. The phone app also needs an Expo project number in its build.',
      works: ['News, News alerts: all papers, or one or more papers from a list with a search; changed or switched off at any time, and the page always says what is on',
        'The website gets them with the page closed; an iPhone browser needs the app on the Home Screen first, and the page says so',
        'Stories that come together are one alert; at most as many a day as set on the News page; none 22:00 to 06:00 in the person\'s own time unless they turn that off',
        'Hidden headlines, switched-off papers, the Sikh filter, hidden sources and topics and the calm view count here too; nothing old after a restart, nothing twice',
        'Important news only (with ASK_AI_KEY): a small model picks official announcements, date changes and emergencies, at most 2 a day, 10 minutes to Reject on the News page',
        'News page here: how many people per paper, the daily limit, the last sends, and Send a test to this browser'] },
    { flag: 'feat_hukamnama_alert', open: 'hukamnama', api: { url: '/api/alerts', count: (j) => (j && j.hukamnama ? 1 : 0) },
      note: 'The count is 1 while it is offered. With Today\'s Hukamnama off, the server still fetches the day\'s text from BaniDB while somebody waits for it.',
      works: ['The Hukamnama page and Settings, Reminders: Tell me when today\'s Hukamnama comes', 'One notification a day, when the day\'s text is on the server; a tap opens the Hukamnama; no Gurbani in it',
        'The daily reminder at a fixed time and this alert switch each other off, so there is never a second one', 'Daily Hukamnama page here: how many people, the last sends, and Send a test to this browser'] },
    { flag: 'feat_display_settings', open: 'settings', note: 'No API: choices are saved on the phone or in the browser. Punjabi and Hindi words wait for a native reader.', works: ['Settings has a Display section with a live preview', 'App text 100% to 200%, Gurbani size, translation size, line spacing', 'Home: show, hide and reorder sections', 'Wide screens: phone or wide layout, reading width', 'Light, dark or same as the phone; reduced motion', 'Reset to default', 'Switch off: the app looks as before'] },
    { flag: 'feat_home_nitnem_now',open: '(tabs)', note: 'No API: built into the app. Needs Nitnem on.', works: ['Home shows the banis of the hour: Morning 4 AM to 4 PM, Evening 4 PM to 8 PM, Night otherwise', 'A tap opens the bani; the one the picture’s button already opens is left out; a bani read today says so', 'Switch off: Home is as before'] },
    { flag: 'feat_home_today', open: '(tabs)', note: 'No API: built into the app. Today\'s Hukamnama line needs the internet once a day.', works: ['Home shows today\'s date with the Nanakshahi date beside it', 'Next up: the next checked Calendar day (Gurpurab, Sangrand, Puranmashi and the rest), even while Calendar is off; a tap opens the Calendar only while it is on', 'The first Gurbani line of today\'s Hukamnama, with its Ang; a tap opens the Hukamnama', 'Switch off: Home is as before'] },
    { flag: 'feat_amritvela_routine', open: 'amritvela-routine', note: 'No API: built into the app. Kept on the phone. The alarm part needs the phone app.', works: ['My Amritvela Nitnem: Japji, Jaap, Tav Prasad Savaiye, Chaupai and Anand Sahib in order by default; add, remove and reorder banis, add 5 to 30 minutes of simran before or after', 'Start opens the first bani in the reader; Next at its end opens the following one; Stop, and Resume opens the same step again today', 'A bani finished here is Read today on the Nitnem tab too, and one read there is done here', 'Settings > Gurbani alarm > Open my Amritvela routine: tapping the alarm opens the routine (a kirtan is then optional)', 'Home shows the routine card from 2 AM to noon; the Amritvela screen always', 'Switch off: no routine card, the alarm starts only the kirtan'] },
    { flag: 'feat_header_i18n', open: 'settings', note: 'No API: built into the app. Needs feat_chrome_i18n on. Choose Punjabi or Hindi in Settings > App language. The words are drafts, not read by a native speaker (docs/NATIVE-CHECK-HEADER-TITLES.csv).', works: ['The top bar of each screen shows its name in Punjabi or Hindi: Settings, Search, Sangrand, Library and the rest', 'A name still waiting for its native check (My Nitnem recordings, Historical Gurdwaras) stays in English', 'English chosen, or this switch or feat_chrome_i18n off: every top bar is as before'] },
    { flag: 'feat_home_live_kirtan', open: '(tabs)', note: 'No API: built into the app. Needs Radio or Amritvela Trust on.', works: ['Home shows Live kirtan rows with Continue listening: Radio opens the Radio screen, Amritvela Trust opens the Amritvela screen', 'A row shows only while its screen is on; with both off there is no row', 'Switch off: Home is as before'] },
    { flag: 'feat_home_dasam', open: '(tabs)', note: 'No API on Home: the tile opens the Dasam Bani source screen, whose pages come from BaniDB. Needs Granths and Banis on.', works: ['Explore on Home shows a Dasam Granth tile after Guru Granth Sahib', 'A tap opens the Dasam Bani screen: go to a page, where each bani starts, and its banis', 'Granths and Banis off: no tile'] },
    { flag: 'feat_gurdwara_follow', open: 'my-gurdwaras', note: 'No API: kept on the phone only, with no account; nothing is sent to a server. The map needs a connection.', works: ['Each Gurdwara card has Follow / Unfollow and Mark visited / Unmark visited, and shows "Visited on" its date', 'The Gurdwara finder links to My Gurdwaras at the top', 'My Gurdwaras lists Following and Visited with the visit date, Map, Share, Unfollow and Unmark visited, also offline', 'Switch off: no buttons on the cards and no link'] },
    { flag: 'feat_panj_takht', open: 'historic-gurdwaras', note: 'No API: uses the Historical Gurdwaras list. Needs Historical Gurdwaras shown. Writes no text of its own.', works: ['Historical Gurdwaras shows a Panj Takht chip beside the countries', 'It lists the entries for Akal Takht, Kesgarh, Damdama, Patna and Hazur Sahib that are in the list; a missing one is left out', 'No Takht entry in the list: no chip'] },
    { flag: 'feat_nitnem_ardas', open: '(tabs)', note: 'No API: built into the app.', works: ['Nitnem lists Ardas after the Night banis and opens it', 'Switch off: the list is as before'] },
    { flag: 'feat_desktop_menu', open: '(tabs)', note: 'No API: built into the app. Open at desktop width.', works: ['At 1024 px or wider (website, or a tablet held sideways) a side menu replaces the tab bar', 'Screens read in a column of about 820 px beside the menu', 'Switch off: the bottom bar as before'] },
    { flag: 'feat_desktop_layout', open: 'hukamnama', note: 'No API: built into the app. Website only: open at 1280 px, then narrow the window below 900 px.', works: ['At 900 px or wider on the website the side menu (Home, Nitnem, Listen, Simran, More) stands at the left and the bottom bar is hidden', 'Text lines are about 720 px at most (a 768 px column with its padding)', 'Below 900 px, and on phones and tablets, the layout is exactly as before', 'Switch off: the side menu only from 1024 px, as before'] },
    { flag: 'feat_names_hukam_letter', open: 'names', note: 'Needs the internet for today\'s Hukamnama.', works: ['Baby names shows a button: Use today\'s Hukamnama letter', 'It picks the first Gurmukhi letter of the first line and lists the names with that letter', 'Switch off: the button is gone'] },
    { flag: 'feat_names_layout', open: 'names', note: 'No API: built into the app. Needs Baby names on. Look at phone and desktop width.', works: ['Search, gender, first letter and the Hukamnama letter button sit together in one card with labels', 'Above the list: the count and one chip per filter in force; a tap on a chip removes that filter, Clear all removes every one', 'Each first letter of the list is its own card; the shortlist is one card with a Share button', 'Tap a name: its gender and first letter as chips, the meaning in its own card, origin and how to say it together, the buttons side by side', 'On a wide screen the page stays in the reading column', 'Switch off: Baby names is as before'] },
    { flag: 'feat_seva_private_diary', open: 'seva', note: 'No API: built into the app.', works: ['Seva shows no points or streak, and says the diary is private', 'Switch off: Seva is as before'] },
    { flag: 'feat_easy_mode', open: '(tabs)', note: 'No API: built into the app. This switch changes nothing now: Easy mode is each person\'s own choice, in Settings (Text size and appearance) and in the welcome tour.', works: ['With Easy mode chosen, Home shows a few big rows: Hukamnama, Continue reading, Nitnem, kirtan, favourites, Gurdwaras, search, text size and language, Everything else', 'Each row opens a screen that already exists', 'Rows follow the app language; Punjabi and Hindi wording waits for a native reader', 'Show the full Home, at the foot, brings the full Home back'] },
    { flag: 'feat_reminders_fix', open: 'calendar', note: 'No API: reminders are saved on the phone or in the browser. Needs Calendar on. On a phone they are scheduled notifications that survive a restart; in a web browser they show only while the page is open.', works: ['My reminders on the Calendar: add, edit, switch off, delete', 'On the day or 1 day before, at the chosen time, once or every year', 'Send me a test reminder in 1 minute', 'Daily Nitnem reminder in Settings', 'Switch off: the old one-switch 8 AM reminder returns'] },
    { flag: 'feat_seek10', open: '(tabs)/listen', note: 'No API: two buttons on the mini player and the reader audio bar, for a recording that knows its length (not a live station). The full player already has its own pair.', works: ['Back 10 s and Forward 10 s while a recording plays', 'Switch off: the mini player and the reader audio bar have no such buttons'] },
    { flag: 'feat_a11y_pass', open: '(tabs)/listen', note: 'No API: check with a screen reader on the phone, and with the Tab key on the web.', works: ['Icons that only decorate are skipped by screen readers', 'Buttons on Listen and the reader are read with a label', 'Web: Gurmukhi text is tagged as Punjabi and keyboard focus has a clear ring', 'Gurbani text is unchanged', 'Switch off: as before'] },
    { flag: 'feat_design_polish', open: '(tabs)', note: 'No API: look at Home, Nitnem, the reader and the tab bar at phone and desktop width.', works: ['Home shows a hero card with today\'s Hukamnama and where you left off', 'Loading shows grey placeholder lines, not only a spinner'] },
    { flag: 'feat_credits_page', open: 'credits', note: 'No API: open More or Settings, then Credits.', works: ['Credits lists the pictures, fonts and sources with their licences', 'Rows with nothing to show are hidden'] },
    { flag: 'feat_gurus_layout', open: 'gurus', note: 'No API: uses the Gurus rows. Needs Gurus on. Writes no text of its own and shows no picture.', works: ['The Gurus: the timeline in a card with a key (Lifetime, Years as Guru), and every Guru in one card with his number in a round seat, years as Guru, essence and life bar', 'A Guru\'s page opens with a card: his number, The first Guru to The tenth Guru, years, name, essence, and Born, Place of birth and Guruship as facts at a glance', 'Key teachings in one card; Previous and Next Guru as two cards', 'Switch off: both screens are as before'] },
    { flag: 'feat_calendar_nanakshahi', open: 'calendar', note: 'No API: needs Calendar on. Month names need a native check.', works: ['Under the month name: the Nanakshahi months and year, and today as a Nanakshahi date', 'Events this month: every event of the month shown, in date order', 'Switch off: the Calendar is as before'] },
    { flag: 'feat_calendar_layout', open: 'calendar', note: 'No API: needs Calendar on. Look at phone and desktop width, light and dark.', works: ['At the top: the next confirmed event in a navy card with its countdown; tapping it opens its details', 'The month name, arrows and grid sit together on a paper card', 'Each listed event starts with a date tile (day and short month)', 'Switch off: the Calendar is as before'] },
    { flag: 'feat_repeat_all', open: '(tabs)/listen', note: 'No API: a Repeat all choice under When this ends in the player (needs Listen on and a list of 2 or more tracks).', works: ['Repeat all loops the list: after the last track the first plays', 'Next on the last track and Previous on the first wrap round', 'Switch off: Repeat all is gone and a saved choice plays as Play next'] },
    { flag: 'feat_web_offline', open: 'hukamnama', note: 'No API: website only. Turn on, open the site once online, then go offline in the browser tools (Network, Offline) and reload.',
      works: ['The app opens again with no network after one online visit', 'An offline banner shows at the top while offline', 'Hukamnama and banis already opened show their saved text; a new one says it is offline, with Retry', 'A blocked network says so in 5 seconds, with Retry, not after 10 to 15', 'Switch off: the saved app copy is removed and everything is as before'] },
    { flag: 'feat_keypads', open: 'pothi', note: 'No API: built into the app and this dashboard. Needs Kirtan Pothi on for the letter keypad, and In-app keyboard on for the typing keyboards.',
      works: [
        'Kirtan Pothi, Letters: a Punjabi, English and Hindi switcher; Punjabi first; the last choice is remembered on the device',
        'The letters box also takes the phone or computer keyboard, in any of the three scripts',
        'Every in-app keyboard (app and dashboard) shows the same three buttons',
        'Hindi typing finds Gurbani (Pothi, Ang search, other sources); Gurbani itself is never changed',
        'Switch off: everything is as before',
      ] },
    { flag: 'feat_keyboard', open: 'sakhis', note: 'No API: the keys are built into the app and into this dashboard. With the switch on, try the globe in any text box here (search, forms) and in the app.',
      works: [
        'A globe in every text box opens the in-app keyboard: English (QWERTY), Hindi (InScript style, matras and conjuncts such as क्ष त्र ज्ञ) and Punjabi (Gurmukhi, with matras, adhak, tippi, bindi and ਸ਼ ਖ਼ ਗ਼ ਜ਼ ਫ਼ ਲ਼)',
        'Language key cycles EN, HI, PA; Shift, numbers and symbols, Delete, Space and Enter',
        'Phonetic: English letters become Gurmukhi or Devanagari while typing (vaahiguroo gives ਵਾਹਿਗੁਰੂ, namaste gives नमस्ते)',
        'Settings in the app: use it on every box (the phone keyboard is the default); the last language is remembered on the phone only',
        'Text typed this way finds the same results in Search (typo tolerant) and saves as standard Unicode',
      ] },
    { flag: 'feat_download_manager', open: 'library', library: true, note: 'Needs the Library on as well. No API: downloads live on the phone. Phone app only; the web preview shows a note instead.',
      works: ['Saved for offline lists each copy with its size and the storage used', 'Delete one or Delete all (asks first)', 'A failed download can be tried again', 'Download only on Wi-Fi waits for Wi-Fi before saving', 'Live radio is never saved'] },
    { flag: 'feat_simran_timer', open: '(tabs)/simran', note: 'No API: the time is kept on the phone only. Needs Simran on.', works: ['Simran tab: goal of 5, 10, 15 or 30 minutes, Start meditating, Pause', 'Today\'s time is kept and starts again at midnight', 'The timer pauses when the screen is left or the app goes to the background', 'Switch off: the Simran tab is as before'] },
    { flag: 'feat_practice_score', open: 'library', note: 'No API: the scoring runs on the phone. Needs a Punjabi speech recogniser (not in the app yet); without one the words show as not checked.',
      works: ['After a sing-along take in Library karaoke, the words sung are compared with the shabad line by line', 'Missed words are named; words lead the score, timing and pitch refine it', 'No overall score while the words are not checked', 'Nothing is uploaded'] },
    // Admin search lives in this dashboard, not in the app: its test is signed in (signedIn), and it answers 404 while off.
    { flag: 'feat_admin_search', open: '', admin: true, offStatus: 404, api: { url: '/api/admin/search?q=sakhi&limit=1', signedIn: true, count: (j) => ((j && j.groups) || []).length },
      works: ['The search box at the top of the menu (press /) searches every list at once: Gurmukhi, English or Hindi letters, any case, accents and small typos',
        'Results grouped by list with a count each; a click opens that list and the item for editing; Play and Preview right in the results',
        'The small box on each list still filters that list only', 'Runs on this server only: nothing is sent elsewhere and no search history is kept; account names are never searched'] },
    { flag: 'feat_admin_parity', open: '', admin: true, note: 'No API of its own: search, filters and Hide / Show on this dashboard’s pages.',
      works: ['Kirtan library: a large search box (title, ragi, raga, Ang, source, album) that filters as you type, grade A or B, sort, Clear, No results',
        'Kirtan library: Hide / Show and Edit artist on each recorded track; Hidden tracks lists what is hidden',
        'Search on Library headings, word timings, ragi counts, Review queue, Cannot play inside, Daily Hukamnama, News and Feedback',
        'Hide / Show on Gurus, Calendar events, Baby names, Learn and Harmonium rows'] },
    // More sections in the App structure editor (backend/structuremore.js, docs/ADMIN-TREE.md). No probe: its one extra
    // endpoint asks BaniDB live for an Amrit Keertan heading's shabads, only when the owner presses the button.
    { flag: 'feat_admin_tree_more', open: '', admin: true, note: 'No API of its own: a fourth root, More sections, in the App structure editor. Needs Granths regroup on.',
      works: ['More sections lists the Dasam Bani page starts, every Vaar of both Vaaran, the Bhai Nand Lal Ji and Rehitnama writer groups, the Rehat Maryada texts, Sakhis, Gurus and Learn, in the app order',
        'Rename, Hide and the arrows show only where allowed; a locked entry says why; Undo and History cover these changes',
        'The app shows the new names, leaves hidden entries out and keeps the new order; Gurbani text is never edited',
        'Amrit Keertan headings: BaniDB shabads lists the shabads read-only, asked from BaniDB when pressed',
        'The Parity check also lists entries missing from the tree, changes for entries since deleted, and switched-off screens',
        'Switch off: every screen shows its own list as before'] },
    { flag: 'feat_radio_regions', open: 'radio', counts: ['radio'], note: 'Radio grouped by region and kind, with favourite stars and a Recently played row.',
      works: ['Stations are grouped under India, Canada, UK, USA, Australia or Worldwide, by the Region set on each station', 'Kind buttons (Kirtan, Katha, Simran) filter the list', 'A star keeps a station first and in Saved', 'Recently played shows the last 10 stations on this device'] },
    { flag: 'feat_radio_volume', open: 'radio', counts: ['radio'], note: 'Volume on the Radio screen: the app’s Volume for a stream, and for a YouTube station player on the web.',
      works: ['A station that streams plays in the shared player and shows the app’s Volume on the Radio screen: slider, Quieter / Louder, Mute', 'A YouTube station player on the web follows the same Volume', 'Any other provider’s player keeps its own volume control and the screen says so', 'Only the app’s sound changes, never the phone’s volume'] },
    { flag: 'feat_kirtan_alarm', open: 'settings', note: 'No API. A notification alarm, not the phone’s clock alarm; ringing needs the phone app.',
      works: ['Settings has time, days, kirtan, snooze and Test', 'Tapping the notification opens the alarm screen with Play, Snooze and Stop'] },
    { flag: 'feat_admin_volume', open: '', admin: true, note: 'No API: a volume slider and Mute in this dashboard’s player bar.',
      works: ['A volume slider and a Mute button in the player bar, for every list that plays, including the Kirtan library', 'Remembered in this browser; only this tab’s player changes', 'Off: the bar has no volume control and audio plays at its own level'] },
    // Audio clean: a page in this dashboard only. No API: the files are opened from this PC in the browser.
    { flag: 'feat_preview_stamp', open: '', admin: true, note: 'No API of its own: the preview server adds the line to /api/content. A normal server shows nothing.',
      works: ['In the preview: "Built ..., commit ..." at the foot of the app screen and of this dashboard', 'A plain refresh after an update shows the new time and commit', 'Switch off, or any server that is not the preview: no line'] },
    // Hide developer notes (docs/DEV-NOTES.md): for release. Only wording changes; which sections show is not touched.
    { flag: 'feat_hide_dev_notes', open: 'granths', note: 'No API: the app reads the switch from /api/content. Sections waiting for review stay hidden from the public exactly as before.',
      works: ['Granths: source lines say "BaniDB source: ..." with no code letter; Search chips show source names, not letters', 'Learn Harmonium shows "Chapter 11", not "H11"; Kirtan karaoke rows have no "grade A"; local recordings show words, not file names ending .mp3', 'Even with ?debug=1: no waiting-for-review banner, no timing, native speaker, granthi, permission, folder or build line notes', 'Switch off: everything as before'] },
    { flag: 'feat_daily_quote', open: 'daily-quote', note: 'Uses our server’s record of the day’s Hukamnama when Today’s Hukamnama is on, and BaniDB’s Hukamnama straight from the app otherwise.',
      works: ['One line of the day as a card or a phone wallpaper', 'Save (website) or Save or share (phone)', 'An optional daily reminder'] },
    { flag: 'feat_status_cards', open: 'status-cards', note: 'No API of ours: each line and its Ang come from BaniDB, and the picture is made on the phone. The photo is never kept.',
      works: ['More: Status cards has its own tile', 'Opens with the closing lines of today\'s Hukamnama; Choose lines gives any one to four lines that stand together, and Back to the closing lines', 'Make a picture: a button on the Hukamnama page, under More in every Gurbani reader, and after a long press on a line', 'Cards for the next Gurpurab and Shaheedi day of the Calendar within 10 days, Shukrana, Sukh and Dukh Bhanjan; Another line gives a different one', 'Each card has whole lines of Gurbani, never cut, with the Ang, the name of the bani and the BaniDB credit; much text makes the card taller', 'Five colours, three layouts, a meaning in Punjabi, Hindi or English, the person\'s name and an optional photo', 'Share, and Save (a download on the website, a folder on the phone)', 'Switch off: no tile and no Make a picture button'] },
    { flag: 'feat_quote_meaning_toggle', open: 'daily-quote', note: 'No API of its own: the meanings are the ones BaniDB gave for the day\'s line (needs Pangti of the day on).',
      works: ['The same Meaning language buttons as on every Gurbani page, one, two or all three', 'What BaniDB does not have for the line is said, never translated', 'The top row then sets only the screen\'s words', 'Switch off: one language row, as before'] },
    { flag: 'feat_saved_quotes', open: 'favorites', note: 'No API: the saved Pangtis are kept on the phone with BaniDB\'s text unchanged (needs Pangti of the day on).',
      works: ['Save Pangti on the Pangti of the day card, pressed again to take it out', 'A Saved quotes list on the Saved screen with the Ang and date', 'Open the Ang, and Remove with a confirmation', 'Switch off: no Save button and no list (the saved ones stay on the phone)'] },
    { flag: 'feat_design_saved', open: 'favorites', note: 'No API: a new layout for what is already saved on the phone (only while Favourites with folders is off).',
      works: ['A summary card at the top: how many items are saved, and how many of each kind', 'Filter pills (All, then each kind with its count, then Saved quotes) when there is more than one kind', 'An icon and the count by each section heading', 'Switch off: the plain list, as before'] },
    { flag: 'feat_meaning_by_section', open: 'settings', note: 'No API: two choices in Settings, kept with the other settings on the phone.',
      works: ['Pangti of the day: Same as now, English, Punjabi or Hindi', 'Nitnem: same as all reading, or its own meanings', 'A change in a Nitnem bani\'s Text panel then stays in Nitnem', 'Switch off: one choice for all reading, as before'] },
    { flag: 'feat_audio_clean', open: '', admin: true,note: 'No API: the page opens the two folders on this PC in your browser. Nothing is uploaded, served or stored by the server.',
      works: ['The PC tool (scripts/audio-clean) makes cleaned copies of owner-held files in L:\\Gurbani App Data\\audio-clean\\own-audio into L:\\Gurbani App Data\\audio-clean\\clean and writes audio-clean-report.csv; originals never change',
        'Gentle chain only: highpass 80 Hz, lowpass 12 kHz, light afftdn, loudnorm; no pitch, speed, tempo, formant or voice effects',
        'Safety check per file: length within 0.5 percent and the voice band kept, otherwise rejected and the original kept',
        'Audio clean page in the menu: open both folders, listen to A (before) and B (after), Approve or Reject each file, then download the decisions file for the tool',
        'Link-only audio (kirtan, katha, radio) is never opened, fetched or processed'] },
    { flag: 'tv_lists', open: '', tv: true, counts: ['tv_lists'], api: { url: '/api/tv_lists', count: (j) => ((j && j.lists) || (Array.isArray(j) ? j : [])).length },
      works: ['The TV app reads the shown lists', 'Small, faint words fade in and out, at most 3 a second', 'Send to TV from the phone'] },
  ];
  // The result of one live test: ok (answered with items), empty (answered, nothing in it), off (turned off on
  // purpose), error (with the HTTP status, or 0 when the request never got an answer).
  function checkResult(feature, status, json, { on = true } = {}) {
    const a = feature.api;
    if (!a) return { state: 'none', status: 0, count: null, note: feature.note || 'No API: it works on the phone itself.' };
    if (status === 0) return { state: 'error', status: 0, count: null, note: `No answer from ${a.external || 'the server'} (offline, blocked or timed out).` };
    if (feature.offStatus && status === feature.offStatus && !on) return { state: 'off', status, count: null, note: 'Turned off, so the API answers "off" as it should.' };
    if ((a.reachable || []).includes(status)) return { state: 'ok', status, count: null, note: 'The API answers (it needs a signed-in phone for more).' };
    if (status < 200 || status >= 300) return { state: 'error', status, count: null, note: `HTTP ${status}${json && json.error ? `: ${json.error}` : ''}` };
    if (a.text || !a.count) return { state: 'ok', status, count: null, note: a.external ? `${a.external} answers.` : 'The API answers.' };
    const count = a.count(json);
    if (count === 0 && feature.review && !on) return { state: 'off', status, count, note: 'Not on for everyone yet, so the app gets nothing, as it should. Its items wait in the Review queue.' };
    if (count === 0) return { state: 'empty', status, count, note: 'The API answers, but with nothing in it.' };
    // detail: a feature's own check of the answer (Granths and Banis: anything BaniDB lists that the app does not show is an Error).
    const d = a.detail ? a.detail(json) : null;
    if (d && d.missing && d.missing.length) return { state: 'error', status, count, note: d.note };
    return { state: 'ok', status, count, note: d ? d.note : '' };
  }
  // Gurdwara finder (src/gurdwaras/logic.ts): the location notice and the Overpass query, copied.
  const LOCATION_NOTICE = 'To find Gurdwaras near you, your phone will ask to share your approximate location. It is used only for this search: an area rounded to about 1 km is sent to our server, which asks OpenStreetMap and keeps only the map\'s answer for that area, never who asked. If our server does not answer, your phone sends the same rounded area to the OpenStreetMap map service at overpass-api.de, or to its community mirror at overpass.private.coffee, which is not run by OpenStreetMap. Your location is not saved.';
  const OVERPASS = 'https://overpass-api.de/api/interpreter';
  const OVERPASS_MIRROR = 'https://overpass.private.coffee/api/interpreter';
  const roundCoord = (n) => Math.round(n * 1000) / 1000;
  // Places tagged religion=sikh, and places named as a Gurdwara (GURDWARA_NAME_RE in the app), in one answer.
  const overpassQuery = (o, radiusKm) => {
    const around = `(around:${Math.round(radiusKm * 1000)},${roundCoord(o.lat)},${roundCoord(o.lon)})`, pow = 'nwr["amenity"="place_of_worship"]';
    return `[out:json][timeout:25];(${pow}["religion"="sikh"]${around};${pow}["name"~"gur[ud]*a?wara|gurduara|ਗੁਰਦੁਆਰਾ|ਗੁਰੂਦੁਆਰਾ|ਗੁਰਦਵਾਰਾ|गुरुद्वारा|गुरद्वारा",i]${around};);out center tags 600;`;
  };
  function distanceKm(a, b) {
    const R = 6371, rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  // Overpass answer -> nearest first, leaving out places tagged with another religion (the name clause can return a
  // mosque on Gurdwara Road); the finder's own list applies all of its checks (isSikhPlace) and shows more detail.
  function overpassPlaces(json, origin) {
    return (Array.isArray(json && json.elements) ? json.elements : []).map((e) => {
      const lat = e.lat ?? (e.center && e.center.lat), lon = e.lon ?? (e.center && e.center.lon), tags = e.tags || {};
      return { name: s(tags.name || tags['name:en'] || tags['name:pa']) || 'Gurdwara', lat, lon, km: Number.isFinite(lat) && Number.isFinite(lon) ? distanceKm(origin, { lat, lon }) : Infinity };
    }).filter((p, i) => { const rel = String((json.elements[i].tags || {}).religion || ''); return Number.isFinite(p.km) && (!rel || rel === 'sikh'); }).sort((a, b) => a.km - b.km);
  }
  // The only outside addresses the dashboard may fetch (its CSP connect-src): Gurbani text from BaniDB and the
  // Gurdwara finder's map service, for Preview and Feature check. Text only; audio never goes through here.
  const CONNECT_SRC = ['https://api.banidb.com', 'https://overpass-api.de', 'https://overpass.private.coffee'];
  const openLink = (route) => (route ? `sangatsaathi://${route.replace(/^\(tabs\)\//, '')}` : '');

  return {
    esc, previewHtml, DRAWN, cropOf, paragraphs, teachingsList, readingTime, gurushipLabel, nextDate, CATEGORY_COLOR, genderLabel, publicNote,
    NITNEM, ARDAS, nitnemList, BANIDB, toVerse, baniVerses, hukamVerses,
    parseSargam, harmoniumPlan, notationTokens, beatMs, clampBpm, renderNote, SOUND, HARMONIUM_MAX_VOLUME, BASE_MIDI, MIDDLE_SA,
    LOCATION_NOTICE, OVERPASS, OVERPASS_MIRROR, overpassQuery, overpassPlaces, distanceKm,
    PHONE, TV, NOISE_PEAK, noiseBed, durationFor, visibleFor, flashOpacity, phoneMix, tvFlashPlan, tvOpacityAt, tvMix, tvLines, GURBANI_MARKS,
    MAX_FLASHES_PER_SECOND, flashLimiter, affirmationFrame, affirmationMix, affirmationModes, MODE_TEXT, PREVIEW_MAX_MS,
    FEATURES, checkResult, openLink, CONNECT_SRC, sourceFolders, sourcesCheck,
  };
}));
