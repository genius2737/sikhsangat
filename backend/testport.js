// Picks a random local port for a test server, never one that browsers and Node's fetch refuse to connect to
// (the "bad ports" list: 4045, 4190, 5060, 5061, 6000, 6566, 6665-6669, 6679, 6697). A test that drew one of those
// failed now and then with a network error that had nothing to do with the code under test.
'use strict';
const BAD = new Set([4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697]);
function pickPort(base, span) {
  for (;;) {
    const p = base + Math.floor(Math.random() * span);
    if (!BAD.has(p)) return p;
  }
}
module.exports = { pickPort, BAD };
