// Sign in with Google / Apple (feat_social_login): another way into the same accounts (backend/accounts.js). This file only
// holds the keys and checks the provider's ID token on the server; what the app says about itself is never trusted.
// Zero dependencies.
//
// Keys come from the environment, or from DATA_DIR/login-keys.json (DATA_DIR is never committed); see docs/LOGIN-SETUP.md.
//   GOOGLE_CLIENT_ID_WEB, GOOGLE_CLIENT_ID_ANDROID, GOOGLE_CLIENT_ID_IOS
//   APPLE_BUNDLE_ID            the iPhone app's bundle id (turns Sign in with Apple on)
//   APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY (or APPLE_PRIVATE_KEY_FILE)
//                              to revoke Apple's permission when an account is deleted
// With no keys, everything here is off.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FILE = 'login-keys.json';
const NAMES = ['GOOGLE_CLIENT_ID_WEB', 'GOOGLE_CLIENT_ID_ANDROID', 'GOOGLE_CLIENT_ID_IOS', 'APPLE_BUNDLE_ID', 'APPLE_TEAM_ID', 'APPLE_KEY_ID', 'APPLE_PRIVATE_KEY', 'APPLE_PRIVATE_KEY_FILE'];
const PROVIDERS = {
  google: { jwks: 'https://www.googleapis.com/oauth2/v3/certs', issuers: ['https://accounts.google.com', 'accounts.google.com'] },
  apple: { jwks: 'https://appleid.apple.com/auth/keys', issuers: ['https://appleid.apple.com'] },
};
const SKEW = 60; // seconds of clock difference allowed
const NONCE_MS = 30 * 60 * 1000;
const MAX_NONCES = 5000;

async function fetchJwks(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('keys not available');
  return (await r.json()).keys;
}

// fetchKeys and post are replaced by the tests: no test talks to Google or Apple.
function create({ dataDir, env = process.env, fetchKeys = fetchJwks, post = (url, body) => fetch(url, { method: 'POST', body, signal: AbortSignal.timeout(8000) }) }) {
  // Read each time, so keys added later work without a restart.
  function keys() {
    let file = {};
    try { file = JSON.parse(fs.readFileSync(path.join(dataDir, FILE), 'utf8')) || {}; } catch { /* no file: keys stay empty */ }
    return Object.fromEntries(NAMES.map((n) => [n, String(env[n] || file[n] || '').trim()]));
  }
  const audiences = (provider) => {
    const k = keys();
    return (provider === 'google' ? [k.GOOGLE_CLIENT_ID_WEB, k.GOOGLE_CLIENT_ID_ANDROID, k.GOOGLE_CLIENT_ID_IOS] : [k.APPLE_BUNDLE_ID]).filter(Boolean);
  };
  // What the app may know: client ids are public (they are inside every app that uses them). Secrets never leave here.
  function publicConfig() {
    const k = keys();
    const google = { web: k.GOOGLE_CLIENT_ID_WEB, android: k.GOOGLE_CLIENT_ID_ANDROID, ios: k.GOOGLE_CLIENT_ID_IOS };
    return { google: Object.values(google).some(Boolean) ? google : null, apple: !!k.APPLE_BUNDLE_ID };
  }

  // One-time numbers: the app asks for one, the provider puts it inside the token, and it works only once, so a copied
  // token cannot be used again.
  const nonces = new Map();
  function nonce() {
    const now = Date.now();
    for (const [n, exp] of nonces) { if (exp > now && nonces.size < MAX_NONCES) break; nonces.delete(n); }
    const n = crypto.randomBytes(24).toString('base64url');
    nonces.set(n, now + NONCE_MS);
    return n;
  }

  const cache = {}; // provider -> { at, keys }
  async function publicKey(provider, kid) {
    let c = cache[provider];
    // Keys change now and then: look again when the id is unknown, but not more than once a minute.
    const age = c ? Date.now() - c.at : Infinity;
    if (age > 3600_000 || (age > 60_000 && !c.keys.some((k) => k.kid === kid))) c = cache[provider] = { at: Date.now(), keys: await fetchKeys(PROVIDERS[provider].jwks) };
    const jwk = c.keys.find((k) => k.kid === kid);
    return jwk ? crypto.createPublicKey({ key: jwk, format: 'jwk' }) : null;
  }

  // The token's subject id (the person's number at Google or Apple), or an error. Nothing else is read from the token.
  async function verify(provider, idToken, givenNonce) {
    const bad = () => new Error('bad token');
    const auds = PROVIDERS[provider] ? audiences(provider) : [];
    if (!auds.length) throw bad();
    const parts = typeof idToken === 'string' && idToken.length <= 6000 ? idToken.split('.') : [];
    if (parts.length !== 3) throw bad();
    const json = (s) => JSON.parse(Buffer.from(s, 'base64url').toString('utf8'));
    const head = json(parts[0]), claims = json(parts[1]);
    if (head.alg !== 'RS256') throw bad();
    const key = await publicKey(provider, head.kid);
    if (!key || !crypto.verify('RSA-SHA256', Buffer.from(`${parts[0]}.${parts[1]}`), key, Buffer.from(parts[2], 'base64url'))) throw bad();
    const now = Math.floor(Date.now() / 1000);
    if (!PROVIDERS[provider].issuers.includes(claims.iss) || !auds.includes(claims.aud)) throw bad();
    if (!(claims.exp > now - SKEW) || !(claims.iat <= now + SKEW)) throw bad();
    if (typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 255) throw bad();
    const until = nonces.get(givenNonce);
    if (!until || until <= Date.now() || claims.nonce !== givenNonce) throw bad();
    nonces.delete(givenNonce);
    return claims.sub;
  }

  // Apple asks apps to end their permission when an account is deleted. code: from a fresh Sign in with Apple on the
  // phone. Best effort: false when the key is not set or Apple does not answer; the account is deleted either way.
  async function revokeApple(code) {
    const k = keys();
    try {
      const pem = k.APPLE_PRIVATE_KEY ? k.APPLE_PRIVATE_KEY.replace(/\\n/g, '\n') : k.APPLE_PRIVATE_KEY_FILE ? fs.readFileSync(path.resolve(dataDir, k.APPLE_PRIVATE_KEY_FILE), 'utf8') : '';
      if (!pem || !k.APPLE_TEAM_ID || !k.APPLE_KEY_ID || !k.APPLE_BUNDLE_ID || typeof code !== 'string' || !code || code.length > 2000) return false;
      const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
      const now = Math.floor(Date.now() / 1000);
      const data = `${b64({ alg: 'ES256', kid: k.APPLE_KEY_ID })}.${b64({ iss: k.APPLE_TEAM_ID, iat: now, exp: now + 300, aud: 'https://appleid.apple.com', sub: k.APPLE_BUNDLE_ID })}`;
      const secret = `${data}.${crypto.sign('sha256', Buffer.from(data), { key: pem, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
      const form = (o) => new URLSearchParams({ client_id: k.APPLE_BUNDLE_ID, client_secret: secret, ...o });
      const got = await post('https://appleid.apple.com/auth/token', form({ grant_type: 'authorization_code', code }));
      const token = got.ok ? (await got.json()).refresh_token : '';
      if (!token) return false;
      return (await post('https://appleid.apple.com/auth/revoke', form({ token, token_type_hint: 'refresh_token' }))).ok;
    } catch { return false; }
  }

  return { publicConfig, nonce, verify, revokeApple };
}

module.exports = { create, FILE };
