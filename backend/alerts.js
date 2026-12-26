// Alerts people ask for in the app: new stories of all papers or of the papers they choose (feat_news_alerts), and "today's
// Hukamnama has come" (feat_hukamnama_alert). They reach a website whose page is closed (Web Push) and the phone app (Expo
// push); backend/newspush.js does the sending, this file decides who gets what and when. Zero dependencies.
//
// Public API:
//   GET    /api/alerts   -> { news, hukamnama, important, papers, perDay, gapMinutes, quiet, vapidKey }   what is offered
//   POST   /api/alerts   { kind: 'expo', token } | { kind: 'web', subscription }, with
//                        { news: { papers: 'all' | 'important' | [ids], except, skip, calm } | null, hukamnama: true | false,
//                          quiet, tz, lang }                          the whole choice of this phone or browser, each time
//   DELETE /api/alerts   { token } | { endpoint }                     everything off: the row is deleted
// Admin API (dashboard sign-in), counts only, never a subscriber:
//   GET  /api/admin/alerts          how many people, per paper, the last sends and how they went
//   POST /api/admin/alerts/test     { subscription, what: 'news' | 'hukamnama' }   one real push to the browser that asked
//
// News, so that nobody is flooded:
//   - The stories that came since a person's last alert go out as ONE alert: the newest headline, and how many there are.
//   - At least GAP_MS between two alerts of one person, and at most news_alerts_per_day (App settings) in their own day.
//     What is over the limit waits and is part of their next alert, until it is a day old.
//   - None from 22:00 to 06:00 in the person's own time zone unless they turned that off; those wait for the morning.
//   - The app's own rules hold: a headline hidden in the dashboard, a source switched off, the Sikh filter, the person's
//     hidden sources and topics, and the calm view (backend/newscalm.js). One story told by two papers alerts once.
//   - The SGPC's daily Hukamnama post is not alerted to somebody who has the Hukamnama alert: one Hukamnama, one alert.
//   - Only stories that are new: the first read of a feed, and anything published more than FRESH_MS before it was first
//     seen, is never an alert. Which story each person has been told of is saved before sending, so a restart repeats nothing.
// The rare alerts that a small model picks (backend/news.js) go only to people who chose "important news only".
//
// The Hukamnama: once a day, when this server has the day's text (backend/dailyhukamnama.js), after the person's quiet hours.
//
// What is stored: DATA_DIR/news-push.json (backend/newspush.js) and DATA_DIR/alerts.json (the ids of new stories, the day
// of the last Hukamnama, and a log of sends with counts).
'use strict';
const fs = require('fs');
const path = require('path');
const { writeAtomic } = require('./atomicjson');
const push = require('./newspush');
const calm = require('./newscalm');
const { say } = require('./alertwords');

const HOUR = 3600 * 1000;
const FRESH_MS = 12 * HOUR; // a story published longer ago than this when it is first seen is not news
const KEEP_MS = 24 * HOUR; // a story waiting longer than this (quiet hours, the daily limit) is dropped
const GAP_MS = HOUR; // between two news alerts of one person
const HUKAM_MS = 18 * HOUR; // the Hukamnama alert is not sent later than this after the Hukamnama came
const OWN_WAIT_MS = 5 * 60 * 1000; // the owner's own item: time to correct or delete it first
const TRIES = 3; // sends to one person that fail (not reached, 5xx) before those stories are given up
const TOLD_MS = 60 * 24 * HOUR; // how long the ids of stories are remembered, so one that comes back is not new
const QUIET_FROM = 22, QUIET_TO = 6; // hours of the person's own clock
const PER_DAY = 6, PER_DAY_MAX = 48;
const TICK_MS = 60 * 1000;
const LOG_KEEP = 60;
const CHANGES_PER_HOUR = 300; // from one address: a school or an office shares one, and so does a server behind a proxy
const NEWS_KIND = push.KIND, HUKAM_KIND = 'sangat-saathi-hukamnama';

const checkPerDay = (v) => (/^\d{1,2}$/.test(String(v)) && Number(v) >= 1 && Number(v) <= PER_DAY_MAX ? '' : `Use a whole number from 1 to ${PER_DAY_MAX}`);

// ---------- the person's own clock ----------
const clocks = new Map();
function clockOf(tz) {
  if (!clocks.has(tz)) clocks.set(tz, new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }));
  return clocks.get(tz);
}
const cleanZone = (v) => { const z = typeof v === 'string' ? v.trim() : ''; if (!z || z.length > 60) return 'Asia/Kolkata'; try { clockOf(z); return z; } catch { return 'Asia/Kolkata'; } };
function localTime(tz, ms) {
  const p = Object.fromEntries(clockOf(tz).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}
const quietAt = (row, ms) => { if (row.quiet === false) return false; const h = localTime(row.tz || 'Asia/Kolkata', ms).hour; return h >= QUIET_FROM || h < QUIET_TO; };

// ---------- a person's choice ----------
const ids = (v) => [...new Set((Array.isArray(v) ? v : []).filter((x) => typeof x === 'string' && /^[a-z0-9-]{1,40}$/i.test(x)))].slice(0, 60);
function cleanNews(v) {
  if (!v || typeof v !== 'object') return null;
  const papers = v.papers === 'all' || v.papers === 'important' ? v.papers : ids(v.papers);
  if (!papers.length) return null;
  return { papers, except: ids(v.except), skip: ids(v.skip), calm: v.calm !== false };
}
// A row from before papers could be chosen (an older app) gets the rare important alerts it signed up for.
const wantsImportant = (r) => (r.news === undefined && r.hukamnama === undefined) || (!!r.news && r.news.papers === 'important');
const wantsStories = (r) => !!r.news && r.news.papers !== 'important';
const follows = (n, source) => (n.papers === 'all' || n.papers.includes(source)) && !n.except.includes(source);

// What the alert says. `stories`: newest first. One story: its paper and headline, and a tap opens it. More: how many, with
// the newest headline, and a tap opens News.
function newsMessage(stories, lang) {
  const [top] = stories, n = stories.length;
  if (n === 1) return { kind: NEWS_KIND, title: top.sourceName, body: top.title, url: top.own ? '' : top.link, path: `/news-item?id=${top.id}`, tag: `news:${top.id}` };
  const names = new Set(stories.map((s) => s.source));
  const title = names.size === 1 ? say(lang, 'one', { name: top.sourceName, n }) : say(lang, 'many', { name: top.sourceName, m: names.size - 1, n });
  return { kind: NEWS_KIND, title, body: top.title, path: '/news', tag: `news:${top.id}` };
}
const hukamMessage = (date, lang) => ({ kind: HUKAM_KIND, title: say(lang, 'hukamTitle'), body: say(lang, 'hukamBody'), path: '/hukamnama', tag: `hukamnama:${date}`, topic: 'hukamnama', channel: 'reminders' });

// deps: { dataDir, config(), send, body, clientIp, env, fetchImpl, now, log }
function create({ dataDir, config, send, body, clientIp = () => '', env = process.env, fetchImpl = (...a) => fetch(...a), now = Date.now, log = (m) => console.log(m) }) {
  const file = path.join(dataDir, 'alerts.json');
  const read = () => { try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return j && typeof j === 'object' ? j : {}; } catch { return {}; } };
  const was = read();
  const S = {
    n: Number(was.n) || 0, // the number of the newest story; a person's `seen` is the number they have been told up to
    stories: Array.isArray(was.stories) ? was.stories.filter((x) => x && typeof x.id === 'string' && Number.isFinite(x.n)) : [],
    soon: Array.isArray(was.soon) ? was.soon.filter((x) => x && typeof x.id === 'string') : [], // the owner's own items, waiting OWN_WAIT_MS
    told: was.told && typeof was.told === 'object' ? was.told : {}, // story id -> when it was first seen
    hukam: was.hukam && typeof was.hukam === 'object' ? was.hukam : { date: '', at: 0 },
    origin: typeof was.origin === 'string' ? was.origin : '',
    log: Array.isArray(was.log) ? was.log : [],
  };
  const save = () => {
    const t = now();
    S.stories = S.stories.filter((x) => t - x.at < KEEP_MS);
    S.told = Object.fromEntries(Object.entries(S.told).filter(([, at]) => t - at < TOLD_MS));
    S.log = S.log.slice(-LOG_KEEP);
    try { writeAtomic(file, JSON.stringify(S)); } catch (e) { log(`Alerts: not saved (${e.code || 'error'})`); }
  };
  const store = push.tokenStore(path.join(dataDir, 'news-push.json'));
  const vapid = push.vapidKeeper(dataDir, { env, log });
  const delivery = push.sender({ store, vapid, origin: () => S.origin, env, fetchImpl, now });
  const written = (what, text, r) => { S.log.push({ at: now(), what, text: String(text || '').slice(0, 160), phones: r.expo, web: r.web }); };

  // Where the stories and the Hukamnama come from; set by backend/news.js and backend/server.js.
  //   news: { on(), paused(), important(), papers(), list() newest first, dedupe(list) }     hukam: { on(), date() }
  let news = null, hukam = null;
  const use = (x) => { if (x.news) news = x.news; if (x.hukam) hukam = x.hukam; };
  const newsOn = () => !!news && news.on();
  const hukamOn = () => !!hukam && hukam.on() && config().feat_hukamnama_alert === 'on';
  const perDay = () => { const v = config().news_alerts_per_day; return checkPerDay(v) ? PER_DAY : Number(v); };

  // ---------- new stories ----------
  // Stories a feed has just brought. first: the feed was never read before, so nothing in it is news. Every id is remembered
  // even while alerts are off, so switching them on tells nobody about yesterday.
  function newStories(list, { first = false, own = false } = {}) {
    if (!list.length) return;
    const t = now();
    for (const i of [...list].sort((a, b) => a.published - b.published)) {
      if (S.told[i.id]) continue;
      S.told[i.id] = t;
      if (first || !newsOn() || t - i.published > FRESH_MS) continue;
      if (own) S.soon.push({ id: i.id, source: i.source, due: t + OWN_WAIT_MS }); else S.stories.push({ n: ++S.n, id: i.id, source: i.source, at: t });
    }
    save();
  }
  // What a person's own News list shows, as alerts see it: story id -> the story. The oldest telling of a story is the one
  // kept, so a second paper's copy of it is never a second alert. People with the same choice share the answer.
  function shownTo(choice, cache) {
    const key = JSON.stringify(choice);
    if (!cache.has(key)) {
      const all = cache.get('') || news.list(); cache.set('', all);
      const mine = all.filter((i) => follows(choice, i.source) && !choice.skip.includes(i.topic));
      const kept = calm.calmList(mine, choice.calm, all).items;
      cache.set(key, new Map(news.dedupe([...kept].reverse()).map((i) => [i.id, i])));
    }
    return cache.get(key);
  }
  async function tickNews(t) {
    const due = S.soon.filter((x) => x.due <= t);
    if (due.length) { S.soon = S.soon.filter((x) => x.due > t); for (const x of due) S.stories.push({ n: ++S.n, id: x.id, source: x.source, at: t }); save(); }
    if (!newsOn() || news.paused()) return;
    const queue = S.stories.filter((x) => t - x.at < KEEP_MS);
    if (!queue.length) return;
    const top = S.n, limit = perDay(), cache = new Map(), jobs = [], back = [];
    for (const row of store.rows()) {
      if (!wantsStories(row) || (row.seen || 0) >= top) continue;
      const waiting = queue.filter((x) => x.n > (row.seen || 0));
      const shown = waiting.length ? shownTo(row.news, cache) : null;
      const mine = waiting.map((x) => shown.get(x.id)).filter((i) => i && !(row.hukamnama && i.hukamnama)).sort((a, b) => b.published - a.published);
      if (!mine.length) { row.seen = top; continue; }
      const day = localTime(row.tz, t).day, sent = row.day === day ? row.count || 0 : 0;
      if (quietAt(row, t) || sent >= limit || t - (row.last || 0) < GAP_MS) continue;
      back.push({ seen: row.seen || 0, day: row.day, count: row.count, last: row.last });
      Object.assign(row, { seen: top, day, count: sent + 1, last: t });
      jobs.push({ row, message: newsMessage(mine, row.lang), n: mine.length });
    }
    if (!jobs.length) return;
    store.save(); // who has been told what is on the disk before anything goes out: a restart now repeats nothing
    const results = await delivery.deliver(jobs);
    // Not reached, or the push service had trouble: the same stories are tried again at the next look, TRIES times in all.
    results.forEach((r, i) => again(jobs[i].row, r, 'tries', back[i]));
    store.save();
    const newest = jobs.reduce((a, b) => (b.n > a.n ? b : a)).message;
    written('news', newest.path === '/news' ? newest.title : `${newest.title}: ${newest.body}`, delivery.tally(jobs, results)); save();
  }
  function again(row, r, key, before) {
    if (r.ok || r.gone) { delete row[key]; return; }
    row[key] = (row[key] || 0) + 1;
    if (row[key] >= TRIES) { delete row[key]; return; }
    for (const [k, v] of Object.entries(before)) if (v === undefined) delete row[k]; else row[k] = v;
  }

  // ---------- the rare important alerts (backend/news.js picks them) ----------
  // Sent at once, but to somebody in their quiet hours when those end.
  async function sendImportant(message) {
    const t = now(), rows = store.rows().filter(wantsImportant), awake = rows.filter((r) => !quietAt(r, t));
    const m = { kind: NEWS_KIND, path: '/news', ...message };
    for (const r of rows) if (!awake.includes(r)) r.owed = { at: t, title: m.title, body: m.body, url: m.url, path: m.path };
    if (awake.length < rows.length) store.save();
    const res = await delivery.send(m, awake);
    written('important', `${m.title}: ${m.body}`, res); save();
    return res;
  }
  async function tickOwed(t) {
    const rows = store.rows().filter((r) => r.owed && !quietAt(r, t));
    if (!rows.length || !newsOn() || news.paused()) return;
    const jobs = [];
    for (const row of rows) { const { at, ...m } = row.owed; delete row.owed; if (t - at < FRESH_MS && wantsImportant(row)) jobs.push({ row, message: { kind: NEWS_KIND, ...m } }); }
    store.save();
    if (!jobs.length) return;
    written('important', `${jobs[0].message.title}: ${jobs[0].message.body}`, delivery.tally(jobs, await delivery.deliver(jobs))); save();
  }

  // ---------- the Hukamnama ----------
  async function tickHukam(t) {
    if (!hukamOn()) return;
    const date = hukam.date(); // today's date once its text is here, else ''
    if (!date) return;
    if (date > S.hukam.date) { S.hukam = { date, at: t }; save(); }
    if (date !== S.hukam.date || t - S.hukam.at > HUKAM_MS) return;
    const jobs = [], back = [];
    for (const row of store.rows()) {
      if (!row.hukamnama || row.hukamDay === date || quietAt(row, t)) continue;
      back.push({ hukamDay: row.hukamDay }); row.hukamDay = date;
      jobs.push({ row, message: hukamMessage(date, row.lang) });
    }
    if (!jobs.length) return;
    store.save();
    const results = await delivery.deliver(jobs);
    results.forEach((r, i) => again(jobs[i].row, r, 'hukamTries', back[i]));
    store.save();
    written('hukamnama', date, delivery.tally(jobs, results)); save();
  }

  let busy = null;
  function tick() {
    busy ||= (async () => { const t = now(); await tickNews(t); await tickOwed(t); await tickHukam(t); })().finally(() => { busy = null; });
    return busy;
  }
  let timer = null;
  const start = () => {
    if (timer) return;
    timer = setInterval(() => tick().catch((e) => log(`Alerts: ${e.message}`)), Number(env.ALERTS_TICK_MS) || TICK_MS); // ALERTS_TICK_MS: for tests only
    if (timer.unref) timer.unref();
  };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };

  // ---------- the app's routes ----------
  const hits = new Map(); // address -> times of the last hour, in memory only
  function tooMany(ip) {
    const t = now(), list = (hits.get(ip) || []).filter((x) => t - x < HOUR);
    if (list.length >= CHANGES_PER_HOUR) return true;
    list.push(t); hits.set(ip, list);
    if (hits.size > 5000) hits.clear();
    return false;
  }
  const head = { 'Cache-Control': 'no-store' };
  const who = (v) => {
    if (v.kind === 'expo') { const token = push.cleanExpoToken(v.token); return token ? { token } : null; }
    return v.kind === 'web' ? push.cleanSubscription(v.subscription) : null;
  };
  // Saves the whole choice of one phone or browser. Somebody new, or with other papers, is told of what comes from now on.
  function choose(id, v) {
    const old = store.find(id), n = cleanNews(v.news), h = v.hukamnama === true;
    if (!n && !h) { store.remove({ token: id.token, endpoint: id.endpoint }); return { news: null, hukamnama: false }; }
    const row = { news: n, hukamnama: h, quiet: v.quiet !== false, tz: cleanZone(v.tz), lang: ['pa', 'hi'].includes(v.lang) ? v.lang : 'en' };
    if (n && (!old || !old.news || JSON.stringify(old.news.papers) !== JSON.stringify(n.papers))) row.seen = S.n;
    if (h && !(old && old.hukamnama)) row.hukamDay = (hukamOn() && hukam.date()) || S.hukam.date;
    store.put(id, row, now());
    return { news: n, hukamnama: h };
  }
  async function publicRoute(req, res, parts) {
    if (parts[2]) return send(res, 404, { error: 'not found' }, head);
    if (req.method === 'GET') {
      const on = newsOn();
      return send(res, 200, {
        news: on, hukamnama: hukamOn(), important: on && news.important(), papers: on ? news.papers() : [],
        perDay: perDay(), gapMinutes: GAP_MS / 60000, quiet: { from: QUIET_FROM, to: QUIET_TO }, vapidKey: vapid.publicKey(),
      }, head);
    }
    if (req.method !== 'POST' && req.method !== 'DELETE') return send(res, 405, { error: 'GET, POST or DELETE' }, head);
    if (tooMany(clientIp(req))) return send(res, 429, { error: 'Too many changes just now. Please try again in a while.' }, head);
    const v = (await body(req, 8000)) || {};
    if (req.method === 'DELETE') {
      const token = push.cleanExpoToken(v.token), endpoint = push.cleanEndpoint(v.endpoint);
      if (!token && !endpoint) return send(res, 400, { error: 'Send the token or the endpoint to delete', field: 'token' }, head);
      store.remove({ token, endpoint });
      return send(res, 200, { ok: true }, head); // the same answer whether it was there or not
    }
    const id = who(v);
    if (!id) return send(res, 400, { error: v.kind === 'expo' ? 'Not an Expo push token' : 'Not a push subscription from a known browser push service', field: v.kind === 'expo' ? 'token' : 'subscription' }, head);
    const from = String(req.headers.origin || '');
    if (id.endpoint && /^https:\/\/[^/\s]+$/.test(from) && from !== S.origin) { S.origin = from; save(); }
    return send(res, 200, { ok: true, ...choose(id, v) }, head);
  }

  // ---------- the dashboard ----------
  function adminView() {
    const rows = store.rows(), split = (list) => ({ people: list.length, phones: list.filter((r) => r.token).length, web: list.filter((r) => !r.token).length });
    const stories = rows.filter(wantsStories), papers = {};
    for (const r of stories) if (r.news.papers !== 'all') for (const p of r.news.papers) papers[p] = (papers[p] || 0) + 1;
    return {
      news: { on: newsOn(), paused: !!news && news.paused(), important: !!news && news.important(), ...split(rows.filter((r) => wantsStories(r) || wantsImportant(r))),
        all: stories.filter((r) => r.news.papers === 'all').length, importantOnly: rows.filter(wantsImportant).length, papers, perDay: perDay(), perDayMax: PER_DAY_MAX, gapMinutes: GAP_MS / 60000 },
      hukamnama: { on: hukamOn(), ...split(rows.filter((r) => r.hukamnama)), last: S.hukam.date ? { date: S.hukam.date, at: new Date(S.hukam.at).toISOString() } : null },
      quiet: { from: QUIET_FROM, to: QUIET_TO }, vapidKey: vapid.publicKey(),
      log: S.log.slice().reverse().map((x) => ({ ...x, at: new Date(x.at).toISOString() })),
    };
  }
  // The dashboard's test: the newest story (or the Hukamnama alert) as people get it, to this one browser, which is not kept.
  async function test(v) {
    const sub = push.cleanSubscription(v.subscription);
    if (!sub) throw Object.assign(new Error('This browser gave no push address that is known here'), { status: 400, field: 'subscription' });
    const newest = v.what === 'news' && newsOn() ? [...shownTo({ papers: 'all', except: [], skip: [], calm: true }, new Map()).values()].pop() : null;
    const m = v.what === 'news' ? (newest ? newsMessage([newest], 'en') : { kind: NEWS_KIND, title: 'News', body: 'There is no headline to show yet.' }) : hukamMessage('test', 'en');
    const job = { row: sub, message: { kind: m.kind, title: `Test: ${m.title}`, body: m.body, path: '/admin', tag: `test:${now()}` } };
    const [r] = await delivery.deliver([job]);
    written('test', `${v.what === 'news' ? 'News' : 'Hukamnama'} test from the dashboard`, delivery.tally([job], [r])); save();
    return { sent: r.ok, status: r.status };
  }
  async function adminRoute(req, res, parts) {
    if (!parts[3] && req.method === 'GET') return send(res, 200, adminView(), head);
    if (parts[3] === 'test' && !parts[4] && req.method === 'POST') { const r = await test((await body(req, 4000)) || {}); return send(res, 200, { ...r, ...adminView() }, head); }
    return send(res, 404, { error: 'not found' }, head);
  }

  return { use, newStories, sendImportant, wantsImportant: () => store.rows().some(wantsImportant), tick, start, stop, publicRoute, adminRoute, adminView, choose, store, perDay, vapidKey: vapid.publicKey, hukamWanted: () => hukamOn() && store.rows().some((r) => r.hukamnama) };
}

module.exports = { create, checkPerDay, cleanNews, newsMessage, hukamMessage, localTime, quietAt, HUKAM_KIND, NEWS_KIND, FRESH_MS, KEEP_MS, GAP_MS, OWN_WAIT_MS, PER_DAY, PER_DAY_MAX, TRIES, QUIET_FROM, QUIET_TO };
