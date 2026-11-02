// Tests for src/affirmations (Positive Words): the words, timing, the safe volume mix, colours, saved state and lists.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import {
  DEFAULT_PREFS, EMPTY, FLASH_MS, FADE_MS, MAX_ITEMS, MODES, SAFE_MAX, SCHEME_IDS, SILENT_BG_MAX, SILENT_VOICE, SLEEP_OPTIONS, SPEEDS, THEMES,
  TEXT_DEFAULT, TEXT_MAX, TEXT_MIN, WHISPER_MIN,
  NO_BG_HEADINGS, addItem, bgAllowed, checkText, cleanBg, clampTextSize, cleanPrefs, cleanState, colours, contrast, copyTheme, countByTheme, createList, deleteList, durationFor,
  editItem, effectiveMode, linesFor, locate, looksLikeGurbani, mix, moveItem, moveList, newId, orderFor, positionAt, recordingName, remaining,
  removeItem, renameList, setRecording, shuffled, sleepDue, startOf, stepVolume, visibleFor, voiceFor,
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
  assert.match(S.silentLabel, /Experimental: you will not hear it, and its effects are not scientifically proven\./);
  assert.match(S.firstNote, /encouragement/);
  assert.match(S.firstNote, /not a replacement for professional help/);
  assert.match(S.firstNote, /driving/);
});

// ---------- volumes ----------
const P = (o) => ({ ...DEFAULT_PREFS, bg: { key: 'library:1', title: 'Track', url: 'https://x.test/a.mp3', credit: '', heading: 'Sikh Songs' }, ...o });

test('Normal mode: the volumes chosen, never above the safe cap', () => {
  assert.deepEqual(mix(P({ voice: 'phone', voiceVolume: 0.6, bgVolume: 0.4 })), { voice: 0.6, bg: 0.4, mode: 'normal' });
  assert.deepEqual(mix(P({ voice: 'phone', voiceVolume: 5, bgVolume: 9 })), { voice: SAFE_MAX, bg: SAFE_MAX, mode: 'normal' });
  assert.deepEqual(mix(P({ voice: 'off', voiceVolume: 0.6 })), { voice: 0, bg: 0.4, mode: 'normal' });
  assert.equal(mix(P({ bg: null, voice: 'phone' })).bg, 0);
});

test('Whisper mode: the voice sits under the background sound but never below a clear, audible minimum', () => {
  const m = mix(P({ mode: 'whisper', voice: 'phone', voiceVolume: 0.8, bgVolume: 0.6 }));
  assert.ok(m.voice < m.bg && m.voice >= WHISPER_MIN, JSON.stringify(m));
  assert.equal(mix(P({ mode: 'whisper', voice: 'phone', voiceVolume: 0.8, bgVolume: 0.05 })).voice, WHISPER_MIN);
  assert.equal(mix(P({ mode: 'whisper', voice: 'phone', voiceVolume: 0, bgVolume: 0.5 })).voice, WHISPER_MIN, 'still audible if listened for');
  assert.ok(mix(P({ mode: 'whisper', voice: 'mine', voiceVolume: 0.6, bg: null })).voice >= WHISPER_MIN);
});

test('Silent mode only when turned on deliberately and there is a sound to sit under; always low and safe', () => {
  assert.equal(effectiveMode(P({ mode: 'silent', silentUnlocked: false })), 'normal');
  assert.equal(effectiveMode(P({ mode: 'silent', silentUnlocked: true, bg: null })), 'normal');
  const m = mix(P({ mode: 'silent', silentUnlocked: true, voice: 'phone', voiceVolume: 0.8, bgVolume: 0.8 }));
  assert.deepEqual(m, { voice: SILENT_VOICE, bg: SILENT_BG_MAX, mode: 'silent' });
  assert.ok(m.voice < m.bg / 10, 'the voice is far under the sound');
  for (const mode of MODES) for (const v of [0, 0.3, 0.8, 2]) for (const b of [0, 0.3, 0.8, 2]) {
    const x = mix(P({ mode, silentUnlocked: true, voice: 'phone', voiceVolume: v, bgVolume: b }));
    assert.ok(x.voice >= 0 && x.voice <= SAFE_MAX && x.bg >= 0 && x.bg <= SAFE_MAX, JSON.stringify(x));
  }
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

test('Roman-letter Mool Mantar is caught like the Gurmukhi (audit M4)', () => {
  for (const s of ['ik oankaar sat naam karta purakh', 'Ek Onkar', 'Ik Onkaar, Satnam', 'sati naamu', 'nirbhau nirvair akaal moorat', 'gur prasad', 'Ajooni Saibhang'])
    assert.ok(looksLikeGurbani(s), s);
  for (const s of ['I am calm and steady', 'Today I will be kind', 'My family is a gift', 'I sat down and rested', 'Karta is my friend'])
    assert.ok(!looksLikeGurbani(s), s);
});

console.log(`\n${n} Positive Words tests passed`);
