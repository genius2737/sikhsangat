// Sehaj Paath audio from the owner's folder (backend/sehaj.js): only the 143 listed file names, with seeking, read
// only; and the word timings the timing run publishes. Starts the server on temporary folders; the "audio" is text.
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sehaj-'));
const data = path.join(tmp, 'data'), audio = path.join(tmp, 'audio');
fs.mkdirSync(path.join(data, 'wordsync'), { recursive: true }); fs.mkdirSync(audio);
const BYTES = '0123456789abcdef';
const FIRST = 'SGGS Ang-0001-0013.mp3';
fs.writeFileSync(path.join(audio, FIRST), BYTES);
fs.writeFileSync(path.join(audio, 'secret.mp3'), 'not listed');
fs.writeFileSync(path.join(data, 'wordsync', 'mehnga-001.json'), JSON.stringify({
  id: 'mehnga-001', bani_or_shabad: 'Test', method: 'test', avg_conf: -0.2, tier: 'verified-word',
  sequence: [{ ang: 1, line: 1, words: [{ w: 'aa', start: 1, end: 2, conf: -0.2, sung: true }] }],
}));

// Corrected-speed copies (feat_sehaj_speed_fix): a folder of copies and corrected.json with each one's time scale.
const corrected = path.join(tmp, 'corrected'); fs.mkdirSync(corrected);
const SECOND = 'SGGS Ang-0014-0022.mp3', THIRD = 'SGGS Ang-0022-0028.mp3';
fs.writeFileSync(path.join(audio, SECOND), 'second original');
fs.writeFileSync(path.join(corrected, FIRST), 'CORRECTED');
fs.writeFileSync(path.join(corrected, THIRD), 'copy with no scale');
fs.writeFileSync(path.join(corrected, 'secret.mp3'), 'not listed');
fs.writeFileSync(path.join(corrected, 'corrected.json'), JSON.stringify({ [FIRST]: { timeScale: 2 } }));
for (const id of ['mehnga-002', 'mehnga-003']) {
  fs.writeFileSync(path.join(data, 'wordsync', `${id}.json`), JSON.stringify({
    id, bani_or_shabad: 'Test', method: 'test', avg_conf: -0.2, tier: 'verified-word',
    sequence: [{ ang: 14, line: 1, words: [{ w: 'bb', start: 3, end: 4, conf: -0.2, sung: true }] }],
  }));
}

const PORT = 4700 + Math.floor(Math.random() * 200);
const base = `http://127.0.0.1:${PORT}`;
const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
  env: { ...process.env, PORT: String(PORT), DATA_DIR: data, SEHAJ_AUDIO_DIR: audio, SEHAJ_CORRECTED_DIR: corrected, ADMIN_PASSWORD: 'test-password-1', HUKAMNAMA_SCHEDULER: 'off' },
  stdio: 'ignore',
});
const url = (name) => `${base}/api/sehaj/audio/${encodeURIComponent(name)}`;
const get = (u, headers = {}, method = 'GET') => fetch(u, { headers, method });

(async () => {
  for (let i = 0; i < 100; i++) { try { await get(`${base}/api/version`); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }

  let r = await get(url(FIRST));
  ok(r.status === 200 && (await r.text()) === BYTES, 'a listed file is served whole');
  ok(r.headers.get('content-type') === 'audio/mpeg' && r.headers.get('accept-ranges') === 'bytes' && r.headers.get('content-length') === '16' && r.headers.get('access-control-allow-origin') === '*', 'as audio, seekable, with its length');
  r = await get(url(FIRST), { Range: 'bytes=4-7' });
  ok(r.status === 206 && (await r.text()) === '4567' && r.headers.get('content-range') === 'bytes 4-7/16', 'a byte range, for seeking');
  r = await get(url(FIRST), { Range: 'bytes=12-' });
  ok(r.status === 206 && (await r.text()) === 'cdef', 'an open range');
  r = await get(url(FIRST), { Range: 'bytes=-3' });
  ok(r.status === 206 && (await r.text()) === 'def', 'the last bytes');
  r = await get(url(FIRST), { Range: 'bytes=99-' });
  ok(r.status === 416 && r.headers.get('content-range') === 'bytes */16', 'a range past the end is refused');
  r = await get(url(FIRST), {}, 'HEAD');
  ok(r.status === 200 && r.headers.get('content-length') === '16' && (await r.text()) === '', 'HEAD gives the length only');
  for (const bad of ['secret.mp3', '../data/.secret', '..\\data\\.secret', 'SGGS Ang-0001-0013']) {
    ok((await get(url(bad))).status === 404, `not served: ${bad}`);
  }
  ok((await get(url('SGGS Ang-0028-0033.mp3'))).status === 404, 'a listed file that is not in the folder: 404');
  ok((await get(`${base}/api/sehaj/audio/%E0%A4%A`)).status === 404, 'a broken address: 404');
  ok(fs.readFileSync(path.join(audio, FIRST), 'utf8') === BYTES, 'the file is only read');

  // C3: the app asks which recordings are here, and hides the rest.
  fs.writeFileSync(path.join(audio, 'SGGS Ang-0028-0033.mp3'), '');
  const have = async () => (await (await get(`${base}/api/sehaj/tracks`)).json()).have;
  ok(JSON.stringify(await have()) === '[1,2]', 'the list of recordings that are here: not the missing ones, not an empty file, nothing unlisted');

  r = await get(`${base}/api/library/track/mehnga-001/words`);
  const w = await r.json();
  ok(r.status === 200 && w.tier === 'verified-word' && w.sequence[0].words[0].w === 'aa', 'published word timings are served');
  ok((await get(`${base}/api/library/track/mehnga-004/words`)).status === 200, 'no timings: 200 with none');

  const login = await (await fetch(`${base}/api/admin/login`, { method: 'POST', body: JSON.stringify({ password: 'test-password-1' }) })).json();
  const setConfig = (body) => fetch(`${base}/api/admin/config`, { method: 'PUT', headers: { Authorization: `Bearer ${login.token}` }, body: JSON.stringify(body) });
  const words = (id) => get(`${base}/api/library/track/${id}/words`);

  // Speed fix: off by default (everything above played the originals although copies exist).
  ok((await setConfig({ feat_sehaj_speed_fix: 'on' })).ok, 'speed fix switched on');
  ok(JSON.stringify(await have()) === '[1,2,3]', 'a corrected copy counts as here while the switch is on');
  r = await get(url(FIRST));
  ok(r.status === 200 && (await r.text()) === 'CORRECTED' && r.headers.get('cache-control') === 'no-cache', 'the corrected copy is preferred, and is not kept stale');
  r = await get(url(FIRST), { Range: 'bytes=0-3' });
  ok(r.status === 206 && (await r.text()) === 'CORR' && r.headers.get('content-range') === 'bytes 0-3/9', 'ranges are of the corrected copy');
  ok((await (await get(url(SECOND))).text()) === 'second original', 'no copy: the original');
  ok((await get(url('secret.mp3'))).status === 404 && (await get(url('corrected.json'))).status === 404, 'nothing outside the allowlist, from either folder');
  let j = await (await words('mehnga-001')).json();
  ok(j.sequence[0].words[0].start === 2 && j.sequence[0].words[0].end === 4, 'word times are scaled for a corrected copy');
  ok(j.tier === 'unverified' && j.note === 'timing scaled, not verified' && j.method.includes(j.note), 'and marked timing scaled, not verified');
  j = await (await words('mehnga-002')).json();
  ok(j.sequence[0].words[0].start === 3 && j.tier === 'verified-word' && !j.note, 'no copy: timings as they were');
  ok((await words('mehnga-003')).status === 200, 'a copy with no time scale: no timings rather than wrong ones');
  ok((await setConfig({ feat_sehaj_speed_fix: 'off' })).ok, 'speed fix switched off');
  j = await (await words('mehnga-001')).json();
  ok((await (await get(url(FIRST))).text()) === BYTES && j.sequence[0].words[0].start === 1 && j.tier === 'verified-word', 'switched back: originals and their own timings');

  const cfg = await setConfig({ feat_sehaj: 'off' });
  ok(cfg.ok, 'switch turned off in the dashboard');
  ok((await have()).length === 0, 'switched off: no recordings are listed');
  ok((await get(url(FIRST))).status === 404 && (await get(`${base}/api/library/track/mehnga-001/words`)).status === 404, 'switched off: nothing is served');
})().catch((e) => ok(false, e.stack)).finally(() => {
  server.kill();
  server.on('exit', () => { fs.rmSync(tmp, { recursive: true, force: true }); if (fail) process.exit(1); console.log('\nsehaj audio: all passed'); });
});
