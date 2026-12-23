// Calendar reminders that reach a browser while its page is closed (feat_reminders_fix). Zero dependencies.
//
// A web page cannot wake itself up, so the server sends each reminder at its time as a Web Push alert. The page sends
// its push subscription and the next times of its reminders (it works them out itself, in the person's own time zone,
// with src/calendar/remind.ts); the server only keeps that list and sends what has come due. The phone app does not
// use this: it schedules its own notifications, which arrive with the app closed.
//
// Keys: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT from the environment when set (the same as news alerts);
// otherwise a key pair made once and kept in DATA_DIR/remind-vapid.json, so it works with nothing to set up. The
// subject is VAPID_SUBJECT, or the https address of the app the subscription came from.
//
// What is kept (DATA_DIR/remind-push.json): the subscription (endpoint and its two public keys), and for each coming
// reminder its time, title, short text and tag. Nothing else about the person. Removed when the page turns reminders
// off, when the person removes their last reminder, or when the push service says the subscription is gone.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { writeAtomic } = require('./atomicjson');
const np = require('./newspush');

const KIND = 'sangat-saathi-reminder';
const MAX_SUBS = 20000;
const MAX_FIRES = 200; // per browser
const AHEAD_MS = 400 * 86400000; // times further ahead than this are not kept (the page sends them again later)
const LATE_MS = 6 * 3600000; // a reminder that could not be sent within 6 hours of its time is dropped, not sent late
const TTL = 6 * 3600; // seconds a push service keeps an alert for a browser that is offline
const TICK_MS = 30000;

const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const idOf = (endpoint) => crypto.createHash('sha1').update(endpoint).digest('hex').slice(0, 16);
const fieldError = (field, msg, status = 400) => Object.assign(new Error(msg), { field, status });

// The times the page sends: [{ at (ms), title, body, tag }], only future ones within AHEAD_MS, sorted, no repeats.
function cleanFires(raw, now) {
  if (!Array.isArray(raw)) throw fieldError('fires', 'fires must be a list');
  const seen = new Set();
  const out = [];
  for (const f of raw.slice(0, MAX_FIRES * 2)) {
    if (!f || typeof f !== 'object') continue;
    const at = Number(f.at);
    if (!Number.isFinite(at) || at < now - 60000 || at > now + AHEAD_MS) continue;
    const title = clip(f.title, 80), body = clip(f.body, 200), tag = clip(f.tag, 80) || `r:${at}`;
    if (!title || seen.has(tag)) continue;
    seen.add(tag);
    out.push({ at: Math.round(at), title, body, tag });
  }
  return out.sort((a, b) => a.at - b.at).slice(0, MAX_FIRES);
}

function create(dataDir, { env = process.env, fetchImpl = (...a) => fetch(...a), now = Date.now, log = (m) => console.log(m) } = {}) {
  const file = path.join(dataDir, 'remind-push.json');
  const keyFile = path.join(dataDir, 'remind-vapid.json');
  let subs = {};
  try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); subs = j && typeof j.subs === 'object' && j.subs ? j.subs : {}; } catch {}
  // Keep only rows that still pass the checks (a hand-edited or damaged file never sends anywhere it should not).
  for (const [id, s] of Object.entries(subs)) {
    const c = s && np.cleanSubscription({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } });
    if (!c || idOf(c.endpoint) !== id) delete subs[id]; else subs[id] = { ...c, origin: clip(s.origin, 200), fires: Array.isArray(s.fires) ? s.fires.filter((f) => f && Number.isFinite(f.at) && f.title) : [] };
  }
  const save = () => {
    try { fs.writeFileSync(file + '.tmp', JSON.stringify({ subs })); fs.renameSync(file + '.tmp', file); } catch (e) { log(`Reminders: not saved (${e.code || 'error'})`); }
  };

  // The VAPID key: from the environment, else made once and kept.
  let own = null;
  function vapid(origin) {
    const fromEnv = np.vapidFromEnv(env);
    if (fromEnv) return fromEnv;
    if (!own) {
      try { own = JSON.parse(fs.readFileSync(keyFile, 'utf8')); } catch { own = null; }
      if (!own || !own.publicKey || !own.privateKey) {
        own = np.makeVapidKeys();
        try { writeAtomic(keyFile, JSON.stringify(own), { mode: 0o600 }); } catch (e) { log(`Reminders: key not saved (${e.code || 'error'})`); }
      }
    }
    const subject = String(env.VAPID_SUBJECT || '').trim() || (/^https:\/\//.test(origin || '') ? origin : 'https://github.com/genius2737/sikhsangat');
    return np.vapidFromEnv({ VAPID_PUBLIC_KEY: own.publicKey, VAPID_PRIVATE_KEY: own.privateKey, VAPID_SUBJECT: subject });
  }
  const publicKey = () => { const v = vapid(''); return v ? v.publicKey : ''; };

  // The page's subscription and its coming reminders, replacing what was kept for it. No reminders: forgotten.
  function sync(body, origin) {
    const sub = np.cleanSubscription(body && body.subscription);
    if (!sub) throw fieldError('subscription', 'Not a browser push subscription');
    const fires = cleanFires(body.fires, now());
    const id = idOf(sub.endpoint);
    if (!fires.length) { if (subs[id]) { delete subs[id]; save(); } return { kept: 0 }; }
    if (!subs[id] && Object.keys(subs).length >= MAX_SUBS) throw fieldError('subscription', 'Reminders are full just now. Please try again later.', 503);
    const o = /^https:\/\/[^/\s]+$/.test(String(origin || '')) ? String(origin) : (subs[id] && subs[id].origin) || '';
    subs[id] = { ...sub, origin: o, fires };
    save();
    return { kept: fires.length };
  }
  function forget(endpoint) {
    const e = np.cleanEndpoint(endpoint);
    const id = e && idOf(e);
    if (!id || !subs[id]) return 0;
    delete subs[id]; save(); return 1;
  }

  // Sends what has come due. A gone subscription (404, 410) is forgotten; other failures are tried at the next tick
  // until the reminder is LATE_MS late.
  let busy = false;
  async function tick() {
    if (busy) return { sent: 0, failed: 0, dropped: 0 };
    busy = true;
    const out = { sent: 0, failed: 0, dropped: 0 };
    try {
      const t = now();
      let changed = false;
      for (const [id, s] of Object.entries(subs)) {
        const due = s.fires.filter((f) => f.at <= t);
        if (!due.length) continue;
        const late = due.filter((f) => t - f.at > LATE_MS);
        const send = due.filter((f) => t - f.at <= LATE_MS);
        const done = new Set(late.map((f) => f.tag));
        out.dropped += late.length;
        const v = vapid(s.origin);
        for (const f of send) {
          if (!v) { out.failed++; continue; }
          try {
            const payload = JSON.stringify({ kind: KIND, title: f.title, body: f.body, tag: f.tag, path: '/calendar' });
            const r = await fetchImpl(s.endpoint, {
              method: 'POST',
              headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(TTL), Urgency: 'high', Topic: crypto.createHash('sha1').update(f.tag).digest('hex').slice(0, 32),
                Authorization: `vapid t=${np.vapidToken(v, s.endpoint, t)}, k=${v.publicKey}` },
              body: np.encryptPayload(s, payload),
            });
            if (r.status === 404 || r.status === 410) { delete subs[id]; changed = true; out.failed++; break; }
            if (r.ok) { out.sent++; done.add(f.tag); } else out.failed++;
          } catch { out.failed++; }
        }
        if (subs[id] && done.size) { subs[id] = { ...subs[id], fires: subs[id].fires.filter((f) => !done.has(f.tag)) }; changed = true; }
        if (subs[id] && !subs[id].fires.length) { delete subs[id]; changed = true; }
      }
      if (changed) save();
    } finally { busy = false; }
    return out;
  }

  let timer = null;
  const start = (isOn) => {
    if (timer) return;
    timer = setInterval(() => { if (isOn()) tick().catch(() => {}); }, TICK_MS);
    if (timer.unref) timer.unref();
    if (isOn()) tick().catch(() => {});
  };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };

  return { publicKey, sync, forget, tick, start, stop, count: () => Object.keys(subs).length, fires: (endpoint) => { const e = np.cleanEndpoint(endpoint); const s = e && subs[idOf(e)]; return s ? s.fires.slice() : []; } };
}

module.exports = { KIND, create, cleanFires, MAX_FIRES, AHEAD_MS, LATE_MS, TICK_MS };
