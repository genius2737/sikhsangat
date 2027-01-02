// The app's own update when the way to our server is bad (src/updates/asking.ts), on an emulator. Between the app and the test server stands
// a small door of its own: shut (530, as the tunnel of 31 December 2026), a download that breaks off, or open. The app is opened once and
// never closed: everything after that it has to do by itself. Run by update.sh: update-check.mjs <emulator's APK> <folder for what it saw>
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, request } from 'node:https';
import { join } from 'node:path';
const [apk, out, certs = 'apk/server'] = process.argv.slice(2), PKG = 'com.sangatsaathi.app', BEHIND = 8792;
mkdirSync(out, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => { try { return execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }); } catch (e) { return `${e.stdout || ''}${e.stderr || ''}`; } };
const sh = (c) => adb('shell', c), pid = () => sh(`pidof ${PKG}`).trim();

// ---------- the door ----------
let way = 'shut', file = '', now = 0, most = 0; // way: shut | cut | open; file: the version of the app file given out
const asks = [], programs = []; // when the note was asked for, and the program fetched
const key = readFileSync(join(certs, 'server.key')), cert = readFileSync(join(certs, 'server.crt'));
createServer({ key, cert }, (q, res) => {
  const path = q.url.split('?')[0], note = path === '/api/updates', program = path.startsWith('/api/updates/') && path.endsWith('.bundle');
  if (note) { asks.push({ at: Date.now(), way }); console.log(`  ${new Date().toISOString().slice(11, 19)} the app asks for its update: ${way}`); }
  if (note) { now++; most = Math.max(most, now); res.on('close', () => { now--; }); }
  if (path.startsWith('/api/updates') && way === 'shut') { res.writeHead(530, { 'Content-Type': 'text/html' }); return res.end('<html>error code: 1016</html>'); }
  if (path === '/api/app/version') { res.writeHead(file ? 200 : 404, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(file ? { version: file, bytes: 60000000 } : { error: 'none' })); }
  const r = request({ host: 'localhost', port: BEHIND, method: q.method, path: q.url, headers: q.headers, ca: cert, rejectUnauthorized: false }, (a) => {
    if (program) programs.push({ at: Date.now(), way });
    if (!(program && way === 'cut')) { res.writeHead(a.statusCode, a.headers); return a.pipe(res); }
    res.writeHead(a.statusCode, a.headers); let sent = 0; // half a megabyte of it, then the line is gone
    a.on('data', (d) => { if (sent > 500000) return; sent += d.length; res.write(d); if (sent > 500000) { a.destroy(); setTimeout(() => res.destroy(), 300); } });
  });
  r.on('error', () => { if (res.headersSent) res.destroy(); else { res.writeHead(502); res.end(); } });
  q.pipe(r);
}).listen(8790);

// ---------- the phone ----------
const plain = (s) => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&amp;/g, '&');
function nodes() {
  sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml'); const xml = sh('cat /sdcard/ui.xml');
  const w = xml.match(/text="Wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/)?.slice(1).map(Number);
  if (w) { sh(`input tap ${(w[0] + w[2]) / 2} ${(w[1] + w[3]) / 2}`); sh('sleep 2'); return []; }
  return [...xml.matchAll(/<node [^>]*>/g)].map(([n]) => { const g = (k) => plain((n.match(new RegExp(`${k}="([^"]*)"`)) || [0, ''])[1]), b = (n.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || [0, 0, 0, 0, 0]).slice(1).map(Number); return { said: `${g('text')} ${g('content-desc')}`.trim(), x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, h: b[3] - b[1] }; });
}
const words = () => nodes().map((n) => n.said).filter(Boolean).join(' | ');
async function see(re, ms) { const end = Date.now() + ms; for (;;) { const n = nodes().find((x) => re.test(x.said) && x.h > 0); if (n) return n; if (Date.now() > end) return null; await wait(1000); } }
const tap = (n) => sh(`input tap ${Math.round(n.x)} ${Math.round(n.y)}`);
const open = async (p) => { sh(`am start -W -a android.intent.action.VIEW -d 'sangatsaathi://${p}' ${PKG}`); await wait(4000); };
const press = async (re) => { const n = await see(re, 20000); if (n) tap(n); return n; };
let bad = 0, shots = 0;
const shot = (n) => { try { writeFileSync(join(out, `${++shots}-${n}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 })); } catch {} };
const say = (ok, what, more = '') => { const m = String(more).replace(/\s+/g, ' ').slice(0, 900); if (!ok) { bad++; console.log(`::error title=Update::${what} ${m}`); } console.log(`${ok ? 'ok  ' : 'FAIL'}  ${what}  ${ok ? m.slice(0, 200) : m}`); };
const until = async (f, ms) => { const end = Date.now() + ms; while (!f() && Date.now() < end) await wait(500); return !!f(); };

console.log(adb('install', '-r', '-g', apk).trim());
sh('svc power stayon true'); sh('settings put global window_animation_scale 0'); adb('reverse', 'tcp:8790', 'tcp:8790');
sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
say(await until(() => asks.length > 0, 60000), 'the app asks for its update when it is opened'); const first = asks[0]?.at ?? 0, me = pid();
await wait(8000); await open('settings?page=about');
say(!!(await see(/Our server does not answer just now\. The app asks again by itself/, 30000)), 'the server does not answer: Settings, About says so, and that it asks again', words()); shot('server');
say(!nodes().some((n) => /newest version/.test(n.said)), 'and does not say that this is the newest');

way = 'cut';
// Half a minute at least lies between two tries; a minute, when nobody goes out of the app and in again as this check does.
say(await until(() => asks.some((a) => a.way === 'cut'), 130000), 'a little later the app has asked again, by itself'); const gap = Math.round(((asks[1]?.at ?? 0) - first) / 1000); say(gap >= 28 && gap <= 130, 'and not at once', `${gap} s`);
say(!!(await see(/broke off on the way/, 60000)), 'a download that broke off is told as that', words()); shot('broke');
say(programs.length >= 1 && !pid().replace(me, ''), 'the app goes on as before');

way = 'shut'; sh('svc wifi disable'); sh('svc data disable'); await wait(5000);
await press(/^Check for a new version/);
say(!!(await see(/Your phone has no internet just now/, 40000)), 'no internet is told as that', `${words()} ${sh('dumpsys connectivity').match(/Active default network[^\n]*/) || ''}`); shot('offline');
const had = asks.length, fetched = programs.length; way = 'open'; sh('svc wifi enable'); sh('svc data enable');
say(await until(() => asks.length > had, 100000), 'the internet is back: the app asks again by itself');
say(!!(await see(/^Use the new version now/, 120000)), 'and the update is there, without the app ever being closed', words()); shot('ready');
say(programs.length === fetched + 1, 'its program was fetched once', programs.length - fetched); say(pid() === me, 'the app was the same one all the time');
say(most === 1, 'never two tries at once', most);
sh('input keyevent KEYCODE_HOME'); await wait(1500); sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await wait(4000); await open('more');
say(!!(await see(/A newer Sangat Saathi is ready on your phone/, 30000)), 'the line at the bottom says so on the other pages too', words()); shot('line');
await press(/^Use it now$/); await wait(12000); await open('settings?page=about');
say(!!(await see(/Version .*, updated /, 40000)), 'Use it now: the app is the updated one', words()); shot('updated');
await press(/^Check for a new version/); say(!!(await see(/You have the newest version\. Checked at/, 40000)), 'and now it says that this is the newest, with the time', words()); shot('newest');

// A new app file is given out (backend/phoneapp.js).
file = '99.0.0'; await press(/^Check for a new version/);
say(!!(await see(/There is a new app file: version 99\.0\.0/, 40000)), 'a new app file is told', words()); shot('file');
await press(/^Get the new app$/); await wait(8000); const top = sh('dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity|ResumedActivity)[^\n]*/g) || [];
say(/chrome|browser/i.test(top.join(' ')) && !!pid(), 'its button opens a browser on top of the app', top.join(' ')); shot('browser');
sh('input keyevent KEYCODE_BACK'); await wait(3000); if (!(await see(/new app file/, 8000))) { sh('input keyevent KEYCODE_BACK'); await wait(3000); }
say(!!(await see(/There is a new app file/, 15000)), 'Back comes back to the app', words());
writeFileSync(join(out, 'log.txt'), adb('logcat', '-d', '-t', '20000')); writeFileSync(join(out, 'asks.json'), JSON.stringify({ asks, programs }, null, 1));
console.log(bad ? `${bad} checks failed` : 'All checks passed'); process.exit(bad ? 1 : 0);
