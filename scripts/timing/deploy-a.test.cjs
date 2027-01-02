// The listening page's choice (listening_test.py) and the way into the app (deploy-a.cjs), on a small copy of the PC's folders.
// Run: node scripts/timing/deploy-a.test.cjs   (the page's own part needs python3 and is said when it is missing)
const assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const { parseAnswers, judge } = require('./deploy-a.cjs'), { checkKirtanLines } = require('../../backend/kirtanlines.js');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-deploya-')), home = path.join(root, 'timing-kirtan-remaining'), live = path.join(root, 'overnight', 'live-data'), ws = path.join(live, 'wordsync'), backups = path.join(root, 'backups');
const put = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof s === 'string' || Buffer.isBuffer(s) ? s : JSON.stringify(s)); };
const A = (n) => `a${String(n).padStart(11, '0')}`, OWN = (n) => `b${String(n).padStart(15, '0')}`;
const file = (id, x = {}) => ({ id, kind: 'kirtan', bani_or_shabad: 'Shabad 1, Ang 1', method: 'test', avg_conf: -0.4, grade: 'A', deployable: 'yes', duration: 60, lines: [{ id: 5, shabad: 1, ang: 1, line: 1, gur: 'ਪਰਖ <b>ਪੰਗਤੀ</b> </script> ॥੧॥' }], sequence: [{ line_id: 5, ang: 1, line: 1, start: 3, end: 9, conf: -0.3 }], ...x });
const ids = Array.from({ length: 14 }, (_, i) => A(i + 1)), own = Array.from({ length: 4 }, (_, i) => OWN(i + 1));
put(path.join(live, 'library.json'), { tracks: ids.map((id, i) => ({ id, heading: 'Kirtan and Shabads', title: 'Title ' + i, artist: 'Ragi ' + (i % 7), url: 'x', approved: true })) });
put(path.join(live, 'kirtan-local.json'), { format: 'sangat-saathi/kirtan-local@1', root: path.join(root, 'L 100% ਗੁਰਮਤਿ #1'), items: own.map((id, i) => ({ id, file: `ਕੀਰਤਨ ${i} 50% #a.mp3`, ragi: 'Own ragi ' + i, title: 'Own ' + i })) });
ids.forEach((id) => { put(path.join(root, 'audio-library', 'files', id + '.mp3'), 'x'); put(path.join(home, id, 'lines.json'), file(id)); });
own.forEach((id, i) => { put(path.join(root, 'L 100% ਗੁਰਮਤਿ #1', `ਕੀਰਤਨ ${i} 50% #a.mp3`), 'x'); put(path.join(home, id, 'lines.json'), file(id)); });
put(path.join(home, A(20), 'lines.json'), file(A(20))); // no longer in the library
put(path.join(home, A(2), 'lines.json'), file(A(2), { grade: 'B' })); put(path.join(home, A(3), 'lines.json'), file(A(3), { deployable: 'no' })); put(path.join(home, A(4), 'lines.json'), '{"id":"cut');
put(path.join(live, 'kirtan-removed.json'), { removed: [{ id: 'library:' + A(5) }], gone: ['local:' + OWN(4)] });
put(path.join(home, '_first', A(6), 'lines.json'), file(A(6), { grade: 'B' })); // made better from the voice alone
const paath = { id: A(7), bani_or_shabad: 'Japji', method: 't', avg_conf: -0.1, sequence: [{ ang: 1, line: 1, words: [{ w: 'a', start: 1, end: 2, conf: 0, sung: true }] }] };
put(path.join(ws, A(7) + '.json'), paath); put(path.join(ws, A(8) + '.json'), file(A(8), { grade: 'B', method: 'earlier' })); put(path.join(ws, A(9) + '.json'), file(A(9), { method: 'earlier A' }));
const deploy = (...x) => { const r = spawnSync(process.execPath, [path.join(__dirname, 'deploy-a.cjs'), '--home', home, '--data', live, '--backups', backups, ...x], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const inApp = () => fs.readdirSync(ws).filter((n) => n.endsWith('.json')).map((n) => n.slice(0, -5)).sort();
const code = (t, marks) => `1. Right: x\nCODE ${t.test} ${t.picks.map((id, i) => `${id}=${marks[i] || 'R'}`).join(' ')}\n`;
try {
  const start = inApp();
  assert.match(deploy().out, /STOPPED: you have not listened yet/); assert.equal(deploy().code, 2); assert.deepEqual(inApp(), start, 'never before he has listened');
  assert.match(deploy('--answers', 'all good').out, /STOPPED: the answers could not be read/);

  // ---- the page
  const PY = process.platform === 'win32' ? 'python' : 'python3', py = (...x) => spawnSync(PY, ['-B', path.join(__dirname, 'listening_test.py'), '--home', home, ...x], { encoding: 'utf8' });
  const hasPy = spawnSync(PY, ['--version']).status === 0;
  const testsFile = path.join(home, 'listening-test', 'tests.json'), T = () => JSON.parse(fs.readFileSync(testsFile, 'utf8'));
  if (hasPy) {
    let r = py(); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /ready with 10 kirtans/);
    const t = T()[0], good = [...ids, ...own].filter((id) => ![A(2), A(3), A(4), A(5), A(6), OWN(4)].includes(id));
    assert.equal(t.group, 'first'); assert.equal(t.picks.length, 10); assert.ok(t.picks.every((id) => good.includes(id)), 'only finished grade A of round 1 that he did not delete');
    assert.equal(t.picks.filter((id) => id.length === 16).length, 3, 'his own recordings are among them'); const ragi = (id) => (id.length === 16 ? id : Number(id.slice(1)) % 7); assert.equal(new Set(t.picks.map(ragi)).size, 10, 'ten different ragis');
    const page = fs.readFileSync(path.join(home, 'listening-test', 'listen.html'), 'utf8'), data = JSON.parse(/type="application\/json">(.*?)<\/script>/s.exec(page)[1]);
    assert.equal(data.picks[0].lines['5'], 'ਪਰਖ <b>ਪੰਗਤੀ</b> </script> ॥੧॥', 'the line letter for letter, and it cannot break the page'); assert.equal(data.picks.length, 10);
    const o = data.picks.find((p) => p.own); assert.match(o.audio, /^file:\/\/\/.*L%20100%25%20%E0.*%23a\.mp3$/); assert.ok(fs.existsSync(require('url').fileURLToPath(o.audio)), 'the address finds the file again');
    py(); assert.deepEqual(T(), [t], 'run again: the same ten'); fs.unlinkSync(path.join(root, 'audio-library', 'files', t.picks.find((x) => x.length === 12) + '.mp3'));
    py(); assert.equal(T()[0].picks.length, 10); assert.equal(T()[0].picks.filter((x) => t.picks.includes(x)).length, 9, 'one whose sound is gone is changed, the others stay');
    ids.forEach((id) => put(path.join(root, 'audio-library', 'files', id + '.mp3'), 'x'));
  } else { console.log('python3 is not here: the page itself was not tried'); put(testsFile, [{ test: 'K1', group: 'first', picks: [A(1), A(8), A(9), A(10), A(11), A(12), A(13), A(14), OWN(1), OWN(2)] }]); }
  const t1 = T()[0];

  // ---- the answers
  assert.deepEqual(parseAnswers(code({ test: 'K1', picks: [A(1), OWN(1)] }, ['R', 'W'])), { test: 'K1', marks: { [A(1)]: 'R', [OWN(1)]: 'W' } });
  const J = (s) => judge({ picks: [...s].map((_, i) => A(i + 1)) }, Object.fromEntries([...s].map((c, i) => [A(i + 1), c])));
  assert.equal(J('RRRRRRRROW').ok, true); assert.equal(J('RRRRRROOWW').ok, true); assert.equal(J('RRRRRRRWWW').ok, false, 'three wrong: stop'); assert.equal(J('RRRROOOOOO').ok, false, 'more than half not right: stop'); assert.equal(J('RRRRRRNNNN').ok, true);
  assert.throws(() => J('RRRRRNNNNN'), /only 5/); assert.throws(() => J('RRRRRRRRR-'), /no answer yet/); assert.throws(() => judge({ picks: [A(1)] }, { [A(2)]: 'R' }), /another listening page/);
  assert.match(deploy('--answers', code({ test: 'K9', picks: t1.picks }, [])).out, /no listening page K9/);
  let d = deploy('--answers', code(t1, ['W', 'W', 'W'])); assert.equal(d.code, 2); assert.match(d.out, /too many were not right/); assert.deepEqual(inApp(), start);

  // ---- into the app
  const bad = t1.picks.find((id) => id.length === 12 && ![A(7), A(8), A(9)].includes(id)), marks = t1.picks.map((id) => (id === bad ? 'W' : 'R')); marks[t1.picks.findIndex((id) => id !== bad)] = 'O';
  assert.match(deploy('--dry-run', '--answers', code(t1, marks)).out, /Would put/); assert.deepEqual(inApp(), start, 'only looked'); assert.ok(!fs.existsSync(backups));
  d = deploy('--answers', code(t1, marks)); assert.equal(d.code, 0, d.out);
  const want = [A(1), A(7), A(8), A(9), A(10), A(11), A(12), A(13), A(14), OWN(1), OWN(2), OWN(3)].filter((id) => id !== bad).sort(); assert.deepEqual(inApp(), want, d.out);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(ws, A(7) + '.json'))), paath, 'a paath is never touched'); assert.match(fs.readFileSync(path.join(ws, A(9) + '.json'), 'utf8'), /earlier A/); assert.equal(JSON.parse(fs.readFileSync(path.join(ws, A(8) + '.json'))).grade, 'A', 'an earlier B makes way for an A');
  for (const id of want) if (id !== A(7)) assert.equal(checkKirtanLines(JSON.parse(fs.readFileSync(path.join(ws, id + '.json'), 'utf8')), id).grade, 'A');
  assert.match(d.out, /called them wrong: 1/); assert.match(d.out, /deleted them from the app: 3/); assert.match(d.out, /voice alone: 1/);
  const keep = fs.readdirSync(backups); assert.equal(keep.length, 1); assert.deepEqual(fs.readdirSync(path.join(backups, keep[0])).length, 3); assert.match(fs.readFileSync(path.join(backups, keep[0], A(8) + '.json'), 'utf8'), /earlier/);
  // Again: nothing twice, no second backup; then what was finished since, with no new answers.
  d = deploy(); assert.equal(d.code, 0); assert.match(d.out, /now: 0 kirtans/); assert.equal(fs.readdirSync(backups).length, 1);
  put(path.join(home, A(2), 'lines.json'), file(A(2))); d = deploy(); assert.match(d.out, /now: 1 kirtans/); assert.ok(inApp().includes(A(2)));
  fs.renameSync(backups, backups + '-away'); assert.match(deploy('--undo').out, /backup is not there/); assert.ok(inApp().includes(A(2)), 'no backup: nothing is taken back'); fs.renameSync(backups + '-away', backups);
  d = deploy('--undo'); assert.match(d.out, /Taken back: 1/); assert.ok(!inApp().includes(A(2))); d = deploy('--undo'); assert.deepEqual(inApp(), start); assert.match(fs.readFileSync(path.join(ws, A(8) + '.json'), 'utf8'), /earlier/, 'the earlier file is back'); assert.match(deploy('--undo').out, /nothing to take back/);
  deploy();

  // ---- round 2 has a listening test of its own
  if (hasPy) {
    let r = py(); assert.equal(r.status, 3); assert.match(r.stdout, /its own test comes when there are 10/);
    ids.slice(0, 13).forEach((id) => put(path.join(home, '_first', id, 'report.txt'), 'x')); put(path.join(home, A(3), 'lines.json'), file(A(3))); put(path.join(home, A(4), 'lines.json'), file(A(4)));
    r = py(); assert.equal(r.status, 0, r.stdout); const t2 = T()[1]; assert.deepEqual([t2.test, t2.group], ['K2', 'voice']); assert.ok(t2.picks.every((id) => !t1.picks.includes(id)), 'others than the first ten');
    d = deploy('--answers', code(t2, t2.picks.map(() => 'N'))); assert.equal(d.code, 2);
    if (t2.picks.length >= 6) { d = deploy('--answers', code(t2, [])); assert.equal(d.code, 0, d.out); assert.ok(inApp().includes(A(6))); }
    else { const t = T(); t[1].picks = [A(1), A(2), A(3), A(4), A(6), A(10)]; fs.writeFileSync(testsFile, JSON.stringify(t)); assert.ok(!inApp().includes(A(6))); d = deploy('--answers', code(t[1], ['W'])); assert.equal(d.code, 0, d.out); assert.ok(inApp().includes(A(6))); assert.ok(!inApp().includes(A(1)), 'wrong: taken out again'); }
  }
  assert.ok(!inApp().includes(A(5)) && !inApp().includes(OWN(4)) && !inApp().includes(A(20)));
  console.log('listening test and deploy of grade A: all checks passed');
} finally { fs.rmSync(root, { recursive: true, force: true }); }
