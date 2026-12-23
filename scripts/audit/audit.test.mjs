// Offline audit checks (22 Dec 2026): links go to screens that exist, every feat_ switch is registered with the same
// default on the server and in the app, a link shown behind a switch opens a screen that checks it, and no card ends a
// screen without a way on. Run: npm run test:audit (also part of `cd backend && npm test`).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBadRoutes, matchesRoute, routePatterns } from './routes.mjs';
import { auditSwitches } from './switches.mjs';
import { GATES, linksFlag, screenFile, ungatedLinks } from './gates.mjs';
import { deadEnds, scanText } from './deadends.mjs';
import { tableProblems } from './translations.mjs';
import { WAY_TEXT, wayText } from '../../src/page/wayOnText.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
let n = 0;
const test = (name, fn) => { fn(); n++; };

test('route patterns: groups and index files are dropped, dynamic parts match anything', () => {
  const pats = routePatterns();
  assert.ok(pats.includes('/'));
  assert.ok(pats.includes('/simran'), '(tabs)/simran is /simran');
  assert.ok(pats.includes('/bani/[id]'));
  assert.ok(pats.includes('/library'), 'library/index is /library');
  assert.ok(matchesRoute('/bani/5', pats));
  assert.ok(!matchesRoute('/bani', pats));
  assert.ok(!matchesRoute('/no-such-screen', pats));
});

test('every route written in app/ and src/ is a screen', () => {
  const bad = findBadRoutes();
  assert.deepEqual(bad, [], 'links to screens that do not exist:\n' + bad.map((b) => `${b.file}:${b.line} ${b.target}`).join('\n'));
});

test('every feat_ switch is registered, and the server and the app agree on its default', () => {
  const r = auditSwitches();
  assert.ok(r.server.size > 100 && r.app.size > 100);
  assert.deepEqual(r.issues, [], r.issues.map((i) => `${i.kind} ${i.key} ${i.where || i.detail}`).join('\n'));
  // The four MVP features are on by default everywhere.
  for (const k of ['feat_hukamnama', 'feat_nitnem', 'feat_simran', 'feat_sakhis']) {
    assert.equal(r.server.get(k), 'on', k);
    assert.equal(r.app.get(k), 'on', k);
  }
  // The Calendar waits for checked dates (AUDIT-FOLLOWUP M12): off on both sides.
  assert.equal(r.server.get('feat_calendar'), 'off');
  assert.equal(r.app.get('feat_calendar'), 'off');
});

test('the gate components check the switch the audit says they do', () => {
  for (const [name, g] of Object.entries(GATES)) {
    const s = fs.readFileSync(path.join(ROOT, g.file), 'utf8');
    assert.ok(s.includes(name), `${name} is in ${g.file}`);
    assert.ok(s.includes(`on('${g.flag}')`), `${g.file} checks ${g.flag}`);
  }
  assert.equal(linksFlag('katha_links'), 'katha');
  assert.equal(linksFlag('history_links'), 'history');
  assert.equal(linksFlag('nope'), null);
  assert.ok(screenFile('/calendar').endsWith('calendar.tsx'));
  assert.equal(screenFile('/no-such-screen'), null);
});

test('a tile or link shown behind a switch opens a screen that checks that switch', () => {
  const bad = ungatedLinks();
  assert.deepEqual(bad, [], bad.map((b) => `${b.route} (${b.screen}) checks none of ${b.flags.join(', ')}: ${b.where}`).join('\n'));
  // The screens this audit put behind their switch.
  const gated = { 'app/calendar.tsx': 'calendar', 'app/sggs.tsx': 'sggs', 'app/hukamnama.tsx': 'hukamnama', 'app/sakhis.tsx': 'sakhis', 'app/sakhi/[id].tsx': 'sakhis',
    'app/gurus.tsx': 'gurus', 'app/guru/[id].tsx': 'gurus', 'app/gurdwaras.tsx': 'gurdwaras', 'app/names.tsx': 'names',
    'app/(tabs)/listen.tsx': 'listen', 'app/(tabs)/simran.tsx': 'simran', 'app/(tabs)/nitnem.tsx': 'nitnem' };
  for (const [f, flag] of Object.entries(gated)) {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.match(s, new RegExp(`export default function \\w+\\(\\) \\{\\n  return <FeatureGate flag="${flag}" `), `${f} is behind feat_${flag}`);
  }
});

test('dead-end scan: a switched-off or bad-link card needs a button', () => {
  assert.equal(scanText('  if (!on(\'x\')) return <Screen><StateNote art={A} body={T.off} /></Screen>;').length, 1);
  assert.equal(scanText('<StateNote art={A} body="Radio is not switched on." />').length, 1);
  assert.equal(scanText('<StateNote art={A} body={L.badLink} />').length, 1);
  assert.equal(scanText('<Screen><H>x</H><P muted>This feature is not switched on.</P></Screen>').length, 1);
  assert.equal(scanText('<StateNote art={A} body={T.off}><HomeButton /></StateNote>').length, 0);
  assert.equal(scanText('<StateNote body="Not available." action="All shabads" onAction={go} />').length, 0);
  assert.equal(scanText('<StateNote art={A} body="Nothing matches." />').length, 0, 'an empty search is not a dead end');
  assert.equal(scanText('// <StateNote body={T.off} />').length, 0);
  // A bare "switched off" sentence in a Text, with no card and no button (Settings > background affirmations, 23 Dec 2026).
  assert.equal(scanText('{!enabled ? <Text style={s}>{L(TEXT.off)}</Text> : (').length, 1);
  assert.equal(scanText('<Screen><Text accessibilityRole="text" style={s}>{L(V.off)}</Text></Screen>').length, 1);
  assert.equal(scanText('<Text style={s}>{L(TEXT.off)}</Text><HomeButton />').length, 0);
  const d = deadEnds();
  assert.deepEqual(d, [], d.map((x) => `${x.file}:${x.line} ${x.card}`).join('\n'));
});

test('way-on words: three languages, English fallback', () => {
  const GURMUKHI = /[਀-੿]/, DEVA = /[ऀ-ॿ]/;
  for (const [k, v] of Object.entries(WAY_TEXT)) {
    assert.ok(v.en && GURMUKHI.test(v.pa) && DEVA.test(v.hi), k);
  }
  assert.equal(wayText('home', 'en'), 'Go to Home');
  assert.equal(wayText('home', 'pa'), WAY_TEXT.home.pa);
  assert.equal(wayText('off', 'hi'), WAY_TEXT.off.hi);
  assert.equal(wayText('home', 'fr'), 'Go to Home');
});

test('translation scanner: finds a missing or English line and passes a whole one', () => {
  const p = tableProblems([
    { file: 'a', line: 1, key: 'x', en: 'Read', pa: 'ਪੜ੍ਹੋ', hi: 'पढ़ें' },
    { file: 'a', line: 2, key: 'y', en: 'Clear', pa: 'Clear', hi: 'साफ़' },
    { file: 'a', line: 3, key: 'z', en: 'Go', pa: 'ਜਾਓ', hi: null },
  ]);
  assert.deepEqual(p.map((x) => [x.line, x.why]), [[2, ['Punjabi is still English']], [3, ['Hindi missing']]]);
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'NATIVE-READER-LIST.md')), 'docs/NATIVE-READER-LIST.md is written');
});

console.log(`audit: ${n} checks ok`);
