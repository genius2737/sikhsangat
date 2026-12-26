// The second copy of a recording taken off the lists (scripts/remove-copies.js). Run: node removecopies.test.js. Part of npm test.
const assert = require('assert/strict'); const fs = require('fs'); const os = require('os'); const path = require('path');
const { removeCopies, PAIRS } = require('./scripts/remove-copies'); const store = require('./kirtanremoved');
const all = PAIRS.flat(); assert.equal(new Set(all).size, all.length, 'no recording is named twice'); for (const id of all) assert.match(id, /^[0-9a-f]{12}$/);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-copies-'));
const [a, b, c] = PAIRS, track = (id) => ({ id, title: `T ${id}`, artist: 'R' });
const text = JSON.stringify({ tracks: [...a, ...b, c[1], 'other'].map(track) });
fs.writeFileSync(path.join(dir, 'library.json'), text);
assert.equal(removeCopies(dir), 2, 'two whole pairs; a copy whose other half is missing stays');
const s = store.create(dir, { log() {} });
assert.deepEqual([...s.blocked()].sort(), [`library:${a[1]}`, `library:${b[1]}`].sort());
assert.equal(fs.readFileSync(path.join(dir, 'library.json'), 'utf8'), text, 'the library itself is not touched');
assert.equal(removeCopies(dir), 0, 'again: nothing');
assert.equal(s.restore([`library:${a[1]}`]), 1); assert.equal(removeCopies(dir), 0, 'one the owner restored is not taken again');
fs.rmSync(dir, { recursive: true, force: true }); console.log('ok  : copies taken off the lists, restorable');
