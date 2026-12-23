// Audio clean (feat_audio_clean): the dashboard's A and B page (backend/audiocleanpage.js) reads exactly what the PC
// tool (scripts/audio-clean/audio-clean.cjs) writes, and its decisions file is what the tool's apply step reads; the
// switch is off by default; the dashboard may play local blob: audio; and the server has no audio clean route at all.
const { pickPort } = require('./testport.js');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const P = require('./audiocleanpage.js');
const T = require('../scripts/audio-clean/audio-clean.cjs');
const V = require('./adminpreview.js');
const ROOT = path.join(__dirname, '..');
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- the page reads the tool's report ----------
ok(JSON.stringify(P.REPORT_COLUMNS) === JSON.stringify(T.REPORT_COLUMNS) && P.REPORT_NAME === T.REPORT_NAME, 'the page knows the same report columns and name as the tool');
const before = { duration: 12, rms: -20, voiceRms: -23, loudness: -22, noiseFloor: -48 }, after = { duration: 12.01, rms: -15, voiceRms: -17.8, loudness: -16, noiseFloor: -52 };
const results = [
  { file: 'sub/Ardas, morning.wav', status: 'cleaned', before, after, check: T.safetyCheck(before, after) },
  { file: 'bell.mp3', status: 'rejected', reason: 'safety check: length changed', before, after: { ...after, duration: 13 }, check: T.safetyCheck(before, { ...after, duration: 13 }) },
  { file: 'kirtan.url', status: 'skipped', reason: 'link-only audio: never opened, fetched or processed' },
];
const csv = T.reportCsv(results);
const rows = P.readReport(csv);
ok(JSON.stringify(P.parseCsv(csv)) === JSON.stringify(T.parseCsv(csv)), 'the page and the tool read CSV the same way');
ok(rows.length === 3 && rows[0].file === 'sub/Ardas, morning.wav' && rows[0].clean_copy === 'sub/Ardas, morning.wav' && rows[1].clean_copy === '' && rows[2].status === 'skipped', 'the report rows: a cleaned copy, a rejected file and a skipped link');
ok(rows[0].loudness_before_lufs === '-22' && rows[0].loudness_after_lufs === '-16' && rows[0].noise_floor_after_db === '-52', 'before and after loudness and noise floor reach the page');
let bad = ''; try { P.readReport('name,size\nx,1\n'); } catch (e) { bad = e.message; }
ok(/not the Audio clean report/.test(bad), 'another CSV is refused with a message');
ok(P.normal('..\\x.wav') === '' && P.normal('./a\\b.wav') === 'a/b.wav' && P.normal('/a//b.wav') === 'a/b.wav', 'paths are normalised and a step up (..) is dropped');

// ---------- A and B from the two opened folders ----------
const file = (rel, name) => ({ name: name || rel.split('/').pop(), webkitRelativePath: rel });
const originals = [file('own-audio/sub/Ardas, morning.wav'), file('own-audio/bell.mp3'), file('own-audio/kirtan.url')];
const cleaned = [file('clean/audio-clean-report.csv'), file('clean/sub/Ardas, morning.wav'), file('clean/rejected/bell.mp3')];
ok(P.relPath(originals[0]) === 'sub/Ardas, morning.wav' && P.relPath({ name: 'x.wav' }) === 'x.wav', 'a picked file is matched by its path inside the chosen folder');
ok(P.findReport(cleaned) === cleaned[0] && P.findReport(originals) === null, 'the report is found in the cleaned folder');
const items = P.pair(rows, originals, cleaned);
ok(items[0].a === originals[0] && items[0].b === cleaned[1] && items[0].reviewable, 'a cleaned file gets A (the original) and B (the cleaned copy), and can be decided');
ok(items[1].a === originals[1] && items[1].b === null && !items[1].reviewable, 'a rejected file has no B (the tool\'s rejected/ folder is not a cleaned copy) and nothing to decide');
ok(!items[2].reviewable && items[2].b === null, 'a skipped link has nothing to play or decide');

// ---------- decisions, kept in the browser, read by the tool ----------
let map = P.setDecision({}, 'sub/Ardas, morning.wav', 'approve', '2026-11-25T10:00:00.000Z');
map = P.setDecision(map, 'bell.mp3', 'reject', '2026-11-25T10:01:00.000Z');
ok(map['sub/Ardas, morning.wav'].decision === 'approve' && !('x' in P.setDecision(map, 'x', '')), 'Approve and Reject are kept per file; an empty choice clears it');
ok(Object.keys(P.setDecision(map, 'bell.mp3', '')).length === 1, 'pressing the chosen button again clears the decision');
const dcsv = P.decisionsCsv(map, rows);
const back = T.parseCsv(dcsv);
ok(dcsv.startsWith('file,decision,decided_at\r\n') && back.length === 1 && back[0].file === 'sub/Ardas, morning.wav' && back[0].decision === 'approve', 'the decisions file holds only files the report cleaned, in the columns the tool\'s apply reads');
ok(P.decisionsCsv(map, null).split('\r\n').filter(Boolean).length === 3, 'without a report, every decision is written');
ok(JSON.stringify(P.cleanDecisions({ 'a.wav': { decision: 'approve', at: 't' }, '../b.wav': { decision: 'reject' }, 'c.wav': { decision: 'maybe' }, 'd.wav': null })) === JSON.stringify({ 'a.wav': { decision: 'approve', at: 't' } }), 'decisions read back from the browser are checked');
const s = P.summary(rows, map);
ok(s.cleaned === 1 && s.rejected === 1 && s.skipped === 1 && s.approved === 1 && s.waiting === 0, 'the summary counts the report and the decisions');
ok(P.num('') === '—' && P.num('-16', ' LUFS') === '-16 LUFS' && P.signed('2.5', ' dB') === '+2.5 dB' && P.signed('-1') === '-1', 'numbers show with their unit, blanks as a dash');

// ---------- the switch, the Feature check and the dashboard ----------
const serverJs = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
const content = fs.readFileSync(path.join(ROOT, 'src', 'content.tsx'), 'utf8');
const adminHtml = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
ok(serverJs.includes("key: 'feat_audio_clean'") && !/MVP_ON = \[[^\]]*feat_audio_clean/.test(serverJs) && /feat_audio_clean: 'off'/.test(content), 'feat_audio_clean is a switch, off by default in the server and the app');
ok(!/audio-clean\.cjs|scripts\/audio-clean/.test(serverJs.replace(/^\s*\/\/.*$/gm, '')), 'the server never loads the PC tool');
const fc = V.FEATURES.find((f) => f.flag === 'feat_audio_clean');
ok(fc && fc.admin && !fc.api && !fc.open && fc.works.length >= 4 && V.checkResult(fc, 0, null).state === 'none', 'Feature check: a dashboard row with no API (the files never reach the server)');
ok(/feat_audio_clean: 'Audio clean/.test(adminHtml) && adminHtml.includes('id="navAudioClean" hidden') && adminHtml.includes('function showAudioClean') && adminHtml.includes('/* audiocleanpage.js */'), 'the dashboard has the switch text, a hidden menu item, the page and the module slot');
ok(/webkitdirectory/.test(adminHtml) && /URL\.createObjectURL/.test(adminHtml) && /data-ab="a\$\{i\}"/.test(adminHtml) && /data-ab="b\$\{i\}"/.test(adminHtml) && /data-dec="approve"/.test(adminHtml) && /data-dec="reject"/.test(adminHtml), 'the page opens folders from this PC and has A and B players and Approve and Reject');
const page = adminHtml.slice(adminHtml.indexOf('// ---------- Audio clean'), adminHtml.indexOf("$('#loginBtn').onclick = login;"));
ok(page.length > 1000 && !/api\(\s*'(POST|PUT)'/.test(page) && !/fetch\(/.test(page) && !/FormData|sendBeacon/.test(page), 'the page never uploads a file, a name or a decision');

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-audioclean-srv-'));
  const port = pickPort(5600, 300), base = `http://localhost:${port}`;
  const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const tok = (await (await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'testpw' }) })).json()).token;
    const H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
    const schema = await (await fetch(base + '/api/admin/schema', { headers: H })).json();
    ok(schema.configFields.some((f) => f.key === 'feat_audio_clean' && f.options.join() === 'on,off') && !schema.mvpOn.includes('feat_audio_clean'), 'the switch is in App settings (on/off) and is not an MVP switch');
    const cfg = await (await fetch(base + '/api/admin/config', { headers: H })).json();
    ok(cfg.feat_audio_clean === 'off' && (await (await fetch(base + '/api/content')).json()).config.feat_audio_clean === 'off', 'off by default');
    const r = await fetch(base + '/admin'), csp = r.headers.get('content-security-policy') || '', html = await r.text();
    ok(html.includes('root.AudioCleanPage = factory()') && !html.includes('/* audiocleanpage.js */'), 'the dashboard gets backend/audiocleanpage.js inlined');
    ok(/media-src 'self' https: blob: data: http:;/.test(csp) && /connect-src 'self' https:\/\/api\.banidb\.com https:\/\/overpass-api\.de https:\/\/overpass\.private\.coffee;/.test(csp), 'CSP: local blob: audio may play; the page still connects only to this server, BaniDB and OpenStreetMap');
    await fetch(base + '/api/admin/config', { method: 'PUT', headers: H, body: JSON.stringify({ ...cfg, feat_audio_clean: 'on' }) });
    ok((await (await fetch(base + '/api/admin/config', { headers: H })).json()).feat_audio_clean === 'on', 'the switch turns on from App settings');
    for (const p of ['/api/audio-clean', '/api/admin/audio-clean', '/api/admin/audio_clean']) {
      const x = await fetch(base + p, { headers: H });
      ok(x.status >= 400, `no audio clean route on the server: ${p} answers ${x.status}`);
    }
    ok(!fs.readdirSync(dir, { recursive: true }).some((n) => /\.(mp3|m4a|wav|ogg|aac|flac|opus)$/i.test(String(n))), 'nothing audio was written to the data folder');
  } finally { srv.kill(); }
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\naudio clean (dashboard): all passed');
})().catch((e) => { console.error(e); process.exit(1); });
