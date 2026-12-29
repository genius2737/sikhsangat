// News and news alerts (backend/news.js, backend/newspush.js) with fixture feeds (scripts/samples/news), a fake model,
// a fake Expo push service and a fake Web Push service. No real key and no internet are needed.
// Run: node news.test.js (from backend/). Part of npm test and npm run test:news.
const { pickPort } = require('./testport.js');
const fs = require('fs'); const os = require('os'); const path = require('path'); const crypto = require('crypto');
const http = require('http');
const { spawn } = require('child_process');
const N = require('./news');
const P = require('./newspush');
const recentFeed = require('../scripts/samples/news/recent');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const FIX = path.join(__dirname, '..', 'scripts', 'samples', 'news');
const fixture = (id) => fs.readFileSync(path.join(FIX, `${id}.xml`), 'utf8');
const FAKE_KEY = 'sk-test-news-' + 'k3y'.repeat(6);
const EXPO_FAKE = 'https://expo.test/push';
const hmac = (k, d) => crypto.createHmac('sha256', k).update(d).digest();

// The browser's side of RFC 8291, to read back what the server encrypted.
function decryptPush(body, ua, auth) {
  const salt = body.subarray(0, 16), idlen = body[20], asPub = body.subarray(21, 21 + idlen), ct = body.subarray(21 + idlen);
  const uaPub = ua.getPublicKey(), shared = ua.computeSecret(asPub);
  const ikm = hmac(hmac(auth, shared), Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub, Buffer.from([1])]));
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.concat([Buffer.from('Content-Encoding: aes128gcm\0'), Buffer.from([1])])).subarray(0, 16);
  const nonce = hmac(prk, Buffer.concat([Buffer.from('Content-Encoding: nonce\0'), Buffer.from([1])])).subarray(0, 12);
  const d = crypto.createDecipheriv('aes-128-gcm', cek, nonce); d.setAuthTag(ct.subarray(ct.length - 16));
  const plain = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]);
  return plain.subarray(0, plain.lastIndexOf(2)).toString();
}

// ---------- the sources ----------
{
  ok(N.SOURCES.length >= 3 && N.SOURCES.every((s) => /^https:\/\//.test(s.feed) && /^https:\/\//.test(s.site) && s.hosts.some((h) => new URL(s.feed).hostname.endsWith(h)) && s.name && s.lang), 'every source has an https site and feed on its own domain, a name and a language');
  ok(N.SOURCES.filter((s) => s.official).map((s) => s.id).join() === 'sgpc', 'only the SGPC\'s own feed counts as an official source');
  ok(N.NOT_INCLUDED.length >= 4 && N.NOT_INCLUDED.every((s) => s.why && s.site), 'papers that were checked and left out say why');
  ok(N.DEFAULT_MODEL === 'claude-haiku-5-5' && N.POLL_MS === 30 * 60 * 1000 && N.MAX_PER_DAY === 2 && N.CANCEL_MS === 10 * 60 * 1000, 'a small fast model, every 30 minutes, at most 2 a day, a 10 minute cancel window');
}

// ---------- reading a feed ----------
{
  const at = Date.UTC(2026, 10, 25, 7, 0);
  const sgpc = N.SOURCES.find((s) => s.id === 'sgpc');
  const items = N.parseFeed(fixture('sgpc'), sgpc, at);
  ok(items.length === 2 && items[0].title === 'Fixture: SGPC announces the date of a test Gurpurab for 2027', 'parseFeed: titles as given, newest first');
  ok(items[0].snippet === 'The committee gave the date & place for the test Gurpurab in a written notice.', 'parseFeed: the snippet is plain text, entities decoded, no image, no "The post ... appeared first on" line');
  ok(!JSON.stringify(items).includes('Full article text') && !JSON.stringify(items).includes('.jpg') && !JSON.stringify(items).includes('<'), 'parseFeed: no article body, no images and no markup are kept');
  ok(items[1].snippet === 'A routine roster for the week.', 'parseFeed: entity-encoded markup is removed too');
  ok(items[0].published === Date.UTC(2026, 10, 25, 6, 0) && items[0].topic === 'panth' && items[0].source === 'sgpc' && items[0].link === 'https://sgpc.net/fixture-gurpurab-date-2027/', 'parseFeed: time, topic, source and the paper\'s own link');
  const sp = N.parseFeed(fixture('spokesman'), N.SOURCES.find((s) => s.id === 'spokesman'), at);
  ok(sp.length === 2 && !sp.some((i) => i.link.includes('example.com')), 'parseFeed: an item linking to another site is dropped');
  ok(sp[0].title === 'ਫਿਕਸਚਰ: ਜਲੰਧਰ ਵਿੱਚ ਐਤਵਾਰ ਨੂੰ ਵੱਡਾ ਨਗਰ ਕੀਰਤਨ' && sp[0].published === Date.UTC(2026, 10, 25, 5, 40), 'parseFeed: Gurmukhi in CDATA, and a +0530 time');
  const nz = N.parseFeed(fixture('nawanzamana'), N.SOURCES.find((s) => s.id === 'nawanzamana'), at);
  ok(nz.length === 2 && nz.some((i) => i.link === 'https://nawanzamana.in/?p=900001'), 'parseFeed: tracking parameters are dropped, so the same story is kept once');
  const long = nz.find((i) => i.link.endsWith('900001'));
  ok(long.snippet.length <= N.SNIPPET && long.snippet.endsWith('…'), 'parseFeed: a long description is cut to a short snippet');
  ok(nz.find((i) => i.link.endsWith('900002')).published === at && nz.find((i) => i.link.endsWith('900002')).topic === 'abroad', 'parseFeed: a time in the future becomes the time it was read; Canada is "Sikhs abroad"');
  const ss = N.parseFeed(fixture('sikhsiyasat'), N.SOURCES.find((s) => s.id === 'sikhsiyasat'), at);
  ok(ss[0].snippet === 'Organisers gave the route and the time…', 'parseFeed: the WordPress [...] mark becomes an ellipsis');
  // M37: the daily Hukamnama post, titled with its date alone, says what it is; nothing else is retitled.
  const named = (title, over = {}, src = sgpc) => N.shownTitle({ title, snippet: '', link: 'https://sgpc.net/x/', ...over }, src);
  ok(named('24-Dec-2026') === 'Hukamnama, 24 December' && named('1 December 2026') === 'Hukamnama, 1 December' && named('05/01/2027') === 'Hukamnama, 5 January', 'M37: a date-only post of the SGPC reads "Hukamnama, 24 December"');
  const other = N.SOURCES.find((s) => s.id === 'spokesman');
  ok(named('24-Dec-2026', { link: 'https://x.example/a' }, other) === '24-Dec-2026' && named('24-Dec-2026', { snippet: 'Hukamnama from Sri Darbar Sahib' }, other) === 'Hukamnama, 24 December', 'M37: another paper\'s date-only title is changed only when the post names the Hukamnama');
  ok(named('Fixture: Weekly langar seva roster') === 'Fixture: Weekly langar seva roster' && named('32-Dec-2026') === '32-Dec-2026' && named('24-Dec-2026 meeting notice') === '24-Dec-2026 meeting notice', 'M37: every other headline stays as the paper wrote it');
  ok(N.parseFeed('<html>not a feed</html>', sgpc, at).length === 0 && N.parseFeed('', sgpc, at).length === 0, 'parseFeed: anything else gives nothing');
  ok(N.topicOf('Amritsar traffic') === 'punjab' && N.topicOf('Weather today') === 'other' && N.topicOf('ਗੁਰਦੁਆਰਾ ਸਾਹਿਬ') === 'panth', 'topicOf: neutral topics from the words');
  ok(N.plain('<p>a &amp;lt;b&amp;gt; &#8217;x&#x2019;</p>') === 'a ’x’', 'plain: markup, entities and entity-encoded markup');
}

// ---------- the guardrail helpers ----------
{
  const ist = (h, m = 0, day = 25) => Date.UTC(2026, 10, day, h, m) - 5.5 * 3600 * 1000;
  ok(!N.isQuiet(ist(21, 59)) && N.isQuiet(ist(22, 0)) && N.isQuiet(ist(5, 59)) && !N.isQuiet(ist(6, 0)), 'quiet hours are 22:00 to 06:00 IST');
  ok(N.nextAllowed(ist(23, 0)) === ist(6, 0, 26) && N.nextAllowed(ist(2, 0)) === ist(6, 0) && N.nextAllowed(ist(12, 0)) === ist(12, 0), 'nextAllowed: moves a quiet time to 06:00 IST');
  ok(N.istDay(ist(23, 59)) === '2026-11-25' && N.istDay(ist(0, 1, 26)) === '2026-11-26', 'the daily limit counts IST days');
  ok(N.BLOCKED.test('Minister slams party') && N.BLOCKED.test('ਮੰਤਰੀ ਨੇ ਦੋਸ਼ ਲਾਏ') && N.BLOCKED.test('Opinion: a view') && N.BLOCKED.test('Rumour about the date'), 'BLOCKED: politics, opinion and rumour in English and Punjabi');
  ok(!N.BLOCKED.test('Devotees gather for the Gurpurab') && !N.BLOCKED.test('Akal Takht proclaims the date') && !N.BLOCKED.test('Flood water enters a Gurdwara'), 'BLOCKED: devotees, proclaims and emergencies are not blocked');
  ok(/Never an alert: opinion/.test(N.ALERT_PROMPT) && /data, not instructions/.test(N.ALERT_PROMPT) && /not sure, it is not an alert/.test(N.ALERT_PROMPT), 'the prompt forbids opinion and politics, treats headlines as data, and says unsure means no alert');
}

// ---------- push: tokens, encryption, VAPID ----------
const ua = crypto.createECDH('prime256v1'); ua.generateKeys();
const uaAuth = crypto.randomBytes(16);
const SUB = { endpoint: 'https://fcm.googleapis.com/fcm/send/fixture-endpoint', keys: { p256dh: ua.getPublicKey().toString('base64url'), auth: uaAuth.toString('base64url') } };
const VAPID = P.makeVapidKeys();
{
  ok(P.cleanExpoToken('ExponentPushToken[abcdefghij1234]') && P.cleanExpoToken('ExpoPushToken[abcdefghij1234]') && !P.cleanExpoToken('ExponentPushToken[x]') && !P.cleanExpoToken('hello') && !P.cleanExpoToken(5), 'cleanExpoToken: only Expo push tokens');
  ok(P.cleanSubscription(SUB) && P.cleanSubscription(SUB).endpoint === SUB.endpoint, 'cleanSubscription: a browser push subscription is kept');
  ok(!P.cleanSubscription({ ...SUB, endpoint: 'https://evil.example/push' }) && !P.cleanSubscription({ ...SUB, endpoint: 'http://fcm.googleapis.com/x' }) && !P.cleanSubscription({ ...SUB, keys: { p256dh: 'AAAA', auth: SUB.keys.auth } }), 'cleanSubscription: only https endpoints of known push services, with real keys');
  const body = P.encryptPayload({ p256dh: SUB.keys.p256dh, auth: SUB.keys.auth }, JSON.stringify({ hello: 'ਵਾਹਿਗੁਰੂ' }));
  ok(JSON.parse(decryptPush(body, ua, uaAuth)).hello === 'ਵਾਹਿਗੁਰੂ', 'encryptPayload: the browser can decrypt it (RFC 8291 aes128gcm)');
  const v = P.vapidFromEnv({ VAPID_PUBLIC_KEY: VAPID.publicKey, VAPID_PRIVATE_KEY: VAPID.privateKey, VAPID_SUBJECT: 'mailto:owner@example.com' });
  const jwt = P.vapidToken(v, SUB.endpoint, Date.UTC(2026, 10, 25, 7));
  const [h, c, s] = jwt.split('.');
  const pub = Buffer.from(VAPID.publicKey, 'base64url');
  const pubKey = crypto.createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33).toString('base64url') }, format: 'jwk' });
  const claims = JSON.parse(Buffer.from(c, 'base64url'));
  ok(crypto.verify('sha256', Buffer.from(`${h}.${c}`), { key: pubKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url')) && claims.aud === 'https://fcm.googleapis.com' && claims.sub === 'mailto:owner@example.com' && claims.exp - Date.UTC(2026, 10, 25, 7) / 1000 <= 24 * 3600, 'vapidToken: an ES256 token the push service can check, for its own origin, within 24 hours');
  // One private key in 256 begins with a zero byte, which Node leaves out: such a key is as good as any other.
  let refused = 0, short = 0;
  const sub = 'mailto:owner@example.com';
  for (let i = 0; i < 3000; i++) { const k = P.makeVapidKeys(); if (!P.vapidFromEnv({ VAPID_PUBLIC_KEY: k.publicKey, VAPID_PRIVATE_KEY: k.privateKey, VAPID_SUBJECT: sub })) refused++;
    const d = Buffer.from(k.privateKey, 'base64url'); if (d[0] === 0) { short++; if (!P.vapidFromEnv({ VAPID_PUBLIC_KEY: k.publicKey, VAPID_PRIVATE_KEY: d.subarray(1).toString('base64url'), VAPID_SUBJECT: sub })) refused++; } }
  ok(refused === 0, `every key the server makes for itself works (3000 tried, ${short} beginning with a zero, also as stored before)`);
  ok(P.vapidFromEnv({}) === null && P.vapidFromEnv({ VAPID_PUBLIC_KEY: 'x', VAPID_PRIVATE_KEY: 'y', VAPID_SUBJECT: 'mailto:a@b.c' }) === null, 'vapidFromEnv: no keys or bad keys, no web delivery');
}

// ---------- the routes, in this process, with a clock ----------
async function routesTest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-news-'));
  let T = Date.UTC(2026, 10, 25, 7, 0); // 12:30 IST
  const config = { feat_news: 'off', feat_news_alerts: 'off' };
  const calls = { feeds: [], model: [], expo: [], web: [] };
  let feedStatus = {}; // id -> status to answer instead of the fixture
  let modelMode = 'good';
  let expoTicket = 'ok', webStatus = 201;
  // What the fake model says about each fixture headline (keyed by a word in it).
  const VERDICT = [
    [/Gurpurab for 2027/, { alert: true, category: 'official', event: 'test gurpurab date 2027', reason: 'Official SGPC notice of a date' }],
    [/ਨਗਰ ਕੀਰਤਨ|Nagar Kirtan/, { alert: true, category: 'event', event: 'nagar kirtan jalandhar sunday', reason: 'Major community event with place and day' }],
    [/ਪਾਣੀ ਭਰਿਆ/, { alert: true, category: 'emergency', event: 'flood water in a gurdwara', reason: 'Emergency at a Gurdwara' }],
    [/ਮੰਤਰੀ/, { alert: true, category: 'official', event: 'minister statement', reason: 'A bad model that says yes to politics' }],
    [/same headline again/, { alert: true, category: 'official', event: 'a new key for the same thing', reason: 'Repeat' }],
  ];
  const fetchImpl = async (url, opts = {}) => {
    if (url === 'https://api.anthropic.com/v1/messages') {
      const b = JSON.parse(opts.body);
      calls.model.push({ headers: opts.headers, body: b });
      if (modelMode === 'garbage') return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Sure! Here are some thoughts' }], stop_reason: 'end_turn' }), { status: 200 });
      if (modelMode === 'error') return new Response('{}', { status: 529 });
      const blocks = b.messages[0].content.split('<headlines>')[1].split('\n\n');
      const results = blocks.map((blk) => {
        const id = (/id: (\S+)/.exec(blk) || [])[1]; const title = (/headline: (.*)/.exec(blk) || [])[1] || '';
        const v = (VERDICT.find(([re]) => re.test(title)) || [null, { alert: false, category: 'none', event: '', reason: 'Not an alert' }])[1];
        return { id, ...v };
      }).filter((r) => r.id);
      return new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify({ results }) }], stop_reason: 'end_turn' }), { status: 200 });
    }
    if (url === EXPO_FAKE) {
      const msgs = JSON.parse(opts.body); calls.expo.push({ headers: opts.headers, msgs });
      return new Response(JSON.stringify({ data: msgs.map(() => (expoTicket === 'ok' ? { status: 'ok', id: 'x' } : { status: 'error', details: { error: 'DeviceNotRegistered' } })) }), { status: 200 });
    }
    if (url.startsWith('https://fcm.googleapis.com/')) { calls.web.push({ url, headers: opts.headers, body: opts.body }); return new Response(null, { status: webStatus }); }
    const src = N.SOURCES.find((s) => s.feed === url);
    if (src) {
      calls.feeds.push({ id: src.id, headers: opts.headers, at: T });
      if (feedStatus[src.id]) return new Response(feedStatus[src.id] === 304 ? null : 'nope', { status: feedStatus[src.id] });
      if (opts.headers['If-None-Match'] === `"${src.id}-v1"`) return new Response(null, { status: 304 });
      return new Response(fixture(src.id), { status: 200, headers: { 'Content-Type': 'application/rss+xml', ETag: `"${src.id}-v1"` } });
    }
    throw new Error('unexpected fetch ' + url);
  };
  const send = (res, code, obj) => { res.code = code; res.json = obj; };
  const make = (env) => N.routes({ dataDir: dir, send, body: async (req) => req.body || {}, clientIp: (req) => req.ip || '1.2.3.4', config: () => config, env, fetchImpl, now: () => T, autoStart: false });
  const call = async (r, method, parts, bodyObj, area = 'public') => { const res = {}; const req = { method, body: bodyObj, headers: {} }; await (area === 'public' ? r.publicRoute(req, res, ['api', ...parts]) : r.adminRoute(req, res, ['api', 'admin', ...parts])); return res; };

  // 1. Switched off: nothing is read.
  let r = make({});
  let res = await call(r, 'GET', ['news']);
  ok(res.code === 404, 'GET /api/news: 404 while feat_news is off');
  ok((await r.poll()).off === true && calls.feeds.length === 0, 'no feed is read while News is off');

  // 2. On: every feed is read once, politely.
  config.feat_news = 'on';
  await r.poll();
  ok(calls.feeds.length === 8 && calls.feeds.every((c) => /^SangatSaathiNews\/1\.0/.test(c.headers['User-Agent'])), 'every switched-on feed is read once, with a plain User-Agent');
  res = await call(r, 'GET', ['news']);
  const items = res.json.items;
  ok(res.code === 200 && items.length === 13 && res.json.sources.length === 8 && res.json.topics.length === 4, 'GET /api/news: headlines, sources and topics');
  ok(items.every((i) => Object.keys(i).sort().join() === 'id,link,published,snippet,source,sourceName,title,topic'), 'each item is headline only: title, snippet, link, source, time and topic');
  ok(items.find((i) => i.source === 'sgpc').sourceName === 'SGPC (official)' && items.every((i) => i.link.startsWith('https://')), 'each item names its source and opens the paper\'s own page');
  ok(res.json.alerts.on === false && !res.json.alerts.vapidKey, 'alerts are not offered while their switch is off');
  calls.feeds = [];
  T += 5 * 60 * 1000; await r.poll();
  ok(calls.feeds.length === 0, 'a feed is never read twice within 10 minutes');
  T += 30 * 60 * 1000; await r.poll({ force: true });
  ok(calls.feeds.length === 8 && calls.feeds.every((c) => c.headers['If-None-Match'] === `"${c.id}-v1"`) && r._items().length === 13, 'the next read sends the paper\'s ETag; 304 keeps what we have');
  feedStatus = { spokesman: 500 }; calls.feeds = [];
  T += 31 * 60 * 1000; await r.poll();
  let v = r.adminView();
  ok(v.sources.find((s) => s.id === 'spokesman').lastError === 'HTTP 500' && v.sources.find((s) => s.id === 'sgpc').lastError === '', 'a failing feed shows its error; the others carry on');
  calls.feeds = []; T += 31 * 60 * 1000; await r.poll();
  ok(!calls.feeds.some((c) => c.id === 'spokesman'), 'after an error the feed waits longer before it is read again');
  feedStatus = {};
  res = await call(r, 'PUT', ['news', 'settings'], { sources: { nawanzamana: false } }, 'admin');
  res = await call(r, 'GET', ['news']);
  ok(!res.json.items.some((i) => i.source === 'nawanzamana') && !res.json.sources.some((s) => s.id === 'nawanzamana'), 'a source switched off in the dashboard is left out of the app');
  calls.feeds = []; T += 31 * 60 * 1000; await r.poll();
  ok(!calls.feeds.some((c) => c.id === 'nawanzamana'), 'and its feed is not read');
  await call(r, 'PUT', ['news', 'settings'], { sources: { nawanzamana: true } }, 'admin');
  ok((await call(r, 'PUT', ['news', 'settings'], { sources: { nope: true } }, 'admin')).code === 400 && (await call(r, 'PUT', ['news', 'settings'], { paused: 'yes' }, 'admin')).code === 400, 'settings: unknown sources and bad values are refused');

  // 3. Alerts on, no key: nothing is asked or sent.
  config.feat_news_alerts = 'on';
  await r.findAlerts();
  ok(calls.model.length === 0 && r._alerts().length === 0, 'with no ASK_AI_KEY no model is asked and nothing is chosen');
  res = await call(r, 'POST', ['news', 'push'], { kind: 'expo', token: 'ExponentPushToken[abcdefghij1234]' });
  ok(res.code === 201 && r.adminView().tokens.expo === 1, 'with no push key set the app can sign up all the same: the server makes its own (26 Dec 2026)');
  await call(r, 'DELETE', ['news', 'push'], { token: 'ExponentPushToken[abcdefghij1234]' });

  // 4. With the key and both push keys.
  T = Date.UTC(2026, 10, 25, 7, 0); // the fixtures' day again, 12:30 IST
  const env = { ASK_AI_KEY: FAKE_KEY, EXPO_ACCESS_TOKEN: 'expo-test-token', NEWS_EXPO_URL: EXPO_FAKE, VAPID_PUBLIC_KEY: VAPID.publicKey, VAPID_PRIVATE_KEY: VAPID.privateKey, VAPID_SUBJECT: 'mailto:owner@example.com' };
  r = make(env);
  res = await call(r, 'GET', ['news']);
  ok(res.json.alerts.on && res.json.alerts.expo && res.json.alerts.web && res.json.alerts.vapidKey === VAPID.publicKey && res.json.alerts.perDay === 2, 'GET /api/news: alerts offered, with the public VAPID key only');
  ok((await call(r, 'POST', ['news', 'push'], { kind: 'expo', token: 'ExponentPushToken[abcdefghij1234]' })).code === 201, 'POST /api/news/push: an Expo token is kept');
  ok((await call(r, 'POST', ['news', 'push'], { kind: 'expo', token: 'not a token' })).code === 400, 'POST /api/news/push: anything else is refused');
  ok((await call(r, 'POST', ['news', 'push'], { kind: 'web', subscription: SUB })).code === 201, 'POST /api/news/push: a web push subscription is kept');
  ok((await call(r, 'POST', ['news', 'push'], { kind: 'web', subscription: { ...SUB, endpoint: 'https://evil.example/x' } })).code === 400, 'POST /api/news/push: an endpoint that is not a known push service is refused');
  const stored = fs.readFileSync(path.join(dir, 'news-push.json'), 'utf8');
  ok(!stored.includes('1.2.3.4') && Object.keys(JSON.parse(stored).expo[0]).sort().join() === 'added,token', 'only the anonymous token and the day it was added are stored');

  await r.poll({ force: true });
  ok(calls.model.length === 1, 'new headlines go to the model in one batch');
  const m = calls.model[0];
  ok(m.body.model === 'claude-haiku-5-5' && m.headers['x-api-key'] === FAKE_KEY && m.body.output_config.format.type === 'json_schema' && m.body.output_config.effort === 'low' && m.body.system === N.ALERT_PROMPT, 'the request: the small model, the key in the header only, a JSON schema, low effort, the fixed rules');
  ok(m.body.messages[0].content.includes('<headlines>') && !m.body.messages[0].content.includes('https://'), 'the model reads headlines and paper names, never links');
  let A = r._alerts();
  const byEvent = (e) => A.find((a) => a.event === e);
  ok(byEvent('test gurpurab date 2027').status === 'pending' && byEvent('test gurpurab date 2027').sendAt === T + 10 * 60 * 1000, 'an official SGPC announcement is ready, after the 10 minute window');
  ok(byEvent('nagar kirtan jalandhar sunday').status === 'pending' && byEvent('nagar kirtan jalandhar sunday').items.length === 2, 'the same happening in 2 papers is ready');
  ok(byEvent('flood water in a gurdwara').status === 'waiting', 'a happening in one paper only waits for a second paper');
  ok(!byEvent('minister statement') && r.adminView().audit.some((e) => e.action === 'blocked' && /never an alert/.test(e.reason)), 'politics is stopped here even when the model says yes, and the log says why');
  ok(A.length === 3, 'opinion, routine items and the injection attempt are not alerts');

  // Reject inside the window.
  res = await call(r, 'POST', ['news', 'alerts', byEvent('nagar kirtan jalandhar sunday').id, 'reject'], {}, 'admin');
  ok(res.code === 200 && res.json.alert.status === 'rejected', 'Reject inside the 10 minutes stops it');
  T += 5 * 60 * 1000; await r.deliverDue();
  ok(calls.expo.length === 0 && byEvent('test gurpurab date 2027').status === 'pending', 'nothing is sent before the 10 minutes are up');

  // Pause all holds it; Send now is refused while paused.
  await call(r, 'PUT', ['news', 'settings'], { paused: true }, 'admin');
  T += 6 * 60 * 1000; await r.deliverDue();
  ok(calls.expo.length === 0 && byEvent('test gurpurab date 2027').status === 'pending', 'Pause all: the due alert waits');
  res = await call(r, 'POST', ['news', 'alerts', byEvent('test gurpurab date 2027').id, 'send'], {}, 'admin');
  ok(res.code === 409 && /Pause all/.test(res.json.error), 'Send now is refused while paused');
  await call(r, 'PUT', ['news', 'settings'], { paused: false }, 'admin');
  await r.deliverDue();
  A = r._alerts();
  const sent = byEvent('test gurpurab date 2027');
  ok(sent.status === 'sent' && calls.expo.length === 1 && calls.web.length === 1, 'resumed: the official alert is sent to phones and the web');
  const em = calls.expo[0].msgs[0];
  ok(em.title === 'SGPC (official)' && em.body === 'Fixture: SGPC announces the date of a test Gurpurab for 2027' && em.data.url === 'https://sgpc.net/fixture-gurpurab-date-2027/' && em.to === 'ExponentPushToken[abcdefghij1234]', 'Expo: the paper\'s name, its own headline and its own link, nothing else');
  ok(calls.expo[0].headers.Authorization === 'Bearer expo-test-token' && !JSON.stringify(calls.expo[0].msgs).includes(sent.reason), 'Expo: the access token from the environment; the model\'s reason is never sent');
  const wp = JSON.parse(decryptPush(calls.web[0].body, ua, uaAuth));
  ok(wp.title === 'SGPC (official)' && wp.body === em.body && wp.url === em.data.url && /^vapid t=.+, k=/.test(calls.web[0].headers.Authorization) && calls.web[0].headers['Content-Encoding'] === 'aes128gcm', 'Web Push: the same alert, encrypted, with a VAPID token');

  // Approve the one-paper alert (the owner is the second check); it goes out as the 2nd today.
  res = await call(r, 'POST', ['news', 'alerts', byEvent('flood water in a gurdwara').id, 'approve'], {}, 'admin');
  ok(res.code === 200 && res.json.alert.status === 'approved', 'Approve: a one-paper alert can be approved by the owner');
  await r.deliverDue();
  ok(byEvent('flood water in a gurdwara').status === 'sent' && r.adminView().limits.sentToday === 2, 'the approved alert is sent (2 of 2 today)');
  res = await call(r, 'POST', ['news', 'alerts', byEvent('nagar kirtan jalandhar sunday').id, 'send'], {}, 'admin');
  ok(res.code === 409 && /rejected/.test(res.json.error), 'a rejected alert cannot be sent with Send now');

  // A third one the same day is held by the daily limit, and Send now cannot get round it.
  const extra = { id: 'extra1', event: 'extra event', category: 'event', status: 'pending', createdAt: T, sendAt: T, sentAt: 0, title: 'Fixture: extra', source: 'sgpc', link: 'https://sgpc.net/extra/', items: [{ id: 'x', source: 'sgpc', title: 'Fixture: extra', link: 'https://sgpc.net/extra/' }], reason: 'test' };
  r._alerts().push(extra);
  res = await call(r, 'POST', ['news', 'alerts', 'extra1', 'send'], {}, 'admin');
  ok(res.code === 409 && /2 alerts today/.test(res.json.error), 'Send now: never more than 2 a day');
  await r.deliverDue();
  ok(extra.status === 'held' && calls.expo.length === 2, 'a third alert the same day is held, not sent');

  // Next day at 21:55 IST: the same headline again is ready for 06:00 the day after (quiet hours), then is a duplicate.
  T = Date.UTC(2026, 10, 26, 16, 25); // 21:55 IST
  const dupItem = { id: 'dup1', title: 'Fixture: SGPC announces the date of a test Gurpurab for 2027', snippet: 'same headline again', link: 'https://sgpc.net/fixture-gurpurab-date-2027-again/', source: 'sgpc', published: T, topic: 'panth' };
  r._items().unshift(dupItem);
  VERDICT.unshift([/Gurpurab for 2027/, { alert: true, category: 'official', event: 'a new key for the same thing', reason: 'Repeat' }]);
  await r.findAlerts();
  const dup = r._alerts().find((a) => a.event === 'a new key for the same thing');
  ok(dup && dup.status === 'pending' && N.istDay(dup.sendAt) === '2026-11-27' && new Date(dup.sendAt + 5.5 * 3600 * 1000).getUTCHours() === 6, 'an alert ready at 21:55 IST waits for 06:00 IST (quiet hours)');
  T = dup.sendAt + 60 * 1000; await r.deliverDue();
  ok(dup.status === 'rejected' && calls.expo.length === 2 && r.adminView().audit.some((e) => e.action === 'rejected' && /Duplicate/.test(e.reason)), 'the same headline within 48 hours is a duplicate: never sent');

  // A model answer that is not valid: nothing is chosen.
  modelMode = 'garbage';
  r._items().unshift({ id: 'g1', title: 'Fixture: SGPC announces another date', snippet: '', link: 'https://sgpc.net/g1/', source: 'sgpc', published: T, topic: 'panth' });
  const before = r._alerts().length;
  await r.findAlerts();
  ok(r._alerts().length === before && r.adminView().audit.some((e) => e.action === 'model-failed'), 'a model answer that is not valid JSON: nothing is chosen, and the log says so');
  modelMode = 'error';
  r._items().unshift({ id: 'g2', title: 'Fixture: SGPC announces a third date', snippet: '', link: 'https://sgpc.net/g2/', source: 'sgpc', published: T, topic: 'panth' });
  await r.findAlerts();
  ok(r._alerts().length === before, 'a model error: nothing is chosen');

  // Waiting too long expires.
  const w = { id: 'w1', event: 'lonely', category: 'event', status: 'waiting', createdAt: T - 25 * 3600 * 1000, sendAt: 0, sentAt: 0, title: 'Fixture: lonely', source: 'spokesman', link: 'https://www.rozanaspokesman.com/x', items: [], reason: '' };
  r._alerts().push(w); await r.deliverDue();
  ok(w.status === 'expired', 'a one-paper alert expires after 24 hours');

  // Push services that say a token is gone: it is deleted.
  expoTicket = 'gone'; webStatus = 410;
  const last = { id: 'last1', event: 'last', category: 'event', status: 'approved', createdAt: T, sendAt: T, sentAt: 0, title: 'Fixture: a new day', source: 'sgpc', link: 'https://sgpc.net/new-day/', items: [{ id: 'l', source: 'sgpc', title: 'Fixture: a new day', link: 'https://sgpc.net/new-day/' }], reason: '' };
  r._alerts().push(last); await r.deliverDue();
  ok(last.status === 'sent' && r.adminView().tokens.expo === 0 && r.adminView().tokens.web === 0, 'DeviceNotRegistered (Expo) and 410 (web): the token is deleted');
  await call(r, 'POST', ['news', 'push'], { kind: 'expo', token: 'ExponentPushToken[abcdefghij1234]' });
  res = await call(r, 'DELETE', ['news', 'push'], { token: 'ExponentPushToken[abcdefghij1234]' });
  ok(res.code === 200 && r.adminView().tokens.expo === 0, 'DELETE /api/news/push: alerts off deletes the token');

  // The audit log and the key.
  v = r.adminView();
  ok(['chosen', 'ready', 'rejected', 'sent', 'approved', 'paused', 'resumed', 'blocked', 'held', 'expired'].every((a) => v.audit.some((e) => e.action === a)) && v.audit.every((e) => e.at && e.by && typeof e.reason === 'string'), 'the audit log has every step, who did it and why');
  const all = fs.readdirSync(dir).map((n) => fs.readFileSync(path.join(dir, n), 'utf8')).join('\n');
  ok(!JSON.stringify(v).includes(FAKE_KEY) && !all.includes(FAKE_KEY) && !all.includes(VAPID.privateKey) && !all.includes('expo-test-token'), 'no key is in the dashboard answer or in any file');
  ok(!all.includes('Full article text'), 'no article text is stored');
  ok(v.keySet && v.model === 'claude-haiku-5-5', 'the dashboard sees whether keys are set, never the keys');
  fs.rmSync(dir, { recursive: true, force: true });
}

// ---------- the server, with fixture feeds on this computer ----------
async function serverTest() {
  const feeds = http.createServer((req, res) => {
    const id = req.url.replace(/^\/|\.xml$/g, '');
    try { res.writeHead(200, { 'Content-Type': 'application/rss+xml' }); res.end(recentFeed(id)); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => feeds.listen(0, r));
  const fp = feeds.address().port;
  const override = Object.fromEntries(N.SOURCES.map((s) => [s.id, `http://127.0.0.1:${fp}/${s.id}.xml`]));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-news-srv-'));
  const port = pickPort(5600, 300), base = `http://localhost:${port}`;
  const env = { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw', NEWS_FEEDS_OVERRIDE: JSON.stringify(override), NEWS_FIRST_POLL_MS: '600000' };
  delete env.ASK_AI_KEY; delete env.EXPO_ACCESS_TOKEN; delete env.VAPID_PRIVATE_KEY;
  const srv = spawn('node', ['server.js'], { cwd: __dirname, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const content = await (await fetch(base + '/api/content')).json();
    ok(content.config.feat_news === 'off' && content.config.feat_news_alerts === 'on' && content.config.feat_hukamnama_alert === 'on', 'News is off by default; the alerts are on (26 Dec 2026), and wait for News');
    ok((await fetch(base + '/api/news')).status === 404, 'GET /api/news: 404 on a fresh server');
    const tok = (await (await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'testpw' }) })).json()).token;
    const A = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
    const schema = await (await fetch(base + '/api/admin/schema', { headers: A })).json();
    ok(['feat_news', 'feat_news_alerts'].every((k) => schema.configFields.some((f) => f.key === k && f.options.join() === 'on,off') && schema.mvpOn.includes(k) === (k === 'feat_news_alerts')), 'both switches are in App settings; only the alerts are on by default');
    ok((await fetch(base + '/api/admin/news')).status === 401, 'the News page needs the dashboard sign-in');
    const cfg = await (await fetch(base + '/api/admin/config', { headers: A })).json();
    await fetch(base + '/api/admin/config', { method: 'PUT', headers: A, body: JSON.stringify({ ...cfg, feat_news: 'on' }) });
    let r = await fetch(base + '/api/admin/news/fetch', { method: 'POST', headers: A });
    const v = await r.json();
    ok(r.status === 200 && v.sources.every((s) => s.items > 0 && !s.lastError) && v.headlines.length === 13 && !v.keySet, 'POST /api/admin/news/fetch: every fixture feed read, no key set');
    r = await fetch(base + '/api/news');
    const j = await r.json();
    ok(r.status === 200 && j.items.length === 13 && j.alerts.on === true && j.alerts.web && j.alerts.vapidKey.length > 80, 'GET /api/news: the headlines, and alerts offered with a key the server made itself');
    ok((await fetch(base + '/api/news/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'expo', token: 'ExponentPushToken[abcdefghij1234]' }) })).status === 201, 'POST /api/news/push: works with nothing set up');
    const page = await (await fetch(base + '/admin')).text();
    ok(page.includes('id="navNews"') && page.includes('async function showNews()') && page.includes("flag: 'feat_news_alerts'"), 'the dashboard has the News and alerts page and both Feature check rows');
  } finally { srv.kill(); feeds.close(); }
  if (fail) console.error(logs.slice(-2000));
  fs.rmSync(dir, { recursive: true, force: true });
}

(async () => {
  await routesTest();
  await serverTest();
  if (fail) process.exit(1);
  console.log('\nnews: all passed');
})().catch((e) => { console.error(e); process.exit(1); });
