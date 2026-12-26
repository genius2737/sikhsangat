// The Privacy policy page (critique C6): the words, the owner's missing details, the links to it, and the few facts in it
// that a change elsewhere could make untrue. Run: npm run test:privacy
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { missingOwnerDetails, OWNER_DETAILS, policy, policyIntro } from './policy.ts';
import { DRAFT_NOTE, POLICY_TEXT, policyLine } from './translations.ts';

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
  for (const id of ['kirat', 'professionals', 'account', 'points', 'feedback', 'ask', 'news', 'tv', 'recorder', 'playback', 'gurdwaras']) {
    assert.ok(ids(all, true).includes(id), id);
    if (id !== 'gurdwaras') assert.ok(!ids(all, false).includes(id), `${id} needs the server`);
  }
  assert.match(words(policy((f) => f !== 'kirat' && f !== 'professionals', true)), /does not ask for your name/);
  assert.match(words(policy(all, true)), /post on Kirat or list yourself in Professionals/, 'both are on by default and ask for a phone number');
  assert.match(words(policy((f) => f !== 'kirat', true)), /contact details only if you choose to list yourself in Professionals/);
  assert.match(words(policy(all, true)), /registration number are sent to our server/);
  assert.doesNotMatch(words(policy((f) => f !== 'professionals', true)), /Professionals/);
});
test('the facts it states are still what the code does', () => {
  const text = words(policy(all, true));
  const kirat = read('backend/kirat.js');
  assert.match(kirat, /const JOB_DAYS = 45;/); assert.match(kirat, /const KEEP_AFTER_DAYS = 30;/);
  assert.match(text, /end 45 days after approval/); assert.match(text, /deleted 30 days later/);
  assert.match(read('backend/tvsync.js'), /const KEEP_DAYS = 30;/);
  assert.match(read('src/gurdwaras/logic.ts'), /OVERPASS = \['https:\/\/overpass-api\.de\/api\/interpreter', 'https:\/\/overpass\.private\.coffee\/api\/interpreter'\]/);
  assert.match(read('src/gurdwaras/logic.ts'), /coarse = \(n: number\) => \{ const v = Math\.round\(n \* 100\) \/ 100;/);
  assert.match(read('src/gurdwaras/hooks.ts'), /lat: coarse\(pos\.coords\.latitude\)/, 'the person\'s own place, always about 1 km');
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
// ---------- Punjabi and Hindi (src/privacy/translations.ts) ----------
const LANGS = { pa: /[\u0A00-\u0A7F]/, hi: /[\u0900-\u097F]/ };
// Every page a person can meet: all features, none, each one alone and each one missing, with and without our server and
// the owner's details.
const FLAGS = [...new Set([...read('src/privacy/policy.ts').matchAll(/\bon(?:line)?\('(\w+)'\)/g)].map((m) => m[1]))];
const PAGES = [all, none, ...FLAGS.flatMap((f) => [(x) => x === f, (x) => x !== f])]
  .flatMap((on) => [true, false].flatMap((server) => [OWNER_DETAILS, FULL].map((d) => ({ on, server, d }))));
// FULL's hosting sentence is this test's own, so it has no Punjabi or Hindi: it stays as the owner typed it.
const OWN = Object.values(FULL);
// What must be the same in every language: numbers, web and mail addresses, and names in Latin letters.
const NAMES = ['BaniDB', 'SikhLive.com', 'SGPC', 'SikhNet', 'YouTube', 'SoundCloud', 'Spotify', 'Apple Music', 'Google', 'Apple', 'iCloud', 'OpenStreetMap', 'Anthropic', 'Claude', 'Android', 'https', 'timeout', 'IP', 'AI', 'Mozilla', 'Microsoft', 'Expo'];
const fixed = (s) => ({
  numbers: (s.match(/\d+/g) ?? []).sort(), links: (s.match(/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:de|coffee|org|com)\b/gi) ?? []).sort(),
  names: NAMES.map((n) => [n, s.split(new RegExp(`(?<![A-Za-z])${n.replace('.', '\\.')}(?![A-Za-z])`)).length - 1]).filter(([, c]) => c),
});
test('every sentence of the policy has its Punjabi and Hindi, and none is left over', () => {
  assert.ok(FLAGS.length > 15, FLAGS.join());
  const used = new Set();
  for (const { on, server, d } of PAGES) for (const lang of ['pa', 'hi']) {
    const en = policy(on, server, d), tr = policy(on, server, d, lang);
    for (const line of words(tr, policyIntro(d, lang)).split('\n')) {
      let left = line; for (const v of OWN) left = left.replaceAll(v, '');
      for (const name of NAMES.concat(['overpass-api.de', 'overpass.private.coffee', 'nominatim.openstreetmap.org']).sort((a, b) => b.length - a.length)) left = left.replaceAll(name, '');
      assert.doesNotMatch(left, /[A-Za-z]/, `${lang}: English letters left: ${line}`);
      if (left.trim()) assert.match(left, LANGS[lang], line);
      assert.doesNotMatch(line, /[{}[\]]|undefined|(?<!\u2022) {2}|\u0964\.|\.\u0964/, line);
    }
    assert.equal(en.length, tr.length);
  }
  const src = read('src/privacy/policy.ts').replace(/^\s*\/\/.*$/gm, '');
  for (const [en, v] of Object.entries(POLICY_TEXT)) {
    assert.ok(src.includes(en), `no such sentence in policy.ts any more: ${en}`);
    assert.match(v.pa, LANGS.pa, en); assert.doesNotMatch(v.pa, /[\u0900-\u0963\u0966-\u097F]/, `Hindi letters in the Punjabi: ${en}`);
    assert.match(v.hi, LANGS.hi, en); assert.doesNotMatch(v.hi, LANGS.pa, `Gurmukhi letters in the Hindi: ${en}`);
    used.add(v.pa).add(v.hi);
  }
  assert.ok(used.size > 150, String(used.size));
});
test('each section has the same parts in all three languages, with the same numbers, names, addresses and places for the owner', () => {
  for (const { on, server, d } of PAGES) for (const lang of ['pa', 'hi']) {
    const en = policy(on, server, d), tr = policy(on, server, d, lang);
    assert.deepEqual(tr.map((s) => s.id), en.map((s) => s.id));
    en.forEach((s, i) => {
      for (const part of ['paras', 'points', 'after']) {
        assert.equal(tr[i][part]?.length, s[part]?.length, `${lang} ${s.id} ${part}`);
        s[part]?.forEach((line, k) => assert.deepEqual(fixed(tr[i][part][k]), fixed(line), `${lang} ${s.id}: ${line}`));
      }
    });
    const [a, b] = [policyIntro(d), policyIntro(d, lang)];
    assert.equal(a.length, b.length); a.forEach((line, k) => assert.deepEqual(fixed(b[k]), fixed(line)));
  }
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  const stops = (s) => (s.match(/[.\u0964](?=\s|$)/g) ?? []).length;
  for (const [en, v] of Object.entries(POLICY_TEXT)) for (const lang of ['pa', 'hi']) {
    assert.equal(holes(v[lang]), holes(en), en);
    assert.equal(stops(v[lang]), stops(en), `${lang}: not the same number of sentences: ${en}`);
  }
  assert.equal(holes(Object.keys(POLICY_TEXT).join()), '{date},{days},{email},{owner},{website}');
});
test('the strength of a promise is kept: only, never and may', () => {
  const SAID = { pa: { only: /\u0A38\u0A3F\u0A30\u0A2B|\u0A39\u0A40 /, never: /\u0A15\u0A26\u0A47 \u0A28\u0A39\u0A40\u0A02/, may: /\u0A38\u0A15\u0A26/ }, hi: { only: /\u0915\u0947\u0935\u0932/, never: /\u0915\u092D\u0940 \u0928\u0939\u0940\u0902/, may: /\u0938\u0915\u0924/ } };
  for (const [en, v] of Object.entries(POLICY_TEXT)) for (const lang of ['pa', 'hi']) for (const w of ['only', 'never', 'may'])
    if (new RegExp(`\\b${w}\\b`, 'i').test(en)) assert.match(v[lang].normalize('NFD'), new RegExp(SAID[lang][w].source.normalize('NFD')), `${lang} has no "${w}": ${en}`);
});
test('a translation says it is a draft, that the English counts, and shows the English on the same page', () => {
  const page = read('app/privacy.tsx');
  for (const lang of ['pa', 'hi']) for (const k of ['note', 'readEnglish', 'readBack']) assert.match(DRAFT_NOTE[lang][k], LANGS[lang]);
  assert.match(page, /const draft = lang === 'en' \? null : DRAFT_NOTE\[lang\]/);
  assert.match(page, /<P>\{draft\.note\}<\/P>/);
  assert.match(page, /onPress=\{\(\) => setEnglish\(!english\)\}/);
  assert.match(page, /policy\(on, !!API_URL, OWNER_DETAILS, shown\)/);
  assert.equal(policyLine('en', 'In short'), 'In short');
  assert.match(read('src/privacy/translations.ts'), /EVERY LINE IS A NEW DRAFT/);
  assert.match(read('scripts/audit/native-list.mjs'), /POLICY_TEXT/, 'the native reader is given these lines');
});
console.log(`${n} privacy policy tests passed`);
