// The bani reader with an id BaniDB does not have (/bani/999999, /bani/abc). Before: "Could not load. Check your
// connection" and a Retry button that could never work (docs/AUDIT-REPORT.md L6). Now: it says the bani was not found and
// offers Go back. A real connection failure still says so and still offers Retry. Japji Sahib (id 2) still loads.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/reader/notfound.test.mjs (also part of backend npm test).
// No Gurbani is written here: the one answer used is BaniDB's own saved fixture.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../../scripts/test-mocks/register.mjs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const B = await import('../api/banidb.ts');
const { loadMessage, isNotFound } = await import('../offline/logic.ts');

// A fetch that records each address and answers from a list.
const calls = [];
const answer = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
let next = () => answer(500, {});
globalThis.fetch = async (url) => { calls.push(String(url)); return next(String(url)); };

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('an id that cannot be a bani is refused at once, as not found, without asking BaniDB', async () => {
  for (const bad of [NaN, 0, -1, 1.5, Number('abc')]) {
    calls.length = 0;
    const e = await B.getBani(bad).then(() => null, (x) => x);
    assert.ok(e, `getBani(${bad}) fails`);
    assert.equal(isNotFound(e), true, `getBani(${bad}) is not found`);
    assert.equal(calls.length, 0, `getBani(${bad}) asks nothing`);
  }
});

test('BaniDB\'s own 404 (checked live 23 Dec 2026 for /banis/999999) is not found, asked once, not retried', async () => {
  calls.length = 0;
  next = () => answer(404, { error: true, data: { error: 'Bani does not exist or no updates found for specified Bani.' } });
  const e = await B.getBani(999999).then(() => null, (x) => x);
  assert.ok(e);
  assert.equal(isNotFound(e), true);
  assert.equal(calls.length, 1);
  assert.match(calls[0], /\/banis\/999999\?/);
});

test('the message: not found says so and never blames the connection; other failures are as before', () => {
  const nf = loadMessage({ status: 404 }, false);
  assert.match(nf, /not found/i);
  assert.doesNotMatch(nf, /connection|Retry/i);
  assert.equal(loadMessage({ status: 404 }, true), nf, 'offline does not change a not-found answer');
  assert.match(loadMessage(new TypeError('x'), false), /Could not load/);
  assert.match(loadMessage({ status: 500 }, false), /Could not load/);
  assert.match(loadMessage({ code: 'slow' }, false), /too long/);
  for (const e of [new TypeError('x'), { status: 500 }, { status: 429 }, { code: 'slow' }, null, undefined]) assert.equal(isNotFound(e), false);
  assert.equal(isNotFound({ status: 404 }), true);
});

test('Japji Sahib (id 2) still loads: BaniDB\'s saved answer gives its verses', async () => {
  const fx = JSON.parse(read('../../scripts/banidb/fixtures/bani-2-s.json'));
  calls.length = 0;
  next = () => answer(200, fx);
  const v = await B.getBani(2);
  assert.ok(v.length > 0);
  assert.equal(calls.length, 1);
  assert.match(calls[0], /\/banis\/2\?length=s$/);
});

test('the reader swaps Retry for Go back on a not-found answer, and keeps Retry for everything else', () => {
  const src = read('../Reader.tsx');
  assert.match(src, /isNotFound\(/, 'Reader asks whether the failure was not found');
  assert.match(src, /goBack/, 'Reader has a Go back action');
  assert.match(src, /action=\{missing \? L\.back : L\.retry\}/, 'the one action is Go back when not found, else Retry');
  assert.match(src, /canGoBack\(\)/, 'Go back works even when the reader was opened from a link with no history');
  assert.match(src, /lay\.bar\.show && !away && !err \?/, 'no Text size, scroll or Save for a text that did not come: Save put a wrong address in Saved');
});

let failed = 0;
for (const [name, fn] of tests) {
  try { await fn(); console.log('ok  :', name); } catch (e) { failed++; console.log('FAIL:', name, '\n ', e.message); }
}
console.log(`${tests.length - failed} of ${tests.length} bani not-found tests passed`);
if (failed) process.exit(1);
