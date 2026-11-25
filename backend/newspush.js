// News alerts delivery (feat_news_alerts): Expo push for the phone app and Web Push (VAPID) for the web app.
// Zero dependencies: Web Push payload encryption (RFC 8291, aes128gcm) and the VAPID token (RFC 8292, ES256) are made
// with Node's own crypto.
//
// Keys come only from the server's environment, never from a file or the app:
//   EXPO_ACCESS_TOKEN                                   Expo push (phone). Without it, phone delivery is off.
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT  Web Push (web). Without all three, web delivery is off.
// Make a VAPID key pair once with: node backend/newspush.js keys
//
// What is stored (DATA_DIR/news-push.json): the anonymous push token (Expo) or push subscription (web: endpoint and
// its two public keys), and the day it was added. Nothing about the person. A token is deleted when the app turns
// alerts off, or when the push service says it is no longer valid.
'use strict';
const fs = require('fs');
const crypto = require('crypto');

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
function makeVapidKeys() {
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  return { publicKey: b64u(ecdh.getPublicKey()), privateKey: b64u(ecdh.getPrivateKey()) };
}
function vapidFromEnv(env) {
  const pub = String(env.VAPID_PUBLIC_KEY || '').trim(), priv = String(env.VAPID_PRIVATE_KEY || '').trim(), subject = String(env.VAPID_SUBJECT || '').trim();
  if (!pub || !priv || !/^(mailto:|https:\/\/)/.test(subject)) return null;
  const p = fromB64u(pub), d = fromB64u(priv);
  if (p.length !== 65 || p[0] !== 4 || d.length !== 32) { console.error('News: VAPID keys are not valid; web alerts are off'); return null; }
  try {
    const key = crypto.createPrivateKey({ key: { kty: 'EC', crv: 'P-256', d: b64u(d), x: b64u(p.subarray(1, 33)), y: b64u(p.subarray(33)) }, format: 'jwk' });
    return { publicKey: b64u(p), key, subject };
  } catch { console.error('News: VAPID keys are not valid; web alerts are off'); return null; }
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
const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
function tokenStore(file) {
  let data = { expo: [], web: [] };
  try {
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    data.expo = (Array.isArray(j.expo) ? j.expo : []).filter((r) => r && cleanExpoToken(r.token));
    data.web = (Array.isArray(j.web) ? j.web : []).map((r) => (r && cleanSubscription({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }) ? r : null)).filter(Boolean);
  } catch {}
  const save = () => { try { fs.writeFileSync(file + '.tmp', JSON.stringify(data)); fs.renameSync(file + '.tmp', file); } catch (e) { console.error('News: push tokens not saved:', e.code || 'error'); } };
  return {
    addExpo(token, now) {
      if (data.expo.some((r) => r.token === token)) return false;
      if (data.expo.length + data.web.length >= MAX_TOKENS) throw Object.assign(new Error('Alerts are full just now. Please try again later.'), { status: 503 });
      data.expo.push({ token, added: dayOf(now) }); save(); return true;
    },
    addWeb(sub, now) {
      const i = data.web.findIndex((r) => r.endpoint === sub.endpoint);
      if (i >= 0) { data.web[i] = { ...sub, added: data.web[i].added }; save(); return false; }
      if (data.expo.length + data.web.length >= MAX_TOKENS) throw Object.assign(new Error('Alerts are full just now. Please try again later.'), { status: 503 });
      data.web.push({ ...sub, added: dayOf(now) }); save(); return true;
    },
    remove({ token, endpoint }) {
      const n = data.expo.length + data.web.length;
      if (token) data.expo = data.expo.filter((r) => r.token !== token);
      if (endpoint) data.web = data.web.filter((r) => r.endpoint !== endpoint);
      const removed = n - data.expo.length - data.web.length;
      if (removed) save();
      return removed;
    },
    expo: () => data.expo.map((r) => r.token),
    web: () => data.web.slice(),
    counts: () => ({ expo: data.expo.length, web: data.web.length }),
  };
}

// ---------- sending ----------
async function post(fetchImpl, url, opts) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), SEND_TIMEOUT_MS);
  try { return await fetchImpl(url, { ...opts, signal: ctl.signal }); } finally { clearTimeout(timer); }
}

// deps: { store, env, fetchImpl, now }. message: { title, body, url } (the paper's name, its own headline, its own link).
function sender(deps) {
  const env = deps.env || process.env;
  const fetchImpl = deps.fetchImpl || fetch;
  const now = deps.now || Date.now;
  const expoToken = String(env.EXPO_ACCESS_TOKEN || '').trim();
  const expoUrl = String(env.NEWS_EXPO_URL || '').trim() || EXPO_URL; // for tests only
  const vapid = vapidFromEnv(env);
  const channels = () => ({ expo: !!expoToken, web: !!vapid });

  async function sendExpo(message) {
    const tokens = deps.store.expo();
    const out = { sent: 0, failed: 0, removed: 0 };
    for (let i = 0; i < tokens.length; i += EXPO_CHUNK) {
      const chunk = tokens.slice(i, i + EXPO_CHUNK);
      const msgs = chunk.map((to) => ({ to, title: message.title, body: message.body, data: { kind: KIND, url: message.url }, sound: 'default', priority: 'high', channelId: 'news' }));
      try {
        const r = await post(fetchImpl, expoUrl, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${expoToken}` }, body: JSON.stringify(msgs) });
        if (!r.ok) { out.failed += chunk.length; console.error(`News: Expo push answered HTTP ${r.status}`); continue; }
        const j = await r.json().catch(() => ({}));
        const tickets = Array.isArray(j && j.data) ? j.data : [];
        chunk.forEach((token, n) => {
          const t = tickets[n] || {};
          if (t.status === 'ok') out.sent++;
          else { out.failed++; if (t.details && t.details.error === 'DeviceNotRegistered') out.removed += deps.store.remove({ token }); }
        });
      } catch { out.failed += chunk.length; console.error('News: Expo push not reached'); }
    }
    return out;
  }

  async function sendWeb(message) {
    const subs = deps.store.web();
    const out = { sent: 0, failed: 0, removed: 0 };
    const payload = JSON.stringify({ kind: KIND, title: message.title, body: message.body, url: message.url });
    let next = 0;
    const worker = async () => {
      while (next < subs.length) {
        const sub = subs[next++];
        try {
          const r = await post(fetchImpl, sub.endpoint, {
            method: 'POST',
            headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(WEB_TTL), Urgency: 'high',
              Authorization: `vapid t=${vapidToken(vapid, sub.endpoint, now())}, k=${vapid.publicKey}` },
            body: encryptPayload(sub, payload),
          });
          if (r.status === 404 || r.status === 410) { out.failed++; out.removed += deps.store.remove({ endpoint: sub.endpoint }); }
          else if (r.ok) out.sent++; else out.failed++;
        } catch { out.failed++; }
      }
    };
    await Promise.all(Array.from({ length: Math.min(5, subs.length) }, worker));
    return out;
  }

  async function send(message) {
    const c = channels();
    const expo = c.expo ? await sendExpo(message) : null;
    const web = c.web ? await sendWeb(message) : null;
    return { expo, web };
  }
  return { send, channels, vapidPublicKey: () => (vapid ? vapid.publicKey : '') };
}

module.exports = { EXPO_URL, KIND, PUSH_HOSTS, cleanExpoToken, cleanEndpoint, cleanSubscription, makeVapidKeys, vapidFromEnv, vapidToken, encryptPayload, tokenStore, sender };

if (require.main === module && process.argv[2] === 'keys') {
  const k = makeVapidKeys();
  console.log(`Put these in the server's environment (not in the repo):\nVAPID_PUBLIC_KEY=${k.publicKey}\nVAPID_PRIVATE_KEY=${k.privateKey}\nVAPID_SUBJECT=mailto:you@example.com`);
}
