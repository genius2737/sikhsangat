// Tests for Ask Sangat Saathi in the app (src/ask/logic.ts, app/ask.tsx). Run: npm run test:ask-ai
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as L from './logic.ts';

const require = createRequire(import.meta.url);
const B = require('../../backend/ask.js');
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('the question limit and the language rule match the server', () => {
  assert.equal(L.MAX_QUESTION, B.MAX_QUESTION);
  for (const q of ['What is seva?', 'ਸੇਵਾ ਕੀ ਹੈ?', 'सेवा क्या है?', 'sewa ki hai', '']) assert.equal(L.detectLanguage(q), B.detectLanguage(q), q);
  assert.deepEqual(L.LANGS, B.LANGS);
});

test('questionError: empty and too long', () => {
  assert.equal(L.questionError('   ', L.TEXT.en), L.TEXT.en.empty);
  assert.equal(L.questionError('x'.repeat(L.MAX_QUESTION + 1), L.TEXT.en), L.TEXT.en.tooLong);
  assert.equal(L.questionError('What is seva?', L.TEXT.en), null);
});

const reply = {
  answer: 'Seva is selfless service [1]. A sakhi tells of it [2][9].', language: 'en', noSource: false, note: 'It can be wrong.',
  sources: [
    { n: 1, kind: 'gurbani', label: 'Gurbani (BaniDB)', title: '', ref: 'Sri Guru Granth Sahib Ji, Ang 286', id: '501', cited: true, gurmukhi: 'ਸੇਵਾ ਕਰਤ ਹੋਇ ਨਿਹਕਾਮੀ ॥', source: 'G', ang: 286, shabadId: 77 },
    { n: 2, kind: 'sakhi', label: 'Sakhi (Sangat Saathi)', title: 'The True Bargain', ref: 'Guru Nanak Dev Ji', id: 's1', cited: true },
    { n: 3, kind: 'nonsense', label: 'x', id: 'y' },
  ],
};

test('parseAnswer keeps known kinds and the Gurbani exactly as sent', () => {
  const a = L.parseAnswer(reply);
  assert.equal(a.sources.length, 2);
  assert.equal(a.sources[0].gurmukhi, 'ਸੇਵਾ ਕਰਤ ਹੋਇ ਨਿਹਕਾਮੀ ॥');
  assert.equal(a.language, 'en');
  assert.equal(L.parseAnswer({}), null);
  assert.equal(L.parseAnswer(null), null);
  assert.equal(L.parseAnswer({ answer: 'x', language: 'fr' }).language, 'en');
});

test('splitAnswer: text and tappable citations; a number with no source is left out', () => {
  const a = L.parseAnswer(reply);
  assert.deepEqual(L.splitAnswer(a.answer, a.sources), [{ text: 'Seva is selfless service ' }, { n: 1 }, { text: '. A sakhi tells of it ' }, { n: 2 }, { text: '.' }]);
  assert.deepEqual(L.splitAnswer('No citations here.', a.sources), [{ text: 'No citations here.' }]);
});

test('citationTarget: each kind opens its own screen, and nothing when that screen is off', () => {
  const all = () => true, none = () => false;
  const a = L.parseAnswer(reply);
  assert.deepEqual(L.citationTarget(a.sources[0], all), { pathname: '/sggs', params: { ang: '286' } });
  assert.deepEqual(L.citationTarget({ ...a.sources[0], source: 'D', ang: 12 }, all), { pathname: '/pothi/shabad', params: { id: '77' } });
  assert.deepEqual(L.citationTarget(a.sources[1], all), { pathname: '/sakhi/[id]', params: { id: 's1' } });
  assert.deepEqual(L.citationTarget({ n: 4, kind: 'guru', id: 'g5' }, all), { pathname: '/guru/[id]', params: { id: 'g5' } });
  assert.deepEqual(L.citationTarget({ n: 5, kind: 'vyakhya', id: 'v1', scope: 'bani', baniId: '2' }, all), { pathname: '/vyakhya/topic', params: { key: 'bani:2' } });
  assert.deepEqual(L.citationTarget({ n: 6, kind: 'vyakhya', id: 'v2', scope: 'ang', angFrom: '14', angTo: '93' }, all), { pathname: '/vyakhya/topic', params: { key: 'ang:14-93' } });
  assert.deepEqual(L.citationTarget({ n: 7, kind: 'event', id: 'e1' }, all), { pathname: '/calendar' });
  assert.deepEqual(L.citationTarget({ n: 8, kind: 'bani', id: '2', title: 'Japji Sahib' }, all), { pathname: '/bani/[id]', params: { id: '2', title: 'Japji Sahib' } });
  assert.deepEqual(L.citationTarget({ n: 9, kind: 'granth', id: 'D' }, all), { pathname: '/granths/source', params: { src: 'D' } });
  for (const s of [a.sources[0], a.sources[1], { n: 5, kind: 'vyakhya', scope: 'bani', baniId: '2' }, { n: 9, kind: 'granth', id: 'D' }]) assert.equal(L.citationTarget(s, none), null);
});

test('every screen a citation opens exists in app/', () => {
  const files = { '/sggs': 'sggs.tsx', '/pothi/shabad': 'pothi/shabad.tsx', '/sakhi/[id]': 'sakhi/[id].tsx', '/guru/[id]': 'guru/[id].tsx', '/vyakhya/topic': 'vyakhya/topic.tsx', '/vyakhya': 'vyakhya/index.tsx', '/calendar': 'calendar.tsx', '/bani/[id]': 'bani/[id].tsx', '/granths/source': 'granths/source.tsx' };
  for (const f of Object.values(files)) assert.ok(read(`../../app/${f}`).length > 0, f);
});

test('thumbsDownBody sends the question, the answer and source names only', () => {
  const body = L.thumbsDownBody('What is seva?', L.parseAnswer(reply));
  assert.deepEqual(Object.keys(body).sort(), ['answer', 'question', 'sources']);
  assert.equal(body.sources[0], 'Gurbani (BaniDB) · ਸੇਵਾ ਕਰਤ ਹੋਇ ਨਿਹਕਾਮੀ ॥ · Sri Guru Granth Sahib Ji, Ang 286'.slice(0, 80));
});

test('labels exist in English, Punjabi and Hindi, and the note says it can be wrong', () => {
  const keys = Object.keys(L.TEXT.en).sort();
  for (const l of L.LANGS) assert.deepEqual(Object.keys(L.TEXT[l]).sort(), keys, l);
  for (const l of L.LANGS) assert.equal(L.TEXT[l].wrong, B.TEXT.note[l], `the app's note matches the server's (${l})`);
  assert.match(L.TEXT.en.wrong, /can be wrong/);
});

test('the screen is wired: switch, menu, route, no key in the app', () => {
  const screen = read('../../app/ask.tsx'), more = read('../../app/(tabs)/more.tsx'), layout = read('../../app/_layout.tsx'), content = read('../content.tsx');
  assert.match(screen, /on\('ask_ai'\)/);
  assert.match(screen, /<TextBox/, 'the question box is the app TextBox, so the in-app keyboard works');
  assert.doesNotMatch(screen, /TextInput/);
  assert.match(more, /on\('ask_ai'\) && API_URL/);
  assert.match(layout, /name="ask"/);
  assert.match(content, /feat_ask_ai: 'off'/);
  for (const f of [screen, read('./logic.ts')]) assert.doesNotMatch(f, /ASK_AI_KEY|x-api-key|anthropic\.com/i);
});

console.log(`\n${n} ask tests passed`);
