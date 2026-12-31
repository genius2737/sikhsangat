// The Windows program of Positive affirmations as a download: the .zip writer, what is in the file, that the same files give
// the same bytes, and the server's two addresses with the switch on and off. The program itself (PowerShell) cannot run
// here: the checks below read it for the mistakes that broke it before. Run: node backend/affirmwindows.test.js
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');
const { zip, crc32 } = require('./zipstore');
const W = require('./affirmwindows');

let n = 0;
const ok = (c, name) => { assert.ok(c, name); n++; console.log('ok  -', name); };
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');

// A reader of its own, from the end of the file as every unzip program does it.
function unzip(buf) {
  const end = buf.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  const count = buf.readUInt16LE(end + 10), out = {};
  let at = buf.readUInt32LE(end + 16);
  assert.equal(at + buf.readUInt32LE(end + 12), end, 'the list of files ends where it says');
  for (let i = 0; i < count; i++) {
    assert.equal(buf.readUInt32LE(at), 0x02014b50);
    const crc = buf.readUInt32LE(at + 16), size = buf.readUInt32LE(at + 24), nameLen = buf.readUInt16LE(at + 28), start = buf.readUInt32LE(at + 42);
    const name = buf.toString('utf8', at + 46, at + 46 + nameLen);
    assert.equal(buf.readUInt32LE(start), 0x04034b50);
    assert.equal(buf.toString('utf8', start + 30, start + 30 + buf.readUInt16LE(start + 26)), name);
    const data = buf.subarray(start + 30 + nameLen, start + 30 + nameLen + size);
    assert.equal(crc32(data), crc, `${name}: check sum`);
    out[name] = data;
    at += 46 + nameLen;
  }
  return out;
}

(async () => {
  ok(crc32(Buffer.from('123456789')) === 0xCBF43926, 'the check sum is the standard one');
  const odd = unzip(zip([{ name: 'a/ਸਤ.txt', data: Buffer.from('x') }, { name: 'b.bin', data: Buffer.alloc(0) }]));
  ok(odd['a/ਸਤ.txt'].toString() === 'x' && odd['b.bin'].length === 0, 'the writer keeps names in any letters and empty files');
  if (zlib.crc32) ok(zlib.crc32(Buffer.from('Sangat')) === crc32(Buffer.from('Sangat')), 'and agrees with Node\'s own');

  const made = W.build(), files = unzip(made);
  ok(made.equals(W.build()), 'the same files give the same .zip, byte for byte');
  ok(Object.keys(files).join() === ['START-HERE.txt', ...W.FILES].map((f) => W.FOLDER + f).join(), 'one folder with START-HERE, the starter, the program and its lines');
  // A Windows checkout (CRLF) must give the same bytes as this one.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'affirm win '));
  try {
    for (const f of [...W.FILES, 'how-to-start.json']) fs.writeFileSync(path.join(dir, f), read('desktop/affirmations/' + f).replace(/\n/g, '\r\n'));
    ok(W.build(dir).equals(made), 'and so does a copy with Windows line ends, in a folder with a space');
    const make = W.maker(dir), one = make();
    ok(one && make() === one, 'it is made once');
    fs.writeFileSync(path.join(dir, 'lines.json'), '{"calm":[]}');
    ok(!make().data.equals(one.data), 'and again when a file changes');
    ok(W.maker(path.join(dir, 'nothing here'))() === null, 'without the folder there is no download, and no error');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  for (const [name, data] of Object.entries(files)) ok(!/[^\r]\n/.test(data.toString('utf8')), `${name}: Windows line ends`);

  const start = files[W.FOLDER + 'START-HERE.txt'], how = JSON.parse(read('desktop/affirmations/how-to-start.json'));
  ok(start.subarray(0, 3).equals(Buffer.from([0xEF, 0xBB, 0xBF])), 'START-HERE begins with a byte mark, so Notepad shows Gurmukhi');
  ok(['en', 'pa', 'hi'].every((l) => how[l].steps.length === 3 && how[l].steps.every((s) => start.toString('utf8').includes(s))), 'and holds the three steps in three languages, the app\'s own words');
  ok(!/[\u2013\u2014]/.test(JSON.stringify(how)), 'no long dashes in them');

  // ---------- the program, read ----------
  const ps = files[W.FOLDER + 'Affirmations.ps1'].toString('latin1').replace(/\r\n/g, '\n'), cmd = files[W.FOLDER + 'Start-Affirmations.cmd'].toString('latin1');
  ok(/^[\x09\x0a\x20-\x7e]*$/.test(ps), 'the script is plain ASCII: PowerShell 5.1 reads one without a byte mark in the computer\'s own code page');
  ok((ps.match(/\$MyInvocation\b/g) || []).length === 2 && /^\$self = \$MyInvocation\.MyCommand\.Path$/m.test(ps) && ps.includes(`-File "' + $self + '"' + $extra`) && ps.includes("Make-Link $lnk ' -Autostart'"), 'its own path is read once at the top (inside a function it is empty), so Start with Windows opens the right file');
  ok(/MinHold = 3; MinFade = 1; MinGap = 4; MaxOpacity = 40; MinOpacity = 5; MinVoice = 5; MaxVoice = 60;/.test(ps), 'the safe limits are the ones they were');
  ok(/photosensitive epilepsy/.test(ps) && /if \(-not \$S\.Accepted\)/.test(ps), 'the notice is accepted before the first line');
  ok(/CloseReason\]::UserClosing/.test(ps), 'it never holds up Windows shutting down');
  ok(/'selftest\.json'/.test(ps), 'the self test leaves the person\'s settings alone');
  const paths = [...ps.matchAll(/^\s*(?!#).*(Set-Content|New-Item|Remove-Item|Save\(\)).*$/gm)].map((m) => m[0]);
  ok(paths.length >= 5 && paths.every((l) => /\$settingsFile|\$dataDir|\$lnk|\$l\.Save\(\)/.test(l)) && /\$dataDir = Join-Path \$env:APPDATA/.test(ps) && /GetFolderPath\('Startup'\)/.test(ps), 'it writes only its settings folder and its own shortcuts');
  // The voice: the same figures as the app's (src/silent/shift.ts), and no way for the ordinary voice to sound at Completely silent.
  const cs = files[W.FOLDER + 'Silent.cs'].toString('latin1'), ts = read('src/silent/shift.ts');
  ok(/^[\x09\x0a\x0d\x20-\x7e]*$/.test(cs) && ['BASE', 'MID', 'HALF', 'PEAK', 'EVEN_S', 'AHEAD_S', 'FADE_S'].every((k) => Number(cs.match(new RegExp(`${k} = ([\\d.]+)`))[1]) === Number(ts.match(new RegExp(`${k} = ([\\d.]+)`))[1])), 'the silent voice has the figures of the app');
  ok(/how == "silent" \? SSShift\.Wav\(SSShift\.Silent\(/.test(cs) && !/SpeakAsync/.test(ps), 'and is never the voice aloud');
  ok(!/Invoke-WebRequest|WebClient|Invoke-Expression|\biex\b|HttpClient|Set-ExecutionPolicy/i.test(ps + cmd), 'it opens no connection and changes no setting of the computer');
  ok(/-ExecutionPolicy Bypass/.test(cmd) && /"%~dp0Affirmations\.ps1"/.test(cmd) && /Extract All/.test(cmd), 'the starter works from a folder with spaces and says what to do when opened inside the .zip');
  let depth = 0; for (const c of ps.replace(/@'[\s\S]*?\n'@/g, '').replace(/"(?:[^"`]|`.)*"|'[^']*'|#.*$/gm, ' ')) { if ('({['.includes(c)) depth++; if (')}]'.includes(c)) depth--; assert.ok(depth >= 0); }
  ok(depth === 0, 'every bracket is closed');
  // lines.json is the app's own list (make-lines.mjs).
  const lines = JSON.parse(files[W.FOLDER + 'lines.json'].toString('utf8')), { WORDS } = await import('../src/affirmations/words.ts');
  ok(WORDS.length === 100 && JSON.stringify(Object.entries(lines).flatMap(([theme, l]) => l.map((x) => [theme, x.en, x.pa, x.hi]))) === JSON.stringify(WORDS.map((w) => [w.theme, w.en, w.pa, w.hi])), 'its lines are the app\'s, all 100');

  // A Punjabi or Hindi line is read by a voice of that language, or not at all, and the window says so.
  const rd = files[W.FOLDER + 'Reader.cs'].toString('latin1');
  ok(/hi = 'Hindi'/.test(ps) && /\$voice\.Say\(\$reads, \[string\]\(Spoken-For \$item \$S\.Language\)/.test(ps), 'the line is read in the language that is shown');
  ok(/if \(by == null\) throw/.test(rd) && /no Punjabi voice, so they are only shown/.test(ps) && /no Hindi voice, so they are only shown/.test(ps), 'without such a voice it is only shown, and the window says so');

  // ---------- the server ----------
  const port = require('./testport').pickPort(4700, 900), data = fs.mkdtempSync(path.join(os.tmpdir(), 'affirm-win-'));
  const server = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: data, ADMIN_PASSWORD: 'test-pass-1234', NEWS_FETCH: 'off', LIBRARY_CHECK: 'off' }, stdio: 'ignore' });
  const base = `http://127.0.0.1:${port}`;
  try {
    for (let i = 0; i < 100; i++) { try { if ((await fetch(base + '/api/version')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 100)); }
    const cfg = (await (await fetch(base + '/api/content')).json()).config;
    ok(cfg.feat_affirmations === 'on' && cfg.feat_affirm_windows === 'on' && cfg.feat_affirm_small_window === 'on', 'a new server has all three on');
    const info = await fetch(base + '/api/affirmations/windows'), j = await info.json();
    const r = await fetch(base + '/api/affirmations/windows.zip'), got = Buffer.from(await r.arrayBuffer());
    ok(info.status === 200 && j.bytes === made.length && got.equals(made), 'the app gets the size, and the .zip itself');
    ok(r.headers.get('content-type') === 'application/zip' && /attachment; filename="Sangat-Saathi-Affirmations-Windows\.zip"/.test(r.headers.get('content-disposition')), 'which the browser saves under its name');
    const head = await fetch(base + '/api/affirmations/windows.zip', { method: 'HEAD' });
    ok(head.status === 200 && Number(head.headers.get('content-length')) === made.length, 'HEAD answers without the file');
    ok((await fetch(base + '/api/affirmations/other')).status === 404, 'nothing else is served there');
    const { token } = await (await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'test-pass-1234' }) })).json();
    const set = (changes, was) => fetch(base + '/api/admin/config', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ changes, was }) });
    ok((await set({ feat_affirm_windows: 'off' }, { feat_affirm_windows: 'on' })).ok, 'the owner switches the download off');
    ok((await fetch(base + '/api/affirmations/windows')).status === 404 && (await fetch(base + '/api/affirmations/windows.zip')).status === 404, 'and it is not offered any more');
  } finally { server.kill(); fs.rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
  console.log(`\naffirmwindows: ${n} checks passed`);
})().catch((e) => { console.error(e); process.exit(1); });
