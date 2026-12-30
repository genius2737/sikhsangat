// Tests for backend/calendar.js and scripts/seed-calendar.js: adding the generated calendar never changes or
// brings back what the owner edited or deleted. Run: node backend/calendar.test.js
const assert = require('assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const C = require('./calendar');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const seedFile = path.join(__dirname, '..', 'src', 'data', 'seed', 'events.json');
const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
const row = (id, extra = {}) => ({ id, date: '2026-11-24', title: `T ${id}`, category: 'Gurpurab', note: 'n', checked: 'no', review: '', gurmukhi: '', ...extra });

test('fingerprint ignores missing versus empty fields, as the dashboard saves them', () => {
  assert.equal(C.fingerprint({ date: '04-14', title: 'X' }), C.fingerprint({ date: '04-14', title: 'X', gurmukhi: '', review: '' }));
  assert.notEqual(C.fingerprint({ date: '04-14', title: 'X' }), C.fingerprint({ date: '04-15', title: 'X' }));
});
test('first run adds everything and removes untouched placeholders; owner-edited placeholders stay', () => {
  const stored = [{ id: 'e1', ...C.LEGACY.e1 }, { id: 'e2', ...C.LEGACY.e2, note: 'Our sangat keeps 5 January.' }, { id: 'e3', ...C.LEGACY.e3 }, row('own', { title: 'Local Nagar Kirtan' })];
  const r = C.mergeSeed(stored, [row('a'), row('b')], {});
  assert.deepEqual(r.rows.map((x) => x.id), ['e2', 'own', 'a', 'b']);
  assert.deepEqual([r.added, r.removed, r.updated], [2, 2, 0]);
  assert.deepEqual(Object.keys(r.applied).sort(), ['a', 'b']);
});
test('the placeholders as first shipped (STARTER DATE prefix, as in the owner\'s data) are removed too; an edited one stays', () => {
  const p = 'STARTER DATE: VERIFY BEFORE PUBLISHING. ';
  const stored = ['e1', 'e2', 'e3'].map((id) => ({ id, ...C.LEGACY[id], note: p + C.LEGACY[id].note }));
  stored[1] = { ...stored[1], note: p + 'Our sangat keeps 5 January.' };
  const r = C.mergeSeed(stored, [row('a')], {});
  assert.deepEqual(r.rows.map((x) => x.id), ['e2', 'a']);
  assert.equal(r.removed, 2);
});
test('the MVP baseline placeholders (other notes, no category) are removed as well', () => {
  const stored = [
    { id: 'e1', date: '04-14', title: 'Vaisakhi', note: 'Birth of the Khalsa (1699). Starter entry: verify dates with your local committee.' },
    { id: 'e2', date: '01-05', title: 'Parkash Purab of Guru Gobind Singh Ji', note: 'Starter entry: dates vary by calendar, please verify.' },
    { id: 'e3', date: '12-26', title: 'Shaheedi of the Chhote Sahibzade', note: 'Starter entry: verify before publishing.', checked: 'yes' },
  ];
  const r = C.mergeSeed(stored, [row('a')], {});
  assert.deepEqual(r.rows.map((x) => x.id), ['e3', 'a'], 'the one the owner checked stays');
});
test('second run changes nothing; refreshed only when untouched; owner edits and deletes are kept', () => {
  const first = C.mergeSeed([], [row('a'), row('b'), row('c')], {});
  let r = C.mergeSeed(first.rows, [row('a'), row('b'), row('c')], first.applied);
  assert.deepEqual([r.added, r.updated, r.removed], [0, 0, 0]);
  assert.deepEqual(r.rows, first.rows);
  // The owner edits b and deletes c; the seed now has a better note for a and b.
  const owned = first.rows.filter((x) => x.id !== 'c').map((x) => (x.id === 'b' ? { ...x, checked: 'yes', note: 'Confirmed by our granthi.' } : x));
  r = C.mergeSeed(owned, [row('a', { note: 'better' }), row('b', { note: 'better' }), row('c', { note: 'better' })], first.applied);
  assert.deepEqual(r.rows.map((x) => [x.id, x.note]), [['a', 'better'], ['b', 'Confirmed by our granthi.']]);
  assert.deepEqual([r.added, r.updated, r.kept], [0, 1, 2]);
  // An owner's own row for the same day and title is not doubled.
  r = C.mergeSeed([{ id: 'x1', date: '2026-11-24', title: 't d' }], [row('d')], {});
  assert.deepEqual(r.rows.map((x) => x.id), ['x1']);
});
test('rows the server copied on its first start count as ours, so they can be refreshed later', () => {
  const copied = [row('a')];
  const r = C.mergeSeed(copied, [row('a')], {});
  assert.equal(r.applied.a, C.fingerprint(row('a')));
  assert.equal(C.mergeSeed(r.rows, [row('a', { note: 'new' })], r.applied).rows[0].note, 'new');
});
test('seed script: dry run, real run, idempotent, keeps owner edits', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-cal-'));
  const run = (...args) => spawnSync(process.execPath, [path.join(__dirname, 'scripts', 'seed-calendar.js'), ...args], { env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' });
  try {
    const old = [{ id: 'e1', ...C.LEGACY.e1 }, { id: 'e2', ...C.LEGACY.e2 }, { id: 'e3', ...C.LEGACY.e3, checked: 'yes' }];
    fs.writeFileSync(path.join(dir, 'events.json'), JSON.stringify(old));
    let r = run('--dry');
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'events.json'), 'utf8')), old, 'dry run writes nothing');
    r = run();
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, new RegExp(`^${seed.length} events added, 0 refreshed, 2 old placeholders removed`));
    const after = JSON.parse(fs.readFileSync(path.join(dir, 'events.json'), 'utf8'));
    assert.equal(after[0].id, 'e3', 'the placeholder the owner checked is kept');
    assert.equal(after.length, seed.length + 1);
    assert.ok(fs.existsSync(path.join(dir, 'version.json')), 'the app is told to refresh');
    r = run();
    assert.match(r.stdout, /^0 events added, 0 refreshed, 0 old placeholders removed/);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'events.json'), 'utf8')), after, 'second run changes nothing');
    // The owner edits one row and deletes another; running again keeps both choices.
    const [edit, gone] = [after[1], after[2]];
    const owned = after.filter((x) => x.id !== gone.id).map((x) => (x.id === edit.id ? { ...x, checked: 'yes' } : x));
    fs.writeFileSync(path.join(dir, 'events.json'), JSON.stringify(owned));
    r = run();
    assert.match(r.stdout, /^0 events added, 0 refreshed/);
    const last = JSON.parse(fs.readFileSync(path.join(dir, 'events.json'), 'utf8'));
    assert.equal(last.find((x) => x.id === edit.id).checked, 'yes');
    assert.ok(!last.some((x) => x.id === gone.id));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
// 30 Dec 2026: the live Calendar still showed the names of November ("Puranmashi (Poh)"), in English on a Hindi page.
test('a server with the calendar of November gets the names of today; an edited, hidden or deleted day stays as the owner left it', () => {
  assert.equal(Object.keys(C.SHIPPED).length, 184);
  const shipped = { id: 'c26-masya-11', date: '2026-01-18', title: 'Masya (Magh)', gurmukhi: 'ਮੱਸਿਆ (ਮਾਘ)', category: 'Masya', checked: 'no', review: '',
    note: 'The new moon day. Many sangats gather for kirtan, and large melas are held at places such as Sri Tarn Taran Sahib.\n\nDate rule: Masya of Magh, the day that begins with the new moon tithi at sunrise in Amritsar (worked out by the app from the sun and moon).' };
  const panch = { id: 'c26-panch-11', date: '2026-01-23', title: 'Panchami (Magh)', gurmukhi: 'ਪੰਚਮੀ (ਮਾਘ)', category: 'Panchami', checked: 'no', review: '',
    note: 'The fifth day of the bright half of the month. Some Gurdwaras hold a special diwan on Panchami.\n\nDate rule: Panchami of Magh, the day that begins with the fifth tithi at sunrise in Amritsar (worked out by the app from the sun and moon).' };
  for (const r of [shipped, panch]) assert.equal(C.fingerprint(r), C.SHIPPED[r.id], `${r.id} is the row of the first release`);
  const edited = { ...panch, note: 'Our sangat keeps this day at home.' }, own = row('own', { title: 'Local Nagar Kirtan' });
  const now = (id) => seed.find((x) => x.id === id);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-calsync-')), seeds = path.dirname(seedFile);
  const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  try {
    assert.equal(C.syncCalendar(dir, seeds), null, 'no list yet: nothing to do');
    fs.writeFileSync(path.join(dir, 'events.json'), JSON.stringify([{ ...shipped, status: 'hidden' }, edited, own]));
    assert.deepEqual(C.syncCalendar(dir, seeds), { added: 0, updated: 1, removed: 0 });
    assert.deepEqual(read('events.json'), [{ ...now('c26-masya-11'), status: 'hidden' }, edited, own], 'today\'s words, still hidden; the edited day and the own day untouched; no deleted day back');
    assert.ok(fs.existsSync(path.join(dir, 'version.json')), 'the app is told to refresh');
    assert.equal(C.syncCalendar(dir, seeds), null, 'the next start changes nothing');
    // The next year's rows arrive by themselves; a day already deleted does not.
    const more = path.join(dir, 'seeds'); fs.mkdirSync(more);
    fs.writeFileSync(path.join(more, 'events.json'), JSON.stringify([...seed, row('c28-new', { date: '2028-01-05' })]));
    assert.deepEqual(C.syncCalendar(dir, more), { added: 1, updated: 0, removed: 0 });
    // A record from `npm run seed:calendar` of November does the same.
    fs.writeFileSync(path.join(dir, 'events.json'), JSON.stringify([shipped, panch]));
    fs.writeFileSync(path.join(dir, 'events-seed.json'), JSON.stringify({ applied: C.SHIPPED }));
    assert.deepEqual(C.syncCalendar(dir, seeds), { added: 0, updated: 2, removed: 0 });
    assert.deepEqual(read('events.json').map((r) => r.title), ['Masya of Magh (lunar month)', 'Panchami of Magh (lunar month)']);
    for (const bad of ['[]', 'not json']) { fs.writeFileSync(path.join(dir, 'events.json'), bad); const err = console.error; console.error = () => {}; try { assert.equal(C.syncCalendar(dir, seeds), null); } finally { console.error = err; } assert.equal(fs.readFileSync(path.join(dir, 'events.json'), 'utf8'), bad, 'an emptied or damaged list is left alone'); }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
// M38: the dashboard warns half a year before the dates run out.
test('the end of the dates: warned six months before, still there after, and not hidden by one far-off row', () => {
  const at = (y, m, d) => C.datesEnd(seed, new Date(y, m - 1, d));
  assert.deepEqual(at(2026, 12, 24), { last: '2027-12-27', warn: false, ended: false });
  assert.equal(at(2027, 6, 26).warn, false);
  assert.deepEqual(at(2027, 6, 27), { last: '2027-12-27', warn: true, ended: false });
  assert.deepEqual(at(2028, 1, 2), { last: '2027-12-27', warn: true, ended: true });
  const far = [...seed, { id: 'x', date: '2029-04-14', title: 'One day' }];
  assert.equal(C.datesEnd(far, new Date(2027, 6, 1)).last, '2027-12-27');
  assert.equal(C.datesEnd([{ id: 'y', date: '04-14', title: 'Every year' }], new Date()), null);
  assert.equal(C.datesEnd([], new Date()), null);
  const admin = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
  assert.match(admin, /id="calEnds" role="status" hidden/);
  assert.match(admin, /const e = stats\.calendarEnds/);
  assert.match(fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8'), /calendarDates\.syncCalendar\(DATA_DIR, SEED_DIR\)/, 'the corrected days reach a server that already has a calendar');
  assert.match(fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8'), /calendarEnds: calendarDates\.datesEnd\(load\('events'\)\)/);
});
console.log(`${n} calendar seed tests passed`);
