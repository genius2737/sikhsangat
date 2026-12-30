// Punjabi and Sikh Professionals: the words in three languages, the form's own checks, the phone's list of its own entries.
// Run: node src/professionals/logic.test.mjs (part of npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from './logic.ts';

let n = 0; const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const full = { name: 'Harpreet Kaur', profession: 'advocate', city: 'Chandigarh', experience: '8', languages: ['pa'], phone: '+91 98765 43210', registration: 'P/1/15', consent: true };

test('every line has Punjabi and Hindi, each in its own letters', () => {
  for (const [k, v] of Object.entries(L.WORDS)) {
    assert.ok(v.en && /[਀-੿]/.test(v.pa) && /[ऀ-ॿ]/.test(v.hi), k);
    assert.ok(!/[ऀ-ॣ०-ॿ]/.test(v.pa) && !/[਀-੿]/.test(v.hi) && !/—/.test(v.en + v.pa + v.hi), k);
  }
});
test('every word a screen asks for is in the table', () => {
  for (const f of ['index', 'register', 'mine']) {
    const src = read(`app/professionals/${f}.tsx`);
    const used = [...src.matchAll(/\bw\(([^()]*?), lang\)/g), ...src.matchAll(/set(?:Problem|Note|Why)\(([^()]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'([\w-]+)'/g)].map((x) => x[1]));
    assert.ok(used.length > 5, f); for (const k of used) assert.ok(k in L.WORDS, `${f}: ${k}`);
  }
});
test('the form says which thing is wrong', () => {
  assert.equal(L.draftProblem(full), '');
  for (const [k, v, want] of [['name', 'H', 'needAll'], ['profession', '', 'needAll'], ['registration', '', 'needAll'], ['languages', [], 'needAll'], ['experience', '99', 'needExperience'], ['experience', '', 'needExperience'], ['phone', '12', 'needPhone'], ['consent', false, 'needConsent']]) assert.equal(L.draftProblem({ ...full, [k]: v }), want, k);
});
test('Punjabi and Hindi digits count as digits, and one year is one year', () => {
  assert.equal(L.yearsTyped('੧੨'), '12'); assert.equal(L.yearsTyped('१२ साल'), '12'); assert.equal(L.yearsTyped('123'), '12');
  const typed = { ...full, phone: '੯੮੭੬੫ ੪੩੨੧੦' }; assert.equal(L.draftProblem(typed), ''); assert.equal(L.payload(typed).phone, '98765 43210');
  assert.equal(L.w('oneYear', 'en'), 'year of experience'); assert.match(read('app/professionals/index.tsx'), /p\.experience === 1 \? 'oneYear' : 'years'/); assert.match(read('app/professionals/register.tsx'), /yearsTyped\(v\)/);
});
test('every empty box is named, not only that something is missing', () => {
  assert.deepEqual(L.missing(L.emptyDraft()), ['name', 'profession', 'city', 'experience', 'phone', 'registration']); assert.deepEqual(L.missing(full), []);
  assert.deepEqual(L.missing({ ...full, city: ' ', languages: [] }), ['city', 'languages']);
  for (const k of L.missing(L.emptyDraft())) assert.ok(read('app/professionals/register.tsx').includes(`{fill('${k}')}`), k);
});
test('and so does a refusal of the server', () => {
  for (const [s, f, want] of [[429, '', 'later'], [409, 'name', 'already'], [503, '', 'busy'], [400, 'phone', 'needPhone'], [400, 'name', 'needAll'], [500, '', 'sendFailed']]) { assert.equal(L.failKey(s, f), want); assert.ok(want in L.WORDS); }
});
test('my entry: only well-formed keys are kept; an answer the app does not know is "gone"', () => {
  const id = 'pr' + 'a'.repeat(16), key = 'b'.repeat(48);
  assert.deepEqual(L.parseMineEntries([{ id, key, name: 'H' }, { id, key: 'x' }, null, 'a']), [{ id, key, name: 'H' }]); assert.deepEqual(L.parseMineEntries('x'), []);
  const [it, bad] = L.parseMineReply({ items: [{ id, state: 'public', entry: { id, ...full, experience: 8 } }, { id: 'x', state: 'odd' }] });
  assert.equal(it.state, 'public'); assert.equal(bad.state, 'gone'); assert.ok(!bad.entry);
  const d = L.draftOf(it.entry); assert.equal(d.consent, false); assert.equal(L.draftProblem({ ...d, consent: true }), ''); assert.equal(d.registration, 'P/1/15');
});
test('the key stays on the phone and in requests to our own server', () => {
  for (const f of ['index', 'register', 'mine']) assert.ok(!/Linking|window\.open|Alert\.alert|\bTextInput\b/.test(read(`app/professionals/${f}.tsx`)), f);
  assert.match(read('src/professionals/mine.ts'), /AsyncStorage\.setItem\(KEY/); assert.match(read('src/page/areas/kirat.ts'), /professionalsMine/); assert.match(read('routes/professionals/mine.tsx'), /m\.professionalsMine/);
});
test('nobody is sent to Send feedback while it is off', () => {
  for (const k of ['mineKeyOnly', 'keyLostOnly']) assert.ok(!/Send feedback/.test(L.w(k, 'en')) && L.w(k, 'pa') !== L.w(k, 'en') && L.w(k, 'hi') !== L.w(k, 'en'), k);
  assert.match(read('app/professionals/mine.tsx'), /on\('feedback'\) \? 'mineKey' : 'mineKeyOnly'/); assert.match(read('app/professionals/register.tsx'), /on\('feedback'\) \? 'keyLost' : 'keyLostOnly'/);
});
console.log(`\n${n} professionals tests passed`);
