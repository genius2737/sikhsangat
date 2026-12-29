// Route tests for parts of server.js no other test reaches: the Review queue (GET/POST /api/admin/review-queue) and
// what it shows the app, a review server (REVIEW_BUILD=1) against the public one, content reload (every change bumps
// /api/version so phones fetch again; reads and refused changes do not), cached lists answering 304 until they change,
// App settings (PUT /api/admin/config) and the plain list routes' edges. Run: node backend/routes.test.js
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const servers = [];

async function start(env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-routes-'));
  const port = 5000 + Math.floor(Math.random() * 3000);
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: 'testpw', HUKAMNAMA_SCHEDULER: 'off', REVIEW_BUILD: '', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => (logs += d)); srv.stderr.on('data', (d) => (logs += d));
  servers.push({ srv, dir });
  const base = `http://127.0.0.1:${port}`;
  for (const t0 = Date.now(); Date.now() - t0 < 15000;) { try { await fetch(base + '/api/version'); break; } catch { await wait(150); } }
  const j = async (m, p, b, t, headers = {}) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}), ...headers }, body: b === undefined || b === null ? undefined : JSON.stringify(b) });
    return { s: r.status, h: r.headers, j: await r.json().catch(() => ({})) };
  };
  const t = (await j('POST', '/api/admin/login', { password: 'testpw' })).j.token;
  return { base, j, t, logs: () => logs };
}

(async () => {
  const { j, t, base } = await start();
  ok(!!t, 'signed in to a fresh server');
  const ver = async () => (await j('GET', '/api/version')).j.version;

  // ---------- content reload: /api/version ----------
  {
    const v0 = await ver();
    await j('GET', '/api/content'); await j('GET', '/api/admin/sakhis', null, t); await j('GET', '/api/admin/config', null, t);
    ok(await ver() === v0, 'reading content (public or dashboard) does not change the version');
    const changes = [];
    const step = async (label, fn) => { const before = await ver(); await wait(3); const r = await fn(); const after = await ver(); changes.push([label, before, after, r]); return { r, before, after }; };

    let x = await step('add', () => j('POST', '/api/admin/sakhis', { title: 'Route test', body: 'B' }, t));
    const id = x.r.j.id;
    ok(x.r.s === 201 && x.after !== x.before, 'adding a row bumps the version');
    const c = await j('GET', '/api/content');
    ok(c.j.version === x.after && c.j.sakhis.some((s) => s.id === id), '/api/content carries the same version and the new row');
    x = await step('edit', () => j('PUT', '/api/admin/sakhis/' + id, { title: 'Route test 2', body: 'B' }, t));
    ok(x.after !== x.before, 'editing a row bumps the version');
    x = await step('refused', () => j('PUT', '/api/admin/sakhis/' + id, { title: '', body: 'B' }, t));
    ok(x.r.s === 400 && x.after === x.before, 'a refused edit changes nothing, not even the version');
    ok((await j('GET', '/api/sakhis')).j.find((s) => s.id === id).title === 'Route test 2', 'a refused edit leaves the saved row as it was');
    x = await step('config', async () => j('PUT', '/api/admin/config', { ...(await j('GET', '/api/admin/config', null, t)).j, tagline: 'New tagline' }, t));
    ok(x.after !== x.before && (await j('GET', '/api/content')).j.config.tagline === 'New tagline', 'App settings bump the version and reach the app');
    x = await step('bad config', async () => j('PUT', '/api/admin/config', { ...(await j('GET', '/api/admin/config', null, t)).j, feat_listen: 'maybe' }, t));
    ok(x.r.s === 400 && x.r.j.field === 'feat_listen' && x.after === x.before, 'a refused setting names the field and does not bump the version');
    const gurus = (await j('GET', '/api/gurus')).j.map((g) => g.id);
    x = await step('order', () => j('PUT', '/api/admin/gurus/order', [...gurus].reverse(), t));
    ok(x.after !== x.before, 'reordering bumps the version');
    x = await step('delete', () => j('DELETE', '/api/admin/sakhis/' + id, null, t));
    ok(x.after !== x.before && !(await j('GET', '/api/content')).j.sakhis.some((s) => s.id === id), 'deleting bumps the version and the row leaves the app');
    x = await step('bad import', () => j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { sakhis: [{ title: '' }] } }, t));
    ok(x.r.s === 400 && x.after === x.before, 'a refused import does not bump the version');
    x = await step('import', () => j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { radio: [{ id: 'rt1', name: 'Imported', url: 'https://example.org/live' }] } }, t));
    ok(x.r.s === 200 && x.after !== x.before, 'an import bumps the version');
    const vs = changes.filter(([, b, a]) => a !== b).map(([, , a]) => a);
    ok(vs.every((v, i) => i === 0 || v > vs[i - 1]), 'versions only ever grow, so a phone can compare them');
    await j('PUT', '/api/admin/gurus/order', gurus, t);
  }

  // ---------- cached lists: an ETag until the list changes ----------
  {
    const first = await fetch(base + '/api/events');
    const etag = first.headers.get('etag'); await first.arrayBuffer();
    ok(first.status === 200 && etag, '/api/events has an ETag');
    const again = await fetch(base + '/api/events', { headers: { 'If-None-Match': etag } });
    ok(again.status === 304, 'an unchanged calendar answers 304');
    const e = await j('POST', '/api/admin/events', { date: '2027-03-14', title: 'Route test day', category: 'Other' }, t);
    const after = await fetch(base + '/api/events', { headers: { 'If-None-Match': etag } });
    const rows = await after.json();
    ok(after.status === 200 && after.headers.get('etag') !== etag && rows.some((r) => r.id === e.j.id), 'after a change the old ETag gets the new calendar, with the new day');
    await j('DELETE', '/api/admin/events/' + e.j.id, null, t);
    const back = await fetch(base + '/api/events', { headers: { 'If-None-Match': etag } }); await back.arrayBuffer().catch(() => {});
    ok(back.status === 304, 'deleting it again gives the first calendar (and the first ETag) back');
  }

  // ---------- App settings ----------
  {
    ok((await j('GET', '/api/admin/config')).s === 401 && (await j('PUT', '/api/admin/config', { feat_listen: 'off' })).s === 401, 'App settings need the sign-in, to read and to change');
    const cfg = (await j('GET', '/api/admin/config', null, t)).j;
    let r = await j('PUT', '/api/admin/config', { ...cfg, feat_inapp_links: 'off' }, t);
    ok(r.s === 200 && r.j.feat_inapp_links === 'on' && (await j('GET', '/api/content')).j.config.feat_inapp_links === 'on', 'a switch that is always on stays on');
    r = await j('PUT', '/api/admin/config', { ...cfg, unknown_key: 'x', feat_calendar: ' on ' }, t);
    ok(r.s === 200 && !('unknown_key' in r.j) && r.j.feat_calendar === 'on', 'unknown keys are dropped; values are trimmed');
    r = await j('PUT', '/api/admin/config', { feat_calendar: 'on' }, t);
    ok(r.s === 200 && r.j.feat_calendar === 'on' && r.j.tagline === 'Your companion on the path' && r.j.feat_listen === 'on', 'PUT is a whole copy: keys left out go back to their defaults (the dashboard always sends every key)');
    await j('PUT', '/api/admin/config', cfg, t);
  }

  // ---------- plain list routes ----------
  {
    let r = await fetch(base + '/api/content', { method: 'OPTIONS' });
    ok(r.status === 204 && r.headers.get('access-control-allow-origin') === '*' && /PUT/.test(r.headers.get('access-control-allow-methods')) && /Authorization/.test(r.headers.get('access-control-allow-headers')), 'OPTIONS answers the CORS preflight');
    ok((await j('GET', '/api/nope')).s === 404 && (await j('GET', '/nope')).s === 404, 'unknown public addresses are 404');
    ok((await j('GET', '/api/admin/nope', null, t)).s === 404, 'an unknown list in the dashboard is 404');
    ok((await j('PUT', '/api/admin/sakhis/nope', { title: 'x', body: 'y' }, t)).s === 404 && (await j('DELETE', '/api/admin/sakhis/nope', null, t)).s === 404, 'editing or deleting a row that is not there is 404');
    ok((await j('DELETE', '/api/admin/sakhis/s1')).s === 401 && (await j('GET', '/api/sakhis')).j.some((s) => s.id === 's1'), 'deleting needs the sign-in');
    const raw = await fetch(base + '/api/admin/sakhis', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: '[1,2]' });
    ok(raw.status === 400, 'a list body is not a row');
    r = await j('POST', '/api/admin/sakhis', { id: 'forced', title: 'Id test', body: 'B' }, t);
    ok(r.s === 201 && r.j.id !== 'forced' && /^[0-9a-f]{10}$/.test(r.j.id), 'a new row always gets its own id');
    const put = await j('PUT', '/api/admin/sakhis/' + r.j.id, { id: 's1', title: 'Id test', body: 'B' }, t);
    ok(put.s === 200 && put.j.id === r.j.id && (await j('GET', '/api/admin/sakhis', null, t)).j.filter((s) => s.id === 's1').length === 1, 'an edit cannot change a row\'s id onto another row');
    await j('DELETE', '/api/admin/sakhis/' + r.j.id, null, t);
    const big = await fetch(base + '/api/admin/sakhis', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify({ title: 'Big', body: 'x'.repeat(1_100_000) }) });
    ok(big.status === 413, 'a body over the limit gets a plain 413');
  }

  // ---------- Review queue ----------
  {
    ok((await j('GET', '/api/admin/review-queue')).s === 401 && (await j('POST', '/api/admin/review-queue', { flag: 'feat_personalities', value: 'on' })).s === 401, 'the Review queue needs the sign-in');
    let r = await j('GET', '/api/admin/review-queue', null, t);
    const sec = (q, col) => q.sections.find((x) => x.collection === col);
    ok(r.s === 200 && r.h.get('cache-control') === 'no-store' && r.j.reviewServer === false, 'the queue is never cached and says this is not a review server');
    const pers = sec(r.j, 'personalities');
    ok(pers && pers.value === 'review' && pers.total === 14 && pers.waiting === 14 && pers.approved === 0, 'personalities: 14 starter pages, all waiting, switch at review');
    const sak = sec(r.j, 'sakhis');
    ok(sak && sak.total === 57 && sak.waiting === 47 && sak.approved === 10, 'sakhis: the 10 approved ones with Punjabi and Hindi, and 47 new ones waiting');
    const vid = sec(r.j, 'videos_links');
    ok(vid && vid.total === 6 && vid.items.every((i) => i.section === 'Turban tying' && i.permission === false), 'videos: the 6 turban tying videos, none with a permission note yet');
    ok(r.j.total === r.j.sections.reduce((n, x) => n + x.total, 0) && r.j.waiting === r.j.sections.reduce((n, x) => n + x.waiting, 0), 'the totals add up the sections');

    // On the public server a section at "review" is sent as off, with no rows, and the sakhis without the new texts.
    let c = await j('GET', '/api/content');
    ok(c.j.config.feat_personalities === 'off' && c.j.personalities.length === 0 && (await j('GET', '/api/personalities')).j.length === 0, 'public: a section waiting for review is off and empty');
    ok(c.j.sakhis.length === 10 && c.j.sakhis.every((s) => !('titlePa' in s) && !('bodyHi' in s) && s.review !== 'needs review'), 'public: only the approved English sakhis, no Punjabi or Hindi yet');

    // Switching the section on shows approved pages only.
    for (const bad of [{ flag: 'feat_nope', value: 'on' }, { flag: 'feat_personalities', value: 'yes' }, { flag: 'feat_listen', value: 'off' }]) {
      r = await j('POST', '/api/admin/review-queue', bad, t); ok(r.s === 400, `refused switch change: ${JSON.stringify(bad)}`);
    }
    ok((await j('GET', '/api/content')).j.config.feat_listen === 'on', 'the Review queue cannot change a switch that is not one of its sections');
    const v0 = await ver(); await wait(3);
    r = await j('POST', '/api/admin/review-queue', { flag: 'feat_personalities', value: 'on' }, t);
    ok(r.s === 200 && sec(r.j, 'personalities').value === 'on' && await ver() !== v0, 'a section switched on from the queue; phones are told to refresh');
    c = await j('GET', '/api/content');
    ok(c.j.config.feat_personalities === 'on' && c.j.personalities.length === 0, 'switched on, but nothing approved yet: still no pages for the public');
    const [p1, p2, p3] = pers.items.map((i) => i.id);
    r = await j('POST', '/api/admin/review-queue', { collection: 'personalities', ids: [p1, p2, 'not-there'], action: 'approve' }, t);
    ok(r.s === 200 && r.j.changed === 2 && sec(r.j, 'personalities').approved === 2 && sec(r.j, 'personalities').waiting === 12, 'approve two: ids not in the queue are ignored');
    let shown = (await j('GET', '/api/personalities')).j.map((p) => p.id).sort();
    ok(shown.join() === [p1, p2].sort().join(), 'the public sees exactly the two approved pages');
    r = await j('POST', '/api/admin/review-queue', { collection: 'personalities', ids: [p1], action: 'hide' }, t);
    r = await j('POST', '/api/admin/review-queue', { collection: 'personalities', ids: [p2], action: 'wait' }, t);
    ok(sec(r.j, 'personalities').hidden === 1 && sec(r.j, 'personalities').waiting === 13 && (await j('GET', '/api/personalities')).j.length === 0, 'hide one and send one back to waiting: the public sees neither');
    r = await j('POST', '/api/admin/review-queue', { collection: 'personalities', ids: [p2], action: 'wait' }, t);
    ok(r.s === 200 && r.j.changed === 0, 'an action that changes nothing says so');
    const before = (await j('GET', '/api/admin/personalities', null, t)).j;
    for (const [bad, field] of [[{ collection: 'gurus', ids: ['x'], action: 'approve' }, 'collection'], [{ collection: 'personalities', ids: [p3], action: 'publish' }, 'action'], [{ collection: 'personalities', ids: ['nope'], action: 'approve' }, 'ids'], [{ collection: 'personalities', ids: 'some', action: 'approve' }, 'ids']]) {
      r = await j('POST', '/api/admin/review-queue', bad, t); ok(r.s === 400 && r.j.field === field, `refused queue action names ${field}`);
    }
    ok(JSON.stringify((await j('GET', '/api/admin/personalities', null, t)).j) === JSON.stringify(before), 'refused actions change no row');
    r = await j('POST', '/api/admin/review-queue', { collection: 'personalities', ids: 'all', action: 'approve' }, t);
    ok(r.s === 200 && r.j.changed === 14 && sec(r.j, 'personalities').approved === 14, 'Approve all approves every page in the section, the hidden one too');
    ok((await j('GET', '/api/personalities')).j.length === 14, 'and the public sees all 14');
    const admin = (await j('GET', '/api/admin/personalities', null, t)).j;
    ok(admin.every((p) => p.review === 'checked' && p.name && p.body), 'the rows keep their text; only the review mark changed');

    // Sakhis: an older approved English story with no new texts is not in the queue, so the queue cannot change it.
    const old = await j('POST', '/api/admin/sakhis', { title: 'Old style', body: 'B' }, t);
    r = await j('POST', '/api/admin/review-queue', { collection: 'sakhis', ids: [old.j.id], action: 'hide' }, t);
    ok(r.s === 400 && r.j.field === 'ids' && (await j('GET', '/api/sakhis')).j.some((s) => s.id === old.j.id), 'an older English sakhi is not a queue item and stays shown');
    await j('DELETE', '/api/admin/sakhis/' + old.j.id, null, t);
    const s11 = sak.items.find((i) => i.review === 'needs review').id;
    await j('POST', '/api/admin/review-queue', { collection: 'sakhis', ids: [s11], action: 'approve' }, t);
    c = await j('GET', '/api/content');
    ok(c.j.sakhis.some((s) => s.id === s11) && c.j.sakhis.every((s) => !('titlePa' in s)), 'an approved new sakhi reaches the public in English while feat_sakhis_more waits');
    await j('POST', '/api/admin/review-queue', { flag: 'feat_sakhis_more', value: 'on' }, t);
    c = await j('GET', '/api/content');
    ok(c.j.sakhis.length === 11 && c.j.sakhis.find((s) => s.id === s11).titlePa, 'feat_sakhis_more on: the approved sakhis with their Punjabi and Hindi texts, the waiting ones still out');

    // Videos: approve needs a permission note.
    const vids = vid.items.map((i) => i.id);
    r = await j('POST', '/api/admin/review-queue', { collection: 'videos_links', ids: [vids[0]], action: 'approve' }, t);
    ok(r.s === 200 && r.j.changed === 0 && r.j.refused.join() === vids[0], 'a video without a permission note is refused, by id');
    const row = (await j('GET', '/api/admin/videos_links', null, t)).j.find((x) => x.id === vids[0]);
    ok(row.status === 'needs review', 'and it stays waiting');
    await j('PUT', '/api/admin/videos_links/' + row.id, { ...row, license: 'Written permission from SikhNet, 2026-12' }, t);
    r = await j('POST', '/api/admin/review-queue', { collection: 'videos_links', ids: [vids[0]], action: 'approve' }, t);
    ok(r.s === 200 && r.j.changed === 1 && r.j.refused.length === 0 && sec(r.j, 'videos_links').approved === 1, 'with a permission note it is approved');
    ok((await j('GET', '/api/admin/videos_links', null, t)).j.find((x) => x.id === vids[0]).status === 'shown', 'an approved video row is shown');
  }

  // ---------- a review server (the preview build) ----------
  {
    const R = await start({ REVIEW_BUILD: '1' });
    const c = await R.j('GET', '/api/content');
    ok(c.j.config.feat_personalities === 'review' && c.j.personalities.length === 14, 'review server: a section waiting for review is sent as review, with its waiting pages');
    ok(c.j.sakhis.length === 57 && c.j.sakhis.some((s) => s.titlePa), 'review server: the waiting sakhis and their new texts too');
    const q = await R.j('GET', '/api/admin/review-queue', null, R.t);
    ok(q.j.reviewServer === true, 'its queue says it is a review server');
    await R.j('POST', '/api/admin/review-queue', { collection: 'personalities', ids: 'all', action: 'hide' }, R.t);
    ok((await R.j('GET', '/api/personalities')).j.length === 0, 'review server: hidden pages are hidden there too');
    await R.j('POST', '/api/admin/review-queue', { flag: 'feat_personalities', value: 'off' }, R.t);
    await R.j('POST', '/api/admin/review-queue', { collection: 'personalities', ids: 'all', action: 'approve' }, R.t);
    ok((await R.j('GET', '/api/personalities')).j.length === 0 && (await R.j('GET', '/api/content')).j.config.feat_personalities === 'off', 'review server: a section switched off shows nothing, even approved');
  }
})().catch((e) => { console.error(e); fail = true; }).finally(() => {
  for (const { srv, dir } of servers) { srv.kill(); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
  process.exit(fail ? 1 : 0);
});
