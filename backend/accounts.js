// Save my progress online (feat_accounts): optional accounts so a learner can carry Learn Harmonium and Learn Gurmukhi / Punjabi
// progress to a new phone. Zero dependencies, free: no email is ever sent and no outside service is used.
//
// Files in DATA_DIR (never committed):
//   accounts.json            { format, users: { <id>: { id, name, key, pw, rc, createdAt, syncedAt } } }
//                            pw and rc are scrypt hashes (random salt each) of the password and the recovery code.
//   account-sessions.json    { format, sessions: { <sha256 of token>: { user, exp } } }  (the token itself is not kept)
//   progress/<id>.json       the merged learning progress (backend/progress.js), and Saved items and Simran counts
//                            while feat_sync_saved_simran is on; nothing else
//
// Public API (Authorization: Bearer <token> where marked *):
//   POST /api/account/signup   { username, password }        -> 201 { token, expiresAt, username, recoveryCode }
//   POST /api/account/signin   { username, password }        -> { token, expiresAt, username }
//   POST /api/account/recover  { username, code, password }  -> { token, expiresAt, username, recoveryCode } (a new code)
//   POST /api/account/signout *                              -> { ok }
//   GET  /api/account/me *                                   -> { username, createdAt, syncedAt, summary }
//   POST /api/account/sync *   { progress, base }            -> { progress, syncedAt, skipped?, tooBig? } (sections not taken; of those, too large)
//   GET  /api/account/export * (Download my data)            -> { format, username, createdAt, syncedAt, progress }
//   DELETE /api/account *      { password }                  -> { ok }  removes the account, its sessions and progress
// Sign in with Google or Apple (feat_social_login, backend/sociallogin.js) is another way into the same accounts. Only the
// provider's subject id is kept: users.<id>.google / .apple (pw and rc are empty on an account made this way).
//   GET  /api/account/social                                  -> { on, google: { web, android, ios } | null, apple }
//   POST /api/account/social/nonce                            -> { nonce } (one use)
//   POST /api/account/social/signin { provider, idToken, nonce } -> { token, expiresAt, username, account } (201 if new)
//   POST /api/account/social/link *  { provider, idToken, nonce, password } -> { methods }
//   POST /api/account/social/unlink * { provider }            -> { methods }  (never the only way in)
// Deleting an account made this way takes a fresh { provider, idToken, nonce } instead of a password.
// With feat_accounts off, sign-up and sync are refused; signing in, downloading and deleting still work, so nobody's
// data is ever stuck on the server.
// Admin API: GET /api/admin/accounts -> counts only (also per sign-in method). The dashboard never sees names, passwords or progress.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const progress = require('./progress');
const sociallogin = require('./sociallogin');
const httpError = require('./httperror');
const { writeAtomic } = require('./atomicjson');

const FORMAT = 'sangat-saathi-accounts';
const SESSION_MS = Number(process.env.ACCOUNT_SESSION_MS) > 0 ? Number(process.env.ACCOUNT_SESSION_MS) : 30 * 24 * 3600 * 1000; // 30 days
const MAX_SESSIONS = 10; // per account; the oldest is signed out
const LOCK_MS = 15 * 60 * 1000;
// Wrong passwords for one username from one address in LOCK_MS; then that address waits. A stranger elsewhere who types
// wrong passwords for somebody's name therefore locks only themselves out, not the person.
const NAME_FAILS = 5;
// All addresses together, for one username: a guess spread over many addresses stops here. An address where that person
// has signed in since the server started is not held back by it.
const NAME_FAILS_ALL = 50;
// Recovery codes have their own count, so wrong passwords (the person's own, or someone else's) never lock the
// recovery code too: the code is 80 bits, so a separate count of 5 per 15 minutes still makes guessing it hopeless.
const IP_FAILS = 30; // wrong tries from one address in LOCK_MS, whatever the username
const IP_SIGNUPS = 10; // new accounts from one address in an hour
const PW_MIN = 8, PW_MAX = 200;
const SCRYPT = { N: 16384, r: 8, p: 1 };
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I, easy to copy by hand

const M = {
  off: 'Saving progress online is switched off.',
  name: 'Use 3 to 30 letters, numbers, dots, dashes or underscores, or an email address.',
  pwShort: `Your password needs at least ${PW_MIN} characters.`,
  pwLong: `Your password can be at most ${PW_MAX} characters.`,
  taken: 'That username is taken. Please choose another one.',
  wrong: 'That username and password do not match.',
  wrongPw: 'That password is not right. Please try again.',
  wrongCode: 'That username and recovery code do not match.',
  locked: 'Too many wrong tries. Please wait 15 minutes and try again.',
  tooMany: 'Too many new accounts from this network. Please try again later.',
  signIn: 'Please sign in.',
  expired: 'Your sign-in has run out. Please sign in again.',
  big: 'This progress is too large to save.',
  socialBad: 'That sign-in did not work. Please try again.',
  socialNew: 'Making new accounts this way is switched off.',
  socialUsed: 'That sign-in already belongs to another account.',
  socialHas: 'This account already has that sign-in.',
  socialOnly: 'This is your only way in. To remove it, delete the account.',
};
const PROVIDER_NAMES = { google: 'Google', apple: 'Apple' };
const methodsOf = (u) => [u.pw && 'password', u.google && 'google', u.apple && 'apple'].filter(Boolean);
const fieldError = (field, msg, status = 400) => Object.assign(new Error(msg), { field, status });

// ---------- names, passwords, codes ----------
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
function cleanName(v) {
  const s = typeof v === 'string' ? v.normalize('NFC').trim() : '';
  if (!(/^[A-Za-z0-9._-]{3,30}$/.test(s) || (s.length <= 100 && EMAIL.test(s)))) throw fieldError('username', M.name);
  return { name: s, key: s.toLowerCase() };
}
function checkPassword(v) {
  if (typeof v !== 'string' || [...v].length < PW_MIN) throw fieldError('password', M.pwShort);
  if (v.length > PW_MAX) throw fieldError('password', M.pwLong);
  return v;
}
const normCode = (v) => (typeof v === 'string' ? v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40) : '');
function newCode() {
  const b = crypto.randomBytes(16); // 16 characters of 32: 80 bits
  const s = [...b].map((x) => CODE_CHARS[x % 32]).join('');
  return s.match(/.{4}/g).join('-');
}
function hash(secret) {
  const salt = crypto.randomBytes(16);
  return new Promise((res, rej) => crypto.scrypt(secret.normalize('NFC'), salt, 64, SCRYPT, (e, k) => (e ? rej(e) : res(`scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${k.toString('base64')}`))));
}
function verify(secret, stored) {
  const [kind, N, r, p, salt, key] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !key) return Promise.resolve(false);
  const want = Buffer.from(key, 'base64');
  return new Promise((res) => crypto.scrypt(String(secret).normalize('NFC'), Buffer.from(salt, 'base64'), want.length, { N: Number(N), r: Number(r), p: Number(p) },
    (e, k) => res(!e && k.length === want.length && crypto.timingSafeEqual(k, want))));
}
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

// ---------- wrong-try counters (kept in memory: a restart forgets them) ----------
function limiter(max, windowMs) {
  const seen = new Map();
  const fresh = (now) => (t) => now - t < windowMs;
  return {
    blocked(k) {
      const now = Date.now();
      if (seen.size > 10000) for (const [x, v] of seen) if (!v.some(fresh(now))) seen.delete(x);
      const a = (seen.get(k) || []).filter(fresh(now));
      if (a.length) seen.set(k, a); else seen.delete(k);
      return a.length >= max;
    },
    hit(k) { seen.set(k, [...(seen.get(k) || []), Date.now()].slice(-max * 2)); },
    clear(k) { seen.delete(k); },
  };
}

function routes({ dataDir, send, body, config, clientIp, social: socialOptions }) {
  const provider = sociallogin.create({ dataDir, ...socialOptions });
  const accountsFile = path.join(dataDir, 'accounts.json');
  const sessionsFile = path.join(dataDir, 'account-sessions.json');
  const progressDir = path.join(dataDir, 'progress');
  const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
  const writeJson = (f, v) => writeAtomic(f, JSON.stringify(v), { mode: 0o600 });
  const db = readJson(accountsFile, null) || { format: FORMAT, users: {} };
  if (!db.users || typeof db.users !== 'object') db.users = {};
  const ss = readJson(sessionsFile, null) || { format: FORMAT, sessions: {} };
  if (!ss.sessions || typeof ss.sessions !== 'object') ss.sessions = {};
  const saveUsers = () => writeJson(accountsFile, db);
  const saveSessions = () => writeJson(sessionsFile, ss);
  const byKey = (key) => Object.values(db.users).find((u) => u.key === key) || null;
  const progressFile = (id) => path.join(progressDir, id + '.json');
  const loadProgress = (id) => progress.clean(readJson(progressFile(id), {}));
  const nameFails = limiter(NAME_FAILS, LOCK_MS), codeFails = limiter(NAME_FAILS, LOCK_MS), spread = limiter(NAME_FAILS_ALL, LOCK_MS), ipFails = limiter(IP_FAILS, LOCK_MS), signups = limiter(IP_SIGNUPS, 3600 * 1000);
  const usual = new Map(); // username -> the last few addresses it signed in from (memory only, never written down)
  const isUsual = (key, ip) => (usual.get(key) || []).includes(ip);
  const signedInFrom = (key, ip) => { const was = usual.get(key) || []; usual.delete(key); usual.set(key, [ip, ...was.filter((x) => x !== ip)].slice(0, 5)); if (usual.size > 10000) usual.delete(usual.keys().next().value); };
  // Unknown usernames still cost one scrypt, so the answer time does not tell which names exist.
  let dummy = null;
  const dummyHash = async () => (dummy ??= await hash(crypto.randomBytes(16).toString('hex')));
  const on = () => config().feat_accounts === 'on';
  const hooks = {}; // set by the server: points (backend/pointsapi.js) joins Download my data and Delete account

  const socialOn = () => config().feat_social_login === 'on';
  const bySubject = (p, sub) => Object.values(db.users).find((u) => u[p] === sub) || null;

  // The subject id inside a fresh Google or Apple token. 403 (not 401) so a signed-in phone stays signed in.
  async function checkSocial(req, b) {
    const ip = clientIp(req);
    if (ipFails.blocked(ip)) throw fieldError('social', M.locked, 429);
    if (!Object.hasOwn(PROVIDER_NAMES, b.provider)) throw fieldError('social', M.socialBad, 403);
    try { return await provider.verify(b.provider, b.idToken, b.nonce); } catch { ipFails.hit(ip); throw fieldError('social', M.socialBad, 403); }
  }

  async function socialRoute(req, res, what, reply) {
    if (req.method === 'GET' && !what) return reply(200, { on: socialOn(), ...provider.publicConfig() });
    if (req.method !== 'POST') return reply(404, { error: 'not found' });
    if (what === 'nonce') return reply(200, { nonce: provider.nonce() });
    // Signing in to an account that already has this sign-in works with the switch off too, like passwords do.
    if (what === 'signin') {
      const b = await body(req, 10_000);
      const sub = await checkSocial(req, b);
      let u = bySubject(b.provider, sub), made = false;
      if (!u) {
        if (!socialOn() || !on()) return reply(403, { error: M.socialNew });
        const ip = clientIp(req);
        if (signups.blocked(ip)) throw fieldError('social', M.tooMany, 429);
        const id = crypto.randomBytes(9).toString('hex');
        // The name is only a label. The key has no @ and a colon, so no typed username can ever match it.
        u = db.users[id] = { id, name: `${PROVIDER_NAMES[b.provider]} account`, key: `social:${id}`, pw: '', rc: '', [b.provider]: sub, createdAt: Date.now(), syncedAt: 0 };
        saveUsers(); signups.hit(ip); made = true;
      }
      return reply(made ? 201 : 200, startSession(u));
    }
    const { user } = who(req);
    const b = await body(req, 10_000);
    if (what === 'link') {
      if (!socialOn()) return reply(403, { error: M.off, off: true });
      // A password account proves it is still its owner, so a borrowed phone cannot add somebody else's sign-in.
      if (user.pw) {
        if (typeof b.password !== 'string' || b.password.length > PW_MAX) throw fieldError('password', M.wrongPw, 403);
        await checkSecret(req, user.key, b.password, 'password', M.wrongPw, 403);
      }
      const sub = await checkSocial(req, b);
      const other = bySubject(b.provider, sub);
      if (other && other.id !== user.id) throw fieldError('social', M.socialUsed, 409);
      if (user[b.provider] && user[b.provider] !== sub) throw fieldError('social', M.socialHas, 409);
      user[b.provider] = sub; saveUsers();
      return reply(200, { methods: methodsOf(user) });
    }
    if (what === 'unlink') {
      if (!Object.hasOwn(PROVIDER_NAMES, b.provider) || !user[b.provider]) throw fieldError('social', M.socialBad);
      if (methodsOf(user).length === 1) throw fieldError('social', M.socialOnly, 409);
      delete user[b.provider]; saveUsers();
      return reply(200, { methods: methodsOf(user) });
    }
    return reply(404, { error: 'not found' });
  }

  function startSession(user) {
    const now = Date.now();
    for (const [k, s] of Object.entries(ss.sessions)) if (s.exp <= now) delete ss.sessions[k];
    const mine = Object.entries(ss.sessions).filter(([, s]) => s.user === user.id).sort((a, b) => a[1].exp - b[1].exp);
    for (const [k] of mine.slice(0, Math.max(0, mine.length - MAX_SESSIONS + 1))) delete ss.sessions[k];
    const token = crypto.randomBytes(32).toString('base64url');
    const exp = now + SESSION_MS;
    ss.sessions[sha(token)] = { user: user.id, exp };
    saveSessions();
    return { token, expiresAt: exp, username: user.name, account: user.id };
  }
  function endSessions(userId) {
    for (const [k, s] of Object.entries(ss.sessions)) if (s.user === userId) delete ss.sessions[k];
    saveSessions();
  }
  // The signed-in account, or an error with status 401.
  function who(req) {
    const t = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const s = t && t.length < 100 ? ss.sessions[sha(t)] : null;
    if (!s) throw fieldError('token', M.signIn, 401);
    if (s.exp <= Date.now()) { delete ss.sessions[sha(t)]; saveSessions(); throw Object.assign(fieldError('token', M.expired, 401), { expired: true }); }
    const u = db.users[s.user];
    if (!u) throw fieldError('token', M.signIn, 401);
    return { user: u, tokenKey: sha(t) };
  }
  // Wrong tries count against the username at this address, and against the address. While it waits, the answer is the
  // same whatever the password.
  // Passwords and recovery codes are counted apart (audit M1). status is the answer for a wrong secret: 401 when
  // signing in, 403 when a signed-in person mistypes their password, so the phone keeps them signed in (audit H2).
  async function checkSecret(req, key, secret, field, wrongMsg, status = 401) {
    const ip = clientIp(req);
    const fails = field === 'code' ? codeFails : nameFails;
    const here = `${key} ${ip}`;
    if (fails.blocked(here) || ipFails.blocked(ip) || (!isUsual(key, ip) && spread.blocked(`${field} ${key}`))) throw fieldError(field, M.locked, 429);
    const u = byKey(key);
    const good = await verify(secret, u ? u[field === 'code' ? 'rc' : 'pw'] : await dummyHash());
    if (!u || !good) { fails.hit(here); ipFails.hit(ip); if (!isUsual(key, ip)) spread.hit(`${field} ${key}`); throw fieldError(field, wrongMsg, status); }
    fails.clear(here); signedInFrom(key, ip);
    if (field === 'code') nameFails.clear(here); // a new password was just set
    return u;
  }

  async function publicRoute(req, res, parts) {
    const reply = (code, obj) => send(res, code, obj, { 'Cache-Control': 'no-store' });
    try {
      const what = parts[2] || '';
      if (what === 'social') return await socialRoute(req, res, parts[3] || '', reply);
      if (req.method === 'POST' && what === 'signup') {
        if (!on()) return reply(403, { error: M.off, off: true });
        const b = await body(req, 10_000);
        const { name, key } = cleanName(b.username);
        const password = checkPassword(b.password);
        const ip = clientIp(req);
        if (signups.blocked(ip)) throw fieldError('username', M.tooMany, 429);
        if (byKey(key)) throw fieldError('username', M.taken, 409);
        const code = newCode();
        const [pw, rc] = await Promise.all([hash(password), hash(normCode(code))]);
        if (byKey(key)) throw fieldError('username', M.taken, 409); // taken while hashing
        const id = crypto.randomBytes(9).toString('hex');
        db.users[id] = { id, name, key, pw, rc, createdAt: Date.now(), syncedAt: 0 };
        saveUsers(); signups.hit(ip); signedInFrom(key, ip);
        return reply(201, { ...startSession(db.users[id]), recoveryCode: code });
      }
      if (req.method === 'POST' && what === 'signin') {
        const b = await body(req, 10_000);
        const { key } = cleanName(b.username);
        if (typeof b.password !== 'string' || !b.password || b.password.length > PW_MAX) throw fieldError('password', M.wrong, 401);
        const u = await checkSecret(req, key, b.password, 'password', M.wrong);
        return reply(200, startSession(u));
      }
      // Forgot password: the one-time recovery code sets a new password, signs out every phone and gives a new code.
      if (req.method === 'POST' && what === 'recover') {
        const b = await body(req, 10_000);
        const { key } = cleanName(b.username);
        const password = checkPassword(b.password);
        const u = await checkSecret(req, key, normCode(b.code), 'code', M.wrongCode);
        const code = newCode();
        [u.pw, u.rc] = await Promise.all([hash(password), hash(normCode(code))]);
        saveUsers(); endSessions(u.id);
        return reply(200, { ...startSession(u), recoveryCode: code });
      }
      if (req.method === 'POST' && what === 'signout') {
        const { tokenKey } = who(req);
        delete ss.sessions[tokenKey]; saveSessions();
        return reply(200, { ok: true });
      }
      if (req.method === 'GET' && what === 'me') {
        const { user } = who(req);
        return reply(200, { username: user.name, createdAt: user.createdAt, syncedAt: user.syncedAt || 0, on: on(), summary: progress.summary(loadProgress(user.id)), methods: methodsOf(user) });
      }
      if (req.method === 'POST' && what === 'sync') {
        const { user } = who(req);
        if (!on()) return reply(403, { error: M.off, off: true });
        const b = await body(req, 8_000_000); // progress and base, each with learning progress, Saved and Simran at their limits
        // Signed in still? The account may have been deleted (or signed out) while this large body was arriving; its
        // progress file must not be written again after Delete account removed it.
        if (who(req).user !== user) throw fieldError('token', M.signIn, 401);
        // Saved items and Simran are taken only while feat_sync_saved_simran is on; what the server already has is kept.
        // skipped tells the phone which of them were not taken, so it leaves its own copy of those as it is.
        const skipped = [], tooBig = [];
        if (config().feat_sync_saved_simran !== 'on') {
          for (const p of [b.progress, b.base]) if (p && typeof p === 'object') { delete p.saved; delete p.simran; }
          skipped.push('saved', 'simran');
        }
        const stored = loadProgress(user.id);
        const merged = progress.merge(stored, b.progress, b.base);
        // Each has its own size limit, so a very long saved list never stops learning progress from saving.
        for (const s of ['saved', 'simran']) {
          if (!merged[s] || (Buffer.byteLength(JSON.stringify(merged[s])) <= progress.SECTION_MAX_BYTES[s] && !(s === 'saved' && progress.savedOverLimit(merged[s])))) continue;
          if (stored[s]) merged[s] = stored[s]; else delete merged[s];
          if (!skipped.includes(s)) skipped.push(s);
          tooBig.push(s);
        }
        const { saved: _s, simran: _m, ...learning } = merged;
        if (Buffer.byteLength(JSON.stringify(learning)) > progress.MAX_BYTES) throw fieldError('progress', M.big, 413);
        fs.mkdirSync(progressDir, { recursive: true, mode: 0o700 });
        writeJson(progressFile(user.id), merged);
        user.syncedAt = Date.now(); saveUsers();
        return reply(200, { progress: merged, syncedAt: user.syncedAt, ...(skipped.length ? { skipped } : {}), ...(tooBig.length ? { tooBig } : {}) });
      }
      if (req.method === 'GET' && what === 'export') {
        const { user } = who(req);
        return send(res, 200, { format: 'sangat-saathi-my-data', exportedAt: new Date().toISOString(), username: user.name, createdAt: new Date(user.createdAt).toISOString(),
          signInMethods: methodsOf(user), ...(user.google ? { googleId: user.google } : {}), ...(user.apple ? { appleId: user.apple } : {}),
          lastSaved: user.syncedAt ? new Date(user.syncedAt).toISOString() : null, progress: loadProgress(user.id),
          ...(hooks.exportData && hooks.exportData(user.id) ? { points: hooks.exportData(user.id) } : {}) },
        { 'Cache-Control': 'no-store', 'Content-Disposition': 'attachment; filename="sangat-saathi-my-data.json"' });
      }
      if (req.method === 'DELETE' && !what) {
        const { user } = who(req);
        const b = await body(req, 10_000);
        if (user.pw) {
          if (typeof b.password !== 'string' || b.password.length > PW_MAX) throw fieldError('password', M.wrongPw, 403);
          await checkSecret(req, user.key, b.password, 'password', M.wrongPw, 403);
        } else if ((await checkSocial(req, b)) !== user[b.provider]) throw fieldError('social', M.socialBad, 403);
        if (user.apple && b.appleCode) await provider.revokeApple(b.appleCode);
        fs.rmSync(progressFile(user.id), { force: true });
        if (hooks.onDelete) hooks.onDelete(user.id);
        delete db.users[user.id]; usual.delete(user.key); saveUsers(); endSessions(user.id);
        return reply(200, { ok: true });
      }
      return reply(404, { error: 'not found' });
    } catch (e) {
      // Messages written for people are shown; a fault inside the server (a file error with its path, engine text)
      // answers a plain 500 and goes to the log only (backend/httperror.js, docs/BACKEND-SECURITY.md).
      const a = httpError.describe(e);
      if (a.internal) console.error(`${req.method} /api/account/${parts.slice(2).join('/').slice(0, 100)} failed:`, e && e.stack ? e.stack : e);
      return reply(a.status, { ...a.body, ...(e && e.expired ? { expired: true } : {}) });
    }
  }

  // Counts only: the dashboard never sees usernames, passwords or anybody's progress.
  function counts() {
    const now = Date.now(), month = now - 30 * 24 * 3600 * 1000;
    const users = Object.values(db.users);
    const live = new Set(Object.values(ss.sessions).filter((s) => s.exp > now).map((s) => s.user));
    return {
      on: on(),
      accounts: users.length,
      withPassword: users.filter((u) => u.pw).length,
      withGoogle: users.filter((u) => u.google).length,
      withApple: users.filter((u) => u.apple).length,
      withProgress: users.filter((u) => u.syncedAt).length,
      signedIn: users.filter((u) => live.has(u.id)).length,
      newLast30Days: users.filter((u) => u.createdAt >= month).length,
      savedLast30Days: users.filter((u) => u.syncedAt >= month).length,
    };
  }

  return { publicRoute, counts, who, hooks };
}

module.exports = { routes, cleanName, checkPassword, normCode, newCode, hash, verify, SESSION_MS, PW_MIN };
