// The Privacy policy page (critique C6): the words, the owner's missing details, the links to it, and the few facts in it
// that a change elsewhere could make untrue. Run: npm run test:privacy
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { missingOwnerDetails, OWNER_DETAILS, policy, policyIntro } from './policy.ts';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const all = () => true, none = () => false;
const words = (sections, intro = []) => [...intro, ...sections.flatMap((s) => [s.title, ...s.paras, ...(s.points ?? []), ...(s.after ?? [])])].join('\n');
const FULL = { publishedOn: '2 January 2027', owner: 'Example Owner', email: 'owner@example.org', postal: '1 Example Road', website: 'https://example.org', answerDays: '30', serverLogs: 'The hosting company keeps access logs for 7 days.' };

test('details the owner has not given: listed in one place, never shown, never a bracket or a gap', () => {
  assert.deepEqual(missingOwnerDetails(), Object.keys(OWNER_DETAILS).filter((k) => !OWNER_DETAILS[k]));
  const empty = Object.fromEntries(Object.keys(OWNER_DETAILS).map((k) => [k, '']));
  for (const on of [all, none]) for (const server of [true, false]) {
    const text = words(policy(on, server, empty), policyIntro(empty));
    assert.doesNotMatch(text, /[[\]{}]|undefined|null|false| {2}|write to\b|\bTODO\b| \.|draft/i);
    assert.ok(!policy(on, server, empty).some((s) => s.id === 'contact'), 'no Contact heading with nothing under it');
  }
  assert.doesNotMatch(policyIntro(empty).join(' '), /Last updated|made by/);
});
test('the same details, once given, are shown', () => {
  const text = words(policy(all, true, FULL), policyIntro(FULL));
  for (const v of ['2 January 2027', 'Example Owner', 'write to owner@example.org', '1 Example Road', 'https://example.org', 'within 30 days', 'access logs for 7 days']) assert.ok(text.includes(v), v);
});
test('a feature that is off, or needs a server this build has not got, is not described', () => {
  const ids = (on, server) => policy(on, server).map((s) => s.id);
  assert.deepEqual(ids(none, true), ['short', 'device', 'sources', 'reminders', 'permissions', 'children', 'security', 'choices', 'changes']);
  for (const id of ['kirat', 'account', 'points', 'feedback', 'ask', 'news', 'tv', 'recorder', 'playback', 'gurdwaras']) {
    assert.ok(ids(all, true).includes(id), id);
    if (id !== 'gurdwaras') assert.ok(!ids(all, false).includes(id), `${id} needs the server`);
  }
  assert.match(words(policy((f) => f !== 'kirat', true)), /does not ask for your name/);
  assert.match(words(policy(all, true)), /contact details only if you choose to post on Kirat/, 'Kirat is on by default and asks for a phone number or email');
});
test('the facts it states are still what the code does', () => {
  const text = words(policy(all, true));
  const kirat = read('backend/kirat.js');
  assert.match(kirat, /const JOB_DAYS = 45;/); assert.match(kirat, /const KEEP_AFTER_DAYS = 30;/);
  assert.match(text, /end 45 days after approval/); assert.match(text, /deleted 30 days later/);
  assert.match(read('backend/tvsync.js'), /const KEEP_DAYS = 30;/);
  assert.match(read('src/gurdwaras/logic.ts'), /OVERPASS = \['https:\/\/overpass-api\.de\/api\/interpreter', 'https:\/\/overpass\.private\.coffee\/api\/interpreter'\]/);
  assert.match(read('src/gurdwaras/logic.ts'), /roundCoord = \(n: number\) => Math\.round\(n \* 1000\) \/ 1000/);
  assert.match(read('plugins/withRadioNetwork.js'), /<base-config cleartextTrafficPermitted="false">/);
  const deps = Object.keys(JSON.parse(read('package.json')).dependencies).join(' ');
  assert.doesNotMatch(deps, /analytics|sentry|bugsnag|crashlytics|firebase|admob|ads\b|segment|amplitude|mixpanel|facebook|appsflyer/i, 'no advertising, analytics or crash package');
  // The reason the phone shows when Kirat or the family tree asks for photos must not say every photo stays on the phone.
  const photos = JSON.parse(read('app.json')).expo.plugins.find((p) => p[0] === 'expo-image-picker')[1].photosPermission;
  assert.match(photos, /Kirat/); assert.doesNotMatch(photos, /^[^.]*\. The photo stays on this phone\.$/);
});
test('every file named under "Checked in" is there', () => {
  const src = read('src/privacy/policy.ts');
  const paths = new Set([...src.matchAll(/\b((?:src|app|backend|plugins)\/[\w./-]+\.(?:tsx?|js))\b/g)].map((m) => m[1]));
  assert.ok(paths.size > 25, String(paths.size));
  for (const p of paths) assert.ok(existsSync(new URL(p, root)), p);
});
test('linked from Settings, Save my progress online and Credits, with a name in the top bar', () => {
  for (const f of ['app/settings.tsx', 'app/account.tsx', 'app/credits.tsx']) assert.match(read(f), /['"]\/privacy['"]/, f);
  assert.match(read('app/_layout.tsx'), /name="privacy" options=\{\{ title: tr\('Privacy policy'\) \}\}/);
  assert.match(read('src/privacy/policy.ts'), /DRAFT FOR THE OWNER'S APPROVAL/, 'the source says it is a draft');
  assert.match(read('app/privacy.tsx'), /DRAFT that the owner has not approved yet/);
});
console.log(`${n} privacy policy tests passed`);
