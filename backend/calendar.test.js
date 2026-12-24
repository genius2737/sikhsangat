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
  assert.match(fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8'), /calendarEnds: calendarDates\.datesEnd\(load\('events'\)\)/);
});
console.log(`${n} calendar seed tests passed`);
