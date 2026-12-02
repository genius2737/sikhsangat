// Tests for scripts/workflow/workflow.ps1 (Windows PowerShell 5.1) on a made-up manifest: a passing item, one that
// fails once then passes (bounded retry), one that always fails, a skipped one, a slow one; stop and resume; a run
// killed half way and resumed; a second copy refused; the report. Run: npm run test:workflow
// The items are this file in --helper mode, so nothing outside a temp folder is touched.
const assert = require('assert/strict');
const { spawn, spawnSync, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

if (process.argv[2] === '--helper') {
  const [, , , kind, file] = process.argv;
  if (kind === 'ok') { console.log('fine'); process.exit(0); }
  if (kind === 'fail') { console.error('broken on purpose'); process.exit(3); }
  if (kind === 'flaky') {
    const n = fs.existsSync(file) ? Number(fs.readFileSync(file, 'utf8')) : 0;
    fs.writeFileSync(file, String(n + 1));
    if (n === 0) { console.error('first try fails'); process.exit(4); }
    console.log('second try passes'); process.exit(0);
  }
  if (kind === 'slow') { setTimeout(() => { fs.appendFileSync(file, 'x'); process.exit(0); }, 4000); return; }
  if (kind === 'json') { process.stdout.write(JSON.stringify({ result: 'passes structural check' })); process.exit(0); }
  if (kind === 'jsonfail') { process.stdout.write(JSON.stringify({ result: 'fails' })); process.exit(0); }
}

if (process.platform !== 'win32') { console.log('workflow tests need Windows PowerShell; skipped'); process.exit(0); }
const PS1 = path.join(__dirname, 'workflow.ps1');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'workflow-test-'));
const state = path.join(dir, 'state');
const me = `node "${__filename}" --helper`;
const f = (n) => path.join(dir, n);
const manifest = (items) => { const p = f('manifest.json'); fs.writeFileSync(p, JSON.stringify({ builtAt: 'test', items })); return p; };
const items = [
  { id: 'check:ok', title: 'passes', cmd: `${me} ok`, timeoutSec: 60 },
  { id: 'check:flaky', title: 'fails once', cmd: `${me} flaky "${f('flaky.txt')}"`, timeoutSec: 60 },
  { id: 'check:broken', title: 'always fails', cmd: `${me} fail`, timeoutSec: 60 },
  { id: 'track:none', title: 'no timing', cmd: '', skip: 'no timing file' },
  { id: 'track:json', title: 'json outcome', cmd: `${me} json`, timeoutSec: 60, outcome: 'json.result' },
  { id: 'check:slow1', title: 'slow', cmd: `${me} slow "${f('slow.txt')}"`, timeoutSec: 60 },
  { id: 'check:slow2', title: 'slow', cmd: `${me} slow "${f('slow.txt')}"`, timeoutSec: 60 },
];
const ps = (args, opts = {}) => spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-StateDir', state, ...args], { encoding: 'utf8', timeout: 180000, ...opts });
const readState = () => JSON.parse(fs.readFileSync(path.join(state, 'state.json'), 'utf8').replace(/^﻿/, ''));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log(`ok  : ${name}`); };

(async () => {
  const m = manifest(items);

  await test('a run with -Limit stops after that many items and saves a checkpoint', () => {
    const r = ps(['-Manifest', m, '-MaxRetries', '1', '-Limit', '2']);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const s = readState();
    assert.equal(s.items['check:ok'].status, 'done');
    assert.equal(s.items['check:flaky'].status, 'done');
    assert.equal(s.items['check:flaky'].attempts, 2, 'flaky item should pass on its second try');
    assert.equal(s.items['check:broken'].status, 'pending');
  });

  await test('resume goes on from the checkpoint; done items are not run again; retries are bounded', () => {
    const r = ps(['-Manifest', m, '-MaxRetries', '1', '-Only', 'check:', '-Limit', '1']);
    assert.equal(r.status, 1, 'a failed item makes the exit code 1');
    const s = readState();
    assert.equal(fs.readFileSync(f('flaky.txt'), 'utf8'), '2', 'the flaky item ran again');
    assert.equal(s.items['check:broken'].status, 'failed');
    assert.equal(s.items['check:broken'].attempts, 2, '1 try + 1 retry');
    assert.match(s.items['check:broken'].lastError, /exit 3: .*broken on purpose/);
    assert.ok(fs.existsSync(path.join(state, 'out', 'check_broken.err.txt')), 'the output is kept');
  });

  await test('stop asked while running: the current item finishes, the next does not start; resume finishes the rest', async () => {
    const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-StateDir', state, '-Manifest', m, '-MaxRetries', '0'], { stdio: 'ignore' });
    const gone = new Promise((r) => child.on('exit', r));
    for (let i = 0; i < 60 && !(fs.existsSync(path.join(state, 'state.json')) && readState().current === 'check:slow1'); i++) await sleep(250);
    assert.equal(readState().current, 'check:slow1');
    const r = ps(['-Action', 'Stop']);
    assert.match(r.stdout, /Stop asked/);
    await gone;
    let s = readState();
    assert.equal(s.items['check:slow1'].status, 'done');
    assert.equal(s.items['check:slow2'].status, 'pending');
    assert.equal(s.items['track:none'].status, 'skipped');
    assert.equal(s.items['track:none'].reason, 'no timing file');
    assert.equal(s.items['track:json'].outcome, 'passes structural check');
    ps(['-Manifest', m, '-MaxRetries', '0']);
    s = readState();
    assert.equal(s.items['check:slow2'].status, 'done');
    assert.equal(fs.readFileSync(f('slow.txt'), 'utf8'), 'xx', 'each slow item ran once');
  });

  await test('the report counts every state, names the failure and the skip reason', () => {
    const r = ps(['-Action', 'Report']);
    assert.match(r.stdout, /done 5, failed 1, skipped 1, pending 0/);
    const rep = fs.readFileSync(path.join(state, 'report.md'), 'utf8');
    assert.match(rep, /\| failed \| 1 \|/);
    assert.match(rep, /`check:broken` after 2 tries: exit 3: broken on purpose/);
    assert.match(rep, /\| no timing file \| 1 \|/);
    assert.match(rep, /\| passes structural check \| 1 \|/);
    assert.match(rep, /Exit: some items failed/);
  });

  await test('a run killed half way: its lock is stale and the interrupted item runs again on resume', async () => {
    ps(['-Action', 'Reset']);
    fs.rmSync(f('slow.txt'), { force: true });
    const m2 = manifest([items[5], items[0]]);
    const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-StateDir', state, '-Manifest', m2], { stdio: 'ignore' });
    for (let i = 0; i < 60 && !(fs.existsSync(path.join(state, 'state.json')) && readState().current === 'check:slow1'); i++) await sleep(250);
    execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    await sleep(500);
    assert.equal(readState().items['check:slow1'].status, 'running', 'killed while running');
    assert.ok(fs.existsSync(path.join(state, 'workflow.lock')), 'the lock is left behind');
    const r = ps(['-Manifest', m2]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(fs.readFileSync(path.join(state, 'workflow.log'), 'utf8'), /is stale/);
    assert.match(fs.readFileSync(path.join(state, 'workflow.log'), 'utf8'), /Resuming check:slow1 \(it was interrupted, 1 of 3\)/);
    const s = readState();
    assert.equal(s.items['check:slow1'].status, 'done');
    assert.equal(s.items['check:slow1'].attempts, 1, 'the interrupted try is not counted');
    assert.ok(!fs.existsSync(path.join(state, 'workflow.lock')), 'the lock is removed at the end');
  });

  await test('killed on its last try (-MaxRetries 0): resume still runs it, never leaves it pending', async () => {
    ps(['-Action', 'Reset']);
    fs.rmSync(f('slow.txt'), { force: true });
    const m4 = manifest([items[5]]);
    const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-StateDir', state, '-Manifest', m4, '-MaxRetries', '0'], { stdio: 'ignore' });
    for (let i = 0; i < 60 && !(fs.existsSync(path.join(state, 'state.json')) && readState().current === 'check:slow1'); i++) await sleep(250);
    execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    await sleep(500);
    const r = ps(['-Manifest', m4, '-MaxRetries', '0']);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(readState().items['check:slow1'].status, 'done');
  });

  await test('an item that keeps breaking the run is failed after -MaxInterrupts cut-off tries, not tried for ever', async () => {
    ps(['-Action', 'Reset']);
    fs.rmSync(f('slow.txt'), { force: true });
    const m6 = manifest([items[5]]);
    const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-StateDir', state, '-Manifest', m6], { stdio: 'ignore' });
    for (let i = 0; i < 60 && !(fs.existsSync(path.join(state, 'state.json')) && readState().current === 'check:slow1'); i++) await sleep(250);
    execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    await sleep(500);
    const r = ps(['-Manifest', m6, '-MaxInterrupts', '1']);
    assert.equal(r.status, 1, 'exit 1: an item failed');
    const s = readState().items['check:slow1'];
    assert.equal(s.status, 'failed');
    assert.equal(s.interrupts, 1);
    assert.match(s.lastError, /interrupted 1 times/);
  });

  await test('a check whose result is "fails" is a failed item, in the report and the exit code', () => {
    ps(['-Action', 'Reset']);
    const m5 = manifest([items[0], { id: 'track:bad', title: 'timing fails', cmd: `${me} jsonfail`, timeoutSec: 60, outcome: 'json.result' }]);
    const r = ps(['-Manifest', m5]);
    assert.equal(r.status, 1, 'exit 1 when a check fails');
    const s = readState();
    assert.equal(s.items['track:bad'].status, 'failed');
    assert.equal(s.items['track:bad'].attempts, 1, 'not retried: the answer would be the same');
    assert.match(s.items['track:bad'].lastError, /check result: fails/);
    assert.match(fs.readFileSync(path.join(state, 'report.md'), 'utf8'), /Exit: some items failed/);
  });

  await test('a broken manifest stops the run with exit 2, not 1', () => {
    ps(['-Action', 'Reset']);
    const bad = f('bad.json');
    fs.writeFileSync(bad, '{ not json');
    const r = ps(['-Manifest', bad]);
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(fs.readFileSync(path.join(state, 'workflow.log'), 'utf8'), /Run stopped by an error/);
    assert.ok(!fs.existsSync(path.join(state, 'workflow.lock')), 'the lock is removed');
  });

  await test('a second copy on the same state is refused while the first runs', async () => {
    ps(['-Action', 'Reset']);
    const m3 = manifest([items[5]]);
    const child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS1, '-StateDir', state, '-Manifest', m3], { stdio: 'ignore' });
    const gone = new Promise((r) => child.on('exit', r));
    for (let i = 0; i < 60 && !fs.existsSync(path.join(state, 'workflow.lock')); i++) await sleep(250);
    const r = ps(['-Manifest', m3]);
    assert.equal(r.status, 3);
    assert.match(r.stdout, /Already running/);
    await gone;
  });

  await test('no credentials in anything it wrote', () => {
    for (const file of fs.readdirSync(state)) {
      const p = path.join(state, file);
      if (fs.statSync(p).isFile()) assert.doesNotMatch(fs.readFileSync(p, 'utf8'), /password|token|secret/i, file);
    }
  });

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\n${n} workflow tests passed`);
})().catch((e) => { console.error(`FAIL: ${e.message}`); console.error(`state kept in ${dir}`); process.exit(1); });
