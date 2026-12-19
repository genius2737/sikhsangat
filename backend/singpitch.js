// Tune guide (feat_sing_guide): the notes a ragi sings in each sung line of a Kirtan library recording, measured on the
// owner's PC by scripts/sing/sing-prep.ps1 (Demucs separates the voice, pYIN finds the notes) and copied to
// DATA_DIR/singpitch/<track id>.json. Zero dependencies. Checked on every read, so a hand-edited or broken file never
// reaches the app; anything not listed here is dropped.
//   { id, kind: "sing-pitch", version: 1, step: 0.1, duration, voiced_in_lines, deployable: "yes"|"no",
//     sa_guess: { pc, name, share, note } | null,
//     segments: [{ line_id, start, end, p: [MIDI x 10 every 0.1 s, 0 = no clear note] }] }
// The notes are measured by a computer from the ragi's own singing. They are never typed in or made up.
const LIMITS = { segments: 5000, points: 3000, low: 300, high: 1000 }; // points: five minutes for one sung line (a long alaap included)
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isInt = (v) => typeof v === 'number' && Number.isInteger(v);
const err = (field, message) => Object.assign(new Error(message), { field });

function checkPitch(raw, id) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.kind !== 'sing-pitch') throw err('kind', 'Not a tune guide file (kind must be "sing-pitch")');
  if (raw.id !== id) throw err('id', `id must be "${id}"`);
  if (raw.version !== 1) throw err('version', 'version must be 1');
  if (raw.step !== 0.1) throw err('step', 'step must be 0.1');
  if (!['yes', 'no'].includes(raw.deployable)) throw err('deployable', 'deployable must be yes or no');
  if (!Array.isArray(raw.segments) || !raw.segments.length || raw.segments.length > LIMITS.segments) throw err('segments', `segments must have 1 to ${LIMITS.segments} entries`);
  let last = 0;
  const segments = raw.segments.map((s, i) => {
    const at = `Segment ${i + 1}`;
    if (!s || typeof s !== 'object') throw err('segments', `${at}: not an object`);
    if (!isInt(s.line_id) || s.line_id < 1) throw err('segments', `${at}: line_id must be a BaniDB line id`);
    if (!isNum(s.start) || !isNum(s.end) || s.start < 0 || s.end <= s.start) throw err('segments', `${at}: start and end must be seconds, end after start`);
    if (s.start < last - 0.05) throw err('segments', `${at}: starts before the segment before it ends`);
    last = s.end;
    if (!Array.isArray(s.p) || !s.p.length || s.p.length > LIMITS.points) throw err('segments', `${at}: p must have 1 to ${LIMITS.points} points`);
    if (!s.p.every((v) => isInt(v) && (v === 0 || (v >= LIMITS.low && v <= LIMITS.high)))) throw err('segments', `${at}: each point must be 0 or a note from ${LIMITS.low} to ${LIMITS.high} (MIDI x 10)`);
    return { line_id: s.line_id, start: s.start, end: s.end, p: s.p.slice() };
  });
  const out = { id, kind: 'sing-pitch', version: 1, step: 0.1, deployable: raw.deployable, segments };
  if (isNum(raw.duration) && raw.duration > 0) out.duration = raw.duration;
  if (isNum(raw.voiced_in_lines) && raw.voiced_in_lines >= 0 && raw.voiced_in_lines <= 1) out.voiced_in_lines = raw.voiced_in_lines;
  const g = raw.sa_guess;
  if (g && typeof g === 'object' && isInt(g.pc) && g.pc >= 0 && g.pc < 12 && typeof g.name === 'string' && g.name.length <= 3) {
    out.sa_guess = { pc: g.pc, name: g.name, share: isNum(g.share) ? g.share : null, note: 'guess: set Sa by ear' };
  }
  return out;
}

// Only files marked usable on the PC (at least half of the 0.1 s points inside sung lines held a clear note, and line
// timings of grade A or B) reach the app.
const servablePitch = (p) => !!p && p.deployable === 'yes';

module.exports = { checkPitch, servablePitch, LIMITS };
