// Punjabi and Sikh Professionals (feat_professionals): a directory where advocates, doctors, chartered accountants and other
// professionals list themselves so the sangat can find them by profession and city. The app side is app/professionals.
//
// Nothing shows until an admin approves it (Professionals page in the dashboard). The public API never returns a waiting,
// rejected or hidden entry. The phone number is only in one entry's own answer (rate limited), not in a list page, so the
// directory cannot be copied a page at a time. The registration number (bar council, medical council, ICAI ...) is kept
// for the admin to check and is never sent to the public. Nothing is verified by this app: it says so on the screen.
//
// Public API (404 while feat_professionals is off):
//   GET  /api/professionals                    -> { on, professions, limits }
//   GET  /api/professionals/list?profession=&city=&q=&offset=&limit= -> { items, total, offset, limit, cities }
//   GET  /api/professionals/:id                -> one public entry with its phone (rate limited), else 404
//   POST /api/professionals                    { name, profession, city, experience, languages, phone, registration, consent:true }
//                                              -> 201 { ok, message, id }   (stored as pending; rate limited)
// Admin API (dashboard sign-in):
//   GET    /api/admin/professionals?status=pending|approved|hidden|rejected|all&q=  -> { items, counts, professions, on }
//   PUT    /api/admin/professionals/:id        edit any field (checked by the same rules)
//   POST   /api/admin/professionals/:id/approve|hide|show|reject
//   DELETE /api/admin/professionals/:id        (Undo can put it back for 24 hours; ?forever=1 keeps no copy)
//   GET    /api/admin/professionals/professions   the editable list of professions
//   PUT    /api/admin/professionals/professions   { professions: [{ id?, en, pa, hi }] }  (a profession still in use cannot be removed)
// File in DATA_DIR (never committed): professionals.json { people: [...], professions: [...] }. Request bodies are never logged.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { plain } = require('./feedback');
const { NO_LOG, rowSteps } = require('./changelog');
const { KEEP_MS } = require('./undostore');

const DEFAULT_PROFESSIONS = [
  { id: 'advocate', en: 'Advocate', pa: 'ਵਕੀਲ', hi: 'वकील' },
  { id: 'doctor', en: 'Doctor', pa: 'ਡਾਕਟਰ', hi: 'डॉक्टर' },
  { id: 'chartered-accountant', en: 'Chartered Accountant', pa: 'ਚਾਰਟਰਡ ਅਕਾਊਂਟੈਂਟ', hi: 'चार्टर्ड अकाउंटेंट' },
  { id: 'engineer', en: 'Engineer', pa: 'ਇੰਜੀਨੀਅਰ', hi: 'इंजीनियर' },
  { id: 'teacher', en: 'Teacher', pa: 'ਅਧਿਆਪਕ', hi: 'शिक्षक' },
  { id: 'architect', en: 'Architect', pa: 'ਆਰਕੀਟੈਕਟ', hi: 'आर्किटेक्ट' },
  { id: 'dentist', en: 'Dentist', pa: 'ਦੰਦਾਂ ਦਾ ਡਾਕਟਰ', hi: 'दंत चिकित्सक' },
  { id: 'company-secretary', en: 'Company Secretary', pa: 'ਕੰਪਨੀ ਸੈਕਟਰੀ', hi: 'कंपनी सचिव' },
  { id: 'financial-adviser', en: 'Financial adviser', pa: 'ਵਿੱਤੀ ਸਲਾਹਕਾਰ', hi: 'वित्तीय सलाहकार' },
  { id: 'counsellor', en: 'Counsellor', pa: 'ਸਲਾਹਕਾਰ', hi: 'परामर्शदाता' },
];
const LIMITS = { name: 80, city: 60, experienceMax: 70, languages: 6, phone: 20, registration: 40, professionName: 50, professions: 80, pending: 300, query: 80, page: 50 };
const LANGUAGES = [{ id: 'pa', en: 'Punjabi', pa: 'ਪੰਜਾਬੀ', hi: 'पंजाबी' }, { id: 'en', en: 'English', pa: 'ਅੰਗਰੇਜ਼ੀ', hi: 'अंग्रेज़ी' }, { id: 'hi', en: 'Hindi', pa: 'ਹਿੰਦੀ', hi: 'हिंदी' }, { id: 'ur', en: 'Urdu', pa: 'ਉਰਦੂ', hi: 'उर्दू' }];
const STATUSES = ['pending', 'approved', 'hidden', 'rejected'];
const EDITABLE = ['name', 'profession', 'city', 'experience', 'languages', 'phone', 'registration'];
const THANKS = 'Thank you. Your details are with us and will be checked before anyone sees them.';

const fieldError = (field, msg) => Object.assign(new Error(msg), { field });
const fold = (s) => String(s || '').normalize('NFC').toLowerCase();
const rawText = (v, field, label, max, min = 2) => {
  const s = plain(v, max);
  if (typeof v !== 'string' || s.length < min) throw fieldError(field, `${label} is needed (at least ${min} letters).`);
  if (v.trim().length > max) throw fieldError(field, `${label} can be at most ${max} characters.`);
  return s;
};
function cleanPhone(v) {
  const s = String(v == null ? '' : v).replace(/[\s\-().]/g, '');
  if (!/^\+?\d{7,15}$/.test(s)) throw fieldError('phone', 'Enter a phone number with 7 to 15 digits (a + at the start is fine).');
  return s;
}
const hashId = () => crypto.randomBytes(8).toString('hex');
const slug = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);

// professions: [{ id, en, pa, hi }]. A person's own words are checked against it so "Docter" cannot be made up.
function cleanProfessions(list) {
  if (!Array.isArray(list) || !list.length) throw fieldError('professions', 'There must be at least one profession.');
  if (list.length > LIMITS.professions) throw fieldError('professions', `At most ${LIMITS.professions} professions.`);
  const seen = new Set();
  return list.map((x) => {
    const en = plain(x && x.en, LIMITS.professionName);
    if (en.length < 2) throw fieldError('professions', 'Each profession needs its English name.');
    const pa = plain(x && x.pa, LIMITS.professionName), hi = plain(x && x.hi, LIMITS.professionName);
    let id = slug(x && x.id) || slug(en) || 'p' + hashId().slice(0, 6);
    while (seen.has(id)) id += '-2';
    seen.add(id);
    return { id, en, pa, hi };
  });
}

function cleanPerson(input, professions, { requireConsent = true } = {}) {
  const v = input && typeof input === 'object' ? input : {};
  if (requireConsent && v.consent !== true) throw fieldError('consent', 'Please tick the box to agree that your name, profession, city and phone are shown to everyone.');
  const profession = String(v.profession || '');
  if (!professions.some((p) => p.id === profession)) throw fieldError('profession', 'Choose a profession from the list.');
  const exp = Number(v.experience);
  if (!Number.isInteger(exp) || exp < 0 || exp > LIMITS.experienceMax) throw fieldError('experience', `Years of experience must be a whole number from 0 to ${LIMITS.experienceMax}.`);
  const known = LANGUAGES.map((l) => l.id);
  const languages = [...new Set(Array.isArray(v.languages) ? v.languages.map(String) : [])].filter((l) => known.includes(l));
  if (!languages.length || (Array.isArray(v.languages) && v.languages.length > LIMITS.languages)) throw fieldError('languages', 'Choose the languages you work in.');
  return {
    name: rawText(v.name, 'name', 'Your name', LIMITS.name), profession, city: rawText(v.city, 'city', 'Your city', LIMITS.city),
    experience: exp, languages, phone: cleanPhone(v.phone), registration: rawText(v.registration, 'registration', 'Your registration number', LIMITS.registration, 3),
  };
}

const publicItem = (p) => ({ id: p.id, name: p.name, profession: p.profession, city: p.city, experience: p.experience, languages: p.languages });
const publicOne = (p) => ({ ...publicItem(p), phone: p.phone });
const isVisible = (p) => p.status === 'approved';
const matches = (p, q) => !q || fold([p.name, p.city, p.profession].join(' ')).includes(fold(q));

function limiter(max, windowMs) {
  const seen = new Map();
  return { take(k) { const now = Date.now(); const a = (seen.get(k) || []).filter((t) => now - t < windowMs); if (a.length >= max) { seen.set(k, a); return false; } a.push(now); seen.set(k, a); return true; } };
}

function routes({ dataDir, send, body, clientIp, config, clock = Date.now, changes = NO_LOG }) {
  const f = path.join(dataDir, 'professionals.json');
  const read = () => {
    try {
      const v = JSON.parse(fs.readFileSync(f, 'utf8'));
      return { people: Array.isArray(v.people) ? v.people.filter((p) => p && p.id) : [], professions: Array.isArray(v.professions) && v.professions.length ? v.professions : DEFAULT_PROFESSIONS };
    } catch { return { people: [], professions: DEFAULT_PROFESSIONS }; }
  };
  const state = read();
  const save = () => { fs.writeFileSync(f + '.tmp', JSON.stringify(state, null, 1), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); };
  const isOn = () => { try { return (config() || {}).feat_professionals === 'on'; } catch { return false; } };
  const reply = (res, code, v) => send(res, code, v);
  const submits = limiter(5, 3600000), views = limiter(60, 3600000);
  const counts = () => ({ pending: state.people.filter((p) => p.status === 'pending').length, approved: state.people.filter((p) => p.status === 'approved').length, hidden: state.people.filter((p) => p.status === 'hidden').length, rejected: state.people.filter((p) => p.status === 'rejected').length, total: state.people.length });
  const professionNames = () => state.professions;
  const cityList = (profession) => {
    const m = new Map();
    for (const p of state.people) if (isVisible(p) && (!profession || p.profession === profession)) { const k = fold(p.city); m.set(k, { name: p.city, count: ((m.get(k) || {}).count || 0) + 1 }); }
    return [...m.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  };
  // Undo (Changes page): one step holds a person as it was, kept 24 hours (backend/undostore.js).
  const undoDoc = () => ({ read: () => ({ people: state.people }), save: (v) => { state.people = v.people; save(); } });
  function recorded(id, change) {
    const before = state.people.map((p) => (p.id === id ? JSON.parse(JSON.stringify(p)) : p));
    change();
    changes.noteSteps('professionals', rowSteps(['people'], before, state.people, (p) => p.id === id), { keep: { until: Date.now() + KEEP_MS, subject: 'professionals:' + id } });
  }

  async function publicRoute(req, res, parts, url) {
    if (!isOn()) return reply(res, 404, { error: 'Professionals is turned off' });
    if (!parts[2]) {
      if (req.method === 'GET') return reply(res, 200, { on: true, professions: professionNames(), languages: LANGUAGES, limits: LIMITS });
      if (req.method === 'POST') {
        if (!submits.take(clientIp(req))) return reply(res, 429, { error: 'Please try again a little later.' });
        const v = await body(req, 4000);
        if (state.people.filter((p) => p.status === 'pending').length >= LIMITS.pending) return reply(res, 503, { error: 'Too many are waiting to be checked. Please try again in a few days.' });
        const clean = cleanPerson(v, state.professions);
        const now = clock();
        const p = { id: 'pr' + hashId(), ...clean, status: 'pending', createdAt: now, updatedAt: now };
        state.people.push(p); save();
        return reply(res, 201, { ok: true, message: THANKS, id: p.id });
      }
      return reply(res, 404, { error: 'not found' });
    }
    if (req.method !== 'GET') return reply(res, 404, { error: 'not found' });
    if (parts[2] === 'list' && !parts[3]) {
      const q = url.searchParams, profession = String(q.get('profession') || ''), city = String(q.get('city') || '');
      const text = String(q.get('q') || '').slice(0, LIMITS.query);
      const offset = Math.max(0, parseInt(q.get('offset'), 10) || 0), limit = Math.min(LIMITS.page, Math.max(1, parseInt(q.get('limit'), 10) || 20));
      const all = state.people.filter((p) => isVisible(p) && (!profession || p.profession === profession) && (!city || fold(p.city) === fold(city)) && matches(p, text))
        .sort((a, b) => b.experience - a.experience || a.name.localeCompare(b.name));
      return reply(res, 200, { items: all.slice(offset, offset + limit).map(publicItem), total: all.length, offset, limit, cities: cityList(profession) });
    }
    if (!parts[3]) {
      if (!views.take(clientIp(req))) return reply(res, 429, { error: 'Please try again a little later.' });
      const p = state.people.find((x) => x.id === parts[2]);
      return p && isVisible(p) ? reply(res, 200, publicOne(p)) : reply(res, 404, { error: 'This entry is not there.' });
    }
    return reply(res, 404, { error: 'not found' });
  }

  const adminItem = (p) => ({ ...p });
  async function adminRoute(req, res, parts, url) {
    const now = clock();
    if (req.method === 'GET' && !parts[3]) {
      const status = String(url.searchParams.get('status') || 'pending'), q = String(url.searchParams.get('q') || '').slice(0, LIMITS.query);
      if (status !== 'all' && !STATUSES.includes(status)) return reply(res, 400, { error: 'Unknown status', field: 'status' });
      const items = state.people.filter((p) => (status === 'all' || p.status === status) && matches(p, q)).sort((a, b) => b.createdAt - a.createdAt);
      return reply(res, 200, { items: items.map(adminItem), counts: counts(), professions: professionNames(), languages: LANGUAGES, on: isOn(), limits: LIMITS });
    }
    if (parts[3] === 'professions' && !parts[4]) {
      if (req.method === 'GET') return reply(res, 200, { professions: professionNames() });
      if (req.method === 'PUT') {
        const v = await body(req, 20000);
        const next = cleanProfessions(v.professions);
        const gone = state.professions.filter((p) => !next.some((n) => n.id === p.id) && state.people.some((x) => x.profession === p.id));
        if (gone.length) throw fieldError('professions', `${gone.map((g) => g.en).join(', ')} still has people listed. Move or delete them first.`);
        state.professions = next; save(); changes.say('Professionals: the list of professions changed');
        return reply(res, 200, { professions: state.professions });
      }
      return reply(res, 404, { error: 'not found' });
    }
    const find = () => state.people.find((x) => x.id === parts[3]);
    let p = find();
    if (!p) return reply(res, 404, { error: 'That entry is not there (it may have been deleted).' });
    const action = parts[4] || '';
    if (req.method === 'PUT' && !action) {
      const input = await body(req, 4000);
      if (!(p = find())) return reply(res, 404, { error: 'That entry is not there (it may have been deleted).' });
      if (input._seen && input._seen !== p.updatedAt) return reply(res, 409, { error: 'Somebody else changed this entry after you opened it. Nothing was saved.' });
      const clean = cleanPerson(Object.fromEntries(EDITABLE.map((k) => [k, k in input ? input[k] : p[k]])), state.professions, { requireConsent: false });
      recorded(p.id, () => { Object.assign(p, clean, { updatedAt: now }); save(); });
      changes.say(`Professionals ${p.id}: changed`, p.id);
      return reply(res, 200, adminItem(p));
    }
    const set = (status) => { recorded(p.id, () => { p.status = status; p.updatedAt = now; save(); }); changes.say(`Professionals ${p.id}: ${status}`, p.id); return reply(res, 200, adminItem(p)); };
    if (req.method === 'POST' && action === 'approve') return set('approved');
    if (req.method === 'POST' && action === 'show') return set('approved');
    if (req.method === 'POST' && action === 'hide') return set('hidden');
    if (req.method === 'POST' && action === 'reject') return set('rejected');
    if (req.method === 'DELETE' && !action) {
      const forever = url.searchParams.get('forever') === '1';
      changes.say(`Professionals ${p.id}: deleted${forever ? ' for good' : ''}`, p.id);
      recorded(p.id, () => { state.people = state.people.filter((x) => x.id !== p.id); save(); });
      if (forever) changes.final('Deleted for good: nothing was kept to put back.');
      return reply(res, 200, { ok: true });
    }
    return reply(res, 404, { error: 'not found' });
  }

  return { publicRoute, adminRoute, undoDoc, counts, rows: () => ({ people: state.people, professions: state.professions }) };
}

module.exports = { DEFAULT_PROFESSIONS, LANGUAGES, LIMITS, STATUSES, THANKS, cleanPerson, cleanProfessions, publicItem, publicOne, routes };
