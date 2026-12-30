// Tests for Save my progress online (src/accounts/logic.ts and the shared merge in backend/progress.js).
// Run: npm run test:accounts (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  NEVER_SYNCED, SYNC_KEYS, afterSync, checkCode, checkPassword, checkUsername, cleanCode, collect, endsSession, keyOfLine, parseBase, parseSession, problem, signedIn, when, writes, appRedirect, hasProgress, mustAsk } from './logic.ts';
import { PA, PA_REVIEW, S } from './strings.ts';
import { ACCOUNT_HI, ACCOUNT_PA, accountWords, whenIn } from './translated.ts';
const HARMONIUM_KEY = 'sangat-saathi:harmonium:v1', RECORDINGS_KEY = 'sangat-saathi:harmonium:recordings:v1';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('the synced keys are the harmonium and Learn Gurmukhi / Punjabi progress keys, and never the Family Tree', () => {
  assert.ok(SYNC_KEYS.includes('sangat-saathi:harmonium:v1') && SYNC_KEYS.includes('sangat-saathi:learn:v1') && SYNC_KEYS.includes('sangat-saathi:learn:coach:v1'));
  for (const k of NEVER_SYNCED) assert.ok(!SYNC_KEYS.includes(k), k);
  assert.ok(SYNC_KEYS.every((k) => !/familytree|recordings|reader|reminder|listen|pothi|content/.test(k)));
  // The store files name the same keys.
  const src = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  for (const [f, k] of [['../learn/hooks.ts', 'sangat-saathi:learn:v1'], ['../learn/hooks.ts', 'sangat-saathi:learn:course:v1'], ['../learn/adaptStore.ts', 'sangat-saathi:learn:adapt:v1'],
    ['../learn/coachStore.ts', 'sangat-saathi:learn:coach:v1'], ['../harmonium/coachUi.tsx', 'sangat-saathi:harmonium:misses:v1'], ['../learn/lettersMigrate.ts', 'sangat-saathi:learn:letters:v1'],
    ['../harmonium/hooks.ts', 'sangat-saathi:harmonium:v1']]) assert.ok(src(f).includes(`'${k}'`), `${f} uses ${k}`);
  assert.ok(src('../familytree/hooks.ts').includes("'sangat-saathi:familytree:v1'"));
});

test('usernames: names or an email address', () => {
  for (const ok of ['abc', 'Harpreet_K', 'singh.92', 'kaur@example.com', '  padded  ']) assert.equal(checkUsername(ok), '', ok);
  for (const bad of ['ab', 'has space', 'x@y', 'a'.repeat(31), 'ਹਰਪ੍ਰੀਤ', '']) assert.equal(checkUsername(bad), 'nameBad', bad);
});

test('passwords: at least 8 characters, typed the same twice', () => {
  assert.equal(checkPassword('1234567'), 'pwShort');
  assert.equal(checkPassword('12345678'), '');
  assert.equal(checkPassword('ਵਾਹਿਗੁਰੂਜੀਕਾ'), '');
  assert.equal(checkPassword('x'.repeat(201)), 'pwLong');
  assert.equal(checkPassword('long enough', 'long enougH'), 'pwDiffer');
  assert.equal(checkPassword('long enough', 'long enough'), '');
});

test('recovery codes are typed any way', () => {
  assert.equal(cleanCode(' abcd-efgh jkmn-pqrs '), 'ABCDEFGHJKMNPQRS');
  assert.equal(checkCode('abcd-efgh-jkmn-pqrs'), '');
  assert.equal(checkCode('abcd-efgh'), 'codeBad');
});

test('collect: progress only, settings and the Family Tree stay on the phone', () => {
  const raws = {
    [HARMONIUM_KEY]: JSON.stringify({ v: 1, reached: 3, passed: ['H1', 'H2'], pieces: {}, steps: ['a'], days: [], settings: { volume: 0.2, droneSa: true } }),
    'sangat-saathi:learn:v1': JSON.stringify({ v: 1, age: 'kids', mode: 'slow', reached: 2, answers: {}, items: {}, days: [] }),
    'sangat-saathi:learn:adapt:v1': '{not json',
    'sangat-saathi:familytree:v1': JSON.stringify({ people: [{ name: 'Nani ji' }] }),
    [RECORDINGS_KEY]: JSON.stringify([{ id: 'r1' }]),
  };
  const p = collect(raws);
  assert.deepEqual(Object.keys(p).sort(), ['harmonium', 'learn']);
  assert.equal(p.harmonium.reached, 3);
  assert.ok(!('settings' in p.harmonium) && !('age' in p.learn) && !('mode' in p.learn));
  assert.ok(!JSON.stringify(p).includes('Nani'));
});

test('writes: merged progress goes over what the phone has, keeping its settings', () => {
  const raws = { [HARMONIUM_KEY]: JSON.stringify({ v: 1, reached: 2, passed: [], pieces: {}, steps: [], days: [], settings: { volume: 0.2 } }) };
  const w = writes(raws, { harmonium: { reached: 5, passed: ['H1'], pieces: {}, steps: ['x'], days: [] }, gurmukhi: { learned: ['ੳ'], best: 4, rounds: 1 } });
  const h = JSON.parse(w[HARMONIUM_KEY]);
  assert.equal(h.reached, 5); assert.deepEqual(h.settings, { volume: 0.2 }); assert.equal(h.v, 1);
  assert.deepEqual(JSON.parse(w['sangat-saathi:learn:letters:v1']).learned, ['ੳ']);
  assert.deepEqual(Object.keys(writes({ [HARMONIUM_KEY]: w[HARMONIUM_KEY] }, { harmonium: JSON.parse(w[HARMONIUM_KEY]) })), [], 'nothing to write when nothing changed');
});

test('afterSync: progress made while the answer was on its way is not lost', () => {
  const sent = collect({ [HARMONIUM_KEY]: JSON.stringify({ reached: 2, passed: ['H1'], steps: [], pieces: {}, days: [] }), 'sangat-saathi:harmonium:misses:v1': JSON.stringify({ v: 1, notes: { 3: 2 }, steps: {} }) });
  const server = { harmonium: { reached: 4, passed: ['H1', 'H3'], steps: [], pieces: {}, days: [] }, harmonium_misses: { notes: { 3: 2, 8: 1 }, steps: {} } };
  // meanwhile: H2 passed here, and the missed note 3 practised away once
  const now = { [HARMONIUM_KEY]: JSON.stringify({ v: 1, reached: 3, passed: ['H1', 'H2'], steps: [], pieces: {}, days: [], settings: { bpm: 60 } }), 'sangat-saathi:harmonium:misses:v1': JSON.stringify({ v: 1, notes: { 3: 1 }, steps: {} }) };
  const { save, base } = afterSync(server, now, sent);
  const h = JSON.parse(save[HARMONIUM_KEY]);
  assert.equal(h.reached, 4);
  assert.deepEqual([...h.passed].sort(), ['H1', 'H2', 'H3']);
  assert.deepEqual(h.settings, { bpm: 60 });
  assert.deepEqual(JSON.parse(save['sangat-saathi:harmonium:misses:v1']).notes, { 3: 1, 8: 1 });
  assert.equal(base.harmonium.reached, 4, 'the next sync starts from what the server holds');
});

test('a new phone: everything comes from the server', () => {
  const server = { learn: { reached: 7, placed: 6, answers: { 1: [1, 1] }, items: { w: { box: 3, due: '2026-11-02', seen: 4, right: 3 } }, days: ['2026-10-30'] } };
  const { save } = afterSync(server, {}, {});
  const l = JSON.parse(save['sangat-saathi:learn:v1']);
  assert.equal(l.reached, 7); assert.equal(l.items.w.box, 3); assert.equal(l.v, 1);
});

test('sessions: kept on the phone; a run-out token keeps the name', () => {
  assert.equal(parseSession(null), null);
  assert.equal(parseSession('{bad'), null);
  const s = parseSession(JSON.stringify({ username: 'Harpreet', token: 't', expiresAt: 2000, syncedAt: 5 }));
  assert.ok(signedIn(s, 1000));
  assert.ok(!signedIn(s, 2000), 'expired at its time');
  assert.ok(!signedIn({ ...s, token: '' }, 1000));
  assert.deepEqual(parseBase('nope'), {});
});

test('only a bad or expired token ends the sign-in; a mistyped password does not (audit H2)', () => {
  assert.equal(endsSession(401, { error: 'x', field: 'token' }), true);
  assert.equal(endsSession(401, { error: 'x', field: 'token', expired: true }), true);
  assert.equal(endsSession(401, null), true);
  assert.equal(endsSession(403, { error: 'That password is not right. Please try again.', field: 'password' }), false);
  assert.equal(endsSession(401, { error: 'x', field: 'password' }), false);
  assert.equal(endsSession(429, { error: 'x', field: 'password' }), false);
  assert.equal(endsSession(0, null), false, 'offline keeps the sign-in');
});

test('every line the server sends about an account has a name here, so it is shown in the app language', () => {
  const src = readFileSync(new URL('../../backend/accounts.js', import.meta.url), 'utf8'), min = /PW_MIN = (\d+)/.exec(src)[1], max = /PW_MAX = (\d+)/.exec(src)[1];
  const lines = [...src.slice(src.indexOf('const M = {'), src.indexOf('};', src.indexOf('const M = {'))).matchAll(/^  (\w+): (['`])(.*)\2,$/gm)].map((m) => [m[1], m[3].replace('${PW_MIN}', min).replace('${PW_MAX}', max)]);
  assert.ok(lines.length >= 18);
  for (const [name, line] of lines) {
    if (name === 'off') { assert.equal(problem(403, { off: true, error: line }), 'off'); continue; }
    const key = keyOfLine(line, S);
    assert.ok(key, `${name}: "${line}" is in src/accounts/strings.ts`);
    assert.match(ACCOUNT_PA[key], /[\u0A00-\u0A7F]/, name); assert.match(ACCOUNT_HI[key], /[\u0900-\u097F]/, name);
  }
  assert.equal(keyOfLine('A line nobody knows', S), undefined);
});

test('plain words for times and problems', () => {
  const now = Date.UTC(2026, 9, 31, 12);
  assert.equal(when(0, now), '');
  assert.equal(when(now - 5000, now), 'just now');
  assert.equal(when(now - 60_000, now), '1 minute ago');
  assert.equal(when(now - 3 * 3600_000, now), '3 hours ago');
  assert.equal(when(now - 2 * 86400_000, now), '2 days ago');
  assert.equal(problem(0, null), 'offline');
  assert.equal(problem(401, { error: 'x', expired: true }), 'expired');
  assert.equal(problem(403, { off: true, error: 'x' }), 'off');
  assert.equal(problem(429, { error: 'Too many wrong tries. Please wait 15 minutes and try again.' }), 'Too many wrong tries. Please wait 15 minutes and try again.');
  assert.equal(problem(500, { error: 'stack trace' }), 'failed');
});

test('words: plain English, every message has text, Punjabi marked needs-review', () => {
  for (const k of ['nameBad', 'pwShort', 'pwLong', 'pwDiffer', 'codeBad', 'offline', 'expired', 'off', 'failed']) assert.equal(typeof S[k], 'string', k);
  assert.ok(S.privacy.length >= 3 && S.privacy.join(' ').length < 700, 'the privacy notice is short');
  assert.ok(/Family Tree/.test(S.privacy.join(' ')) && /No emails/.test(S.privacy.join(' ')));
  assert.equal(PA_REVIEW, 'needs-review');
  assert.ok(Object.values(PA).every((v) => /[਀-੿]/.test(v) && !/[A-Za-z]/.test(v)));
  const all = JSON.stringify(S);
  assert.ok(!/\b(authenticate|credentials|sync conflict|token)\b/i.test(all), 'no jargon on screen');
});

test('Punjabi and Hindi drafts: every English line has one, in the right script, with the same holes', () => {
  for (const [w, script] of [[ACCOUNT_PA, /[਀-੿]/], [ACCOUNT_HI, /[ऀ-ॿ]/]]) {
    assert.deepEqual(Object.keys(w).sort(), Object.keys(S).sort());
    for (const k of Object.keys(S)) {
      assert.equal(typeof w[k], typeof S[k], k);
      if (typeof S[k] === 'string') assert.ok(script.test(w[k]), k);
      if (Array.isArray(S[k])) { assert.equal(w[k].length, S[k].length, k); assert.ok(w[k].every((x) => script.test(x)), k); }
      if (typeof S[k] === 'function') assert.equal(w[k].length, S[k].length, k + ' takes the same values');
    }
    assert.match(w.link('Google'), /Google/); assert.match(w.continueWith('Apple'), /Apple/);
    assert.match(w.signedInAs('gurpreet'), /gurpreet/);
    assert.ok(/ABCD-EFGH-JKLM-NPQR/.test(w.codeHelp), 'the example code stays as it is');
  }
  assert.equal(accountWords('en'), S);
  assert.equal(whenIn(0, 'hi'), '');
  assert.equal(whenIn(1000, 'pa', 1000 + 5 * 60000), '5 ਮਿੰਟ ਪਹਿਲਾਂ');
  assert.equal(whenIn(1000, 'hi', 1000 + 3 * 3600000), '3 घंटे पहले');
  assert.equal(whenIn(1000, 'en', 1000 + 5 * 60000), '5 minutes ago');
});

test('Google and Apple: progress already on the phone is offered, never merged or lost without asking', () => {
  assert.equal(hasProgress({}), false);
  assert.equal(hasProgress({ 'sangat-saathi:harmonium:v1': JSON.stringify({ v: 1, volume: 0.3 }) }), false, 'settings alone are not progress');
  assert.equal(hasProgress({ 'sangat-saathi:harmonium:v1': JSON.stringify({ v: 1, passed: ['H1'] }) }), true);
  assert.equal(hasProgress({ 'sangat-saathi:learn:letters:v1': JSON.stringify({ learned: ['ੳ'] }) }), true);
  const prev = { username: 'Google account', token: '', expiresAt: 0, syncedAt: 1, account: 'a1', via: 'google' };
  assert.equal(mustAsk(null, 'a1', true), true, 'first sign-in on this phone asks');
  assert.equal(mustAsk(null, 'a1', false), false, 'nothing on the phone: nothing to ask');
  assert.equal(mustAsk(prev, 'a1', true), false, 'signing back in to the same account does not ask again');
  assert.equal(mustAsk(prev, 'a2', true), true, 'another account asks');
  assert.equal(mustAsk({ ...prev, paused: true }, 'a1', true), true, 'still waiting for a yes');
  const kept = parseSession(JSON.stringify({ ...prev, paused: true }));
  assert.ok(kept.paused && kept.via === 'google' && kept.account === 'a1', 'the wait is remembered after a restart');
});

test('Google and Apple: the return addresses are the ones in the app and the setup guide', () => {
  const web = appRedirect('web', 'https://example.test');
  assert.equal(web, 'https://example.test/account');
  const app = JSON.parse(readFileSync(new URL('../../app.json', import.meta.url), 'utf8')).expo;
  // Android needs the scheme listed; on iPhone Expo adds the bundle id by itself.
  assert.equal(app.android.scheme, appRedirect('android', '').split(':')[0]);
  assert.ok(app.ios.bundleIdentifier === app.android.scheme && app.ios.usesAppleSignIn);
  const guide = readFileSync(new URL('../../docs/LOGIN-SETUP.md', import.meta.url), 'utf8');
  assert.ok(guide.includes('https://sangat-saathi.genius2737.workers.dev/account') && guide.includes(appRedirect('ios', '')));
});

test('one name for the account page everywhere, and its introduction once (critique L11)', () => {
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  const page = src('app/account.tsx');
  assert.equal(S.title, 'Save my progress online');
  assert.match(src('app/_layout.tsx'), /name="account" options=\{\{ title: tr\('Save my progress online'\) \}\}/);
  for (const f of ['app/settings.tsx', 'app/(tabs)/more.tsx', 'src/search/logic.ts']) assert.ok(src(f).includes(S.title), f);
  assert.equal(page.split('S.intro}').length - 1, 1);
  assert.equal(page.split('S.title').length - 1, 1, 'the name is in the top bar, not a second time on the page');
  assert.ok(page.indexOf('S.intro}') > page.indexOf("if (mode === 'start')") && page.indexOf('S.intro}') < page.indexOf('const title = mode'), 'said on the first screen only');
});

test('the recovery code breaks only in its middle, where it does not fit on one line', () => {
  const page = readFileSync(new URL('../../app/account.tsx', import.meta.url), 'utf8');
  assert.match(page, /\[code\.slice\(0, 10\), code\.slice\(10\)\]\.map\(\(half\) => <Text key=\{half\} selectable numberOfLines=\{1\}/);
  assert.equal('ABCD-EFGH-JKLM-NPQR'.slice(0, 10), 'ABCD-EFGH-');
});

console.log(`${n} account tests passed`);
