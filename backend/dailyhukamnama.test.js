// Daily Hukamnama (backend/dailyhukamnama.js): the SGPC page parser on a saved sample page, the BaniDB mapper on a
// saved BaniDB answer, the 05:30 / 06:00 / 06:30 / 07:00 / 08:00 IST schedule, the record per date and the archive, and the
// endpoints. No network: fetch is replaced in the unit part, and the server part points the server at a local stub
// that serves the same samples. Run: node dailyhukamnama.test.js (also in npm test and npm run test:daily-hukamnama).
const { pickPort } = require('./testport.js');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { spawn } = require('child_process');
const H = require('./dailyhukamnama');
const AV = require('./adminpreview');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const SAMPLES = path.join(__dirname, '..', 'scripts', 'samples');
const PAGE = fs.readFileSync(path.join(SAMPLES, 'sgpc-hukamnama-page.html'), 'utf8');
const BANIDB = JSON.parse(fs.readFileSync(path.join(SAMPLES, 'banidb-hukamnama-2026-11-25.json'), 'utf8'));
const AUDIO = 'https://hs.sgpc.net/hukamnamaaudio/SGPCNET251126.mp3', KATHA = 'https://hs.sgpc.net/kathaaudio/katha251126.mp3';
const withDate = (html, date) => { const [y, m, d] = date.split('-'); return html.replace('25-11-2026', `${d}-${m}-${y}`).replace('"date":"2026-11-25"', `"date":"${date}"`); };
const banidbFor = (date) => { const [y, m, d] = date.split('-').map(Number); return { ...BANIDB, date: { gregorian: { year: y, month: m, date: d } } }; };

// ---------- the SGPC page ----------
let p = H.parseSgpcPage(PAGE);
ok(p.date === '2026-11-25' && p.ang === 504 && p.time === '05:30' && !p.problems.length, 'sample page: date, Ang and time are read');
ok(p.audio.hukamnama === AUDIO && p.audio.katha === KATHA, 'sample page: the Hukamnama Audio and Katha Audio links are read by their labels');
ok(!/SGPCNET251125|251125/.test(JSON.stringify(p)), 'the links are read from the page, not built from the date (the page names files DDMMYY)');
ok(!JSON.stringify(p).includes('placeholder'), 'none of the page text is kept: only date, Ang, time and the two links');
const noBlock = PAGE.replace(/<script type="application\/json"[\s\S]*?<\/script>/, '');
p = H.parseSgpcPage(noBlock);
ok(p.date === '2026-11-25' && p.ang === 504 && p.audio.hukamnama === AUDIO, 'without the data block: the date line (day first) and "(Ang: 504)" are used');
p = H.parseSgpcPage(noBlock.replace('(Ang: 504)', ''));
ok(p.ang === 504, 'the Gurmukhi Ang "(ਅੰਗ: ੫੦੪)" is read when the English one is missing');
p = H.parseSgpcPage(PAGE.replace('"date":"2026-11-25"', '"date":"2026-11-24"'));
ok(p.date === null && p.problems.some((x) => /two dates/.test(x)), 'two different dates on the page: none is used');
p = H.parseSgpcPage(noBlock.replace('25-11-2026', 'xx-yy-zzzz'));
ok(p.date === null && p.problems.includes('No date found on the page'), 'no readable date: no guess, a problem instead');
p = H.parseSgpcPage(PAGE.replace('<audio class="audio-player w-100" src="https://hs.sgpc.net/hukamnamaaudio/SGPCNET251126.mp3"', '<audio controls><source src="https://hs.sgpc.net/a/b.mp3?x=1&amp;y=2" type="audio/mpeg"'));
ok(p.audio.hukamnama === 'https://hs.sgpc.net/a/b.mp3?x=1&y=2' && p.audio.katha === KATHA, 'a <source> inside the player works, and &amp; is read as &');
p = H.parseSgpcPage(PAGE.replace(/<audio class="audio-player w-100" src="https:\/\/hs\.sgpc\.net\/kathaaudio\/katha251126\.mp3"\s*controls><\/audio>/, '<a href="https://hs.sgpc.net/k/katha.mp3">Listen</a>'));
ok(p.audio.katha === 'https://hs.sgpc.net/k/katha.mp3', 'a plain link to an audio file under the label works');
p = H.parseSgpcPage(PAGE.replace(/<audio class="audio-player w-100" src="https:\/\/hs\.sgpc\.net\/kathaaudio\/katha251126\.mp3"\s*controls><\/audio>/, ''));
ok(p.audio.katha === null && p.audio.hukamnama === AUDIO && p.problems.includes('"Katha Audio" has no audio link'), 'a label without its own link: the next label\'s link is never borrowed');
p = H.parseSgpcPage(PAGE.replace(AUDIO, 'https://example.com/hukam.mp3').replace(KATHA, 'http://hs.sgpc.net/k.mp3'));
ok(p.audio.hukamnama === null && p.audio.katha === null && p.problems.filter((x) => /not an https address on sgpc\.net/.test(x)).length === 2, 'a link on another site, or plain http, is not used');
ok(H.parseSgpcPage(PAGE.replace(AUDIO, 'https://cdn.example.org/h.mp3'), { extraHosts: ['cdn.example.org'] }).audio.hukamnama === 'https://cdn.example.org/h.mp3', 'HUKAMNAMA_AUDIO_HOSTS can allow another host');
p = H.parseSgpcPage(PAGE.replace(KATHA, AUDIO));
ok(p.audio.hukamnama === null && p.audio.katha === null, 'the same link under both labels: neither is used');
p = H.parseSgpcPage(PAGE.replace(/🎵 Hukamnama Audio/, '🎵 Something else'));
ok(p.audio.hukamnama === null && p.problems.includes('No "Hukamnama Audio" label on the page'), 'the words in a <script> are never taken for the label');
ok(H.parseSgpcPage('').problems.length >= 3 && H.parseSgpcPage(null).date === null, 'an empty page gives problems, not a crash');

// ---------- BaniDB ----------
const b = H.fromBaniDB(BANIDB);
ok(b.date === '2026-11-25' && b.ang === 504 && b.shabadIds.join() === '1871' && b.lines.length === 5, 'BaniDB: date, Ang, shabad and lines');
const l = b.lines[1];
ok(l.id === 22497 && l.shabad === 1871 && l.ang === 504 && l.line === 18 && /^ਐ ਜੀ/.test(l.gurmukhi), 'each line keeps BaniDB\'s line id, shabad, Ang and line number');
ok(l.translit.startsWith('aai jee') && /[ऀ-ॿ]/.test(l.translitHi) && l.english.startsWith('O Dear One') && /[਀-੿]/.test(l.punjabi) && /[ऀ-ॿ]/.test(l.hindi), 'Gurmukhi, transliteration (English and Hindi), English, Punjabi and Hindi from BaniDB');
ok(H.fromBaniDB({}).lines.length === 0 && H.fromBaniDB(null).date === null, 'an empty BaniDB answer gives no lines');

// ---------- schedule ----------
const at = (iso) => new Date(iso);
let n = H.nextSlot(at('2026-11-24T23:30:00Z')); // 05:00 IST
ok(n.slot === '05:30' && n.first && n.at.toISOString() === '2026-11-25T00:00:00.000Z', 'before 05:30 IST the next run is 05:30 IST (00:00 UTC)');
n = H.nextSlot(at('2026-11-25T00:00:00Z'));
ok(n.slot === '06:00' && !n.first && n.at.toISOString() === '2026-11-25T00:30:00.000Z', 'at 05:30 IST exactly, the next is the 06:00 retry (00:30 UTC)');
ok(H.nextSlot(at('2026-11-25T00:30:00Z')).slot === '06:30', 'at 06:00 IST exactly, the next is the 06:30 retry');
{ // The app's own reminder rings at 06:00 unless the person chose another time: the first try is before it.
  const hukam = /hukam: \{ enabled: false, hour: (\d+), minute: (\d+) \}/.exec(fs.readFileSync(path.join(__dirname, '..', 'src', 'notifications.ts'), 'utf8'));
  ok(H.SLOTS[0] < `${hukam[1].padStart(2, '0')}:${hukam[2].padStart(2, '0')}`, 'the first try is before the usual time of the reminder');
}
ok(H.nextSlot(at('2026-11-25T01:15:00Z')).slot === '07:00' && H.nextSlot(at('2026-11-25T01:45:00Z')).slot === '08:00', 'retries at 07:00 and 08:00 IST');
n = H.nextSlot(at('2026-11-25T02:31:00Z'));
ok(n.slot === '05:30' && n.date === '2026-11-26', 'after 08:00 IST the next run is 05:30 IST tomorrow');
ok(H.istDate(at('2026-11-24T18:29:00Z')) === '2026-11-24' && H.istDate(at('2026-11-24T18:30:00Z')) === '2026-11-25', 'the date is the IST date (midnight IST is 18:30 UTC)');
ok(H.isDate('2026-02-28') && !H.isDate('2026-02-30') && !H.isDate('26-02-01'), 'dates are checked');

// ---------- the service with a fake network ----------
function fakeNet(routes) {
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push({ url, ua: opts && opts.headers && opts.headers['User-Agent'] });
    const r = routes(url);
    if (r instanceof Error) throw r;
    return { ok: r.status === 200, status: r.status, text: async () => (typeof r.body === 'string' ? r.body : JSON.stringify(r.body)) };
  };
  return { calls, fetchImpl };
}
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-hukam-'));
  const cfg = { feat_daily_hukamnama: 'off' };
  let clock = at('2026-11-25T00:00:05Z'); // 05:30:05 IST
  let page = PAGE, banidbDown = false, banidbDate = '';
  const net = fakeNet((url) => {
    if (url.startsWith('https://hs.sgpc.net/')) return { status: 200, body: page };
    if (url.startsWith('https://api.banidb.com/v2/hukamnamas/')) {
      if (banidbDown) return { status: 503, body: {} };
      const [y, m, d] = url.split('/').slice(-3);
      return { status: 200, body: banidbFor(banidbDate || `${y}-${m}-${d}`) };
    }
    return new Error('unexpected request ' + url);
  });
  const svc = H.create({ dataDir: dir, config: () => cfg, send: () => {}, body: async () => ({}), fetchImpl: net.fetchImpl, now: () => clock, sgpcUrl: H.SGPC_PAGE, banidbBase: H.BANIDB });

  let r = await svc.runSlot('05:30');
  ok(!r.ran && r.why === 'switched off' && net.calls.length === 0, 'switched off: the 05:30 run asks nobody');
  cfg.feat_daily_hukamnama = 'on';
  r = await svc.runSlot('05:30');
  ok(r.ran && r.record.complete && r.record.audio.hukamnama === AUDIO && r.record.audio.katha === KATHA && r.record.lines.length === 5, '05:30: one record with the text and both links');
  ok(net.calls.filter((c) => c.url.startsWith('https://hs.sgpc.net/')).length === 1 && net.calls.length === 2, 'one request to the SGPC page and one to BaniDB');
  ok(net.calls.every((c) => c.ua === H.USER_AGENT) && !/@/.test(H.USER_AGENT), 'requests name the app politely, with no personal details');
  ok(r.record.angCheck === 'same' && r.record.sgpc.ang === 504, 'the SGPC Ang is checked against the BaniDB Ang');
  ok(fs.existsSync(path.join(dir, 'hukamnama', '2026-11-25.json')), 'saved as DATA_DIR/hukamnama/2026-11-25.json');
  clock = at('2026-11-25T00:30:05Z');
  r = await svc.runSlot('06:00');
  ok(!r.ran && r.why === 'already complete' && net.calls.length === 2, '06:00: the day is complete, so nothing is asked again');

  // The next day: the SGPC page still shows yesterday at 05:30, BaniDB is down.
  clock = at('2026-11-26T00:00:05Z');
  banidbDown = true;
  r = await svc.runSlot('05:30');
  ok(r.ran && !r.record.complete && !r.record.audio.hukamnama && /shows the Hukamnama of 2026-11-25, not 2026-11-26/.test(r.record.sgpcError), 'SGPC not updated yet: yesterday\'s links are not used for today');
  ok(/HTTP 503/.test(r.record.banidbError) && !fs.existsSync(path.join(dir, 'hukamnama', '2026-11-26.json')), 'nothing usable: no record is written for the day');
  clock = at('2026-11-26T00:30:05Z');
  banidbDate = '2026-11-25';
  banidbDown = false;
  r = await svc.runSlot('06:00');
  ok(r.ran && /answered for 2026-11-25, not 2026-11-26/.test(r.record.banidbError) && !svc.read('2026-11-26') && svc.ready() === '', '06:00 retry, BaniDB still has yesterday too: nothing is saved, and nobody is told that it came');
  clock = at('2026-11-26T01:00:05Z');
  banidbDate = '';
  r = await svc.runSlot('06:30');
  const half = svc.read('2026-11-26');
  ok(r.ran && half.lines.length === 5 && !half.complete && !half.audio.hukamnama && !half.audio.katha && !half.sgpc && svc.ready() === '2026-11-26', '06:30 retry, only BaniDB has today: its text is saved with no link of yesterday, and the day stays open');
  ok(svc.read('2026-11-25').audio.hukamnama === AUDIO, 'and yesterday\'s record is as it was');
  clock = at('2026-11-26T01:30:05Z');
  page = withDate(PAGE, '2026-11-26');
  r = await svc.runSlot('07:00');
  ok(r.ran && r.record.complete && r.record.date === '2026-11-26' && r.record.audio.hukamnama === AUDIO, '07:00 retry: complete once SGPC shows the day');
  const before = net.calls.length;
  clock = at('2026-11-26T01:30:30Z');
  banidbDown = true;
  r = await svc.fetchDay('2026-11-26', 'refetch from the dashboard');
  ok(net.calls.length === before + 1 && net.calls.slice(-1)[0].url.includes('banidb'), 'Refetch within a minute: SGPC is not asked again');
  ok(r.complete && r.lines.length === 5 && r.audio.hukamnama === AUDIO && /503/.test(r.banidbError), 'a failed refetch keeps the good text and links already saved');
  banidbDown = false;
  r = await svc.fetchDay('2026-11-20', 'refetch from the dashboard');
  ok(r.lines.length === 5 && !r.audio.hukamnama && !net.calls.slice(-1)[0].url.includes('sgpc'), 'an earlier day: BaniDB text only (the SGPC page shows only today)');
  let threw = null; try { await svc.fetchDay('2026-13-01'); } catch (e) { threw = e; }
  ok(threw && threw.field === 'date', 'a bad date is refused');

  // Catch-up after a server start.
  clock = at('2026-11-27T03:00:00Z'); // 08:30 IST, nothing for the 27th yet
  page = withDate(PAGE, '2026-11-27');
  r = await svc.catchUp();
  ok(r.ran && r.record.complete, 'a server started after 05:30 IST fetches today once');
  ok(!(await svc.catchUp()).ran, 'and not again while it is complete');
  clock = at('2026-11-27T23:59:00Z'); // 05:29 IST
  ok(!(await svc.catchUp()).ran, 'no catch-up before 05:30 IST');

  // Archive and timings.
  ok(svc.dates().join() === '2026-11-27,2026-11-26,2026-11-25,2026-11-20', 'the archive keeps every day, newest first');
  const rec = svc.read('2026-11-25');
  const lines = rec.lines.filter((x) => !/ਮਹਲਾ/.test(x.gurmukhi)).map((x) => ({ id: x.id, shabad: x.shabad, ang: x.ang, line: x.line, gur: x.gurmukhi }));
  const timing = (grade, deployable = 'yes') => ({ id: 'hukamnama-2026-11-25', kind: 'kirtan', bani_or_shabad: 'Hukamnama 2026-11-25, Ang 504 [BaniDB shabad 1871]', method: 'test', avg_conf: -0.5, grade, deployable,
    lines, sequence: lines.map((x, i) => ({ line_id: x.id, start: 2 + i * 6, end: 7 + i * 6, conf: -0.4 })) });
  fs.writeFileSync(path.join(svc.timingsDir, '2026-11-25.json'), JSON.stringify(timing('A')));
  let pub = H.publicRecord(rec, svc.timings('2026-11-25'));
  ok(pub.timings && pub.timings.grade === 'A' && pub.timings.sequence.length === 4, 'grade A deployable timings go to the app');
  ok(!('sgpcError' in pub) && !('banidbError' in pub) && pub.credit.audio.includes('SGPC') && pub.credit.text.includes('BaniDB'), 'the app gets no errors, and both credits');
  fs.writeFileSync(path.join(svc.timingsDir, '2026-11-25.json'), JSON.stringify(timing('C', 'no')));
  ok(H.publicRecord(rec, svc.timings('2026-11-25')).timings === null, 'grade C timings never reach the app (Follow along instead)');
  fs.writeFileSync(path.join(svc.timingsDir, '2026-11-25.json'), JSON.stringify({ ...timing('A'), id: 'abcdef123456' }));
  ok(svc.timings('2026-11-25') === null, 'a timings file for another id is refused');
  ok(!fs.readdirSync(path.join(dir, 'hukamnama'), { recursive: true }).some((f) => /\.(mp3|m4a|aac|ogg|opus|wav)$/i.test(String(f))), 'no audio was written');

  // "today" with no record for today yet: the latest recorded day, which says plainly that it is an earlier day.
  {
    const sent = [];
    const svc2 = H.create({ dataDir: dir, config: () => cfg, send: (_res, status, body, headers) => sent.push({ status, body, headers }), body: async () => ({}), fetchImpl: net.fetchImpl, now: () => at('2026-11-29T04:00:00Z'), sgpcUrl: H.SGPC_PAGE, banidbBase: H.BANIDB });
    svc2.publicRoute({ method: 'GET' }, {}, ['api', 'hukamnama', 'today'], new URL('http://x/api/hukamnama/today'));
    const a = sent.pop();
    ok(a.status === 200 && a.body.date === '2026-11-27' && a.body.today === '2026-11-29' && a.body.isToday === false && a.body.lines.length === 5, '"today" before the day is saved: the latest recorded day, with its own date, the server\'s today and isToday false');
    ok(/max-age=60/.test(a.headers['Cache-Control']), 'an earlier day stands in for today only briefly in caches');
    svc2.publicRoute({ method: 'GET' }, {}, ['api', 'hukamnama', '2026-11-27'], new URL('http://x/api/hukamnama/2026-11-27'));
    const b = sent.pop();
    ok(b.status === 200 && b.body.date === '2026-11-27' && b.body.isToday === false && b.body.today === '2026-11-29', 'a day asked by date says the same');
    const svc3 = H.create({ dataDir: dir, config: () => cfg, send: (_res, status, body) => sent.push({ status, body }), body: async () => ({}), fetchImpl: net.fetchImpl, now: () => at('2026-11-19T04:00:00Z'), sgpcUrl: H.SGPC_PAGE, banidbBase: H.BANIDB });
    svc3.publicRoute({ method: 'GET' }, {}, ['api', 'hukamnama', 'today'], new URL('http://x/api/hukamnama/today'));
    ok(sent.pop().status === 404, 'a day after "today" is never answered for today');
  }

  // ---------- Feature check ----------
  const row = AV.FEATURES.find((f) => f.flag === 'feat_daily_hukamnama');
  ok(row && row.open === 'hukamnama' && row.offStatus === 404 && fs.existsSync(path.join(__dirname, '..', 'app', 'hukamnama.tsx')), 'Feature check: a row that opens the Hukamnama page');
  ok(AV.checkResult(row, 404, {}, { on: false }).state === 'off' && AV.checkResult(row, 200, { total: 3 }).count === 3 && AV.checkResult(row, 200, { total: 0 }).state === 'empty', 'Feature check: off answers Off, the archive count is shown');

  // ---------- the server, against a local stub for SGPC and BaniDB ----------
  const today = H.istDate(new Date());
  const stubCalls = [];
  const stub = http.createServer((req, res) => {
    stubCalls.push(req.url);
    if (req.url === '/index.php') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(withDate(PAGE, today)); }
    const m = /^\/v2\/hukamnamas\/(\d{4})\/(\d{2})\/(\d{2})$/.exec(req.url);
    if (m) { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(banidbFor(`${m[1]}-${m[2]}-${m[3]}`))); }
    res.writeHead(404); res.end();
  });
  await new Promise((x) => stub.listen(0, '127.0.0.1', x));
  const sp = stub.address().port;
  const sdir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-hukam-srv-'));
  const port = pickPort(6300, 200), base = `http://localhost:${port}`;
  const srv = spawn('node', ['server.js'], { cwd: __dirname, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PORT: port, DATA_DIR: sdir, ADMIN_PASSWORD: 'testpw-hukam',
    HUKAMNAMA_SCHEDULER: 'off', HUKAMNAMA_SGPC_URL: `http://127.0.0.1:${sp}/index.php`, HUKAMNAMA_BANIDB_URL: `http://127.0.0.1:${sp}/v2` } });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, u, bdy, t) => {
    const res = await fetch(base + u, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: bdy ? JSON.stringify(bdy) : undefined });
    let json = {}; try { json = await res.json(); } catch {}
    return { s: res.status, j: json };
  };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((x) => setTimeout(x, 100)); } }
    let q = await j('GET', '/api/content');
    ok(q.j.config.feat_daily_hukamnama === 'off', 'feat_daily_hukamnama is off by default');
    ok((await j('GET', '/api/hukamnama/today')).s === 404 && (await j('GET', '/api/hukamnama/archive')).s === 404, 'while off, the public endpoints answer 404');
    ok((await j('GET', '/api/admin/hukamnama')).s === 401 && (await j('POST', '/api/admin/hukamnama/refetch', { date: today })).s === 401, 'the dashboard endpoints need the sign-in');
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-hukam' })).j.token;
    q = await j('GET', '/api/admin/schema', null, t);
    ok(q.j.configFields.some((f) => f.key === 'feat_daily_hukamnama' && f.options.join() === 'on,off') && !q.j.mvpOn.includes('feat_daily_hukamnama'), 'the switch is on/off in App settings and not an MVP switch');
    q = await j('GET', '/api/admin/hukamnama', null, t);
    ok(q.s === 200 && !q.j.featureOn && q.j.days.length === 0 && q.j.slots.join() === '05:30,06:00,06:30,07:00,08:00' && q.j.nextRun.at, 'dashboard: switch state, the five times and the next run');
    ok(stubCalls.length === 0, 'nothing was fetched on its own while off');
    q = await j('POST', '/api/admin/hukamnama/refetch', { date: today }, t);
    ok(q.s === 200 && q.j.record.complete && q.j.record.audio.hukamnama === AUDIO, 'Refetch today from the dashboard: text and links saved (works while off, for checking)');
    ok(stubCalls.filter((u) => u === '/index.php').length === 1, 'one request to the SGPC page');
    ok((await j('POST', '/api/admin/hukamnama/refetch', { date: 'soon' }, t)).j.field === 'date', 'Refetch with a bad date is refused at its field');
    const cfg2 = (await j('GET', '/api/admin/config', null, t)).j;
    await j('PUT', '/api/admin/config', { ...cfg2, feat_daily_hukamnama: 'on' }, t);
    q = await j('GET', '/api/hukamnama/today');
    ok(q.s === 200 && q.j.date === today && q.j.ang === 504 && q.j.lines.length === 5 && q.j.audio.hukamnama === AUDIO && q.j.audio.katha === KATHA && q.j.credit.audio.includes('SGPC'), 'GET /api/hukamnama/today: date, Ang, lines, links and credit');
    ok(q.j.today === today && q.j.isToday === true, 'GET /api/hukamnama/today says it is today\'s');
    ok(q.j.timings === null && !('sgpcError' in q.j), 'no timings yet, and no error details for the app');
    ok((await j('GET', '/api/hukamnama/' + today)).j.date === today && (await j('GET', '/api/hukamnama/2001-01-01')).s === 404 && (await j('GET', '/api/hukamnama/yesterday')).s === 400, 'one day by date; an unknown day is 404, a bad one 400');
    q = await j('GET', '/api/hukamnama/archive?limit=1');
    ok(q.s === 200 && q.j.total === 1 && q.j.items[0].date === today && q.j.items[0].audio && q.j.items[0].katha && q.j.items[0].karaoke === '', 'GET /api/hukamnama/archive lists the saved days');
    ok((await j('GET', '/api/hukamnama/archive?limit=0')).s === 400, 'the archive page size is checked');
    q = await j('GET', '/api/admin/hukamnama', null, t);
    ok(q.j.featureOn && q.j.days.length === 1 && q.j.days[0].complete && q.j.log[0].reason === 'refetch from the dashboard', 'dashboard: the saved day and the attempt log');
    const html = await (await fetch(base + '/admin')).text();
    ok(html.includes('id="navHukam"') && html.includes('async function showHukam()') && html.includes("feat_daily_hukamnama: \"Today's Hukamnama"), 'dashboard: Daily Hukamnama page in the menu, with the switch description');
    ok(!fs.readdirSync(sdir, { recursive: true }).some((f) => /\.(mp3|m4a|aac|ogg|opus|wav)$/i.test(String(f))), 'the server wrote no audio');
  } catch (e) { ok(false, 'server tests threw: ' + (e.stack || e.message)); }
  srv.kill(); stub.close();
  if (fail) { console.error(logs.slice(-3000)); process.exit(1); }
  console.log('\ndaily hukamnama backend tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
