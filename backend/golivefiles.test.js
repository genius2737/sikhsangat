// The file jobs of the go-live block (scripts/golive-files.js): only what is on the saved list goes, and only when he still has it deleted.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { run, sha } = require('./scripts/golive-files');
const saved = require('./scripts/golive-files.json');

assert.strictEqual(saved.count, 1140); assert.strictEqual(new Set(saved.library).size, 1140); assert.strictEqual(saved.music.length, 4);
const HEX = /^[0-9a-f]{64}$/; assert(HEX.test(saved.list) && [...saved.library, ...saved.music].every((h) => HEX.test(h)), 'hashes only, no names');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'golive-')), at = (...p) => path.join(dir, ...p);
try {
  for (const d of ['data', 'files', 'music/A b']) fs.mkdirSync(at(d), { recursive: true });
  const ids = ['aaaaaaaaaaa1', 'aaaaaaaaaaa2', 'aaaaaaaaaaa3', 'aaaaaaaaaaa4', 'aaaaaaaaaaa5', 'aaaaaaaaaaa6'];
  // 1 deleted, 2 deleted forever, 3 put back since, 4 still played by another list, 5 deleted but not on the saved list, 6 already gone from the disk
  for (const i of ids.slice(0, 5)) fs.writeFileSync(at('files', `${i}.mp3`), 'sound');
  fs.writeFileSync(at('music/A b', 'one  two .mp3'), 'x'); fs.writeFileSync(at('music/A b', 'other.mp3'), 'x');
  fs.writeFileSync(at('data/kirtan-removed.json'), JSON.stringify({ removed: [{ id: 'library:' + ids[0] }, { id: 'library:' + ids[3] }, { id: 'library:' + ids[4] }, { id: 'library:' + ids[5] }, { id: 'local:' + ids[2] }], gone: ['library:' + ids[1], 'library:../../x'] }));
  fs.writeFileSync(at('data/other.json'), JSON.stringify({ file: `L:\\Gurbani App Data\\audio-library\\files\\${ids[3]}.mp3` }));
  fs.writeFileSync(at('data/kirtan-local.json'), '"old"'); fs.writeFileSync(at('new.json'), '\uFEFF "new"\r\n');
  const allowed = { list: sha('"new"'), count: 5, library: [0, 1, 2, 3, 5].map((n) => sha(ids[n])), music: [sha('A b/one  two .mp3')] };
  const o = { data: at('data'), list: at('new.json'), library: at('files'), music: at('music'), files: ['A b\\one  two .mp3', 'A b\\other.mp3', '..\\new.json'], allowed };
  const all = () => [...fs.readdirSync(at('files')), ...fs.readdirSync(at('music/A b'))];

  const dry = run(o); assert.strictEqual(dry.deleted, 3); assert.strictEqual(all().length, 7, 'without --write nothing goes'); assert.strictEqual(fs.readFileSync(at('data/kirtan-local.json'), 'utf8'), '"old"');
  assert.strictEqual(run({ ...o, write: true, allowed: { ...allowed, count: 6 } }).deleted, 0, 'a saved list that is not whole deletes nothing'); assert.strictEqual(all().length, 7);
  fs.rmSync(at('data/kirtan-local.before-29dec.json')); fs.writeFileSync(at('data/kirtan-local.json'), '"old"');

  const r = run({ ...o, write: true });
  assert.deepStrictEqual([r.deleted, r.missing, r.putBack, r.kept, r.list, r.problems.length], [3, 1, 1, [ids[3]], 'put in place', 2]);
  assert.deepStrictEqual(all().sort(), [`${ids[2]}.mp3`, `${ids[3]}.mp3`, `${ids[4]}.mp3`, 'other.mp3']);
  assert.strictEqual(fs.readFileSync(at('data/kirtan-local.json'), 'utf8').trim(), '\uFEFF "new"'.trim()); assert.strictEqual(fs.readFileSync(at('data/kirtan-local.before-29dec.json'), 'utf8'), '"old"');
  const again = run({ ...o, write: true }); assert.deepStrictEqual([again.deleted, again.list], [0, 'already there'], 'a second run is safe');
  fs.writeFileSync(at('new.json'), 'something else'); assert.match(run({ ...o, write: true }).problems[0], /not the one that was checked/); assert.strictEqual(fs.readFileSync(at('data/kirtan-local.json'), 'utf8').trim(), '\uFEFF "new"'.trim());
  fs.rmSync(at('data/kirtan-removed.json')); assert.strictEqual(run({ ...o, write: true }).deleted, 0);
  console.log('go-live files: all passed');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
