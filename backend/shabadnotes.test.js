// Shabad notes (feat_harmonium_shabads): turning a tune guide into sargam, choosing the shabads, the routes. Run:
// node backend/shabadnotes.test.js (also part of `npm test --prefix backend`). Starts the server on a temporary data
// folder; nothing touches backend/data/. The "recordings" here are made by this test from known tunes, with the faults
// real singing has (off-tune Sa, vibrato, slides, ornaments, breaths, pitch-finder octave slips), so it can check that
// the known tune comes back. They are test numbers, not a real recording and not a real shabad's tune.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const N = require('./shabadnotes');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- a made-up recording from a known tune ----------
let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
// tune: [[offset from Sa, seconds]...], sa: MIDI of the ragi's middle Sa (fractional: tuned by ear).
function sing(tune, sa, { slip = true, ornament = true } = {}) {
  const p = [];
  tune.forEach(([n, sec], i) => {
    const pts = Math.round(sec / 0.1);
    for (let k = 0; k < pts; k++) {
      if (n == null) { p.push(0); continue; }
      let m = sa + n + 0.25 * Math.sin(k * 3.1); // vibrato about a quarter of a semitone
      if (k === 0 && i > 0 && tune[i - 1][0] != null) m = sa + (n + tune[i - 1][0]) / 2; // a slide in
      if (ornament && k === 1 && pts > 4 && rnd() < 0.3) m = sa + n + 2; // a quick touch of the note above
      if (slip && k === 2 && pts > 5 && rnd() < 0.2) m += 12; // the pitch finder jumps an octave for one point
      p.push(Math.round(m * 10));
    }
    if (i < tune.length - 1 && n != null && rnd() < 0.3) p.push(0); // a breath between words
  });
  return p;
}
// A shabad of three lines (the second is the rahao), sung in the order a ragi might: rahao, lines with rahao between.
const TUNES = {
  101: [[0, 0.8], [2, 0.4], [4, 0.4], [5, 0.8], [4, 0.4], [2, 0.4], [0, 1.2]],
  102: [[7, 0.8], [9, 0.4], [7, 0.4], [5, 0.4], [4, 0.4], [2, 0.8], [0, 1.6]],
  103: [[4, 0.4], [5, 0.4], [7, 0.8], [null, 0.6], [12, 0.8], [11, 0.4], [9, 0.4], [7, 1.2]],
};
const ORDER = [102, 102, 101, 102, 103, 102, 101, 102];
const gur = { 101: 'ਪਹਿਲੀ ਤੁਕ ॥', 102: 'ਰਹਾਉ ਵਾਲੀ ਤੁਕ ॥੧॥ ਰਹਾਉ ॥', 103: 'ਤੀਜੀ ਤੁਕ ॥੨॥' };
function recording(id, sa, shabad = 5001) {
  let t = 2;
  const sequence = [], segments = [];
  for (const line of ORDER) {
    const p = sing(TUNES[line], sa);
    const end = Math.round((t + p.length * 0.1) * 100) / 100;
    sequence.push({ line_id: line, ang: 600, line: line - 100, start: t, end, conf: 0.8 });
    segments.push({ line_id: line, start: t, end, p });
    t = end + 1.5;
  }
  const kirtan = { id, kind: 'kirtan', lines: [101, 102, 103].map((l) => ({ id: l, shabad, ang: 600, line: l - 100, gur: gur[l] })), sequence, grade: 'A', deployable: 'yes' };
  const pitch = { id, kind: 'sing-pitch', version: 1, step: 0.1, deployable: 'yes', segments };
  return { kirtan, pitch };
}
const LETTER = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, 'M#': 6, P: 7, d: 8, D: 9, n: 10, N: 11 };
const pitches = (notation) => notation.split(' ').map((tok) => tok.split(':')[0]).filter((b) => b !== '_' && b !== '-').map((b) => {
  const m = /^(M#|[SRGMPDNrgdn])([',]*)$/.exec(b); return LETTER[m[1]] + [...m[2]].reduce((n, c) => n + (c === "'" ? 12 : -12), 0);
});
const beatsOf = (notation) => notation.split(' ').map((tok) => Number(tok.split(':')[1] || 1));

// ---------- the notation check (the same rules as the app's parseSargam) ----------
ok(N.checkNotation('S R G M P D N S\'') === '' && N.checkNotation('S:2 - _ r g M# d n N, S+G+P | S\'\'') === '', 'good notation passes');
ok(/not a note/.test(N.checkNotation('S X')) && /tivra/.test(N.checkNotation('G#')) && /outside/.test(N.checkNotation("S'''")) && /hold/.test(N.checkNotation('- S')) && /beats/.test(N.checkNotation('S:0')), 'bad notation is refused with a reason');
ok(N.noteText(0) === 'S' && N.noteText(-1) === 'N,' && N.noteText(13) === "r'" && N.noteText(6) === 'M#' && N.noteText(-12) === 'S,' && N.noteText(24) === "S''", 'notes are written in the app\'s sargam');
ok([-5, -1, 0, 6].every((s) => N.shiftOf(((s % 12) + 12) % 12) === s), 'every Sa maps to one place on the Sa selector (G to F sharp)');

// ---------- a recording becomes the tune it was made from ----------
const SA = 61.3; // C sharp, 30 cents sharp of the piano
const rec = recording('aaaaaaaaaaaa', SA);
const t = N.transcribe(rec.kirtan, rec.pitch);
ok(t && t.sa.pc === 1 && t.sa.name === 'C#' && t.sa.shift === 1, `Sa found: C# (got ${t && t.sa.name}, sure ${t && t.sa.sure})`);
ok(t && Math.abs(t.tuning - 30) <= 8, `the ragi's tuning is taken out (${t && t.tuning} cents, made at 30)`);
for (const id of [101, 102, 103]) {
  const line = t.lines.find((l) => l.line_id === id);
  const want = TUNES[id].filter(([n]) => n != null).map(([n]) => n);
  ok(line && JSON.stringify(pitches(line.notation)) === JSON.stringify(want), `line ${id}: the notes come back (${line && line.notation})`);
  ok(line && N.checkNotation(line.notation) === '', `line ${id}: the notation is valid for the app`);
}
const l102 = t.lines.find((l) => l.line_id === 102);
ok(l102.rahao && !t.lines.find((l) => l.line_id === 101).rahao, 'the rahao line is marked');
ok(l102.times === 5 && l102.sure >= 0.6, `a line sung five times agrees with itself (sure ${l102.sure})`);
const b101 = beatsOf(t.lines.find((l) => l.line_id === 101).notation);
ok(b101[0] >= 1.5 * b101[1] && b101[6] >= 2 * b101[1], `long notes stay long and short ones short (${b101.join(' ')})`);
ok(t.bpm >= 60 && t.bpm <= 200 && t.quality >= 0.5, `pace and quality (${t.bpm} beats a minute, quality ${t.quality})`);
const l103 = t.lines.find((l) => l.line_id === 103);
ok(/_/.test(l103.notation) && pitches(l103.notation).includes(12), 'a long breath inside a line is a rest, and the high Sa keeps its octave');
// Another Sa: G (below C on the selector).
const g = N.transcribe(...Object.values(recording('bbbbbbbbbbbb', 55.0 - 0.2)));
ok(g && g.sa.name === 'G' && g.sa.shift === -5, `a low male voice on G (got ${g && g.sa.name})`);
ok(g && JSON.stringify(pitches(g.lines.find((l) => l.line_id === 101).notation)) === JSON.stringify([0, 2, 4, 5, 4, 2, 0]), 'its notes are the same sargam');
// Too little singing is no lesson.
const thin = recording('cccccccccccc', SA);
thin.pitch.segments = thin.pitch.segments.map((s) => ({ ...s, p: s.p.map((x, i) => (i % 3 ? 0 : x)) }));
ok(N.transcribe(thin.kirtan, thin.pitch) === null, 'a recording where the voice is mostly unclear gives no lesson');
// Very ornate singing is simplified so a learner can follow it.
const busy = recording('dddddddddddd', SA);
busy.pitch.segments = busy.pitch.segments.map((s) => ({ ...s, p: s.p.map((x, i) => (x && i % 2 ? x + (i % 4 === 1 ? 20 : -20) : x)) }));
const tb = N.transcribe(busy.kirtan, busy.pitch);
ok(!tb || tb.lines.every((l) => !l.notation || pitches(l.notation).length <= 40), 'no line has more than 40 notes');

// ---------- choosing the shabads ----------
const src = (id, sh, sa, withPitch = true, artist = 'Bhai Test Ji') => {
  const r = recording(id, sa, sh);
  return { id, kirtan: r.kirtan, pitch: withPitch ? r.pitch : null, track: { title: 'Test shabad', artist, url: `https://sikhlive.com/${id}.mp3`, credit: 'SikhLive.com' }, m: '1' };
};
const sources = [
  src('100000000001', 1, 60), src('100000000002', 1, 62, false), src('100000000003', 1, 59, false), // sung by three ragis
  src('200000000001', 2, 61), src('200000000002', 2, 60),
  src('300000000001', 3, 62), src('400000000001', 4, 57), src('500000000001', 5, 58), src('600000000001', 6, 63),
];
const raga = (ang) => (ang === 600 ? { id: 'sorath', en: 'Sorath', pa: 'ਰਾਗੁ ਸੋਰਠਿ' } : null);
const made = N.makeLessons(sources, { ragaOfAng: raga, now: '2026-12-20T00:00:00Z' });
ok(made.lessons.length === 5, 'five shabads by default');
ok(made.lessons[0].shabad === 1 && made.lessons[0].sungBy === 3 && made.lessons[1].shabad === 2, 'the shabads sung by the most ragis come first');
ok(made.lessons.every((l) => l.status === 'draft' && l.from === 'recording' && l.lines.length === 3 && l.raag.en === 'Sorath'), 'each starts as "to be checked by a teacher", with its raag');
ok(made.lessons.every((l) => l.lines.every((x) => x.ang === 600)), 'each line carries its Ang from the kirtan line data');
ok(made.lessons[0].title === 'ਪਹਿਲੀ ਤੁਕ' && made.lessons[0].audioUrl === 'https://sikhlive.com/100000000001.mp3', 'its title is its first line, and it plays the recording it came from');
ok(new Set(made.lessons.map((l) => l.shabad)).size === 5, 'one lesson per shabad');
const kept = { ...made.lessons[0], status: 'checked', checkedBy: 'Giani Ji' };
const again = N.makeLessons(sources, { keep: [kept], withdrawn: [2], ragaOfAng: raga });
ok(again.lessons[0].shabad === 1 && again.lessons[0].status === 'checked' && again.lessons[0].checkedBy === 'Giani Ji' && again.lessons.length === 5 && !again.lessons.some((l) => l.shabad === 2) && again.lessons.some((l) => l.shabad === 6), 'a checked lesson stays; a withdrawn shabad is not chosen again and another takes its place');

// A kept lesson keeps its notes but follows its recording's current timings and link.
{
  const moved = sources.map((s) => (s.id !== '100000000001' ? s : { ...s, track: { ...s.track, url: 'https://sikhlive.com/new.mp3' }, kirtan: { ...s.kirtan, sequence: s.kirtan.sequence.map((o) => ({ ...o, start: o.start + 100, end: o.end + 100 })) }, pitch: { ...s.pitch, segments: s.pitch.segments.map((g) => ({ ...g, start: g.start + 100, end: g.end + 100 })) } }));
  const edited = { ...made.lessons[0], status: 'checked', checkedBy: 'Giani Ji', lines: made.lessons[0].lines.map((x, i) => (i ? x : { ...x, notation: 'S R G' })) };
  const r2 = N.makeLessons(moved, { keep: [edited], ragaOfAng: raga });
  const k = r2.lessons[0];
  ok(k.audioUrl === 'https://sikhlive.com/new.mp3' && k.lines[0].notation === 'S R G' && k.lines[0].start === edited.lines[0].start + 100, 'a checked lesson keeps the teacher\'s notes and follows the redone timings');
  // The Ang comes from the kirtan line data, also for a lesson saved before lines had one.
  const noAng = { ...edited, lines: edited.lines.map(({ ang, ...x }) => x) };
  ok(N.makeLessons(moved, { keep: [noAng], ragaOfAng: raga }).lessons[0].lines.every((x) => x.ang === 600), 'a kept lesson gets each line\'s Ang from the kirtan line data');
  const hidden = N.makeLessons(sources, { keep: [edited], ragaOfAng: raga, allowed: (id) => id !== '100000000001' });
  ok(hidden.lessons.filter((l) => l.status !== 'withdrawn' && l.track !== '100000000001').length === 5, 'a kept lesson the app may not show does not take one of the five places');
}
// A recording that opens with another shabad's line teaches only its own shabad.
{
  const mix = recording('eeeeeeeeeeee', SA, 9000);
  mix.kirtan.lines.push({ id: 104, shabad: 9001, ang: 601, line: 1, gur: 'ਸਲੋਕੁ ॥' });
  mix.kirtan.sequence.unshift({ line_id: 104, ang: 601, line: 1, start: 0, end: 1.9, conf: 0.8 });
  mix.pitch.segments.unshift({ line_id: 104, start: 0, end: 1.9, p: Array(19).fill(640) });
  const r3 = N.makeLessons([{ id: 'eeeeeeeeeeee', kirtan: mix.kirtan, pitch: mix.pitch, track: { artist: 'X', url: 'https://sikhlive.com/m.mp3' }, m: '1' }]);
  ok(r3.lessons.length === 1 && r3.lessons[0].shabad === 9000 && !r3.lessons[0].lines.some((l) => l.line_id === 104), 'a salok sung before the shabad is not part of its lesson');
}

// ---------- the routes ----------
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-shabads-'));
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ feat_harmonium_shabads: 'on', feat_library: 'on', feat_sing_guide: 'on' }));
  const shabadNotes = N.create({ dataDir: dir, send: () => {}, body: async () => ({}), config: () => ({ feat_harmonium_shabads: 'on' }), sources: () => sources, ragaOfAng: raga, minGap: 0 });
  // A small fake request/response pair is enough for the route logic; the server wiring is checked below.
  const call = (fn, method, parts, b = {}) => new Promise((resolve) => {
    const res = {};
    const s = N.create({ dataDir: dir, send: (_r, code, obj) => resolve({ code, obj }), body: async () => b, config: () => ({ feat_harmonium_shabads: 'on' }), sources: () => sources, ragaOfAng: raga, minGap: 0, allowed: (id) => id !== '300000000001' });
    Promise.resolve(s[fn]({ method, headers: {} }, res, parts)).catch((e) => resolve({ code: 400, obj: { error: e.message, field: e.field } }));
  });
  ok(shabadNotes.lessons().length === 0, 'nothing is worked out before it is asked for');
  let r = await call('publicRoute', 'GET', ['', 'harmonium', 'shabads']);
  ok(r.code === 200 && r.obj.lessons.length === 4 && r.obj.lessons.every((l) => !l.checked && typeof l.lines[0].sure === 'boolean'), 'the app gets the lessons, without a removed recording');
  ok(fs.existsSync(path.join(dir, 'harmonium-shabads.json')), 'they are kept in the data folder');
  const id = r.obj.lessons[0].id;
  r = await call('adminRoute', 'PUT', ['', 'admin', 'harmonium-shabads', id], { lines: [{ line_id: 101, notation: 'S R G X' }] });
  ok(r.code === 400 && /Line 1: Note 4/.test(r.obj.error), 'a teacher\'s correction with a mistake is refused, saying where');
  const before = (await call('publicRoute', 'GET', ['', 'harmonium', 'shabads'])).obj.lessons.find((l) => l.id === id);
  r = await call('adminRoute', 'PUT', ['', 'admin', 'harmonium-shabads', id], { lines: [{ line_id: 101, notation: 'S:2 R G M G R S:2' }, { line_id: 102, notation: before.lines[1].notation }], shift: 2, bpm: 72 });
  ok(r.code === 200 && r.obj.lesson.lines[1].notation === before.lines[1].notation && (r.obj.lesson.lines[1].sure >= 0.6) === before.lines[1].sure, 'a line the teacher did not change keeps how sure it was');
  ok(r.code === 200 && r.obj.lesson.edited && r.obj.lesson.sa.name === 'D' && r.obj.lesson.bpm === 72 && r.obj.lesson.lines[0].notation === 'S:2 R G M G R S:2', 'a teacher can correct a line, the Sa and the pace');
  r = await call('adminRoute', 'POST', ['', 'admin', 'harmonium-shabads', id, 'check'], { by: '' });
  ok(r.code === 400 && r.obj.field === 'by', 'checking needs the teacher\'s name');
  r = await call('adminRoute', 'POST', ['', 'admin', 'harmonium-shabads', id, 'check'], { by: 'Giani Ji' });
  ok(r.code === 200 && r.obj.lesson.status === 'checked' && /^\d{4}-\d{2}-\d{2}$/.test(r.obj.lesson.checkedOn), 'a teacher marks it checked');
  r = await call('adminRoute', 'POST', ['', 'admin', 'harmonium-shabads', 'make']);
  r = await call('publicRoute', 'GET', ['', 'harmonium', 'shabads']);
  const first = r.obj.lessons.find((l) => l.id === id);
  ok(first && first.checked && first.checkedBy === 'Giani Ji' && first.lines[0].notation === 'S:2 R G M G R S:2', 'working them out again never touches a checked lesson');
  const shown = (await call('publicRoute', 'GET', ['', 'harmonium', 'shabads'])).obj.lessons.length;
  r = await call('adminRoute', 'POST', ['', 'admin', 'harmonium-shabads', id, 'withdraw']);
  r = await call('publicRoute', 'GET', ['', 'harmonium', 'shabads']);
  ok(!r.obj.lessons.some((l) => l.id === id) && r.obj.lessons.length === shown, 'a withdrawn shabad leaves the app, and the next one takes its place at once');
  r = await call('adminRoute', 'PUT', ['', 'admin', 'harmonium-shabads', r.obj.lessons[0].id], { lines: [{ line_id: 101, notation: 'S '.repeat(4100) }] });
  ok(r.code === 400 && /too long/.test(r.obj.error), 'a correction that is too long is refused, never cut short'); 
  r = await call('adminRoute', 'POST', ['', 'admin', 'harmonium-shabads', id, 'restore']);
  ok(r.obj.lesson.status === 'checked', 'and comes back as it was');
  r = await call('adminRoute', 'GET', ['', 'admin', 'harmonium-shabads']);
  ok(r.code === 200 && r.obj.timed === 9 && r.obj.tuned === 7 && Array.isArray(r.obj.lessons), 'the dashboard sees what there is to work from');

  // The server, wired to real files: Library tracks, their kirtan line timings and tune guides in a data folder.
  const L = require('./library');
  const port = pickPort(5300, 80);
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-shabads-srv-'));
  fs.mkdirSync(path.join(data, 'wordsync')); fs.mkdirSync(path.join(data, 'singpitch'));
  const url = (n) => `https://sikhlive.com/Kirtan/Test/${n}.mp3`;
  const tracks = [1, 2, 3].map((n) => L.cleanTrack({ id: L.trackId(url(n)), heading: 'Kirtan and Shabads', artist: `Ragi ${n}`, album: 'A', title: `Track ${n}`, url: url(n), page: '', credit: 'Source: SikhLive.com', license: 'Written permission (test)', approved: true }));
  fs.writeFileSync(path.join(data, 'library.json'), JSON.stringify(L.makeLibrary(tracks)));
  tracks.forEach((tr, i) => {
    const r = recording(tr.id, 60 + i, 7000 + (i === 2 ? 1 : 0));
    fs.writeFileSync(path.join(data, 'wordsync', tr.id + '.json'), JSON.stringify({ ...r.kirtan, bani_or_shabad: 'shabad 7000', method: 'test', avg_conf: 0.8 }));
    if (i !== 1) fs.writeFileSync(path.join(data, 'singpitch', tr.id + '.json'), JSON.stringify(r.pitch));
  });
  const srv = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: String(port), DATA_DIR: data, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = ''; srv.stdout.on('data', (d) => { out += d; }); srv.stderr.on('data', (d) => { out += d; });
  const base = `http://localhost:${port}`;
  for (let i = 0; i < 400; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((z) => setTimeout(z, 150)); } }
  const j = async (m, p, b, tk) => { const x = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(tk ? { Authorization: 'Bearer ' + tk } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: x.status, j: await x.json().catch(() => ({})) }; };
  let x = await j('POST', '/api/admin/login', { password: 'testpw' }); const tk = x.j.token;
  x = await j('GET', '/api/admin/config', null, tk);
  ok(x.j.feat_harmonium_shabads === 'on' && x.j.feat_gurmukhi_record === 'on', 'both new switches start on');
  x = await j('GET', '/api/harmonium/shabads');
  ok(x.s === 200 && x.j.lessons.length === 2, `the server works out one lesson per shabad from its own files (${x.j.lessons && x.j.lessons.length})`);
  const top = x.j.lessons[0];
  ok(top && top.shabad === 7000 && top.sungBy === 2 && top.audioUrl === url(1) && top.ragi === 'Ragi 1' && !top.checked, 'the shabad two ragis sing comes first, from the recording that has a tune guide');
  x = await j('GET', '/api/admin/harmonium-shabads');
  ok(x.s === 401, 'the dashboard route needs the sign-in');
  x = await j('GET', '/api/admin/harmonium-shabads', null, tk);
  ok(x.s === 200 && x.j.timed === 3 && x.j.tuned === 2 && x.j.lessons.length === 2, 'the dashboard sees what there is to work from');
  x = await j('POST', `/api/admin/harmonium-shabads/${top.id}/check`, { by: 'Giani Ji' }, tk);
  x = await j('GET', '/api/harmonium/shabads');
  ok(x.j.lessons[0].checked && x.j.lessons[0].checkedBy === 'Giani Ji', 'checked in the dashboard, the app shows who checked it');
  x = await j('GET', '/api/admin/config', null, tk);
  await j('PUT', '/api/admin/config', { ...x.j, feat_harmonium_shabads: 'off' }, tk);
  x = await j('GET', '/api/harmonium/shabads');
  ok(x.s === 404, 'switched off: 404');
  srv.kill();
  if (fail) { console.error(out.slice(-2000)); process.exit(1); }
  console.log('shabad notes: all checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
