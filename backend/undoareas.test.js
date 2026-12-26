// Undo and History for points, Kirat, news, feedback, the welcome texts and imports (owner's list of 24 Dec 2026, job 1).
// A real server with a folder of its own: every change goes through the dashboard's own address, is undone, and the data is
// compared with what was there; then the conflict, the restart, the damaged and the missing copy, and who may do what.
// No person's words may stand in the log or in what the Changes page gets. Run: node undoareas.test.js (part of npm test).
const assert = require('assert/strict');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path'); const zlib = require('zlib'); const http = require('http');
const { pickPort } = require('./testport.js'); const C = require('./changelog'); const U = require('./undostore'); const N = require('./news');
const tests = []; const test = (n, f) => tests.push([n, f]);
const tmp = (n) => fs.mkdtempSync(path.join(os.tmpdir(), n));
const HOUR = 3600e3, DAY = 24 * HOUR;
// Files only the server's own account may read. Windows has no such numbers (every file reads as 666 there): it keeps to the folder's own rights.
const ownerOnly = (p, mode) => { const m = fs.statSync(p).mode & 0o777; if (process.platform !== 'win32') assert.equal(m, mode, p); };

// ---------- the log and the copies beside it ----------
test('many rows deleted, added, changed and moved at once (an import) come back in their places', () => {
  const rows = (s) => [...s].map((id) => ({ id, t: 1 })); let n = 0, seed = 7; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % k; };
  for (const [b, a] of [['abcd', 'cd'], ['abcd', 'dc'], ['abcdef', 'fxca'], ['', 'ab'], ['ab', '']]) assert.deepEqual(C.revert(rows(a), C.diff(rows(b), rows(a))), rows(b), `${b} ${a}`);
  for (; n < 3000; n++) {
    const b = rows('abcdefgh').filter(() => rnd(4)), a = [...b, ...rows('xyz').filter(() => rnd(2))].filter(() => rnd(4)).map((r) => ({ ...r, t: rnd(3) })); for (let i = a.length - 1; i > 0 && n % 2; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    assert.deepEqual(C.revert(a, C.diff(b, a)), b, JSON.stringify([b, a])); assert.deepEqual(C.revert({ l: a }, C.rowSteps(['l'], b, a)).l.map((r) => r.id).sort(), b.map((r) => r.id).sort());
  }
});
test('a small change stays in the log; a large one and a person\'s own words go to a copy of their own', () => {
  const dir = tmp('ss-undo-'); let t = 1e12; const log = C.create(dir, { now: () => t }), by = { id: 'owner', name: 'Owner' };
  const make = (undo, x = {}) => log.add({ by, what: 'x', undo, ...x }), st = (b, more = {}) => [{ doc: 'config', steps: [{ p: ['k'], b, a: '' }], ...more }];
  const small = make(st('one')), large = make(st('L'.repeat(C.MAX_UNDO_BYTES))), own = make(st('+91 98765 43210', { keep: { until: t + HOUR, subject: 'kirat:p1' }, extra: { photos: ['AAAA'] } }));
  assert.ok(small.undo && !small.held); assert.ok(large.held && !large.undo && !large.held.until); assert.ok(own.held.until === t + HOUR && !own.undo);
  const raw = fs.readFileSync(path.join(dir, 'admin-log.jsonl'), 'utf8'); assert.ok(!/98765|LLLL|kirat:p1|AAAA|keep/.test(raw)); assert.ok(!JSON.stringify(log.page()).includes('98765'));
  const f = (x) => path.join(dir, 'admin-undo', x.id + '.json.gz'); ownerOnly(f(own), 0o600); ownerOnly(path.dirname(f(own)), 0o700);
  assert.deepEqual(log.get(own.id).undo, [{ doc: 'config', steps: [{ p: ['k'], b: '+91 98765 43210', a: '' }], extra: { photos: ['AAAA'] } }]); assert.equal(log.get(large.id).undo[0].steps[0].b.length, C.MAX_UNDO_BYTES);
  // Read again by a new start; a copy that nobody's change names is deleted, and so is one whose time is over.
  fs.writeFileSync(path.join(dir, 'admin-undo', 'ffffffffffff.json.gz'), 'x'); fs.writeFileSync(path.join(dir, 'admin-undo', 'half.tmp'), 'x');
  let again = C.create(dir, { now: () => t }); assert.deepEqual(fs.readdirSync(path.join(dir, 'admin-undo')).sort(), [large.id, own.id].map((x) => x + '.json.gz').sort()); assert.ok(again.get(own.id).undo);
  t += HOUR; assert.ok(!again.get(own.id).undo); assert.match(again.get(own.id).why, /24 hours, and that time is over/); assert.equal(again.page().items.find((x) => x.id === own.id).canUndo, false); again.tidy(); assert.ok(!fs.existsSync(f(own)) && fs.existsSync(f(large)));
  // The computer's clock was a year ahead when the copy was made, and is put right: the copy does not live on for a year.
  t += 365 * DAY; const ahead = make(st('+91 98765 43210', { keep: { until: t + DAY, subject: 'kirat:p2' } })); assert.ok(fs.existsSync(f(ahead)));
  t -= 365 * DAY; const back = C.create(dir, { now: () => t }); assert.ok(!back.get(ahead.id).undo && !fs.existsSync(f(ahead)), 'a copy from the future is gone at the next start');
  // Damaged, cut short, and missing copies are each said plainly.
  const z = fs.readFileSync(f(large)); fs.writeFileSync(f(large), z.subarray(0, z.length - 9)); assert.match(again.get(large.id).why, /damaged/); const bad = Buffer.from(z); bad[bad.length - 6] ^= 1; fs.writeFileSync(f(large), bad); assert.match(again.get(large.id).why, /damaged/);
  fs.writeFileSync(f(large), zlib.gzipSync(JSON.stringify({ id: 'another', undo: [] }))); assert.match(again.get(large.id).why, /damaged/, 'the copy of another change is not used'); fs.unlinkSync(f(large)); assert.match(again.get(large.id).why, /not kept any more/); assert.equal(again.page().items.find((x) => x.id === large.id).canUndo, false);
  fs.rmSync(dir, { recursive: true, force: true });
});
test('the copies have a limit, the oldest go first; a person\'s own deletion takes theirs away; an undone change keeps none', () => {
  const dir = tmp('ss-undo-'), log = C.create(dir), by = { id: 'owner', name: 'Owner' }, big = 'L'.repeat(C.MAX_UNDO_BYTES);
  const all = Array.from({ length: U.MAX_LARGE + 3 }, (_, i) => log.add({ by, what: 'import ' + i, undo: [{ doc: 'config', steps: [{ p: ['k'], b: big, a: '' }] }] })); const can = () => all.map((x) => log.canUndo(x));
  assert.deepEqual(can(), all.map((_, i) => i >= 3));
  const own = (s) => log.add({ by, what: 'x', undo: [{ doc: 'kirat', steps: [{ p: ['posts'], id: 'a', b: {} }], keep: { subject: s } }] }), a = own('kirat:a'), b = own('kirat:b'), a2 = own('kirat:a');
  assert.equal(log.copies('kirat:a').length, 2); log.forget('kirat:a'); assert.deepEqual([a, b, a2].map((x) => log.canUndo(x)), [false, true, false]);
  log.add({ by, what: 'Undid: x', undoes: b.id }); assert.equal(fs.existsSync(path.join(dir, 'admin-undo', b.id + '.json.gz')), false); assert.ok(log.get(b.id).undone);
  fs.rmSync(dir, { recursive: true, force: true });
});
test('History lists one part of the dashboard, or one item, also for lines from before', () => {
  const dir = tmp('ss-undo-'), old = (id, what) => JSON.stringify({ id, at: '2026-12-01T00:00:00Z', by: { id: 'owner', name: 'Owner' }, what });
  fs.writeFileSync(path.join(dir, 'admin-log.jsonl'), [old('a1', 'Kirat p1: approved'), old('a2', 'Seva points: the points formula saved'), old('a3', 'Undid: Settings: Radio: on → off'), old('a4', 'News and alerts own: added or did'), old('a5', 'Kirat things and more')].join('\n') + '\n');
  const log = C.create(dir); log.add({ by: { id: 'owner', name: 'Owner' }, what: 'Kirat p2: rejected', area: 'kirat', item: 'p2' }); const ids = (o) => log.page(o).items.map((x) => x.id);
  assert.equal(ids({ area: 'kirat' }).length, 2); assert.equal(ids({ area: 'kirat' })[1], 'a1'); assert.deepEqual(ids({ area: 'points' }), ['a2']); assert.deepEqual(ids({ area: 'config' }), ['a3']); assert.deepEqual(ids({ area: 'news' }), ['a4']); assert.equal(ids({ area: 'kirat', item: 'p2' }).length, 1); assert.equal(ids({}).length, 6);
  fs.rmSync(dir, { recursive: true, force: true });
});

// ---------- alerts: with a clock of its own, because of the quiet hours ----------
test('news alerts: approve and reject come back, one that went out never does, and Undo never sends one at once', async () => {
  const dir = tmp('ss-undo-news-'); let T = Date.UTC(2026, 11, 24, 6, 0); const posts = [];
  const alert = (id, x) => ({ id, event: id, category: 'official', createdAt: T - HOUR, sentAt: 0, title: 'Notice ' + id, source: 'sgpc', link: 'https://sgpc.net/' + id, items: [{ id, source: 'sgpc', title: 'Notice ' + id, link: 'https://sgpc.net/' + id }], reason: '', result: null, ...x });
  fs.writeFileSync(path.join(dir, 'news-alerts.json'), JSON.stringify({ alerts: [alert('soon', { status: 'pending', sendAt: T + HOUR }), alert('late', { status: 'pending', sendAt: T + 5 * 60e3 }), alert('held', { status: 'held', sendAt: 0 }), alert('out', { status: 'pending', sendAt: T + 9 * 60e3 })] }));
  const changes = C.create(dir, { now: () => T }), by = { id: 'owner', name: 'Owner' };
  const n = N.routes({ dataDir: dir, send: () => {}, body: async () => ({}), clientIp: () => '1', config: () => ({ feat_news: 'on', feat_news_alerts: 'on' }), env: { EXPO_ACCESS_TOKEN: 'x' }, fetchImpl: async (u) => { posts.push(u); throw new Error('no network in a test'); }, now: () => T, autoStart: false, changes });
  const act = (id, action) => changes.run({ by }, async () => { await n.ownerAction(id, action); const s = changes.said(); return changes.add({ by, what: s.what, undo: changes.steps(), area: 'news', item: s.item, final: s.final, warn: s.warn }); });
  const undo = (x) => { const u = changes.get(x.id); if (!u.undo) return u.why; const d = n.undoDoc(), steps = u.undo[0].steps, no = d.refuse(steps); if (no) return no; const v = C.revert(d.read(), steps); if (!v) return 'conflict'; return changes.run({ by }, () => { d.save(v, steps); return changes.add({ by, what: 'Undid', undo: changes.steps(), undoes: x.id, area: 'news', item: x.item, warn: changes.said().warn }); }); };
  const at = (id) => { const a = n._alerts().find((x) => x.id === id); return [a.status, a.sendAt]; };
  const was = at('soon'), no = await act('soon', 'reject'); assert.equal(no.what, 'News alert "Notice soon": rejected'); assert.match(no.warn, /goes to phones then/); assert.deepEqual(at('soon'), ['rejected', was[1]]); const back = undo(no); assert.deepEqual(at('soon'), was);
  assert.ok(undo(back).id); assert.equal(at('soon')[0], 'rejected', 'the undoing can be undone'); assert.match(undo(no).why || undo(no), /conflict|not kept/);
  const late = await act('late', 'reject'); T += 10 * 60e3; undo(late); assert.equal(at('late')[0], 'held', 'its time is over: it waits for a person'); await n.deliverDue(); assert.equal(at('late')[0], 'held');
  const yes = await act('held', 'approve'); assert.equal(at('held')[0], 'approved'); undo(yes); assert.deepEqual(at('held'), ['held', 0]);
  const approved = await act('late', 'approve'); const sent = await act('late', 'send'); assert.equal(at('late')[0], 'sent'); assert.equal(undo(sent), 'This alert has gone to phones and browsers, so it cannot be taken back.'); assert.equal(undo(approved), 'This alert has gone to phones and browsers, so it cannot be taken back.');
  const line = (x) => changes.page({ area: 'news', stop: n.wentOut }).items.find((y) => y.id === x.id); assert.deepEqual([line(sent).canUndo, line(approved).canUndo, line(approved).why], [false, false, 'This alert has gone to phones and browsers, so it cannot be taken back.']);
  assert.equal(posts.length, 0); fs.rmSync(dir, { recursive: true, force: true });
});

// ---------- a real picture ----------
const png = (seed) => { const chunk = (name, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); return Buffer.concat([l, Buffer.from(name), data, Buffer.alloc(4)]); }; const h = Buffer.alloc(13); h.writeUInt32BE(16, 0); h.writeUInt32BE(16, 4); h[8] = 8; return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(Buffer.alloc(272, seed), { level: 0 })), chunk('IEND', Buffer.alloc(0))]); };

async function server() {
  const dir = tmp('ss-undo-srv-'), port = pickPort(7360, 90), base = `http://localhost:${port}`, OWN = 'owner-test-password', PW = 'sarbat bhala 77', step = (n) => console.log('ok  : server:', n);
  const feed = http.createServer((q, s) => { s.writeHead(200, { 'Content-Type': 'application/rss+xml' }); s.end('<rss><channel></channel></rss>'); }); await new Promise((r) => feed.listen(0, '127.0.0.1', r)); const feedUrl = `http://127.0.0.1:${feed.address().port}/`;
  // What was there before the server starts: one source of the owner's own with two headlines.
  const custom = { id: 'c-aa11', name: 'Sikh Paper', lang: 'English', site: 'https://paper.example.org/', feed: 'https://paper.example.org/feed', terms: 'public headlines and links' };
  fs.writeFileSync(path.join(dir, 'news-settings.json'), JSON.stringify({ sources: { 'c-aa11': false }, paused: false, hidden: [], custom: [custom], allow: [], deny: [] }));
  fs.writeFileSync(path.join(dir, 'news.json'), JSON.stringify({ items: [1, 2].map((i) => ({ id: 'head' + i, title: 'Headline ' + i, snippet: '', link: 'https://paper.example.org/' + i, source: 'c-aa11', published: Date.now() - i * HOUR, topic: 'panth' })), feeds: { 'c-aa11': { lastFetch: 5, lastOk: 5 } } }));
  const L = require('./library'), TRACKS = Array.from({ length: 2500 }, (_, i) => { const url = `https://sikhlive.com/Kirtan/Harjinder%20Singh/${i}.mp3`; return L.cleanTrack({ id: L.trackId(url), heading: 'Kirtan and Shabads', artist: 'Harjinder Singh', album: '', title: 'Track ' + i, url, page: '', credit: 'Source: SikhLive.com', license: 'Written permission (test)', approved: true }); });
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(TRACKS)));
  let srv, logs = '';
  const start = async () => {
    srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: OWN, HUKAMNAMA_SCHEDULER: 'off', NEWS_FIRST_POLL_MS: '2000000000', NEWS_FEEDS_OVERRIDE: JSON.stringify(Object.fromEntries(N.SOURCES.map((s) => [s.id, feedUrl]))) }, stdio: ['ignore', 'pipe', 'pipe'] });
    srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
    for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; } }
  };
  const stop = () => new Promise((r) => { srv.once('exit', r); srv.kill(); });
  const call = async (t, m, p, b, head = {}) => { const r = await fetch(base + '/api/' + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}), ...head }, body: b === undefined ? undefined : Buffer.isBuffer(b) ? b : JSON.stringify(b) }); return { s: r.status, h: r.headers, j: await r.json().catch(() => ({})) }; };
  const file = (n) => { try { return fs.readFileSync(path.join(dir, n), 'utf8'); } catch { return null; } }, data = (n) => JSON.parse(file(n));
  try {
    await start();
    let r = await call('', 'POST', 'admin/login', { password: OWN }), owner = r.j.token; const A = (m, p, b, t = owner) => call(t, m, 'admin/' + p, b);
    await A('POST', 'helpers', { name: 'Simran', password: PW }); const helper = (await call('', 'POST', 'admin/login', { name: 'Simran', password: PW })).j.token;
    const cfg = (await A('GET', 'config')).j; assert.equal((await A('PUT', 'config', { ...cfg, feat_points: 'on', feat_accounts: 'on', feat_kirat: 'on', feat_feedback: 'on', feat_news: 'on', feat_onboarding: 'on' })).s, 200);
    // Makes one change and gives its line's id; the change must say that it can be undone.
    const change = async (m, p, b, t = owner) => { const x = await A(m, p, b, t); assert.ok(x.s < 300, `${m} ${p}: ${x.s} ${JSON.stringify(x.j).slice(0, 200)}`); assert.equal(x.h.get('x-undo'), '1', `${m} ${p} can be undone`); return x.h.get('x-change'); };
    const undo = async (id, t = owner) => A('POST', 'changes/undo', { id }, t), undone = async (id, t) => { const x = await undo(id, t); assert.equal(x.s, 200, x.j.error); return x.h.get('x-change'); }, refused = async (id, re, t) => { const x = await undo(id, t); assert.ok(x.s === 409 || x.s === 403, String(x.s)); assert.match(x.j.error, re); };
    const line = async (id, q = '') => (await A('GET', 'changes?limit=200' + q)).j.items.find((x) => x.id === id);
    // One round for each change: undone, the file is as it was; the undoing undone, as after the change; and undone again.
    const round = async (name, m, p, b, files, t) => {
      const before = files.map(file), id = await change(m, p, b, t), after = files.map(file); assert.notDeepEqual(after, before, name);
      const back = await undone(id, t); assert.deepEqual(files.map(file), before, name + ': exactly as it was'); await refused(id, /undone already/, t);
      const forth = await undone(back, t); assert.deepEqual(files.map((f) => JSON.parse(file(f))), after.map((x) => JSON.parse(x)), name + ': the undoing undone'); await undone(forth, t); assert.deepEqual(files.map(file), before, name + ': and back again');
      return id;
    };

    // ---------- welcome texts ----------
    await change('PUT', 'onboarding', { lang: 'en', texts: { [require('./onboarding').KEYS[1]]: 'Second words' } });
    const K = require('./onboarding').KEYS, w = await round('welcome texts', 'PUT', 'onboarding', { lang: 'en', texts: { [K[0]]: 'First words', [K[1]]: 'Other words' } }, ['onboarding.json'], helper);
    assert.match((await line(w)).what, /^Welcome texts, English: ".+", ".+" changed$/); assert.equal((await line(w)).by, 'Simran');
    const w1 = await change('PUT', 'onboarding', { lang: 'en', texts: { [K[0]]: 'A' } }), pa = await change('PUT', 'onboarding', { lang: 'pa', texts: { [K[0]]: 'ੳ' } }); await change('PUT', 'onboarding', { lang: 'en', texts: { [K[0]]: 'B' } }); let now = file('onboarding.json');
    await refused(w1, /changed again since/); assert.equal(file('onboarding.json'), now); await undone(pa); assert.equal(data('onboarding.json').en[K[0]], 'B', 'the other language stays'); assert.deepEqual(data('onboarding.json').pa, {});
    assert.equal((await call('', 'GET', 'onboarding')).j.edits.en[K[0]], 'B', 'and the app sees it');
    step('welcome texts: undone exactly, one language at a time; a text changed again since is left alone');

    // ---------- points ----------
    const P = require('./points'), next = { ...P.DEFAULT_CONFIG, x: 3, weights: { ...P.WEIGHTS, 2: 9 } }; await A('PUT', 'points/config', { ...P.DEFAULT_CONFIG, y: 2 });
    const f = await round('formula', 'PUT', 'points/config', next, ['points/config.json']); assert.match((await line(f)).what, /^Seva points formula: points for a paath: 1 → 3; points for a day of streak: 2 → 1; weight of .+: 5 → 9$/);
    const f1 = await change('PUT', 'points/config', next); await A('PUT', 'points/config', { ...next, x: 4 }); await refused(f1, /changed again since/); assert.equal(data('points/config.json').x, 4);
    r = await A('PUT', 'points/config', { ...next, x: 4 }); assert.equal(r.h.get('x-undo'), null); assert.match((await line(r.h.get('x-change'))).why, /Nothing was different/);
    await A('POST', 'points/season/reset'); const season = data('points/state.json'); const s1 = await round('season', 'POST', 'points/season/reset', undefined, ['points/state.json']); assert.equal((await line(s1)).what, 'Seva points: season 3 started'); assert.deepEqual(data('points/state.json'), season);
    const sign = async (name) => (await call('', 'POST', 'account/signup', { username: name, password: 'long enough words' })).j, one = await sign('person-one'), two = await sign('person-two');
    for (const [who, n] of [[one, 1], [two, 2]]) { r = await call(who.token, 'POST', 'points/events', { events: [{ id: 'evt0000' + n, type: 'paath', baniId: 2, ts: Date.now() - HOUR, durationSec: 900, tz: 'Asia/Kolkata', tzOffsetMin: 330 }] }); assert.equal(r.j.accepted, 1); await call(who.token, 'PUT', 'points/profile', { optIn: true, nickname: 'Secret Nick ' + n, country: 'IN' }); }
    const top = async () => (await A('GET', 'points/top?period=all')).j.entries, uid = (await top()).find((x) => x.nickname === 'Secret Nick 1').id, uid2 = (await top()).find((x) => x.nickname === 'Secret Nick 2').id, uf = `points/users/${uid}.json`, nicks = async () => (await call('', 'GET', 'points/leaderboard?period=all')).j.entries.map((x) => x.nickname).sort();
    await round('hide', 'POST', 'points/hide', { id: uid, hidden: true }, [uf], helper); const rm = await round('off the board', 'DELETE', 'points/board/' + uid, undefined, [uf], helper); assert.equal((await line(rm)).what, 'Seva points: a person taken off the leaderboard'); assert.deepEqual(await nicks(), ['Secret Nick 1', 'Secret Nick 2']);
    // The person says themselves that they are not on the board; then they take the nickname of the other.
    const off = await change('DELETE', 'points/board/' + uid); assert.match((await line(off)).warn, /on the leaderboard again/); await call(one.token, 'PUT', 'points/profile', { optIn: false }); await refused(off, /changed or deleted it themselves/); assert.deepEqual(await nicks(), ['Secret Nick 2']);
    const off2 = await change('DELETE', 'points/board/' + uid2); await call(one.token, 'PUT', 'points/profile', { optIn: true, nickname: 'secret nick 2' }); await refused(off2, /Somebody else uses that nickname now/); assert.deepEqual(await nicks(), ['secret nick 2']);
    const hid = await change('POST', 'points/hide', { id: uid2, hidden: true }); assert.equal((await call(two.token, 'DELETE', 'account', { password: 'long enough words' })).s, 200); await refused(hid, /changed or deleted it themselves/); await refused(off2, /changed or deleted it themselves/); assert.equal(fs.existsSync(path.join(dir, `points/users/${uid2}.json`)), false, 'an account deleted by its owner stays deleted');
    step('points: the formula, the season, Hide and Remove come back exactly; what the person chose themselves since is never undone, and a deleted account stays deleted');

    // ---------- feedback ----------
    const say = async (text, contact) => { r = await call('', 'POST', 'feedback', { category: 'idea', text, contact }); assert.equal(r.s, 201); return data('feedback.json').at(-1).id; };
    const m1 = await say('Private words one', 'call 98765 43210'), m2 = await say('Private words two', ''), m3 = await say('Private words three', '');
    const seen = await round('seen', 'PUT', 'feedback/' + m2, { status: 'seen' }, ['feedback.json'], helper); assert.equal((await line(seen)).what, `Feedback ${m2}: marked Seen`); assert.equal((await line(seen, '&area=feedback&item=' + m2)).item, m2); assert.equal((await A('GET', 'changes?area=feedback&item=' + m1)).j.total, 0);
    const del = await round('a deleted message', 'DELETE', 'feedback/' + m2, undefined, ['feedback.json'], helper); assert.equal((await line(del)).what, `Feedback ${m2}: deleted`);
    const s2 = await change('PUT', 'feedback/' + m1, { status: 'seen' }); await A('PUT', 'feedback/' + m1, { status: 'done' }); await refused(s2, /changed again since/); assert.equal(data('feedback.json')[0].status, 'done');
    // For good: nothing is kept, not in an earlier copy either.
    const d1 = await change('DELETE', 'feedback/' + m3); await undone(d1); r = await A('DELETE', `feedback/${m3}?forever=1`); assert.equal(r.s, 200); assert.equal(r.h.get('x-undo'), null); const g = r.h.get('x-change'); await refused(g, /for good/); assert.equal((await line(g)).canUndo, false); assert.match((await line(g)).why, /for good/); const list = (await A('GET', 'changes?area=feedback')).j.items; for (const x of list.filter((y) => y.item === m3 && y.canUndo)) assert.fail('nothing of it can come back');
    step('feedback: New, Seen and Done, and a deleted message in its place; "for good" keeps nothing');

    // ---------- Kirat ----------
    const base1 = { type: 'service', title: 'Private title', description: 'Private words of the post', category: 'other', customCategory: 'Turban tying', city: 'Amritsar', country: 'India', contactName: 'Bibi Private', phone: '+91 98765 43210', consent: true };
    const photo = async (seed) => (await call('', 'POST', 'kirat/photos', png(seed), { 'Content-Type': 'image/png' })).j.id, post = async (x) => { r = await call('', 'POST', 'kirat/posts', { ...base1, ...x }); assert.equal(r.s, 201, r.j.error); return r.j; };
    const ph = [await photo(1), await photo(2)], bytes = ph.map((x) => fs.readFileSync(path.join(dir, 'kirat-photos', x + '.png'))), p1 = await post({ photos: ph }), k = (n) => data('kirat.json').posts.find((x) => x.id === n), pics = () => ph.map((x) => { try { return fs.readFileSync(path.join(dir, 'kirat-photos', x + '.png')); } catch { return null; } });
    const ap = await round('approve', 'POST', `kirat/${p1.id}/approve`, undefined, ['kirat.json'], helper); assert.equal((await line(ap)).what, `Kirat ${p1.id}: approved`); assert.equal(k(p1.id).status, 'pending'); assert.equal((await call('', 'GET', 'kirat/posts/' + p1.id)).s, 404, 'an approval taken back is not public');
    await A('POST', `kirat/${p1.id}/approve`); assert.equal(data('kirat.json').saved.length, 1);
    await round('reject', 'POST', `kirat/${p1.id}/reject`, { reason: 'Private reason' }, ['kirat.json'], helper);
    const ed = await round('edit', 'PUT', 'kirat/' + p1.id, { title: 'Another private title', phone: '+91 11111 22222', photos: [ph[1]] }, ['kirat.json'], helper); assert.equal((await line(ed)).what, `Kirat ${p1.id}: changed (title, photos, phone number)`); assert.deepEqual(pics(), bytes, 'the photo is back too');
    for (const x of ['spam', 'wrong']) assert.equal((await call('', 'POST', `kirat/posts/${p1.id}/report`, { reason: x, note: 'Private note' }, { 'X-Forwarded-For': '9.9.9.' + x.length })).s, x === 'spam' ? 201 : 200); await round('reports', 'POST', `kirat/${p1.id}/clear-reports`, undefined, ['kirat.json'], helper);
    const gone = await round('delete', 'DELETE', 'kirat/' + p1.id, undefined, ['kirat.json'], helper); assert.deepEqual(pics(), bytes); assert.equal((await line(gone)).what, `Kirat ${p1.id}: deleted`); assert.equal((await call('', 'GET', 'kirat/posts/' + p1.id)).j.phone, base1.phone, 'and the app has it again');
    await round('a saved name', 'DELETE', 'kirat/saved/' + data('kirat.json').saved[0].id, undefined, ['kirat.json'], helper);
    const warn = await change('DELETE', 'kirat/' + p1.id); assert.match((await line(warn)).warn, /public in the app again/); assert.ok(Date.parse((await line(warn)).until) <= Date.now() + U.KEEP_MS); assert.deepEqual(pics(), [null, null], 'the files are gone from the folder'); await undone(warn);
    step('Kirat: approve, reject, edit, reports, delete with photos and a saved name come back exactly');

    // Its author changes it, or deletes it: nobody brings the old words back.
    const e1 = await change('PUT', 'kirat/' + p1.id, { title: 'Title by the helper' }); assert.equal((await call('', 'PUT', 'kirat/posts/' + p1.id, { ...base1, title: 'By the author', photos: ph, key: p1.ownerKey })).s, 200); await refused(e1, /changed or deleted it themselves/); assert.equal(k(p1.id).title, 'By the author');
    const e2 = await change('PUT', 'kirat/' + p1.id, { title: 'Again by the helper' }); assert.equal((await call('', 'POST', `kirat/posts/${p1.id}/delete`, { key: p1.ownerKey })).s, 200); await refused(e2, /changed or deleted it themselves/); await refused(gone, /undone already/); assert.equal(k(p1.id), undefined); assert.deepEqual(pics(), [null, null]);
    // Deleted in the dashboard first, then by its author; a wrong key changes nothing and is answered the same.
    const p2 = await post({ title: 'Second private title' }), dd = await change('DELETE', 'kirat/' + p2.id); const wrong = await call('', 'POST', `kirat/posts/${p2.id}/delete`, { key: 'a'.repeat(48) }); assert.equal((await line(dd)).canUndo, true); const right = await call('', 'POST', `kirat/posts/${p2.id}/delete`, { key: p2.ownerKey }); assert.deepEqual([right.s, right.j], [wrong.s, wrong.j]); await refused(dd, /changed or deleted it themselves/);
    // Sent again by its author, and a post whose own time is over.
    const p3 = await post({ title: 'Third private title', customCategory: 'Harmonium repair' }), d3 = await change('DELETE', 'kirat/' + p3.id); await post({ title: 'Third private title', customCategory: 'Harmonium repair' }); await refused(d3, /sent this post again/);
    // The name that Approve saved stays when another approved post uses it by now.
    await A('DELETE', 'kirat/' + p3.id); const [q1, q2] = data('kirat.json').posts.slice(-1).concat(k((await post({ title: 'Fourth private title', customCategory: 'Harmonium repair' })).id)); const y1 = await change('POST', `kirat/${q1.id}/approve`); await A('POST', `kirat/${q2.id}/approve`); await undone(y1); assert.equal(k(q1.id).status, 'pending'); assert.ok(data('kirat.json').saved.some((x) => x.label === 'Harmonium repair'));
    r = await A('DELETE', `kirat/${q1.id}?forever=1`); assert.equal(r.h.get('x-undo'), null); await refused(r.h.get('x-change'), /for good/); await refused(y1, /undone already/);
    step('Kirat: what the author changed or deleted stays so, also when the dashboard deleted it first; "for good" keeps nothing');

    // ---------- news ----------
    const NS = ['news-settings.json'], own = { title: 'Our own news', text: 'A few lines', link: '', topic: 'panth' };
    const on = await round('a source on', 'PUT', 'news/settings', { sources: { 'c-aa11': true } }, NS, helper); assert.equal((await line(on)).what, 'News: Sikh Paper switched on'); const pz = await round('pause', 'PUT', 'news/settings', { paused: true }, NS, helper); assert.match((await line(pz)).warn, /may be sent at once/); await round('the Sikh filter', 'PUT', 'news/sikh', { allow: ['langar'], deny: ['cricket'] }, NS, helper);
    const hide = await round('hide a headline', 'PUT', 'news/hide/head1', { hidden: true }, NS, helper); assert.equal((await line(hide)).what, 'News: "Headline 1" hidden from the app');
    const h1 = await change('PUT', 'news/hide/head1', { hidden: true }); await A('PUT', 'news/hide/head2', { hidden: true }); await undone(h1); assert.deepEqual(data('news-settings.json').hidden, ['head2'], 'the other stays hidden');
    const first = await change('POST', 'news/own', own); assert.equal((await line(first)).what, 'Your own news: "Our own news" added'); await undone(first); assert.deepEqual(data('news-own.json'), []);
    await A('POST', 'news/own', own); await A('POST', 'news/own', { ...own, title: 'Second of our own' }); const o = data('news-own.json')[1].id; const oe = await round('own news edited', 'PUT', 'news/own/' + o, { title: 'Better title' }, ['news-own.json'], helper); assert.equal((await line(oe, '&area=news&item=' + o)).what, 'Your own news: "Better title" changed'); await round('own news deleted', 'DELETE', 'news/own/' + o, undefined, ['news-own.json'], helper);
    const oo = await change('PUT', 'news/own/' + o, { title: 'One' }); await A('PUT', 'news/own/' + o, { title: 'Two' }); await refused(oo, /changed again since/);
    const both = [...NS, 'news.json']; const src = await round('a source removed', 'DELETE', 'news/sources/c-aa11', undefined, both, helper); assert.equal((await line(src)).what, 'News: source "Sikh Paper" removed');
    const src2 = await change('DELETE', 'news/sources/c-aa11'); const { id: _i, ...again } = custom; await A('POST', 'news/sources', { ...again, robotsChecked: true }); await refused(src2, /in the list again already/); const added = data('news-settings.json').custom[0].id; await A('DELETE', 'news/sources/' + added); await undone(src2);
    await round('a source added', 'POST', 'news/sources', { ...again, name: 'Other', site: 'https://other.example.org/', feed: 'https://other.example.org/feed', robotsChecked: true }, both, helper);
    const img = 'data:image/png;base64,' + png(7).toString('base64'); await A('POST', 'news/gallery', { image: img, caption: 'First', credit: 'Photo by the owner' }); const g1 = data('news-gallery.json')[0], gf = () => { try { return fs.readFileSync(path.join(dir, 'news-gallery', g1.id + '.png')); } catch { return null; } };
    await round('a credit', 'PUT', 'news/gallery/' + g1.id, { credit: 'Photo by a friend' }, ['news-gallery.json'], helper); await round('a photo deleted', 'DELETE', 'news/gallery/' + g1.id, undefined, ['news-gallery.json'], helper); assert.deepEqual(gf(), png(7)); const ga = await round('a photo added', 'POST', 'news/gallery', { image: img, caption: 'Next', credit: 'Photo by the owner' }, ['news-gallery.json'], helper); assert.equal((await line(ga)).what, 'Photo Gallery: "Next" added'); assert.equal(fs.readdirSync(path.join(dir, 'news-gallery')).length, 1);
    r = await A('DELETE', `news/gallery/${g1.id}?forever=1`); assert.equal(r.h.get('x-undo'), null); assert.equal(gf(), null); await refused(r.h.get('x-change'), /for good/);
    r = await A('POST', 'news/fetch'); assert.equal(r.s, 200); assert.equal(r.h.get('x-undo'), null); assert.match((await line(r.h.get('x-change'))).why, /nothing to put back/);
    step('news: sources, pause, the Sikh filter, hidden headlines, your own news and the gallery with its files come back exactly');

    // ---------- import ----------
    const exp0 = (await A('GET', 'export')).j, lists = Object.keys(exp0.collections), all = () => [...lists.map((c) => c + '.json'), 'config.json', 'library-credits.json'].map((n) => [n, data(n)]);
    const tid = TRACKS.map((t) => t.id); await A('PUT', 'library/credits', { id: tid[0], artist: 'Bhai First' }); await round('one artist', 'PUT', 'library/credits', { id: tid[0], artist: 'Bhai Next' }, ['library-credits.json'], helper);
    // A pasted list of artists: more than the log holds, and a helper may take back their own.
    const paste = await round('a pasted list', 'POST', 'library/credits/bulk', { text: tid.map((id, i) => `${id} | Bhai Number ${i} ${'Singh '.repeat(8)}`).join('\n') }, ['library-credits.json'], helper); assert.ok((await line(paste, '&area=import')).id); assert.ok(!file('admin-log.jsonl').includes('Bhai Number 7'));
    const exp = (await A('GET', 'export')).j; const big = JSON.parse(JSON.stringify(exp)); big.collections.sakhis = Array.from({ length: 60 }, (_, i) => ({ ...exp.collections.sakhis[0], id: 'imp' + i, title: 'Imported ' + i, body: 'Imported words. '.repeat(400) })); big.collections.radio = exp.collections.radio.slice(3).reverse(); big.libraryCredits = { ...exp.libraryCredits, tracks: { [tid[1]]: { artist: 'Bhai Imported' } } }; big.config = { ...exp.config, tagline: 'From the import' };
    const before = all(); r = await A('POST', 'import', big); assert.equal(r.s, 200, r.j.error); const im = r.h.get('x-change'); assert.equal(r.h.get('x-undo'), '1', 'a large import can be undone'); const after = all(); assert.notDeepEqual(after, before); const copy = path.join(dir, 'admin-undo', im + '.json.gz'); ownerOnly(copy, 0o600); assert.ok(!file('admin-log.jsonl').includes('Imported words'));
    assert.match((await line(im)).what, /Imported 0/); assert.equal((await line(im, '&area=import')).id, im); await refused(im, /own changes/, helper); assert.equal((await A('POST', 'import', big, helper)).s, 403);
    // The restart in between; then a row changed since; then the damaged and the missing copy.
    await stop(); await start(); r = await A('PUT', 'sakhis/imp7', { ...big.collections.sakhis[7], title: 'Changed since' }); const later = r.h.get('x-change'), then = all(); await refused(im, /changed again since/); assert.deepEqual(all(), then, 'nothing was half undone'); await undone(later);
    const good = fs.readFileSync(copy); fs.writeFileSync(copy, good.subarray(0, good.length >> 1)); await refused(im, /damaged/); assert.deepEqual(all(), after); fs.renameSync(copy, copy + '.away'); await refused(im, /not kept any more/); assert.equal((await line(im)).canUndo, false); fs.renameSync(copy + '.away', copy); fs.writeFileSync(copy, good);
    const ib = await undone(im); assert.deepEqual(all(), before, 'every list, the settings and the artists as they were'); assert.equal((await (await fetch(base + '/api/content')).json()).config.tagline, exp.config.tagline); assert.equal(fs.existsSync(copy), false); await undone(ib); assert.deepEqual(all(), after); await stop(); await start();
    const last = (await A('GET', 'changes?area=import')).j.items[0]; assert.match(last.what, /^Undid: Undid: /); await undone(last.id); assert.deepEqual(all(), before);
    step('a large import comes back exactly, after a restart too; refused whole when one row was changed since, or its copy is damaged or missing; the owner only');

    // ---------- the 24 hours, over a restart ----------
    const m4 = await say('Private words four', ''), t1 = await change('DELETE', 'feedback/' + m4), t2 = await change('DELETE', 'feedback/' + m1); await stop();
    const logFile = path.join(dir, 'admin-log.jsonl'); fs.writeFileSync(logFile, file('admin-log.jsonl').trim().split('\n').map((l) => { const x = JSON.parse(l); if (x.id === t1) x.held.until = Date.now() - 1; return JSON.stringify(x); }).join('\n') + '\n'); await start();
    assert.equal(fs.existsSync(path.join(dir, 'admin-undo', t1 + '.json.gz')), false, 'the copy is deleted when its time is over'); await refused(t1, /24 hours, and that time is over/); assert.equal((await line(t1)).canUndo, false); await undone(t2); assert.equal(data('feedback.json')[0].text, 'Private words one');
    step('after 24 hours the copy of a person\'s words is deleted, and Undo says so');

    // ---------- who may do what, and what is never written down ----------
    const mine = await change('POST', 'kirat/' + q2.id + '/reject', {}), other = await undo(mine, helper); assert.equal(other.s, 403); assert.match(other.j.error, /own changes/); assert.equal((await call('', 'GET', 'admin/changes?area=kirat')).s, 401); assert.equal((await call('', 'POST', 'admin/changes/undo', { id: mine })).s, 401); await undone(mine);
    const shown = JSON.stringify((await A('GET', 'changes?limit=200')).j) + JSON.stringify((await A('GET', 'changes?limit=200&offset=200')).j) + JSON.stringify((await A('GET', 'overview')).j.changes), raw = file('admin-log.jsonl');
    for (const [name, text] of [['the log', raw], ['the Changes page', shown], ['the server\'s own log', logs]]) for (const word of ['Private', 'rivate title', '98765', '11111 22222', 'Secret Nick', 'secret nick', uid, uid2, 'person-one', p1.ownerKey, 'Amritsar', OWN, PW, owner, helper]) assert.ok(!text.includes(word), `${name} must not hold "${word}"`);
    for (const x of fs.readdirSync(path.join(dir, 'admin-undo'))) ownerOnly(path.join(dir, 'admin-undo', x), 0o600); assert.ok(!/admin-undo/.test(JSON.stringify((await A('GET', 'export')).j)));
    step('a helper undoes only their own changes; no person\'s words, number, nickname or account id is in the log or on the page');
  } catch (e) { e.message += '\n' + logs.slice(-1500); throw e; } finally { srv.kill(); feed.close(); await new Promise((r) => setTimeout(r, 200)); fs.rmSync(dir, { recursive: true, force: true }); }
}
(async () => { try { for (const [n, f] of tests) { await f(); console.log('ok  :', n); } await server(); console.log('\nundoareas: all tests passed'); process.exit(0); } catch (e) { console.error('FAIL:', e); process.exit(1); } })();
