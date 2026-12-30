// Tests for the drone and pattern trainer rules (src/harmonium/drone.ts, feat_harm_drone). Run: npm run test:harmonium-drone
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ALANKARS, DRONE_VOL_MIN, PACES, SCALE, TUNINGS, heldShare, groupText, nextPluck, noteWord, paceMs, pluckAt, pluckLevel, runOf,
  spokenNote, stepVolume, stringKeys, trainerGroups, trainerNotes, trainerTick, tuningOf, droneKeys, holdMs, ATTACK_MS,
} from './drone.ts';
import { BASE_MIDI, KEY_COUNT, MIDDLE_SA, SA_MAX, SA_MIN, SWARAS, midiOf } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
// sounds.ts uses require() for the files, so it cannot load in Node: read the range and the file list from its text.
const SOUNDS = read('src/harmonium/sounds.ts');
const LOW = Number(SOUNDS.match(/NOTE_LOW = (\d+)/)[1]), HIGH = Number(SOUNDS.match(/NOTE_HIGH = (\d+)/)[1]);
const HAS = new Set([...SOUNDS.matchAll(/^\s+(\d+): require/gm)].map((m) => Number(m[1])));
const NOTE_FILES = new Proxy({}, { get: (_, k) => HAS.has(Number(k)) });

// ---------- the drone ----------
test('the four strings: Pa, Sa, Sa, low Sa by default; Ma and Ni can replace Pa', () => {
  assert.deepEqual(stringKeys('pa'), [7, 12, 12, 0]);
  assert.deepEqual(stringKeys('ma'), [5, 12, 12, 0]);
  assert.deepEqual(stringKeys('ni'), [11, 12, 12, 0]);
  assert.deepEqual(stringKeys('nonsense'), stringKeys('pa'), 'an unknown tuning is the usual one');
  // The first string is the note that sits a fifth, a fourth or a semitone under middle Sa.
  assert.equal(SWARAS[7 % 12].name, 'Pa');
  assert.equal(SWARAS[5 % 12].name, 'Ma');
  assert.equal(SWARAS[11 % 12].name, 'Ni');
  assert.deepEqual(droneKeys('pa'), [7, 12, 0], 'three different pitches');
});
test('every string sounds at every Sa choice: all keys are on the keyboard and have a sound file', () => {
  for (const t of TUNINGS) {
    for (let shift = SA_MIN; shift <= SA_MAX; shift++) {
      for (const k of droneKeys(t.id)) {
        assert.ok(k >= 0 && k < KEY_COUNT);
        assert.ok(NOTE_FILES[midiOf(k, shift)], `no sound for ${t.id} key ${k} Sa ${shift}`);
      }
    }
  }
  assert.equal(BASE_MIDI + 0 + SA_MIN, LOW, 'the lowest key at the lowest Sa is the lowest file');
  assert.ok(HIGH >= BASE_MIDI + KEY_COUNT - 1 + SA_MAX);
});
test('plucks come one after the other from a fixed start and do not drift', () => {
  const seq = [0, 1, 2, 3, 4, 5].map((i) => pluckAt(1000, 1200, 'pa', i));
  assert.deepEqual(seq.map((p) => p.key), [7, 12, 12, 0, 7, 12]);
  assert.deepEqual(seq.map((p) => p.at), [1000, 2200, 3400, 4600, 5800, 7000]);
  // A timer that fires 400 ms late still asks for the next pluck at the right moment.
  const late = nextPluck(1000, 1200, 'pa', 2200 + 400);
  assert.equal(late.n, 2);
  assert.equal(late.at, 3400, 'the next pluck is on the grid, not 1200 ms after the late one');
  assert.equal(nextPluck(1000, 1200, 'pa', 500).n, 0, 'before the start, the first pluck');
  assert.equal(nextPluck(1000, 1200, 'pa', 2199, 1).n, 2, 'a timer that fires early does not pluck the same string again');
  assert.equal(trainerTick(0, 70, 857, 9, false, 1).index, 2, 'nor sound the same note again');
  assert.equal(nextPluck(1000, 1200, 'pa', 2200).n, 1, 'exactly on a pluck is that pluck');
});
test('a pluck rises fast, then fades to nothing and never goes above 1 or below 0', () => {
  const ms = paceMs('medium');
  assert.equal(pluckLevel(0, ms), 0);
  assert.ok(Math.abs(pluckLevel(ATTACK_MS, ms) - 1) < 1e-9);
  let prev = 1;
  for (let t = ATTACK_MS; t < ms * 3 + 200; t += 25) {
    const v = pluckLevel(t, ms);
    assert.ok(v >= 0 && v <= 1);
    assert.ok(v <= prev + 1e-9, 'never grows again');
    prev = v;
  }
  assert.equal(pluckLevel(ms * 3, ms), 0);
  assert.ok(pluckLevel(ms, ms) > 0.1, 'still ringing when the next string is plucked');
  assert.ok(pluckLevel(ms * 2, ms) > 0, 'and the one after');
  assert.equal(pluckLevel(-5, ms), 0);
  assert.equal(pluckLevel(NaN, ms), 0);
});
test('paces: three, slow to fast, and an unknown one is medium', () => {
  assert.deepEqual(PACES.map((p) => p.id), ['slow', 'medium', 'fast']);
  assert.ok(paceMs('slow') > paceMs('medium') && paceMs('medium') > paceMs('fast'));
  assert.equal(paceMs('?'), paceMs('medium'));
});
test('volume goes in 10% steps between 10% and 100% and stays there', () => {
  assert.equal(stepVolume(0.4, true), 0.5);
  assert.equal(stepVolume(0.4, false), 0.3);
  assert.equal(stepVolume(1, true), 1);
  assert.equal(stepVolume(DRONE_VOL_MIN, false), DRONE_VOL_MIN);
  assert.equal(stepVolume(0.30000000000000004, true), 0.4, 'no floating point drift');
  assert.equal(stepVolume(NaN, true), 0.5);
});
test('held style: Sa is the strongest string', () => {
  assert.equal(heldShare(MIDDLE_SA), 1);
  assert.ok(heldShare(0) < heldShare(MIDDLE_SA));
  assert.ok(heldShare(7) < heldShare(MIDDLE_SA));
  assert.equal(tuningOf('ma').name, 'Ma');
});

// ---------- the pattern trainer ----------
const names = (semis) => semis.map(spokenNote).join(' ');
test('the scale is Sa Re Ga Ma Pa Dha Ni and the high Sa, all shuddh', () => {
  assert.equal(names(SCALE), 'Sa Re Ga Ma Pa Dha Ni high Sa');
  for (const s of SCALE.slice(0, 7)) assert.ok(!SWARAS[s].komal && !SWARAS[s].tivra);
});
test('three notes going up: Sa-Re-Ga, Re-Ga-Ma ... up to Dha-Ni-Sa', () => {
  const up = runOf('three', 'up').map((g) => groupText(g));
  assert.deepEqual(up, ['Sa-Re-Ga', 'Re-Ga-Ma', 'Ga-Ma-Pa', 'Ma-Pa-Dha', 'Pa-Dha-Ni', 'Dha-Ni-high Sa']);
});
test('three notes coming down start at the high Sa: high Sa-Ni-Dha, Ni-Dha-Pa ... Ga-Re-Sa', () => {
  const down = runOf('three', 'down').map((g) => groupText(g));
  assert.deepEqual(down, ['high Sa-Ni-Dha', 'Ni-Dha-Pa', 'Dha-Pa-Ma', 'Pa-Ma-Ga', 'Ma-Ga-Re', 'Ga-Re-Sa']);
});
test('two, four, five, every other and step-and-back patterns', () => {
  assert.equal(runOf('two', 'up').length, 7);
  assert.equal(groupText(runOf('two', 'up')[0]), 'Sa-Re');
  assert.equal(groupText(runOf('two', 'up')[6]), 'Ni-high Sa');
  assert.equal(runOf('four', 'up').length, 5);
  assert.equal(groupText(runOf('four', 'up')[0]), 'Sa-Re-Ga-Ma');
  assert.equal(groupText(runOf('four', 'up')[4]), 'Pa-Dha-Ni-high Sa');
  assert.equal(runOf('five', 'up').length, 4);
  assert.equal(groupText(runOf('five', 'up')[3]), 'Ma-Pa-Dha-Ni-high Sa');
  assert.equal(groupText(runOf('skip', 'up')[0]), 'Sa-Ga');
  assert.equal(groupText(runOf('skip', 'up')[5]), 'Dha-high Sa');
  assert.equal(groupText(runOf('back', 'up')[0]), 'Sa-Re-Sa');
  assert.equal(groupText(runOf('back', 'up')[5]), 'Dha-Ni-Dha');
});
test('every pattern stays inside the scale, going up and down, and each note is a real key with a sound', () => {
  for (const a of ALANKARS) {
    for (const dir of ['up', 'down']) {
      const run = runOf(a.id, dir);
      assert.ok(run.length >= 3, `${a.id} ${dir} has groups`);
      for (const g of run) {
        assert.equal(g.semis.length, a.shape.length);
        for (const s of g.semis) assert.ok(SCALE.includes(s), `${a.id}: ${s}`);
      }
    }
    for (const shift of [SA_MIN, 0, SA_MAX]) {
      for (const s of trainerNotes(a.id, 'both')) assert.ok(NOTE_FILES[midiOf(MIDDLE_SA + s, shift)]);
    }
  }
});
test('up, down and both', () => {
  const up = trainerNotes('three', 'up'), down = trainerNotes('three', 'down'), both = trainerNotes('three', 'both');
  assert.equal(up.length, 18);
  assert.equal(down.length, 18);
  assert.deepEqual(both, [...up, ...down]);
  assert.deepEqual(trainerNotes('three', 'sideways'), both, 'an unknown direction is both');
  assert.deepEqual(trainerNotes('nonsense', 'up'), up, 'an unknown pattern is the three-note one');
  assert.equal(trainerGroups('three', 'both').length, 12);
  assert.equal(up[0], 0);
  assert.equal(down.at(-1), 0, 'coming down ends on the low Sa of the scale');
});
test('every note is named, and only the high Sa is marked high', () => {
  assert.deepEqual(noteWord(12), { name: 'Sa', high: true });
  assert.deepEqual(noteWord(7), { name: 'Pa', high: false });
  assert.equal(spokenNote(12), 'high Sa');
});
test('the trainer keeps time from a fixed start at the chosen tempo', () => {
  const bpm = 60; // one note a second
  const a = trainerTick(0, bpm, 0, 18, false);
  assert.deepEqual([a.n, a.at, a.index, a.done], [0, 0, 0, false]);
  const b = trainerTick(0, bpm, 2300, 18, false);
  assert.deepEqual([b.n, b.at, b.index], [3, 3000, 3], 'a late timer asks for the next note, not a missed one');
  assert.equal(trainerTick(0, bpm, 17001, 18, false).done, true, 'past the last note it is done');
  assert.equal(trainerTick(0, bpm, 17000, 18, false).done, false, 'the last note itself still sounds');
  const w = trainerTick(0, bpm, 18000, 18, true);
  assert.deepEqual([w.index, w.round, w.done], [0, 1, false], 'repeat starts the pattern again');
  assert.equal(trainerTick(0, bpm, 0, 0, true).done, true, 'nothing to play');
});
test('tempo is kept between 30 and 200 and a note lets go before the next begins', () => {
  assert.equal(trainerTick(0, 5, 1500, 100, true).at, 2000, '30 a minute is the slowest: a note every 2 seconds');
  assert.ok(holdMs(60) < 1000 && holdMs(60) > 500);
  assert.ok(holdMs(500) < 60000 / 200);
});

// ---------- the switch and the wiring ----------
test('the switch: described, defaulted and shown in the places every switch is', () => {
  assert.match(read('src/content.tsx'), /feat_harm_drone: 'on'/);
  assert.match(read('backend/server.js').match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_harm_drone'/);
  assert.match(read('backend/server.js'), /key: 'feat_harm_drone'/);
  assert.match(read('backend/admin.html'), /feat_harm_drone: '/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_harm_drone'/);
  assert.match(read('docs/FEATURE-SWITCHES.md'), /`feat_harm_drone`/);
});
test('the screen is behind the switch and Learn Harmonium, and its home row only shows with the switch on', () => {
  const screen = read('src/harmonium/pages/drone.tsx');
  assert.match(screen, /HarmoniumGate/);
  assert.match(screen, /on\('harm_drone'\)/);
  assert.match(read('src/harmonium/pages/index.tsx'), /on\('harm_drone'\)/);
  assert.match(read('app/_layout.tsx'), /harmonium\/drone/);
});
test('the screen uses only what is installed: no new package, no TextInput, no emoji', () => {
  const files = ['src/harmonium/pages/drone.tsx', 'src/harmonium/droneAudio.ts', 'src/harmonium/droneUi.tsx'];
  for (const f of files) {
    const src = read(f);
    assert.ok(!/\bTextInput\b/.test(src), f + ' uses TextInput');
    assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(src), f + ' has an emoji');
    for (const m of src.matchAll(/from '([^'./@][^']*|@(?!\/)[^']*)'/g)) {
      const pkg = m[1].startsWith('@') ? m[1].split('/').slice(0, 2).join('/') : m[1].split('/')[0];
      const deps = JSON.parse(read('package.json')).dependencies;
      assert.ok(pkg in deps, `${f} imports ${pkg}, which is not installed`);
    }
  }
});

console.log(`${n} drone tests passed`);
