// M47 and M44: new starter rows reach a server that already has data, waiting for review; the owner's edits, approvals and
// deletions stay; a shipped text that named a Guru without respect is corrected only where nobody edited it.
// Run: node backend/startersync.test.js
const assert = require('assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { syncStarters, mergeStarters, textHash, CORRECTED, MOVED, PERMISSION_LISTS } = require('./startersync');
const review = require('./review');

const SEED = path.join(__dirname, '..', 'src', 'data', 'seed');
const seed = (l) => JSON.parse(fs.readFileSync(path.join(SEED, `${l}.json`), 'utf8'));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const inDir = (fn) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-starter-')); try { fn(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } };
const read = (d, f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
const write = (d, f, v) => fs.writeFileSync(path.join(d, f), JSON.stringify(v));

test('a server with the first 49 terms gets the 10 new ones, waiting for review, once', () => inDir((d) => {
  const all = seed('sikh_terms');
  assert.equal(all.length, 59);
  // The owner approved some, reworded one and added one.
  const mine = all.slice(0, 49).map((r, i) => (i < 5 ? { ...r, review: 'checked' } : i === 5 ? { ...r, en: 'My own words' } : r)).concat({ id: 'own', term: 'Mine', en: 'x' });
  write(d, 'sikh_terms.json', mine);
  const r = syncStarters(d, SEED);
  assert.deepEqual(r.sikh_terms, { added: 10, fixed: 0 });
  const now = read(d, 'sikh_terms.json');
  assert.deepEqual(now.slice(0, 50), mine, 'not one stored row is touched');
  assert.ok(now.slice(50).every((x) => x.review === 'needs review'));
  assert.equal(review.gateRows('sikh_terms', now, { feat_sikh_terms: 'on' }, {}).filter((x) => now.slice(50).some((y) => y.id === x.id)).length, 0, 'the public sees none of them yet');
  assert.ok(fs.existsSync(path.join(d, 'version.json')), 'the app is told to refresh');
  assert.deepEqual(syncStarters(d, SEED), {}, 'the next start changes nothing');
  // Deleted by the owner: stays away.
  write(d, 'sikh_terms.json', now.slice(0, 55));
  assert.deepEqual(syncStarters(d, SEED), {});
  assert.equal(read(d, 'sikh_terms.json').length, 55);
}));

test('a new starter row is waiting for review even when the starter file says checked', () => {
  const r = mergeStarters([], [{ id: 'a', review: 'checked' }], {});
  assert.equal(r.rows[0].review, 'needs review');
});

test('a new server: every row counts as delivered, so a row deleted before the next start stays deleted', () => inDir((d) => {
  assert.deepEqual(syncStarters(d, SEED), {});
  assert.ok(!fs.existsSync(path.join(d, 'sakhis.json')), 'the server itself copies the list when it is first read');
  write(d, 'sakhis.json', seed('sakhis').slice(1));
  assert.deepEqual(syncStarters(d, SEED), {});
}));

test('an older server without a record: a missing first sakhi was deleted by the owner; the later ones arrive to be reviewed', () => inDir((d) => {
  write(d, 'sakhis.json', seed('sakhis').slice(2, 10));
  assert.deepEqual(syncStarters(d, SEED).sakhis, { added: 47, fixed: 0 });
  const ids = read(d, 'sakhis.json').map((x) => x.id);
  assert.ok(!ids.includes('s1') && !ids.includes('s2') && ids.includes('s18') && ids.includes('s36'));
}));

test('M44: the shipped texts that said "Nanak" are corrected where nobody edited them, and only there', () => inDir((d) => {
  const old = 'As a young man, Nanak was given money by his father to start a profitable trade. On the road he met a group of holy men who had gone without food for days. Nanak spent the entire sum feeding them and returned home. He called it the truest bargain he could make, because feeding the hungry carries a return that no market can offer. This story is the root of the langar tradition.';
  assert.equal(textHash(old), CORRECTED.sakhis.s1.body, 'the hash is of the text we shipped');
  const s = seed('sakhis').slice(0, 10);
  write(d, 'sakhis.json', s.map((x) => (x.id === 's1' ? { ...x, body: old + '\r\n', lesson: 'My lesson' } : x.id === 's2' ? { ...x, body: 'Guru Nanak stayed with Bhai Lalo, in my words.' } : x)));
  assert.equal(syncStarters(d, SEED).sakhis.fixed, 1);
  const now = read(d, 'sakhis.json');
  assert.equal(now[0].body, s[0].body);
  assert.equal(now[0].lesson, 'My lesson');
  assert.equal(now[1].body, 'Guru Nanak stayed with Bhai Lalo, in my words.');
}));

test('M44: no starter sakhi names a Guru without "Guru" and "Ji", in the three languages', () => {
  for (const s of seed('sakhis')) for (const [k, v] of Object.entries(s)) {
    if (k === 'sources' || typeof v !== 'string') continue;
    assert.ok(!/(?<!Guru )\bNanak\b/.test(v) && !/(?<!ਗੁਰੂ )ਨਾਨਕ(?!ੀ)/.test(v) && !/(?<!गुरु )नानक(?!ी)/.test(v) /* Bebe Nanaki Ji is another person */, `${s.id} ${k}: Nanak without Guru`);
    assert.ok(!/\bGuru (Nanak|Angad|Amar Das|Ram Das|Arjan|Hargobind|Har Rai|Har Krishan|Tegh Bahadur|Gobind Singh)(?! (Dev |Sahib )?Ji)/.test(v), `${s.id} ${k}: a Guru without Ji`);
    assert.ok(!/ਗੁਰੂ (ਨਾਨਕ|ਅੰਗਦ|ਅਰਜਨ)(?! ਦੇਵ ਜੀ)|ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ(?! ਜੀ)|गुरु (नानक|अंगद|अर्जन)(?! देव जी)|गुरु गोबिंद सिंह(?! जी)/.test(v), `${s.id} ${k}`);
  }
  for (const [id, f] of Object.entries(CORRECTED.sakhis)) for (const [k, h] of Object.entries(f)) assert.notEqual(textHash(seed('sakhis').find((x) => x.id === id)[k]), h, `${id} ${k} is corrected in the starter file`);
});

test('a damaged list is left alone, and the others are still checked', () => inDir((d) => {
  fs.writeFileSync(path.join(d, 'sakhis.json'), '{"half');
  write(d, 'sikh_terms.json', seed('sikh_terms').slice(0, 49));
  const err = console.error; console.error = () => {};
  try { assert.deepEqual(Object.keys(syncStarters(d, SEED)), ['sikh_terms']); } finally { console.error = err; }
  assert.equal(fs.readFileSync(path.join(d, 'sakhis.json'), 'utf8'), '{"half');
}));

test('Punjabi and Hindi texts fill empty fields once; the owner\'s text and a field cleared later stay', () => {
  const seedRow = { id: 'p1', summary: 'S', summaryPa: 'ਪ', summaryHi: 'हि', bodyPa: 'ਬ' };
  const stored = [{ id: 'p1', summary: 'S', summaryPa: 'mine' }];
  const a = mergeStarters(stored, [seedRow], { p1: true }, {}, ['summaryPa', 'summaryHi', 'bodyPa']);
  assert.equal(a.rows[0].summaryPa, 'mine');
  assert.equal(a.rows[0].summaryHi, 'हि');
  assert.equal(a.rows[0].bodyPa, 'ਬ');
  const cleared = a.rows.map((r) => ({ ...r, bodyPa: '' }));
  const b = mergeStarters(cleared, [seedRow], a.applied, {}, ['summaryPa', 'summaryHi', 'bodyPa']);
  assert.equal(b.rows[0].bodyPa, '', 'filled once only');
  // The owner rewrote the English: a Punjabi text of the old words would say something else, so none is put there.
  const c = mergeStarters([{ id: 'p1', summary: 'Rewritten by the owner' }], [seedRow], { p1: true }, {}, ['summaryPa', 'summaryHi', 'bodyPa']);
  assert.ok(!c.rows[0].summaryPa && !c.rows[0].summaryHi && c.rows[0].bodyPa === 'ਬ');
});

test('Gurus (not a Review list): only the Punjabi and Hindi fields are filled, no row is added back', () => {
  const r = mergeStarters([{ id: 'g1', summary: 'S' }], [{ id: 'g1', summary: 'S', summaryPa: 'ਪ' }, { id: 'g2', summary: 'new' }], null, {}, ['summaryPa'], false);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].summaryPa, 'ਪ');
});

test('baby names: a running server gets the Punjabi and Hindi meanings once; names the owner changed, added or deleted stay his', () => inDir((d) => {
  const all = seed('names'), old = all.slice(0, 100).map(({ meaningPa, meaningHi, ...r }) => r);
  old[1] = { ...old[1], meaning: 'My own meaning' }; old[2] = { ...old[2], meaningPa: 'ਮੇਰਾ ਅਰਥ' }; old.push({ id: 'mine', name: 'Mine', meaning: 'x' });
  write(d, 'names.json', old);
  write(d, 'names-seed.json', { applied: ['n200'] });
  assert.deepEqual(syncStarters(d, SEED).names, { added: 0, fixed: 197 });
  const now = read(d, 'names.json');
  assert.equal(now.length, 101, 'no name is added');
  assert.deepEqual([now[0].meaningPa, now[0].meaningHi], [all[0].meaningPa, all[0].meaningHi]);
  assert.ok(!now[1].meaningPa && !now[1].meaningHi, 'his own English: no old translation beside it');
  assert.equal(now[2].meaningPa, 'ਮੇਰਾ ਅਰਥ'); assert.equal(now[2].meaningHi, all[2].meaningHi);
  assert.deepEqual(read(d, 'names-seed.json'), { applied: ['n200'] }, 'the record of seed:names is not touched');
  write(d, 'names.json', now.map((r) => (r.id === 'n1' ? { ...r, meaningPa: '' } : r)));
  assert.deepEqual(syncStarters(d, SEED), {}, 'once only: a meaning cleared later stays empty');
}));

// The rows as they were first shipped: today's starter rows with the old point and the old source line put back.
const shippedPoints = () => seed('historic_gurdwaras').map((r) => {
  const was = MOVED.historic_gurdwaras[r.id];
  return was ? { ...r, lat: was[0].toFixed(4), lon: was[1].toFixed(4), sources: r.sources.replace(/Map point:.*$/m, was[2]) } : r;
});

test('map points: a row nobody edited takes the corrected point and its source line, approved or not', () => inDir((d) => {
  const old = shippedPoints().map((r) => (r.id === 'hg-muktsar' ? { ...r, review: 'checked', lat: 30.2867, sources: r.sources.replace(/\n/g, '\r\n') } : r));
  write(d, 'historic_gurdwaras.json', old);
  write(d, 'historic_gurdwaras-seed.json', { applied: Object.fromEntries(old.map((r) => [r.id, true])) });
  assert.equal(syncStarters(d, SEED).historic_gurdwaras.fixed, Object.keys(MOVED.historic_gurdwaras).length);
  const now = read(d, 'historic_gurdwaras.json');
  assert.deepEqual(now.map((r) => ({ ...r, review: 'needs review' })), seed('historic_gurdwaras'), 'every row reads as the starter file');
  assert.equal(now.find((r) => r.id === 'hg-muktsar').review, 'checked', 'the approval stays');
  assert.ok(fs.existsSync(path.join(d, 'version.json')), 'the app is told to refresh');
  assert.deepEqual(syncStarters(d, SEED), {}, 'the next start changes nothing');
}));

test('map points: a point the owner set stays, and so do the owner\'s own words and sources', () => inDir((d) => {
  const mine = shippedPoints().map((r) => (r.id === 'hg-muktsar' ? { ...r, lat: '30.4740', lon: '74.5160' }
    : r.id === 'hg-ber-sahib' ? { ...r, lon: '75.1851' }
      : r.id === 'hg-goindwal-sahib' ? { ...r, lat: '', lon: '' }
        : r.id === 'hg-rori-sahib' ? { ...r, history: 'My words', sources: 'My book' } : r));
  write(d, 'historic_gurdwaras.json', mine);
  syncStarters(d, SEED);
  const now = read(d, 'historic_gurdwaras.json'), at = (id) => now.find((r) => r.id === id), was = (id) => mine.find((r) => r.id === id);
  for (const id of ['hg-muktsar', 'hg-ber-sahib', 'hg-goindwal-sahib']) assert.deepEqual(at(id), was(id), id);
  const s = seed('historic_gurdwaras').find((r) => r.id === 'hg-rori-sahib');
  assert.deepEqual(at('hg-rori-sahib'), { ...was('hg-rori-sahib'), lat: s.lat, lon: s.lon }, 'only the untouched point moved');
}));

test('map points: every starter Gurdwara stands in its own town', () => {
  const { CITIES } = require('./gurdwaracities');
  const km = (a, b) => 111.2 * Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos((a.lat * Math.PI) / 180));
  const listed = (part) => CITIES.find((c) => part.includes(c.name));
  let near = 0;
  for (const g of seed('historic_gurdwaras')) {
    const p = { lat: Number(g.lat), lon: Number(g.lon) }, parts = g.place.split(',');
    if (MOVED.historic_gurdwaras[g.id]) assert.ok(/^Map point: (Wikipedia|World Gurudwaras)/m.test(g.sources), `${g.id} names the source of its point`);
    const own = listed(parts[0]), other = parts.slice(1).map(listed).find(Boolean);
    // Its own town is close; when the towns list does not have it, the city its place names after the town is not far.
    if (own) { near++; assert.ok(km(p, own) < 12, `${g.id} is ${km(p, own).toFixed(1)} km from ${own.name}`); }
    else if (other) assert.ok(km(p, other) < 60, `${g.id} is ${km(p, other).toFixed(1)} km from ${other.name}`);
  }
  assert.ok(near >= 18, `${near} compared with the towns list`);
});

// The two lists of recordings (27 Dec 2026): Paath audio, and Vaaran and Granth audio.
const publicOf = { bani_audio: require('./paathaudio').publicView, granth_audio: require('./granthaudio').publicView };
test('recordings: a server with some of them gets the others, pending, and keeps every approval, edit and own row', () => {
  assert.deepEqual(PERMISSION_LISTS, ['bani_audio', 'granth_audio']);
  for (const list of PERMISSION_LISTS) inDir((d) => {
    const all = seed(list);
    const mine = all.slice(0, 10).map((r, i) => (i === 0 ? { ...r, permission: 'approved', permissionNote: 'By letter' } : i === 1 ? { ...r, title: 'My title' } : r)).concat({ ...all[0], id: 'own', permission: 'approved' });
    write(d, `${list}.json`, mine);
    assert.deepEqual(syncStarters(d, SEED)[list], { added: all.length - 10, fixed: 0 }, list);
    const now = read(d, `${list}.json`);
    assert.deepEqual(now.slice(0, 11), mine, 'not one stored row is touched');
    assert.ok(now.slice(11).every((x) => x.permission === 'pending' && !('review' in x)), 'they wait for the owner, on the list itself');
    assert.deepEqual(publicOf[list](now).map((x) => x.id), [all[0].id, 'own'], 'the app still gets only what the owner approved');
    assert.ok(fs.existsSync(path.join(d, 'version.json')), 'the app is told to refresh');
    assert.deepEqual(syncStarters(d, SEED), {}, 'the next start changes nothing');
    write(d, `${list}.json`, now.slice(0, 20)); // the owner deletes the rest
    assert.deepEqual(syncStarters(d, SEED), {});
    assert.equal(read(d, `${list}.json`).length, 20, 'what the owner deleted stays away');
  });
});
test('recordings: a starter row that says approved still arrives pending', () => {
  const r = mergeStarters([], [{ id: 'a', permission: 'approved' }], null, {}, [], true, {}, { permission: 'pending' });
  assert.deepEqual(r.rows, [{ id: 'a', permission: 'pending' }]);
});
test('recordings: a server that has never read a list takes the starter file, and nothing of it reaches the app', () => inDir((d) => {
  assert.deepEqual(syncStarters(d, SEED), {});
  for (const list of PERMISSION_LISTS) {
    assert.ok(!fs.existsSync(path.join(d, `${list}.json`)) && Object.keys(read(d, `${list}-seed.json`).applied).length === seed(list).length, list);
    assert.deepEqual(publicOf[list](seed(list)), [], list);
  }
}));

test('names: a stored text that differs only in how a name is spelt takes the starter text, once; any other change of the owner stays', () => {
  const s = [{ id: 'a', body: 'Guru Nanak Dev Ji met the Panj Pyare.', bodyPa: 'ਗੁਰੂ ਅਮਰ ਦਾਸ ਜੀ' }], run = (rows, done) => mergeStarters(rows, s, done, {}, [], false, {}, undefined, true);
  const r = run([{ id: 'a', body: 'Guru Nanak met the Panj Piare.', bodyPa: 'ਗੁਰੂ ਅਮਰਦਾਸ' }], { a: true });
  assert.deepEqual([r.rows[0], r.fixed], [s[0], 2]);
  const own = { id: 'a', body: 'Guru Nanak met the Panj Piare at home.', bodyPa: '' };
  assert.deepEqual(run([own], { a: true }).rows, [own], 'words of the owner, and a field left empty, are not touched');
  const again = { id: 'a', body: 'Guru Nanak met the Panj Piare.', bodyPa: s[0].bodyPa };
  assert.deepEqual(run([again], r.applied).rows, [again], 'a spelling chosen after that stays');
  assert.deepEqual(mergeStarters([again], s, { a: true }).rows, [again], 'only in the lists that are asked for');
});

test('the server does it before it reads any list', () => {
  const src = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
  assert.ok(src.indexOf("require('./startersync').syncStarters(DATA_DIR, SEED_DIR)") > 0 && src.indexOf("require('./startersync')") < src.indexOf('function load(c)'));
});
console.log(`${n} starter row tests passed`);
