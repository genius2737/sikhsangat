// Puts the finished grade A kirtan timings into the app, and only those, after the owner has listened (deploy-a.ps1).
//   node deploy-a.cjs --home <timing-kirtan-remaining> --data <live-data> --backups <folder> [--answers "CODE K1 id=R ..."] [--dry-run]
//   node deploy-a.cjs ... --undo      takes the last change back
// The answers are the last line of the text the listening page gives (listening_test.py). They are kept in
// listening-test/answers.json, so run again without them it adds what was finished since. What was heard from the voice alone
// (round 2) waits for a listening test of its own. Right and A little off go in; Wrong is left out and stays out; with three
// or more Wrong, or more than half not Right, nothing goes in. Grade B and C never go in. A whole copy of wordsync is made
// first. Word timings of paath (the same folder) are never touched. Safe to run again: what is the same is left alone.
const fs = require('fs'), path = require('path');
const V = require('../../backend/kirtanlines.js'), KL = require('../../backend/kirtanlocal.js');
const argv = process.argv.slice(2), opt = (k, d = '') => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] || '' : d; };
const HOME = opt('--home'), DATA = opt('--data'), BACKUPS = opt('--backups'), DRY = argv.includes('--dry-run');
const read = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return d; } };
const write = (f, s) => { // whole or not at all; a file the server reads just now is tried again
  fs.writeFileSync(f + '.new', s);
  for (let n = 0; ; n++) { try { return fs.renameSync(f + '.new', f); } catch (e) { if (n > 20 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } }
};
const say = (s) => console.log(s);
class Stop extends Error {}
const ID = /^([0-9a-f]{12}|[0-9a-f]{16})$/;

// "CODE K1 <id>=R <id>=O ..." anywhere in the pasted text -> { test, marks: { id: R | O | W | N | - } }
function parseAnswers(text) {
  const m = /CODE\s+(K\d+)((?:\s+[0-9a-f]{12,16}=[ROWN-])+)/.exec(String(text));
  if (!m) throw new Stop('the answers could not be read. They must hold the whole last line of the listening page, from CODE to its end.');
  return { test: m[1], marks: Object.fromEntries(m[2].trim().split(/\s+/).map((x) => x.split('='))) };
}
// What the answers allow. heard: what was really listened to.
function judge(test, marks) {
  const v = test.picks.map((id) => marks[id] || '-'), n = (c) => v.filter((x) => x === c).length, heard = n('R') + n('O') + n('W');
  if (Object.keys(marks).some((id) => !test.picks.includes(id))) throw new Stop('these answers belong to another listening page.');
  if (n('-')) throw new Stop(`${n('-')} of the ${v.length} kirtans have no answer yet. Please finish the listening page first.`);
  if (heard < Math.min(6, v.length)) throw new Stop(`only ${heard} of the ${v.length} kirtans could be heard. At least 6 are needed.`);
  const ok = n('W') < 3 && n('R') * 2 >= heard;
  return { ok, heard, right: n('R'), off: n('O'), wrong: test.picks.filter((id) => marks[id] === 'W') };
}

function run() {
  for (const d of [HOME, DATA, BACKUPS]) if (!d) throw new Stop('a folder is missing (--home, --data, --backups).');
  for (const f of [path.join(DATA, 'library.json'), HOME]) if (!fs.existsSync(f)) throw new Stop('not found: ' + f);
  const place = path.join(HOME, 'listening-test'), out = path.join(DATA, 'wordsync'), notesFile = path.join(place, 'in-app.json');
  const notes = read(notesFile, { files: {}, runs: [] });
  if (argv.includes('--undo')) return undo(out, notes, notesFile);
  const tests = read(path.join(place, 'tests.json'), []), answersFile = path.join(place, 'answers.json'), answers = read(answersFile, {});
  if (opt('--answers')) {
    const got = parseAnswers(opt('--answers')), test = tests.find((t) => t.test === got.test);
    if (!test) throw new Stop(`there is no listening page ${got.test} on this PC.`);
    answers[got.test] = { ...judge(test, got.marks), marks: got.marks, at: new Date().toISOString() };
    if (!DRY) write(answersFile, JSON.stringify(answers, null, 1));
  }
  const last = {}; // the newest answer for each way of timing decides
  for (const t of tests) if (answers[t.test]) last[t.group] = answers[t.test];
  if (!last.first && !last.voice) throw new Stop('you have not listened yet. First open the listening page and send me your answers.');
  for (const [g, x] of Object.entries(last)) if (!x.ok) say(`${g === 'first' ? 'Round 1' : 'Round 2'}: too many were not right (${x.right} right, ${x.off} a little off, ${x.wrong.length} wrong of ${x.heard}). None of these go into the app.`);
  const may = { first: !!(last.first && last.first.ok), voice: !!(last.voice && last.voice.ok) };
  if (!may.first && !may.voice) throw new Stop('nothing was put into the app.');
  const wrong = new Set(Object.values(answers).flatMap((x) => x.wrong || []));

  const gone = read(path.join(DATA, 'kirtan-removed.json'), {}), off = new Set([...(gone.removed || []).map((r) => r && r.id), ...(gone.gone || [])]);
  const lib = new Set((read(path.join(DATA, 'library.json'), {}).tracks || []).filter((t) => t.approved !== false).map((t) => String(t.id)));
  const mine = KL.cleanFile(read(path.join(DATA, 'kirtan-local.json')));
  const n = { add: [], same: 0, deleted: 0, wrong: 0, refused: 0, waiting: 0, other: 0 };
  for (const id of fs.readdirSync(HOME).filter((x) => ID.test(x)).sort()) {
    const from = path.join(HOME, id, 'lines.json');
    if (!fs.existsSync(from)) continue;
    const text = fs.readFileSync(from, 'utf8');
    let k; try { k = V.checkKirtanLines(JSON.parse(text), id); } catch (e) { n.refused++; say(`  ${id} left out, its file is not in order: ${e.message}`); continue; }
    if (k.grade !== 'A' || !V.servable(k)) continue;
    if (id.length === 12 ? off.has('library:' + id) || !lib.has(id) : !KL.kirtanOf(mine, id, off)) { n.deleted++; continue; }
    if (wrong.has(id)) { n.wrong++; continue; }
    if (!may[fs.existsSync(path.join(HOME, '_first', id)) ? 'voice' : 'first']) { n.waiting++; continue; }
    const to = path.join(out, id + '.json');
    if (fs.existsSync(to)) {
      const old = fs.readFileSync(to, 'utf8');
      if (old === text) { n.same++; continue; }
      let o = null; try { o = JSON.parse(old); } catch { /* not readable: not ours to judge */ }
      if (!V.isKirtanFile(o) || (o.grade === 'A' && !notes.files[id])) { n.other++; continue; } // a paath, or a grade A put there by an earlier job
    }
    n.add.push({ id, text, to });
  }
  // One the owner called Wrong after it had gone in comes out again.
  const takeOut = Object.keys(notes.files).filter((id) => wrong.has(id) && fs.existsSync(path.join(out, id + '.json')));
  if (!DRY && (n.add.length || takeOut.length)) {
    const day = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15), at = (i) => path.join(BACKUPS, 'wordsync-before-' + day + (i ? '-' + i : ''));
    let i = 0; while (fs.existsSync(at(i))) i++;
    const keep = at(i), stamp = path.basename(keep), files = (d) => fs.readdirSync(d).filter((x) => x.endsWith('.json'));
    fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(keep, { recursive: true });
    for (const f of files(out)) fs.copyFileSync(path.join(out, f), path.join(keep, f));
    if (files(keep).length !== files(out).length || files(out).some((f) => fs.statSync(path.join(out, f)).size !== fs.statSync(path.join(keep, f)).size)) throw new Stop('the backup is not whole. Nothing was changed.');
    notes.runs.push({ stamp, keep, added: n.add.map((x) => x.id), out: takeOut });
    write(notesFile, JSON.stringify(notes)); // before the first change, so it can always be taken back
    for (const x of n.add) { write(x.to, x.text); notes.files[x.id] = stamp; }
    for (const id of takeOut) { fs.unlinkSync(path.join(out, id + '.json')); delete notes.files[id]; }
    write(notesFile, JSON.stringify(notes));
    for (const x of n.add) if (fs.readFileSync(x.to, 'utf8') !== x.text) throw new Stop(`${x.id} was not written whole. Run this again.`);
    say(`Backup: ${keep}`);
  }
  say(`${DRY ? 'Would put' : 'Put'} into the app now: ${n.add.length} kirtans with grade A.${n.same ? ` Already there: ${n.same}.` : ''}`);
  if (takeOut.length) say(`Taken out again, you called them wrong: ${takeOut.length}.`);
  if (n.wrong) say(`Left out, you called them wrong: ${n.wrong}.`);
  if (n.deleted) say(`Left out, you deleted them from the app: ${n.deleted}.`);
  if (n.waiting) say(`Waiting, made better from the voice alone: ${n.waiting}. They need a listening test of their own first.`);
  if (n.other) say(`Left as they are, an earlier timing is there: ${n.other}.`);
  return n;
}
function undo(out, notes, notesFile) {
  const r = notes.runs[notes.runs.length - 1];
  if (!r) throw new Stop('there is nothing to take back.');
  if (!fs.existsSync(r.keep)) throw new Stop('the backup is not there any more: ' + r.keep + '. Nothing was changed.');
  for (const id of [...r.added, ...r.out]) {
    const to = path.join(out, id + '.json'), was = path.join(r.keep, id + '.json');
    if (fs.existsSync(was)) write(to, fs.readFileSync(was, 'utf8')); else if (fs.existsSync(to)) fs.unlinkSync(to);
    if (r.added.includes(id)) delete notes.files[id]; else notes.files[id] = r.stamp;
  }
  notes.runs.pop(); write(notesFile, JSON.stringify(notes));
  say(`Taken back: ${r.added.length} kirtans are out of the app again${r.out.length ? `, ${r.out.length} are in again` : ''}.`);
  return r;
}
module.exports = { parseAnswers, judge };
if (require.main === module) { try { run(); } catch (e) { console.log('STOPPED: ' + (e instanceof Stop ? e.message : 'something went wrong, ' + (e && e.message))); process.exitCode = 2; } }
