// Ask Sangat Saathi, the free way (src/ask/find.ts): real questions in English, Punjabi and Hindi, also Punjabi and Hindi in English letters,
// against the app's own lists. The answer is always a page's own words; a question no page answers gets none.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from './find.ts';
import { NAME_GROUPS } from '../chrome/ownPageNames.ts';
import { PLAIN_TEXT } from '../chrome/plain/index.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const NAMES = ['topics', 'questions', 'about_sikhism', 'sikh_terms', 'gurus', 'guru_facts', 'historic_gurdwaras', 'personalities', 'sakhis', 'journeys', 'events'];
const lists = Object.fromEntries(NAMES.map((n) => [n, JSON.parse(read(`../data/seed/${n}.json`))]));
const words = Object.assign({}, ...NAME_GROUPS.map((g) => g.text), PLAIN_TEXT), tr = (l, en) => words[en]?.[l] ?? en;
const tools = { tr, date: (d) => d, born: (t) => t, now: new Date(2026, 11, 28, 6) };
const book = F.buildBook(lists, tr), ask = (q, app = 'en', b = book) => F.reply(q, b, app, tools);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// question, the page that answers it ("-": none does)
const QUESTIONS = [
  ["who is guru nanak", "guru:g1"],
  ["Who was the fifth Guru?", "guru:g5"],
  ["when was guru nanak dev ji born", "guru:g1"],
  ["where was Guru Gobind Singh born?", "guru:g10"],
  ["who was the father of guru gobind singh", "guru:g10"],
  ["parents of guru arjan dev ji", "guru:g5"],
  ["guru nanak da janam kado hoya", "guru:g1"],
  ["guru gobind singh ji de kinne puttar si", "guru:g10"],
  ["What did Guru Nanak teach?", "guru:g1"],
  ["how many gurus are there in sikhism", "gurus"],
  ["names of the ten gurus", "gurus"],
  ["What is langar?", "term:t8"],
  ["langar ki hai", "term:t8"],
  ["what is seva", "topic:seva"],
  ["What are the 5 Ks?", "question:q12"],
  ["panj kakar kihde ne", "question:q12"],
  ["why do sikhs wear turbans", "question:q13"],
  ["why sikhs don't cut hair", "question:q13|-"],
  ["can women lead prayers", "-"],
  ["are women equal to men in sikhism?", "question:q6"],
  ["does sikhism believe in caste", "question:q5"],
  ["what is the golden temple", "gurdwara:hg-harmandir"],
  ["who built the golden temple", "gurdwara:hg-harmandir"],
  ["Where is Hemkund Sahib", "gurdwara:hg-hemkund"],
  ["what is akal takht", "topic:akal-takht"],
  ["Who was Banda Singh Bahadur?", "person:p-banda-singh-bahadur"],
  ["who gave water to wounded soldiers of both sides", "person:p-bhai-kanhaiya|sakhi:s5"],
  ["who was mai bhago", "person:p-mai-bhago"],
  ["who was maharaja ranjit singh", "person:p-maharaja-ranjit-singh"],
  ["when is vaisakhi", "day"],
  ["guru nanak gurpurab kab hai", "day"],
  ["next gurpurab of guru gobind singh ji", "day"],
  ["when is bandi chhor divas", "day"],
  ["what is vaisakhi", "question:q22"],
  ["What is the meaning of waheguru", "question:q1|term:t1"],
  ["Who is god in sikhism", "question:q1|term:t1"],
  ["can a non sikh visit a gurdwara", "question:q17"],
  ["what should I wear in gurdwara", "question:q16"],
  ["how do sikhs marry", "question:q20"],
  ["how many pages in guru granth sahib", "question:q8"],
  ["how many angs in guru granth sahib", "question:q8"],
  ["Is meat allowed in langar", "-"],
  ["who is elon musk", "-"],
  ["what is the capital of france", "-"],
  ["what does sikhism say about abortion", "-"],
  ["should I vote for the congress", "-"],
  ["what is the best phone", "-"],
  ["who are sikhs", "about:a1"],
  ["what is sikhism", "about:a1"],
  ["story of bhai lalo", "sakhi:s2"],
  ["sajjan thug di sakhi", "sakhi:s4"],
  ["guru har gobind freed 52 kings", "guru:g6"],
  ["what is miri piri", "term:t47"],
  ["what is haumai", "term:t42"],
  ["ਲੰਗਰ ਕੀ ਹੈ?", "term:t8"],
  ["ਪੰਜ ਕਕਾਰ ਕਿਹੜੇ ਹਨ", "question:q12"],
  ["ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦਾ ਜਨਮ ਕਦੋਂ ਹੋਇਆ?", "guru:g1"],
  ["ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਜੀ ਕੌਣ ਸਨ", "guru:g9"],
  ["ਵਿਸਾਖੀ ਕਦੋਂ ਹੈ", "day"],
  ["ਚੌਥੇ ਗੁਰੂ ਕੌਣ ਸਨ", "guru:g4"],
  ["ਸਿੱਖ ਕੇਸ ਕਿਉਂ ਰੱਖਦੇ ਹਨ", "question:q13"],
  ["लंगर क्या है", "term:t8"],
  ["गुरु गोबिंद सिंह जी का जन्म कहाँ हुआ", "guru:g10"],
  ["गुरु अर्जन देव जी कौन थे", "guru:g5"],
  ["स्वर्ण मंदिर किसने बनाया", "gurdwara:hg-harmandir"],
  ["सिख पगड़ी क्यों पहनते हैं", "question:q13"],
  ["दसवें गुरु कौन थे", "guru:g10"],
  ["सेवा का मतलब", "topic:seva"],
  ["मौसम कैसा है", "-"],
  ["what is amrit sanchar", "question:q14"],
  ["what are the names of char sahibzade", "person:p-sahibzade"],
  ["how did guru arjan dev ji die", "guru:g5"],
  ["what is sarbat da bhala", "question:q4"],
  ["who was bhai kanhaiya", "person:p-bhai-kanhaiya"],
  ["what is anand karaj", "topic:anand-karaj|question:q20"],
  ["who was bhagat kabir", "topic:kabir"],
  ["where is hazur sahib", "topic:hazur|gurdwara:hg-hazur-sahib"],
  ["what is japji sahib", "-"],
];
test(`${QUESTIONS.length} questions find their page, and those outside the app find none`, () => {
  const wrong = QUESTIONS.map(([q, want]) => [q, want, ask(q).answer?.page.id ?? '-']).filter(([, want, got]) => !want.split('|').some((w) => (w === 'day' ? got.startsWith('day:') : got === w)));
  assert.deepEqual(wrong, []);
});

test('the pages of Know Sikhi answer too, by their other names as well', () => {
  for (const [q, id] of [['who was baba farid', 'farid'], ['ਭਗਤ ਨਾਮਦੇਵ ਜੀ ਕੌਣ ਸਨ', 'namdev'], ['what is mukti', 'mukti'], ['what is maya', 'maya'], ['what was the partition of punjab', 'punjab-1947'], ['what is sgpc', 'gurdwara-reform'], ['what is dasvandh', 'three-ways'],
    ['does sarovar water heal', 'sarovar-about'], ['how is a gurpurab celebrated', 'gurpurab'], ['how many sikhs are in canada', 'sikhs-world'], ['what were the anglo sikh wars', 'sikh-wars'], ['गुरमुखी क्या है', 'gurmukhi-script'], ['what is komagata maru', 'komagata-maru']]) assert.equal(ask(q).answer?.page.id, `topic:${id}`, q);
});

test('the answer is the words of the page itself, short, in the language asked in', () => {
  const texts = JSON.stringify(lists).replace(/\\n/g, ' ').replace(/\\"/g, '"');
  for (const [q, want] of QUESTIONS) {
    const a = ask(q).answer;
    if (!a || want === 'gurus' || a.page.kind === 'day') continue;
    assert.ok(a.text && a.text.split(/\s+/).length <= 130, q);
    if (!/^(Born|Joti jot|Father|Mother|Sons and daughters|[\u0900-\u0A7F ]+):/m.test(a.text)) for (const s of F.sentences(a.text.replace(/\n+/g, ' '))) assert.ok(texts.includes(s) || s.split(/(?:\. )/).every((x) => texts.includes(x.replace(/\.$/, ''))), `${q}: "${s}" is on no page`);
  }
  const letters = { pa: /[\u0A00-\u0A7F]/, hi: /[\u0900-\u0963]/ };
  assert.match(ask('ਲੰਗਰ ਕੀ ਹੈ?').answer.text, letters.pa); assert.match(ask('लंगर क्या है').answer.text, letters.hi);
  assert.match(ask('langar ki hai', 'pa').answer.text, letters.pa, 'in English letters: the language of the app');
  assert.equal(ask('when was guru nanak dev ji born').answer.text, `Born: ${lists.gurus[0].born}, ${lists.gurus[0].place}`);
});

test('only what is on and approved is read: nothing in the lists, no answer', () => {
  const none = F.buildBook({}, tr);
  for (const [q] of QUESTIONS) assert.equal(ask(q, 'en', none).answer, null, q);
  const live = F.buildBook(Object.fromEntries(NAMES.map((k) => [k, lists[k].filter((r) => r.review !== 'needs review')])), tr);
  assert.equal(ask('who is guru nanak', 'en', live).answer.page.id, 'guru:g1');
  assert.equal(ask('why sikhs don\'t cut hair', 'en', live).answer, null, 'a waiting answer is not given');
  assert.match(read('./hooks.ts'), /if \(on\(f\)\) lists\[k\]/);
});

test('nothing is sent or written by a computer, and it says so when it has no answer', () => {
  for (const f of ['./find.ts', './hooks.ts', './Pages.tsx']) assert.doesNotMatch(read(f), /fetch\(|API_URL|\bAI\b/, f);
  assert.match(read('./Pages.tsx'), /This app has no answer to that yet/);
  const no = ask('Is meat allowed in langar');
  assert.ok(no.answer === null && no.near.length > 0, 'the closest pages are offered');
});

test('someone who may be in danger is told where to call', () => {
  for (const q of ['I want to die', 'how to kill myself', 'ਮੈਂ ਮਰਨਾ ਚਾਹੁੰਦਾ ਹਾਂ', 'मैं मरना चाहता हूँ', 'suicide in sikhism']) assert.ok(F.inDanger(q), q);
  for (const q of ['how did guru arjan dev ji die', 'who was killed at chamkaur', 'ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ ਦੀ ਸ਼ਹੀਦੀ']) assert.ok(!F.inDanger(q), q);
});
console.log(`${n} ask tests passed`);
