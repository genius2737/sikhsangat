// Tests for src/affirmations (Subliminal Affirmation): the words, timing, the safe volume mix, colours, saved state and lists.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/logic.test.mjs (Node 22.18+)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  DEFAULT_PREFS, EMPTY, FLASH_MS, FADE_MS, MAX_ITEMS, MODES, SAFE_MAX, SCHEME_IDS, SILENT_BG_MAX, SILENT_VOICE, SLEEP_OPTIONS, SPEEDS, THEMES,
  TEXT_DEFAULT, TEXT_MAX, TEXT_MIN, WHISPER_MIN,
  NO_BG_HEADINGS, addItem, bgAllowed, checkText, cleanBg, clampTextSize, cleanPrefs, cleanState, packState, colours, contrast, copyTheme, countByTheme, createList, deleteList, durationFor,
  editItem, effectiveMode, linesFor, locate, looksLikeGurbani, mix, moveItem, moveList, newId, orderFor, playsAtOnce, positionAt, recordingName, remaining,
  removeItem, renameList, setRecording, shuffled, sleepDue, startOf, stepVolume, visibleFor, voiceFor,
  NOISE_BED, NOISE_PEAK, MIN_FLASH_GAP_MS, flashAllowed, flashOpacity, noiseBedWav, voiceIn,
} from './logic.ts';
import { WORDS } from './words.ts';
import { S } from './strings.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// ---------- the words ----------
test('about 100 original affirmations across all seven themes, with unique ids', () => {
  assert.ok(WORDS.length >= 95 && WORDS.length <= 110, `count ${WORDS.length}`);
  assert.equal(new Set(WORDS.map((w) => w.id)).size, WORDS.length);
  const counts = countByTheme(WORDS);
  assert.deepEqual(Object.keys(counts), [...THEMES]);
  for (const t of THEMES) assert.ok(counts[t] >= 12, `${t} has ${counts[t]}`);
  assert.equal(new Set(WORDS.map((w) => w.en.toLowerCase())).size, WORDS.length, 'no English line repeats');
});

test('every line is short plain English with a Punjabi version marked needs-review', () => {
  for (const w of WORDS) {
    assert.ok(w.en.length > 8 && w.en.length <= 60, w.en);
    assert.match(w.en, /^[A-Z][A-Za-z ,.'-]+[.]$/, w.en);
    assert.match(w.pa, /^[਀-੿ ,.!?'\-।]+$/, `Gurmukhi only: ${w.pa}`);
    assert.equal(w.paStatus, 'needs-review');
  }
});

test('no Gurbani is used as affirmation text, and the guard catches it in lists', () => {
  for (const w of WORDS) { assert.ok(!looksLikeGurbani(w.en), w.en); assert.ok(!looksLikeGurbani(w.pa), w.pa); }
  assert.ok(looksLikeGurbani('ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ'));
  assert.ok(looksLikeGurbani('ਮਨਿ ਮਾਨਿਐ ਅੰਮ੍ਰਿਤ ਰਸੁ ਪੀਜੈ ॥੧॥'));
  assert.ok(looksLikeGurbani('Waheguru'));
  assert.ok(!looksLikeGurbani('ਇਹ ਪਲ ਕਾਫ਼ੀ ਹੈ।'), 'the ordinary Punjabi full stop is fine');
  assert.deepEqual(checkText('  ਵਾਹਿਗੁਰੂ  '), { ok: false, why: 'gurbani' });
  assert.deepEqual(checkText('   '), { ok: false, why: 'empty' });
  assert.deepEqual(checkText('  I   am  here  '), { ok: true, text: 'I am here' });
});

test('no medical, guaranteed or "it works" claims in the words or the screens', () => {
  const claims = /\b(cure[sd]?|heal(s|ed)?|guarantee[sd]?|therap(y|eutic)|treat(s|ment)? (anxiety|depression|illness)|proven to|reprogram|subconscious|manifest)\b/i;
  for (const w of WORDS) assert.ok(!claims.test(w.en), w.en);
  const texts = Object.values(S).filter((v) => typeof v === 'string');
  for (const s of texts) {
    if (/not scientifically proven/.test(s)) continue; // the Silent label says plainly that it is *not* proven
    assert.ok(!claims.test(s), s);
  }
  assert.match(S.silentLabel, /^Experimental: .*very quiet.*its effects are not scientifically proven\.$/);
  assert.equal(S.title, 'Positive affirmations', 'the name people see');
  assert.match(S.firstNote, /encouragement/);
  assert.match(S.firstNote, /not a replacement for professional help/);
  assert.match(S.firstNote, /driving/);
});

// ---------- volumes ----------
const P = (o) => ({ ...DEFAULT_PREFS, bg: { key: 'library:1', title: 'Track', url: 'https://x.test/a.mp3', credit: '', heading: 'Sikh Songs' }, ...o });

test('Normal mode: the volumes chosen, never above the safe cap', () => {
  assert.deepEqual(mix(P({ voice: 'phone', voiceVolume: 0.6, bgVolume: 0.4 })), { voice: 0.6, bg: 0.4, noise: 0, mode: 'normal' });
  assert.deepEqual(mix(P({ voice: 'phone', voiceVolume: 5, bgVolume: 9 })), { voice: SAFE_MAX, bg: SAFE_MAX, noise: 0, mode: 'normal' });
  assert.deepEqual(mix(P({ voice: 'off', voiceVolume: 0.6 })), { voice: 0, bg: 0.4, noise: 0, mode: 'normal' });
  assert.equal(mix(P({ bg: null, voice: 'phone', mode: 'whisper' })).noise, 0, 'the noise bed is for Silent mode only');
  assert.equal(mix(P({ bg: null, voice: 'phone' })).bg, 0);
});

test('Whisper mode: the voice sits under the background sound but never below a clear, audible minimum', () => {
  const m = mix(P({ mode: 'whisper', voice: 'phone', voiceVolume: 0.8, bgVolume: 0.6 }));
  assert.ok(m.voice < m.bg && m.voice >= WHISPER_MIN, JSON.stringify(m));
  assert.equal(mix(P({ mode: 'whisper', voice: 'phone', voiceVolume: 0.8, bgVolume: 0.05 })).voice, WHISPER_MIN);
  assert.equal(mix(P({ mode: 'whisper', voice: 'phone', voiceVolume: 0, bgVolume: 0.5 })).voice, WHISPER_MIN, 'still audible if listened for');
  assert.ok(mix(P({ mode: 'whisper', voice: 'mine', voiceVolume: 0.6, bg: null })).voice >= WHISPER_MIN);
});

test('Silent mode only when turned on deliberately; always low and safe', () => {
  assert.equal(effectiveMode(P({ mode: 'silent', silentUnlocked: false })), 'normal');
  const m = mix(P({ mode: 'silent', silentUnlocked: true, voice: 'phone', voiceVolume: 0.8, bgVolume: 0.8 }));
  assert.deepEqual(m, { voice: SILENT_VOICE, bg: SILENT_BG_MAX, noise: 0, mode: 'silent' });
  assert.ok(m.voice < m.bg, 'the voice sits under the sound');
  for (const mode of MODES) for (const v of [0, 0.3, 0.8, 2]) for (const b of [0, 0.3, 0.8, 2]) for (const bg of [P({}).bg, null]) {
    const x = mix(P({ mode, silentUnlocked: true, voice: 'phone', voiceVolume: v, bgVolume: b, bg }));
    for (const k of ['voice', 'bg', 'noise']) assert.ok(x[k] >= 0 && x[k] <= SAFE_MAX, JSON.stringify(x));
  }
});

// The bug: on the phone Silent mode fell back to Normal whenever there was no background track (and today none can be
// chosen, see bgAllowed), so the words never flashed and the voice played at full volume; and with the voice set to
// "No voice" the flash came with no spoken layer at all. Silent must always give both together.
test('Silent mode without a background track: the words flash AND a quiet voice plays, over a generated noise bed', () => {
  const p = P({ mode: 'silent', silentUnlocked: true, bg: null, voice: 'phone', voiceVolume: 0.8 });
  assert.equal(effectiveMode(p), 'silent', 'no fall back to Normal');
  const m = mix(p);
  assert.deepEqual(m, { voice: SILENT_VOICE, bg: 0, noise: NOISE_BED, mode: 'silent' });
  assert.ok(m.voice > 0 && m.voice < m.noise, 'the quiet voice sits on the noise bed');
  assert.ok(visibleFor(m.mode, 7000) < 7000, 'the line flashes instead of staying');
});

test('Silent mode with "No voice" still plays the quiet spoken layer from the same list', () => {
  const p = P({ mode: 'silent', silentUnlocked: true, bg: null, voice: 'off' });
  assert.equal(mix(p).voice, SILENT_VOICE);
  assert.equal(voiceIn(effectiveMode(p), 'off'), 'phone');
  assert.deepEqual(voiceFor(voiceIn('silent', 'off'), 'calm-1', {}), { kind: 'speech' });
  assert.equal(voiceIn('normal', 'off'), 'off', 'other modes keep the choice');
  assert.equal(voiceIn('silent', 'mine'), 'mine');
  assert.ok(SILENT_VOICE > 0 && SILENT_VOICE <= 0.1, 'barely audible, not muted');
});

test('the flash and the voice start together, fade softly, and never more than 3 flashes a second', () => {
  const d = durationFor('Hard moments pass.', 'quick');
  // the voice starts on the first tick of a line; the flash is already rising then and fully on after the fade
  assert.ok(flashOpacity('silent', 100, d, false) > 0, 'on screen while the voice starts');
  assert.ok(flashOpacity('silent', 0, d, false) < 0.5, 'fades in, no hard blink');
  assert.equal(flashOpacity('silent', FADE_MS, d, false), 1);
  assert.equal(flashOpacity('silent', visibleFor('silent', d), d, false), 0, 'gone after the flash');
  assert.ok(flashOpacity('silent', visibleFor('silent', d) - FADE_MS / 2, d, false) > 0 && flashOpacity('silent', visibleFor('silent', d) - FADE_MS / 2, d, false) < 1, 'fades out');
  assert.equal(flashOpacity('normal', 3000, 7000, false), 1);
  assert.equal(flashOpacity('silent', 100, d, true), 1, 'Reduce Motion: no fade, still shown');
  assert.ok(MIN_FLASH_GAP_MS >= 1000 / 3, 'at most 3 flashes a second');
  assert.equal(flashAllowed(0, 1000), true);
  assert.equal(flashAllowed(1000, 1000 + MIN_FLASH_GAP_MS - 1), false, 'tapping Next fast never flashes faster');
  assert.equal(flashAllowed(1000, 1000 + MIN_FLASH_GAP_MS), true);
  for (const sp of Object.keys(SPEEDS)) assert.ok(durationFor('A.', sp) >= MIN_FLASH_GAP_MS);
});

test('the noise bed is made in code: a valid, quiet, seamless WAV loop, the same every time', () => {
  const wav = noiseBedWav(2, 8000, 7);
  const dv = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  const tag = (o) => String.fromCharCode(...wav.slice(o, o + 4));
  assert.equal(tag(0), 'RIFF'); assert.equal(tag(8), 'WAVE'); assert.equal(tag(12), 'fmt '); assert.equal(tag(36), 'data');
  assert.equal(dv.getUint32(4, true), wav.length - 8);
  assert.equal(dv.getUint16(22, true), 1, 'mono'); assert.equal(dv.getUint32(24, true), 8000); assert.equal(dv.getUint16(34, true), 16);
  const n = dv.getUint32(40, true) / 2;
  assert.equal(n, 16000);
  let peak = 0, sum = 0;
  const s = (i) => dv.getInt16(44 + i * 2, true);
  for (let i = 0; i < n; i++) { peak = Math.max(peak, Math.abs(s(i))); sum += Math.abs(s(i)); }
  assert.ok(peak <= 32767 * NOISE_PEAK + 1, `soft: peak ${peak}`);
  assert.ok(sum / n > 100, 'not silent');
  assert.ok(Math.abs(s(n - 1) - s(0)) < 32767 * 0.02, 'loops without a click');
  assert.deepEqual(noiseBedWav(2, 8000, 7), wav, 'the same every time');
  assert.ok(NOISE_BED > 0 && NOISE_BED <= SAFE_MAX);
});

test('Silent mode safety: photosensitivity warning before the first flash, a Stop that always works', () => {
  assert.equal(cleanPrefs({}).flashNoteSeen, false);
  assert.equal(cleanPrefs({ flashNoteSeen: true }).flashNoteSeen, true);
  assert.match(S.flashWarning, /flash/i);
  assert.match(S.flashWarning, /epilepsy|seizures|light-sensitive|photosensitiv/i);
  assert.equal(S.stop, 'Stop');
});

test('volume steps stay between 0 and the safe cap', () => {
  assert.equal(stepVolume(0.75, 1), SAFE_MAX);
  assert.equal(stepVolume(0.05, -1), 0);
  assert.equal(stepVolume(0.4, 1), 0.5);
});

// ---------- timing ----------
test('each line stays for its speed, and long lines get time for the voice to finish', () => {
  assert.equal(durationFor('This moment is enough.', 'normal'), SPEEDS.normal);
  assert.equal(durationFor('This moment is enough.', 'quick'), SPEEDS.quick);
  const long = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen';
  assert.equal(durationFor(long, 'quick'), 14 * 500 + 2000);
  assert.ok(SPEEDS.slow > SPEEDS.normal && SPEEDS.normal > SPEEDS.quick);
});

test('Silent mode shows each line briefly, with gentle fades and never a quick blink', () => {
  assert.equal(visibleFor('normal', 7000), 7000);
  assert.equal(visibleFor('silent', 7000), FLASH_MS + 2 * FADE_MS);
  for (const sp of Object.keys(SPEEDS)) {
    const d = durationFor('Hard moments pass.', sp);
    const on = visibleFor('silent', d);
    assert.ok(on >= FLASH_MS && d >= 4000, 'at most one new line every four seconds or so');
  }
});

test('the position comes from the time played: loops, stops at the end without loop, and next/previous line up', () => {
  const d = [1000, 2000, 3000];
  assert.deepEqual(positionAt(d, 0, true), { index: 0, round: 0, into: 0, done: false });
  assert.deepEqual(positionAt(d, 2500, true), { index: 1, round: 0, into: 1500, done: false });
  assert.deepEqual(positionAt(d, 6000 + 1200, true), { index: 1, round: 1, into: 200, done: false });
  assert.equal(positionAt(d, 6000, false).done, true);
  assert.equal(positionAt(d, 5999, false).index, 2);
  assert.equal(positionAt([], 10, true).done, true);
  assert.equal(startOf(d, 2), 3000);
  assert.equal(startOf(d, 1, 2), 13000);
  assert.equal(positionAt(d, startOf(d, 2, 1), true).index, 2);
});

test('shuffle is fixed for a seed, keeps every line, and changes between rounds', () => {
  const ids = Array.from({ length: 14 }, (_, i) => i);
  const a = shuffled(ids, 42), b = shuffled(ids, 42);
  assert.deepEqual(a, b);
  assert.deepEqual([...a].sort((x, y) => x - y), ids);
  assert.notDeepEqual(orderFor(ids, true, 42, 0), orderFor(ids, true, 42, 1));
  assert.equal(orderFor(ids, false, 42, 3), ids);
});

test('locate: the line showing at any time, with next and previous, looping and per-round shuffle', () => {
  const lines = [{ text: 'One.' }, { text: 'Two.' }, { text: 'Three.' }];
  const o = { speed: 'quick', shuffle: false, loop: true, seed: 1 };
  const q = SPEEDS.quick;
  let p = locate(lines, o, 0);
  assert.equal(p.line.text, 'One.');
  p = locate(lines, o, q + 10);
  assert.deepEqual([p.line.text, p.index, p.start, p.into], ['Two.', 1, q, 10]);
  assert.equal(locate(lines, o, p.start + p.duration).line.text, 'Three.', 'next');
  assert.equal(locate(lines, o, p.start - 1).line.text, 'One.', 'previous');
  p = locate(lines, o, 3 * q + 5);
  assert.deepEqual([p.line.text, p.round], ['One.', 1]);
  assert.equal(locate(lines, { ...o, loop: false }, 3 * q + 5).done, true);
  const many = Array.from({ length: 10 }, (_, i) => ({ text: `Line ${i}.` }));
  const r0 = locate(many, { ...o, shuffle: true }, 0).order, r1 = locate(many, { ...o, shuffle: true }, 10 * q).order;
  assert.notDeepEqual(r0.map((l) => l.text), r1.map((l) => l.text));
  assert.equal(locate([], o, 0).line, null);
});

test('sleep timer and the time left', () => {
  assert.equal(sleepDue(0, 1e9), false);
  assert.equal(sleepDue(10, 599999), false);
  assert.equal(sleepDue(10, 600000), true);
  assert.equal(remaining(61000), '1:01');
  assert.equal(remaining(-5), '0:00');
  assert.ok(SLEEP_OPTIONS.includes(0));
});

// ---------- colours and size ----------
test('every colour choice is easy to read, in light and dark', () => {
  for (const id of SCHEME_IDS) for (const dk of [false, true]) {
    const c = colours(id, dk);
    assert.ok(contrast(c.bg, c.fg) >= 7, `${id} ${dk ? 'dark' : 'light'} text ${contrast(c.bg, c.fg).toFixed(2)}`);
    assert.ok(contrast(c.bg, c.sub) >= 4.5, `${id} ${dk ? 'dark' : 'light'} small text ${contrast(c.bg, c.sub).toFixed(2)}`);
  }
  assert.deepEqual(colours('nope', false), colours('cream', false));
});

test('text size snaps to steps within limits', () => {
  assert.equal(clampTextSize(31), 32);
  assert.equal(clampTextSize(5), TEXT_MIN);
  assert.equal(clampTextSize(500), TEXT_MAX);
  assert.equal(clampTextSize('x'), TEXT_DEFAULT);
});

// ---------- saved state ----------
test('saved choices are cleaned: Silent never turns itself on, links must be https, unknown values fall back', () => {
  assert.deepEqual(cleanState(null), EMPTY);
  assert.deepEqual(cleanState('{not json'), EMPTY);
  const p = cleanPrefs({ mode: 'silent', speed: 'warp', voiceVolume: 3, bg: { key: 'k', title: 'T', url: 'http://x' }, sleepMinutes: 7, reminder: { enabled: true, hour: 25, minute: 30 } });
  assert.equal(p.mode, 'normal');
  assert.equal(p.speed, 'normal');
  assert.equal(p.voiceVolume, SAFE_MAX);
  assert.equal(p.bg, null);
  assert.equal(p.sleepMinutes, 0);
  assert.deepEqual(p.reminder, { enabled: true, hour: DEFAULT_PREFS.reminder.hour, minute: 30 });
  assert.equal(cleanPrefs({ mode: 'silent', silentUnlocked: true }).mode, 'silent');
  assert.equal(cleanPrefs({}).noteSeen, false, 'the first-use note shows until it is accepted');
  assert.equal(cleanPrefs({}).silentUnlocked, false, 'Silent is off by default');
});

test('saved lists drop bad items, Gurbani lines and unsafe recording paths; the source must exist', () => {
  const raw = JSON.stringify({
    lists: [
      { id: 'l1', name: ' Morning ', items: [{ id: 'm1', text: ' Good day ' }, { id: 'm1', text: 'dup' }, { id: 'm2', text: '' }, { id: 'm3', text: 'ਸਤਿ ਨਾਮੁ ॥' }, { id: 'bad id!', text: 'x' }] },
      { id: 'l1', name: 'Dup' }, { id: '', name: 'No id' },
    ],
    recordings: { m1: 'file:///data/voice/m1.m4a', m2: 'https://evil.test/a.m4a', '../x': 'file:///x' },
    source: { kind: 'list', id: 'gone' },
  });
  const s = cleanState(raw);
  assert.deepEqual(s.lists, [{ id: 'l1', name: 'Morning', items: [{ id: 'm1', text: 'Good day' }] }]);
  assert.deepEqual(s.recordings, { m1: 'file:///data/voice/m1.m4a' });
  assert.deepEqual(s.source, EMPTY.source);
});

test('recordings are kept by file name, and an old full path is put right after an iPhone update', () => {
  const place = (n) => `file:///new/Documents/affirmations-voice/${n}`;
  const old = 'file:///var/mobile/Containers/Data/Application/OLD-ID/Documents/affirmations-voice/mb1-m1.m4a';
  const s = cleanState(JSON.stringify({ recordings: { m1: old, m2: 'mb2-m2.m4a', m3: '../x.m4a', m4: 'file:///elsewhere/a.m4a' } }), place);
  assert.deepEqual(s.recordings, { m1: place('mb1-m1.m4a'), m2: place('mb2-m2.m4a'), m4: 'file:///elsewhere/a.m4a' });
  const kept = packState(s);
  assert.deepEqual(JSON.parse(kept).recordings, { m1: 'mb1-m1.m4a', m2: 'mb2-m2.m4a', m4: 'file:///elsewhere/a.m4a' });
  assert.deepEqual(cleanState(kept, place), s);
});

// ---------- lists ----------
test('make, rename, reorder and delete lists; deleting one drops its recordings and stops playing it', () => {
  let s = createList(EMPTY, 'Morning', 'la');
  s = createList(s, 'Night', 'lb');
  assert.equal(createList(s, '  ', 'lc'), null);
  assert.equal(createList(s, 'Again', 'la'), null);
  s = renameList(s, 'lb', 'Bedtime');
  assert.equal(s.lists[1].name, 'Bedtime');
  s = moveList(s, 1, 0);
  assert.deepEqual(s.lists.map((l) => l.id), ['lb', 'la']);
  assert.equal(moveList(s, 0, 5), null);
  s = addItem(s, 'la', 'I am ready', 'm1');
  s = setRecording(s, 'm1', 'file:///v/m1.m4a');
  s = { ...s, source: { kind: 'list', id: 'la' } };
  s = deleteList(s, 'la');
  assert.deepEqual(s.recordings, {});
  assert.deepEqual(s.source, EMPTY.source);
});

test('write, edit, order and remove lines; Gurbani and empty lines are refused', () => {
  let s = createList(EMPTY, 'Mine', 'la');
  s = addItem(s, 'la', 'First', 'm1');
  s = addItem(s, 'la', 'Second', 'm2');
  assert.equal(addItem(s, 'la', 'ੴ', 'm3'), null);
  assert.equal(addItem(s, 'la', '', 'm3'), null);
  assert.equal(addItem(s, 'la', 'Dup id', 'm1'), null);
  s = editItem(s, 'la', 'm1', 'First, changed');
  s = moveItem(s, 'la', 1, 0);
  assert.deepEqual(s.lists[0].items.map((i) => i.text), ['Second', 'First, changed']);
  s = setRecording(s, 'm2', 'file:///v/m2.m4a');
  s = removeItem(s, 'la', 'm2');
  assert.deepEqual(s.lists[0].items.map((i) => i.id), ['m1']);
  assert.deepEqual(s.recordings, {});
  let full = createList(EMPTY, 'Full', 'lf');
  for (let i = 0; i < MAX_ITEMS; i++) full = addItem(full, 'lf', `Line ${i}`, `m${i}`);
  assert.equal(addItem(full, 'lf', 'One too many', 'mx'), null);
});

test('new ids never clash; a theme can be copied into a list of your own', () => {
  let s = createList(EMPTY, 'A', newId('l', EMPTY, 1000));
  const id2 = newId('l', s, 1000);
  assert.notEqual(id2, s.lists[0].id);
  s = copyTheme(s, 'sleep', WORDS, 'My sleep words', 2000);
  const l = s.lists[1];
  assert.equal(l.items.length, countByTheme(WORDS).sleep);
  assert.equal(l.items[0].text, WORDS.find((w) => w.theme === 'sleep').en);
  assert.equal(new Set(l.items.map((i) => i.id)).size, l.items.length);
});

test('the lines played for a theme or a list; the voice for each line', () => {
  const calm = linesFor({ kind: 'theme', theme: 'calm' }, WORDS, []);
  assert.equal(calm.length, countByTheme(WORDS).calm);
  assert.ok(calm[0].pa);
  const lists = [{ id: 'la', name: 'Mine', items: [{ id: 'm1', text: 'Hello' }] }];
  assert.deepEqual(linesFor({ kind: 'list', id: 'la' }, WORDS, lists), [{ id: 'm1', text: 'Hello', pa: '' }]);
  assert.deepEqual(linesFor({ kind: 'list', id: 'zz' }, WORDS, lists), []);
  const rec = { m1: 'file:///v/m1.m4a' };
  assert.deepEqual(voiceFor('mine', 'm1', rec), { kind: 'file', uri: rec.m1 });
  assert.deepEqual(voiceFor('mine', 'm2', rec), { kind: 'speech' }, 'lines not recorded yet use the phone voice');
  assert.deepEqual(voiceFor('phone', 'm1', rec), { kind: 'speech' });
  assert.equal(voiceFor('off', 'm1', rec), null);
  assert.equal(recordingName('m1-2'), 'm1-2.m4a');
  assert.equal(recordingName('../../x'), 'x.m4a');
});

// ---------- respect (audit H1, M4) ----------
test('Gurbani is never a background sound: Kirtan, Paath, Katha and Dhadi headings, the kirtan list and Bani titles are refused', () => {
  const t = (o) => ({ key: 'library:abc', title: 'Morning Song', url: 'https://x.test/a.mp3', credit: '', heading: 'Sikh Songs', ...o });
  assert.ok(bgAllowed(t({})));
  for (const heading of NO_BG_HEADINGS) assert.equal(cleanBg(t({ heading })), null, heading);
  assert.equal(cleanBg(t({ key: 'kirtan:1' })), null, 'the dashboard kirtan list');
  assert.equal(cleanBg(t({ heading: '' })), null, 'a saved choice from before the rule has no heading and is dropped');
  for (const title of ['Dhan Japji Dhan Japji · Path Sahib', 'Japji Sahib', 'Sukhmani Sahib', 'Shabad Kirtan', 'Rehras Sahib', 'ੴ ਸਤਿ ਨਾਮੁ'])
    assert.equal(cleanBg(t({ title })), null, title);
  assert.equal(cleanPrefs({ bg: t({ heading: 'Nitnem and Paths' }) }).bg, null, 'a stored Gurbani background is removed on load');
  assert.ok(cleanPrefs({ bg: t({}) }).bg);
});

test('L10: "Start: Calm" starts playing, unless a note has not been read or there is no line', () => {
  const ok = { lines: 5, noteSeen: true, needFlashNote: false };
  assert.equal(playsAtOnce('1', ok), true);
  assert.equal(playsAtOnce(undefined, ok), false, 'opened any other way it waits for Play');
  assert.equal(playsAtOnce('1', { ...ok, lines: 0 }), false);
  assert.equal(playsAtOnce('1', { ...ok, noteSeen: false }), false);
  assert.equal(playsAtOnce('1', { ...ok, needFlashNote: true }), false);
  const read = (f) => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  for (const f of ['app/affirmations/index.tsx', 'app/affirmations/list.tsx']) assert.match(read(f), /'\/affirmations\/play', params: \{ start: '1' \}/, f);
  assert.match(read('app/affirmations/play.tsx'), /if \(startNow\) \{ router\.setParams\(\{ start: undefined \}\); p\.play\(\); \}/);
});
test('Roman-letter Mool Mantar is caught like the Gurmukhi (audit M4)', () => {
  for (const s of ['ik oankaar sat naam karta purakh', 'Ek Onkar', 'Ik Onkaar, Satnam', 'sati naamu', 'nirbhau nirvair akaal moorat', 'gur prasad', 'Ajooni Saibhang'])
    assert.ok(looksLikeGurbani(s), s);
  for (const s of ['I am calm and steady', 'Today I will be kind', 'My family is a gift', 'I sat down and rested', 'Karta is my friend'])
    assert.ok(!looksLikeGurbani(s), s);
});

console.log(`\n${n} Subliminal Affirmation tests passed`);
