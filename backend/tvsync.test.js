// TV app backend (backend/tvsync.js): the dashboard's TV lists collection and Send to TV copies under a TV code.
// Run: node tvsync.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const T = require('./tvsync');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- helpers, no server ----------
{
  const r = T.cleanList({ name: '  Morning <b>words</b> ', lines: ['I can do this.', '<script>x</script>Be kind', '', 'Waheguru', '  spaced   out  '] });
  ok(r.name === 'Morning words' && r.lines.join('|') === 'I can do this.|x Be kind|spaced out', 'cleanList: plain text only (tags, brackets and extra spaces removed)');
  ok(r.dropped === 1, 'cleanList: a Gurbani line is dropped and counted');
  let e = null; try { T.cleanList({ name: 'x', lines: ['a'.repeat(141)] }); } catch (x) { e = x; } ok(e && e.field === 'lines', 'cleanList: a line over 140 letters is refused, not cut');
  e = null; try { T.cleanList({ name: 'x'.repeat(41), lines: ['a'] }); } catch (x) { e = x; } ok(e && e.field === 'name', 'cleanList: a name over 40 letters is refused');
  e = null; try { T.cleanList({ name: 'x', lines: Array.from({ length: 101 }, (_, i) => 'line ' + i) }); } catch (x) { e = x; } ok(e && e.field === 'lines', 'cleanList: more than 100 lines is refused');
  e = null; try { T.cleanList({ name: 'x', lines: ['ik onkaar'] }); } catch (x) { e = x; } ok(e && /Gurbani/.test(e.message), 'cleanList: a list of only Gurbani is refused');
  ok(T.checkTvList({ name: 'A', lines: 'One\nTwo' }) === null, 'checkTvList: a normal list passes');
  ok(T.checkTvList({ name: 'A', lines: 'One\nsat naam' }).field === 'lines', 'checkTvList: Gurbani refused in the dashboard');
  ok(T.checkTvList({ name: 'A', lines: 'a<b' }).field === 'lines', 'checkTvList: angle brackets refused');
  ok(T.tvListsView([{ id: 'a', name: 'A', lines: 'x\ny', active: 'yes' }, { id: 'b', name: 'B', lines: 'z', active: 'no' }]).map((l) => l.id + ':' + l.lines.length).join() === 'a:2', 'tvListsView: hidden lists left out, lines as an array');
  ok(T.CODE_CHARS.length === 32 && !/[01OI]/.test(T.CODE_CHARS), 'TV codes never use 0, O, 1 or I');
}

// ---------- the endpoints ----------
const tmp = [];
function start(env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-tv-')); tmp.push(dir);
  const port = pickPort(5000, 900);
  const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  const s = { dir, srv, logs: '', base: `http://localhost:${port}` };
  srv.stdout.on('data', (d) => s.logs += d); srv.stderr.on('data', (d) => s.logs += d);
  s.j = async (m, p, b, t, raw) => {
    const r = await fetch(s.base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: raw != null ? raw : b ? JSON.stringify(b) : undefined });
    return { s: r.status, j: await r.json().catch(() => ({})), h: r.headers };
  };
  return s;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const CODE = 'AB3K9Q', CODE2 = 'ZZ7HWX';

const one = start(), two = start({ TV_KEEP_MS: '1500' });
(async () => {
  // Wait until both servers answer (up to 60 s each): a fixed 1.3 s was too short when two start together on a slow machine.
  for (const s of [one, two]) for (let i = 0; i < 600; i++) { try { await fetch(s.base + '/api/version'); break; } catch { await wait(100); } }
  const { j } = one;
  const t = (await j('POST', '/api/admin/login', { password: 'testpw' })).j.token;

  // The TV's own collection
  let r = await j('GET', '/api/admin/schema', null, t);
  ok(r.j.collections.tv_lists && r.j.collections.tv_lists.fields.map((f) => f.key).join() === 'name,lines,active' && /TV app only/.test(r.j.collections.tv_lists.notice), 'dashboard: TV lists collection with its notice');
  r = await j('GET', '/api/tv_lists');
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'tv_lists.json'), 'utf8'));
  ok(r.s === 200 && r.j.length === seed.length && r.j.every((l) => Array.isArray(l.lines) && l.lines.length >= 5), 'GET /api/tv_lists: the starter TV lists, lines as arrays');
  r = await j('GET', '/api/content');
  ok(r.s === 200 && !('tv_lists' in r.j) && Array.isArray(r.j.sakhis), 'TV lists are not sent to the phone app in /api/content');
  r = await j('POST', '/api/admin/tv_lists', { name: 'Evening', lines: 'Rest now\nWaheguru' }, t);
  ok(r.s === 400 && r.j.field === 'lines', 'dashboard: a Gurbani line in a TV list is refused');
  r = await j('POST', '/api/admin/tv_lists', { name: 'Evening', lines: 'Rest now\nThe day is done' }, t);
  ok(r.s === 201 && r.j.active === 'yes', 'dashboard: add a TV list (shown by default)');
  const eid = r.j.id;
  r = await j('PUT', `/api/admin/tv_lists/${eid}`, { name: 'Evening', lines: 'Rest now\nThe day is done\nSleep well', active: 'yes' }, t);
  ok(r.s === 200 && (await j('GET', '/api/tv_lists')).j.find((l) => l.id === eid).lines.length === 3, 'dashboard: an edited TV list is what the TV reads');
  await j('PUT', `/api/admin/tv_lists/${eid}`, { name: 'Evening', lines: 'Rest now', active: 'no' }, t);
  ok(!(await j('GET', '/api/tv_lists')).j.some((l) => l.id === eid), 'dashboard: a hidden TV list is not sent to the TV');
  r = await j('GET', '/api/admin/tv_lists', null, t);
  ok(r.j.some((l) => l.id === eid && l.active === 'no' && typeof l.lines === 'string'), 'dashboard: hidden TV lists still show in the dashboard, as text to edit');
  ok(r.j.length > 0 && (await j('GET', '/api/admin/schema', null, t)).j.collections.tv_lists.private === true, 'dashboard reads TV lists from its own endpoint');
  r = await j('GET', '/api/admin/export', null, t);
  ok(Array.isArray(r.j.collections.tv_lists) && r.j.collections.tv_lists.some((l) => l.id === eid), 'export includes the TV lists');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { tv_lists: [{ id: 'imp1', name: 'Imported', lines: 'One\nTwo', active: 'yes' }] } }, t);
  ok(r.s === 200 && r.j.counts.tv_lists === 1 && (await j('GET', '/api/tv_lists')).j.map((l) => l.id).join() === 'imp1', 'import replaces the TV lists');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { tv_lists: [{ name: 'Bad', lines: 'ik onkaar' }] } }, t);
  ok(r.s === 400 && (await j('GET', '/api/tv_lists')).j.length === 1, 'import checks TV lists too (Gurbani refused, nothing changed)');

  // Send to TV copies
  r = await j('GET', '/api/tv/abc/lists'); ok(r.s === 400 && r.j.field === 'code', 'a bad TV code is refused');
  r = await j('GET', `/api/tv/${CODE}/lists`); ok(r.s === 200 && r.j.lists.length === 0 && r.j.keepDays === 30, 'an unused code has no lists; copies are kept 30 days');
  r = await j('POST', `/api/tv/${CODE.toLowerCase()}/lists`, { name: 'My words', lines: ['I am calm.', 'I can begin.', 'satnam'] });
  ok(r.s === 201 && r.j.lines.length === 2 && r.j.dropped === 1 && r.j.replaced === false, 'Send to TV: a copy is stored (code in any case), Gurbani lines dropped');
  const lid = r.j.id;
  ok(r.j.expiresAt - r.j.updatedAt === 30 * 24 * 3600 * 1000, 'Send to TV: the copy expires 30 days after it was sent');
  r = await j('GET', `/api/tv/${CODE}/lists`);
  ok(r.j.lists.length === 1 && r.j.lists[0].name === 'My words' && r.j.lists[0].lines.join('|') === 'I am calm.|I can begin.', 'the TV reads the copy for its code');
  ok((await j('GET', `/api/tv/${CODE2}/lists`)).j.lists.length === 0, 'another code sees nothing');
  r = await j('POST', `/api/tv/${CODE}/lists`, { name: 'my WORDS', lines: ['I am calm today.'] });
  ok(r.s === 200 && r.j.replaced === true && r.j.id === lid, 'sending the same list again replaces the copy (same name)');
  r = await j('PUT', `/api/tv/${CODE}/lists/${lid}`, { lines: ['Edited line one', 'Edited line two'] });
  ok(r.s === 200 && r.j.lines.length === 2 && r.j.name === 'my WORDS', 'the copy can be edited on its own');
  ok((await j('GET', `/api/tv/${CODE}/lists`)).j.lists[0].lines[0] === 'Edited line one', 'the TV gets the edited text');
  r = await j('POST', `/api/tv/${CODE}/lists`, { name: 'Long', lines: ['x'.repeat(141)] }); ok(r.s === 400 && r.j.field === 'lines', 'Send to TV: line length limit');
  // Too big: the server stops reading, so the answer is a 400, a 413 or a closed connection, never a stored copy.
  r = await j('POST', `/api/tv/${CODE}/lists`, null, null, '{"name":"' + 'x'.repeat(70000) + '"}').catch(() => ({ s: 0 }));
  ok((r.s === 400 || r.s === 413 || r.s === 0) && (await j('GET', `/api/tv/${CODE}/lists`)).j.lists.length === 1, 'Send to TV: body size limit');
  r = await j('POST', `/api/tv/${CODE}/lists`, { name: 'Empty', lines: [] }); ok(r.s === 400, 'Send to TV: an empty list is refused');
  r = await j('PUT', `/api/tv/${CODE}/lists/nope`, { lines: ['a'] }); ok(r.s === 404, 'editing a copy that is not there: 404');
  r = await j('POST', `/api/tv/${CODE}/lists`, { name: 'Second', lines: ['b'] });
  r = await j('DELETE', `/api/tv/${CODE}/lists/${r.j.id}`); ok(r.s === 200 && (await j('GET', `/api/tv/${CODE}/lists`)).j.lists.length === 1, 'one copy can be deleted');
  const stored = fs.readFileSync(path.join(one.dir, 'tv-codes.json'), 'utf8');
  ok(stored.includes('Edited line one') && !/ip|address|user/i.test(Object.keys(JSON.parse(stored).codes[CODE].lists[0]).join()), 'stored: the list text only, no address or person');

  // Admin: counts only, and delete on request
  r = await j('GET', '/api/admin/tv-codes'); ok(r.s === 401, 'TV code counts need the dashboard sign-in');
  r = await j('GET', '/api/admin/tv-codes', null, t);
  ok(r.s === 200 && r.j.codes === 1 && r.j.lists === 1 && !JSON.stringify(r.j).includes('Edited'), 'dashboard: TV codes as counts only, no list text');
  r = await j('DELETE', `/api/admin/tv-codes/${CODE.toLowerCase()}`, null, t);
  ok(r.s === 200 && r.j.removed === 1 && (await j('GET', `/api/tv/${CODE}/lists`)).j.lists.length === 0, 'dashboard: delete a code\'s data on request');
  await j('POST', `/api/tv/${CODE}/lists`, { name: 'Again', lines: ['c'] });
  r = await j('DELETE', `/api/tv/${CODE}`); ok(r.s === 200 && r.j.removed === 1 && (await j('GET', `/api/tv/${CODE}/lists`)).j.lists.length === 0, 'the TV can delete everything kept for its code');

  // Rate limit: changes from one address per hour
  let limited = false;
  for (let i = 0; i < T.IP_WRITES + 2 && !limited; i++) limited = (await j('POST', `/api/tv/${CODE2}/lists`, { name: 'L' + (i % 5), lines: ['x'] })).s === 429;
  ok(limited, 'Send to TV is rate limited');
  r = await j('GET', `/api/tv/${CODE2}/lists`); ok(r.s === 200, 'reading still works while changes are limited');

  // Copies run out (TV_KEEP_MS shortened to 1.5 s on the second server)
  const k = two.j;
  r = await k('POST', `/api/tv/${CODE}/lists`, { name: 'Short lived', lines: ['soon gone'] }); ok(r.s === 201, 'second server: copy stored');
  await wait(1700);
  r = await k('GET', `/api/tv/${CODE}/lists`); ok(r.j.lists.length === 0, 'a copy is deleted when its time is up');
  ok(!fs.readFileSync(path.join(two.dir, 'tv-codes.json'), 'utf8').includes('soon gone'), 'and it is gone from the file too');

  for (const s of [one, two]) s.srv.kill();
  for (const d of tmp) fs.rmSync(d, { recursive: true, force: true });
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); for (const s of [one, two]) s.srv.kill(); process.exit(1); });
