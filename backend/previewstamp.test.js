// node backend/previewstamp.test.js: the "Built ..., commit ..." line at the foot of the preview app and dashboard
// (feat_preview_stamp, off by default). Sent only when the switch is on AND the server was given PREVIEW_BUILD_INFO,
// which only the preview scripts set.
const assert = require('assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { pickPort } = require('./testport');

const STAMP = 'Built 08-Dec 04:30, commit abc1234';

async function stampFor(config, env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-stamp-'));
  if (config) fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify(config));
  const port = pickPort(4300, 500);
  const clean = { ...process.env };
  delete clean.PREVIEW_BUILD_INFO;
  const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    env: { ...clean, ...env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: 'test-only-stamp', HUKAMNAMA_SCHEDULER: 'off' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  child.stdout.on('data', (d) => { logs += d; });
  child.stderr.on('data', (d) => { logs += d; });
  let exited = null;
  child.once('exit', (code) => { exited = code; });
  try {
    // Wait up to 60 s, as backend/test.js does: the server answers in under 1 s on an idle PC but took over 10 s
    // while other test runs shared the machine. Stop at once if it exits, and say why with its own output.
    for (const t0 = Date.now(); exited === null && Date.now() - t0 < 60000;) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/api/content`);
        if (r.ok) return (await r.json()).config.preview_build;
      } catch {}
      await new Promise((done) => setTimeout(done, 200));
    }
    throw new Error(`the server on port ${port} never answered (${exited === null ? 'still starting after 60 s' : 'it exited with code ' + exited}). Its output:\n${logs}`);
  } finally {
    if (exited === null) {
      const gone = new Promise((done) => child.once('exit', done));
      child.kill();
      await gone;
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

(async () => {
  assert.equal(await stampFor(null, { PREVIEW_BUILD_INFO: STAMP }), undefined, 'switch is off by default');
  console.log('ok  : off by default, even with the build line set');
  assert.equal(await stampFor({ feat_preview_stamp: 'on' }, {}), undefined);
  console.log('ok  : switch on in a normal server (no PREVIEW_BUILD_INFO): nothing');
  assert.equal(await stampFor({ feat_preview_stamp: 'on' }, { PREVIEW_BUILD_INFO: STAMP }), STAMP);
  console.log('ok  : preview server with the switch on sends the build line');
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.match(read('src/content.tsx'), /feat_preview_stamp: 'off'/);
  assert.match(read('app/_layout.tsx'), /<PreviewStamp \/>/);
  assert.match(read('src/PreviewStamp.tsx'), /preview_build/);
  assert.match(read('backend/admin.html'), /preview_build/);
  console.log('ok  : the app and the dashboard show it');
})().catch((e) => { console.error(e); process.exit(1); });
