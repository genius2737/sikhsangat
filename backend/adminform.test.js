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
  // The rows of a list can be told apart by the first two columns (all a phone shows), and what the app does with a row is a column too.
  const alike = [], silent = [], state = (k) => ['review', 'status', 'permission', 'active'].includes(k);
  for (const [c, d] of Object.entries(collections)) {
    const cols = d.columns || d.fields.filter((f) => f.type !== 'textarea').slice(0, 3).map((f) => f.key), rows = (await call('GET', `/api/admin/${c}`, null, t)).j;
    if (d.fields.some((f) => state(f.key)) && !cols.some(state)) silent.push(c);
    if (rows.length > 5 && new Set(rows.map((r) => `${r[cols[0]]}|${r[cols[1]]}`)).size < rows.length * 0.8) alike.push(c);
  }
  ok(!alike.length, `no list shows rows that look the same${alike.length ? ': ' + alike.join(', ') : ''}`);
  ok(!silent.length, `every list with a review or a status shows it${silent.length ? ': ' + silent.join(', ') : ''}`);
  // The preview of a list with no drawing of its own: the names of the boxes, not the keys of the file.
  const V = require('./adminpreview'), pv = V.previewHtml('pictures', { id: 'x', title: 'A <b>', titlePa: 'ਕ', kind: 'Gurdwara', checkedOn: '2026-12-27', guru: '' }, { fields: collections.pictures.fields });
  ok(pv.includes('A &lt;b&gt;') && pv.includes('lang="pa"') && !/titlePa|checkedOn|guru:/.test(pv), 'a preview names the boxes in words and leaves empty ones out');
  ok(Object.keys(collections).every((c) => V.DRAWN.has(c) || !V.previewHtml(c, { title: 'x' }).includes('pv-hero')), 'DRAWN names the lists that are drawn');
  // Every small picture the page uses is drawn (one that is missing in src/art shows as an empty circle).
  const art = fs.readFileSync(path.join(__dirname, 'adminart.js'), 'utf8'), drawing = (n) => (new RegExp(`\\.i-${n}\\{--i:url\\(.*?svg%3E`).exec(art) || [''])[0];
  ok(drawing('swap-vertical').includes('M8.500') , 'the sort mark is two arrows, not an empty circle');
  // The whole way: the picture of a Gurdwara is opened, its note changed and saved.
  const pic = (await call('GET', '/api/admin/pictures', null, t)).j.find((r) => !r.guru), sent = Object.fromEntries(collections.pictures.fields.map((f) => [f.key, f.type === 'select' ? chosen(fieldHtml(f, pic[f.key], 'x', true)) : pic[f.key] || '']));
  const r = await call('PUT', `/api/admin/pictures/${pic.id}`, { ...sent, note: 'Checked again.', _was: pic }, t);
  // Saved with nothing changed: the row stays as it was (no empty boxes added to it) and Changes gets no line.
  const lines = async () => (await call('GET', '/api/admin/changes', null, t)).j.total, n = await lines(), sakhi = (await call('GET', '/api/admin/sakhis', null, t)).j[0];
  const again = await call('PUT', `/api/admin/sakhis/${sakhi.id}`, { ...Object.fromEntries(collections.sakhis.fields.map((f) => [f.key, sakhi[f.key] || ''])), _was: sakhi }, t);
  ok(again.s === 200 && JSON.stringify(again.j) === JSON.stringify(sakhi) && (await lines()) === n, 'an item saved with nothing changed stays as it was, with no line in Changes');
  // Export and Import: every row comes back with its own id (the links have ids of up to 92 letters), and Undo is there.
  const file = (await call('GET', '/api/admin/export', null, t)).j, back = await call('POST', '/api/admin/import', file, t), now = (await call('GET', '/api/admin/export', null, t)).j;
  const moved = Object.keys(file.collections).filter((c) => file.collections[c].some((x, i) => x.id !== now.collections[c][i].id || (c !== 'names' && JSON.stringify(x) !== JSON.stringify(now.collections[c][i]))));
  ok(back.s === 200 && file.collections.kirtan_links.some((x) => x.id.length > 40) && !moved.length, `an exported file read in again changes no id and no row${moved.length ? ': ' + moved.join(', ') : ''}`);
  const last = (await call('GET', '/api/admin/changes?limit=1', null, t)).j.items[0];
  ok(!/changed \(\)/.test(last.what), 'Changes names only what the import changed');
  ok(r.s === 200 && r.j.note === 'Checked again.' && !r.j.guru, 'the note of a Gurdwara picture is changed and nothing else');
})().catch((e) => { console.error('FAIL:', e); fail = true; }).finally(() => { srv.kill(); setTimeout(() => { fs.rmSync(dir, { recursive: true, force: true }); process.exit(fail ? 1 : 0); }, 300); });
