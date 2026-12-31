// Tests for backend/names.js, the seed data and backend/scripts/seed-names.js. Run: node names.test.js
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawnSync } = require('child_process');
const N = require('./names');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'names.json'), 'utf8'));

test('first Gurmukhi letter: vowels go to their carrier, dotted letters to the plain letter', () => {
  assert.equal(N.akharOf('ਹਰਪ੍ਰੀਤ'), 'ਹ');
  assert.equal(N.akharOf('ਅੰਮ੍ਰਿਤ'), 'ਅ');
  assert.equal(N.akharOf('ਆਤਮ'), 'ਅ');
  assert.equal(N.akharOf('ਇਸ਼ਮੀਤ'), 'ੲ');
  assert.equal(N.akharOf('ਏਕਮ'), 'ੲ');
  assert.equal(N.akharOf('ਉੱਤਮ'), 'ੳ');
  assert.equal(N.akharOf('ਊਧਮ'), 'ੳ');
  assert.equal(N.akharOf('ਸ਼ੇਰ'), 'ਸ');
  assert.equal(N.akharOf('ਸ਼ੇਰ'), 'ਸ'); // ਸ + nukta written as two characters
  assert.equal(N.akharOf('ਜ਼ੋਰਾਵਰ'), 'ਜ');
  assert.equal(N.akharOf('ਫ਼ਤਿਹ'), 'ਫ');
  assert.equal(N.akharOf(' ਖ਼ੁਸ਼ੀ'), 'ਖ');
  assert.equal(N.akharOf('Harpreet'), '');
  assert.equal(N.akharOf(''), '');
  assert.equal(N.AKHAR.length, 35);
});
test('roman keys treat common spelling variants as the same name', () => {
  assert.equal(N.romanKey('Harjeet'), N.romanKey('Harjit'));
  assert.equal(N.romanKey('Jaswinder'), N.romanKey('Jasvinder'));
  assert.equal(N.romanKey('Gurnaam'), N.romanKey('Gurnam'));
  assert.equal(N.romanKey('Anoop'), N.romanKey('Anup'));
  assert.notEqual(N.romanKey('Harbir'), N.romanKey('Harvir'));
  assert.equal(N.gurmukhiKey('ਚੜ੍ਹਦੀ ਕਲਾ'), 'ਚੜ੍ਹਦੀਕਲਾ');
});

test('seed: 1000+ names, no duplicates by id, Gurmukhi or roman spelling', () => {
  assert.ok(seed.length >= 1000, `only ${seed.length}`);
  assert.deepEqual(N.problems(seed), []);
});
test('seed: the first 70 names are unchanged in shape; every new name is complete and marked needs review', () => {
  const old = seed.filter((r) => !r.review), fresh = seed.filter((r) => r.review);
  assert.equal(old.length, 70);
  assert.deepEqual(old.map((r) => r.id), Array.from({ length: 70 }, (_, i) => `n${i + 1}`));
  assert.ok(old.every((r) => Object.keys(r).join() === 'id,name,meaning,meaningPa,meaningHi,gender,gurmukhi,pronunciation'));
  assert.ok(fresh.length >= 930);
  assert.deepEqual(N.problems(fresh, { strict: true }), []);
  assert.ok(fresh.every((r) => /^(Gurbani words?|Sikh history|Punjabi tradition)\b/.test(r.origin)), 'origin note');
});
test('seed: every name has a Punjabi and a Hindi meaning, each in its own script, and the same English always reads the same', () => {
  const one = new Map();
  for (const r of seed) {
    assert.ok(r.meaningPa && /^[\u0A00-\u0A7F\s,;()‘’-]+$/.test(r.meaningPa), `${r.id} Punjabi: ${r.meaningPa}`);
    assert.ok(r.meaningHi && /^[\u0900-\u097F\s,;()‘’-]+$/.test(r.meaningHi), `${r.id} Hindi: ${r.meaningHi}`);
    // A Guru, a Bhagat or a Bhai is named with ਜੀ / जी.
    if (/remembers|after Bebe|the name of one/i.test(r.meaning)) assert.ok(/ ਜੀ/.test(r.meaningPa) && / जी/.test(r.meaningHi), `${r.id}: ਜੀ`);
    if (r.id === 'n21') continue; // Amandeep: aman is calm, sukh in Sukhdeep is peace; the English says "peace" for both
    const was = one.get(r.meaning); if (was) assert.deepEqual([r.meaningPa, r.meaningHi], was, r.id); else one.set(r.meaning, [r.meaningPa, r.meaningHi]);
  }
});
test('a meaning is found also when the dot under a letter is left out, or the other sign for "o" is written', () => {
  const list = require('../src/data/seed/names.json'), total = (q) => N.queryNames(list, { q, scoped: true }).total;
  for (const [typed, full] of [['ਜਿੰਦਗੀ', 'ਜ਼ਿੰਦਗੀ'], ['जिंदगी', 'ज़िंदगी'], ['ਖੁਸ਼ੀ', 'ਖ਼ੁਸ਼ੀ'], ['ਰੋਸ਼ਨੀ', 'ਰੌਸ਼ਨੀ'], ['इज्जत', 'इज़्ज़त']]) { assert.ok(total(full) > 3, full); assert.ok(total(typed) >= total(full) - 3, `${typed}: ${total(typed)} of ${total(full)}`); }
});

test('the Punjabi and Hindi meanings are searched as they are written: words in English letters find no more names than before', () => {
  const before = seed.map(({ meaningPa, meaningHi, ...r }) => r);
  for (const scoped of [false, true]) for (const q of ['lion', 'man', 'sun', 'har', 'dil', 'star', 'veer', 'raj', 'jot']) {
    assert.equal(N.queryNames(seed, { q, scoped }).total, N.queryNames(before, { q, scoped }).total, `${q} ${scoped}`);
  }
  const { names } = N.queryNames(seed, { q: 'ਮਨ', scoped: true, limit: 100 }), was = new Set(N.queryNames(before, { q: 'ਮਨ', scoped: true, limit: 100 }).names.map((r) => r.id));
  for (const r of names) if (!was.has(r.id)) assert.ok(/(^|[\s,;(-])ਮਨ/.test(r.meaningPa), `${r.name}: ${r.meaningPa}`);
});
test('search finds a name by its Punjabi or Hindi meaning, with and without the wider search', () => {
  for (const scoped of [false, true]) for (const [q, name] of [['ਕੇਸਰ', 'Kesar'], ['ਗੁਰੂ ਨਾਲ ਪਿਆਰ', 'Gurpreet'], ['चाँदनी', 'Mehtab'], ['सुबह की ओस', 'Shabnam'], ['हीरा', 'Heera']]) {
    assert.ok(N.queryNames(seed, { q, scoped, limit: 100 }).names.some((r) => r.name === name), `${q} ${scoped}`);
  }
});
test('seed: boys, girls and unisex names, and names for most first letters', () => {
  const by = (g) => seed.filter((r) => r.gender === g).length;
  assert.ok(by('M') >= 200 && by('F') >= 120 && by('U') >= 300, `M ${by('M')} F ${by('F')} U ${by('U')}`);
  const letters = new Set(seed.map((r) => r.letter || N.akharOf(r.gurmukhi)));
  assert.ok(letters.size >= 20, `${letters.size} letters`);
  assert.ok(seed.every((r) => N.akharOf(r.gurmukhi)), 'every name starts with a Gurmukhi letter');
});
test('seed: no names of the Gurus and no names of God used as a personal name', () => {
  const banned = ['nanak', 'angad', 'amardas', 'ramdas', 'arjan', 'arjun', 'hargobind', 'harrai', 'harkrishan', 'teghbahadur', 'gobind', 'gobindsingh',
    'waheguru', 'akal', 'onkar', 'ikonkar', 'kartar', 'nirankar', 'niranjan', 'ram', 'hari', 'gopal', 'madho', 'mohan', 'rab', 'allah', 'khuda', 'bhagwan', 'prabhu', 'satguru'];
  const hits = seed.filter((r) => r.review && banned.includes(N.romanKey(r.name)));
  assert.deepEqual(hits.map((r) => r.name), []);
  assert.ok(!seed.some((r) => /ਵਾਹਿਗੁਰੂ/.test(r.gurmukhi) || /^(ਨਾਨਕ|ਗੋਬਿੰਦ|ਅਰਜਨ|ਅੰਗਦ)$/.test(r.gurmukhi)));
});

test('query: search, gender, first letter and paging', () => {
  const all = N.queryNames(seed, {});
  assert.equal(all.total, seed.length);
  assert.equal(all.names.length, N.PAGE);
  const names = all.names.map((r) => r.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
  const p2 = N.queryNames(seed, { offset: 50, limit: 50 });
  assert.notEqual(p2.names[0].id, all.names[0].id);
  assert.equal(N.queryNames(seed, { limit: 999 }).names.length, N.MAX_PAGE);
  const ha = N.queryNames(seed, { letter: 'ਹ', limit: 100 });
  assert.ok(ha.total > 20 && ha.names.every((r) => r.letter === 'ਹ'));
  assert.equal(ha.total, all.letters['ਹ']);
  const boys = N.queryNames(seed, { gender: 'M', limit: 100 });
  assert.ok(boys.names.every((r) => r.gender !== 'F'));
  assert.ok(N.queryNames(seed, { gender: 'U', limit: 100 }).names.every((r) => r.gender === 'U'));
  assert.ok(N.queryNames(seed, { q: 'harjit' }).names.some((r) => r.name === 'Harjeet'));
  assert.ok(N.queryNames(seed, { q: 'lotus' }).total >= 3);
  assert.ok(N.queryNames(seed, { q: 'ਸਿਮਰਨ' }).names.some((r) => r.name === 'Simran'));
  assert.ok(N.queryNames(seed, { q: 'sikh history' }).total >= 20);
  assert.equal(N.queryNames(seed, { q: 'zzzz' }).total, 0);
  // Names without a stored letter (the first 70) get it from their spelling.
  assert.equal(N.queryNames(seed, { ids: 'n1' }).names[0].letter, 'ਹ');
});
test('query string checks', () => {
  const p = (s) => N.parseQuery(new URLSearchParams(s));
  assert.equal(p('').opts.limit, 50);
  assert.equal(p('gender=X').field, 'gender');
  assert.equal(p('letter=H').field, 'letter');
  assert.equal(p('offset=-1').field, 'offset');
  assert.equal(p('limit=0').field, 'limit');
  assert.equal(p('letter=' + encodeURIComponent('ਹ')).opts.letter, 'ਹ');
});
test('dashboard field checks', () => {
  assert.equal(N.checkLetter('ਹ', { gurmukhi: 'ਹਰਪ੍ਰੀਤ' }), '');
  assert.match(N.checkLetter('ਸ', { gurmukhi: 'ਹਰਪ੍ਰੀਤ' }), /starts with ਹ/);
  assert.match(N.checkLetter('H', {}), /Gurmukhi letter/);
  assert.equal(N.checkGurmukhi('ਹਰਪ੍ਰੀਤ'), '');
  assert.ok(N.checkGurmukhi('Harpreet ਹ'));
  assert.equal(N.fill({ gurmukhi: 'ਅਮਨ' }).letter, 'ਅ');
  assert.equal(N.fill({ gurmukhi: 'ਅਮਨ', letter: 'ਅ' }).letter, 'ਅ');
});

test('merge: adds only missing names, keeps owner edits, twice adds nothing twice', () => {
  const stored = [
    { id: 'n1', name: 'Harpreet', meaning: 'Edited by the owner', gender: 'F', gurmukhi: 'ਹਰਪ੍ਰੀਤ' },
    { id: 'x1', name: 'Harjit', meaning: 'Owner added', gender: 'M', gurmukhi: 'ਹਰਜੀਤ' },
  ];
  const s = [
    { id: 'n1', name: 'Harpreet', meaning: 'Seed', gender: 'U', gurmukhi: 'ਹਰਪ੍ਰੀਤ' },
    { id: 'n90', name: 'Harjeet', meaning: 'Seed', gender: 'U', gurmukhi: 'ਹਰਜੀਤ' },
    { id: 'n91', name: 'Navkiran', meaning: 'Seed', gender: 'F', gurmukhi: 'ਨਵਕਿਰਨ' },
    { id: 'n92', name: 'Gurpreet', meaning: 'Same Gurmukhi as n1', gender: 'U', gurmukhi: 'ਹਰਪ੍ਰੀਤ' },
  ];
  const a = N.mergeSeed(stored, s);
  assert.equal(a.added, 1);
  assert.deepEqual(a.rows.slice(0, 2), stored, 'stored rows untouched and in order');
  assert.equal(a.rows[2].id, 'n91');
  assert.equal(stored.length, 2, 'input not changed');
  const b = N.mergeSeed(a.rows, s, a.applied);
  assert.equal(b.added, 0);
  assert.equal(b.rows.length, 3);
  // The owner deletes Navkiran: it is not added back.
  const c = N.mergeSeed(a.rows.filter((r) => r.id !== 'n91'), s, a.applied);
  assert.equal(c.added, 0);
});

test('seed script: idempotent on a real data folder, and keeps deleted and edited names as the owner left them', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-names-'));
  const run = (...args) => spawnSync(process.execPath, [path.join(__dirname, 'scripts', 'seed-names.js'), ...args], { env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' });
  try {
    // A server that started before this release: it holds the first 70 names, one edited and one deleted by the owner.
    const old = seed.filter((r) => !r.review).map((r) => (r.id === 'n2' ? { ...r, meaning: 'Owner wording' } : r)).filter((r) => r.id !== 'n3');
    old.push({ id: 'abc123', name: 'Harjeet', meaning: 'Owner added', gender: 'M', gurmukhi: 'ਹਰਜੀਤ' });
    fs.writeFileSync(path.join(dir, 'names.json'), JSON.stringify(old));
    let r = run('--dry');
    assert.equal(r.status, 0, r.stderr);
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'names.json'), 'utf8')).length, old.length, 'dry run writes nothing');
    r = run();
    assert.equal(r.status, 0, r.stderr);
    const after = JSON.parse(fs.readFileSync(path.join(dir, 'names.json'), 'utf8'));
    assert.deepEqual(after.slice(0, old.length), old, 'stored names unchanged and first');
    assert.ok(!after.some((x) => x.id === 'n3'), 'a name the owner deleted is not added back');
    assert.equal(after.filter((x) => N.gurmukhiKey(x.gurmukhi) === N.gurmukhiKey('ਹਰਜੀਤ')).length, 1, 'no second Harjeet');
    assert.equal(after.length, old.length + seed.filter((x) => x.review).length - 1);
    assert.deepEqual(N.problems(after), []);
    assert.ok(fs.existsSync(path.join(dir, 'version.json')), 'the app is told to refresh');
    r = run();
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^0 names added/);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'names.json'), 'utf8')), after, 'second run changes nothing');
    // The owner deletes a new name, then the seed runs again: it stays deleted.
    const one = after.find((x) => x.review);
    fs.writeFileSync(path.join(dir, 'names.json'), JSON.stringify(after.filter((x) => x.id !== one.id)));
    r = run();
    assert.match(r.stdout, /^0 names added/);
    // No stored list yet: the whole seed, as the server itself would copy it.
    fs.rmSync(path.join(dir, 'names.json')); fs.rmSync(path.join(dir, 'names-seed.json'));
    r = run();
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'names.json'), 'utf8')).length, seed.length);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
console.log(`${n} tests passed`);
