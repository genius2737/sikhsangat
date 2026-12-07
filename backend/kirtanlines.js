// Kirtan line timings: DATA_DIR/wordsync/<id>.json with kind "kirtan", written by the kirtan batch on the owner's PC
// (scripts/kirtan-sync, run in C:\SGGS_Work\wordsync). Same folder and file name as the paath word timings; paath files
// have no kind and are never touched by the kirtan tools.
//   { id, kind: "kirtan", bani_or_shabad, method, avg_conf, threshold, duration, grade: "A"|"B"|"C", deployable: "yes"|"no",
//     lines: [{ id, shabad, ang, line, gur }],               the shabad lines that are sung, text from BaniDB
//     sequence: [{ line_id, ang, line, start, end, conf }] } every sung line occurrence, in time order
// Checked on every read (zero dependencies, also used by the batch before it writes), so a hand-edited file can never
// break the app. The app is only ever given files graded A or B and marked deployable.
const LIMITS = { lines: 600, sequence: 5000, words: 200, gur: 1000, text: 300 };
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isInt = (v) => typeof v === 'number' && Number.isInteger(v);
const err = (field, message) => Object.assign(new Error(message), { field });

const isKirtanFile = (raw) => !!raw && typeof raw === 'object' && !Array.isArray(raw) && raw.kind === 'kirtan';

function checkKirtanLines(raw, id) {
  if (!isKirtanFile(raw)) throw err('kind', 'Not a kirtan line timings file (kind must be "kirtan")');
  if (raw.id !== id) throw err('id', `id must be "${id}"`);
  const text = (k) => { if (typeof raw[k] !== 'string' || !raw[k].trim()) throw err(k, `${k} is required`); return raw[k].trim().slice(0, LIMITS.text); };
  if (!isNum(raw.avg_conf)) throw err('avg_conf', 'avg_conf must be a number');
  if (!['A', 'B', 'C'].includes(raw.grade)) throw err('grade', 'grade must be A, B or C');
  if (!['yes', 'no'].includes(raw.deployable)) throw err('deployable', 'deployable must be yes or no');
  if (!Array.isArray(raw.lines) || !raw.lines.length || raw.lines.length > LIMITS.lines) throw err('lines', `lines must have 1 to ${LIMITS.lines} entries`);
  const byId = new Map();
  const lines = raw.lines.map((l, i) => {
    const at = `Line ${i + 1}`;
    if (!l || typeof l !== 'object') throw err('lines', `${at}: not an object`);
    if (!isInt(l.id) || l.id < 1) throw err('lines', `${at}: id must be a BaniDB line id`);
    if (byId.has(l.id)) throw err('lines', `${at}: line id ${l.id} twice`);
    if (typeof l.gur !== 'string' || !l.gur.trim() || l.gur.length > LIMITS.gur) throw err('lines', `${at}: gur must be the Gurmukhi line`);
    const out = { id: l.id, shabad: isInt(l.shabad) ? l.shabad : null, ang: isInt(l.ang) ? l.ang : null, line: isInt(l.line) ? l.line : null, gur: l.gur.normalize('NFC').trim() };
    byId.set(l.id, out);
    return out;
  });
  if (!Array.isArray(raw.sequence) || !raw.sequence.length || raw.sequence.length > LIMITS.sequence) throw err('sequence', `sequence must have 1 to ${LIMITS.sequence} entries`);
  let last = 0;
  const sequence = raw.sequence.map((o, i) => {
    const at = `Occurrence ${i + 1}`;
    if (!o || typeof o !== 'object' || !byId.has(o.line_id)) throw err('sequence', `${at}: line_id must be one of the lines`);
    if (!isNum(o.start) || !isNum(o.end) || o.start < 0 || o.end <= o.start) throw err('sequence', `${at}: start and end must be seconds, end after start`);
    // Occurrences follow the recording forwards (a small overlap from rounding is allowed).
    if (o.start < last - 0.05) throw err('sequence', `${at}: starts before the occurrence before it ends`);
    if (!isNum(o.conf)) throw err('sequence', `${at}: conf must be a number`);
    last = o.end;
    const l = byId.get(o.line_id);
    const occurrence = { line_id: o.line_id, ang: l.ang, line: l.line, start: o.start, end: o.end, conf: o.conf };
    // Word times inside the line, from scripts/timing. Only whole, sensible lists are passed on.
    if (o.words !== undefined) {
      if (!Array.isArray(o.words) || o.words.length > LIMITS.words || !o.words.every((w) => w && typeof w.w === 'string' && w.w.length <= 100 && isNum(w.start) && isNum(w.end) && w.end >= w.start)) throw err('sequence', `${at}: words must be a list of { w, start, end }`);
      occurrence.words = o.words.map((w) => ({ w: w.w, start: w.start, end: w.end, conf: isNum(w.conf) ? w.conf : 0, sung: w.sung === true }));
    }
    return occurrence;
  });
  const out = { id, kind: 'kirtan', bani_or_shabad: text('bani_or_shabad'), method: text('method'), avg_conf: raw.avg_conf, grade: raw.grade, deployable: raw.deployable, lines, sequence };
  if (isNum(raw.threshold)) out.threshold = raw.threshold;
  if (raw.tier === 'verified-word' || raw.tier === 'line-level') out.tier = raw.tier;
  if (isNum(raw.duration) && raw.duration > 0) out.duration = raw.duration;
  return out;
}

// Only these reach the app (the deploy script copies nothing else, and the server checks again).
const servable = (k) => !!k && (k.grade === 'A' || k.grade === 'B') && k.deployable === 'yes';

// One line for the dashboard.
const kirtanSummary = (k) => ({
  id: k.id, kind: 'kirtan', tier: k.tier || 'unverified', text: k.bani_or_shabad, method: k.method, avgConf: k.avg_conf, grade: k.grade, deployable: k.deployable,
  occurrences: k.sequence.length, lines: k.lines.length, served: servable(k),
});

module.exports = { KIRTAN_LIMITS: LIMITS, isKirtanFile, checkKirtanLines, servable, kirtanSummary };
