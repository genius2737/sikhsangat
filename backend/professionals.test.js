// Punjabi and Sikh Professionals (backend/professionals.js): register, wait for approval, search, and the dashboard's page.
// Run: node professionals.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const P = require('./professionals');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throws = (fn) => { try { fn(); return null; } catch (e) { return e; } };
const pro = P.DEFAULT_PROFESSIONS;
const person = (over = {}) => ({ name: 'Harpreet Kaur', profession: 'advocate', city: 'Chandigarh', experience: 8, languages: ['pa', 'en'], phone: '+91 98765 43210', registration: 'P/1234/2015', consent: true, ...over });

{
  const c = P.cleanPerson(person({ name: ' <b>Harpreet</b> Kaur ' }), pro);
  ok(c.name === 'Harpreet Kaur' && c.phone === '+919876543210', 'cleanPerson: tags removed, phone kept as digits');
  ok(throws(() => P.cleanPerson(person({ consent: false }), pro)).field === 'consent', 'no consent: refused');
  ok(throws(() => P.cleanPerson(person({ profession: 'wizard' }), pro)).field === 'profession', 'a profession not in the list is refused');
  ok(throws(() => P.cleanPerson(person({ phone: '12' }), pro)).field === 'phone', 'a short phone is refused');
  ok(throws(() => P.cleanPerson(person({ experience: -1 }), pro)).field === 'experience', 'negative experience is refused');
  ok(throws(() => P.cleanPerson(person({ registration: '' }), pro)).field === 'registration', 'the registration number is needed');
  ok(throws(() => P.cleanPerson(person({ languages: [] }), pro)).field === 'languages', 'a language is needed');
  ok(P.DEFAULT_PROFESSIONS.every((x) => x.en && x.pa && x.hi), 'every starting profession has English, Punjabi and Hindi names');
  ok(throws(() => P.cleanProfessions([])).field === 'professions' && P.cleanProfessions([{ en: 'Pilot', pa: '', hi: '' }, { en: 'Pilot' }]).length === 2, 'professions: empty refused, same name gets its own id');
}

// ---------- the same routes with a clock of our own, no server ----------
async function direct() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-prof-')), file = path.join(d, 'professionals.json');
  let now = Date.now(); const forgotten = [];
  const changes = { ...require('./changelog').NO_LOG, forget: (x) => forgotten.push(x) };
  const start = () => P.routes({ dataDir: d, send: (res, s, j) => Object.assign(res, { s, j }), body: async (req) => req.b || {}, clientIp: (req) => req.ip, config: () => ({ feat_professionals: 'on' }), clock: () => now, changes });
  let api = start();
  const go = async (route, method, p, b, ip = '1.1.1.1') => {
    const url = new URL('http://x' + p), res = {};
    try { await api[route]({ method, b, ip, headers: {} }, res, url.pathname.split('/').filter(Boolean), url); } catch (e) { res.s = 400; res.j = { error: e.message, field: e.field }; }
    return res;
  };
  const pub = (...a) => go('publicRoute', ...a), adm = (...a) => go('adminRoute', ...a);
  let r;
  for (let i = 0; i < 12; i++) r = await pub('POST', '/api/professionals', person({ phone: '12' }));
  ok(r.s === 400 && r.j.field === 'phone', 'twelve mistyped forms are each told what is wrong');
  r = await pub('POST', '/api/professionals', person()); const { id, ownerKey } = r.j;
  ok(r.s === 201 && /^[0-9a-f]{48}$/.test(ownerKey), 'and the right one still goes in; its key is given once');
  ok(!fs.readFileSync(file, 'utf8').includes(ownerKey), 'the key itself is not stored');
  r = await pub('POST', '/api/professionals', person()); ok(r.s === 409, 'the same person sent twice is refused');
  r = await adm('GET', '/api/admin/professionals?status=all'); ok(r.j.items.length === 1 && !('ownerHash' in r.j.items[0]), 'the dashboard does not get the key\'s hash either');
  await adm('POST', `/api/admin/professionals/${id}/approve`);
  for (const q of ['Harpreet', 'ਹਰਪ੍ਰੀਤ', 'हरप्रीत', 'advocate', 'ਵਕੀਲ', 'वकील', 'chandigarh', 'ਚੰਡੀਗੜ੍ਹ', 'advocate chandigarh']) { r = await pub('GET', '/api/professionals/list?q=' + encodeURIComponent(q)); ok(r.j.total === 1, 'found by: ' + q); }
  for (const q of ['doctor', 'ਡਾਕਟਰ', 'Amritsar', 'P/1234', '98765']) { r = await pub('GET', '/api/professionals/list?q=' + encodeURIComponent(q)); ok(r.j.total === 0, 'not found by: ' + q); }
  // The person's own entry.
  const bad = '0'.repeat(48);
  r = await pub('POST', '/api/professionals/mine', { entries: [{ id, key: ownerKey }, { id, key: bad }, { id: 'prnone', key: ownerKey }] });
  ok(r.j.items[0].state === 'public' && r.j.items[0].entry.registration === 'P/1234/2015' && r.j.items[1].state === 'gone' && !r.j.items[1].entry && r.j.items[2].state === 'gone', 'mine: the key shows the entry; a wrong key looks like no entry');
  r = await pub('PUT', '/api/professionals/' + id, { ...person({ city: 'Mohali' }), key: bad }); ok(r.s === 404, 'a wrong key changes nothing');
  r = await pub('PUT', '/api/professionals/' + id, { ...person({ city: 'Mohali', consent: false }), key: ownerKey }); ok(r.s === 400 && r.j.field === 'consent', 'a change asks for the consent again');
  r = await pub('PUT', '/api/professionals/' + id, { ...person({ city: 'Mohali' }), key: ownerKey }); ok(r.s === 200, 'the person changes the city');
  ok((await pub('GET', '/api/professionals/list')).j.total === 0 && (await pub('GET', '/api/professionals/' + id)).s === 404, 'and the entry waits for approval again');
  ok(forgotten.includes('professionals:' + id), 'the copy kept for Undo goes with the change');
  r = (await adm('GET', '/api/admin/professionals?status=pending')).j.items[0]; now += 1000;
  await pub('PUT', '/api/professionals/' + id, { ...person({ city: 'Words nobody checked' }), key: ownerKey });
  ok((await adm('POST', `/api/admin/professionals/${id}/approve`, { _seen: r.updatedAt })).s === 409 && (await pub('GET', '/api/professionals/' + id)).s === 404, 'changed after the dashboard showed it: Approve does nothing, so nobody sees unchecked words');
  now += 1000; await adm('POST', `/api/admin/professionals/${id}/hide`);
  ok((await pub('POST', '/api/professionals/mine', { entries: [{ id, key: ownerKey }] })).j.items[0].state === 'hidden', 'mine: hidden is said');
  r = await pub('POST', `/api/professionals/${id}/delete`, { key: bad }); ok(r.s === 404, 'a wrong key deletes nothing');
  r = await pub('POST', `/api/professionals/${id}/delete`, { key: ownerKey }); ok(r.s === 200 && !fs.readFileSync(file, 'utf8').includes('Harpreet'), 'the person removes the entry: nothing of it is left in the file');
  // Not approved: gone for good after 30 days; one that was approved stays.
  const two = [(await pub('POST', '/api/professionals', person())).j.id, (await pub('POST', '/api/professionals', person({ name: 'Simran Kaur', phone: '9000000001' }))).j.id];
  await adm('POST', `/api/admin/professionals/${two[0]}/reject`); await adm('POST', `/api/admin/professionals/${two[1]}/approve`);
  now += 29 * 86400000; r = await adm('GET', '/api/admin/professionals?status=all'); ok(r.j.items.length === 2, 'a rejected entry is still there after 29 days');
  now += 2 * 86400000; r = await adm('GET', '/api/admin/professionals?status=all'); ok(r.j.items.length === 1 && r.j.items[0].id === two[1] && !fs.readFileSync(file, 'utf8').includes('Harpreet') && forgotten.includes('professionals:' + two[0]), 'after 30 days it is deleted for good, with its copy');
  {
    const l = require('./clientip').viewLimiter(60, 3600000), ua = (i) => 'shared/' + String(i).padStart(16, '0'); let got = 0;
    for (let i = 0; i < 2000; i++) if (l.take(ua(i), 'entry' + i)) got++;
    ok(got === 300 && l.take(ua(9999), 'entry5') && !l.take(ua(9999), 'entry1999'), 'behind a tunnel: a program with a new browser name each time gets 300 different numbers an hour, and what is open stays open for the others');
    let one = 0; for (let i = 0; i < 70; i++) if (l.take(ua(7777), 'entry5')) one++; ok(one === 60, 'one browser: 60 an hour');
    let named = 0; for (let i = 0; i < 400; i++) if (l.take('10.0.0.' + i, 'x' + i)) named++; ok(named === 400, 'visitors with an address of their own are not counted together');
  }
  { let at = 1e12; const l = require('./clientip').limiter(1, 3600000, { now: () => at }); l.take('a'); at -= 5 * 86400000; ok(l.take('a') && !l.take('a'), 'a clock put back does not keep a visitor out for days'); }
  // Five new entries an hour from one address, and no more.
  let codes = []; for (let i = 0; i < 6; i++) codes.push((await pub('POST', '/api/professionals', person({ name: 'Person ' + 'abcdef'[i], phone: '900000010' + i }), '2.2.2.2')).s);
  ok(codes.join() === '201,201,201,201,201,429', 'five stored entries an hour from one address: ' + codes.join());
  // A file cut short by a power failure: the directory starts empty, and what was in the file is kept.
  const whole = fs.readFileSync(file, 'utf8'); fs.writeFileSync(file, whole.slice(0, whole.length >> 1));
  const err = console.error; console.error = () => {}; api = start();
  r = await pub('POST', '/api/professionals', person(), '3.3.3.3'); console.error = err;
  const copy = fs.readdirSync(d).find((n) => n.startsWith('professionals.json.damaged-'));
  ok(r.s === 201 && copy && fs.readFileSync(path.join(d, copy), 'utf8') === whole.slice(0, whole.length >> 1), 'a damaged file is not written over: it is kept beside the new one');
  fs.rmSync(d, { recursive: true, force: true });
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-prof-'));
const port = pickPort(6000, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-prof' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text };
};
(async () => {
  await direct();
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t = (await j('POST', '/api/admin/login', { password: 'testpw-prof' })).j.token;
  let r = await j('GET', '/api/professionals');
  ok(r.s === 200 && r.j.professions.length >= 3 && r.j.languages.length >= 3, 'GET /api/professionals: the professions and languages');
  r = await j('POST', '/api/professionals', person({ consent: false })); ok(r.s === 400 && r.j.field === 'consent', 'POST without consent: 400');
  r = await j('POST', '/api/professionals', person()); const id = r.j.id; ok(r.s === 201 && id, 'POST stores an entry');
  r = await j('GET', '/api/professionals/list'); ok(r.j.total === 0, 'a waiting entry is not shown');
  r = await j('GET', '/api/professionals/' + id); ok(r.s === 404, 'a waiting entry cannot be opened');
  r = await j('GET', '/api/admin/professionals', null, t); ok(r.j.items.length === 1 && r.j.items[0].registration === 'P/1234/2015' && r.j.counts.pending === 1, 'the admin sees it, with its registration number');
  r = await j('GET', '/api/admin/stats', null, t); ok(r.j.professionalsPending === 1, 'stats: the waiting count for the menu');
  r = await j('POST', `/api/admin/professionals/${id}/approve`, null, t); ok(r.s === 200 && r.j.status === 'approved', 'approve');
  r = await j('POST', '/api/professionals', person({ name: 'Dr Gurpreet Singh', profession: 'doctor', city: 'Amritsar' })); const id2 = r.j.id;
  await j('POST', `/api/admin/professionals/${id2}/approve`, null, t);
  r = await j('GET', '/api/professionals/list'); ok(r.j.total === 2 && !JSON.stringify(r.j).includes('9876') && !JSON.stringify(r.j).includes('P/1234'), 'the list holds no phone and no registration number');
  r = await j('GET', '/api/professionals/list?profession=doctor'); ok(r.j.items.length === 1 && r.j.items[0].city === 'Amritsar', 'search by profession');
  r = await j('GET', '/api/professionals/list?city=chandigarh'); ok(r.j.items.length === 1 && r.j.items[0].name === 'Harpreet Kaur', 'search by city, any capitals');
  r = await j('GET', '/api/professionals/' + id); ok(r.s === 200 && r.j.phone === '+919876543210' && !('registration' in r.j), 'one entry gives the phone but never the registration number');
  r = await j('PUT', `/api/admin/professionals/${id}`, { city: 'Ludhiana' }, t); ok(r.s === 200 && r.j.city === 'Ludhiana', 'admin edits a city');
  r = await j('POST', `/api/admin/professionals/${id}/hide`, null, t); ok(r.j.status === 'hidden', 'hide');
  r = await j('GET', '/api/professionals/list'); ok(r.j.total === 1, 'a hidden entry is gone from the app');
  r = await j('POST', `/api/admin/professionals/${id}/show`, null, t); ok(r.j.status === 'approved', 'show again');
  r = await j('PUT', '/api/admin/professionals/professions', { professions: [{ id: 'doctor', en: 'Doctor', pa: 'ਡਾਕਟਰ', hi: 'डॉक्टर' }, { en: 'Pilot', pa: 'ਪਾਇਲਟ', hi: 'पायलट' }] }, t);
  ok(r.s === 400 && /Advocate/.test(r.j.error), 'a profession with people listed cannot be removed');
  r = await j('PUT', '/api/admin/professionals/professions', { professions: [...pro, { en: 'Pilot', pa: 'ਪਾਇਲਟ', hi: 'पायलट' }] }, t); ok(r.s === 200 && r.j.professions.some((x) => x.id === 'pilot'), 'a new profession is added');
  r = await j('POST', '/api/professionals', person({ name: 'Captain Jaswant', profession: 'pilot', city: 'Delhi' })); ok(r.s === 201, 'the new profession can be chosen at once');
  r = await j('DELETE', `/api/admin/professionals/${id2}`, null, t); ok(r.s === 200 && (await j('GET', '/api/professionals/list')).j.total === 1, 'delete');
  r = await j('GET', '/api/admin/overview', null, t); ok(r.j.waiting.professionals === 1 && Array.isArray(r.j.damaged) && !r.j.damaged.length, 'Overview: the entries waiting for approval');
  // Undo of a rejection, then Undo of that; History lists the part.
  const lastOf = async () => (await j('GET', '/api/admin/changes?area=professionals&item=' + id, null, t)).j;
  await j('POST', `/api/admin/professionals/${id}/reject`, null, t); let ch = await lastOf();
  ok(ch.areas.some((x) => x.id === 'professionals') && ch.items[0].canUndo, 'Changes: Professionals has a History of its own');
  await j('POST', '/api/admin/changes/undo', { id: ch.items[0].id }, t); ok((await j('GET', '/api/professionals/' + id)).s === 200, 'Undo of a rejection: public again');
  ch = await lastOf(); r = await j('POST', '/api/admin/changes/undo', { id: ch.items[0].id }, t); ok(r.s === 200 && (await j('GET', '/api/professionals/' + id)).s === 404, 'the undoing can be undone too');
  const page = await (await fetch(base + '/admin')).text();
  ok(page.includes('id="navProfessionals"') && page.includes('function showProfessionals'), 'the dashboard has the Professionals page');
  ok(/function showProfessionals\(\)(?:(?!function prEdit)[\s\S])*wireHistory\(\);/.test(page), 'its History buttons are connected');
  // The box of professions: a name can be put right while people are listed under it.
  const prProfessions = new Function(`${page.slice(page.indexOf('function prProfessions('), page.indexOf('async function showProfessionals()'))}; return prProfessions;`)();
  const old = [{ id: 'advocate', en: 'Advocate', pa: 'ਵਕੀਲ', hi: 'वकील' }, { id: 'pilot', en: 'Pilot', pa: '', hi: '' }], ids = (t) => prProfessions(t, old).map((x) => x.id || '-').join();
  ok(ids('Lawyer | ਵਕੀਲ | वकील\nPilot') === 'advocate,pilot' && ids('Advocate\nAir pilot') === 'advocate,pilot' && ids('Pilot\nAdvocate') === 'pilot,advocate' && ids('Advocate\nPilot\nNurse') === 'advocate,pilot,-' && ids('Pilot') === 'pilot' && ids('Nurse\nPilot') === 'advocate,pilot', 'professions: a renamed line keeps its people, a new line is new');
  ok(!/Harpreet|9876|P\/1234|testpw/.test(logs), 'the server log holds no names, phones or passwords');
  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\nprofessionals: all passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
