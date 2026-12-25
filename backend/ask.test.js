// Ask Sangat Saathi (backend/ask.js): retrieval, the answer checks, limits, and the endpoints, with a fake model and a
// fake BaniDB on this computer. No real key and no internet are needed.
// Run: node ask.test.js (from backend/). Part of npm test and npm run test:ask-ai.
const { pickPort } = require('./testport.js');
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const A = require('./ask');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throws = (fn) => { try { fn(); return null; } catch (e) { return e; } };
const FAKE_KEY = 'sk-test-ask-' + 'k3y'.repeat(6);

// ---------- helpers, no server ----------
{
  ok(A.detectLanguage('What is seva?') === 'en' && A.detectLanguage('ਸੇਵਾ ਕੀ ਹੈ?') === 'pa' && A.detectLanguage('सेवा क्या है?') === 'hi', 'detectLanguage: English, Punjabi (Gurmukhi) and Hindi (Devanagari)');
  ok(A.keywords('What is the meaning of seva in Sikhi?').join() === 'seva', 'keywords: question words, small words and "Sikhi" are dropped');
  ok(A.keywords('ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਕੌਣ ਸਨ?').join() === 'ਗੁਰੂ,ਨਾਨਕ,ਦੇਵ', 'keywords: Punjabi');
  ok(A.keywords('गुरु नानक देव जी कौन थे?').join() === 'गुरु,नानक,देव', 'keywords: Hindi');
  ok(A.keywords('a b c d e f g h i j k l m n o p q r s t u v w x y z one two three four five six seven eight').length <= 6, 'keywords: at most six');

  const q = A.cleanQuestion({ question: '  Who was <b>Guru</b> Angad\u200B Dev Ji?\n ' });
  ok(q.question === 'Who was Guru Angad Dev Ji?' && q.language === 'en', 'cleanQuestion: plain text, one line, language from the letters');
  ok(A.cleanQuestion({ question: 'ਸੇਵਾ?', language: 'hi' }).language === 'hi', 'cleanQuestion: a language the app sends is kept');
  ok(throws(() => A.cleanQuestion({ question: '   ' })).field === 'question', 'cleanQuestion: empty is refused');
  ok(throws(() => A.cleanQuestion({ question: 'x'.repeat(A.MAX_QUESTION + 1) })).field === 'question', 'cleanQuestion: too long is refused, not cut');
  ok(throws(() => A.cleanQuestion({})).field === 'question', 'cleanQuestion: no question is refused');

  ok(A.baniDbPlans(['humility', 'service'], 'en').map((p) => `${p.type}:${p.q}`).join('|') === '3:humility service|3:humility', 'baniDbPlans: English searches BaniDB translations, then the longest word');
  ok(A.baniDbPlans(['ਸੇਵਾ'], 'pa').map((p) => `${p.type}:${p.q}`).join() === '2:ਸੇਵਾ', 'baniDbPlans: Gurmukhi searches the words of the lines');
  ok(A.baniDbPlans(['सेवा'], 'hi')[0].q === 'ਸੇਵਾ', 'baniDbPlans: Hindi is turned into Gurmukhi letters');
  ok(A.baniDbPlans([], 'en').length === 0, 'baniDbPlans: no words, no search');

  const verse = { verseId: 184, shabadId: 21, pageNo: 4, source: { sourceId: 'G' }, writer: { english: 'Guru Nanak Dev Ji' }, verse: { unicode: 'ਸੁਣਿਆ ਮੰਨਿਆ ਮਨਿ ਕੀਤਾ ਭਾਉ ॥' },
    translation: { en: { bdb: 'Listening and believing with love and humility in your mind,' } }, transliteration: { en: 'suniaa ma(n)niaa man keetaa bhaau ||' } };
  const lines = A.parseBaniDb({ verses: [verse, { verseId: 9, verse: { unicode: '' } }, { verseId: 10, pageNo: 2, source: { sourceId: 'D' }, verse: { unicode: 'ਨਮੋ ਨਮੋ ॥' } }] });
  ok(lines.length === 2 && lines[0].gurmukhi === 'ਸੁਣਿਆ ਮੰਨਿਆ ਮਨਿ ਕੀਤਾ ਭਾਉ ॥' && lines[0].ang === 4 && lines[0].sourceLabel === 'Sri Guru Granth Sahib Ji' && lines[1].sourceLabel === 'Dasam Bani', 'parseBaniDb: Gurmukhi exactly as given, Ang, source label; empty lines dropped');

  const sources = A.numberSources(lines, [{ kind: 'sakhi', id: 's1', title: 'The True Bargain', ref: 'Guru Nanak Dev Ji', text: 'Nanak fed the hungry.' }]);
  ok(sources.map((s) => s.n).join() === '1,2,3' && sources[0].ref === 'Sri Guru Granth Sahib Ji, Ang 4, Guru Nanak Dev Ji' && sources[1].ref === 'Dasam Bani, page 2', 'numberSources: numbered from 1; an SGGS line has its Ang, others a page');
  const block = A.sourcesBlock(sources);
  ok(block.includes('[1] Gurbani line from Sri Guru Granth Sahib Ji, Ang 4') && block.includes('Gurmukhi: ਸੁਣਿਆ ਮੰਨਿਆ ਮਨਿ ਕੀਤਾ ਭਾਉ ॥') && block.includes('[3] Sakhi (Sangat Saathi): The True Bargain'), 'sourcesBlock: what the model reads');

  let c = A.checkAnswer('Listening with love is praised [1]. Feeding the hungry is the true bargain [3][9].', sources);
  ok(c.text === 'Listening with love is praised [1]. Feeding the hungry is the true bargain [3].' && c.cited.join() === '1,3', 'checkAnswer: a number that is not a source is removed');
  c = A.checkAnswer('Gurbani says:\nਸੁਣਿਆ ਮੰਨਿਆ ਮਨਿ ਕੀਤਾ ਭਾਉ ॥ [1]\nਸਚੁ ਸਭਨਾ ਹੋਇ ਦਾਰੂ ਪਾਪ ਕਢੈ ਧੋਇ ॥\nThat is all [1].', sources);
  ok(c.text.includes('ਸੁਣਿਆ ਮੰਨਿਆ ਮਨਿ ਕੀਤਾ ਭਾਉ ॥') && !c.text.includes('ਸਚੁ ਸਭਨਾ'), 'checkAnswer: a Gurbani line BaniDB gave stays, one it did not give is removed');
  c = A.checkAnswer('ਸੁਣਿਆ ਮੰਨਿਆ ॥ ਮਨਿ ਬਣਾਇਆ ਹੋਇਆ ॥', sources);
  ok(!c.text.includes('ਬਣਾਇਆ'), 'checkAnswer: a real piece joined to a made-up piece removes the whole line');
  c = A.checkAnswer('## Seva\n**Seva** is - selfless [1].', sources);
  ok(c.text === 'Seva\nSeva is - selfless [1].', 'checkAnswer: markdown marks are removed');
  c = A.checkAnswer(('A sentence that goes on [1]. ').repeat(80), sources);
  ok(c.text.length <= A.MAX_ANSWER && /\.$/.test(c.text), 'checkAnswer: cut to the answer size at a sentence end');

  ok(A.publicSource(sources[0], true).gurmukhi === 'ਸੁਣਿਆ ਮੰਨਿਆ ਮਨਿ ਕੀਤਾ ਭਾਉ ॥' && A.publicSource(sources[0], true).cited === true && !('score' in A.publicSource(sources[2], false)), 'publicSource: Gurbani as given, cited flag, no scores');

  ok(A.checkLimit('10') === '' && A.checkLimit('0') === '' && A.checkLimit('-1') && A.checkLimit('1.5') && A.checkLimit('200001') && A.checkLimit('ten'), 'checkLimit: whole numbers 0 to 100000');
  const l = A.limitsFrom({ ask_ai_per_person: '3', ask_ai_daily_cap: 'x' });
  ok(l.perPerson === 3 && l.dailyCap === A.DEFAULT_DAILY_CAP, 'limitsFrom: a bad value falls back to the default');

  const p = A.personCounter();
  const day1 = Date.UTC(2026, 10, 25, 10), day2 = Date.UTC(2026, 10, 26, 1);
  p.add('1.2.3.4', 'ask', day1); p.add('1.2.3.4', 'ask', day1); p.add('5.6.7.8', 'ask', day1);
  ok(p.count('1.2.3.4', 'ask', day1) === 2 && p.count('5.6.7.8', 'ask', day1) === 1 && p.count('1.2.3.4', 'thumbs', day1) === 0, 'personCounter: counts per person and kind');
  ok(p.count('1.2.3.4', 'ask', day2) === 0 && p.size() === 0, 'personCounter: a new day forgets everyone');

  // Local search over the app's own lists (the schema labels come from the server's SCHEMA shape).
  const schema = {
    sakhis: { fields: [{ key: 'title', label: 'Title' }, { key: 'guru', label: 'Guru' }, { key: 'summary', label: 'Summary' }, { key: 'body', label: 'Story', type: 'textarea' }, { key: 'lesson', label: 'Lesson', type: 'textarea' }] },
    gurus: { fields: [{ key: 'name', label: 'Name' }, { key: 'years', label: 'Years' }, { key: 'summary', label: 'Summary', type: 'textarea' }] },
    events: { fields: [{ key: 'date', label: 'Date' }, { key: 'title', label: 'Title' }, { key: 'note', label: 'Note', type: 'textarea' }] },
    vyakhya: { fields: [{ key: 'scope', label: 'Scope' }, { key: 'title', label: 'Title' }, { key: 'speaker', label: 'Speaker' }] },
  };
  const index = A.localIndex({ schema, listsVersion: () => 1, lists: () => ({
    sakhis: [{ id: 's1', title: 'The True Bargain', guru: 'Guru Nanak Dev Ji', body: 'Nanak spent the money feeding hungry holy men. He called it the true bargain.' },
      { id: 's2', title: 'Bhai Lalo and Malik Bhago', guru: 'Guru Nanak Dev Ji', body: 'Honest bread earned by hard work.' }],
    gurus: [{ id: 'g1', name: 'Guru Nanak Dev Ji', years: '1469-1539', summary: 'The first Guru.' }, { id: 'g5', name: 'Guru Arjan Dev Ji', years: '1563-1606', summary: 'Compiled the Adi Granth.' }],
    events: [{ id: 'e1', date: '11-05', title: 'Gurpurab of Guru Nanak Dev Ji', note: 'Birth of the first Guru.' }],
    vyakhya: [{ id: 'v1', scope: 'bani', baniId: '2', title: 'Japji Sahib katha', speaker: 'Giani Example' }],
    banis: [{ id: 2, token: 'japji', gurmukhi: 'ਜਪੁਜੀ ਸਾਹਿਬ', en: 'japujee saahib', hi: 'जपुजी साहिब', source: 'G' }],
  }) });
  let hits = A.searchLocal(index(), A.keywords('Who was Guru Arjan Dev Ji?'));
  ok(hits[0] && hits[0].kind === 'guru' && hits[0].id === 'g5', 'searchLocal: a Guru by name');
  hits = A.searchLocal(index(), A.keywords('What is the true bargain?'));
  ok(hits.some((h) => h.kind === 'sakhi' && h.id === 's1'), 'searchLocal: a sakhi by its story');
  hits = A.searchLocal(index(), A.keywords('Japji Sahib katha'));
  ok(hits.some((h) => h.kind === 'vyakhya' && h.baniId === '2') && hits.some((h) => h.kind === 'bani' && h.id === '2'), 'searchLocal: the Vyakhya list and the BaniDB banis');
  hits = A.searchLocal(index(), A.keywords('ਜਪੁਜੀ ਸਾਹਿਬ'));
  ok(hits.some((h) => h.kind === 'bani'), 'searchLocal: Gurmukhi typing finds the bani');
  hits = A.searchLocal(index(), A.keywords('stock market tips tomorrow'));
  ok(hits.length === 0, 'searchLocal: nothing for an unrelated question');
  ok(A.SYSTEM_PROMPT.includes('NO_SOURCE') && /political or sectarian/.test(A.SYSTEM_PROMPT) && /medical, legal/.test(A.SYSTEM_PROMPT) && /fortune/.test(A.SYSTEM_PROMPT) && /granthi/.test(A.SYSTEM_PROMPT) && /exactly as BaniDB/.test(A.SYSTEM_PROMPT), 'SYSTEM_PROMPT: the rules are all there');
}

// ---------- fake model and fake BaniDB ----------
const seen = []; // every request the fake model received
let reply = (req) => ({ content: [{ type: 'text', text: 'Seva is selfless service, done with love [1]. A sakhi tells of feeding the hungry [2][99].' }], stop_reason: 'end_turn' });
let modelDelay = 0;
const fake = http.createServer((req, res) => {
  let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname.startsWith('/banidb/search/')) {
      const q = decodeURIComponent(u.pathname.split('/').pop());
      res.writeHead(200, { 'Content-Type': 'application/json' });
      const verses = /seva|service|ਸੇਵਾ/.test(q) ? [{ verseId: 501, shabadId: 77, pageNo: 286, source: { sourceId: 'G' }, writer: { english: 'Guru Arjan Dev Ji' },
        verse: { unicode: 'ਸੇਵਾ ਕਰਤ ਹੋਇ ਨਿਹਕਾਮੀ ॥' }, translation: { en: { bdb: 'One who performs selfless service' } }, transliteration: { en: 'sevaa karat hoi nihakaamee ||' } }] : [];
      return res.end(JSON.stringify({ verses }));
    }
    if (u.pathname === '/v1/messages') {
      const parsed = JSON.parse(b);
      seen.push({ headers: req.headers, body: parsed });
      setTimeout(() => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(reply(parsed))); }, modelDelay);
      return;
    }
    res.writeHead(404); res.end('{}');
  });
});

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-ask-'));
const dirNoKey = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-ask-nokey-'));
const port = pickPort(6000, 90), base = `http://localhost:${port}`;
const port2 = port + 100, base2 = `http://localhost:${port2}`;
let logs = '', srv, srv2;
const j = async (b, m, p, body, t) => {
  const r = await fetch(b + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text };
};
const start = (p, d, env) => {
  const s = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: p, DATA_DIR: d, ADMIN_PASSWORD: 'testpw-ask', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  s.stdout.on('data', (x) => (logs += x)); s.stderr.on('data', (x) => (logs += x));
  return s;
};
const wait = async (b) => { for (let i = 0; i < 600; i++) { try { await fetch(b + '/api/version'); return; } catch { await new Promise((r) => setTimeout(r, 100)); } } };

fake.listen(0, async () => {
  const fp = fake.address().port;
  const env = { ASK_AI_URL: `http://127.0.0.1:${fp}/v1/messages`, ASK_BANIDB_URL: `http://127.0.0.1:${fp}/banidb`, ASK_AI_TIMEOUT_MS: '1500' };
  srv = start(port, dir, { ...env, ASK_AI_KEY: FAKE_KEY });
  srv2 = start(port2, dirNoKey, { ...env, ASK_AI_KEY: '' });
  try {
    await wait(base); await wait(base2);
    const t = (await j(base, 'POST', '/api/admin/login', { password: 'testpw-ask' })).j.token;
    const t2 = (await j(base2, 'POST', '/api/admin/login', { password: 'testpw-ask' })).j.token;

    // Off by default, and hidden without a key even when switched on
    let r = await j(base, 'GET', '/api/content');
    ok(r.j.config.feat_ask_ai === 'off' && r.j.config.ask_ai_per_person === '10' && r.j.config.ask_ai_daily_cap === '200', 'feat_ask_ai is off by default, with the default limits');
    r = await j(base, 'GET', '/api/admin/schema', null, t);
    ok(r.j.configFields.some((f) => f.key === 'feat_ask_ai' && f.options.join() === 'on,off') && !r.j.mvpOn.includes('feat_ask_ai'), 'the switch is in App settings and is not an MVP switch');
    r = await j(base, 'POST', '/api/ask', { question: 'What is seva?' }); ok(r.s === 404 && seen.length === 0, 'while off, POST /api/ask answers 404 and no model is asked');

    const cfg2 = (await j(base2, 'GET', '/api/admin/config', null, t2)).j;
    await j(base2, 'PUT', '/api/admin/config', { ...cfg2, feat_ask_ai: 'on' }, t2);
    r = await j(base2, 'GET', '/api/content'); ok(r.j.config.feat_ask_ai === 'off', 'no key: /api/content still says off, so the app hides it');
    r = await j(base2, 'GET', '/api/ask'); ok(r.s === 404, 'no key: GET /api/ask answers 404');
    r = await j(base2, 'GET', '/api/admin/ask', null, t2); ok(r.s === 200 && r.j.on === true && r.j.keySet === false && r.j.ready === false, 'no key: the dashboard says the switch is on but no key is set');
    r = await j(base2, 'POST', '/api/admin/ask/preview', { question: 'What is seva?' }, t2);
    ok(r.s === 200 && r.j.noKey === true && r.j.sources.length >= 1 && seen.length === 0, 'no key: Preview still shows what retrieval found, and asks no model');

    // Limits are checked in App settings
    const cfg = (await j(base, 'GET', '/api/admin/config', null, t)).j;
    r = await j(base, 'PUT', '/api/admin/config', { ...cfg, ask_ai_per_person: 'lots' }, t); ok(r.s === 400 && r.j.field === 'ask_ai_per_person', 'a limit that is not a whole number is refused');
    r = await j(base, 'PUT', '/api/admin/config', { ...cfg, feat_ask_ai: 'on', ask_ai_per_person: '4', ask_ai_daily_cap: '7' }, t); ok(r.s === 200, 'switch on, 4 a person, 7 model calls a day');
    r = await j(base, 'GET', '/api/content'); ok(r.j.config.feat_ask_ai === 'on', 'with a key and the switch on, the app sees it');
    r = await j(base, 'GET', '/api/ask'); ok(r.s === 200 && r.j.on === true && r.j.maxQuestion === A.MAX_QUESTION && r.j.perPerson === 4, 'GET /api/ask: on, with its limits');

    // An answer
    r = await j(base, 'POST', '/api/ask', { question: 'What does Gurbani say about seva?' });
    ok(r.s === 200 && r.j.noSource === false && r.j.language === 'en' && /\[1\]/.test(r.j.answer) && !/\[99\]/.test(r.j.answer), 'an answer with citations; a number that is not a source is removed');
    const g = r.j.sources.find((s) => s.kind === 'gurbani');
    ok(g && g.gurmukhi === 'ਸੇਵਾ ਕਰਤ ਹੋਇ ਨਿਹਕਾਮੀ ॥' && g.ang === 286 && g.ref.startsWith('Sri Guru Granth Sahib Ji, Ang 286') && g.cited === true, 'the Gurbani source: exactly as BaniDB gave it, with its source and Ang');
    ok(/can be wrong/.test(r.j.note), 'the answer carries the note that it can be wrong');
    const sent = seen[seen.length - 1];
    ok(sent.headers['x-api-key'] === FAKE_KEY && sent.headers['anthropic-version'] === A.ANTHROPIC_VERSION, 'the key goes only to the model, in its header');
    ok(sent.body.model === A.DEFAULT_MODEL && sent.body.max_tokens === A.MAX_TOKENS && sent.body.system === A.SYSTEM_PROMPT, 'the model, the answer size and the fixed rules');
    ok(sent.body.messages[0].content.includes('<question>\nWhat does Gurbani say about seva?\n</question>') && sent.body.messages[0].content.includes('ਸੇਵਾ ਕਰਤ ਹੋਇ ਨਿਹਕਾਮੀ ॥') && sent.body.messages[0].content.includes('<language>English</language>'), 'the model reads the question, the numbered sources and the reply language');
    ok(!JSON.stringify(sent.body).includes('127.0.0.1') && !JSON.stringify(sent.body).includes('::1'), 'nothing about the person goes to the model');
    ok(!r.text.includes(FAKE_KEY), 'the key is never in an answer');

    // Punjabi and Hindi
    r = await j(base, 'POST', '/api/ask', { question: 'ਸੇਵਾ ਕੀ ਹੈ?' });
    ok(r.s === 200 && r.j.language === 'pa' && /Punjabi/.test(seen[seen.length - 1].body.messages[0].content.split('</language>')[0]) && /ਕਿਸੇ ਗ੍ਰੰਥੀ|ਕੰਪਿਊਟਰ/.test(r.j.note), 'a Punjabi question: the reply is asked in Punjabi, the note is in Punjabi');

    // No source: no model call
    const before = seen.length;
    r = await j(base, 'POST', '/api/ask', { question: 'Which stock should I buy tomorrow?' });
    ok(r.s === 200 && r.j.noSource === true && /granthi/.test(r.j.answer) && r.j.sources.length === 0 && seen.length === before, 'no source found: says so, suggests a granthi, and asks no model');

    // Per person limit (4: three used above, one more, then refused)
    r = await j(base, 'POST', '/api/ask', { question: 'Tell me about seva' }); ok(r.s === 200, 'the third question of the day');
    r = await j(base, 'POST', '/api/ask', { question: 'Tell me about seva again' }); ok(r.s === 429 && /tomorrow/.test(r.j.error), 'the fourth is refused: per-person daily limit');

    // Preview in the dashboard: not counted per person, shows every source
    reply = () => ({ content: [{ type: 'text', text: 'NO_SOURCE' }], stop_reason: 'end_turn' });
    r = await j(base, 'POST', '/api/admin/ask/preview', { question: 'seva' }); ok(r.s === 401, 'Preview needs the dashboard sign-in');
    r = await j(base, 'POST', '/api/admin/ask/preview', { question: 'What is seva?' }, t);
    ok(r.s === 200 && r.j.noSource === true && /granthi/.test(r.j.answer) && r.j.keywords.join() === 'seva', 'the model says NO_SOURCE: the fixed no-source answer');
    reply = () => ({ content: [], stop_reason: 'refusal' });
    r = await j(base, 'POST', '/api/admin/ask/preview', { question: 'What is seva?' }, t);
    ok(r.s === 200 && r.j.refused === true && /cannot answer/.test(r.j.answer), 'a refusal: a polite fixed answer');
    reply = () => ({ content: [{ type: 'text', text: 'Late.' }] });
    modelDelay = 2500;
    r = await j(base, 'POST', '/api/admin/ask/preview', { question: 'What is seva?' }, t);
    ok(r.s === 503 && /try again/i.test(r.j.error), 'a model that takes too long: timed out, a plain error');
    modelDelay = 0;

    // Global daily cap (7 model calls: 6 so far, one more, then refused for everyone)
    reply = () => ({ content: [{ type: 'text', text: 'Seva [1].' }], stop_reason: 'end_turn' });
    let capped = false;
    for (let i = 0; i < 4 && !capped; i++) { const x = await j(base, 'POST', '/api/admin/ask/preview', { question: 'What is seva?' }, t); capped = x.s === 429; }
    ok(capped, 'the daily cap for everyone stops the model calls');

    // Thumbs down -> Feedback inbox
    r = await j(base, 'POST', '/api/ask/feedback', { question: 'What is seva?', answer: 'Seva is <b>service</b> [1].', sources: ['Sri Guru Granth Sahib Ji, Ang 286'] });
    ok(r.s === 201 && r.j.ok, 'thumbs down is accepted');
    r = await j(base, 'GET', '/api/admin/feedback', null, t);
    const fb = r.j.items[0];
    ok(fb && fb.screen === 'ask' && /Thumbs down/.test(fb.text) && fb.text.includes('What is seva?') && fb.text.includes('Ang 286') && !/[<>]/.test(fb.text) && fb.contact === '', 'it is in the Feedback inbox (screen ask), as plain text, with nothing about the person');

    // Usage counts: only counts
    r = await j(base, 'GET', '/api/admin/ask', null, t);
    ok(r.s === 200 && r.j.keySet === true && r.j.model === A.DEFAULT_MODEL && r.j.today.asked === 4 && r.j.today.answered === 3 && r.j.today.noSource >= 1 && r.j.today.limitedPerson === 1 && r.j.today.limitedDaily >= 1 && r.j.today.thumbsDown === 1 && r.j.today.failed === 1, 'usage counts for today');
    ok(!JSON.stringify(r.j).includes(FAKE_KEY), 'the dashboard never gets the key');
    const usageFile = fs.readFileSync(path.join(dir, 'ask-usage.json'), 'utf8');
    ok(!/seva|127\.0\.0\.1|::1/i.test(usageFile) && Object.keys(JSON.parse(usageFile).days[new Date().toISOString().slice(0, 10)]).sort().join() === [...A.COUNTERS].sort().join(), 'ask-usage.json holds counts only: no questions, no addresses');
    ok(!fs.readdirSync(dir).some((n) => /ask/.test(n) && n !== 'ask-usage.json'), 'nothing else is written for Ask');

    // Dashboard and Feature check
    const page = await (await fetch(base + '/admin')).text();
    ok(page.includes('id="navAsk"') && page.includes('function showAsk') && page.includes("flag: 'feat_ask_ai'"), 'the dashboard has the Ask page and a Feature check row');

    // Nothing secret or personal in the logs
    ok(!logs.includes(FAKE_KEY) && !/seva|ਸੇਵਾ|stock/i.test(logs), 'the server log holds no key and no questions');
  } catch (e) { console.error(e); fail = true; }
  srv.kill(); srv2.kill(); fake.close();
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(dirNoKey, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-3000)); process.exit(1); }
  console.log('\nask: all passed');
});
