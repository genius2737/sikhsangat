// The server for the phone build's emulator test (.github/workflows/phone-build.yml): the app's own backend with a fresh, empty
// data folder, behind https on this machine, and test tones in its Kirtan library and for Sankat Mochan (made here, not recordings). The
// live server is never asked. Run: node scripts/phone/standin.mjs <folder with server.key and server.crt> [port]
import { spawn } from 'node:child_process';
import { createServer } from 'node:https';
import { request } from 'node:http';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [certs, portArg] = process.argv.slice(2);
const PORT = Number(portArg) || 8790, BACK = PORT + 1;
const backend = new URL('../../backend/', import.meta.url);
const L = createRequire(import.meta.url)('../../backend/library.js');

// The library takes SikhLive addresses only, so the rows have one and the answers are given ours on the way out.
const AS = 'https://sikhlive.com/test-tone/', OURS = `https://localhost:${PORT}/test-tone/`;
// LONG=1 (scripts/phone/silent-long.mjs): two recordings of more than 20 minutes and a short one, with words as in a paath instead of a tone.
const LONG = process.env.LONG === '1';
const TONES = LONG ? [{ n: 1, title: 'Test long 1', seconds: 25 * 60, hz: 130, talk: true }, { n: 2, title: 'Test long 2', seconds: 22 * 60, hz: 190, talk: true }, { n: 3, title: 'Test short', seconds: 120, hz: 160, talk: true }]
  : [1, 2, 3].map((n) => ({ n, title: `Test tone ${n}`, seconds: n === 2 ? 40 : 90, hz: 220 + 110 * n }));
const ALONE = { n: 4, title: 'Test tone alone', seconds: 90, hz: 700 }; // the only one of its album: no Next, no Previous
const data = mkdtempSync(join(tmpdir(), 'ss-phone-'));
writeFileSync(join(data, 'library.json'), JSON.stringify(L.makeLibrary(TONES.map((t) => L.cleanTrack({
  id: L.trackId(`${AS}${t.n}.mp3`), heading: 'Kirtan and Shabads', artist: 'Test Tone', album: 'Test album', title: t.title,
  url: `${AS}${t.n}.mp3`, page: '', credit: 'Test', license: 'Made by this script', approved: true,
})).concat(L.cleanTrack({
  id: L.trackId(`${AS}${ALONE.n}.mp3`), heading: 'Katha', artist: 'Test Alone', album: 'Album of one', title: ALONE.title,
  url: `${AS}${ALONE.n}.mp3`, page: '', credit: 'Test', license: 'Made by this script', approved: true,
})))));
// Positive affirmations over the app is the owner's switch; it is on here so that its background voice can be tried.
// ALL_ON=1 (scripts/phone/screens-check.mjs opens every page): every feature on, but the welcome tour, which would stand before
// each page, and Ask, which needs a paid key.
const ALL = process.env.ALL_ON === '1' ? Object.fromEntries([...readFileSync(new URL('server.js', backend), 'utf8').matchAll(/key: '(feat_\w+)'/g)].map((m) => [m[1], 'on'])) : {};
writeFileSync(join(data, 'config.json'), JSON.stringify({ ...ALL, feat_affirm_everywhere: 'on', feat_games: 'on', ...(process.env.ALL_ON === '1' ? { feat_onboarding: 'off', feat_ask_ai: 'off', feat_easy_mode: 'off' } : {}) }));

// UPDATES=<folder>: an update of the app is waiting (scripts/phone/players.sh); made with the emulator's APK by the workflow.
if (process.env.UPDATES) cpSync(process.env.UPDATES, join(data, 'app-updates'), { recursive: true });

function wav({ seconds, hz, talk }) {
  const rate = 16000, n = rate * seconds, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  if (talk) { // one second of it, over and over: a buzz with its overtones for 0.6 s, then a rest
    const one = Buffer.alloc(rate * 2);
    for (let i = 0; i < rate; i++) {
      const t = i / rate;
      let v = 0;
      if (t < 0.6) for (let k = 1; k * hz < 7000; k++) v += Math.sin(2 * Math.PI * hz * k * t + k * k) / k;
      one.writeInt16LE(Math.round(5000 * v * Math.min(1, t * 50, Math.max(0, 0.6 - t) * 50)), i * 2);
    }
    for (let s = 0; s < seconds; s++) one.copy(b, 44 + s * rate * 2);
    return b;
  }
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(6000 * Math.sin((2 * Math.PI * hz * i) / rate)), 44 + i * 2);
  return b;
}
const sounds = new Map([...TONES, ALONE].map((t) => [`/test-tone/${t.n}.mp3`, wav(t)]));
// Sankat Mochan Shabad: tones under the names of the paath and the kirtan of p1 and the paath of m5 (the recordings are not in the
// repo). The kirtan is longer: its 108 times are all in one recording, and the count would be over in the middle of a check. The
// words of a shabad come from BaniDB, over the emulator's own internet; the page plays without them.
const { rows } = JSON.parse(readFileSync(new URL('../../src/data/sankat_mochan.json', import.meta.url), 'utf8'));
const row = (id) => rows.find((r) => r.id === id);
for (const [file, tone] of [[row('p1').a[0], { seconds: 25, hz: 440 }], [row('p1').k[0], { seconds: 300, hz: 520 }], [row('m5').a[0], { seconds: 25, hz: 600 }]]) sounds.set(`/api/rakhya/paath/${file}`, wav(tone));

const child = spawn(process.execPath, ['server.js'], {
  cwd: backend, stdio: 'inherit',
  env: { ...process.env, DATA_DIR: data, PORT: String(BACK), HUKAMNAMA_SCHEDULER: 'off', GURDWARA_WARM: 'off', LIBRARY_CHECK: 'off', RADIO_CHECK: 'off', ALERTS_NO_TICK: '1', REMIND_PUSH_NO_TICK: '1' },
});
const end = () => { child.kill(); process.exit(); };
process.on('SIGTERM', end); process.on('SIGINT', end);
child.on('exit', (c) => process.exit(c ?? 1));

createServer({ key: readFileSync(join(certs, 'server.key')), cert: readFileSync(join(certs, 'server.crt')) }, (q, res) => {
  console.log(q.method, q.url, q.headers.range || '');
  const sound = sounds.get(q.url.split('?')[0]);
  if (sound) {
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    const from = m ? Number(m[1]) : 0, to = m && m[2] ? Math.min(Number(m[2]), sound.length - 1) : sound.length - 1;
    res.writeHead(m ? 206 : 200, { 'Content-Type': 'audio/wav', 'Accept-Ranges': 'bytes', 'Content-Length': to - from + 1, ...(m ? { 'Content-Range': `bytes ${from}-${to}/${sound.length}` } : {}) });
    res.end(q.method === 'HEAD' ? undefined : sound.subarray(from, to + 1));
    return;
  }
  // Practice speed stands with the lines of a recording, so the long ones have a line (test words, no Gurbani).
  const lines = LONG && TONES.find((t) => t.talk && q.url.startsWith(`/api/library/track/${L.trackId(`${AS}${t.n}.mp3`)}/lines`));
  if (lines) {
    const id = L.trackId(`${AS}${lines.n}.mp3`), body = JSON.stringify({ id, kind: 'kirtan', bani_or_shabad: 'Test', method: 'test', avg_conf: 1, grade: 'A', deployable: 'yes', duration: lines.seconds, tier: 'line-level',
      lines: [{ id: 1, shabad: null, ang: null, line: null, gur: 'ਟੈਸਟ' }], sequence: [{ line_id: 1, ang: null, line: null, start: 1, end: lines.seconds - 1, conf: 1 }] });
    res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(body); return;
  }
  // The live server is older than the app until it is updated: it has no speaking lines and does not know the switch. So it is
  // in the check that uses the app; the one that opens every page has the whole server of today.
  const older = process.env.ALL_ON !== '1';
  if (older && q.url.startsWith('/api/speak_lines')) { res.writeHead(404, { 'Content-Type': 'application/json' }); res.end('{"error":"Not found"}'); return; }
  const r = request({ host: '127.0.0.1', port: BACK, method: q.method, path: q.url, headers: { ...q.headers, 'accept-encoding': 'identity' } }, (a) => {
    const parts = [];
    a.on('data', (d) => parts.push(d)).on('end', () => {
      let body = Buffer.concat(parts);
      const headers = { ...a.headers };
      if (/json/.test(headers['content-type'] || '')) body = Buffer.from(body.toString('utf8').replaceAll(AS, OURS).replace(older ? /"feat_speak":\s*"\w+",?/g : /$^/, ''));
      delete headers['transfer-encoding'];
      if (q.method !== 'HEAD' && a.statusCode !== 304) headers['content-length'] = body.length;
      res.writeHead(a.statusCode, headers); res.end(body);
    });
  });
  r.on('error', () => { res.writeHead(502); res.end(); });
  q.pipe(r);
}).listen(PORT, () => console.log(`The test server is on https://localhost:${PORT}`));
