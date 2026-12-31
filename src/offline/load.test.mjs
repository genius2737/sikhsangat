// Offline audit (docs/OFFLINE-AUDIT.md): the content reload and the saved-copy rules. Run: npm run test:offline-load
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CONTENT_REFRESH_MS, CONTENT_RETRY_MS, dueForRefresh, failureOf, fetchJsonWithin, freeToSave, networkOrSaved, newestOnly, oncePerRun, retryDelay, savedOrNetwork,
} from './load.ts';

let n = 0;
const test = async (name, fn) => { try { await fn(); n++; } catch (e) { console.error('FAIL ' + name, e); process.exitCode = 1; } };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const never = () => new Promise(() => {});

await test('the content reload is every five minutes, with three quick retries that grow', () => {
  assert.equal(CONTENT_REFRESH_MS, 300_000);
  assert.deepEqual(CONTENT_RETRY_MS, [3_000, 10_000, 30_000]);
  assert.deepEqual([0, 1, 2, 3, 9].map(retryDelay), [3_000, 10_000, 30_000, null, null]);
  assert.equal(retryDelay(-1), null);
  assert.equal(retryDelay(1.5), null);
});

await test('back in the front: asked again only after five minutes away', () => {
  assert.equal(dueForRefresh(1_000, 1_000 + CONTENT_REFRESH_MS - 1), false);
  assert.equal(dueForRefresh(1_000, 1_000 + CONTENT_REFRESH_MS), true);
  assert.equal(dueForRefresh(NaN, 5), true);
  assert.equal(dueForRefresh(0, 10, 10), true);
});

await test('a body that never arrives is cut off by the same time limit', async () => {
  const fetchFn = async () => ({ ok: true, status: 200, json: never });
  const t0 = Date.now();
  await assert.rejects(fetchJsonWithin('u', { timeoutMs: 40, fetchFn }), (e) => e.name === 'AbortError');
  assert.ok(Date.now() - t0 < 1000);
});
await test('an answer that never comes is cut off and the request is aborted', async () => {
  let signal;
  const fetchFn = (_u, init) => { signal = init.signal; return never(); };
  await assert.rejects(fetchJsonWithin('u', { timeoutMs: 30, fetchFn }), (e) => e.name === 'AbortError');
  assert.equal(signal.aborted, true);
});
await test('a refusal carries its status; a good answer is returned', async () => {
  await assert.rejects(fetchJsonWithin('u', { timeoutMs: 1000, fetchFn: async () => ({ ok: false, status: 503, json: async () => ({}) }) }), (e) => e.status === 503);
  assert.deepEqual(await fetchJsonWithin('u', { timeoutMs: 1000, fetchFn: async () => ({ ok: true, status: 200, json: async () => ({ v: 1 }) }) }), { v: 1 });
});
await test('a page that is not JSON (a captive portal) is an error, not a hang', async () => {
  await assert.rejects(fetchJsonWithin('u', { timeoutMs: 1000, fetchFn: async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('<html>'); } }) }), SyntaxError);
});

await test('answers out of order: only the newest ask is taken', () => {
  const seq = newestOnly();
  const a = seq.ask();
  const b = seq.ask();
  assert.equal(seq.isLatest(a), false);
  assert.equal(seq.isLatest(b), true);
});

await test('fast network: its answer, not the saved copy', async () => {
  const r = await networkOrSaved(async () => 'fresh', async () => 'saved', { graceMs: 200 });
  assert.deepEqual(r, { value: 'fresh', fromSaved: false });
});
await test('failed network: the saved copy at once', async () => {
  const r = await networkOrSaved(async () => { throw new TypeError('Failed to fetch'); }, async () => 'saved', { graceMs: 5_000 });
  assert.deepEqual(r, { value: 'saved', fromSaved: true });
});
await test('slow network with a saved copy: the saved copy after the grace, and the network still finishes', async () => {
  let landed = false;
  const t0 = Date.now();
  const r = await networkOrSaved(async () => { await sleep(150); landed = true; return 'fresh'; }, async () => 'saved', { graceMs: 30 });
  assert.deepEqual(r, { value: 'saved', fromSaved: true });
  assert.ok(Date.now() - t0 < 140, 'did not wait for the slow network');
  await sleep(200);
  assert.equal(landed, true, 'the network ask carried on (so it can save the fresh copy)');
});
await test('slow network with nothing saved: waits for the network', async () => {
  const r = await networkOrSaved(async () => { await sleep(60); return 'fresh'; }, async () => null, { graceMs: 10 });
  assert.deepEqual(r, { value: 'fresh', fromSaved: false });
});
await test('nothing saved and the network fails: its own error comes back', async () => {
  const err = Object.assign(new Error('BaniDB 404'), { status: 404 });
  await assert.rejects(networkOrSaved(async () => { throw err; }, async () => null, { graceMs: 10 }), (e) => e === err);
  await assert.rejects(networkOrSaved(async () => { await sleep(40); throw err; }, async () => undefined, { graceMs: 5 }), (e) => e === err);
});
await test('a damaged saved copy (the read throws) counts as none', async () => {
  const r = await networkOrSaved(async () => 'fresh', async () => { throw new SyntaxError('bad'); }, { graceMs: 0 });
  assert.equal(r.value, 'fresh');
  await assert.rejects(networkOrSaved(async () => { throw new Error('down'); }, async () => { throw new SyntaxError('bad'); }), /down/);
});
await test('a slow network that fails after the grace leaves no unhandled rejection', async () => {
  let unhandled = 0;
  const on = () => { unhandled++; };
  process.on('unhandledRejection', on);
  const r = await networkOrSaved(async () => { await sleep(30); throw new Error('late'); }, async () => 'saved', { graceMs: 5 });
  assert.equal(r.value, 'saved');
  await sleep(60);
  process.off('unhandledRejection', on);
  assert.equal(unhandled, 0);
});

await test('H4: a saved bani opens at once, and is refreshed quietly behind it', async () => {
  let asked = 0;
  const slow = async () => { asked++; await sleep(200); return 'fresh'; };
  const t0 = Date.now();
  const r = await savedOrNetwork(slow, async () => 'saved', { refreshAfterMs: 0 });
  assert.deepEqual(r, { value: 'saved', fromSaved: true });
  assert.ok(Date.now() - t0 < 100, 'no wait for the network');
  await sleep(20);
  assert.equal(asked, 1, 'the network is asked behind it');
  assert.deepEqual(await savedOrNetwork(slow, async () => null, { refreshAfterMs: 0 }), { value: 'fresh', fromSaved: false }, 'nothing saved: the network');
  await assert.rejects(savedOrNetwork(async () => { throw new Error('down'); }, async () => null), /down/);
  await savedOrNetwork(async () => { throw new Error('down'); }, async () => 'saved', { refreshAfterMs: 0 }); // a failed refresh is no error
  await savedOrNetwork(async () => { asked = 99; }, async () => 'saved', { refreshAfterMs: null });
  await sleep(20);
  assert.notEqual(asked, 99, 'no refresh when told not to');
  const once = oncePerRun();
  assert.equal(typeof once('bani:2:s'), 'number');
  assert.equal(once('bani:2:s'), null, 'one download each time the app runs');
});

await test('H4: the Nitnem banis are saved ahead on Wi-Fi only', () => {
  assert.equal(freeToSave({ connected: true, type: 'WIFI' }), true);
  assert.equal(freeToSave({ connected: true, type: 'CELLULAR' }), false);
  assert.equal(freeToSave({ connected: false, type: 'WIFI' }), false);
  assert.equal(freeToSave({ connected: true, type: 'UNKNOWN' }), false);
  assert.equal(freeToSave({ connected: true, web: { type: 'wifi' } }), true);
  assert.equal(freeToSave({ connected: true, web: { type: 'cellular', effectiveType: '4g' } }), false);
  assert.equal(freeToSave({ connected: true, web: { effectiveType: '4g' } }), true);
  assert.equal(freeToSave({ connected: true, web: { effectiveType: '4g', saveData: true } }), false);
  assert.equal(freeToSave({ connected: true, web: { effectiveType: '3g' } }), false);
  assert.equal(freeToSave({ connected: true, web: null }), false, 'the browser does not say');
  assert.match(read('./SaveNitnem.tsx'), /freeToSave\(/);
  assert.match(read('../../app/_layout.tsx'), /<SaveNitnem \/>/);
});

await test('offline is no connection or a time out; anything else is a failure', () => {
  assert.equal(failureOf(new TypeError('Network request failed')), 'offline');
  assert.equal(failureOf(Object.assign(new Error('x'), { name: 'AbortError' })), 'offline');
  assert.equal(failureOf(new Error('500')), 'error');
  assert.equal(failureOf(null), 'error');
});

await test('a search of the official links draws one budget of rows, never all 1,250', async () => {
  const { plan, groupsOf, FIRST_ROWS, SEARCH_ROWS } = await import('../officiallinks/logic.ts');
  const rows = JSON.parse(read('../data/seed/kirtan_links.json'));
  const groups = groupsOf(rows, '', 'a');
  assert.ok(groups.reduce((n, g) => n + g.rows.length, 0) > 1000, 'the case this guards: a one-letter search matches about everything');
  const drawn = plan(groups, {}, true);
  const total = drawn.reduce((n, d) => n + d.shown.length, 0);
  assert.equal(total, SEARCH_ROWS);
  drawn.forEach((d, i) => {
    assert.ok(d.shown.length <= FIRST_ROWS);
    assert.equal(d.shown.length + d.more, groups[i].rows.length, 'every held-back row is counted on its Show all button');
  });
  // Opened by the person: that group shows every row, searching or not.
  const opened = plan(groups, { [groups[3].name]: true }, true);
  assert.equal(opened[3].shown.length, groups[3].rows.length);
  assert.equal(opened[3].more, 0);
  // Without a search: the first rows of each group, as before.
  const quiet = plan([{ name: 'a', rows: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, { name: 'b', rows: [1, 2] }], {}, false);
  assert.deepEqual(quiet.map((d) => [d.shown.length, d.more]), [[FIRST_ROWS, 10 - FIRST_ROWS], [2, 0]]);
});

await test('what can wait goes after the first page, or after its own time when no page is drawn', async () => {
  const { firstPage, firstPageDrawn } = await import('./firstPage.ts');
  const from = Date.now(); await firstPage(40); assert.ok(Date.now() - from >= 35);
  let done = false; const w = firstPage(60_000).then(() => { done = true; });
  await new Promise((r) => setTimeout(r, 10)); assert.equal(done, false); firstPageDrawn(); await w; await firstPage(60_000);
});

await test('a slow line gets more time only when the server is known to answer, once, and still not for ever', async () => {
  const slow = (ms) => (_u, { signal }) => new Promise((ok, no) => { const t = setTimeout(() => ok({ ok: true, status: 200, json: async () => ({ v: 1 }) }), ms); signal.addEventListener('abort', () => { clearTimeout(t); no(new Error('stopped')); }); });
  const ask = (ms, longer) => fetchJsonWithin('x', { timeoutMs: 30, fetchFn: slow(ms), longer });
  await assert.rejects(ask(120), { name: 'AbortError' }); await assert.rejects(ask(120, () => 0), { name: 'AbortError' });
  let asked = 0; assert.deepEqual(await ask(120, () => { asked++; return 1000; }), { v: 1 }); assert.equal(asked, 1);
  await assert.rejects(ask(400, () => 40), { name: 'AbortError' });
});

// The places that use these rules really do (a copy of the rule in a screen would drift).
await test('the content provider uses one time limit, newest-only answers and the foreground refresh', () => {
  const src = read('../content.tsx');
  assert.match(src, /fetchJsonWithin\(/);
  assert.match(src, /newestOnly\(\)/);
  assert.match(src, /dueForRefresh\(/);
  assert.match(src, /AppState\.addEventListener\('change'/);
  assert.match(src, /setInterval\(refresh, CONTENT_REFRESH_MS\)/);
  assert.doesNotMatch(src, /clearTimeout\(timer\);\s*\n\s*if \(!r\.ok\)/, 'the limit is not cleared before the body is read');
});
await test('BaniDB banis and the Granths copies open from the phone at once; the Hukamnama, new each day, asks first', () => {
  assert.equal((read('../api/banidb.ts').match(/networkOrSaved\(/g) || []).length, 1);
  assert.equal((read('../api/banidb.ts').match(/savedOrNetwork\(/g) || []).length, 1);
  assert.equal((read('../sources/api.ts').match(/savedOrNetwork\(/g) || []).length, 1);
});
await test('the official links search uses the row budget', () => {
  assert.match(read('../officiallinks/OfficialLinks.tsx'), /plan\(groups, open, !!q\.trim\(\)\)/);
});
await test('the Gurdwara finder offers Try again for a failed search', () => {
  assert.match(read('../../app/gurdwaras.tsx'), /title=\{ct\('Try again'\)\}[^\n]*again\.current/);
});
await test('the Kirtan library offers Try again and shows its saved first page while it loads', () => {
  const hook = read('../kirtanlibrary/hooks.ts');
  const view = read('../kirtanlibrary/KirtanLibraryView.tsx');
  const karaoke = read('../../app/kirtan-karaoke.tsx');
  assert.match(hook, /retry/);
  assert.match(hook, /savedFirst/);
  for (const s of [view, karaoke]) assert.match(s, /onAction=\{(lib\.)?retry\}/);
  assert.match(view, /kind="loading"/);
});
await test('Learn Harmonium shabads offer Try again when they cannot be reached', () => {
  const hook = read('../harmonium/useShabads.ts');
  assert.match(hook, /\[on, attempt\]/);
  assert.match(hook, /if \(shared\?\.ask === ask\) shared = null/);
  assert.match(read('../../src/harmonium/pages/shabads.tsx'), /onAction=\{state === 'offline' \? retry : undefined\}/);
  const home = read('../../src/harmonium/pages/index.tsx');
  assert.match(home, /shabads\.state === 'offline' \? <Button title=(?:"Try again"|\{chromeT\('Try again'\)\})[^>]*onPress=\{shabads\.retry\}/);
  assert.doesNotMatch(home, /try again when you are online/i);
});

console.log(`offline load: ${n} passed`);
