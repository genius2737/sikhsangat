// Picks a random local port for a test server, never one that browsers and Node's fetch refuse to connect to
// (the "bad ports" list: 4045, 4190, 5060, 5061, 6000, 6566, 6665-6669, 6679, 6697). A test that drew one of those
// failed now and then with a network error that had nothing to do with the code under test.
// It also skips a port something is already listening on (a server an earlier test has only just killed, or one
// of the other tests' servers in the same range), and one this process has already handed out: otherwise the new
// server cannot start and the test talks to nothing, or to the wrong server.
'use strict';
const { spawnSync } = require('child_process');
const BAD = new Set([4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697]);
const given = new Set();
const PROBE = "const s=require('net').createServer();s.once('error',()=>process.exit(1));s.listen(+process.argv[1],()=>s.close(()=>process.exit(0)));";
function isFree(p) {
  const r = spawnSync(process.execPath, ['-e', PROBE, String(p)], { stdio: 'ignore', timeout: 5000 });
  return r.status === 0;
}
function pickPort(base, span) {
  for (let tries = 0; ; tries++) {
    const p = base + Math.floor(Math.random() * span);
    if (BAD.has(p) || given.has(p)) { if (tries > span * 4) given.clear(); continue; }
    if (tries < span * 4 && !isFree(p)) continue;
    given.add(p);
    return p;
  }
}
module.exports = { pickPort, BAD };
