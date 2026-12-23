// Shabad notes for Learn Harmonium (feat_harmonium_shabads): harmonium notes, in this app's sargam, for a few well-known
// shabads, worked out by the computer from real kirtan recordings in the Library. Zero dependencies.
//
// Where the notes come from: the tune guide of a recording (DATA_DIR/singpitch/<id>.json, backend/singpitch.js), which
// the owner's PC measured from the ragi's own separated voice (scripts/sing/sing-prep.ps1: Demucs, then pYIN), and the
// recording's line timings (DATA_DIR/wordsync/<id>.json, kind "kirtan", backend/kirtanlines.js). Nothing is typed in or
// made up here: every note is the ragi's measured pitch, turned into a sargam note against the Sa the ragi sings on.
// Because a computer did it, every lesson is shown in the app as "worked out from a recording, to be checked by a
// teacher" until a teacher marks it checked in the dashboard (a teacher can correct any line first).
//
// How a recording becomes notes (transcribe):
//   1. Tuning: ragis tune by ear, so the whole recording sits a little off the piano's notes. The average offset is found
//      and taken out.
//   2. Sa: the note the lines come to rest on, with Pa a fifth above it, scored over all twelve notes (a guess; the
//      lesson says so, and the teacher can change it).
//   3. Notes: each 0.1 s point becomes the nearest note above or below that Sa. Slides, quick ornaments (under 0.2 s),
//      breaths between words and pitch-finder octave slips are folded into the notes around them, and rare notes
//      (under 4% of the singing) are moved to the nearest note the ragi really uses.
//   4. Each line is sung several times; the most typical singing of each line (the one closest to all the others) is
//      kept. How closely the other times agree is the line's "sure" score.
//   5. Lengths become beats at the recording's own pace, in halves of a beat.
// Which shabads: those sung by the most ragis in the Library (a sign they are well known), each from its clearest
// recording. Five by default. A lesson a teacher checked, edited or withdrew is never replaced.
//
// DATA_DIR/harmonium-shabads.json  { format, v: 1, made, source, lessons: [lesson] }
//   lesson: { id: "sh-<shabad>", shabad, track, title, ragi, raag, audioUrl, credit, sa: { pc, name, shift, sure },
//             bpm, quality, lines: [{ line_id, gur, rahao, notation, start, end, sure, times }], status: draft|checked|withdrawn,
//             edited, checkedBy, checkedOn, made, from: "recording" }
// Public:  GET /api/harmonium/shabads        -> { lessons } (drafts and checked ones; 404 while the switch is off)
// Admin:   GET  /api/admin/harmonium-shabads           -> { on, lessons, sources, candidates, reason }
//          POST /api/admin/harmonium-shabads/make      work them out again now (drafts only)
//          PUT  /api/admin/harmonium-shabads/<id>      { lines: [{ line_id, notation }], shift?, bpm? }  a teacher's correction
//          POST /api/admin/harmonium-shabads/<id>/check     { by }   checked by a teacher
//          POST /api/admin/harmonium-shabads/<id>/uncheck         back to "to be checked"
//          POST /api/admin/harmonium-shabads/<id>/withdraw        hidden from the app; another shabad takes its place
//          POST /api/admin/harmonium-shabads/<id>/restore
const fs = require('fs');
const path = require('path');

const FORMAT = 'sangat-saathi-harmonium-shabads';
const COUNT = 5;
// The Ang (page of Sri Guru Granth Sahib Ji, 1 to 1430) of a line, as the kirtan line data gives it from BaniDB; null if not known.
const angOf = (v) => (Number.isInteger(v) && v >= 1 && v <= 1430 ? v : null);
const STEP = 0.1; // seconds per tune guide point
const LOW = -12, HIGH = 24; // the app's keyboard: low Sa to the Sa two octaves up (offsets from middle Sa)
const MIN_NOTE = 2; // points (0.2 s): shorter is an ornament or a slide
const MAX_NOTES = 40; // per line, so a learner can follow it; more ornate singing is simplified further
const SCALE_SHARE = 0.04; // a note sung for less of the time than this is taken as a slide and moved
const MIN_VOICED = 0.5; // an occurrence needs a clear note at half its points
const MIN_QUALITY = 0.35;
const SURE = 0.6;
const MAX_TEXT = 8000; // characters in one line's notation (600 notes at most)
const WESTERN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const LETTER = ['S', 'r', 'R', 'g', 'G', 'M', 'M#', 'P', 'd', 'D', 'n', 'N'];
const mod12 = (n) => ((n % 12) + 12) % 12;
const median = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };

// ---------- sargam (the same notation as src/harmonium/logic.ts parseSargam; a test keeps the two in step) ----------
function noteText(off) {
  const oct = Math.floor(off / 12);
  return LETTER[mod12(off)] + (oct > 0 ? "'".repeat(oct) : ','.repeat(-oct));
}
const LETTERS = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, P: 7, d: 8, D: 9, n: 10, N: 11 };
// Checks a line of notation by the app's rules. Returns the error text, or '' when it is fine.
function checkNotation(text) {
  const tokens = String(text == null ? '' : text).replace(/\|\|?/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return 'Write at least one note';
  if (tokens.length > 600) return 'Too long: at most 600 notes';
  let notes = 0, prev = false;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i], where = `Note ${i + 1} "${tok}"`;
    if (tok === '-') { if (!prev) return `${where}: a hold (-) needs a note before it`; continue; }
    const [body, len, extra] = tok.split(':');
    if (len !== undefined) {
      const b = Number(len);
      if (extra !== undefined || !/^\d+(\.\d{1,2})?$/.test(len) || !(b > 0 && b <= 16)) return `${where}: beats after : must be a number from 0.25 to 16`;
    }
    prev = true;
    if (body === '_') continue;
    for (const p of body.split('+')) {
      const m = /^([SRGMPDNrgdnm])(#?)([',]*)$/.exec(p);
      if (!m) return `${where}: "${p}" is not a note`;
      if (m[1] === 'm') return `${where}: "${p}" is not a note: write M for Ma or M# for tivra Ma`;
      if (m[2] && m[1] !== 'M') return `${where}: "${p}" only Ma can be tivra (M#)`;
      if (m[3].includes("'") && m[3].includes(',')) return `${where}: "${p}" cannot be both high (') and low (,)`;
      const off = LETTERS[m[1]] + (m[2] ? 1 : 0) + [...m[3]].reduce((n, c) => n + (c === "'" ? 1 : -1), 0) * 12;
      if (off < LOW || off > HIGH) return `${where}: "${p}" is outside the three octaves (lowest S, , highest S'')`;
    }
    notes++;
  }
  return notes ? '' : 'Write at least one note';
}

// ---------- 1 and 2: tuning and Sa ----------
// The recording's tuning offset in semitones (-0.5 to 0.5): a circular mean, so notes either side of a key agree.
function tuningOf(midis) {
  let x = 0, y = 0;
  for (const m of midis) { const a = 2 * Math.PI * (m - Math.round(m)); x += Math.cos(a); y += Math.sin(a); }
  return midis.length ? Math.atan2(y, x) / (2 * Math.PI) : 0;
}
// Scores each of the twelve notes as Sa: the lines rest on it, it is sung a lot, Pa above it is sung, and it does not
// make both forms of one swara (komal and shuddh Re, Ma, Ni) common, which a wrong Sa usually does.
function saOf(midis, endings, tune) {
  const h = Array(12).fill(0), e = Array(12).fill(0);
  for (const m of midis) h[mod12(Math.round(m - tune))]++;
  for (const m of endings) e[mod12(Math.round(m - tune))]++;
  const hs = h.reduce((a, b) => a + b, 0) || 1, es = e.reduce((a, b) => a + b, 0) || 1;
  const H = (i) => h[mod12(i)] / hs, E = (i) => e[mod12(i)] / es;
  const score = (t) => 1.5 * E(t) + H(t) + 0.5 * H(t + 7)
    - 0.5 * Math.min(H(t + 1), H(t + 2)) - 0.5 * Math.min(H(t + 5), H(t + 6)) - 0.5 * Math.min(H(t + 10), H(t + 11));
  const ranked = Array.from({ length: 12 }, (_, t) => ({ t, s: score(t) })).sort((a, b) => b.s - a.s);
  const best = ranked[0], second = ranked[1];
  const sure = best.s > 0 ? Math.max(0, Math.min(1, (best.s - second.s) / best.s)) : 0;
  return { pc: best.t, sure: Math.round(sure * 100) / 100 };
}
// The middle Sa (a MIDI number) that keeps most of the singing inside mandra Pa to taar Pa.
function saMidi(midis, pc, tune) {
  if (!midis.length) return 60 + pc;
  const mid = median(midis);
  let best = null;
  for (let k = -3; k <= 3; k++) {
    const B = 12 * Math.round((mid - pc) / 12) + pc + 12 * k;
    const n = midis.filter((m) => m - tune >= B - 7.5 && m - tune <= B + 19.5).length;
    if (!best || n > best.n) best = { B, n };
  }
  return best.B;
}
// The harmonium's Sa selector (src/harmonium/logic.ts): -5 (G) to 6 (F sharp) covers every pitch class once.
const shiftOf = (pc) => (pc <= 6 ? pc : pc - 12);

// ---------- 3: one sung line into notes ----------
// p: the tune guide points (MIDI x 10, 0 = no clear note). Returns [{ n: offset from middle Sa | null for a rest, len: points }].
function runsOf(p, tune, B, minNote) {
  const v = p.map((x) => (x > 0 ? x / 10 - tune - B : null));
  const s = v.map((x, i) => (x == null ? null : median([v[i - 1], x, v[i + 1]].filter((y) => y != null))));
  let cur = null;
  const q = s.map((x) => {
    if (x == null) return null;
    if (cur == null || Math.abs(x - cur) > 0.6) cur = Math.round(x);
    return cur;
  });
  let runs = [];
  for (const n of q) {
    const last = runs[runs.length - 1];
    if (last && last.n === n) last.len++; else runs.push({ n, len: 1 });
  }
  // Leading and trailing silence is not part of the line.
  while (runs.length && runs[0].n == null) runs.shift();
  while (runs.length && runs[runs.length - 1].n == null) runs.pop();
  // A short break (a consonant, a breath under 0.3 s) is the note before it, held.
  runs = runs.flatMap((r, i) => (r.n == null && r.len < 3 && i > 0 ? [{ n: '+', len: r.len }] : [r]));
  const held = [];
  for (const r of runs) { if (r.n === '+') held[held.length - 1].len += r.len; else held.push({ ...r }); }
  runs = joinSame(held);
  // Pitch-finder octave slips: a note exactly an octave from both neighbours belongs with them.
  for (let i = 1; i < runs.length - 1; i++) {
    const a = runs[i - 1].n, b = runs[i + 1].n, r = runs[i];
    if (r.n == null || a == null || b == null) continue;
    for (const o of [12, -12]) if (Math.abs(r.n + o - a) <= 2 && Math.abs(r.n + o - b) <= 2) r.n += o;
  }
  runs = joinSame(runs);
  // Ornaments and slides shorter than minNote go into the neighbour closest in pitch.
  for (let guard = 0; guard < 1000; guard++) {
    let k = -1;
    for (let i = 0; i < runs.length; i++) if (runs[i].n != null && runs[i].len < minNote && (k < 0 || runs[i].len < runs[k].len)) k = i;
    if (k < 0) break;
    const prev = runs[k - 1] && runs[k - 1].n != null ? runs[k - 1] : null, next = runs[k + 1] && runs[k + 1].n != null ? runs[k + 1] : null;
    const into = prev && next ? (Math.abs(prev.n - runs[k].n) <= Math.abs(next.n - runs[k].n) ? prev : next) : prev || next;
    if (into) { into.len += runs[k].len; runs.splice(k, 1); } else if (runs.filter((r) => r.n != null).length === 1) break;
    else runs[k] = { n: null, len: runs[k].len }; // a lone flicker between two silences is no note
    runs = joinSame(runs);
  }
  while (runs.length && runs[0].n == null) runs.shift();
  while (runs.length && runs[runs.length - 1].n == null) runs.pop();
  return runs;
}
function joinSame(runs) {
  const out = [];
  for (const r of runs) { const l = out[out.length - 1]; if (l && l.n === r.n) l.len += r.len; else out.push({ ...r }); }
  return out;
}
// Rare, short notes (slides the pitch finder caught) move to the nearest note the ragi really uses.
function toScale(runs, scale) {
  if (!scale.length) return runs;
  return joinSame(runs.map((r) => {
    if (r.n == null || r.len >= 4 || scale.includes(mod12(r.n))) return r; // a held note (0.4 s or more) is meant
    let best = null;
    for (let d = 1; d <= 6 && best == null; d++) for (const s of [r.n - d, r.n + d]) if (best == null && scale.includes(mod12(s))) best = s;
    return { n: best == null ? r.n : best, len: r.len };
  }));
}
const fold = (n) => { let x = n; while (x < LOW) x += 12; while (x > HIGH) x -= 12; return x; };
// A sung line as notes, simplified until a learner can follow it (at most MAX_NOTES notes).
function lineNotes(p, tune, B, scale) {
  let runs = [];
  for (let minNote = MIN_NOTE; minNote <= 8; minNote++) {
    runs = toScale(runsOf(p, tune, B, minNote), scale).map((r) => (r.n == null ? r : { ...r, n: fold(r.n) }));
    runs = joinSame(runs);
    if (runs.filter((r) => r.n != null).length <= MAX_NOTES) break;
  }
  return runs;
}

// ---------- 5: beats and the notation text ----------
const beatsOf = (len, beat) => Math.min(16, Math.max(0.5, Math.round(((len * STEP) / beat) * 2) / 2));
function notationOf(runs, beat) {
  return runs.map((r) => {
    const b = beatsOf(r.len, beat);
    return (r.n == null ? '_' : noteText(r.n)) + (b === 1 ? '' : ':' + b);
  }).join(' ');
}

// ---------- 4: the most typical singing of a line ----------
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function typical(takes) {
  if (takes.length === 1) return { take: takes[0], sure: Math.round(0.5 * takes[0].voiced * 100) / 100 };
  let best = null;
  for (const t of takes) {
    const a = t.runs.filter((r) => r.n != null).map((r) => r.n);
    const dist = takes.filter((o) => o !== t).map((o) => {
      const b = o.runs.filter((r) => r.n != null).map((r) => r.n);
      return editDistance(a, b) / Math.max(1, a.length, b.length);
    });
    const avg = dist.reduce((x, y) => x + y, 0) / dist.length;
    if (!best || avg < best.avg) best = { take: t, avg };
  }
  return { take: best.take, sure: Math.round(Math.max(0, 1 - best.avg) * 100) / 100 };
}

// ---------- one recording into one lesson ----------
// kirtan: the checked line timings (backend/kirtanlines.js); pitch: the checked tune guide (backend/singpitch.js).
// shabad: only that shabad's lines are taught (a recording may open with a salok or sing more than one shabad).
function transcribe(kirtan, pitch, shabad = null) {
  const own = new Set(kirtan.lines.filter((l) => shabad == null || l.shabad === shabad).map((l) => l.id));
  const segs = ((pitch && pitch.segments) || []).filter((s) => own.has(s.line_id));
  const voicedOf = (s) => s.p.filter((x) => x > 0).length / Math.max(1, s.p.length);
  const usable = segs.filter((s) => s.p.length * STEP >= 1 && voicedOf(s) >= MIN_VOICED);
  const midis = usable.flatMap((s) => s.p.filter((x) => x > 0).map((x) => x / 10));
  if (midis.length < 50) return null;
  const tune = tuningOf(midis);
  // Where each sung line comes to rest: its last half second with a clear note.
  const endings = usable.map((s) => { const v = s.p.filter((x) => x > 0); return v.slice(-5).map((x) => x / 10); }).map((a) => (a.length ? median(a) : null)).filter((m) => m != null);
  const sa = saOf(midis, endings, tune);
  const B = saMidi(midis, sa.pc, tune);
  // The notes the ragi really uses: those sung for at least SCALE_SHARE of the time.
  const hist = Array(12).fill(0);
  for (const m of midis) hist[mod12(Math.round(m - tune - B))]++;
  const scale = hist.map((c, pc) => (c / midis.length >= SCALE_SHARE ? pc : -1)).filter((pc) => pc >= 0);
  const byLine = new Map();
  for (const s of usable) {
    const runs = lineNotes(s.p, tune, B, scale);
    if (!runs.some((r) => r.n != null)) continue;
    const list = byLine.get(s.line_id) || [];
    list.push({ runs, start: s.start, end: s.end, voiced: voicedOf(s) });
    byLine.set(s.line_id, list);
  }
  const picked = new Map([...byLine].map(([id, takes]) => [id, { ...typical(takes), times: takes.length }]));
  const notes = [...picked.values()].flatMap((x) => x.take.runs.filter((r) => r.n != null).map((r) => r.len * STEP));
  const beat = Math.min(1, Math.max(0.3, median(notes) || 0.5));
  const sungLines = kirtan.lines.filter((l) => own.has(l.id) && kirtan.sequence.some((o) => o.line_id === l.id));
  const lines = sungLines.map((l) => {
    const x = picked.get(l.id);
    const base = { line_id: l.id, gur: l.gur, rahao: /ਰਹਾਉ/.test(l.gur), ang: angOf(l.ang) };
    if (!x) return { ...base, notation: '', start: null, end: null, sure: 0, times: 0 };
    return { ...base, notation: notationOf(x.take.runs, beat), start: x.take.start, end: x.take.end, sure: x.sure, times: x.times };
  });
  const withNotes = lines.filter((l) => l.notation);
  if (withNotes.length < 2) return null;
  const meanSure = withNotes.reduce((a, l) => a + l.sure, 0) / withNotes.length;
  const quality = Math.round(meanSure * (withNotes.length / lines.length) * 100) / 100;
  return {
    sa: { pc: sa.pc, name: WESTERN[sa.pc], shift: shiftOf(sa.pc), sure: sa.sure, midi: B },
    tuning: Math.round(tune * 100), // cents the ragi is above (or below) the piano's notes
    bpm: Math.round(60 / beat), quality, lines,
  };
}

// The shabad a recording sings: the BaniDB shabad most of its sung lines belong to.
function shabadOf(kirtan) {
  const count = new Map();
  for (const l of kirtan.lines) if (l.shabad) count.set(l.shabad, (count.get(l.shabad) || 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? null;
}

// sources: [{ id, kirtan, pitch, track: { title, artist, url, credit } | null, m }] for every Library recording with
// servable line timings (pitch null when it has no usable tune guide). keep: lessons that must stay as they are.
function makeLessons(sources, { count = COUNT, keep = [], withdrawn = [], ragaOfAng = () => null, allowed = () => true, now = new Date().toISOString() } = {}) {
  const sung = new Map(); // shabad -> how many recordings in the Library sing it
  const best = new Map(); // shabad -> the clearest transcribed recording
  const byTrack = new Map();
  for (const s of sources) {
    if (!s.kirtan || !s.track || !s.track.url) continue;
    byTrack.set(s.id, s);
    const sh = shabadOf(s.kirtan);
    if (!sh) continue;
    // A recording that is mostly other shabads (a whole bani, a medley) is not a lesson for this one.
    const share = s.kirtan.lines.filter((l) => l.shabad === sh).length / s.kirtan.lines.length;
    sung.set(sh, (sung.get(sh) || 0) + 1);
    if (!s.pitch || s.pitch.deployable !== 'yes' || share < 0.6) continue;
    const t = transcribe(s.kirtan, s.pitch, sh);
    if (!t || t.quality < MIN_QUALITY) continue;
    const prev = best.get(sh);
    if (!prev || t.quality > prev.t.quality || (t.quality === prev.t.quality && s.id < prev.s.id)) best.set(sh, { s, t });
  }
  // A lesson a teacher touched keeps its notes, but follows its recording: the link, the ragi and where each line is sung
  // are taken again from the current files (the timings may have been redone since).
  keep = keep.map((l) => {
    const s = byTrack.get(l.track);
    if (!s) return l;
    const t = s.pitch ? transcribe(s.kirtan, s.pitch, l.shabad) : null;
    const at = new Map((t ? t.lines : []).filter((x) => x.start != null).map((x) => [x.line_id, x]));
    const sungAt = (id) => { const o = s.kirtan.sequence.find((q) => q.line_id === id); return o ? { start: o.start, end: o.end } : null; };
    const angAt = (id) => { const k = s.kirtan.lines.find((q) => q.id === id); return angOf(k && k.ang); };
    return {
      ...l, audioUrl: s.track.url, ragi: s.track.artist || l.ragi, credit: s.track.credit || l.credit,
      lines: l.lines.map((x) => {
        // The Ang is taken from the current files too; a line they do not know keeps the Ang it had.
        const y = at.get(x.line_id) || sungAt(x.line_id), ang = angAt(x.line_id) ?? angOf(x.ang);
        return y ? { ...x, ang, start: y.start, end: y.end } : { ...x, ang, start: null, end: null };
      }),
    };
  });
  // Only the lessons the app may show take a place among the five.
  const kept = keep.filter((l) => l.status !== 'withdrawn' && allowed(l.track));
  const taken = new Set([...keep.map((l) => l.shabad), ...withdrawn]);
  const ranked = [...best].filter(([sh]) => !taken.has(sh)).sort((a, b) => (sung.get(b[0]) - sung.get(a[0])) || (b[1].t.quality - a[1].t.quality) || a[0] - b[0]);
  const fresh = ranked.slice(0, Math.max(0, count - kept.length)).map(([sh, { s, t }]) => {
    const first = s.kirtan.lines.find((l) => l.ang) || s.kirtan.lines[0];
    const raag = first && first.ang ? ragaOfAng(first.ang) : null;
    const title = (t.lines.find((l) => !l.rahao) || t.lines[0]).gur.replace(/\s*॥.*$/, '').trim();
    return {
      id: `sh-${sh}`, shabad: sh, track: s.id, title, ragi: s.track.artist || '', raag: raag ? { id: raag.id, en: raag.en, pa: raag.pa } : null,
      audioUrl: s.track.url, credit: s.track.credit || '', sa: t.sa, tuning: t.tuning, bpm: t.bpm, quality: t.quality, lines: t.lines,
      sungBy: sung.get(sh), status: 'draft', edited: false, checkedBy: '', checkedOn: '', made: now, from: 'recording',
    };
  });
  return { lessons: [...keep, ...fresh], candidates: best.size, shabads: sung.size };
}

// ---------- the store and the routes ----------
const fieldError = (field, msg) => Object.assign(new Error(msg), { field });
const plain = (v, n) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const publicOf = (l) => ({
  id: l.id, shabad: l.shabad, track: l.track, title: l.title, ragi: l.ragi, raag: l.raag, audioUrl: l.audioUrl, credit: l.credit,
  sa: { pc: l.sa.pc, name: l.sa.name, shift: l.sa.shift }, bpm: l.bpm, sungBy: l.sungBy || 1,
  lines: l.lines.map((x) => ({ line_id: x.line_id, gur: x.gur, rahao: x.rahao, ang: angOf(x.ang), notation: x.notation, start: x.start, end: x.end, sure: x.sure >= SURE })),
  checked: l.status === 'checked', checkedBy: l.status === 'checked' ? l.checkedBy : '', checkedOn: l.status === 'checked' ? l.checkedOn : '', edited: !!l.edited,
});

// sources(): as makeLessons wants them; allowed(trackId): still listed and not removed in the dashboard.
function create({ dataDir, send, body, config, sources, allowed = () => true, ragaOfAng, minGap = 60_000 }) {
  const file = path.join(dataDir, 'harmonium-shabads.json');
  const isOn = () => config().feat_harmonium_shabads === 'on';
  let cache = null, checkedAt = 0;
  const read = () => {
    if (cache) return cache;
    try {
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (raw && raw.format === FORMAT && Array.isArray(raw.lessons)) return (cache = { made: raw.made || '', source: raw.source || '', lessons: raw.lessons.filter((l) => l && /^sh-\d+$/.test(l.id) && Array.isArray(l.lines)) });
    } catch { /* missing or broken: start again */ }
    return (cache = { made: '', source: '', lessons: [] });
  };
  const write = (st) => {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(file + '.tmp', JSON.stringify({ format: FORMAT, v: 1, ...st }, null, 1));
    fs.renameSync(file + '.tmp', file);
    cache = st;
    try { fs.writeFileSync(path.join(dataDir, 'version.json'), JSON.stringify({ version: Date.now() })); } catch { /* the app asks again later anyway */ }
  };
  // The lessons a teacher touched stay; drafts are worked out again whenever the tune guides or timings change.
  const remake = (force) => {
    const st = read();
    const list = sources();
    const source = list.filter((s) => s.pitch).map((s) => `${s.id}:${s.m}`).sort().join(',');
    if (!force && source === st.source) return { st, list };
    const keep = st.lessons.filter((l) => l.status !== 'draft' || l.edited);
    const withdrawn = st.lessons.filter((l) => l.status === 'withdrawn').map((l) => l.shabad);
    const r = makeLessons(list, { keep, withdrawn, ragaOfAng, allowed });
    const next = { made: new Date().toISOString(), source, lessons: r.lessons };
    write(next);
    return { st: next, list };
  };
  const ensure = () => {
    const now = Date.now();
    if (now - checkedAt < minGap) return read();
    checkedAt = now;
    try { return remake(false).st; } catch (e) { console.error('harmonium shabads not worked out:', e.message); return read(); }
  };

  function publicRoute(req, res, parts) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 404, { error: 'not found' });
    if (!isOn()) return send(res, 404, { error: 'Shabad notes are turned off' });
    if (parts.length !== 3) return send(res, 404, { error: 'not found' });
    const lessons = ensure().lessons.filter((l) => l.status !== 'withdrawn' && allowed(l.track)).map(publicOf);
    return send(res, 200, { lessons }, { 'Cache-Control': 'no-cache' });
  }

  async function adminRoute(req, res, parts) {
    const sub = parts[3];
    if (!sub) {
      if (req.method !== 'GET') return send(res, 404, { error: 'not found' });
      const st = ensure();
      const list = sources();
      const timed = list.length, tuned = list.filter((s) => s.pitch && s.pitch.deployable === 'yes').length;
      const reason = !timed ? 'No Library recording has kirtan line timings yet, so there is nothing to work notes out from.'
        : !tuned ? `${timed} recordings have line timings, but none has a tune guide yet. The tune guides are made on the PC (sing-prep.ps1) and copied into the data folder's singpitch folder; the notes are worked out by themselves once they are there.`
          : st.lessons.filter((l) => l.status !== 'withdrawn').length < COUNT ? `Only ${tuned} recordings have a tune guide, and not every one is clear enough. More shabads are added by themselves as more tune guides arrive.` : '';
      return send(res, 200, { on: isOn(), lessons: st.lessons, made: st.made, timed, tuned, count: COUNT, reason }, { 'Cache-Control': 'no-store' });
    }
    if (sub === 'make' && parts.length === 4 && req.method === 'POST') {
      const { st } = remake(true);
      checkedAt = Date.now();
      return send(res, 200, { ok: true, lessons: st.lessons.length });
    }
    if (!read().lessons.some((x) => x.id === sub)) return send(res, 404, { error: 'No such shabad lesson' });
    const isPut = parts.length === 4 && req.method === 'PUT', isPost = parts.length === 5 && req.method === 'POST';
    if (!isPut && !isPost) return send(res, 404, { error: 'not found' });
    // The body first, then the store as it is now, so a change made meanwhile is never written over.
    const b = await body(req, isPut ? 120_000 : 2000);
    const st = read();
    const i = st.lessons.findIndex((x) => x.id === sub);
    if (i < 0) return send(res, 404, { error: 'No such shabad lesson' });
    const l = st.lessons[i];
    const save = (next, again = false) => {
      const lessons = st.lessons.slice(); lessons[i] = next; write({ ...st, lessons });
      // Withdrawing or restoring changes which shabads take the five places: work the others out again now.
      if (again) { try { remake(true); checkedAt = Date.now(); } catch (e) { console.error('harmonium shabads not worked out:', e.message); } }
      return send(res, 200, { ok: true, lesson: next });
    };
    if (isPut) {
      const lines = Array.isArray(b.lines) ? b.lines : [];
      const byId = new Map(l.lines.map((x) => [x.line_id, x]));
      const changed = new Map();
      for (const x of lines) {
        if (!x || !byId.has(x.line_id)) throw fieldError('lines', 'Unknown line');
        const n = l.lines.indexOf(byId.get(x.line_id)) + 1;
        if (String(x.notation == null ? '' : x.notation).length > MAX_TEXT) throw fieldError('line_' + x.line_id, `Line ${n}: too long, keep it under ${MAX_TEXT} characters`);
        const text = plain(x.notation, MAX_TEXT);
        const why = text ? checkNotation(text) : '';
        if (why) throw fieldError('line_' + x.line_id, `Line ${n}: ${why}`);
        if (text !== byId.get(x.line_id).notation) changed.set(x.line_id, text);
      }
      let sa = l.sa, bpm = l.bpm;
      if (b.shift !== undefined && b.shift !== l.sa.shift) {
        if (!Number.isInteger(b.shift) || b.shift < -5 || b.shift > 6) throw fieldError('shift', 'Sa must be one of the twelve notes from G to F sharp');
        const pc = mod12(b.shift);
        sa = { ...l.sa, pc, name: WESTERN[pc], shift: b.shift, sure: 1 };
      }
      if (b.bpm !== undefined && b.bpm !== l.bpm) {
        if (!Number.isInteger(b.bpm) || b.bpm < 30 || b.bpm > 200) throw fieldError('bpm', 'Beats a minute must be a whole number from 30 to 200');
        bpm = b.bpm;
      }
      if (!changed.size && sa === l.sa && bpm === l.bpm) return send(res, 200, { ok: true, lesson: l, unchanged: true });
      const next = { ...l, sa, bpm, lines: l.lines.map((x) => (changed.has(x.line_id) ? { ...x, notation: changed.get(x.line_id), sure: changed.get(x.line_id) ? 1 : 0 } : x)), edited: true, status: l.status === 'withdrawn' ? 'withdrawn' : 'draft', checkedBy: '', checkedOn: '' };
      if (!next.lines.some((x) => x.notation)) throw fieldError('lines', 'Keep the notes of at least one line');
      return save(next);
    }
    if (isPost) {
      const act = parts[4];
      if (act === 'check') {
        const by = plain(b.by, 80);
        if (by.length < 2) throw fieldError('by', 'Write the name of the teacher who checked the notes');
        if (l.status === 'withdrawn') throw fieldError('by', 'Restore this shabad first');
        return save({ ...l, status: 'checked', checkedBy: by, checkedOn: new Date().toISOString().slice(0, 10) });
      }
      if (act === 'uncheck') return save({ ...l, status: l.status === 'withdrawn' ? 'withdrawn' : 'draft', checkedBy: '', checkedOn: '', edited: true });
      if (act === 'withdraw') return save({ ...l, status: 'withdrawn' }, true);
      if (act === 'restore') return save({ ...l, status: l.checkedBy ? 'checked' : 'draft', edited: true }, true);
    }
    return send(res, 404, { error: 'not found' });
  }

  return { publicRoute, adminRoute, lessons: () => read().lessons };
}

module.exports = { create, transcribe, makeLessons, checkNotation, noteText, tuningOf, saOf, shiftOf, shabadOf, FORMAT, COUNT, LOW, HIGH };
