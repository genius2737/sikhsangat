// Alerts delivery (news, feat_news_alerts; Hukamnama, feat_hukamnama_alert): Expo push for the phone app and Web Push
// (VAPID) for the web app. Who gets what and when is decided in backend/alerts.js.
// Zero dependencies: Web Push payload encryption (RFC 8291, aes128gcm) and the VAPID token (RFC 8292, ES256) are made
// with Node's own crypto.
//
// Nothing has to be set up. The keys can still come from the server's environment:
//   EXPO_ACCESS_TOKEN                                   optional: sent with Expo pushes when the Expo account asks for it.
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT  Web Push. Without them the server makes a key pair of its own once
//                                                       and keeps it in DATA_DIR/remind-vapid.json (calendar reminders use the same
//                                                       pair: a browser has one push address for the whole app, made for one key).
// Make a VAPID key pair by hand with: node backend/newspush.js keys
//
// What is stored (DATA_DIR/news-push.json): the anonymous push token (Expo) or push subscription (web: endpoint and
// its two public keys), the day it was added, and what its owner asked to be told about (backend/alerts.js). No name, no
// account, no address. A row is deleted when everything is turned off, or when the push service says it is no longer valid.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { readStore, writeAtomic } = require('./atomicjson');

const EXPO_URL = 'https://exp.host/--/api/v2/push/send';
const EXPO_CHUNK = 100; // Expo takes at most 100 messages per request
const WEB_TTL = 12 * 3600; // seconds a push service keeps an alert for a phone that is offline
const SEND_TIMEOUT_MS = 15_000;
const MAX_TOKENS = 200_000;
const KIND = 'sangat-saathi-news';
// Web Push endpoints are accepted only from the browsers' own push services, so the server never posts elsewhere.
const PUSH_HOSTS = ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'push.services.mozilla.com', 'push.apple.com', 'notify.windows.com'];

const b64u = (buf) => Buffer.from(buf).toString('base64url');
const fromB64u = (s) => Buffer.from(String(s || ''), 'base64url');

// ---------- checking what the app sends ----------
const EXPO_TOKEN = /^Expo(nent)?PushToken\[[A-Za-z0-9_-]{10,200}\]$/;
function cleanExpoToken(v) { const t = typeof v === 'string' ? v.trim() : ''; return EXPO_TOKEN.test(t) ? t : null; }
function pushHostOk(host) { return PUSH_HOSTS.some((h) => host === h || host.endsWith('.' + h)); }
// An https endpoint of a known browser push service, or null.
function cleanEndpoint(v) {
  let u; try { u = new URL(String(v || '')); } catch { return null; }
  return u.protocol === 'https:' && pushHostOk(u.hostname) && u.href.length <= 1000 ? u.href : null;
}
// { endpoint, keys: { p256dh, auth } } as the browser's PushSubscription.toJSON() gives it, or null.
function cleanSubscription(v) {
  if (!v || typeof v !== 'object') return null;
  const endpoint = cleanEndpoint(v.endpoint);
  if (!endpoint) return null;
  const k = v.keys || {};
  const p = fromB64u(k.p256dh), a = fromB64u(k.auth);
  if (p.length !== 65 || p[0] !== 4 || a.length !== 16) return null;
  return { endpoint, p256dh: b64u(p), auth: b64u(a) };
}

// ---------- VAPID ----------
// The key pair as base64url: public = the 65-byte uncompressed point, private = the 32-byte scalar.
// Node leaves out the zeros a private key begins with (one key in 256), and a key is 32 bytes: they are put back, also on a key
// that was stored without them, or a server could make itself a key it then refuses, with web alerts off for good.
const full = (d) => (d.length > 0 && d.length < 32 && d.length >= 28 ? Buffer.concat([Buffer.alloc(32 - d.length), d]) : d);
function makeVapidKeys() {
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  return { publicKey: b64u(ecdh.getPublicKey()), privateKey: b64u(full(ecdh.getPrivateKey())) };
}
function vapidFromEnv(env) {
  const pub = String(env.VAPID_PUBLIC_KEY || '').trim(), priv = String(env.VAPID_PRIVATE_KEY || '').trim(), subject = String(env.VAPID_SUBJECT || '').trim();
  if (!pub || !priv || !/^(mailto:|https:\/\/)/.test(subject)) return null;
  const p = fromB64u(pub), d = full(fromB64u(priv));
  if (p.length !== 65 || p[0] !== 4 || d.length !== 32) { console.error('News: VAPID keys are not valid; web alerts are off'); return null; }
  try {
    const key = crypto.createPrivateKey({ key: { kty: 'EC', crv: 'P-256', d: b64u(d), x: b64u(p.subarray(1, 33)), y: b64u(p.subarray(33)) }, format: 'jwk' });
    return { publicKey: b64u(p), key, subject };
  } catch { console.error('News: VAPID keys are not valid; web alerts are off'); return null; }
}
// The key this server signs with: from the environment, else its own pair, made once and kept. The subject is VAPID_SUBJECT,
// or the https address of the app the subscription came from.
function vapidKeeper(dataDir, { env = process.env, log = (m) => console.log(m) } = {}) {
  const keyFile = path.join(dataDir, 'remind-vapid.json');
  let own = null;
  const get = (origin) => {
    const fromEnv = vapidFromEnv(env);
    if (fromEnv) return fromEnv;
    if (!own) {
      try { own = readStore(keyFile); } catch { own = null; }
      if (!own || !own.publicKey || !own.privateKey) {
        own = makeVapidKeys();
        try { writeAtomic(keyFile, JSON.stringify(own), { mode: 0o600 }); } catch (e) { log(`Alerts: key not saved (${e.code || 'error'})`); }
      }
    }
    const subject = String(env.VAPID_SUBJECT || '').trim() || (/^https:\/\//.test(origin || '') ? origin : 'https://github.com/genius2737/sikhsangat');
    return vapidFromEnv({ VAPID_PUBLIC_KEY: own.publicKey, VAPID_PRIVATE_KEY: own.privateKey, VAPID_SUBJECT: subject });
  };
  return { get, publicKey: () => { const v = get(''); return v ? v.publicKey : ''; } };
}
function vapidToken(vapid, endpoint, nowMs) {
  const aud = new URL(endpoint).origin;
  const head = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const claims = b64u(JSON.stringify({ aud, exp: Math.floor(nowMs / 1000) + 12 * 3600, sub: vapid.subject }));
  const sig = crypto.sign('sha256', Buffer.from(`${head}.${claims}`), { key: vapid.key, dsaEncoding: 'ieee-p1363' });
  return `${head}.${claims}.${b64u(sig)}`;
}

// ---------- RFC 8291 payload encryption (aes128gcm, one record) ----------
const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();
function encryptPayload(sub, plaintext, { salt = crypto.randomBytes(16), ecdh = null } = {}) {
  const uaPublic = fromB64u(sub.p256dh), authSecret = fromB64u(sub.auth);
  const as = ecdh || crypto.createECDH('prime256v1');
  if (!ecdh) as.generateKeys();
  const asPublic = as.getPublicKey();
  const shared = as.computeSecret(uaPublic);
  const prkKey = hmac(authSecret, shared);
  const ikm = hmac(prkKey, Buffer.concat([Buffer.from('WebPush: info\0'), uaPublic, asPublic, Buffer.from([1])]));
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.concat([Buffer.from('Content-Encoding: aes128gcm\0'), Buffer.from([1])])).subarray(0, 16);
  const nonce = hmac(prk, Buffer.concat([Buffer.from('Content-Encoding: nonce\0'), Buffer.from([1])])).subarray(0, 12);
  const cipher = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const body = Buffer.concat([cipher.update(Buffer.concat([Buffer.from(plaintext), Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([asPublic.length]), asPublic, body]);
}

// ---------- the token store ----------
// A row: { token } or { endpoint, p256dh, auth }, with { added }, and what backend/alerts.js keeps beside it (its own
// fields, checked there when they are written). A row with none of those fields signed up before papers could be chosen.
const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
function tokenStore(file) {
  let data = { expo: [], web: [] };
  try {
    const j = readStore(file);
    data.expo = (Array.isArray(j.expo) ? j.expo : []).filter((r) => r && cleanExpoToken(r.token));
    data.web = (Array.isArray(j.web) ? j.web : []).map((r) => (r && cleanSubscription({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }) ? r : null)).filter(Boolean);
  } catch {}
  const save = () => { try { writeAtomic(file, JSON.stringify(data)); } catch (e) { console.error('News: push tokens not saved:', e.code || 'error'); } };
  const same = (r, who) => (who.token ? r.token === who.token : r.endpoint === who.endpoint);
  const listOf = (who) => (who.token ? data.expo : data.web);
  const find = (who) => listOf(who).find((r) => same(r, who)) || null;
  // Adds or refreshes a phone ({ token }) or browser (its subscription); `extra` are the fields of backend/alerts.js.
  function put(who, extra, now) {
    const old = find(who);
    if (!old && data.expo.length + data.web.length >= MAX_TOKENS) throw Object.assign(new Error('Alerts are full just now. Please try again later.'), { status: 503 });
    const row = Object.assign(old || { added: dayOf(now) }, who, extra);
    if (!old) listOf(who).push(row);
    save(); return !old;
  }
  return {
    addExpo: (token, now) => (find({ token }) ? false : put({ token }, null, now)),
    addWeb: (sub, now) => put(sub, null, now),
    put, find, save,
    remove({ token, endpoint }) {
      const n = data.expo.length + data.web.length;
      if (token) data.expo = data.expo.filter((r) => r.token !== token);
      if (endpoint) data.web = data.web.filter((r) => r.endpoint !== endpoint);
      const removed = n - data.expo.length - data.web.length;
      if (removed) save();
      return removed;
    },
    rows: () => [...data.expo, ...data.web],
    counts: () => ({ expo: data.expo.length, web: data.web.length }),
  };
}

// ---------- sending ----------
async function post(fetchImpl, url, opts) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), SEND_TIMEOUT_MS);
  try { return await fetchImpl(url, { ...opts, signal: ctl.signal }); } finally { clearTimeout(timer); }
}

// deps: { store, vapid (vapidKeeper), origin(), env, fetchImpl, now }.
// message: { title, body, kind, url?, path?, tag?, channel?, topic? }. url: the paper's own page (phones open it in the app's
// viewer). path: the app's own screen for it.
const WEB_AT_ONCE = 20;
function sender(deps) {
  const env = deps.env || process.env;
  const fetchImpl = deps.fetchImpl || fetch;
  const now = deps.now || Date.now;
  const expoToken = String(env.EXPO_ACCESS_TOKEN || '').trim();
  const expoUrl = String(env.NEWS_EXPO_URL || '').trim() || EXPO_URL; // for tests only
  const bare = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v));

  // jobs: [{ row, message }] -> for each job { ok, gone, status }. A phone or browser the push service no longer knows is
  // taken off the list here.
  async function deliver(jobs) {
    const out = jobs.map(() => ({ ok: false, gone: false, status: 0 }));
    const drop = (i, who) => { out[i].gone = true; deps.store.remove(who); };
    const phones = [], browsers = [];
    jobs.forEach((j, i) => (j.row.token ? phones : browsers).push(i));
    const chunks = [];
    for (let at = 0; at < phones.length; at += EXPO_CHUNK) chunks.push(phones.slice(at, at + EXPO_CHUNK));
    while (chunks.length) {
      const chunk = chunks.shift();
      const msgs = chunk.map((i) => { const m = jobs[i].message; return { to: jobs[i].row.token, title: m.title, body: m.body, data: bare({ kind: m.kind || KIND, url: m.url, path: m.path }), sound: 'default', priority: 'high', channelId: m.channel || 'news', ttl: WEB_TTL }; });
      try {
        const r = await post(fetchImpl, expoUrl, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...(expoToken ? { Authorization: `Bearer ${expoToken}` } : {}) }, body: JSON.stringify(msgs) });
        for (const i of chunk) out[i].status = r.status;
        const j = await r.json().catch(() => ({}));
        // One token of another Expo project (anybody can send us one) makes Expo refuse the whole request. It is sent again in
        // halves, so everybody else still gets their alert.
        if (chunk.length > 1 && Array.isArray(j && j.errors) && j.errors.some((e) => e && e.code === 'PUSH_TOO_MANY_EXPERIENCE_IDS')) {
          const half = chunk.length >> 1; chunks.unshift(chunk.slice(0, half), chunk.slice(half)); continue;
        }
        if (!r.ok) { console.error(`News: Expo push answered HTTP ${r.status}`); continue; }
        const tickets = Array.isArray(j && j.data) ? j.data : [];
        chunk.forEach((i, n) => {
          const t = tickets[n] || {};
          if (t.status === 'ok') out[i].ok = true;
          else if (t.details && t.details.error === 'DeviceNotRegistered') drop(i, { token: jobs[i].row.token });
        });
      } catch { console.error('News: Expo push not reached'); }
    }
    const vapid = browsers.length ? deps.vapid.get(deps.origin ? deps.origin() : '') : null;
    let next = 0;
    const worker = async () => {
      while (next < browsers.length) {
        const i = browsers[next++], { row, message: m } = jobs[i];
        try {
          const r = await post(fetchImpl, row.endpoint, {
            method: 'POST',
            headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(WEB_TTL), Urgency: 'high', ...(m.topic ? { Topic: m.topic } : {}),
              Authorization: `vapid t=${vapidToken(vapid, row.endpoint, now())}, k=${vapid.publicKey}` },
            body: encryptPayload(row, JSON.stringify(bare({ kind: m.kind || KIND, title: m.title, body: m.body, url: m.url, path: m.path, tag: m.tag }))),
          });
          out[i].status = r.status;
          if (r.status === 404 || r.status === 410) drop(i, { endpoint: row.endpoint }); else out[i].ok = !!r.ok;
        } catch { /* not reached: neither ok nor gone */ }
      }
    };
    if (vapid) await Promise.all(Array.from({ length: Math.min(WEB_AT_ONCE, browsers.length) }, worker));
    return out;
  }
  // How it went, by phones and browsers: { expo: { sent, failed, removed }, web: { ... } }.
  function tally(jobs, results) {
    const t = { expo: { sent: 0, failed: 0, removed: 0 }, web: { sent: 0, failed: 0, removed: 0 } };
    results.forEach((r, i) => { const x = t[jobs[i].row.token ? 'expo' : 'web']; if (r.ok) x.sent++; else x.failed++; if (r.gone) x.removed++; });
    return t;
  }
  // One message to everybody in `rows`.
  async function send(message, rows = deps.store.rows()) {
    const jobs = rows.map((row) => ({ row, message }));
    return tally(jobs, await deliver(jobs));
  }
  return { send, deliver, tally };
}

module.exports = { EXPO_URL, KIND, PUSH_HOSTS, cleanExpoToken, cleanEndpoint, cleanSubscription, makeVapidKeys, vapidFromEnv, vapidKeeper, vapidToken, encryptPayload, tokenStore, sender };

if (require.main === module && process.argv[2] === 'keys') {
  const k = makeVapidKeys();
  console.log(`Only if you want keys of your own: put these in the server's environment (not in the repo):\nVAPID_PUBLIC_KEY=${k.publicKey}\nVAPID_PRIVATE_KEY=${k.privateKey}\nVAPID_SUBJECT=mailto:you@example.com`);
}
