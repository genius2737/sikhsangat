// Helpers (H38): each person who helps with the dashboard has their own name and password, made by the owner on the
// dashboard's Helpers page. The owner's own password stays ADMIN_PASSWORD. Zero dependencies; tested by helpers.test.js.
//
// DATA_DIR/admin-helpers.json: { helpers: [{ id, name, key, pw, ver, on, createdAt, lastSeen }] }. pw is a scrypt hash with
// its own random salt (backend/accounts.js hash); the password itself is never kept, shown again or written to a log.
// ver changes with a new password or when the helper is switched off, and every sign-in made before then ends at once.
//
// Only the owner may: open Helpers, Import content, Sign out everywhere, My private library, and the daily copies.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { writeAtomic } = require('./atomicjson');
const accounts = require('./accounts');

const PW_MIN = 10, PW_MAX = 200, MAX_HELPERS = 50;
const OWNER = Object.freeze({ id: 'owner', name: 'Owner', owner: true });
const OWNER_ONLY = new Set(['helpers', 'import', 'logout-all', 'local-library', 'daily-copy']);
const fieldError = (field, msg, status = 400) => Object.assign(new Error(msg), { field, status });
const keyOf = (name) => name.normalize('NFC').toLowerCase();

function cleanName(v) {
  const name = typeof v === 'string' ? v.normalize('NFC').replace(/\s+/g, ' ').trim() : '';
  if ([...name].length < 2 || [...name].length > 40 || /[<>"&\p{Cc}]/u.test(name)) throw fieldError('name', 'Give a name of 2 to 40 letters.');
  if (['owner', 'admin'].includes(keyOf(name))) throw fieldError('name', 'That name is kept for you. Please choose another.');
  return name;
}

function create(dataDir, { isOwnerPassword = () => false } = {}) {
  const file = path.join(dataDir, 'admin-helpers.json');
  let list = [];
  try { const v = JSON.parse(fs.readFileSync(file, 'utf8')); list = (Array.isArray(v.helpers) ? v.helpers : []).filter((h) => h && /^[a-f0-9]{16}$/.test(h.id) && h.pw && h.ver); } catch (e) { if (e.code !== 'ENOENT') console.error('admin-helpers.json could not be read: no helper can sign in until it is repaired:', e.message); }
  const save = () => writeAtomic(file, JSON.stringify({ helpers: list }, null, 1), { mode: 0o600 });
  const view = (h) => ({ id: h.id, name: h.name, on: h.on !== false, createdAt: h.createdAt, lastSeen: h.lastSeen || 0 });
  const newVer = () => crypto.randomBytes(9).toString('hex');
  let dummy = null;
  const checkPassword = (pw, name) => {
    if (typeof pw !== 'string' || [...pw].length < PW_MIN) throw fieldError('password', `The password needs at least ${PW_MIN} characters.`);
    if (pw.length > PW_MAX) throw fieldError('password', `The password can be at most ${PW_MAX} characters.`);
    if (isOwnerPassword(pw)) throw fieldError('password', 'That is your own password. Give each helper one of their own.');
    if (keyOf(pw).includes(keyOf(name))) throw fieldError('password', 'The password must not hold the name.');
    return pw;
  };
  const checkFree = (name, id) => { if (list.some((h) => h.key === keyOf(name) && h.id !== id)) throw fieldError('name', 'There is already a helper with that name.', 409); };
  return {
    list: () => list.map(view),
    // The helper with this name and password, or null. An unknown name takes as long to refuse as a wrong password.
    async signIn(name, password) {
      const h = typeof name === 'string' ? list.find((x) => x.key === keyOf(name.replace(/\s+/g, ' ').trim())) : null;
      dummy ??= await accounts.hash(crypto.randomBytes(16).toString('hex'));
      const good = await accounts.verify(typeof password === 'string' && password.length <= PW_MAX ? password : '', h ? h.pw : dummy);
      if (!h || !good || h.on === false || !list.includes(h)) return null;
      h.lastSeen = Date.now(); save();
      return h;
    },
    // For a token: the person as they are now, or null when they were removed or switched off since.
    get(id) { const h = list.find((x) => x.id === id && x.on !== false); return h ? { id: h.id, name: h.name, owner: false, ver: h.ver } : null; },
    async add({ name, password }) {
      const n = cleanName(name); checkFree(n);
      if (list.length >= MAX_HELPERS) throw fieldError('name', `There can be at most ${MAX_HELPERS} helpers.`);
      const pw = await accounts.hash(checkPassword(password, n)); checkFree(n);
      const h = { id: crypto.randomBytes(8).toString('hex'), name: n, key: keyOf(n), pw, ver: newVer(), on: true, createdAt: Date.now() };
      list = [...list, h]; save(); return view(h);
    },
    async change(id, { name, password, on }) {
      const h = list.find((x) => x.id === id); if (!h) return null;
      const n = name === undefined ? h.name : cleanName(name); checkFree(n, id);
      const pw = password === undefined || password === '' ? '' : await accounts.hash(checkPassword(password, n));
      if (!list.includes(h)) return null;
      h.name = n; h.key = keyOf(n); if (pw) { h.pw = pw; h.ver = newVer(); }
      if (typeof on === 'boolean' && on !== (h.on !== false)) { h.on = on; h.ver = newVer(); }
      save(); return view(h);
    },
    remove(id) { const h = list.find((x) => x.id === id); if (!h) return null; list = list.filter((x) => x !== h); save(); return view(h); },
  };
}

module.exports = { create, cleanName, OWNER, OWNER_ONLY, PW_MIN };
