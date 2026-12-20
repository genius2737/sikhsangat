// Bani audio gaps (backend/baniaudio.js). Run: node baniaudio.test.js
const assert = require('assert');
const b = require('./baniaudio');
const fs = require('fs');
const path = require('path');

assert.strictEqual(b.baniOfTitle('Jaap Sahib'), 4);
assert.strictEqual(b.baniOfTitle('Rehras  Sahib'), 21);
assert.strictEqual(b.baniOfTitle('Jaap Sahib Part 2'), null, 'only a whole-title match');
assert.strictEqual(b.baniOfTitle('Kirtan (Advanced)'), null);

const T = (id, title, heading = b.HEADING) => ({ id, title, heading, artist: 'A', url: 'https://x.test/' + id, credit: 'C' });
const shown = [T('a', 'Jaap Sahib'), T('b', 'Jaap Sahib Viakhya'), T('c', 'Jaap Sahib', 'Sikh Songs')];
assert.deepStrictEqual(b.titleTracks(shown, 4).map((t) => t.id), ['a']);
assert.strictEqual(b.titleTracks(shown, 4)[0].timed, false);

const good = { baniId: '4', title: 'T', artist: 'R', url: 'https://x.test/a.mp3', credit: 'C', licenceNote: 'Mine', proofKept: true, approved: true };
assert.strictEqual(b.cleanOwned(good).baniId, 4);
assert.throws(() => b.cleanOwned({ ...good, proofKept: false }), (e) => e.field === 'approved', 'Approved needs proof kept');
assert.throws(() => b.cleanOwned({ ...good, url: 'http://x.test/a.mp3' }), (e) => e.field === 'url');
assert.throws(() => b.cleanOwned({ ...good, licenceNote: '' }), (e) => e.field === 'licenceNote');
assert.throws(() => b.cleanOwned({ ...good, baniId: 'x' }), (e) => e.field === 'baniId');
assert.throws(() => b.cleanOwned({ ...good, approved: 'yes' }), (e) => e.field === 'approved');

const hiddenRow = b.cleanOwned({ ...good, approved: false });
const shownRow = b.cleanOwned(good);
assert.strictEqual(b.ownedFor([hiddenRow], 4).length, 0, 'not approved: hidden');
const mine = b.ownedFor([shownRow], 4);
assert.strictEqual(mine.length, 1);
assert.ok(!('licenceNote' in mine[0]), 'licence note never reaches the app');
assert.deepStrictEqual(b.mergeTracks([{ id: 'a' }], [{ id: 'a', timed: false }, { id: 'z', timed: false }], []).map((t) => t.id + t.timed), ['atrue', 'zfalse']);

const banis = JSON.parse(fs.readFileSync(path.join(__dirname, 'banis-names.json'), 'utf8')).slice(0, 5);
const rows = b.audit({ banis, all: [T('a', 'Jaap Sahib')], shownIds: new Set(['a']), timedByBani: new Map(), owned: [] });
assert.strictEqual(rows.find((r) => r.baniId === 4).status, 'audio without timing (auto-scroll follows)');
assert.strictEqual(rows.find((r) => r.baniId === 3).status, 'none');
console.log('baniaudio ok');
// Wiring: the switch is on by default (owner, 20 Dec 2026) and the bani page and dashboard use it.
const root = path.join(__dirname, '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
assert.match(rd('src/content.tsx'), /feat_bani_audio_fix: 'on'/); // on by default since 20 Dec 2026 (owner)
assert.match(rd('backend/server.js'), /'feat_bani_audio_fix',/);
assert.match(rd('backend/server.js'), /key: 'feat_bani_audio_fix'/);
assert.match(rd('app/bani/[id].tsx'), /NoBaniAudioNote/);
assert.match(rd('backend/admin.html'), /navBaniGaps/);
console.log('baniaudio wiring ok');
