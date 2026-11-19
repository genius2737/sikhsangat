// Tests for the phone side of Send to TV (src/affirmations/tv.ts): the code a person types, what is sent (a copy of
// the words only) and how answers are reported. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tv/tests/phone.test.mjs
import assert from 'node:assert/strict';
import { cleanTvCode, sendToTv, tvPayload } from '../../src/affirmations/tv.ts';
import { S } from '../../src/affirmations/strings.ts';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };
const list = { id: 'l1', name: 'Morning', items: [{ id: 'm1', text: 'I am ready.' }, { id: 'm2', text: 'I begin gently.' }] };

await test('the TV code: spaces, dashes and small letters are fine; anything else is refused', () => {
  assert.equal(cleanTvCode(' ab3 k9q '), 'AB3K9Q');
  assert.equal(cleanTvCode('AB3-K9Q'), 'AB3K9Q');
  for (const bad of ['', 'AB3K9', 'AB3K9QQ', 'AB3K9O', 'AB3K91', null, 42]) assert.equal(cleanTvCode(bad), '', String(bad));
});

await test('only a copy of the name and the words is sent: no ids, recordings or settings', () => {
  assert.deepEqual(tvPayload(list), { name: 'Morning', lines: ['I am ready.', 'I begin gently.'] });
});

await test('send: POSTs the copy to /api/tv/<code>/lists and reports a new or replaced copy', async () => {
  const calls = [];
  const fake = (answer, status = 201) => async (url, init) => { calls.push({ url, init }); return { ok: status < 300, status, json: async () => answer }; };
  let r = await sendToTv('https://api.example.org', 'ab3k9q', list, fake({ id: 'x', replaced: false, dropped: 0 }));
  assert.deepEqual(r, { ok: true, replaced: false, dropped: 0 });
  assert.equal(calls[0].url, 'https://api.example.org/api/tv/AB3K9Q/lists');
  assert.equal(calls[0].init.method, 'POST');
  assert.deepEqual(JSON.parse(calls[0].init.body), tvPayload(list));
  r = await sendToTv('https://api.example.org', 'AB3K9Q', list, fake({ replaced: true, dropped: 2 }, 200));
  assert.deepEqual(r, { ok: true, replaced: true, dropped: 2 });
  assert.match(S.tvDropped(2), /2 lines were left out/);
});

await test('send: a bad code, no server, a refusal or no internet each give a plain answer', async () => {
  let called = false; const never = async () => { called = true; throw new Error('x'); };
  assert.deepEqual(await sendToTv('https://a.org', 'nope', list, never), { ok: false, why: 'code' });
  assert.deepEqual(await sendToTv('', 'AB3K9Q', list, never), { ok: false, why: 'offline' });
  assert.equal(called, false, 'nothing is sent without a good code and a server');
  assert.deepEqual(await sendToTv('https://a.org', 'AB3K9Q', list, async () => ({ ok: false, status: 429, json: async () => ({ error: 'Too many changes.' }) })), { ok: false, why: 'server', message: 'Too many changes.' });
  assert.deepEqual(await sendToTv('https://a.org', 'AB3K9Q', list, never), { ok: false, why: 'offline' });
});

await test('the Send to TV wording says it is a copy, text only, kept 30 days, and can be deleted', () => {
  assert.match(S.tvAbout, /copy/); assert.match(S.tvAbout, /text only/); assert.match(S.tvAbout, /30 days/); assert.match(S.tvAbout, /never changes this list/); assert.match(S.tvAbout, /delete/);
});

console.log(`\n${n} Send to TV (phone) tests passed`);
