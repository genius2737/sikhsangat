// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): the 143 entries, their Ang ranges, and the link rules.
// Run: npm run test:sehaj-paath (part of backend npm test, so CI runs it). No network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { LICENCE, TIMING, TITLE, actionOf, angHref, angLabel, buttonText, cleanTracks, sharedAngs, tracksForAng } from './logic.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const data = JSON.parse(read('../data/seed/sehaj_mehnga.json'));
const tracks = cleanTracks(data);
const pad = (n) => String(n).padStart(4, '0');

test('the words the owner asked for', () => {
  assert.equal(TITLE, 'Sehaj Paath - Giani Mehnga Singh');
  assert.equal(LICENCE, "Shared with the owner's confirmation; source SikhNet");
  assert.equal(TIMING, 'timing: not aligned yet');
  assert.equal(data.title, TITLE);
  assert.equal(data.licence, LICENCE);
});

test('all 143 entries, each name exactly the SikhNet name for its Ang range', () => {
  assert.equal(data.tracks.length, 143);
  assert.equal(tracks.length, 143);
  assert.deepEqual(tracks.map((t) => t.no), Array.from({ length: 143 }, (_, i) => i + 1));
  for (const t of tracks) {
    assert.equal(t.original_name, `SGGS Ang-${pad(t.angFrom)}-${pad(t.angTo)}`);
    assert.match(t.page, /^https:\/\/play\.sikhnet\.com\/track\/[a-z0-9-]+$/);
    assert.match(t.duration, /^(\d+:)?\d{1,2}:\d{2}$/);
    assert.equal(t.timing, TIMING);
  }
  assert.equal(tracks[0].original_name, 'SGGS Ang-0001-0013');
  assert.equal(tracks[142].original_name, 'SGGS Ang-1426-1430');
});

test('no duplicates and no gaps from Ang 1 to 1430', () => {
  assert.equal(new Set(tracks.map((t) => t.original_name)).size, 143);
  assert.equal(new Set(tracks.map((t) => t.page)).size, 143);
  assert.equal(tracks[0].angFrom, 1);
  assert.equal(tracks[142].angTo, 1430);
  for (let i = 1; i < tracks.length; i++) {
    const step = tracks[i].angFrom - tracks[i - 1].angTo;
    assert.ok(step === 0 || step === 1, `${tracks[i].original_name} follows ${tracks[i - 1].original_name}`);
  }
  for (let ang = 1; ang <= 1430; ang++) assert.ok(tracksForAng(tracks, ang).length >= 1, `Ang ${ang}`);
});

test('a shared boundary Ang gives both recordings, in order; other Angs give one', () => {
  const names = (a) => tracksForAng(tracks, a).map((t) => t.original_name);
  assert.deepEqual(names(13), ['SGGS Ang-0001-0013']);
  assert.deepEqual(names(14), ['SGGS Ang-0014-0022']);
  assert.deepEqual(names(22), ['SGGS Ang-0014-0022', 'SGGS Ang-0022-0028']);
  assert.deepEqual(names(1430), ['SGGS Ang-1426-1430']);
  assert.deepEqual(names(0), []);
  assert.deepEqual(names(1431), []);
  assert.deepEqual(sharedAngs(tracks, tracks[1]), [22]);
  assert.deepEqual(sharedAngs(tracks, tracks[2]), [22, 28]);
  assert.deepEqual(sharedAngs(tracks, tracks[0]), []);
});

test('each entry opens the Ang text at the start of its range', () => {
  assert.equal(angHref(tracks[0]), '/sggs?ang=1');
  assert.equal(angHref(tracks[2]), '/sggs?ang=22');
  assert.equal(angLabel(tracks[2]), 'Ang 22 to 28');
});

test('link rows follow the one media resolver: a SikhNet page is read inside, never played', () => {
  for (const t of tracks) {
    assert.equal(actionOf(t), 'open');
    assert.equal(buttonText(t), 'Read the page here');
  }
  assert.equal(actionOf({ ...tracks[0], page: 'https://soundcloud.com/a/b' }), 'embed');
});

test('bad rows are left out', () => {
  assert.deepEqual(cleanTracks(null), []);
  const good = data.tracks[0];
  assert.equal(cleanTracks({ tracks: [good, { ...good }, { ...good, no: 2, original_name: '' }, { ...good, no: 3, original_name: 'x', angTo: 2000 }, { ...good, no: 4, original_name: 'y', page: 'http://a.b' }] }).length, 1);
});

test('wiring: the switch is on, the screens use it, and the server reports the rows as Cannot play inside', () => {
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_sehaj'"));
  assert.match(server.match(/const MVP_ON = \[[^\]]*\]/)[0], /'feat_sehaj'/);
  assert.match(read('../content.tsx'), /feat_sehaj: 'on'/);
  assert.match(read('../../app/sehaj-paath.tsx'), /on\('sehaj'\)/);
  assert.match(read('../../app/sggs.tsx'), /SehajForAng/);
  assert.match(read('../../app/sggs.tsx'), /\/sehaj-paath/);
  const require = createRequire(import.meta.url);
  const rows = require('../../backend/cannotplay.js').report(() => []).items.filter((i) => i.list === 'sehaj_paath');
  assert.equal(rows.length, 143);
  assert.equal(rows[0].title, 'SGGS Ang-0001-0013');
  assert.equal(rows[0].shownAs, 'Read the page here');
});
