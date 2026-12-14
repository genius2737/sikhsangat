// Sign in with Google / Apple (feat_social_login): backend/sociallogin.js and the account routes that use it. No test
// talks to Google or Apple: the tests make their own signing key and hand its public half to the verifier.
// Run: node sociallogin.test.js (from backend/). Part of npm test.
const crypto = require('crypto');
const fs = require('fs'); const os = require('os'); const path = require('path'); const http = require('http');
const accounts = require('./accounts');
const S = require('./sociallogin');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const other = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const fetchKeys = async () => [{ ...publicKey.export({ format: 'jwk' }), kid: 'test' }];
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function token(claims, key = privateKey, head = { alg: 'RS256', kid: 'test' }) {
  const now = Math.floor(Date.now() / 1000);
  const data = `${b64(head)}.${b64({ iss: 'https://accounts.google.com', aud: 'web-client', iat: now, exp: now + 600, ...claims })}`;
  return `${data}.${crypto.sign('RSA-SHA256', Buffer.from(data), key).toString('base64url')}`;
}
const ENV = { GOOGLE_CLIENT_ID_WEB: 'web-client', GOOGLE_CLIENT_ID_ANDROID: 'android-client', APPLE_BUNDLE_ID: 'com.example.app' };
const APPLE = { iss: 'https://appleid.apple.com', aud: 'com.example.app' };
const dirs = [];
const tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-social-')); dirs.push(d); return d; };

async function verifier() {
  const v = S.create({ dataDir: tmp(), env: ENV, fetchKeys });
  const refused = async (provider, make) => { const n = v.nonce(); try { await v.verify(provider, make(n), n); return false; } catch { return true; } };
  let n = v.nonce();
  const good = token({ sub: 'g-1', nonce: n });
  ok(await v.verify('google', good, n) === 'g-1', 'a valid token gives its subject id');
  let again = false; try { await v.verify('google', good, n); } catch { again = true; }
  ok(again, 'replay: the same token and number cannot be used twice');
  const n2 = v.nonce();
  let mixed = false; try { await v.verify('google', good, n2); } catch { mixed = true; }
  ok(mixed, 'replay: an old token does not work with a new number');
  const now = Math.floor(Date.now() / 1000);
  ok(await refused('google', (nonce) => token({ sub: 'g-1', nonce, iat: now - 7200, exp: now - 3600 })), 'an expired token is refused');
  ok(await refused('google', (nonce) => token({ sub: 'g-1', nonce, aud: 'somebody-elses-client' })), 'a token for another app (wrong audience) is refused');
  ok(await refused('google', (nonce) => token({ sub: 'g-1', nonce, iss: 'https://evil.example' })), 'a wrong issuer is refused');
  ok(await refused('google', (nonce) => token({ sub: 'g-1', nonce }, other.privateKey)), 'a token signed with another key is refused');
  ok(await refused('google', (nonce) => `${b64({ alg: 'none', kid: 'test' })}.${b64({ iss: 'https://accounts.google.com', aud: 'web-client', sub: 'g-1', nonce, iat: now, exp: now + 60 })}.`), 'an unsigned token is refused');
  ok(await refused('google', (nonce) => token({ nonce })), 'a token with no subject is refused');
  ok(await refused('google', () => token({ sub: 'g-1', nonce: 'made-up' })), 'a number the server did not give is refused');
  ok(await refused('apple', (nonce) => token({ sub: 'a-1', nonce })), 'a Google token is not an Apple token');
  n = v.nonce();
  ok(await v.verify('apple', token({ ...APPLE, sub: 'a-1', nonce: n }), n) === 'a-1', 'a valid Apple token is accepted');
  ok(await refused('github', () => 'x.y.z') && await refused('google', () => 'rubbish') && await refused('google', () => undefined), 'junk is refused');

  const none = S.create({ dataDir: tmp(), env: {}, fetchKeys });
  ok(none.publicConfig().google === null && none.publicConfig().apple === false, 'no keys: both are off');
  let off = false; const n3 = none.nonce(); try { await none.verify('google', token({ sub: 'g-1', nonce: n3 }), n3); } catch { off = true; }
  ok(off, 'no keys: every token is refused');
  const d = tmp();
  fs.writeFileSync(path.join(d, S.FILE), JSON.stringify({ GOOGLE_CLIENT_ID_IOS: 'ios-client', APPLE_PRIVATE_KEY: 'SECRET' }));
  const file = S.create({ dataDir: d, env: {}, fetchKeys }).publicConfig();
  ok(file.google.ios === 'ios-client' && !JSON.stringify(file).includes('SECRET'), 'keys are read from the file; secrets are never given out');
}

async function apple() {
  const ec = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const calls = [];
  const post = async (url, body) => { calls.push([url, Object.fromEntries(body)]); return { ok: true, json: async () => ({ refresh_token: 'rt' }) }; };
  const env = { ...ENV, APPLE_TEAM_ID: 'TEAM', APPLE_KEY_ID: 'KEY', APPLE_PRIVATE_KEY: ec.privateKey.export({ type: 'pkcs8', format: 'pem' }).replace(/\n/g, '\\n') };
  ok(await S.create({ dataDir: tmp(), env, fetchKeys, post }).revokeApple('code') === true, 'Apple permission is revoked on deletion');
  ok(calls[0][0].endsWith('/auth/token') && calls[0][1].code === 'code' && calls[1][0].endsWith('/auth/revoke') && calls[1][1].token === 'rt', 'the code is exchanged, then revoked');
  const [h, p, sig] = calls[0][1].client_secret.split('.');
  ok(crypto.verify('sha256', Buffer.from(`${h}.${p}`), { key: ec.publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url')), 'the client secret is signed with the Apple key');
  ok(await S.create({ dataDir: tmp(), env: ENV, fetchKeys, post }).revokeApple('code') === false && calls.length === 2, 'without the Apple key nothing is sent');
}

async function routes() {
  const dataDir = tmp();
  const cfg = { feat_accounts: 'on', feat_social_login: 'off' };
  const send = (res, code, obj, h = {}) => { res.writeHead(code, { 'Content-Type': 'application/json', ...h }); res.end(JSON.stringify(obj)); };
  const body = (req) => new Promise((done) => { let s = ''; req.on('data', (c) => (s += c)); req.on('end', () => done(s ? JSON.parse(s) : {})); });
  const api = accounts.routes({ dataDir, send, body, config: () => cfg, clientIp: () => '1.2.3.4', social: { env: ENV, fetchKeys } });
  const server = http.createServer((req, res) => api.publicRoute(req, res, new URL(req.url, 'http://x').pathname.split('/').filter(Boolean)));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/api/account`;
  const call = async (method, p, b, t) => {
    const r = await fetch(url + p, { method, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: b ? JSON.stringify(b) : undefined });
    return { status: r.status, body: await r.json() };
  };
  const proof = async (sub, extra = {}, provider = 'google') => {
    const nonce = (await call('POST', '/social/nonce', {})).body.nonce;
    return { provider, idToken: token({ ...(provider === 'apple' ? APPLE : {}), sub, nonce, ...extra }), nonce };
  };
  try {
    const c = (await call('GET', '/social')).body;
    ok(c.on === false && c.google.web === 'web-client' && c.apple === true, 'the app is told the switch and the public client ids');
    ok((await call('POST', '/social/signin', await proof('g-1'))).status === 403, 'switch off: no account is made');
    cfg.feat_social_login = 'on'; cfg.feat_accounts = 'off';
    ok((await call('POST', '/social/signin', await proof('g-1'))).status === 403, 'Save my progress online off: no account is made');
    cfg.feat_accounts = 'on';
    const made = await call('POST', '/social/signin', await proof('g-1', { email: 'someone@example.com', name: 'Some One' }));
    ok(made.status === 201 && made.body.token && made.body.username === 'Google account', 'first Google sign-in makes the account and signs in');
    const stored = fs.readFileSync(path.join(dataDir, 'accounts.json'), 'utf8');
    ok(stored.includes('"google":"g-1"') && !stored.includes('example.com') && !stored.includes('Some One'), 'only the subject id is stored: no email, name or token');
    const t = made.body.token;
    ok((await call('GET', '/me', null, t)).body.methods.join() === 'google', 'the account says how it is signed in');

    // Progress: the phone's guest progress joins what is online; neither side is lost.
    await call('POST', '/sync', { progress: { harmonium: { reached: 3, passed: ['H1', 'H2'] } } }, t);
    const second = await call('POST', '/social/signin', await proof('g-1'));
    ok(second.status === 200 && second.body.account === made.body.account, 'the next sign-in finds the same account');
    const merged = (await call('POST', '/sync', { progress: { harmonium: { reached: 2, passed: ['H1', 'H7'] } }, base: {} }, second.body.token)).body.progress.harmonium;
    ok(merged.reached === 3 && ['H1', 'H2', 'H7'].every((h) => merged.passed.includes(h)), 'guest progress is merged: nothing is lost or overwritten');

    const bad = await call('POST', '/social/link', await proof('a-1', { aud: 'wrong' }, 'apple'), t);
    ok(bad.status === 403 && bad.body.field === 'social', 'a bad token while signed in is 403, so the phone stays signed in');
    ok((await call('POST', '/social/unlink', { provider: 'google' }, t)).status === 409, 'the only way in cannot be removed');
    ok((await call('POST', '/social/link', await proof('a-1', {}, 'apple'), t)).body.methods.join() === 'google,apple', 'Apple can be added');
    ok((await call('POST', '/social/unlink', { provider: 'apple' }, t)).body.methods.join() === 'google', 'and removed');

    const pw = (await call('POST', '/signup', { username: 'harpreet', password: 'a long password' })).body.token;
    ok((await call('POST', '/social/link', await proof('g-2'), pw)).status === 403, 'adding Google to a password account needs the password');
    ok((await call('POST', '/social/link', { ...(await proof('g-1')), password: 'a long password' }, pw)).status === 409, 'a Google sign-in used elsewhere is not taken over');
    ok((await call('POST', '/social/link', { ...(await proof('g-2')), password: 'a long password' }, pw)).body.methods.join() === 'password,google', 'Google is added to a username account');
    ok((await call('POST', '/social/signin', await proof('g-2'))).body.username === 'harpreet', 'and signs in to it');
    ok(api.counts().withGoogle === 2 && api.counts().withPassword === 1 && !JSON.stringify(api.counts()).includes('g-1'), 'the dashboard gets counts per sign-in method only');
    const mine = (await call('GET', '/export', null, pw)).body;
    ok(mine.signInMethods.join() === 'password,google' && mine.googleId === 'g-2' && !JSON.stringify(mine).includes(pw), 'download my data lists the sign-in, never a token');

    cfg.feat_social_login = 'off';
    ok((await call('POST', '/social/signin', await proof('g-1'))).status === 200, 'switch off again: existing accounts can still sign in');
    ok((await call('DELETE', '', { password: 'nonsense' }, t)).status === 403, 'deleting a Google account needs a fresh Google sign-in');
    ok((await call('DELETE', '', await proof('g-2'), t)).status === 403, 'somebody else\'s Google sign-in cannot delete it');
    ok((await call('DELETE', '', await proof('g-1'), t)).status === 200, 'with its own it is deleted');
    const after = fs.readFileSync(path.join(dataDir, 'accounts.json'), 'utf8');
    ok(!after.includes('g-1') && !fs.existsSync(path.join(dataDir, 'progress', `${made.body.account}.json`)) && (await call('GET', '/me', null, t)).status === 401, 'the Google link, the progress and the sign-in are gone');
    ok((await call('DELETE', '', { password: 'a long password' }, pw)).status === 200 && !fs.readFileSync(path.join(dataDir, 'accounts.json'), 'utf8').includes('g-2'), 'deleting a username account removes its Google link too');
  } finally { server.close(); }
}

(async () => {
  await verifier();
  await apple();
  await routes();
  for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  if (fail) process.exit(1);
  console.log('sociallogin: all passed');
})().catch((e) => { console.error(e); process.exit(1); });
