// Alerts people ask for (backend/alerts.js): new stories per paper and the day's Hukamnama, with a clock, a fake Expo and a
// fake Web Push service, and the real News module (backend/news.js) with made-up feeds. No key and no internet are needed.
// Then the real server: routes, the dashboard's test send, and the switches. Run: node alerts.test.js (part of npm test).
const assert = require('assert/strict'); const fs = require('fs'); const os = require('os'); const path = require('path'); const crypto = require('crypto');
const { spawn } = require('child_process');
const { pickPort } = require('./testport.js');
const AL = require('./alerts'); const N = require('./news'); const P = require('./newspush'); const H = require('./dailyhukamnama');

let n = 0;
const ok = async (name, fn) => { try { await fn(); n++; console.log(`ok  : ${name}`); } catch (e) { console.error(`FAIL: ${name}\n`, e); process.exitCode = 1; throw e; } };
const HOUR = 3600e3, MIN = 60e3;
const hmac = (k, d) => crypto.createHmac('sha256', k).update(d).digest();
// A browser: its keys, its push address, and what it can read (RFC 8291).
function browser(name) {
  const ua = crypto.createECDH('prime256v1'); ua.generateKeys(); const auth = crypto.randomBytes(16);
  const endpoint = `https://fcm.googleapis.com/fcm/send/${name}`;
  const open = (body) => {
    const salt = body.subarray(0, 16), idlen = body[20], asPub = body.subarray(21, 21 + idlen), ct = body.subarray(21 + idlen), uaPub = ua.getPublicKey();
    const ikm = hmac(hmac(auth, ua.computeSecret(asPub)), Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub, Buffer.from([1])])), prk = hmac(salt, ikm);
    const cek = hmac(prk, Buffer.concat([Buffer.from('Content-Encoding: aes128gcm\0'), Buffer.from([1])])).subarray(0, 16), nonce = hmac(prk, Buffer.concat([Buffer.from('Content-Encoding: nonce\0'), Buffer.from([1])])).subarray(0, 12);
    const d = crypto.createDecipheriv('aes-128-gcm', cek, nonce); d.setAuthTag(ct.subarray(ct.length - 16));
    const plain = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]); return JSON.parse(plain.subarray(0, plain.lastIndexOf(2)).toString());
  };
  return { name, endpoint, open, subscription: { endpoint, keys: { p256dh: ua.getPublicKey().toString('base64url'), auth: auth.toString('base64url') } } };
}

const SOURCES = [
  { id: 'one', name: 'Paper One', lang: 'English', site: 'https://one.example.org/', feed: 'https://one.example.org/feed', hosts: ['one.example.org'] },
  { id: 'two', name: 'Paper Two', lang: 'Punjabi', site: 'https://two.example.org/', feed: 'https://two.example.org/feed', hosts: ['two.example.org'] },
  { id: 'sgpc', name: 'SGPC (official)', lang: 'Punjabi', site: 'https://sgpc.net/', feed: 'https://sgpc.net/feed/', hosts: ['sgpc.net'], official: true, trusted: true },
];

// One server's worth of modules on a folder, sharing `w` (the clock, the feeds, what was sent).
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-alerts-'));
  const w = { dir, T: Date.UTC(2026, 11, 26, 6, 0), feeds: { one: [], two: [], sgpc: [] }, web: [], expo: [], status: {}, down: false, day: '', people: {},
    config: { feat_news: 'on', feat_news_alerts: 'on', feat_sikh_news: 'off', feat_hukamnama: 'on', feat_hukamnama_alert: 'on', news_alerts_per_day: '6' } }; // 06:00 UTC is 11:30 in India
  const fetchImpl = async (url, opts = {}) => {
    const src = SOURCES.find((s) => s.feed === url);
    if (src) {
      const items = w.feeds[src.id].map((x) => `<item><title>${x.title}</title><link>${src.site}${x.slug}</link><pubDate>${new Date(x.at).toUTCString()}</pubDate><description></description></item>`).join('');
      return new Response(`<rss><channel>${items}</channel></rss>`, { status: 200 });
    }
    if (w.down) throw new Error('no network');
    if (url.startsWith('https://fcm.googleapis.com/')) { const b = Object.values(w.people).find((x) => x.endpoint === url); w.web.push({ to: b.name, headers: opts.headers, m: b.open(opts.body) }); return new Response(null, { status: w.status[b.name] || 201 }); }
    if (url === P.EXPO_URL) { const list = JSON.parse(opts.body); w.expo.push(...list); return new Response(JSON.stringify({ data: list.map((m) => (w.status[m.to] === 'gone' ? { status: 'error', details: { error: 'DeviceNotRegistered' } } : { status: 'ok', id: 'x' })) }), { status: 200 }); }
    throw new Error('unexpected fetch ' + url);
  };
  const send = (res, code, json) => { res.code = code; res.json = json; };
  w.boot = () => {
    const base = { dataDir: dir, config: () => w.config, send, body: async (req) => req.body, clientIp: () => '1.2.3.4', env: {}, fetchImpl, now: () => w.T };
    w.A = AL.create({ ...base, log: () => {} });
    w.A.use({ hukam: { on: () => true, date: () => w.day } });
    w.N = N.routes({ ...base, autoStart: false, sources: SOURCES, alerts: w.A });
  };
  w.boot();
  // A feed is never read twice within 10 minutes, so each new story comes 11 minutes on.
  w.story = (id, title, ago = 5 * MIN) => { w.T += 11 * MIN; w.feeds[id].push({ title, slug: 's' + crypto.createHash('sha1').update(title).digest('hex').slice(0, 8), at: w.T - ago }); };
  w.join = async (name, choice = {}) => {
    const b = w.people[name] ||= browser(name), res = {};
    await w.A.publicRoute({ method: 'POST', headers: { origin: 'https://app.example.org' }, body: { kind: 'web', subscription: b.subscription, news: { papers: 'all' }, hukamnama: false, quiet: true, tz: 'Asia/Kolkata', lang: 'en', ...choice } }, res, ['api', 'alerts']);
    assert.equal(res.code, 200, JSON.stringify(res.json)); return res.json;
  };
  w.go = async (ms = 0) => { w.T += ms; await w.N.poll({ force: true }); await w.A.tick(); const out = w.web.splice(0).map((x) => ({ to: x.to, ...x.m })); w.phones = w.expo.splice(0); return out; };
  w.end = () => fs.rmSync(dir, { recursive: true, force: true });
  return w;
}

async function news() {
  let w = world();
  await ok('the first read of the feeds is not news, and neither is a story from last week that a feed shows later', async () => {
    w.story('one', 'Langar seva begins'); w.story('two', 'Kirtan darbar held');
    await w.join('all');
    assert.deepEqual(await w.go(), []);
    w.story('one', 'A story of last week', 7 * 24 * HOUR);
    assert.deepEqual(await w.go(31 * MIN), []);
  });
  await ok('one new story: each person who chose that paper, or all papers, gets it once; a tap opens the story', async () => {
    await w.join('onlyOne', { news: { papers: ['one'] } }); await w.join('onlyTwo', { news: { papers: ['two'] } });
    w.story('one', 'New Gurdwara opens in Surrey');
    const got = await w.go(31 * MIN);
    assert.deepEqual(got.map((x) => x.to).sort(), ['all', 'onlyOne']);
    assert.equal(got[0].title, 'Paper One'); assert.equal(got[0].body, 'New Gurdwara opens in Surrey');
    assert.match(got[0].path, /^\/news-item\?id=[a-f0-9]{16}$/); assert.match(got[0].url, /^https:\/\/one\.example\.org\//); assert.equal(got[0].kind, 'sangat-saathi-news');
    assert.deepEqual(await w.go(31 * MIN), [], 'never twice');
  });
  await ok('several new stories of one look are one alert, with the newest headline and how many; a tap opens News', async () => {
    w.T += HOUR; w.story('two', 'Blood donation at the Gurdwara'); w.story('one', 'Turban day in the park'); w.story('one', 'Gatka camp for children');
    await w.join('pa', { lang: 'pa' });
    const got = Object.fromEntries((await w.go()).map((x) => [x.to, x]));
    assert.equal(got.onlyOne.title, 'Paper One: 2 new stories'); assert.equal(got.onlyOne.body, 'Gatka camp for children'); assert.equal(got.onlyOne.path, '/news'); assert.equal(got.onlyOne.url, undefined);
    assert.equal(got.all.title, 'Paper One and 1 more: 3 new stories'); assert.equal(got.onlyTwo.title, 'Paper Two');
    assert.equal(got.pa.title, 'Paper One ਅਤੇ 1 ਹੋਰ: 3 ਨਵੀਆਂ ਖ਼ਬਰਾਂ');
  });
  await ok('a restart repeats nothing, and stories found just before it still go out after it', async () => {
    w.T += 2 * HOUR; w.boot(); assert.deepEqual(await w.go(), []);
    w.story('two', 'Nagar kirtan on Sunday'); await w.N.poll({ force: true }); // found, not yet sent
    w.boot(); assert.deepEqual((await w.go(MIN)).map((x) => x.to).sort(), ['all', 'onlyTwo', 'pa']);
    w.boot(); assert.deepEqual(await w.go(MIN), []);
  });
  await ok('at least an hour between two alerts of one person; what comes meanwhile is in the next one', async () => {
    w.T += 2 * HOUR; w.story('one', 'Langar at the hospital'); assert.equal((await w.go()).filter((x) => x.to === 'onlyOne').length, 1);
    w.story('one', 'Kirtan classes start'); assert.deepEqual(await w.go(), []);
    w.story('one', 'Dastar competition results'); assert.deepEqual(await w.go(), []);
    const got = (await w.go(40 * MIN)).find((x) => x.to === 'onlyOne'); assert.equal(got.title, 'Paper One: 2 new stories');
  });
  await ok('the daily limit of the dashboard holds; the rest waits for the next day, as one alert', async () => {
    w.config.news_alerts_per_day = '1'; w.T = Date.UTC(2026, 11, 28, 3, 0); await w.go(); w.web.length = 0; // 08:30 in India, a new day
    await w.join('cap', { news: { papers: ['two'] } });
    w.story('two', 'Seva week one'); assert.equal((await w.go(31 * MIN)).filter((x) => x.to === 'cap').length, 1);
    w.story('two', 'Seva week two'); assert.equal((await w.go(2 * HOUR)).filter((x) => x.to === 'cap').length, 0);
    w.story('two', 'Seva week three'); assert.equal((await w.go(2 * HOUR)).filter((x) => x.to === 'cap').length, 0);
    w.T = Date.UTC(2026, 11, 29, 0, 35); const got = (await w.go()).filter((x) => x.to === 'cap'); // 06:05 the next day
    assert.equal(got.length, 1); assert.equal(got[0].title, 'Paper Two: 2 new stories'); w.config.news_alerts_per_day = '6';
  });
  w.end(); w = world(); await w.go();
  await ok('quiet hours are the person\'s own night, and can be turned off', async () => {
    w.T = Date.UTC(2026, 11, 26, 19, 0); // 00:30 in India, 11:00 in Vancouver
    await w.join('india'); await w.join('awake', { quiet: false }); await w.join('canada', { tz: 'America/Vancouver' }); await w.join('odd', { tz: 'Not/AZone' });
    w.story('one', 'Heritage walk announced');
    assert.deepEqual((await w.go()).map((x) => x.to).sort(), ['awake', 'canada']);
    w.story('one', 'Heritage walk full'); await w.go(4 * HOUR);
    const got = await w.go(90 * MIN); // 06:00 in India
    assert.deepEqual(got.filter((x) => x.to !== 'canada').map((x) => [x.to, x.title]), [['india', 'Paper One: 2 new stories'], ['odd', 'Paper One: 2 new stories']]);
  });
  await ok('the app\'s own rules hold: calm view, hidden sources and topics, a headline hidden or a paper switched off in the dashboard', async () => {
    w.T = Date.UTC(2026, 11, 27, 6, 0); await w.go(); w.web.length = 0;
    await w.join('everything', { news: { papers: 'all', calm: false } }); await w.join('nottwo', { news: { papers: 'all', except: ['two'] } }); await w.join('nopunjab', { news: { papers: 'all', skip: ['punjab'] } });
    w.story('one', 'BJP and Congress trade charges before polls'); let got = await w.go(31 * MIN);
    assert.deepEqual(got.map((x) => x.to), ['everything'], 'politics reaches only somebody who turned the calm view off');
    w.T += 2 * HOUR; w.story('two', 'Road work in Ludhiana ends'); got = (await w.go()).map((x) => x.to); assert.ok(got.includes('india') && !got.includes('nottwo') && !got.includes('nopunjab'));
    w.T += 2 * HOUR; w.story('one', 'A headline the owner hides'); await w.N.poll({ force: true });
    const id = w.N._items().find((i) => i.title === 'A headline the owner hides').id, res = {};
    await w.N.adminRoute({ method: 'PUT', body: { hidden: true } }, res, ['api', 'admin', 'news', 'hide', id]); assert.equal(res.code, 200); assert.deepEqual(await w.go(MIN), []);
    await w.N.adminRoute({ method: 'PUT', body: { sources: { two: false } } }, res, ['api', 'admin', 'news', 'settings']); w.story('two', 'From a paper switched off'); assert.deepEqual(await w.go(31 * MIN), []);
    await w.N.adminRoute({ method: 'PUT', body: { sources: { two: true } } }, res, ['api', 'admin', 'news', 'settings']);
  });
  await ok('Pause all holds everything; switching the feature off drops what comes meanwhile', async () => {
    const res = {}; w.T = Date.UTC(2026, 11, 28, 4, 0); await w.go(); w.web.length = 0; await w.go(2 * HOUR);
    await w.N.adminRoute({ method: 'PUT', body: { paused: true } }, res, ['api', 'admin', 'news', 'settings']); w.story('one', 'Told after the pause'); assert.deepEqual(await w.go(31 * MIN), []);
    await w.N.adminRoute({ method: 'PUT', body: { paused: false } }, res, ['api', 'admin', 'news', 'settings']); assert.ok((await w.go(MIN)).length > 0);
    w.config.feat_news_alerts = 'off'; w.story('one', 'Came while alerts were off'); assert.deepEqual(await w.go(2 * HOUR), []);
    w.config.feat_news_alerts = 'on'; assert.deepEqual(await w.go(MIN), []);
  });
  await ok('one story told by two papers is one alert (Sikh news)', async () => {
    w.config.feat_sikh_news = 'on'; w.T = Date.UTC(2026, 11, 29, 4, 0); await w.go(); w.web.length = 0; await w.go(2 * HOUR);
    w.story('one', 'Gurdwara Sahib in Surrey opens new langar hall'); assert.ok((await w.go(31 * MIN)).some((x) => x.to === 'india'));
    w.story('two', 'Gurdwara Sahib in Surrey opens a new langar hall'); assert.deepEqual((await w.go(2 * HOUR)).filter((x) => x.to === 'india'), []); w.config.feat_sikh_news = 'off';
  });
  await ok('the owner\'s own item waits 5 minutes, so it can still be corrected or deleted, then goes out', async () => {
    const res = {}; w.T = Date.UTC(2026, 11, 30, 4, 0); await w.go(); w.web.length = 0; await w.join('ours', { news: { papers: ['own'] } });
    const add = (title) => w.N.adminRoute({ method: 'POST', body: { title, text: 'A few lines', topic: 'panth' } }, res, ['api', 'admin', 'news', 'own'], new URL('http://x/')).then(() => res.json.item.id);
    const gone = await add('A mistake'); await add('Langar this Sunday'); assert.deepEqual(await w.go(MIN), []);
    await w.N.adminRoute({ method: 'DELETE', body: {} }, res, ['api', 'admin', 'news', 'own', gone], new URL('http://x/')); const got = (await w.go(5 * MIN)).filter((x) => x.to === 'ours');
    assert.equal(got.length, 1); assert.equal(got[0].title, 'Sangat Saathi'); assert.equal(got[0].body, 'Langar this Sunday'); assert.match(got[0].path, /^\/news-item\?id=own-[a-f0-9]+$/);
  });
  await ok('a push service in trouble is tried again and nothing is lost or doubled; one that knows the browser no more ends it', async () => {
    await w.go(2 * HOUR); w.web.length = 0; w.story('one', 'Tried again'); w.status.india = 500; assert.equal((await w.go(31 * MIN)).filter((x) => x.to === 'india').length, 1);
    w.status.india = 201; const again = (await w.go(MIN)).filter((x) => x.to === 'india'); assert.equal(again.length, 1); assert.equal(again[0].body, 'Tried again'); assert.deepEqual((await w.go(MIN)).filter((x) => x.to === 'india'), []);
    w.story('one', 'The last one'); w.status.india = 410; await w.go(2 * HOUR); assert.equal(w.A.store.find({ endpoint: w.people.india.endpoint }), null);
    w.down = true; w.story('one', 'Nobody reachable'); await w.go(2 * HOUR); for (let i = 0; i < 4; i++) await w.go(HOUR); w.down = false; assert.deepEqual((await w.go(MIN)).filter((x) => x.to === 'awake'), [], 'given up after 5 tries');
  });
  await ok('phones: the same alert through Expo with no access token, and the paper\'s own link for the in-app viewer', async () => {
    const res = {}; await w.A.publicRoute({ method: 'POST', headers: {}, body: { kind: 'expo', token: 'ExponentPushToken[abcdefghij1234]', news: { papers: ['one'] }, tz: 'Asia/Kolkata' } }, res, ['api', 'alerts']); assert.equal(res.code, 200);
    w.T = Date.UTC(2026, 11, 31, 4, 0); w.story('one', 'For the phone'); await w.go(); const m = w.phones.find((x) => x.to.startsWith('Expo'));
    assert.equal(m.body, 'For the phone'); assert.match(m.data.url, /^https:\/\/one\./); assert.equal(m.channelId, 'news'); w.status[m.to] = 'gone'; w.T += 2 * HOUR; w.story('one', 'Phone gone'); await w.go(); assert.equal(w.A.store.counts().expo, 0);
  });
  await ok('all off deletes the row; the file holds the choice and nothing about the person', async () => {
    const raw = JSON.parse(fs.readFileSync(path.join(w.dir, 'news-push.json'), 'utf8')), keys = new Set(raw.web.flatMap((r) => Object.keys(r)));
    for (const k of keys) assert.ok(['added', 'endpoint', 'p256dh', 'auth', 'news', 'hukamnama', 'quiet', 'tz', 'lang', 'seen', 'day', 'count', 'last', 'tries', 'triesAt', 'hukamDay', 'hukamTries', 'hukamTriesAt'].includes(k), k);
    assert.ok(!JSON.stringify(raw).includes('1.2.3.4')); await w.join('awake', { news: null }); assert.equal(w.A.store.find({ endpoint: w.people.awake.endpoint }), null);
    const res = {}; await w.A.publicRoute({ method: 'DELETE', headers: {}, body: { endpoint: w.people.canada.endpoint } }, res, ['api', 'alerts']); assert.equal(res.code, 200); assert.equal(w.A.store.find({ endpoint: w.people.canada.endpoint }), null);
    await w.A.publicRoute({ method: 'POST', headers: {}, body: { kind: 'web', subscription: { ...w.people.canada.subscription, endpoint: 'https://evil.example/x' }, news: { papers: 'all' } } }, res, ['api', 'alerts']); assert.equal(res.code, 400);
  });
  await ok('the dashboard sees counts per paper and the last sends, never a subscriber', async () => {
    const v = w.A.adminView(), s = JSON.stringify(v); assert.equal(v.news.papers.own, 1); assert.ok(v.news.all >= 1 && v.news.web === v.news.people && v.log.length > 5 && v.log.every((x) => x.at && x.web)); assert.ok(!s.includes('fcm.googleapis.com') && !s.includes('p256dh'));
  });
  w.end();
}

async function hukamnama() {
  const w = world(); await w.go();
  await ok('the Hukamnama alert goes out once, when the day\'s text is really here, and carries no Gurbani', async () => {
    w.T = Date.UTC(2026, 11, 26, 0, 10); w.day = '2026-12-25'; await w.go(); await w.join('h', { news: null, hukamnama: true }); assert.deepEqual(await w.go(MIN), [], 'yesterday\'s is not told');
    w.T = Date.UTC(2026, 11, 26, 0, 31); w.day = '2026-12-26'; const got = await w.go(); assert.equal(got.length, 1);
    assert.deepEqual([got[0].title, got[0].body, got[0].path, got[0].kind], ['Daily Hukamnama', "Today's Hukamnama is ready to read.", '/hukamnama', 'sangat-saathi-hukamnama']);
    assert.deepEqual(await w.go(MIN), []); w.boot(); assert.deepEqual(await w.go(MIN), [], 'not again after a restart');
  });
  await ok('somebody who turns it on after today\'s came is told from tomorrow; a sleeping person in the morning; and not a day late', async () => {
    await w.join('later', { news: null, hukamnama: true }); assert.deepEqual(await w.go(MIN), []);
    await w.join('uk', { news: null, hukamnama: true, tz: 'Europe/London' }); w.T = Date.UTC(2026, 11, 27, 0, 31); w.day = '2026-12-27'; assert.deepEqual((await w.go()).map((x) => x.to).sort(), ['h', 'later']);
    w.T = Date.UTC(2026, 11, 27, 6, 1); assert.deepEqual((await w.go()).map((x) => x.to), ['uk']);
    w.down = true; w.T = Date.UTC(2026, 11, 28, 0, 31); w.day = '2026-12-28'; await w.go(); w.down = false; assert.deepEqual((await w.go(MIN)).map((x) => x.to).sort(), ['h', 'later'], 'tried again');
  });
  await ok('one Hukamnama, one alert: the SGPC\'s daily post is left out of the news alerts of somebody who has the Hukamnama alert', async () => {
    await w.join('both', { news: { papers: ['sgpc'] }, hukamnama: true }); await w.join('sgpcOnly', { news: { papers: ['sgpc'] } });
    w.T = Date.UTC(2026, 11, 28, 4, 0); w.story('sgpc', '28-Dec-2026'); const got = await w.go(); assert.deepEqual(got.map((x) => [x.to, x.body]), [['sgpcOnly', 'Hukamnama, 28 December']]);
  });
  await ok('switched off in the dashboard: nothing goes out, and nothing is fetched for it', async () => {
    assert.equal(w.A.hukamWanted(), true); w.config.feat_hukamnama_alert = 'off'; assert.equal(w.A.hukamWanted(), false);
    w.T = Date.UTC(2026, 11, 29, 0, 31); w.day = '2026-12-29'; assert.deepEqual(await w.go(), []);
  });
  w.end();
  await ok('with Today\'s Hukamnama switched off, the day\'s text is still fetched while somebody waits for it, and SGPC is not asked', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-alerts-h-')), asked = []; let want = false;
    const answer = { date: { gregorian: { year: 2026, month: 12, date: 26 } }, shabadIds: [1], shabads: [{ shabadInfo: { shabadId: 1, pageNo: 1 }, verses: [{ verseId: 1, shabadId: 1, pageNo: 1, lineNo: 1, verse: { unicode: 'TEST LINE' }, translation: {}, transliteration: {} }] }] };
    const h = H.create({ dataDir: dir, config: () => ({}), send: () => {}, body: async () => ({}), now: () => new Date(Date.UTC(2026, 11, 26, 0, 31)), textWanted: () => want, fetchImpl: async (u) => { asked.push(u); return new Response(JSON.stringify(answer), { status: 200 }); } });
    assert.equal((await h.runSlot('06:00')).ran, false); assert.equal(h.ready(), ''); want = true;
    assert.equal((await h.runSlot('06:00')).ran, true); assert.equal(asked.length, 1); assert.match(asked[0], /banidb/); assert.equal(h.ready(), '2026-12-26'); assert.equal((await h.runSlot('06:30')).ran, false, 'one day, one fetch');
    fs.rmSync(dir, { recursive: true, force: true });
  });
}

// What a home computer goes through: its internet away for some minutes, a clock put right, a file lost.
async function rough() {
  await ok('the internet away for four minutes when the Hukamnama comes: told when it is back, once', async () => {
    const w = world(); await w.go(); await w.join('h', { news: null, hukamnama: true }); w.T = Date.UTC(2026, 11, 27, 0, 31); w.day = '2026-12-27';
    w.down = true; for (let i = 0; i < 4; i++) await w.go(MIN); w.down = false; let got = 0; for (let i = 0; i < 60; i++) got += (await w.go(5 * MIN)).length; assert.equal(got, 1); w.end();
  });
  await ok('one story, one alert, also when the paper read second says it published first', async () => {
    const w = world(); w.config.feat_sikh_news = 'on'; await w.go(); await w.join('a'); await w.join('onlyTwo', { news: { papers: ['two'] } });
    w.story('one', 'Gurdwara Sahib in Surrey opens new langar hall'); assert.deepEqual((await w.go()).map((x) => x.to), ['a']);
    w.story('two', 'Gurdwara Sahib in Surrey opens a new langar hall', HOUR); assert.deepEqual((await w.go(2 * HOUR)).map((x) => x.to), ['onlyTwo'], 'only somebody who does not read the first paper'); w.end();
  });
  await ok('the clock a month ahead and then put right: feeds are read and alerts go on the same day', async () => {
    const w = world(); await w.go(); await w.join('a', { hukamnama: true }); const T = w.T;
    w.T += 30 * 24 * HOUR; w.day = '2027-01-25'; w.story('one', 'While the clock was wrong'); await w.go();
    w.T = T + 24 * HOUR; w.day = '2026-12-27'; w.story('one', 'The clock is right again'); assert.deepEqual((await w.go()).map((x) => x.body).sort(), ['The clock is right again', "Today's Hukamnama is ready to read."]);
    assert.deepEqual(await w.go(2 * HOUR), []); w.end();
  });
  await ok('alerts.json lost: people still hear of the next story, and of nothing old', async () => {
    const w = world(); await w.go(); await w.join('a'); for (let i = 0; i < 3; i++) { w.story('one', `Seva day ${i}`); assert.equal((await w.go(HOUR)).length, 1); }
    fs.unlinkSync(path.join(w.dir, 'alerts.json')); w.boot(); assert.deepEqual(await w.go(HOUR), []); w.story('one', 'After the loss'); assert.deepEqual((await w.go(HOUR)).map((x) => x.body), ['After the loss']); w.end();
  });
  await ok('the Hukamnama alert switched off in the dashboard: the SGPC\'s post is news again for those who had asked for both', async () => {
    const w = world(); await w.go(); await w.join('both', { news: { papers: ['sgpc'] }, hukamnama: true }); w.config.feat_hukamnama_alert = 'off'; w.story('sgpc', '26-Dec-2026'); assert.equal((await w.go()).length, 1); w.end();
  });
  await ok('one phone token of another Expo project does not take the alert from everybody else', async () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({ token: `ExponentPushToken[abcdefghij${i}]` })), got = []; let calls = 0;
    const s = P.sender({ store: { remove() {} }, vapid: {}, env: {}, fetchImpl: async (u, o) => { calls++; const l = JSON.parse(o.body).map((m) => m.to);
      if (l.length > 1 && l.includes(rows[7].token)) return new Response(JSON.stringify({ errors: [{ code: 'PUSH_TOO_MANY_EXPERIENCE_IDS', details: {} }] }), { status: 400 });
      got.push(...l); return new Response(JSON.stringify({ data: l.map(() => ({ status: 'ok' })) }), { status: 200 }); } });
    assert.equal((await s.send({ title: 'T', body: 'B' }, rows)).expo.sent, 20); assert.deepEqual(got.sort(), rows.map((r) => r.token).sort(), 'each once'); assert.ok(calls < 12);
  });
  await ok('many people with choices of their own: 400 headlines are compared once, not once per person', async () => {
    const w = world(); await w.go(); w.config.feat_sikh_news = 'on'; for (let i = 0; i < 400; i++) w.feeds.one.push({ title: `Nagar kirtan and langar seva number ${i} in village ${i * 7}`, slug: 'x' + i, at: w.T - MIN * i }); await w.go(31 * MIN);
    let compared = 0; const { twins } = require('./sikhnews');
    w.A.use({ news: { on: () => true, paused: () => false, important: () => false, papers: () => [], list: () => { compared++; return w.N._items().map((i) => ({ ...i, sourceName: i.source, topic: '' })); }, twins } });
    for (let i = 0; i < 300; i++) w.A.store.put({ token: `ExponentPushToken[abcdefghij${i}]` }, { news: { papers: ['one'], except: ['p' + i], skip: [], calm: true }, tz: 'Asia/Kolkata', quiet: false, seen: 0 }, w.T);
    w.story('one', 'New seva at Sri Darbar Sahib'); await w.go(); assert.equal(w.phones.length, 300); assert.equal(compared, 1); w.end();
  });
}

async function important() {
  await ok('important news only: the rare alerts of the model go to those who asked for them, after their own night', async () => {
    const w = world(); await w.go(); await w.join('rare', { news: { papers: 'important' } }); await w.join('rareAsleep', { news: { papers: 'important' }, tz: 'America/Vancouver' }); await w.join('all');
    assert.equal(w.A.wantsImportant(), true); w.story('one', 'An ordinary story'); assert.deepEqual((await w.go(HOUR)).map((x) => x.to), ['all']); // 23:00 in Vancouver
    await w.A.sendImportant({ title: 'SGPC (official)', body: 'A date has changed', url: 'https://sgpc.net/x' }); assert.deepEqual(w.web.splice(0).map((x) => x.to), ['rare']);
    assert.deepEqual((await w.go(MIN)).map((x) => x.to), []); assert.deepEqual((await w.go(7 * HOUR)).filter((x) => x.body === 'A date has changed').map((x) => x.to), ['rareAsleep']); w.end();
  });
}

async function server() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-alerts-srv-')), port = pickPort(5900, 300), base = `http://localhost:${port}`, b = browser('dash');
  // The push service, played by a small file loaded into the server before it starts: it writes down what it was sent.
  const seen = path.join(dir, 'pushed.txt'), fake = path.join(dir, 'fake-push.js');
  fs.writeFileSync(fake, `const real = globalThis.fetch, fs = require('fs'); globalThis.fetch = async (u, o) => { if (!String(u).startsWith('https://fcm.googleapis.com/')) return real(u, o); fs.appendFileSync(${JSON.stringify(seen)}, Buffer.from(o.body).toString('base64') + '\\n'); return new Response(null, { status: 201 }); };`);
  const srv = spawn(process.execPath, ['--require', fake, 'server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw', NEWS_FIRST_POLL_MS: '600000', HUKAMNAMA_SCHEDULER: 'off', ALERTS_TICK_MS: '200', ASK_AI_KEY: '', VAPID_PRIVATE_KEY: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
  const j = async (m, p, body, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { s: r.status, h: r.headers, j: await r.json().catch(() => null) }; };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw' })).j.token;
    await ok('server: both alerts are on by default; news alerts wait for News; a key is made with nothing set up, the reminders\' own', async () => {
      let r = await j('GET', '/api/alerts'); assert.equal(r.s, 200); assert.equal(r.j.news, false); assert.equal(r.j.hukamnama, true); assert.ok(r.j.vapidKey.length > 80); assert.equal(r.j.perDay, AL.PER_DAY);
      assert.equal((await j('GET', '/api/reminders/push')).j.vapidKey, r.j.vapidKey, 'one browser has one push address, made for one key');
      const c = (await j('GET', '/api/admin/config', null, t)).j; assert.equal((await j('PUT', '/api/admin/config', { ...c, feat_news: 'on', news_alerts_per_day: '99' }, t)).s, 400); assert.equal((await j('PUT', '/api/admin/config', { ...c, feat_news: 'on', news_alerts_per_day: '4' }, t)).s, 200);
      r = await j('GET', '/api/alerts'); assert.equal(r.j.news, true); assert.equal(r.j.perDay, 4); assert.equal(r.j.important, false); assert.ok(r.j.papers.some((x) => x.id === 'sgpc') && r.j.papers.some((x) => x.id === 'own'));
    });
    await ok('server: a browser signs up, changes its choice and leaves; the dashboard needs its sign-in and sees counts', async () => {
      const me = { kind: 'web', subscription: b.subscription, tz: 'Asia/Kolkata', lang: 'en' };
      assert.deepEqual((await j('POST', '/api/alerts', { ...me, news: { papers: ['sgpc', 'sikhpa'] }, hukamnama: true })).j.news.papers, ['sgpc', 'sikhpa']); assert.equal((await j('GET', '/api/admin/alerts')).s, 401);
      let v = (await j('GET', '/api/admin/alerts', null, t)).j; assert.equal(v.news.people, 1); assert.equal(v.news.papers.sikhpa, 1); assert.equal(v.hukamnama.people, 1); assert.ok(!JSON.stringify(v).includes('fcm'));
      await j('POST', '/api/alerts', { ...me, news: null, hukamnama: true }); v = (await j('GET', '/api/admin/alerts', null, t)).j; assert.equal(v.news.people, 0); assert.equal(v.hukamnama.people, 1);
      await j('DELETE', '/api/alerts', { endpoint: b.endpoint }); assert.equal((await j('GET', '/api/admin/alerts', null, t)).j.hukamnama.people, 0);
    });
    await ok('server: "Send a test to this browser" really sends, keeps nothing, and says how it went; the page may run its worker', async () => {
      const r = await j('POST', '/api/admin/alerts/test', { subscription: b.subscription, what: 'hukamnama' }, t); assert.equal(r.j.sent, true); assert.equal(r.j.status, 201); assert.equal(r.j.log[0].what, 'test');
      const m = b.open(Buffer.from(fs.readFileSync(seen, 'utf8').trim().split('\n').pop(), 'base64')); assert.equal(m.title, 'Test: Daily Hukamnama'); assert.equal(m.path, '/admin'); assert.equal(r.j.hukamnama.people, 0);
      assert.equal((await j('POST', '/api/admin/alerts/test', { subscription: b.subscription, what: 'news' })).s, 401);
      const w = await fetch(base + '/admin/alert-sw.js'); assert.equal(w.status, 200); assert.match(w.headers.get('content-type'), /javascript/); assert.match(await w.text(), /notificationclick/);
      const page = await fetch(base + '/admin'); assert.match(page.headers.get('content-security-policy'), /worker-src 'self'/); const html = await page.text(); for (const x of ['feat_hukamnama_alert', 'news_alerts_per_day', '/admin/alerts/test']) assert.ok(html.includes(x), x);
    });
    await ok('server: the day\'s Hukamnama in the data folder is told once to the browser that asked', async () => {
      await j('POST', '/api/alerts', { kind: 'web', subscription: b.subscription, news: null, hukamnama: true, quiet: false, tz: 'Asia/Kolkata', lang: 'hi' }); const day = H.istDate(); const count = () => fs.readFileSync(seen, 'utf8').trim().split('\n').length, was = count();
      fs.writeFileSync(path.join(dir, 'hukamnama', day + '.json'), JSON.stringify({ date: day, lines: [{ id: 1, gurmukhi: 'TEST LINE' }] }));
      for (let i = 0; i < 100 && count() === was; i++) await new Promise((r) => setTimeout(r, 100));
      await new Promise((r) => setTimeout(r, 800)); assert.equal(count(), was + 1); const m = b.open(Buffer.from(fs.readFileSync(seen, 'utf8').trim().split('\n').pop(), 'base64')); assert.equal(m.title, 'रोज़ का हुकमनामा'); assert.ok(!JSON.stringify(m).includes('TEST LINE'));
    });
  } finally { srv.kill(); await new Promise((r) => { srv.on('exit', r); setTimeout(r, 3000); }); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
}

(async () => { await news(); await hukamnama(); await rough(); await important(); await server(); console.log(`\nalerts: ${n} tests passed`); })().catch(() => process.exit(1));
