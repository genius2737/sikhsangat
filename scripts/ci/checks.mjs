// Pure helpers for scripts/ci/run-checks.mjs: read FAIL lines from a suite's output and sort failures into
// "expected" (listed in known-failing.json) and "new" (these turn CI red).

export function parseFailures(output) {
  return String(output).split(/\r?\n/).filter((l) => l.startsWith('FAIL:')).map((l) => l.slice(5).trim());
}

// known: entries of known-failing.json. Returns { status, newFailures, knownHit, stale }.
//   status: pass | known-failing | fail
export function classify(suite, exitCode, failNames, known) {
  const mine = known.filter((k) => k.suite === suite);
  const whole = mine.some((k) => k.check === '*');
  const matches = (name) => mine.find((k) => k.check !== '*' && name.includes(k.check));
  const knownHit = [];
  const newFailures = [];
  for (const n of failNames) { const k = matches(n); if (k) knownHit.push({ name: n, reason: k.reason }); else newFailures.push(n); }
  if (exitCode === 0) {
    return { status: 'pass', newFailures: [], knownHit: [], stale: mine.map((k) => k.check) };
  }
  if (whole) return { status: 'known-failing', newFailures: [], knownHit: [{ name: '(whole suite)', reason: mine.find((k) => k.check === '*').reason }], stale: [] };
  // A non-zero exit with no FAIL line is a crash or a timeout: never hide it.
  if (!failNames.length) return { status: 'fail', newFailures: ['(exited with code ' + exitCode + ' and no FAIL line: crash or timeout)'], knownHit: [], stale: [] };
  const stale = mine.filter((k) => !failNames.some((n) => n.includes(k.check))).map((k) => k.check);
  return { status: newFailures.length ? 'fail' : 'known-failing', newFailures, knownHit, stale };
}

// One suite per line of the backend's test list (backend/run-tests.js COMMANDS): { name: 'backend/<file>', args }.
export function backendSuites(commands) {
  return commands.map((c) => c.trim().split(/\s+/)).map((w) => {
    const file = w.filter((x) => !x.startsWith('--') && x !== 'node').pop();
    return { name: `backend/${file.replace(/^\.\.\//, '')}`, args: w.slice(1) };
  });
}
