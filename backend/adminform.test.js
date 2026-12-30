// The form of a dashboard list: opening a row and saving it unchanged must change nothing. Every row of every starter list
// is drawn with the page's own code (admin.html fieldHtml), and what each box then holds is compared with the row.
// Run: node backend/adminform.test.js
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-form-'));
const port = 5600 + Math.floor(Math.random() * 300), base = `http://localhost:${port}`, PW = 'testpw-form';
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW, RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', GURDWARA_WARM: 'off', HUKAMNAMA_SCHEDULER: 'off', DAILY_COPY: 'off' }, stdio: 'ignore' });
let fail = false; const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const page = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8'), cut = (from, to) => page.slice(page.indexOf(from), page.indexOf(to, page.indexOf(from)));
const fieldHtml = new Function(`${cut('const esc = ', '\n')}\n${cut('function fieldHtml(', '// Mirrors clean()')}\nreturn fieldHtml;`)();
const plain = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
// What a browser sends for a choice: the option marked selected, else the first one.
function chosen(html) {
  const all = [...html.matchAll(/<option([^>]*)>([^<]*)<\/option>/g)].map(([, a, t]) => ({ on: /\bselected\b/.test(a), v: plain((/value="([^"]*)"/.exec(a) || [])[1] ?? t) }));
  return (all.filter((o) => o.on).pop() || all[0]).v;
}
(async () => {
  for (const t0 = Date.now(); Date.now() - t0 < 20000;) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  const call = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json() }; };
  const t = (await call('POST', '/api/admin/login', { password: PW })).j.token, { collections } = (await call('GET', '/api/admin/schema', null, t)).j;
  let seen = 0; const wrong = new Map();
  for (const [c, def] of Object.entries(collections)) for (const row of (await call('GET', '/api/admin/' + c, null, t)).j) for (const f of def.fields) {
    if (f.type !== 'select') continue;
    seen++; const was = row[f.key] == null ? '' : String(row[f.key]), now = chosen(fieldHtml(f, row[f.key], 'x', true));
    if (now !== was) wrong.set(`${c}.${f.key}`, `${row.id}: "${was}" becomes "${now}"`);
  }
  ok(seen > 10000 && !wrong.size, `every choice of every saved row stays as it is (${seen} looked at)${wrong.size ? ' ' + JSON.stringify([...wrong]) : ''}`);
  const F = (c, k) => collections[c].fields.find((f) => f.key === k);
  ok(chosen(fieldHtml(F('pictures', 'guru'), '', 'x', true)) === '' && chosen(fieldHtml(F('pictures', 'guru'), undefined, 'x')) === '', 'a picture of a Gurdwara stays off the pages of the Gurus, a new one too');
  ok(chosen(fieldHtml(F('radio', 'region'), undefined, 'x', true)) === '' && chosen(fieldHtml(F('kirtan', 'raga'), undefined, 'x', true)) === '', 'a station with no region and a page with no raga keep none');
  ok(chosen(fieldHtml(F('pictures', 'kind'), 'Old kind', 'x', true)) === 'Old kind', 'a value that is no longer in the list is shown, not changed in silence');
  ok(chosen(fieldHtml(F('sakhis', 'review'), undefined, 'x')) === '' && chosen(fieldHtml(F('topics', 'review'), undefined, 'x')) === 'needs review', 'a new item starts with the usual choice');
  // The whole way: the picture of a Gurdwara is opened, its note changed and saved.
  const pic = (await call('GET', '/api/admin/pictures', null, t)).j.find((r) => !r.guru), sent = Object.fromEntries(collections.pictures.fields.map((f) => [f.key, f.type === 'select' ? chosen(fieldHtml(f, pic[f.key], 'x', true)) : pic[f.key] || '']));
  const r = await call('PUT', `/api/admin/pictures/${pic.id}`, { ...sent, note: 'Checked again.', _was: pic }, t);
  ok(r.s === 200 && r.j.note === 'Checked again.' && !r.j.guru, 'the note of a Gurdwara picture is changed and nothing else');
})().catch((e) => { console.error('FAIL:', e); fail = true; }).finally(() => { srv.kill(); setTimeout(() => { fs.rmSync(dir, { recursive: true, force: true }); process.exit(fail ? 1 : 0); }, 300); });
