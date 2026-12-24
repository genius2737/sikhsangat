// Tests for backend/listenfail.js (in-app play failures, feat_radio) and the app's view of official streams.
// Run: node backend/listenfail.test.js (also in npm test --prefix backend and npm run test:radio-inapp)
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const F = require('./listenfail');
const L = require('./listenseed');

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('the body: list radio or kirtan, a plain id, a reason word', () => {
  assert.deepEqual(F.parseBody({ list: 'radio', id: 'sikhnet-simran', reason: 'timeout' }), { list: 'radio', id: 'sikhnet-simran', reason: 'timeout' });
  assert.equal(F.parseBody({ list: 'radio', id: 'a', reason: 'Some long native message' }).reason, 'other');
  assert.equal(F.parseBody({ list: 'private', id: 'a' }).field, 'list'); assert.equal(F.parseBody({ list: 'constructor', id: 'a' }).field, 'list');
  assert.equal(F.parseBody({ list: 'amritvela', id: 'Asa di Vaar ਕ 1.mp3' }).id, 'Asa di Vaar ਕ 1.mp3');
  for (const id of ['../x', 'a\nb', 'x'.repeat(201), '']) assert.equal(F.parseBody({ list: 'library', id }).field, 'id');
  assert.equal(F.parseBody({ list: 'radio', id: '../x' }).field, 'id');
  assert.equal(F.parseBody({ list: 'radio', id: 'x'.repeat(61) }).field, 'id');
  assert.ok(F.parseBody(null).error && F.parseBody([]).error);
});
test('counts add up per row, with the last date and the reasons; the input is not changed', () => {
  const a = F.addFailure({}, { list: 'radio', id: 's', reason: 'timeout' }, Date.UTC(2026, 10, 26));
  const b = F.addFailure(a, { list: 'radio', id: 's', reason: 'network' }, Date.UTC(2026, 10, 27));
  assert.deepEqual(a.radio.s, { count: 1, last: '2026-11-26T00:00:00.000Z', reasons: { timeout: 1 }, recent: [[Date.UTC(2026, 10, 26), 'timeout']] });
  assert.deepEqual(b.radio.s, { count: 2, last: '2026-11-27T00:00:00.000Z', reasons: { timeout: 1, network: 1 }, recent: [[Date.UTC(2026, 10, 26), 'timeout'], [Date.UTC(2026, 10, 27), 'network']] });
  assert.deepEqual(b.kirtan, {});
});
test('a row that keeps failing is not available now; a listener\'s own bad connection never marks it', () => {
  const H = 3600 * 1000, now = Date.UTC(2026, 11, 24, 12);
  const add = (list, id, times) => times.reduce((c, [ago, reason]) => F.addFailure(c, { list, id, reason }, now - ago * H), {});
  assert.deepEqual(F.unavailable({}, now), { radio: {}, kirtan: {}, library: {} });
  assert.equal(F.unavailable(add('library', 't', [[3, 'notfound'], [2, 'format']]), now).library.t, undefined, 'two failures are not enough');
  assert.equal(F.unavailable(add('library', 't', [[3, 'notfound'], [2, 'format'], [1, 'timeout']]), now).library.t, 'failing');
  assert.equal(F.unavailable(add('library', 't', [[3, 'network'], [2, 'network'], [1, 'network'], [0.5, 'network']]), now).library.t, undefined);
  assert.equal(F.unavailable(add('library', 't', [[20, 'notfound'], [19, 'format'], [7, 'timeout']]), now).library.t, undefined, 'nothing for six hours: plain again');
  assert.equal(F.unavailable(add('radio', 's', [[0.5, 'offair'], [0.2, 'offair']]), now).radio.s, 'offair');
  assert.equal(F.unavailable(add('radio', 's', [[2, 'offair'], [0.2, 'offair']]), now).radio.s, undefined, 'one an hour: offered again');
  const many = add('radio', 's', Array.from({ length: 30 }, (_, i) => [i / 10, 'timeout']));
  assert.equal(many.radio.s.recent.length, 10, 'the kept times stay few');
});
test('only a shown row with an https stream or embed player plays in the app, so only those are counted', () => {
  const p = (r) => F.playsInApp(r, L.isShown, L.isHttps);
  assert.ok(p({ id: 'a', stream: 'https://example.org/live' }));
  assert.ok(p({ id: 'a', embed: 'https://example.org/player' }));
  assert.ok(!p({ id: 'a', stream: 'http://example.org/live' }), 'http stays in the dashboard');
  assert.ok(!p({ id: 'a', stream: 'https://example.org/live', status: 'needs review' }));
  assert.ok(!p({ id: 'a', url: 'https://example.org/' }));
  assert.ok(!p(undefined));
});
test('the reason words match the app (src/listen/logic.ts failReason)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'listen', 'logic.ts'), 'utf8');
  const fn = src.slice(src.indexOf('export function failReason'));
  const words = [...fn.slice(0, fn.indexOf('\n}')).matchAll(/return '([a-z]+)'/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(words)].sort(), [...F.REASONS].sort());
});

async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-listenfail-'));
  const port = pickPort(5900, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-fail' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
    return { s: r.status, j: json };
  };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-fail' })).j.token;
    assert.ok(t, logs);
    // The app gets each shown station's https stream or embed player, never where it was published.
    const radio = (await j('GET', '/api/radio')).j;
    const sikh = radio.find((r) => r.id === 'sikhnet-simran');
    assert.match(sikh.stream, /^https:\/\/radio\.sikhnet\.com\//);
    assert.ok(radio.every((r) => !('streamFrom' in r) && !('embedFrom' in r)), 'never where it was published (no shown starter station needs an embed player since 1 Dec 2026)');
    assert.ok(!radio.some((r) => r.id === 'other-sikh-radio'), 'a station in needs review is not sent');
    const fail = (b) => j('POST', '/api/listen/failed', b);
    // The public list of what is not available now: nothing yet, and never a count or a date.
    assert.deepEqual(await j('GET', '/api/listen/unavailable'), { s: 200, j: { radio: {}, kirtan: {}, library: {} } });
    assert.equal((await fail({ list: 'library', id: 'no-such-track', reason: 'notfound' })).s, 404, 'only a recording the Library has');
    // Radio off: nothing is counted (Radio is on by default since 20 Dec, so it is switched off here first).
    const config = (await j('GET', '/api/admin/config', null, t)).j;
    assert.equal(config.feat_radio, 'on', 'Radio is on by default');
    assert.equal((await j('PUT', '/api/admin/config', { ...config, feat_radio: 'off' }, t)).s, 200);
    assert.equal((await fail({ list: 'radio', id: 'sikhnet-simran', reason: 'timeout' })).s, 404);
    assert.equal((await j('PUT', '/api/admin/config', { ...config, feat_radio: 'on' }, t)).s, 200);
    assert.equal((await fail({ list: 'radio', id: 'sikhnet-simran', reason: 'timeout' })).s, 200);
    assert.equal((await fail({ list: 'radio', id: 'sikhnet-simran', reason: 'timeout' })).s, 200, 'a repeat is accepted');
    assert.equal((await fail({ list: 'radio', id: 'other-gurbani-kirtan-247', reason: 'embed' })).s, 200, 'an embed player failure counts too');
    assert.equal((await fail({ list: 'radio', id: 'other-amrit-bani' })).s, 404, 'a row that only opens its site does not play in the app');
    assert.equal((await fail({ list: 'radio', id: 'nope' })).s, 404);
    assert.equal((await fail({ list: 'library', id: 'x' })).s, 404, 'a recording that is not there');
    assert.equal((await fail({ list: 'nolist', id: 'x' })).s, 400);
    // M58: every list that plays is counted, Sehaj Paath included; and the first page shows it.
    assert.equal((await fail({ list: 'sehaj', id: 'mehnga-007', reason: 'notfound' })).s, 200); assert.equal((await fail({ list: 'sehaj', id: 'mehnga-144' })).s, 404); assert.equal((await fail({ list: 'sehaj', id: 'mehnga-000' })).s, 404);
    const link = (await j('GET', '/api/links/kirtan_links')).j.items[0]; assert.equal((await fail({ list: 'links', id: link.id, reason: 'refused' })).s, 200);
    assert.equal((await fail({ list: 'hukamnama', id: 'katha:2026-12-24' })).s, 404, 'a day the server does not have');
    const o = (await j('GET', '/api/admin/overview', null, t)).j, sp = o.plays.find((x) => x.list === 'sehaj');
    assert.equal(o.plays.length, F.LISTS.length); assert.deepEqual([sp.rows, sp.failures, sp.of, sp.gone, sp.worst[0].title], [1, 1, 143, 143, 'Sehaj Paath, recording 7'], 'none of the 143 files is on this server');
    assert.equal(o.plays.find((x) => x.list === 'links').worst[0].title, link.title); assert.ok(o.waiting.review > 0);
    assert.equal((await j('DELETE', '/api/admin/listen-failures/sehaj/mehnga-007', null, t)).s, 200); assert.equal((await j('DELETE', '/api/admin/listen-failures/links', null, t)).s, 200);
    assert.deepEqual((await j('GET', '/api/admin/overview', null, t)).j.plays.filter((x) => x.failures && x.list !== 'radio'), []);
    assert.equal((await j('GET', '/api/admin/listen-failures')).s, 401, 'the counts are for the dashboard only');
    let c = (await j('GET', '/api/admin/listen-failures', null, t)).j;
    assert.equal(c.radio['sikhnet-simran'].count, 1, 'the same address counts once in 10 minutes');
    assert.deepEqual(c.radio['sikhnet-simran'].reasons, { timeout: 1 });
    assert.equal(c.radio['other-gurbani-kirtan-247'].count, 1);
    const stored = JSON.parse(fs.readFileSync(path.join(dir, 'listen-failures.json'), 'utf8'));
    assert.ok(!JSON.stringify(stored).includes('127.0.0.1') && !JSON.stringify(stored).includes('::1'), 'no address is stored');
    assert.equal((await j('DELETE', '/api/admin/listen-failures/radio/sikhnet-simran', null, t)).s, 200);
    c = (await j('GET', '/api/admin/listen-failures', null, t)).j;
    assert.ok(!c.radio['sikhnet-simran'] && c.radio['other-gurbani-kirtan-247']);
  } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}

(async () => {
  for (const [name, fn] of tests) { fn(); n++; console.log('ok  :', name); }
  await serverTests(); n++; console.log('ok  : the server counts in-app failures for every list, only while it is on, only for rows that play in the app, without addresses');
  console.log(`\n${n} in-app play failure tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });
