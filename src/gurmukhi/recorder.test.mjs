// Record the letters (feat_gurmukhi_record) and the Hindi voice for Gurmukhi sounds. Run: npm run test:gurmukhi-record
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterRemove, afterSend, cleanCode, counts, nextToRecord, statusLabel, toRecorder } from './recorder.ts';
import { encodeWav, resample, trimSilence, wavBytes } from './wav.ts';
import { buildLookup, pickSource, sourceLabel, toDevanagari } from './sound.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('a code is read however it is typed, and only a real code', () => {
  assert.equal(cleanCode('abcd efgh jkmn'), 'ABCD-EFGH-JKMN');
  assert.equal(cleanCode('ABCD-EFGH-JKMN'), 'ABCD-EFGH-JKMN');
  assert.equal(cleanCode('ABCD-EFGH-JKM'), null, 'too short');
  assert.equal(cleanCode('ABCD-EFGH-JKM0'), null, 'no 0, O, 1 or I in a code');
});
const raw = {
  name: 'Bibi Test', canPublish: false,
  items: [
    { key: 'l01', kind: 'letter', text: 'ੳ', name: 'oorha', status: 'approved', mine: false, speaker: 'Owner' },
    { key: 'l02', kind: 'letter', text: 'ਅ', name: 'airha', status: 'none' },
    { key: 'l03', kind: 'letter', text: 'ੲ', name: 'eerhi', status: 'pending', mine: true, speaker: 'Bibi Test' },
    { key: 'l04', kind: 'letter', text: 'ਸ', name: 'sassa', status: 'none' },
    { key: 'w001', kind: 'word', text: 'ਉੱਪਰ', status: 'none' },
    { key: 'bad key', kind: 'letter', text: 'x' }, { key: 'l09', kind: 'song', text: 'x' }, { key: 'l01', kind: 'letter', text: 'again' },
  ],
};
test('the server list is cleaned', () => {
  const r = toRecorder(raw);
  assert.equal(r.items.length, 5, 'broken, unknown and repeated items are dropped');
  assert.equal(toRecorder(null), null);
  assert.deepEqual(counts(r.items), { total: 5, approved: 1, pending: 1, none: 3 });
});
test('what comes next is the next letter with no recording, in the same group', () => {
  const r = toRecorder(raw);
  assert.equal(nextToRecord(r.items, 'l02').key, 'l04');
  assert.equal(nextToRecord(r.items, 'l04').key, 'l02', 'it wraps round');
  assert.equal(nextToRecord(r.items, 'w001'), null, 'a group with nothing else left has no next');
});
test('status words say whose recording it is', () => {
  const r = toRecorder(raw);
  assert.equal(statusLabel(r.items[0]), 'In the course: Owner');
  assert.equal(statusLabel(r.items[2]), "Sent: waiting for the owner's Approve");
  assert.equal(statusLabel(r.items[1]), 'Not recorded yet');
  const sent = afterSend(r.items, 'l02', 'approved', 'Bibi Test');
  assert.equal(statusLabel(sent[1]), 'In the course: your recording');
  assert.equal(afterRemove(sent, 'l02')[1].status, 'none');
});

test('a browser clip keeps the voice and drops the silence around it', () => {
  const rate = 8000, x = new Float32Array(rate * 3);
  for (let i = rate; i < rate * 2; i++) x[i] = 0.3 * Math.sin(i / 5);
  const y = trimSilence(x, rate);
  assert.ok(y.length > rate && y.length < rate * 1.5, `about one second kept (${y.length / rate} s)`);
  assert.equal(trimSilence(new Float32Array(rate), rate).length, 0, 'no voice at all is no clip');
  assert.equal(resample(new Float32Array(44100), 44100, 22050).length, 22050);
});
test('the WAV a browser makes is a real WAV the server accepts', () => {
  const b = wavBytes(new Float32Array([0, 0.5, -0.5, 1, -1]), 22050);
  const s = (a, z) => String.fromCharCode(...b.slice(a, z));
  assert.equal(s(0, 4), 'RIFF'); assert.equal(s(8, 12), 'WAVE'); assert.equal(b.length, 44 + 10);
  const v = new DataView(b.buffer);
  assert.equal(v.getUint32(24, true), 22050); assert.equal(v.getInt16(44 + 6, true), 32767); assert.equal(v.getInt16(44 + 8, true), -32768);
  assert.equal(encodeWav(new Float32Array(44100), 44100, 22050).size, 44 + 44100, 'a second at 22,050 Hz is 44 KB');
});

test('the Hindi voice reads the sounds Hindi shares with Punjabi', () => {
  assert.equal(toDevanagari('ਕ'), 'क');
  assert.equal(toDevanagari('ਉੱਪਰ'), 'उप्पर', 'addak doubles the next letter');
  assert.equal(toDevanagari('ਹੱਥ'), 'हत्थ', 'a doubled puff-of-air letter starts plain');
  assert.equal(toDevanagari('ਅੰਬ'), 'अंब', 'tippi is the nasal mark');
  assert.equal(toDevanagari('ਸ਼ਬਦ'), 'शबद');
  assert.equal(toDevanagari('ੳ'), 'उ'); assert.equal(toDevanagari('ਅਾ'), 'आ');
  for (const w of ['ਘ', 'ਝ', 'ਢ', 'ਧ', 'ਭ', 'ਘਰ', 'ਤ੍ਹਾਨੂੰ', 'ੴ']) assert.equal(toDevanagari(w), null, `${w}: tonal, left for a recording`);
  assert.equal(toDevanagari('abc'), null);
});
test('the order of voices: recording, Punjabi voice, Hindi voice, nothing', () => {
  const lookup = buildLookup({ clips: { l06: { text: 'ਕ', url: '/api/gurmukhi-sound/file/l06?v=1', speaker: 'Owner' } } });
  assert.equal(pickSource('ਕ', lookup, '', false, true).kind, 'recording');
  assert.equal(pickSource('ਖ', lookup, '', true, true).kind, 'voice');
  const h = pickSource('ਖ', lookup, '', false, true);
  assert.deepEqual(h, { kind: 'hindi', text: 'ख' });
  assert.match(sourceLabel(h), /Hindi computer voice/);
  assert.equal(pickSource('ਘ', lookup, '', false, true).kind, 'none', 'a tonal letter never falls back to Hindi');
  assert.equal(pickSource('ਖ', lookup, '', false, false).kind, 'none');
});
test('every course word and letter with no tonal sound has a Hindi reading', () => {
  const items = JSON.parse(readFileSync(new URL('../../backend/gurmukhi-sound-items.json', import.meta.url), 'utf8'));
  const missed = items.filter((i) => i.kind !== 'gurbani' && !/[ਘਝਢਧਭ]|੍ਹ/.test(i.text) && !toDevanagari(i.text));
  assert.deepEqual(missed.map((i) => i.text), []);
});
test('the switch, the screen and the server agree', () => {
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('src/content.tsx'), /feat_gurmukhi_record: 'on'/);
  assert.match(read('backend/server.js').match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_gurmukhi_record'/);
  const screen = read('src/learn/pages/record.tsx');
  assert.match(screen, /on\('gurmukhi_record'\)/);
  assert.match(screen, /consent/, 'nothing is sent before the recorder agrees');
  assert.doesNotMatch(read('src/gurmukhi/SoundParts.tsx'), /sendTake|recordApi/, "the tutor's own recordings are never sent");
});
test('after a clip the phone audio goes back to the player mode, so kirtan still plays with the screen locked', () => {
  // expo-audio fills every key left out of setAudioModeAsync with its default (shouldPlayInBackground false, mixing
  // with other apps), so a short mode here would stop the kirtan player in the background and its lock-screen controls.
  const src = readFileSync(new URL('./clipRecorder.ts', import.meta.url), 'utf8');
  const calls = src.match(/setAudioModeAsync\([^)]*\)/g) || [];
  assert.ok(calls.length >= 4, 'every mode change is checked');
  for (const c of calls) assert.match(c, /PLAYBACK/, `${c}: uses the full player mode`);
  const mode = src.match(/const PLAYBACK = \{[^}]*\}/)?.[0] || '';
  assert.match(mode, /shouldPlayInBackground: true/);
  assert.match(mode, /interruptionMode: 'doNotMix'/);
  assert.match(mode, /interruptionModeAndroid: 'doNotMix'/);
  assert.match(mode, /allowsRecording: false/);
});
test('in a browser, a clip discarded while the microphone was refused does not swallow the next Record', () => {
  // Record, then Discard while the browser asks, then Block: the discard mark must not stay set, or the next Record
  // (after allowing the microphone) would be thrown away as soon as it starts.
  const src = readFileSync(new URL('./clipRecorder.web.ts', import.meta.url), 'utf8');
  const onRefused = src.match(/catch \(e\) \{[^}]*\}/)?.[0] || '';
  assert.match(onRefused, /stale\.current = false/);
});
test('on a phone, a clip discarded or left while it is still starting never opens the microphone', () => {
  const src = readFileSync(new URL('./clipRecorder.ts', import.meta.url), 'utf8');
  assert.match(src, /const discard = useCallback\(\(\) => \{\s*gen\.current\+\+;/, 'Discard marks a waiting start as gone');
  assert.match(src, /return \(\) => \{ live\.current = false; gen\.current\+\+;/, 'so does leaving');
  assert.match(src, /prepareToRecordAsync\(\);\s*if \(gen\.current !== mine\) \{ await setAudioModeAsync\(PLAYBACK\)\.catch\(\(\) => \{\}\); return; \}\s*recorder\.record\(\);/, 'checked again just before recording');
});
console.log(`gurmukhi record: ${n} checks passed`);
