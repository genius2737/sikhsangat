// Dashboard add / edit / save / delete, through the same API the dashboard uses, on a temp data folder (never real data).
// Run: node backend/adminedit.test.js  (part of npm test and npm run test:admin-edit)
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-edit-'));
const port = 5200 + Math.floor(Math.random() * 300);
const base = `http://localhost:${port}`;
const PW = 'testpw-edit';
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (m, p, b, t, raw) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: raw !== undefined ? raw : b ? JSON.stringify(b) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})) };
};

(async () => {
  for (const t0 = Date.now(); Date.now() - t0 < 15000;) { try { await fetch(base + '/api/version'); break; } catch { await wait(150); } }
  const t = (await api('POST', '/api/admin/login', { password: PW })).j.token;
  const list = async (c) => (await api('GET', `/api/admin/${c}`, null, t)).j;
  const n0 = (await list('sakhis')).length;

  // add -> listed -> edit -> persisted -> delete -> gone (and a second delete says not found)
  let r = await api('POST', '/api/admin/sakhis', { title: 'Edit test', body: 'A story.' }, t);
  ok(r.s === 201 && r.j.id, 'add: created');
  const id = r.j.id;
  ok((await list('sakhis')).length === n0 + 1, 'add: the list has one more row');
  r = await api('PUT', `/api/admin/sakhis/${id}`, { ...r.j, title: 'Edit test (edited)' }, t);
  ok(r.s === 200 && r.j.title === 'Edit test (edited)', 'edit: saved');
  let rows = await list('sakhis');
  ok(rows.length === n0 + 1 && rows.find((x) => x.id === id).title === 'Edit test (edited)', 'edit: persisted, no duplicate');
  r = await api('PUT', `/api/admin/sakhis/${id}`, { ...rows.find((x) => x.id === id), id: 'other', title: 'Same row' }, t);
  ok(r.s === 200 && r.j.id === id && !(await list('sakhis')).some((x) => x.id === 'other'), 'edit: the id cannot be changed');
  r = await api('PUT', `/api/admin/sakhis/${id}`, { title: '   ', body: 'x' }, t);
  ok(r.s === 400 && r.j.field === 'title' && (await list('sakhis')).find((x) => x.id === id).title === 'Same row', 'edit: a blank required field is refused and nothing changes');
  r = await api('DELETE', `/api/admin/sakhis/${id}`, null, t);
  ok(r.s === 200 && (await list('sakhis')).length === n0, 'delete: removed');
  ok((await api('DELETE', `/api/admin/sakhis/${id}`, null, t)).s === 404, 'delete: a second time says not found');
  ok((await api('PUT', `/api/admin/sakhis/${id}`, { title: 'T', body: 'B' }, t)).s === 404, 'edit: a deleted row is not brought back');

  // a field is text: a list or object is refused, never stored as "[object Object]"
  r = await api('POST', '/api/admin/sakhis', { title: { a: 1 }, body: 'x' }, t);
  ok(r.s === 400 && r.j.field === 'title' && /must be text/.test(r.j.error), 'a title that is an object is refused');
  r = await api('POST', '/api/admin/sakhis', { title: 'T', body: ['x'] }, t);
  ok(r.s === 400 && r.j.field === 'body', 'a body that is a list is refused');
  ok(!(await list('sakhis')).some((x) => /object Object/.test(x.title + x.body)), 'nothing was stored as [object Object]');
  r = await api('POST', '/api/admin/sakhis', { title: 12345, body: 'x' }, t);
  ok(r.s === 201 && r.j.title === '12345', 'a number is still taken as its text');
  await api('DELETE', `/api/admin/sakhis/${r.j.id}`, null, t);

  // text is stored as text (the dashboard escapes it when it draws)
  r = await api('POST', '/api/admin/sakhis', { title: '<b>Bold</b> & more', body: 'x' }, t);
  ok(r.s === 201 && r.j.title === '<b>Bold</b> & more', 'angle brackets are kept as typed');
  await api('DELETE', `/api/admin/sakhis/${r.j.id}`, null, t);

  // too large: a clear 413 the dashboard can show, not a dropped connection
  r = await api('POST', '/api/admin/sakhis', { title: 'big', body: 'b'.repeat(3_000_000) }, t);
  ok(r.s === 413 && /too large/i.test(r.j.error), `a 3 MB request gets a plain 413 (got ${r.s})`);
  ok((await api('GET', '/api/version')).s === 200 && (await list('sakhis')).length === n0, 'the server carries on, nothing was added');

  // five adds at once all land, with different ids; five deletes at once all go
  const adds = await Promise.all([1, 2, 3, 4, 5].map((i) => api('POST', '/api/admin/sakhis', { title: 'Race ' + i, body: 'x' }, t)));
  rows = await list('sakhis');
  ok(adds.every((a) => a.s === 201) && rows.length === n0 + 5 && new Set(rows.map((x) => x.id)).size === rows.length, 'five adds at once: all kept, ids all different');
  const dels = await Promise.all(adds.map((a) => api('DELETE', `/api/admin/sakhis/${a.j.id}`, null, t)));
  ok(dels.every((d) => d.s === 200) && (await list('sakhis')).length === n0, 'five deletes at once: all gone');

  // a list that can be ordered: the order is kept, a wrong list of ids changes nothing
  const radio = (await list('radio')).map((x) => x.id);
  if (radio.length > 2) {
    r = await api('PUT', '/api/admin/radio/order', radio.slice().reverse(), t);
    ok(r.s === 200 && (await list('radio'))[0].id === radio[radio.length - 1], 'order: reversed and kept');
    r = await api('PUT', '/api/admin/radio/order', radio.slice(1), t);
    ok(r.s === 400 && (await list('radio')).length === radio.length, 'order: a list with ids missing is refused');
  } else console.log('ok  : (radio has too few rows to order here)');
  r = await api('POST', '/api/admin/sakhis', { title: 'T', body: 'x' });
  ok(r.s === 401, 'no sign-in: no add');
})().catch((e) => { console.error('FAIL: exception', e); fail = true; }).finally(async () => {
  srv.kill(); await wait(300);
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch {}
  console.log(fail ? 'dashboard add/edit/delete tests FAILED' : 'dashboard add/edit/delete tests passed');
  process.exit(fail ? 1 : 0);
});
