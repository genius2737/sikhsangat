// Smoke test: starts the server on a temp dir and exercises the main endpoints. Run: npm test
const { spawn, spawnSync } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-'));
const port = 4500 + Math.floor(Math.random() * 400);
const base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
// Waits until a server answers, however slow the PC is (up to 60 seconds), not a fixed time.
const waitUp = async (b) => { for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await fetch(b + '/api/version'); return; } catch (e) { if (Date.now() > end) throw e; } } };
const login = async (b, password, fwd) => { const r = await fetch(b + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(fwd ? { 'X-Forwarded-For': fwd } : {}) }, body: JSON.stringify({ password }) }); return { s: r.status }; };
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); }; let fail = false;
// The app's pure-logic tests (scripts/test-*.mjs, src/**/*.test.mjs) run after the server tests, each in its own Node.
// They import .ts files directly, so they need Node 22.18+. Returns true if any failed.
function runOtherTests() {
  const root = path.join(__dirname, '..');
  const files = fs.readdirSync(path.join(root, 'scripts')).filter((f) => /^test-.*\.mjs$/.test(f)).map((f) => path.join('scripts', f));
  const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    const rel = path.join(d, e.name);
    if (e.isDirectory()) walk(rel); else if (/\.test\.mjs$/.test(e.name)) files.push(rel);
  });
  walk('src');
  const failed = files.filter((f) => {
    console.log('\n--- ' + f.split(path.sep).join('/'));
    return spawnSync(process.execPath, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', f], { cwd: root, stdio: 'inherit' }).status !== 0;
  });
  console.log(failed.length ? `\nFAIL: ${failed.join(', ')}` : `\nok  : all ${files.length} app test files passed`);
  return failed.length > 0;
}
(async () => {
  // Wait for the server to answer, not a fixed 1.2 s: a busy PC starts it later. A cold start measured 6 s on an idle
  // PC and passed 15 s while other test runs shared the machine, so wait up to 60 s. Stop at once if the server exits,
  // and say why it never answered (its own output) instead of a bare "fetch failed".
  let exited = null; srv.on('exit', (code) => { exited = code; });
  let up = false;
  for (const t0 = Date.now(); !up && exited === null && Date.now() - t0 < 60000;) { try { await fetch(base + '/api/content'); up = true; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  if (!up) throw new Error(`the server on port ${port} never answered (${exited === null ? 'still starting after 60 s' : 'it exited with code ' + exited}). Its output:\n${logs}`);
  let r = await j('GET', '/api/content'); ok(r.s === 200 && r.j.config.feat_listen === 'on' && r.j.config.feat_speeches === 'off' && r.j.config.feat_hukamnama === 'on', 'content served with MVP flags');
  ok(r.j.config.accent === '#E3C06E', 'default accent is the design soft gold');
  const defOn = ['hukamnama', 'nitnem', 'simran', 'sakhis', 'sggs', 'gurus', 'gurdwaras', 'names', 'gurmukhi', 'listen', 'radio', 'library'], defOff = ['calendar', 'games', 'familytree'];
  ok(defOn.every((f) => r.j.config['feat_' + f] === 'on') && defOff.every((f) => r.j.config['feat_' + f] === 'off'), 'default switches: sggs, gurus, gurdwaras, names, gurmukhi on (gurmukhi since 20 Dec 2026), listen, radio and library on (since 20 Dec 2026); calendar, games, familytree off');
  r = await j('POST', '/api/admin/sakhis', { title: 'x', body: 'y' }); ok(r.s === 401, 'admin write needs auth');
  r = await j('POST', '/api/admin/login', { password: 'bad' }); ok(r.s === 401, 'wrong password rejected');
  r = await j('POST', '/api/admin/login', { password: 'testpw' }); const t = r.j.token; ok(!!t, 'login works');
  r = await j('POST', '/api/admin/sakhis', { title: 'T', body: 'B' }, t); ok(r.s === 201, 'create'); const id = r.j.id;
  r = await j('POST', '/api/admin/sakhis', { title: '' }, t); ok(r.s === 400, 'validation rejects empty title');
  r = await j('PUT', '/api/admin/sakhis/' + id, { title: 'T2', body: 'B' }, t); ok(r.s === 200 && r.j.title === 'T2', 'update');
  r = await j('PUT', '/api/admin/config', { feat_listen: 'off' }, t); ok(r.s === 200 && r.j.feat_listen === 'off', 'toggle feature');
  r = await j('GET', '/api/content'); ok(r.j.config.feat_listen === 'off' && r.j.sakhis.some((s) => s.id === id), 'changes visible to app');
  r = await j('PUT', '/api/admin/config', { feat_listen: 'on' }, t); ok(r.s === 200 && r.j.feat_listen === 'on', 'toggle feature back on');
  r = await j('DELETE', '/api/admin/sakhis/' + id, null, t); ok(r.s === 200, 'delete');

  // sakhis: optional lesson field
  r = await j('GET', '/api/admin/review', null, t); ok(r.s === 200 && r.j.feat_games > 0 && !('feat_sakhis' in r.j), 'dashboard: counts unchecked Learn rows so switching Learn Gurmukhi / Punjabi on warns first (audit H4)');
  r = await j('GET', '/api/admin/review'); ok(r.s === 401, 'dashboard: the review counts need a sign-in');
  r = await j('GET', '/api/admin/schema', null, t); const sf = r.j.collections.sakhis.fields.find((f) => f.key === 'lesson');
  ok(sf && !sf.required && sf.type === 'textarea', 'sakhis schema has an optional lesson field');
  r = await j('POST', '/api/admin/sakhis', { title: 'L', guru: 'G', body: 'B', lesson: '  Share what you have.  ' }, t); const lid = r.j.id;
  ok(r.s === 201 && r.j.lesson === 'Share what you have.', 'create sakhi with lesson (trimmed)');
  r = await j('PUT', '/api/admin/sakhis/' + lid, { title: 'L', body: 'B' }, t); ok(r.s === 200 && r.j.lesson === '', 'lesson can be cleared');
  r = await j('GET', '/api/content'); ok(r.j.sakhis.some((s) => s.id === lid && 'lesson' in s), 'lesson visible to app');
  ok(r.j.sakhis.filter((s) => s.lesson).length >= 10, 'seed sakhis carry lessons');
  await j('DELETE', '/api/admin/sakhis/' + lid, null, t);

  // gurus: optional life fields
  r = await j('GET', '/api/admin/schema', null, t); const gf = Object.fromEntries(r.j.collections.gurus.fields.map((f) => [f.key, f]));
  ok(['summary', 'teachings'].every((k) => gf[k] && !gf[k].required && gf[k].type === 'textarea') && ['born', 'place'].every((k) => gf[k] && !gf[k].required && gf[k].type === 'text'), 'gurus schema has optional summary, teachings, born and place');
  r = await j('POST', '/api/admin/gurus', { name: 'N' }, t); const gid = r.j.id;
  ok(r.s === 201 && r.j.summary === '' && r.j.teachings === '' && r.j.born === '' && r.j.place === '', 'guru without the new fields still saves');
  r = await j('PUT', '/api/admin/gurus/' + gid, { name: 'N', summary: ' S ', teachings: 'A\nB', born: '1469', place: 'P' }, t);
  ok(r.s === 200 && r.j.summary === 'S' && r.j.teachings === 'A\nB' && r.j.born === '1469' && r.j.place === 'P', 'guru life fields saved (trimmed)');
  await j('DELETE', '/api/admin/gurus/' + gid, null, t);
  r = await j('GET', '/api/gurus'); ok(r.j.length === 10 && r.j.every((g) => g.summary && g.teachings && g.born && g.place), 'seed gurus carry life fields');
  // names: optional gurmukhi and pronunciation fields
  r = await j('GET', '/api/admin/schema', null, t); const nf = r.j.collections.names.fields;
  ok(['gurmukhi', 'pronunciation'].every((k) => nf.some((f) => f.key === k && !f.required && f.type === 'text')), 'names schema has optional gurmukhi and pronunciation fields');
  r = await j('POST', '/api/admin/names', { name: 'Test', meaning: 'M', gender: 'U', gurmukhi: ' ਟੈਸਟ ', pronunciation: 'TEST' }, t); const nid = r.j.id;
  ok(r.s === 201 && r.j.gurmukhi === 'ਟੈਸਟ' && r.j.pronunciation === 'TEST', 'create name with gurmukhi and pronunciation');
  r = await j('PUT', '/api/admin/names/' + nid, { name: 'Test', gender: 'U' }, t); ok(r.s === 200 && r.j.gurmukhi === '' && r.j.pronunciation === '', 'optional name fields can be cleared');
  r = await j('POST', '/api/admin/names', { name: 'X', gender: 'Q' }, t); ok(r.s === 400 && r.j.field === 'gender', 'name gender must be M, F or U');
  r = await j('GET', '/api/admin/names', null, t); const seedNames = r.j.filter((n) => n.id !== nid);
  ok(seedNames.length >= 1000 && seedNames.every((n) => n.name && n.meaning && ['M', 'F', 'U'].includes(n.gender) && n.gurmukhi && n.pronunciation), 'seed has 1000+ names, each with meaning, gender, gurmukhi and pronunciation');
  await j('DELETE', '/api/admin/names/' + nid, null, t);
  // Baby names: paged endpoint, not in /api/content; first letter, origin and review fields; dashboard filters
  {
    const raw = await fetch(base + '/api/content').then((x) => x.text());
    ok(!('names' in JSON.parse(raw)) && !('events' in JSON.parse(raw)) && !('kirtan' in JSON.parse(raw)) && !('radio' in JSON.parse(raw)) && raw.length < 175 * 1024, `/api/content leaves names, events, the Kirtan library and Radio stations out and stays under 175 KB (${Math.round(raw.length / 1024)} KB)`);
    r = await j('GET', '/api/names'); const all = r.j;
    ok(r.s === 200 && all.total >= 1000 && all.names.length === 50 && all.offset === 0 && all.limit === 50, '/api/names: first page of 50, with the total');
    ok(all.names.every((n) => n.letter && n.gurmukhi.normalize('NFC').length) && Object.keys(all.letters).length >= 15, '/api/names: every name has its first Gurmukhi letter; letter counts for the filter');
    r = await j('GET', '/api/names?offset=50&limit=100'); ok(r.j.names.length === 100 && r.j.names[0].id !== all.names[0].id, '/api/names: next page');
    r = await j('GET', '/api/names?limit=500'); ok(r.j.limit === 100 && r.j.names.length === 100, '/api/names: at most 100 a page');
    r = await j('GET', '/api/names?letter=' + encodeURIComponent('ਹ') + '&limit=100'); ok(r.j.total > 20 && r.j.names.every((n) => n.letter === 'ਹ'), '/api/names: first-letter filter (ਹ)');
    r = await j('GET', '/api/names?gender=F&limit=100'); ok(r.j.total > 100 && r.j.names.every((n) => n.gender !== 'M'), '/api/names: girls filter includes unisex, no boys');
    r = await j('GET', '/api/names?q=harjit'); ok(r.j.names.some((n) => n.name === 'Harjeet'), '/api/names: search matches other roman spellings (harjit finds Harjeet)');
    r = await j('GET', '/api/names?ids=n1,n5,nope'); ok(r.j.names.map((n) => n.id).sort().join() === 'n1,n5', '/api/names?ids: just those names, for the shortlist');
    r = await j('GET', '/api/names?gender=X'); ok(r.s === 400 && r.j.field === 'gender', '/api/names: bad gender refused');
    r = await j('GET', '/api/names?letter=A'); ok(r.s === 400 && r.j.field === 'letter', '/api/names: letter must be Gurmukhi');
    const res = await fetch(base + '/api/names', { headers: { 'Accept-Encoding': 'gzip' } });
    ok(res.headers.get('etag') && res.headers.get('cache-control').includes('max-age'), '/api/names: cached with an ETag');
    r = await j('GET', '/api/admin/schema', null, t); const ns = r.j.collections.names;
    ok(ns.adminList && ns.filters.map((f) => f.key).join() === 'review,gender' && ['letter', 'origin', 'review'].every((k) => ns.fields.some((f) => f.key === k)), 'dashboard: names have letter, origin and review fields, and review and gender filters');
    r = await j('POST', '/api/admin/names', { name: 'Testpreet', gender: 'U', gurmukhi: 'ਟੈਸਟਪ੍ਰੀਤ' }, t); const tid = r.j.id;
    ok(r.s === 201 && r.j.letter === 'ਟ', 'dashboard: first letter filled from the Gurmukhi spelling');
    r = await j('PUT', '/api/admin/names/' + tid, { name: 'Testpreet', gender: 'U', gurmukhi: 'ਟੈਸਟਪ੍ਰੀਤ', letter: 'ਸ' }, t); ok(r.s === 400 && r.j.field === 'letter', 'dashboard: a first letter that does not match the spelling is refused');
    r = await j('PUT', '/api/admin/names/' + tid, { name: 'Testpreet', gender: 'U', gurmukhi: 'Test' }, t); ok(r.s === 400 && r.j.field === 'gurmukhi', 'dashboard: Gurmukhi spelling must be Gurmukhi');
    await j('DELETE', '/api/admin/names/' + tid, null, t);
    r = await j('GET', '/api/admin/review', null, t); ok(r.j.feat_names > 900, 'dashboard: unchecked names counted for the Baby names switch');
  }

  // Learn Gurmukhi / Punjabi (feat_games): seed content, its rules and the feature link
  r = await j('GET', '/api/content');
  ok(r.j.learn_words.length >= 150 && r.j.learn_sentences.length >= 60 && r.j.learn_passages.length >= 8, 'seed has 150+ words, 60+ sentences, 8+ passages');
  ok(['learn_words', 'learn_sentences', 'learn_passages'].every((c) => r.j[c].every((x) => x.review === 'needs review')), 'every Learn Gurmukhi / Punjabi seed item is marked needs review');
  ok(r.j.learn_words.every((w) => w.gurmukhi && w.roman && w.english && w.theme) && new Set(r.j.learn_words.map((w) => w.gurmukhi)).size === r.j.learn_words.length, 'seed words have Gurmukhi, roman, English and theme, no duplicates');
  r = await j('GET', '/api/admin/schema', null, t);
  ok(['learn_words', 'learn_sentences', 'learn_passages'].every((c) => r.j.collectionFeature[c] === 'feat_games') && !r.j.mvpOn.includes('feat_games') && r.j.configFields.some((f) => f.key === 'feat_games'), 'Learn Gurmukhi / Punjabi lists belong to feat_games, which is not an MVP switch');
  ok(r.j.collections.learn_words.fields.find((f) => f.key === 'review').options.join() === 'needs review,checked', 'review select: needs review or checked');
  {
    const bad = async (c, row, field, msg) => { const x = await j('POST', '/api/admin/' + c, row, t); ok(x.s === 400 && x.j.field === field, msg); };
    const w = { gurmukhi: 'ਪਾਣੀ', roman: 'paani', english: 'water', theme: 'food', review: 'needs review' };
    await bad('learn_words', { ...w, gurmukhi: 'paani' }, 'gurmukhi', 'a word must be in Gurmukhi');
    await bad('learn_words', { ...w, theme: 'space' }, 'theme', 'the theme must be one of the list');
    r = await j('POST', '/api/admin/learn_words', w, t); ok(r.s === 201, 'a word without a picture is saved');
    await j('DELETE', '/api/admin/learn_words/' + r.j.id, null, t);
    const s = { gurmukhi: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ।', roman: 'sat sri akaal ji', english: 'Hello', theme: 'greetings' };
    await bad('learn_sentences', { ...s, split: 'ਸਤਿ ਸ੍ਰੀ|ਜੀ' }, 'split', 'word bubbles must add up to the sentence');
    await bad('learn_sentences', { ...s, split: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ' }, 'split', 'a split needs at least two bubbles');
    r = await j('POST', '/api/admin/learn_sentences', { ...s, split: ' ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ | ਜੀ ' }, t); ok(r.s === 201, 'a split that adds up is saved');
    await j('DELETE', '/api/admin/learn_sentences/' + r.j.id, null, t);
    const p = { title: 'ਘਰ', titleEnglish: 'Home', gurmukhi: 'ਇਹ ਘਰ ਹੈ।\nਘਰ ਵੱਡਾ ਹੈ।', english: 'This is a home.\nThe home is big.' };
    await bad('learn_passages', { ...p, english: 'Only one line' }, 'english', 'passage English needs one line per Gurmukhi line');
    await bad('learn_passages', { ...p, roman: 'ih ghar hai' }, 'roman', 'passage roman lines must match too');
    await bad('learn_passages', { ...p, glossary: 'ਘਰ home' }, 'glossary', 'glossary lines look like word = meaning');
    r = await j('POST', '/api/admin/learn_passages', { ...p, glossary: 'ਘਰ = home\nਵੱਡਾ = big' }, t); ok(r.s === 201, 'a valid passage is saved');
    await j('DELETE', '/api/admin/learn_passages/' + r.j.id, null, t);
  }
  r = await j('GET', '/api/admin/export', null, t);
  ok(r.j.collections.learn_words.length >= 150 && r.j.collections.learn_passages.length >= 8, 'export includes the Learn Gurmukhi / Punjabi lists');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { learn_sentences: [{ gurmukhi: 'ਮੈਂ ਠੀਕ ਹਾਂ।', split: 'ਮੈਂ|ਠੀਕ', roman: 'x', english: 'x', theme: 'other' }] } }, t);
  ok(r.s === 400 && /Learn: sentences #1/.test(r.j.error), 'import checks Learn Gurmukhi / Punjabi rows with the same rules');

  // Learn Harmonium (feat_harmonium): seed content, notation and rights rules, the feature link, import and export
  r = await j('GET', '/api/content');
  ok(r.j.config.feat_harmonium === 'off', 'Learn Harmonium is off by default');
  ok(r.j.harmonium_lessons.length === 10 && r.j.harmonium_lessons.map((l) => l.code).join() === 'H1,H2,H3,H4,H5,H6,H7,H8,H9,H10', 'seed has lessons H1 to H10, once each');
  ok(r.j.harmonium_exercises.length >= 30 && r.j.harmonium_exercises.filter((e) => e.type === 'alankar').length >= 10, 'seed has 30+ exercises, 10+ of them alankars');
  ok(r.j.harmonium_melodies.length >= 10 && r.j.harmonium_melodies.every((m) => m.rights === 'original: written for this app'), 'seed has 10+ melodies, all original');
  ok(['harmonium_lessons', 'harmonium_exercises', 'harmonium_melodies'].every((c) => r.j[c].every((x) => x.licence)), 'every harmonium seed row has a licence');
  {
    const h = require('./harmonium');
    const seedRows = [...r.j.harmonium_exercises, ...r.j.harmonium_melodies];
    ok(seedRows.every((x) => !h.checkNotation(x.notation) && !h.checkTaal(x.taal, x) && !h.checkTempo(x.tempo)), 'all seed notation passes the dashboard checks');
  }
  r = await j('GET', '/api/admin/schema', null, t);
  ok(['harmonium_lessons', 'harmonium_exercises', 'harmonium_melodies'].every((c) => r.j.collectionFeature[c] === 'feat_harmonium') && !r.j.mvpOn.includes('feat_harmonium') && r.j.configFields.some((f) => f.key === 'feat_harmonium'), 'harmonium lists belong to feat_harmonium, which is not an MVP switch');
  ok(r.j.collections.harmonium_melodies.notice && /copyright/.test(r.j.collections.harmonium_melodies.notice), 'melodies carry a rights warning for the dashboard');
  ok(r.j.orderable.includes('harmonium_exercises') && r.j.orderable.includes('harmonium_melodies'), 'exercises and melodies can be reordered');
  {
    const bad = async (c, row, field, msg) => { const x = await j('POST', '/api/admin/' + c, row, t); ok(x.s === 400 && x.j.field === field, msg + (x.s === 400 ? '' : ` (got ${x.s})`)); };
    const m = { title: 'My tune', lesson: 'H7', required: 'lesson', notation: 'S R G - | G R S -', taal: 'keherva', tempo: '70', rights: 'my own composition', licence: 'Written by the owner, 2026' };
    await bad('harmonium_melodies', { ...m, notation: 'S R X' }, 'notation', 'notation with an unknown note is refused');
    await bad('harmonium_melodies', { ...m, notation: 'S m G' }, 'notation', 'lowercase m is refused (M or M#)');
    await bad('harmonium_melodies', { ...m, notation: "S''' R" }, 'notation', 'notes outside the three octaves are refused');
    await bad('harmonium_melodies', { ...m, notation: '- S' }, 'notation', 'a hold needs a note before it');
    await bad('harmonium_melodies', { ...m, notation: 'S:0 R' }, 'notation', 'zero beats is refused');
    await bad('harmonium_melodies', { ...m, notation: 'S R G' }, 'taal', 'a tune with a taal must fill whole cycles');
    await bad('harmonium_melodies', { ...m, tempo: '500' }, 'tempo', 'tempo must be 30 to 200');
    await bad('harmonium_melodies', { ...m, rights: 'traditional' }, 'rights', 'rights must be one of the three choices');
    await bad('harmonium_melodies', { ...m, licence: '' }, 'licence', 'a licence is required');
    r = await j('POST', '/api/admin/harmonium_melodies', { ...m, taal: 'free', notation: 'S+G+P:2 R:0.5 G:0.5 M - | N, S\' _ _' }, t); ok(r.s === 201, 'chords, half beats, holds, octaves and rests are accepted');
    await j('DELETE', '/api/admin/harmonium_melodies/' + r.j.id, null, t);
    await bad('harmonium_lessons', { code: 'H3', title: 'x', goal: 'x', body: 'x', licence: 'x' }, 'code', 'a lesson code can be used only once');
    await bad('harmonium_lessons', { code: 'H11', title: 'x', goal: 'x', body: 'x', licence: 'x' }, 'code', 'lesson codes are H1 to H10');
    await bad('harmonium_lessons', { code: 'H3', title: 'x', goal: 'x', body: 'x', tools: 'drone, piano', licence: 'x' }, 'tools', 'unknown lesson tools are refused');
    const h3 = (await j('GET', '/api/harmonium_lessons')).j.find((l) => l.code === 'H3');
    r = await j('PUT', '/api/admin/harmonium_lessons/' + h3.id, { ...h3, title: 'Fingers first' }, t); ok(r.s === 200 && r.j.title === 'Fingers first', 'a lesson can be edited and keep its own code');
    await j('PUT', '/api/admin/harmonium_lessons/' + h3.id, h3, t);
  }
  r = await j('GET', '/api/admin/export', null, t);
  ok(r.j.collections.harmonium_exercises.length >= 30 && r.j.collections.harmonium_melodies.length >= 10, 'export includes the harmonium lists');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { harmonium_lessons: [{ code: 'H1', title: 'a', goal: 'a', body: 'a', licence: 'x' }, { code: 'H1', title: 'b', goal: 'b', body: 'b', licence: 'x' }] } }, t);
  ok(r.s === 400 && /Harmonium: lessons #2/.test(r.j.error), 'import refuses a lesson code used twice');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { harmonium_melodies: [{ title: 'x', lesson: 'H7', notation: 'S Q', tempo: '70', rights: 'my own composition', licence: 'x' }] } }, t);
  ok(r.s === 400 && /Harmonium: melodies #1/.test(r.j.error), 'import checks harmonium notation with the same rules');
  r = await j('GET', '/api/harmonium_melodies'); ok(r.j.length >= 10, 'a refused import changes nothing');

  // field-level validation errors
  r = await j('POST', '/api/admin/radio', { name: 'R', url: 'ftp://x' }, t); ok(r.s === 400 && r.j.field === 'url', 'validation error names the field');
  r = await j('PUT', '/api/admin/config', { accent: 'red' }, t); ok(r.s === 400 && r.j.field === 'accent', 'config validation names the field');

  // accent colour: only #RRGGBB is saved, and the app sees it
  const cfg0 = (await j('GET', '/api/admin/config', null, t)).j;
  const badAccents = ['', '#FFF', 'F2B134', '#GGGGGG', '#F2B1345', '#F2B13', 'rgb(1,2,3)', '"><script>x</script>'];
  const badRes = await Promise.all(badAccents.map((accent) => j('PUT', '/api/admin/config', { ...cfg0, accent }, t)));
  ok(badRes.every((x) => x.s === 400 && x.j.field === 'accent'), 'invalid or empty accent rejected with the field named');
  r = await j('GET', '/api/content'); ok(r.j.config.accent === cfg0.accent, 'rejected accent leaves the saved one');
  r = await j('PUT', '/api/admin/config', { ...cfg0, accent: '  #0066cc ' }, t); ok(r.s === 200 && r.j.accent === '#0066cc', 'valid accent saved (trimmed, any case)');
  r = await j('GET', '/api/content'); ok(r.j.config.accent === '#0066cc' && r.j.config.feat_hukamnama === cfg0.feat_hukamnama, 'new accent visible to app');
  await j('PUT', '/api/admin/config', cfg0, t);

  // the dashboard's fonts come from this server, by name only
  {
    const f = await fetch(base + '/api/fonts/MuktaMahee_400Regular.ttf');
    ok(f.status === 200 && f.headers.get('content-type') === 'font/ttf' && (await f.arrayBuffer()).byteLength > 10000, 'dashboard font served');
    const bad = await Promise.all(['nope.ttf', 'LICENSE-mukta.txt', '..%2F..%2Fbackend%2Fserver.js'].map((n) => fetch(base + '/api/fonts/' + n)));
    ok(bad.every((x) => x.status === 404), 'no other file is served as a font');
    const page = await fetch(base + '/admin');
    const html = await page.text();
    ok(page.headers.get('content-security-policy').includes("font-src 'self';") && !html.includes('fonts.googleapis') && html.includes('self.AdminArt'), 'dashboard uses its own fonts and the app art, no outside font host');
  }

  // accent colour: the admin preview's rules (a copy of accentPalette in src/theme.ts) keep text readable
  {
    const html = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
    const ctx = {}; require('vm').runInNewContext(html.slice(html.indexOf('const DEFAULT_ACCENT'), html.indexOf('async function showSettings')) + ';this.p=accentPalette;this.L=APP_LIGHT;this.D=APP_DARK;this.c=contrast;', ctx);
    const pal = (v, dark) => ctx.p(dark ? ctx.D : ctx.L, dark, v);
    ok(['', 'red', '#FFF', null, '#B7791F', '#f2b134', '#e3c06e'].every((v) => pal(v, false) === ctx.L && pal(v, true) === ctx.D), 'empty, invalid or legacy accent uses the default palette');
    // Values for the current light palette (DESIGN.md, warm white #FBF8F1); src/theme.ts accentPalette gives the same.
    ok(pal('#8B0000', false).accent === '#C68181' && pal('#8B0000', false).onAccent === '#12303F' && pal('#FFFF00', false).accent === '#CCCC00', 'accent adjusted as the app does');
    const samples = ['#000000', '#FFFFFF', '#12303F', '#0C1718', '#F5EFE4', '#808080', '#8B0000', '#FFFF00', '#0066CC', '#2E7D32'];
    for (let i = 0; i < 300; i++) samples.push('#' + ((i * 2654435761) >>> 8 & 0xffffff).toString(16).padStart(6, '0'));
    const readable = samples.every((v) => [false, true].every((dark) => {
      const q = pal(v, dark), surfaces = dark ? [q.navy, q.card, q.bg] : [q.navy];
      return q.onAccent !== '#FFFFFF' && ctx.c(q.accent, q.onAccent) >= 4.5 && surfaces.every((s) => ctx.c(q.accent, s) >= 4.5)
        && [q.bg, q.card, q.reader, q.sunk, q.mint, q.sand].every((s) => ctx.c(q.icon, s) >= 4.5) && [q.ink, q.sub, q.danger].every((x) => ctx.c(x, q.sand) >= 4.5)
        && (dark ? ctx.c(q.primary, q.onPrimary) >= 4.5 : ctx.c(q.accent, q.bg) >= 1.5);
    }));
    ok(readable, 'any accent gives 4.5:1 navy text on it, 4.5:1 as words on navy, icons and wash text 4.5:1');
  }

  // radio + kirtan: optional license field with a licensing warning
  r = await j('GET', '/api/admin/schema', null, t);
  const lf = ['radio', 'kirtan'].map((c) => r.j.collections[c].fields.find((f) => f.key === 'license'));
  ok(lf.every((f) => f && !f.required && f.type === 'text' && /licensed/i.test(f.label) && /licensed/i.test(f.hint)), 'radio and kirtan schema have an optional license field with a warning');
  r = await j('POST', '/api/admin/radio', { name: 'R', url: 'https://example.org/live', license: '  Written permission, 2026  ' }, t); const rid = r.j.id;
  ok(r.s === 201 && r.j.license === 'Written permission, 2026', 'create radio with license (trimmed)');
  r = await j('POST', '/api/admin/kirtan', { title: 'K', url: 'https://example.org/k.mp3' }, t); const kid = r.j.id;
  ok(r.s === 201 && r.j.license === '', 'license is optional');
  r = await j('GET', '/api/radio'); const kr = await j('GET', '/api/kirtan'); ok(r.j.some((x) => x.id === rid && x.license) && kr.j.some((x) => x.id === kid && 'license' in x), 'license visible to app');
  await j('DELETE', '/api/admin/radio/' + rid, null, t); await j('DELETE', '/api/admin/kirtan/' + kid, null, t);

  // events: date formats, category and checked
  r = await j('GET', '/api/admin/schema', null, t); const ef = Object.fromEntries(r.j.collections.events.fields.map((f) => [f.key, f]));
  ok(ef.category && ef.category.type === 'select' && ef.category.options.join() === 'Gurpurab,Historical,Shaheedi,Bhagat,Sangrand,Puranmashi,Masya,Panchami,Other' && ef.checked && ef.checked.options.join() === 'yes,no'
    && ef.gurmukhi && ef.review && ef.review.options.join() === 'needs review,checked' && ef.review.blankLabel, 'events schema has category, Gurmukhi title, checked and review');
  ok(/lunar/i.test(ef.date.label) && /YYYY-MM-DD/.test(ef.date.label) && !('check' in ef.date), 'date label explains lunar dates, validator not sent to the dashboard');
  r = await j('GET', '/api/events'); ok(r.j.length > 150 && r.j.every((e) => !/VERIFY BEFORE PUBLISHING/i.test(e.note) && (e.checked === 'no' || (e.checked === 'yes' && e.review === '' && /^Checked: the published SGPC jantri/m.test(e.note)))) && r.j.some((e) => e.checked === 'yes') && r.j.some((e) => e.checked === 'no'),
    'seed events (from /api/events): only days the jantri confirms are checked, nothing checked still needs review, and no owner-only wording in the note');
  r = await j('GET', '/api/content'); ok(r.j.announcements.length === 0, 'a new install has no announcement: no sample text on Home (job 74, audit H3)');
  { const raw = await fetch(base + '/api/account/signin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: 'null' }); const rj = await raw.json(); ok(raw.status === 400 && rj.error === 'Expected a JSON object', 'a null body gets a plain 400, not a JS error (audit L8)'); }
  { const a = await j('POST', '/api/admin/announcements', { title: 'Draft', body: 'Not yet', active: 'no' }, t); const pub = await j('GET', '/api/announcements'); ok(pub.j.every((x) => x.active !== 'no') && !pub.j.some((x) => x.title === 'Draft'), 'GET /api/announcements leaves out drafts (audit L8)'); await j('DELETE', '/api/admin/announcements/' + a.j.id, null, t); }
  r = await j('POST', '/api/admin/events', { date: '04-14', title: 'Yearly', category: 'Gurpurab' }, t); const eid = r.j.id;
  ok(r.s === 201 && r.j.date === '04-14' && r.j.category === 'Gurpurab', 'yearly MM-DD event saved');
  r = await j('POST', '/api/admin/events', { date: ' 2028-02-29 ', title: 'One-off', category: 'Historical', checked: 'yes' }, t); const eid2 = r.j.id;
  ok(r.s === 201 && r.j.date === '2028-02-29', 'one-off YYYY-MM-DD event saved (leap day, trimmed)');
  r = await j('POST', '/api/admin/events', { date: '02-29', title: 'Leap' }, t); ok(r.s === 201, 'yearly 02-29 allowed'); await j('DELETE', '/api/admin/events/' + r.j.id, null, t);
  for (const [bad, re] of [['14/04', /MM-DD/], ['4-14', /MM-DD/], ['2026-4-14', /MM-DD/], ['13-01', /Month must be 01 to 12/], ['04-31', /Day must be 01 to 30/], ['2027-02-29', /Day must be 01 to 28 .* in 2027/], ['1800-01-01', /Year/], ['04-14x', /MM-DD/]]) {
    r = await j('POST', '/api/admin/events', { date: bad, title: 'Bad' }, t); ok(r.s === 400 && r.j.field === 'date' && re.test(r.j.error), `bad date "${bad}" rejected: ${r.j.error}`);
  }
  r = await j('POST', '/api/admin/events', { date: '04-14', title: 'Bad', category: 'Mela' }, t); ok(r.s === 400 && r.j.field === 'category', 'unknown category rejected');
  r = await j('PUT', '/api/admin/events/' + eid, { date: '2026-13-01', title: 'Yearly' }, t); ok(r.s === 400 && r.j.field === 'date', 'update validates date too');
  r = await j('GET', '/api/events'); ok(r.j.some((e) => e.id === eid && e.date === '04-14') && r.j.some((e) => e.id === eid2 && e.date === '2028-02-29'), 'new events visible to app');
  await j('DELETE', '/api/admin/events/' + eid, null, t); await j('DELETE', '/api/admin/events/' + eid2, null, t);
  r = await j('POST', '/api/admin/events', { date: '2026-11-24', title: 'Prakash Purab', gurmukhi: 'ਪ੍ਰਕਾਸ਼ ਪੁਰਬ', category: 'Sangrand', review: 'needs review' }, t);
  ok(r.s === 201 && r.j.gurmukhi === 'ਪ੍ਰਕਾਸ਼ ਪੁਰਬ' && r.j.category === 'Sangrand' && r.j.review === 'needs review', 'event keeps its Gurmukhi title, new type and review mark');
  { const rv = await j('GET', '/api/admin/review', null, t); const want = (await j('GET', '/api/admin/events', null, t)).j.filter((e) => e.review === 'needs review').length;
    ok(rv.j.feat_calendar === want && want > 0, `the calendar warning counts only days the calendars disagree on (${want})`); }
  r = await j('POST', '/api/admin/events', { date: '04-14', title: 'Bad', review: 'maybe' }, t); ok(r.s === 400 && r.j.field === 'review', 'unknown review value rejected');
  await j('DELETE', '/api/admin/events/' + (await j('GET', '/api/admin/events', null, t)).j.find((e) => e.title === 'Prakash Purab').id, null, t);

  // library: CSV import (text and links only), cleaning, approved-only public endpoints, paging, dashboard switches
  {
    const L = require('./library');
    // audit M5: a category in the artist column is replaced by the reciter's folder from the link
    ok(L.reciterFromUrl('https://sikhlive.com/Paath%20Sahib/Path%20sahib/G/Gaini%20thakur%20singh%20ji/Nitnem%20(Sehaj)/01-Jap%20Ji%20Sahib.mp3') === 'Gaini Thakur Singh Ji', 'library: reciter read from the link');
    ok(L.reciterFromUrl('https://sikhlive.com/x.mp3') === '', 'library: no reciter folder, no guess');
    {
      const lib = L.checkLibrary(L.makeLibrary([
        { id: 'aaaaaaaaaaaa', heading: 'Nitnem and Paths', artist: 'Path Sahib', album: 'Nitnem', title: 'Jap Ji Sahib', url: 'https://sikhlive.com/Paath%20Sahib/Path%20sahib/B/Bhindran%20Taksal%20Santhya/Nitnem/01.mp3', page: '', credit: 'Source: SikhLive.com', license: '', approved: true },
        { id: 'bbbbbbbbbbbb', heading: 'Nitnem and Paths', artist: 'Path Sahib', album: 'Nitnem', title: 'Jap Ji Sahib', url: 'https://sikhlive.com/Paath%20Sahib/Path%20sahib/G/Giani%20Ram%20Singh%20Ji/Nitnem/01.mp3', page: '', credit: 'Source: SikhLive.com', license: '', approved: true },
      ]));
      ok(lib.tracks.map((t) => t.artist).join('|') === 'Bhindran Taksal Santhya|Giani Ram Singh Ji', 'library: "Path Sahib" recordings are told apart by reciter when the file is loaded');
    }
    const csv = path.join(dir, 'lib.csv');
    const u = (p) => `https://sikhlive.com/Kirtan/${p}.mp3`;
    const head = String.fromCharCode(0xfeff) + '"Heading","Artist","Album","Title","AudioUrl","SourcePage","Credit","LicenceNote","Approved"';
    const lines = [
      head,
      `"Kirtan and Shabads"," Ravinder Singh (Hazoori Ragi) ","Album A","01 - Asa Di Vaar(SikhLive.Com)","${u('a1')}","https://sikhlive.com/a.htm","Source: SikhLive.com","Permission given to owner (keep reply as proof): ",""`,
      `"Kirtan and Shabads","Ravinder Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)","Album A","02  so purakh","${u('a2')}","","Source: SikhLive.com","",""`,
      `"Kirtan and Shabads","Harjinder Singh 3","H1","Tati Vao Na Lagai _2","${u('h1')}","","","",""`,
      `"Kirtan and Shabads","Harjinder Singh 0","H2","Mitar Pyare","${u('h2')}","","","",""`,
      `"Nitnem and Paths","Path sahib","Banis","Jap.Ji.Sahib","${u('c1')}","","","",""`,
      `"Kirtan and Shabads","X","Y","","https://sikhlive.com/Kirtan/H/Y/01%20-%20Harjinder%20Singh%20-%20Dhan%20Guru%20-%20SikhLive.Com.mp3","","","",""`,
      `"Kirtan and Shabads","X","Y","Insecure","http://sikhlive.com/insecure.mp3","","","",""`,
      `"Kirtan and Shabads","X","Y","Elsewhere","https://example.org/other.mp3","","","",""`,
      `"Kirtan and Shabads","X","Y","Again","${u('a1')}","","","",""`,
      `"Sikh Songs","Pop Singer","Hits","Has ""quotes"", and, commas","${u('s1')}","","","","yes"`,
    ];
    // 60 tracks in one album, for paging.
    for (let i = 1; i <= 60; i++) lines.push(`"Katha and Vichar","Giani Ji","Katha Series","Part ${String(i).padStart(2, '0')}","${u('k' + i)}","","","",""`);
    fs.writeFileSync(csv, lines.join('\r\n') + '\r\n');
    const imp = (args) => spawnSync(process.execPath, [path.join('scripts', 'import-library.js'), ...args], { cwd: __dirname, env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' });

    // The Library is on by default since 20 Dec; switched off, its endpoints answer 404.
    const cfgL = (await j('GET', '/api/admin/config', null, t)).j;
    ok(cfgL.feat_library === 'on', 'the Library is on by default');
    await j('PUT', '/api/admin/config', { ...cfgL, feat_library: 'off' }, t);
    r = await j('GET', '/api/library/headings'); ok(r.s === 404, 'library endpoints are off with feat_library off');
    r = await j('GET', '/api/library/bani/2/tracks'); ok(r.s === 200 && Array.isArray(r.j), 'a bani page\'s recordings are served with the Library screen off (feat_bani_audio_fix, on by default)');
    r = await j('GET', '/api/library/track/000000000000'); ok(r.s === 404, 'the rest of the library stays off with the Library screen off');
    r = await j('GET', '/api/library/banis'); ok(r.s === 200 && Array.isArray(r.j.banis), 'Paath audio\'s list of every bani\'s recordings is served with the Library screen off (feat_bani_audio_fix on)');
    await j('PUT', '/api/admin/config', { ...cfgL, feat_library: 'off', feat_bani_audio_fix: 'off' }, t);
    r = await j('GET', '/api/library/banis'); ok(r.s === 404, 'with the Library and Bani audio fix both off, the bani list is off too');
    r = await j('GET', '/api/library/bani/2/tracks'); ok(r.s === 404, 'and so is one bani\'s list');
    await j('PUT', '/api/admin/config', { ...cfgL, feat_library: 'on' }, t);
    r = await j('GET', '/api/library/headings'); ok(r.s === 200 && r.j.headings.length === 0, 'library is empty before an import');

    let p = imp([csv, '--dry-run']); ok(p.status === 0 && /Kept 67 tracks, skipped 3/.test(p.stdout) && !fs.existsSync(path.join(dir, 'library.json')), 'dry run reports and writes nothing');
    ok(/must start with https/.test(p.stdout) && /not allowed/.test(p.stdout) && /duplicate link/.test(p.stdout), 'http links, other hosts and duplicate links are skipped with a reason');
    p = imp([]); ok(p.status === 2, 'import without a CSV path prints usage');
    p = imp([csv]); ok(p.status === 0 && fs.existsSync(path.join(dir, 'library.json')), 'import writes DATA_DIR/library.json');
    const root = spawnSync(process.execPath, [path.join('scripts', 'import-library.js'), csv, '--dry-run'], { cwd: path.join(__dirname, '..'), env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' });
    ok(root.status === 0 && /Kept 67 tracks/.test(root.stdout), 'import also runs from the repo root');

    const stored = JSON.parse(fs.readFileSync(path.join(dir, 'library.json'), 'utf8'));
    ok(stored.format === 'sangat-saathi-library' && stored.tracks.every((x) => /^https:\/\/sikhlive\.com\//.test(x.url) && x.id === L.trackId(x.url)), 'stored tracks are https sikhlive.com links; id is a hash of the link');
    ok(stored.tracks.every((x) => Object.keys(x).sort().join() === L.LIBRARY_SCHEMA.fields.map((f) => f.key).sort().join()), 'stored tracks hold only the schema fields');
    const by = Object.fromEntries(stored.tracks.map((x) => [x.url.split('/').pop(), x]));
    ok(by['a1.mp3'].artist === 'Ravinder Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)' && by['a2.mp3'].artist === by['a1.mp3'].artist, 'artist spellings merged from the mapping file (Ravinder Singh)');
    ok(by['h1.mp3'].artist === 'Harjinder Singh' && by['h2.mp3'].artist === 'Harjinder Singh', 'trailing numbers stripped from artist names (Harjinder Singh 3, 0)');
    ok(by['a1.mp3'].title === 'Asa Di Vaar' && by['a2.mp3'].title === 'So Purakh' && by['h1.mp3'].title === 'Tati Vao Na Lagai' && by['c1.mp3'].title === 'Jap Ji Sahib', 'titles lose track numbers, site tags and copy marks');
    ok(by['c1.mp3'].artist === 'Path Sahib' && stored.tracks.some((x) => x.title === 'Dhan Guru') && by['s1.mp3'].title === 'Has "quotes", and, commas', 'names capitalised; blank title from the file name; quoted CSV fields parsed');
    ok(stored.tracks.filter((x) => x.heading === 'Sikh Songs').every((x) => x.approved === false) && stored.tracks.filter((x) => x.heading !== 'Sikh Songs').every((x) => x.approved === true), 'approved for every heading except Sikh Songs (CSV Approved column ignored)');
    ok(by['a1.mp3'].license === 'Permission given to owner (keep reply as proof)' && by['a1.mp3'].credit === 'Source: SikhLive.com' && by['h1.mp3'].credit === 'Source: SikhLive.com', 'licence note and credit kept (credit defaults to SikhLive.com)');

    // Owner v5, part 2.4: only tracks with a licence note are published. Here only a1 has one in the CSV.
    r = await j('GET', '/api/library/headings');
    ok(r.s === 200 && r.j.headings.map((h) => `${h.name}:${h.count}`).join() === 'Kirtan and Shabads:1', 'Library: tracks without a licence note are not published');
    r = await j('PUT', '/api/admin/library', { kind: 'licence', name: 'Source: SikhLive.com', value: 'Permission given to owner (test)' }, t);
    r = await j('GET', '/api/library/headings');
    ok(r.s === 200 && r.j.headings.map((h) => h.name).join() === 'Kirtan and Shabads,Nitnem and Paths,Katha and Vichar' && r.j.headings[0].count === 5, 'headings: approved only, with counts, in order');
    r = await j('GET', '/api/library/artists?heading=Kirtan%20and%20Shabads'); const kArtists = r.j.artists;
    // The X/Y row's file is '01 - Harjinder Singh - Dhan Guru', so its artist is Harjinder Singh, not the listing's X (backend/artists.js).
    ok(r.s === 200 && kArtists.map((a) => a.name).join() === 'Bhai Harjinder Singh (Sri Nagar Wale),Ravinder Singh (Hazoori Ragi, Sri Darbar Sahib Amritsar)' && kArtists[0].albums === 3 && kArtists[0].count === 3, 'artists for a heading with track and album counts');
    r = await j('GET', '/api/library/artists'); ok(!r.j.artists.some((a) => a.name === 'Pop Singer'), 'artists list leaves out switched-off headings');
    r = await j('GET', '/api/library/albums?artist=' + kArtists[0].id); ok(r.s === 200 && r.j.artist === 'Bhai Harjinder Singh (Sri Nagar Wale)' && r.j.albums.map((a) => a.name).join() === 'H1,H2,Y', 'albums for an artist');
    r = await j('GET', '/api/library/albums'); ok(r.s === 400 && r.j.field === 'artist', 'albums needs an artist');

    r = await j('GET', '/api/library/tracks?artist=giani-ji&album=Katha%20Series');
    ok(r.s === 200 && r.j.total === 60 && r.j.tracks.length === 50 && r.j.limit === 50 && r.j.tracks[0].title === 'Part 01', 'tracks are paged, 50 at most');
    r = await j('GET', '/api/library/tracks?artist=giani-ji&album=Katha%20Series&offset=50'); ok(r.j.tracks.length === 10 && r.j.tracks[0].title === 'Part 51' && r.j.offset === 50, 'second page starts at the offset');
    r = await j('GET', '/api/library/tracks?artist=giani-ji&limit=500'); ok(r.j.tracks.length === 50, 'limit is capped at 50');
    r = await j('GET', '/api/library/tracks?limit=5&offset=5'); ok(r.j.tracks.length === 5 && r.j.total === 66, 'limit and offset across the whole (approved) library');
    for (const bad of ['offset=-1', 'offset=x', 'limit=0', 'limit=2.5']) { r = await j('GET', '/api/library/tracks?' + bad); ok(r.s === 400, `bad paging rejected: ${bad}`); }
    const tr = (await j('GET', '/api/library/tracks?q=asa')).j.tracks[0];
    ok(tr && tr.url === u('a1') && tr.page === 'https://sikhlive.com/a.htm' && tr.credit === 'Source: SikhLive.com' && tr.artistId && tr.album === 'Album A' && tr.license, 'a track carries link, source page, credit and licence note');
    r = await j('GET', '/api/library/tracks?q=jap%20sahib'); // 'Path Sahib' is a category, not a reciter: the artist is unknown, and the listing name still finds the track.
    ok(r.j.total === 1 && r.j.tracks[0].artist === '' && r.j.tracks[0].artistId === 'unknown-artist', 'search matches every word in title, artist or album');
    r = await j('GET', '/api/library/tracks?q=ravinder'); ok(r.j.total === 2, 'search finds tracks by artist');
    r = await j('GET', '/api/library/tracks?q=katha%20part&heading=Kirtan%20and%20Shabads'); ok(r.j.total === 0, 'search can be limited to a heading');
    r = await j('GET', '/api/library/tracks?q=quotes'); ok(r.j.total === 0, 'search leaves out switched-off headings');
    r = await j('GET', '/api/library/tracks?q=a'); ok(r.s === 400 && r.j.field === 'q', 'search needs 2+ letters');
    r = await j('GET', '/api/library/track/' + by['a1.mp3'].id); ok(r.s === 200 && r.j.title === 'Asa Di Vaar' && r.j.url === u('a1'), 'one track by id');
    r = await j('GET', '/api/library/track/' + by['s1.mp3'].id); ok(r.s === 404 && /not available/.test(r.j.error), 'a switched-off track is not available');
    r = await j('GET', '/api/library/track/nope'); ok(r.s === 404, 'unknown track is 404');

    let lr = await fetch(base + '/api/library/headings', { headers: { 'Accept-Encoding': 'gzip' } });
    const etag = lr.headers.get('etag'); await lr.arrayBuffer();
    ok(lr.status === 200 && etag && /max-age=60/.test(lr.headers.get('cache-control') || '') && lr.headers.get('access-control-allow-origin') === '*', 'library responses are cacheable, with an ETag and CORS');
    lr = await fetch(base + '/api/library/headings', { headers: { 'If-None-Match': etag } }); ok(lr.status === 304, 'unchanged library answers 304');

    // dashboard
    r = await j('GET', '/api/admin/library'); ok(r.s === 401, 'library admin needs auth');
    r = await j('GET', '/api/admin/library', null, t); const songs = r.j.headings && r.j.headings.find((h) => h.name === 'Sikh Songs');
    ok(r.s === 200 && r.j.count === 67 && r.j.shown === 66 && songs && songs.total === 1 && songs.shown === 0 && songs.defaultOn === false && songs.override === null, 'admin sees every heading with total and shown counts');
    ok(r.j.sources.length === 1 && r.j.sources[0].credit === 'Source: SikhLive.com' && r.j.sources[0].count === 67 && r.j.artists.some((a) => a.name === 'Pop Singer' && a.shown === 0), 'admin sees artists and sources');
    r = await j('PUT', '/api/admin/library', { kind: 'heading', name: 'Sikh Songs', value: true }); ok(r.s === 401, 'library switches need auth');
    r = await j('PUT', '/api/admin/library', { kind: 'heading', name: 'Sikh Songs', value: true }, t); ok(r.s === 200 && r.j.shown === 67, 'switch a heading on');
    r = await j('GET', '/api/library/track/' + by['s1.mp3'].id); ok(r.s === 200, 'switched-on heading is visible to the app');
    r = await j('PUT', '/api/admin/library', { kind: 'artist', name: 'Pop Singer', value: false }, t); ok(r.j.shown === 66, 'an artist switch wins over its heading');
    r = await j('GET', '/api/library/headings'); ok(!r.j.headings.some((h) => h.name === 'Sikh Songs'), 'a heading with no shown tracks is left out');
    r = await j('PUT', '/api/admin/library', { kind: 'artist', name: 'Giani Ji', value: false }, t);
    r = await j('GET', '/api/library/tracks?artist=giani-ji'); ok(r.j.total === 0, 'switched-off artist hidden from the app');
    r = await j('PUT', '/api/admin/library', { kind: 'artist', name: 'Giani Ji', value: null }, t); ok(r.j.shown === 66 && !('Giani Ji' in r.j.settings.artists), 'null puts an artist back to the import default');
    r = await j('PUT', '/api/admin/library', { kind: 'licence', name: 'Source: SikhLive.com', value: '  Written permission from SikhLive, 2026-10  ' }, t);
    ok(r.s === 200 && r.j.sources[0].note === 'Written permission from SikhLive, 2026-10', 'licence note per source saved (trimmed)');
    r = await j('GET', '/api/library/track/' + by['a1.mp3'].id); ok(r.j.license === 'Written permission from SikhLive, 2026-10', 'the source licence note reaches the app');
    for (const [b, f] of [[{ kind: 'heading', name: 'Sikh Songs', value: 'yes' }, 'value'], [{ kind: 'nope', name: 'x', value: true }, 'kind'], [{ kind: 'artist', name: '', value: true }, 'name'], [{ kind: 'licence', name: 'x', value: 5 }, 'value']]) {
      r = await j('PUT', '/api/admin/library', b, t); ok(r.s === 400 && r.j.field === f, `bad library switch rejected (${f})`);
    }
    p = imp([csv]); r = await j('GET', '/api/admin/library', null, t);
    ok(p.status === 0 && r.j.settings.headings['Sikh Songs'] === true && r.j.settings.artists['Pop Singer'] === false && r.j.sources[0].note, 'switches and licence notes survive a re-import');
    r = await j('GET', '/api/admin/stats', null, t); ok(r.j.library === 66, 'stats include the shown library count');

    // word timings: DATA_DIR/wordsync/<id>.json, checked on read, approved tracks only, hidden by a dashboard switch
    {
      const wdir = path.join(dir, 'wordsync'); fs.mkdirSync(wdir, { recursive: true });
      const a1 = by['a1.mp3'].id, s1 = by['s1.mp3'].id;
      const wd = (id, extra = {}) => ({ id, bani_or_shabad: 'Test shabad [BaniDB shabad 1]', method: 'kirtan: test', avg_conf: -0.8, threshold: -1.5, extra: 'dropped',
        sequence: [{ ang: 1, line: 2, words: [{ w: 'aa', start: 1, end: 1.4, conf: -0.3, sung: true }, { w: 'bb', start: 1.4, end: 2, conf: -2.1, sung: false }, { w: '||1||', start: 2, end: 2, conf: -9, sung: false }] },
          { ang: 1, line: 2, words: [{ w: 'aa', start: 5, end: 5.5, conf: -0.2, sung: true }] }], ...extra });
      const put = async (name, v) => { await new Promise((res) => setTimeout(res, 30)); fs.writeFileSync(path.join(wdir, name + '.json'), typeof v === 'string' ? v : JSON.stringify(v)); };
      // A known track with no (or no usable) timings answers 200 { id, none: true } (server.js header); never the timings.
      const none = (x) => x.s === 200 && x.j && x.j.none === true && !('sequence' in x.j);
      r = await j('GET', `/api/library/track/${a1}/words`); ok(none(r), 'no word timings: none');
      await put(a1, wd(a1));
      r = await j('GET', `/api/library/track/${a1}/words`);
      ok(r.s === 200 && r.j.id === a1 && r.j.sequence.length === 2 && r.j.sequence[0].words[1].sung === false && r.j.avg_conf === -0.8 && r.j.threshold === -1.5 && !('extra' in r.j), 'word timings served, unknown fields dropped');
      lr = await fetch(`${base}/api/library/track/${a1}/words`); ok(/max-age=60/.test(lr.headers.get('cache-control') || '') && lr.headers.get('etag'), 'word timings are cacheable'); await lr.arrayBuffer();
      await put(s1, wd(s1));
      r = await j('GET', `/api/library/track/${s1}/words`); ok(r.s === 404, 'no word timings for a switched-off track');
      r = await j('GET', '/api/library/track/nope/words'); ok(r.s === 404, 'unknown track has no word timings');
      r = await j('GET', `/api/library/track/${a1}/words/x`); ok(r.s === 404, 'longer paths are 404');
      const bads = [
        ['another id', wd(by['a2.mp3'].id)],
        ['end before start', wd(a1, { sequence: [{ ang: 1, line: 1, words: [{ w: 'x', start: 3, end: 2, conf: 0, sung: true }] }] })],
        ['sung missing', wd(a1, { sequence: [{ ang: 1, line: 1, words: [{ w: 'x', start: 1, end: 2, conf: 0 }] }] })],
        ['sung words out of order', wd(a1, { sequence: [{ ang: 1, line: 1, words: [{ w: 'x', start: 5, end: 6, conf: 0, sung: true }, { w: 'y', start: 1, end: 2, conf: 0, sung: true }] }] })],
        ['no avg_conf', wd(a1, { avg_conf: 'high' })],
        ['empty sequence', wd(a1, { sequence: [] })],
        ['not JSON', '{oops'],
      ];
      for (const [why, v] of bads) { await put(a1, v); r = await j('GET', `/api/library/track/${a1}/words`); ok(none(r), `bad timings file refused: ${why}`); }
      r = await j('GET', '/api/admin/library', null, t); const bw = (r.j.words || []).find((x) => x.id === a1);
      ok(bw && bw.error && bw.title === 'Asa Di Vaar', 'dashboard shows why a timings file was refused');
      await put(a1, wd(a1));
      r = await j('GET', '/api/admin/library', null, t); const w1 = (r.j.words || []).find((x) => x.id === a1);
      ok(w1 && w1.title === 'Asa Di Vaar' && w1.avgConf === -0.8 && w1.words === 4 && w1.notSung === 2 && w1.hidden === false && r.j.words.length === 2, 'dashboard lists timings with title, average confidence and words not sung');
      r = await j('PUT', '/api/admin/library', { kind: 'words', name: a1, value: false }, t); ok(r.s === 200 && r.j.words.find((x) => x.id === a1).hidden === true, 'hide a track\'s timings');
      r = await j('GET', `/api/library/track/${a1}/words`); ok(none(r), 'hidden timings are not served');
      r = await j('GET', '/api/library/track/' + a1); ok(r.s === 200, 'the track itself still plays when its timings are hidden');
      r = await j('PUT', '/api/admin/library', { kind: 'words', name: a1, value: null }, t); ok(!(a1 in r.j.settings.words), 'show them again');
      r = await j('GET', `/api/library/track/${a1}/words`); ok(r.s === 200, 'shown timings are served again');
      // the reader's audio bar: tracks whose timings follow one BaniDB bani (the timed list alone: Bani audio fix off here;
      // backend/baniaudio.test.js covers the title matches it adds)
      const cfgB = (await j('GET', '/api/admin/config', null, t)).j;
      await j('PUT', '/api/admin/config', { ...cfgB, feat_bani_audio_fix: 'off' }, t);
      const a2 = by['a2.mp3'].id;
      r = await j('GET', '/api/library/bani/2/tracks'); ok(r.s === 200 && Array.isArray(r.j) && r.j.length === 0, 'a shabad timings file is no bani: empty list');
      await put(a1, wd(a1, { bani_or_shabad: 'ਜਪੁਜੀ ਸਾਹਿਬ (japujee saahib) [BaniDB bani 2]' }));
      await put(a2, wd(a2, { bani_or_shabad: 'ਅਨੰਦੁ ਸਾਹਿਬ' }));
      r = await j('GET', '/api/library/bani/2/tracks');
      ok(r.s === 200 && r.j.length === 1 && r.j[0].id === a1 && r.j[0].title === 'Asa Di Vaar' && r.j[0].audioUrl === u('a1') && r.j[0].credit === 'Source: SikhLive.com' && Object.keys(r.j[0]).join() === 'id,title,artist,album,audioUrl,credit' && typeof r.j[0].album === 'string', 'bani tracks: id, title, artist, album (tells twin recordings apart), audioUrl and credit');
      r = await j('GET', '/api/library/bani/10/tracks'); ok(r.j.length === 1 && r.j[0].id === a2, 'a file without the BaniDB tag is matched by its name');
      r = await j('GET', '/api/library/bani/4/tracks'); ok(r.s === 200 && r.j.length === 0, 'a bani without timings has no tracks');
      await put(s1, wd(s1, { bani_or_shabad: 'Test [BaniDB bani 2]' }));
      r = await j('GET', '/api/library/bani/2/tracks'); ok(r.j.length === 1, 'a switched-off track is left out');
      await put(a2, '{oops');
      r = await j('GET', '/api/library/bani/10/tracks'); ok(r.j.length === 0, 'a refused timings file is left out');
      r = await j('PUT', '/api/admin/library', { kind: 'words', name: a1, value: false }, t);
      r = await j('GET', '/api/library/bani/2/tracks'); ok(r.j.length === 0, 'hidden timings are left out');
      await j('PUT', '/api/admin/library', { kind: 'words', name: a1, value: null }, t);
      for (const bad of ['0', 'x', '12345', '-1']) { r = await j('GET', `/api/library/bani/${bad}/tracks`); ok(r.s === 400 && r.j.field === 'baniId', `bad bani id rejected: ${bad}`); }
      r = await j('GET', '/api/library/bani/2/x'); ok(r.s === 404, 'other bani paths are 404');
      await j('PUT', '/api/admin/config', { ...cfgB, feat_bani_audio_fix: 'on' }, t);
      // Paath audio's folders: every bani with a recording, the same tracks as one bani's list (title matches included).
      const c1 = by['c1.mp3'].id;
      r = await j('GET', '/api/library/banis');
      const japji = r.s === 200 && r.j.banis.find((x) => x.baniId === 2);
      ok(japji && japji.tracks.some((x) => x.id === c1 && x.timed === false && x.title === 'Jap Ji Sahib'), '/api/library/banis lists the untimed "Jap Ji Sahib" under Japji Sahib (bani 2)');
      ok(r.j.banis.every((x) => x.tracks.length > 0) && r.j.banis.map((x) => x.baniId).join() === [...r.j.banis.map((x) => x.baniId)].sort((a, b) => a - b).join(), 'only banis with tracks, in bani order');
      const one = await j('GET', '/api/library/bani/2/tracks');
      ok(JSON.stringify(one.j) === JSON.stringify(japji.tracks), 'the bani list and one bani\'s list agree');
      await j('PUT', '/api/admin/config', { ...cfgB, feat_bani_audio_fix: 'on', feat_library: 'off' }, t);
      r = await j('GET', '/api/library/banis'); ok(r.s === 200 && r.j.banis.some((x) => x.baniId === 2 && x.tracks.some((y) => y.id === c1)), '/api/library/banis still lists it with the Library screen off');
      await j('PUT', '/api/admin/config', { ...cfgB, feat_bani_audio_fix: 'off', feat_library: 'on' }, t);
      r = await j('GET', '/api/library/banis'); ok(r.s === 200 && !r.j.banis.some((x) => x.tracks.some((y) => y.id === c1)), 'Bani audio fix off: timed tracks only, no title matches');
      await j('PUT', '/api/admin/config', { ...cfgB, feat_bani_audio_fix: 'on' }, t);
      ok(L.baniIdOf('Test [BaniDB shabad 2]') === null && L.baniIdOf('ਜਾਪੁ ਸਾਹਿਬ (jaap saahib)') === 4 && L.baniIdOf('') === null, 'baniIdOf: tag, name list, shabads are no bani');
      // A timings file changed in place is seen within a second (server.js TIMINGS_LOOK_MS, H36): the bani lists wait for it.
      const looked = () => new Promise((res) => setTimeout(res, 1050));
      // Dasam Granth banis: page numbers as ang, BaniDB's running counter as line, some lines without either
      const dasam = (tag) => wd(a1, { bani_or_shabad: tag, sequence: [{ ang: 1, line: 74212, words: [{ w: 'aa', start: 1, end: 1.4, conf: -0.3, sung: true }] }, { ang: null, line: null, words: [{ w: 'bb', start: 2, end: 2.5, conf: -0.4, sung: true }] }] });
      await put(a1, dasam('ਜਾਪੁ ਸਾਹਿਬ (jaap saahib) [BaniDB bani 4]'));
      r = await j('GET', `/api/library/track/${a1}/words`); ok(r.s === 200 && r.j.sequence[0].line === 74212 && r.j.sequence[1].ang === null, 'Dasam timings served with their own numbers and a line without any');
      await looked();
      r = await j('GET', '/api/library/bani/4/tracks'); ok(r.j.length === 1 && r.j[0].id === a1, 'Jaap Sahib tracks listed (bani 4)');
      for (const [tag, id] of [['ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਸ੍ਰਾਵਗ ਸੁੱਧ) (tavai prasaadh sava\'ye)', 6], ['ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਦੀਨਨ ਕੀ)', 7], ['ਬੇਨਤੀ ਚੌਪਈ ਸਾਹਿਬ', 9], ['ਚੌਪਈ ਸਾਹਿਬ (chaupai)', 9], ['ਰਹਰਾਸਿ ਸਾਹਿਬ (raharaas saahib)', 21], ['Benti Chaupai [BaniDB bani 9]', 9]]) {
        await put(a1, dasam(tag)); await looked();
        r = await j('GET', `/api/library/bani/${id}/tracks`); ok(r.j.length === 1 && r.j[0].id === a1, `bani ${id} tracks listed for "${tag}"`);
      }
      ok(L.baniIdOf('ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ') === null && L.baniIdOf('ਜਾਪੁ ਸਾਹਿਬਾਨ') === null, 'baniIdOf: a name that is not exactly one bani is none (no guessing between the two Savaiye sets)');
      await put(s1, dasam('Test [BaniDB bani 9]')); await looked();
      r = await j('GET', '/api/library/bani/9/tracks'); ok(r.j.length === 1 && r.j[0].id === a1, 'Dasam bani: a switched-off track is still left out');
      fs.unlinkSync(path.join(wdir, a1 + '.json'));
      r = await j('GET', '/api/library/bani/9/tracks'); ok(r.j.length === 0, 'Dasam bani: no words file, no track');
      fs.unlinkSync(path.join(wdir, a2 + '.json')); await put(a1, wd(a1)); await put(s1, wd(s1));
      for (const [b, f] of [[{ kind: 'words', name: 'nope', value: false }, 'name'], [{ kind: 'words', name: a1, value: 'no' }, 'value']]) {
        r = await j('PUT', '/api/admin/library', b, t); ok(r.s === 400 && r.j.field === f, `bad timings switch rejected (${f})`);
      }
    }

    // A hand-edited file with a bad link is refused; the last good library keeps being served.
    const badLib = { ...stored, tracks: [...stored.tracks, { ...stored.tracks[0], id: 'abcdefabcdef', url: 'https://evil.example/x.mp3' }] };
    await new Promise((res) => setTimeout(res, 50));
    fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(badLib));
    r = await j('GET', '/api/library/tracks?limit=1'); ok(r.j.total === 66, 'a library file with a bad link is not served');
    r = await j('GET', '/api/admin/library', null, t); ok(/not allowed/.test(r.j.error), 'admin sees why the library file was refused');
    // Vyakhya rows may link SikhLive.com katha tracks one by one; the Library itself must not be in the content.
    r = await j('GET', '/api/content'); ok(!('library' in r.j) && !JSON.stringify({ ...r.j, vyakhya: [], sources: [] }).includes('sikhlive.com'), '/api/content stays light (no library in it)');
    await j('PUT', '/api/admin/config', cfgL, t);
  }

  // parse errors never echo the request body (it may hold a password)
  let raw = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: 'password=hunter2' });
  let rj = await raw.json(); ok(raw.status === 400 && !JSON.stringify(rj).includes('hunter2'), 'bad JSON does not echo input');

  // dashboard is served with a CSP nonce
  raw = await fetch(base + '/admin'); const html = await raw.text(); const csp = raw.headers.get('content-security-policy') || '';
  const nonce = (csp.match(/'nonce-([^']+)'/) || [])[1];
  ok(raw.status === 200 && nonce && html.includes(`<script nonce="${nonce}">`) && raw.headers.get('x-frame-options') === 'DENY', 'dashboard has CSP nonce and frame protection');

  // schema + stats
  r = await j('GET', '/api/admin/schema', null, t); ok(r.s === 200 && r.j.orderable.includes('gurus') && r.j.mvpOn.includes('feat_sakhis') && r.j.mvpOn.includes('feat_names') && r.j.mvpOn.includes('feat_listen') && !r.j.mvpOn.includes('feat_speeches'), 'schema lists orderable collections and MVP flags');
  ok(!r.j.mvpOn.includes('feat_familytree') && r.j.configFields.some((f) => f.key === 'feat_familytree' && f.options.join() === 'on,off'), 'family tree switch is listed for /admin and is not an MVP switch');
  ok(r.j.mvpOn.includes('feat_download_manager') && r.j.configFields.some((f) => f.key === 'feat_download_manager' && f.options.join() === 'on,off'), 'Download manager switch is listed for /admin and is on by default');
  ok(!r.j.mvpOn.includes('feat_practice_score') && r.j.configFields.some((f) => f.key === 'feat_practice_score' && f.options.join() === 'on,off'), 'Practice score switch is listed for /admin and is off by default');
  ok(['feat_affirmations', 'feat_affirm_small_window', 'feat_affirm_windows'].every((k) => r.j.mvpOn.includes(k) && r.j.configFields.some((f) => f.key === k && f.options.join() === 'on,off')), 'Positive affirmations switches are listed for /admin and are on by default (owner asked for finished work to be on, 25 Dec 2026)');
  ok(!r.j.mvpOn.includes('feat_voice') && r.j.configFields.some((f) => f.key === 'feat_voice' && f.options.join() === 'on,off'), 'Hear your lessons switch is listed for /admin and is off by default');
  ok(r.j.mvpOn.includes('feat_amritvela') && r.j.configFields.some((f) => f.key === 'feat_amritvela' && f.options.join() === 'on,off'), 'Amritvela Trust switch is listed for /admin and is on by default (owner reports permission, 29 Nov 2026)');
  ok(r.j.mvpOn.includes('feat_radio') && r.j.configFields.some((f) => f.key === 'feat_radio' && f.options.join() === 'on,off'), 'Radio switch is listed for /admin and is on by default');
  r = await j('GET', '/api/admin/stats', null, t); const seedGurus = r.j.counts && r.j.counts.gurus;
  ok(r.s === 200 && typeof r.j.version === 'number' && seedGurus > 0, 'stats returns counts and version');
  r = await j('GET', '/api/admin/stats'); ok(r.s === 401, 'stats needs auth');

  // reorder
  r = await j('GET', '/api/gurus'); const ids = r.j.map((g) => g.id); const rev = [...ids].reverse();
  r = await j('PUT', '/api/admin/gurus/order', rev, t); ok(r.s === 200, 'reorder gurus');
  r = await j('GET', '/api/gurus'); ok(r.j.map((g) => g.id).join() === rev.join(), 'new order visible to app');
  r = await j('PUT', '/api/admin/gurus/order', rev.slice(1), t); ok(r.s === 400, 'reorder rejects missing ids');
  r = await j('PUT', '/api/admin/gurus/order', [...rev.slice(1), rev[1]], t); ok(r.s === 400, 'reorder rejects duplicate ids');
  r = await j('PUT', '/api/admin/gurus/order', [...rev.slice(1), 'nope'], t); ok(r.s === 400, 'reorder rejects unknown ids');
  r = await j('PUT', '/api/admin/sakhis/order', [], t); ok(r.s === 400, 'reorder only for orderable collections');
  r = await j('PUT', '/api/admin/gurus/order', rev); ok(r.s === 401, 'reorder needs auth');

  // export / import
  r = await j('GET', '/api/admin/export'); ok(r.s === 401, 'export needs auth');
  r = await j('GET', '/api/admin/export', null, t); const exp = r.j;
  ok(r.s === 200 && exp.format === 'sangat-saathi-content' && exp.collections.gurus.length === seedGurus && exp.config.feat_listen === 'on', 'export contains all content and config');
  r = await j('POST', '/api/admin/import', exp); ok(r.s === 401, 'import needs auth');
  const bad = JSON.parse(JSON.stringify(exp)); bad.collections.gurus = []; bad.collections.sakhis.push({ title: '' });
  r = await j('POST', '/api/admin/import', bad, t); ok(r.s === 400 && /Sakhis #\d+: Title is required/.test(r.j.error), 'import runs clean() rules');
  r = await j('GET', '/api/gurus'); ok(r.j.length === seedGurus, 'failed import changes nothing');
  r = await j('POST', '/api/admin/import', { format: 'other' }, t); ok(r.s === 400, 'import rejects foreign files');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { nope: [] } }, t); ok(r.s === 400, 'import rejects unknown collections');
  const dup = { format: 'sangat-saathi-content', collections: { radio: [{ id: 'a', name: 'A', url: 'https://a' }, { id: 'a', name: 'B', url: 'https://b' }] } };
  r = await j('POST', '/api/admin/import', dup, t); ok(r.s === 400 && /duplicate id/.test(r.j.error), 'import rejects duplicate ids');
  const mod = JSON.parse(JSON.stringify(exp)); mod.collections.radio = [{ id: 'r1', name: 'Imported', url: 'https://example.org/s', extra: '<b>' }, { name: 'No id', url: 'https://example.org/t' }]; mod.config.feat_listen = 'off';
  r = await j('POST', '/api/admin/import', mod, t); ok(r.s === 200 && r.j.counts.radio === 2, 'import valid file');
  r = await j('GET', '/api/content');
  const ir = (await j('GET', '/api/radio')).j;
  ok(ir.length === 2 && ir[0].id === 'r1' && !('extra' in ir[0]) && /^[0-9a-f]{10}$/.test(ir[1].id) && r.j.config.feat_listen === 'off' && r.j.gurus.length === seedGurus, 'imported content visible, unknown fields dropped, ids kept or made');

  // sign out everywhere
  r = await j('POST', '/api/admin/logout-all', null, t); ok(r.s === 200, 'sign out everywhere');
  r = await j('GET', '/api/admin/schema', null, t); ok(r.s === 401, 'old token rejected after sign out everywhere');
  r = await j('POST', '/api/admin/login', { password: 'testpw' }); ok(r.s === 200 && (await j('GET', '/api/admin/schema', null, r.j.token)).s === 200, 'can sign in again');

  // rate limiting (last: it locks this IP out)
  for (let i = 0; i < 10; i++) await j('POST', '/api/admin/login', { password: 'wrong' + i });
  r = await j('POST', '/api/admin/login', { password: 'testpw' }); ok(r.s === 429, 'login rate limited after 10 failures');
  ok(!logs.includes('testpw') && !logs.includes('hunter2') && !logs.includes('wrong1'), 'passwords never logged');
  // A forwarded header without TRUST_PROXY never names a new visitor: all such tries share one count (H28), whatever they say.
  for (let i = 0; i < 10; i++) await login(base, 'wrong' + i, `203.0.113.${i + 10}`);
  r = await login(base, 'testpw', '203.0.113.9'); ok(r.s === 429, 'X-Forwarded-For ignored without TRUST_PROXY');

  // behind a proxy (TRUST_PROXY=1) the throttle uses the last X-Forwarded-For entry
  {
    const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-')); const base2 = `http://localhost:${port + 1}`;
    const srv2 = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port + 1, DATA_DIR: dir2, ADMIN_PASSWORD: 'testpw', TRUST_PROXY: '1' }, stdio: 'ignore' });
    await waitUp(base2);
    for (let i = 0; i < 10; i++) await login(base2, 'wrong' + i, '198.51.100.1, 203.0.113.1');
    r = await login(base2, 'testpw', '203.0.113.1'); ok(r.s === 429, 'proxy: client locked out by its forwarded address');
    r = await login(base2, 'testpw', '203.0.113.1, 203.0.113.2'); ok(r.s === 200, 'proxy: other clients can still sign in');
    r = await login(base2, 'testpw'); ok(r.s === 200, 'proxy: a direct request uses the socket address');
    srv2.kill(); fs.rmSync(dir2, { recursive: true, force: true });
  }

  // no ADMIN_PASSWORD: the default password signs in from this computer only
  {
    const dir3 = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-')); const base3 = `http://localhost:${port + 2}`;
    const env = { ...process.env, PORT: port + 2, DATA_DIR: dir3, TRUST_PROXY: '1' }; delete env.ADMIN_PASSWORD;
    const srv3 = spawn('node', ['server.js'], { cwd: __dirname, env, stdio: 'ignore' });
    await waitUp(base3);
    r = await login(base3, 'change-me', '203.0.113.5'); ok(r.s === 403, 'default password: sign-in from another address refused');
    r = await login(base3, 'change-me'); ok(r.s === 200, 'default password: sign-in on the server itself still works');
    // Owner v5, part 2.8: a tunnel connects from this computer, but adds its headers or names its own host.
    const raw = (headers) => new Promise((done) => {
      const q = require('http').request({ host: '127.0.0.1', port: port + 2, path: '/api/admin/login', method: 'POST', headers: { 'Content-Type': 'application/json', ...headers } }, (res) => { res.resume(); done(res.statusCode); });
      q.on('error', () => done(0)); q.end(JSON.stringify({ password: 'change-me' }));
    });
    ok(await raw({ Host: 'quiet-river-1234.trycloudflare.com' }) === 403, 'default password: refused through a tunnel address (Host is not localhost)');
    ok(await raw({ Host: 'localhost:' + (port + 2), 'CF-Connecting-IP': '203.0.113.7' }) === 403, 'default password: refused with a Cloudflare header');
    ok(await raw({ Host: 'localhost:' + (port + 2), Forwarded: 'for=203.0.113.7' }) === 403, 'default password: refused with a Forwarded header');
    ok(await raw({ Host: 'localhost:' + (port + 2) }) === 200, 'default password: a browser at localhost on this computer still signs in');
    srv3.kill(); fs.rmSync(dir3, { recursive: true, force: true });
  }

  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (runOtherTests()) fail = true;
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
