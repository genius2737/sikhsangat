#!/usr/bin/env node
// Runs the CI test suites one by one, never stopping at the first failure, and sorts failures against
// scripts/ci/known-failing.json (the one skip list).
//
//   node scripts/ci/run-checks.mjs web       # the headless-browser journey suites (needs Playwright; see below)
//   node scripts/ci/run-checks.mjs backend   # every line of the list in backend/run-tests.js, one at a time
//
// Logs go to CI_OUT (default <repo>/ci-out, git-ignored); SHOT_DIR (CI_OUT/screenshots) gets screenshots of failed
// journeys. Exit code 1 only when a failure is NOT in the skip list. No secrets are read or written.
import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { backendSuites, classify, parseFailures } from './checks.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = resolve(process.env.CI_OUT || join(ROOT, 'ci-out'));
const SHOTS = join(OUT, 'screenshots');
// smoke-web builds the app and opens every route, so it gets longer than the journey suites.
const limitMs = (name) => Number(process.env.CI_SUITE_MINUTES || (name === 'smoke-web' ? 30 : 12)) * 60000;
const known = JSON.parse(readFileSync(join(ROOT, 'scripts', 'ci', 'known-failing.json'), 'utf8')).knownFailing;

// smoke goes first: it installs Playwright and Chromium into SMOKE_DIR (outside the repo) for the others.
const WEB = ['smoke-web', 'journeys-web', 'flaky-web', 'points-web', 'professionals-web', 'links-web', 'review-news-web', 'onboarding-web', 'social-login-web', 'louder-web', 'player-web',
  'path-pane-web', 'offline-web', 'sikhnet-play-web', 'inapp-player-web', 'reminders-web', 'bg-voice-web', 'affirm-everywhere-web', 'inpage-play-web',
  'app-words-web', 'gurdwaras-web', 'alerts-web'];

function suites(mode) {
  if (mode === 'web') {
    return WEB.map((n) => {
      const file = n === 'smoke-web' ? 'smoke-web.mjs' : `${n}.test.mjs`;
      return { name: n, cmd: process.execPath, args: [join('scripts', file)], cwd: ROOT };
    });
  }
  if (mode === 'backend') {
    const { COMMANDS } = createRequire(import.meta.url)('../../backend/run-tests.js');
    return backendSuites(COMMANDS).map((x) => ({ ...x, cmd: process.execPath, cwd: join(ROOT, 'backend') }));
  }
  console.error('usage: run-checks.mjs web|backend'); process.exit(2);
}

function run(s) {
  return new Promise((done) => {
    let out = '';
    const p = spawn(s.cmd, s.args, { cwd: s.cwd, env: { ...process.env, SHOT_DIR: SHOTS, PLAYER_SKIP_BUILD: '1' } });
    const timer = setTimeout(() => { out += `\nTIMEOUT: stopped after ${limitMs(s.name) / 60000} minutes\n`; p.kill(); }, limitMs(s.name));
    const take = (d) => { out += d; process.stdout.write(d); };
    p.stdout.on('data', take); p.stderr.on('data', take);
    p.on('close', (code) => { clearTimeout(timer); done({ code: code === null ? 1 : code, out }); });
    p.on('error', (e) => { clearTimeout(timer); done({ code: 1, out: out + String(e) }); });
  });
}

const mode = process.argv[2];
mkdirSync(SHOTS, { recursive: true });
const rows = [];
for (const s of suites(mode)) {
  console.log(`\n===== ${s.name} =====`);
  const t0 = Date.now();
  const r = await run(s);
  writeFileSync(join(OUT, `${s.name.replace(/[\\/]/g, '_')}.log`), r.out);
  rows.push({ name: s.name, secs: Math.round((Date.now() - t0) / 1000), ...classify(s.name, r.code, parseFailures(r.out), known) });
}

const lines = [`| Suite | Result | Seconds | Detail |`, `|---|---|---|---|`];
for (const r of rows) {
  const detail = [
    ...r.newFailures.map((n) => `NEW FAILURE: ${n}`),
    ...r.knownHit.map((k) => `known: ${k.name} (${k.reason})`),
    ...r.stale.map((c) => `STALE skip-list entry passes now, delete it: ${c}`),
  ].join('<br>');
  lines.push(`| ${r.name} | ${r.status.toUpperCase()} | ${r.secs} | ${detail} |`);
}
const table = lines.join('\n');
console.log(`\n${table}\n`);
writeFileSync(join(OUT, 'summary.md'), table + '\n');
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${mode} checks\n${table}\n`);
const bad = rows.filter((r) => r.status === 'fail');
console.log(bad.length ? `FAILED: ${bad.map((r) => r.name).join(', ')}` : 'No failures outside the skip list.');
process.exit(bad.length ? 1 : 0);
