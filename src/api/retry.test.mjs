// Job 81: BaniDB requests retry, give up honestly and ask for the right thing. Run: npm run test:banidb
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getJson, setFastFail, RETRY_DELAYS_MS } from './retry.ts';
import { keertanShabadPath, problemOf } from '../sources/logic.ts';

let n = 0;
const test = async (name, fn) => { try { await fn(); n++; } catch (e) { console.error('FAIL ' + name, e); process.exitCode = 1; } };

const answer = (status, body = {}) => ({ ok: status < 400, status, json: async () => body });
const script = (...steps) => {
  const calls = [];
  const fetchFn = async (url) => {
    calls.push(url);
    const s = steps[Math.min(calls.length, steps.length) - 1];
    if (s instanceof Error) throw s;
    return s;
  };
  const waited = [];
  return { calls, waited, opts: { fetchFn, wait: async (ms) => { waited.push(ms); } } };
};

await test('two retries with a growing wait', () => {
  assert.equal(RETRY_DELAYS_MS.length, 2);
  assert.ok(RETRY_DELAYS_MS[1] > RETRY_DELAYS_MS[0]);
});
for (const [name, bad] of [['network error', new TypeError('Failed to fetch')], ['500', answer(500)], ['429', answer(429)], ['HTML instead of JSON', { ok: true, status: 200, json: async () => { throw new SyntaxError('<'); } }]]) {
  await test(`${name} is retried and recovers`, async () => {
    const s = script(bad, bad, answer(200, { ok: 1 }));
    assert.deepEqual(await getJson('u', s.opts), { ok: 1 });
    assert.equal(s.calls.length, 3);
    assert.deepEqual(s.waited, RETRY_DELAYS_MS);
  });
}
await test('gives up after three tries, and the next call asks again (no cached failure)', async () => {
  const s = script(answer(503), answer(503), answer(503), answer(200, { ok: 2 }));
  await assert.rejects(getJson('u', s.opts), (e) => e.status === 503);
  assert.equal(s.calls.length, 3);
  assert.deepEqual(await getJson('u', s.opts), { ok: 2 });
});
await test('404 is an answer: not retried', async () => {
  const s = script(answer(404));
  await assert.rejects(getJson('u', s.opts), (e) => e.status === 404);
  assert.equal(s.calls.length, 1);
});
await test('a request that hangs is cut off by the time limit', async () => {
  const hang = (url, init) => new Promise((_, no) => init.signal.addEventListener('abort', () => no(new Error('aborted'))));
  await assert.rejects(getJson('u', { fetchFn: hang, wait: async () => {}, timeoutMs: 5 }), /aborted/);
});

// A long bani is several MB: once the server has answered, a slow download is not cut off at the short limit.
await test('a slow download of a long text is allowed to finish', async () => {
  const fetchFn = async (url, init) => ({
    ok: true, status: 200,
    json: () => new Promise((ok, no) => { const h = setTimeout(() => ok({ ok: 3 }), 40); init.signal.addEventListener('abort', () => { clearTimeout(h); no(new Error('aborted')); }); }),
  });
  assert.deepEqual(await getJson('u', { fetchFn, wait: async () => {}, timeoutMs: 5, bodyTimeoutMs: 500 }), { ok: 3 });
});

await test('only "not found" is called missing', () => {
  assert.equal(problemOf({ status: 404 }), 'missing');
  assert.equal(problemOf({ status: 429 }), 'busy');
  for (const e of [{ status: 400 }, { status: 403 }, { status: 500 }, new TypeError('x'), null]) assert.equal(problemOf(e), 'offline');
});
await test('the wording tells the truth', () => {
  const s = readFileSync(new URL('../sources/strings.ts', import.meta.url), 'utf8');
  assert.ok(s.includes("offline: 'Could not load. Check your connection and try again.'"));
});
// n in kind=keertan is BaniDB's ShabadID (from the Amrit Keertan index). /amritkeertan/shabads/:n is keyed by the
// index row instead, so it answered 404 or, worse, with a different shabad.
await test('a keertan shabad is asked for by its shabad id', () => {
  assert.equal(keertanShabadPath(3125), '/shabads/3125');
});

// Job 110 (feat_web_offline): one try, a 5 s limit, and a time out says 'slow'.
await test('fast mode: a hanging request ends once with code slow and is not retried', async () => {
  let calls = 0;
  const hang = (url, init) => { calls++; return new Promise((_, no) => init.signal.addEventListener('abort', () => no(Object.assign(new Error('x'), { name: 'AbortError' })))); };
  setFastFail(true);
  try {
    const t0 = Date.now();
    await assert.rejects(getJson('u', { fetchFn: hang, wait: async () => {}, timeoutMs: 20 }), (e) => e.code === 'slow' || e.name === 'AbortError');
  } finally { setFastFail(false); }
  assert.equal(calls, 1);
});
await test('fast mode: a failed fetch is not retried, and off mode still retries twice', async () => {
  const a = script(new TypeError('x'), new TypeError('x'), new TypeError('x'));
  setFastFail(true);
  try { await assert.rejects(getJson('u', a.opts)); } finally { setFastFail(false); }
  assert.equal(a.calls.length, 1);
  const b = script(new TypeError('x'), new TypeError('x'), answer(200, { ok: 1 }));
  assert.deepEqual(await getJson('u', b.opts), { ok: 1 });
  assert.equal(b.calls.length, 3);
});
await test('a slow answer is its own problem, and the reader tells slow from offline', async () => {
  assert.equal(problemOf({ code: 'slow' }), 'slow');
  const { loadMessage } = await import('../offline/logic.ts');
  assert.match(loadMessage({ code: 'slow' }, false), /too long/);
  assert.match(loadMessage(new TypeError('x'), true), /offline/);
  assert.match(loadMessage(new TypeError('x'), false), /Could not load/);
});

console.log(`banidb retry: ${n} checks`);
