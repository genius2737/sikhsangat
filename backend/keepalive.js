// Starts the server and starts it again whenever it stops or stops answering (H36), so a crash never leaves nothing
// listening. For a computer without Docker, whose compose file has "restart: unless-stopped" for this:
//   node keepalive.js        in place of   node server.js     (the same environment settings)
// It waits 1 second before the first new start, then 2, 4... up to 30, and begins at 1 again after a quiet minute.
// Every 15 seconds it asks /api/version; four times in a row without an answer means the server hangs: it is ended and
// started again. While it is still starting (a slow disk needs a minute) it has 5 minutes. Ctrl+C or a stop signal ends both. Tested by guard.test.js.
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

function keep(script, { args = [], env = process.env, port = Number(env.PORT || 4000), log = (m) => console.log(m), firstMs = 1000, maxMs = 30_000, quietMs = 60_000, checkMs = 15_000, answerMs = 10_000, misses = 4, startMs = 300_000 } = {}) {
  let child = null, stopped = false, wait = firstMs, missed = 0, again = null, starts = 0, up = false, since = 0;
  const start = () => {
    const began = since = Date.now(); starts++; missed = 0; up = false;
    child = spawn(process.execPath, [script, ...args], { cwd: path.dirname(script), env: { ...env, SANGAT_KEPT: '1' }, stdio: ['ignore', 'inherit', 'inherit'] });
    let ended = false;
    const gone = (why) => {
      if (ended) return; ended = true; child = null;
      if (stopped) return;
      if (Date.now() - began >= quietMs) wait = firstMs;
      log(`[keepalive] the server stopped (${why}); starting it again in ${wait / 1000} s`);
      again = setTimeout(start, wait); wait = Math.min(maxMs, wait * 2);
    };
    child.on('exit', (code, signal) => gone(signal || `code ${code}`));
    child.on('error', (e) => gone(e.code || e.message));
  };
  const check = setInterval(() => {
    const c = child; if (!c) return;
    const miss = () => { if (child !== c || (!up && Date.now() - since < startMs)) return; if (++missed >= misses) { log('[keepalive] the server does not answer; ending it'); missed = 0; c.kill('SIGKILL'); } };
    const req = http.get({ host: '127.0.0.1', port, path: '/api/version', timeout: answerMs }, (res) => { res.resume(); if (child === c) { missed = 0; up = true; } });
    req.on('timeout', () => req.destroy(new Error('timeout'))); req.on('error', miss);
  }, checkMs);
  start();
  return { stop() { stopped = true; clearInterval(check); clearTimeout(again); if (child) child.kill(); }, starts: () => starts, pid: () => child && child.pid };
}

if (require.main === module) {
  const k = keep(path.join(__dirname, 'server.js'));
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { k.stop(); setTimeout(() => process.exit(0), 500); });
}
module.exports = { keep };
