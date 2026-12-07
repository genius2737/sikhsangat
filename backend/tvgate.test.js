// Tests for /tv on the backend (backend/tvgate.js): the "Before you start" notice decided on the server, with no
// JavaScript involved. Runs the real server.js on a TV build made by tv/scripts/copy-app.js, and checks:
//  - the notice is in the page, not hidden, with a native GET form (hidden ack=1, a focused submit button) and the hint;
//  - its photosensitivity warning text is word for word what it was;
//  - ?ack=1 sets tv_ack=1 (1 year, SameSite=Lax) and renders without the notice; with the cookie it stays away;
//    without it (or with tv_ack=0, or another cookie) it is back;
//  - the page is no-store, hashed JS and CSS are cached for a year, other files are revalidated;
//  - every script /tv loads parses as ES5, none is a module, and nothing outside the TV folder is served.
//   node tvgate.test.js
'use strict';
const { pickPort } = require('./testport.js');
const assert = require('assert');
const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const gate = require('./tvgate');

const ROOT = path.join(__dirname, '..');
// The warning exactly as it must read (index.html, #warn). Never reworded: it is a genuine photosensitivity warning.
const WARNING = [
  '<h1 id="warnTitle">Before you start</h1>',
  '<p>This app shows small, faint words that fade in and out on the screen, one at a time, at no more than 3 a second.</p>',
  '<p>If you, or anyone watching, has had a seizure or is sensitive to flashing or moving images, please do not use it, and ask a doctor first.</p>',
  '<p>Stop at once if you feel unwell. Press <b>Back</b> or the <b>red</b> button at any time to stop.</p>',
];

let n = 0;
const ok = (c, msg) => { n++; assert.ok(c, msg); console.log('ok  :', msg); };

// ---------- pure helpers ----------
ok(gate.hasAck('tv_ack=1') && gate.hasAck('a=b; tv_ack=1') && gate.hasAck('tv_ack=1; a=b'), 'hasAck finds tv_ack=1 anywhere in the Cookie header');
ok(!gate.hasAck('') && !gate.hasAck(undefined) && !gate.hasAck('tv_ack=0') && !gate.hasAck('tv_ack=11') && !gate.hasAck('xtv_ack=1'), 'hasAck needs exactly tv_ack=1');
const cookie = gate.ackCookie(Date.UTC(2026, 0, 1));
ok(/^tv_ack=1; /.test(cookie) && /Max-Age=31536000/.test(cookie) && /SameSite=Lax/.test(cookie) && /Path=\/tv/.test(cookie) && /Expires=Fri, 01 Jan 2027/.test(cookie),
  `the cookie lasts one year, SameSite=Lax (${cookie})`);
ok(!/HttpOnly/i.test(cookie), 'the cookie is readable by the page, so "Show the flashing warning again" can clear it');

// ---------- the real server on a real build ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-tvgate-'));
const web = path.join(tmp, 'tv');
execFileSync(process.execPath, [path.join(ROOT, 'tv', 'scripts', 'copy-app.js'), web, '--api', 'http://localhost:1'], { stdio: 'ignore' });
const data = path.join(tmp, 'data'); fs.mkdirSync(data);
const PORT = pickPort(6100, 400);
const srv = spawn(process.execPath, ['server.js'], {
  cwd: __dirname, stdio: 'ignore',
  env: { ...process.env, PORT: String(PORT), DATA_DIR: data, ADMIN_PASSWORD: 'testpw', TV_WEB_DIR: web, HUKAMNAMA_SCHEDULER: 'off' },
});
function get(p, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: '127.0.0.1', port: PORT, path: p, headers }, (res) => {
      const chunks = []; res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
  });
}
const warnTag = (body) => (/<section id="warn"[^>]*>/.exec(body) || [''])[0];
const noticeShown = (body) => warnTag(body) !== '' && !/\shidden(\s|>|=)/.test(warnTag(body));

(async () => {
  for (let i = 0; i < 50; i++) { try { await get('/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  try {
    // First visit: the notice, as a native form.
    const first = await get('/tv');
    ok(first.status === 200 && /text\/html/.test(first.headers['content-type']), 'GET /tv answers with the TV page');
    ok(first.headers['cache-control'] === 'no-store', 'the /tv page is Cache-Control: no-store');
    ok(!first.headers['set-cookie'], 'a first visit sets no cookie');
    ok(noticeShown(first.body), 'with no cookie the notice is in the page and not hidden (it shows with JavaScript off)');
    ok(/data-gate="server" data-ack="0"/.test(first.body), 'the page is told the server decides, and that there is no OK yet');
    ok(/<base href="\/tv\/">/.test(first.body), '/tv (no ending slash) gets <base href="/tv/">, so CSS loads with no script');
    const form = (/<form[^>]*id="warnForm"[^>]*>([\s\S]*?)<\/form>/.exec(first.body) || ['', ''])[0];
    ok(/method="get"/.test(form) && /action="\/tv"/.test(form), 'the OK is a GET form to /tv');
    ok(/<input type="hidden" name="ack" value="1">/.test(form), 'the form sends ack=1');
    ok(/<button type="submit" autofocus[^>]*>OK, I understand<\/button>/.test(form), 'its button is a native submit with autofocus, labelled "OK, I understand"');
    ok(/Press OK on your remote\./.test(first.body), 'the hint "Press OK on your remote." is under the button');
    const warn = /<section id="warn"[\s\S]*?<\/section>/.exec(first.body)[0];
    for (const line of WARNING) ok(warn.includes(line), `the warning is word for word: ${line.replace(/<[^>]+>/g, '').slice(0, 60)}...`);
    for (const p of ['/tv/', '/tv/index.html']) ok(noticeShown((await get(p)).body), `${p} shows the notice too`);

    // OK: ?ack=1 sets the cookie and renders without the notice.
    const acked = await get('/tv?ack=1');
    const set = [].concat(acked.headers['set-cookie'] || []).join('\n');
    ok(acked.status === 200 && /tv_ack=1;/.test(set) && /Max-Age=31536000/.test(set) && /SameSite=Lax/.test(set), `?ack=1 sets tv_ack=1 for a year, SameSite=Lax (${set.split(';')[0]})`);
    ok(!noticeShown(acked.body) && /<section id="warn" class="screen" hidden/.test(acked.body), '?ack=1 renders the page without the notice');
    ok(/data-ack="1"/.test(acked.body) && acked.headers['cache-control'] === 'no-store', 'the acknowledged page says so and is no-store too');
    ok(!noticeShown((await get('/tv/?ack=1')).body), '/tv/?ack=1 works the same');

    // The cookie keeps it away; without it, it is back.
    ok(!noticeShown((await get('/tv/', { Cookie: 'tv_ack=1' })).body), 'with the tv_ack cookie the notice does not reappear');
    ok(!noticeShown((await get('/tv', { Cookie: 'theme=dark; tv_ack=1' })).body), 'the cookie works among other cookies');
    ok(!(await get('/tv/', { Cookie: 'tv_ack=1' })).headers['set-cookie'], 'a visit with the cookie sets nothing new');
    ok(noticeShown((await get('/tv/')).body), 'without the cookie the notice reappears');
    ok(noticeShown((await get('/tv/', { Cookie: 'tv_ack=0' })).body) && noticeShown((await get('/tv/', { Cookie: 'other=1' })).body), 'tv_ack=0 or another cookie does not skip it');
    ok(noticeShown((await get('/tv/?ack=0')).body) && noticeShown((await get('/tv/?ack=yes')).body), 'only ack=1 counts as the OK');
    for (const line of WARNING) ok((await get('/tv/', { Cookie: 'tv_ack=1' })).body.includes(line), `the acknowledged page keeps the same warning (for Show the warning again): ${line.replace(/<[^>]+>/g, '').slice(0, 30)}...`);

    // Caching of the files the page loads.
    const page = first.body;
    const refs = [...page.matchAll(/(?:src|href)="((?:js|data)\/[^"]+\.js|style[^"]*\.css)"/g)].map((m) => m[1]);
    ok(refs.length === 6 && refs.every((r) => /\.[0-9a-f]{10}\.(js|css)$/.test(r)), `every script and the stylesheet has a content-hashed name (${refs.join(', ')})`);
    for (const r of refs) {
      const f = await get('/tv/' + r);
      ok(f.status === 200 && /immutable/.test(f.headers['cache-control']) && /max-age=31536000/.test(f.headers['cache-control']), `${r} is served and cached for a year`);
    }
    const font = await get('/tv/fonts/DMSans_500Medium.ttf');
    ok(font.status === 200 && font.headers['cache-control'] === 'no-cache', 'a file without a hashed name is revalidated every time');
    ok((await get('/tv/js/app.js')).status === 404, 'the unhashed app.js is not in the build (no stale name to cache)');
    for (const p of ['/tv/../server.js', '/tv/%2e%2e/server.js', '/tv/..%2fserver.js', '/tv/.hidden']) ok((await get(p)).status === 404, `${p} is not served`);
    ok((await get('/tvx')).status === 404 && /not found/.test((await get('/tvx')).body), '/tvx is not the TV page');

    // ES5 only: no module scripts, and every script parses as ES5 (old LG webOS and Samsung Tizen browsers).
    ok(!/type="module"/.test(page) && !/nomodule/.test(page), 'no module scripts (a webOS browser below Chromium 61 would skip them)');
    let acorn = null; try { acorn = require(require.resolve('acorn', { paths: [ROOT] })); } catch { acorn = null; }
    if (!acorn) console.log('skip: acorn is not installed (npm install at the repo root), so the ES5 parse check did not run');
    else {
      for (const r of refs.filter((x) => x.endsWith('.js'))) {
        const src = fs.readFileSync(path.join(web, r), 'utf8');
        let err = ''; try { acorn.parse(src, { ecmaVersion: 5 }); } catch (e) { err = e.message; }
        ok(!err, `${r} parses as ES5${err ? ': ' + err : ''}`);
      }
      const inline = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
      ok(inline.length === 2, 'two inline scripts: the debug box and the /tv to /tv/ fix');
      for (const [i, src] of inline.entries()) { let err = ''; try { acorn.parse(src, { ecmaVersion: 5 }); } catch (e) { err = e.message; } ok(!err, `inline script ${i + 1} parses as ES5${err ? ': ' + err : ''}`); }
    }
    ok(/window\.onerror/.test(page) && /onunhandledrejection/.test(page) && /js:ok build:/.test(page) && /debug=1/.test(page), 'the page has the debug box: errors, failed files, and js:ok with the build id');
    const config = fs.readFileSync(path.join(web, refs.find((r) => /config/.test(r))), 'utf8');
    ok(/"build":"[0-9a-f]{10}"/.test(config), 'config.js carries the build id the debug box shows');
    console.log(`\n${n} checks passed`);
  } finally {
    srv.kill();
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* Windows may hold a file for a moment */ }
  }
})().catch((e) => { console.error('FAIL:', e.message); srv.kill(); process.exit(1); });
