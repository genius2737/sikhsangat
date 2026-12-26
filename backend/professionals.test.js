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
  const page = await (await fetch(base + '/admin')).text();
  ok(page.includes('id="navProfessionals"') && page.includes('function showProfessionals'), 'the dashboard has the Professionals page');
  ok(/function showProfessionals\(\)(?:(?!function prEdit)[\s\S])*wireHistory\(\);/.test(page), 'its History buttons are connected');
  ok(!/Harpreet|9876|P\/1234|testpw/.test(logs), 'the server log holds no names, phones or passwords');
  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\nprofessionals: all passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
