// Run: node src/silent/choice.test.mjs. When Silent is offered, what is played, and what happens when it cannot be made.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Cannot, FAIL_TEXT, MOST_SECONDS, SILENT_TEXT, WARNING, canTryAgain, isSilentError, offered, playsSilent, whyOf } from './choice.ts';
import { silentTracks } from './tracks.ts';
import { LISTEN_TEXT } from '../listen/words.ts';
import { PAGE_TEXT } from '../chrome/pageStrings.ts';
import { TEXT as RAKHYA_TEXT } from '../rakhya/logic.ts';
import { MODE_TEXT } from '../affirmations/strings.ts';
import { V } from '../affirmations/bgvoiceText.ts';

const here = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const base = { on: true, can: true, recording: true, rounds: false, silentNow: false, seconds: 300, most: MOST_SECONDS, readable: true };

test('offered for a recording of up to 20 minutes whose file can be read', () => {
  assert.equal(offered(base), true);
  assert.equal(offered({ ...base, seconds: MOST_SECONDS }), true);
  for (const no of [{ on: false }, { can: false }, { recording: false }, { rounds: true }, { seconds: MOST_SECONDS + 1 }, { seconds: 0 }, { readable: null }, { readable: false }]) assert.equal(offered({ ...base, ...no }), false, JSON.stringify(no));
});
test('while Silent is on (being made, playing, or failed) the choice stays, so that one can go back', () => {
  assert.equal(offered({ ...base, silentNow: true, seconds: 0, readable: null }), true);
  assert.equal(offered({ ...base, silentNow: true, recording: false }), false);
});
test('what is played', () => {
  const a = { on: true, can: true, recording: true, rounds: false, chosen: true, aloud: false };
  assert.equal(playsSilent(a), true);
  for (const no of [{ chosen: false }, { aloud: true }, { recording: false }, { rounds: true }, { on: false }, { can: false }]) assert.equal(playsSilent({ ...a, ...no }), false, JSON.stringify(no));
});
test('why it failed, and when trying again can help', () => {
  assert.equal(whyOf(new Cannot('host')), 'host');
  assert.equal(whyOf(new Error('x')), 'read');
  assert.ok(isSilentError(new Cannot('net').message) && !isSilentError('timeout') && !isSilentError(null));
  assert.deepEqual(['long', 'host', 'net', 'read'].map(canTryAgain), [false, false, true, true]);
});
test('the limit is the phone\'s own', () => {
  const kt = here('../../modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/SilentVoice.kt');
  assert.match(kt, /MOST_SECONDS = 20 \* 60/);
  assert.equal(MOST_SECONDS, 1200);
});
test('every word in three languages', () => {
  const all = [...Object.values(SILENT_TEXT), ...Object.values(FAIL_TEXT), WARNING.title, ...Object.values(WARNING.what), WARNING.proof, WARNING.who, WARNING.stop, WARNING.care];
  const elsewhere = ['I understand', 'Cancel', 'Close'];
  for (const x of all) if (!elsewhere.includes(x)) assert.ok(/[਀-੿]/.test(LISTEN_TEXT[x]?.pa ?? '') && /[ऀ-ॿ]/.test(LISTEN_TEXT[x]?.hi ?? ''), x);
});

// The short text under each Completely silent, and the slides, say what the warning says (notes repo, silent-research, parts 8 and 11).
test('the short words agree with the warning, in three languages', () => {
  const three = (en) => ({ en, pa: PAGE_TEXT[en]?.pa ?? '', hi: PAGE_TEXT[en]?.hi ?? '' });
  const need = {
    en: [/most adults do not hear/, /Children, young people, dogs and cats may hear it, pets often clearly/, /at least 1 metre from everyone, 2 metres at night, never under a pillow/, /Stop if anyone hears it or feels unwell/],
    pa: [/ਜ਼ਿਆਦਾਤਰ ਵੱਡਿਆਂ ਨੂੰ ਨਹੀਂ ਸੁਣਦੀ/, /ਬੱਚੇ, ਨੌਜਵਾਨ, ਕੁੱਤੇ ਅਤੇ ਬਿੱਲੀਆਂ ਇਸ ਨੂੰ ਸੁਣ ਸਕਦੇ ਹਨ, ਪਾਲਤੂ ਜਾਨਵਰ ਅਕਸਰ ਸਾਫ਼/, /ਘੱਟੋ-ਘੱਟ 1 ਮੀਟਰ ਦੂਰ ਰੱਖੋ, ਰਾਤ ਨੂੰ 2 ਮੀਟਰ, ਅਤੇ ਸਿਰਹਾਣੇ ਹੇਠਾਂ ਕਦੇ ਨਾ ਰੱਖੋ/, /ਬੰਦ ਕਰ ਦਿਓ/],
    hi: [/ज़्यादातर बड़ों को सुनाई नहीं देती/, /बच्चे, युवा, कुत्ते और बिल्लियाँ इसे सुन सकते हैं, पालतू जानवर अक्सर साफ़/, /कम से कम 1 मीटर दूर रखें, रात को 2 मीटर, और तकिए के नीचे कभी न रखें/, /बंद कर दें/],
  };
  for (const x of [three(RAKHYA_TEXT.silentWhat), three(MODE_TEXT.still.detail), V.silentWhat]) for (const l of ['en', 'pa', 'hi']) for (const re of need[l]) assert.match(x[l], re);
  assert.match(MODE_TEXT.still.detail, /No study has shown that it helps/); assert.match(V.behindNote.en, /not proven/); assert.match(RAKHYA_TEXT.silentHonest, /not proven/);
  // Untrue, by the same research: that nobody hears it, and that children and pets hear only something faint.
  const old = /grown-up ears|ears cannot hear|people do not hear|No voice is heard|faint high sound|ਕੰਨ ਨਹੀਂ ਸੁਣ|ਲੋਕ ਨਹੀਂ ਸੁਣਦੇ|ਕੋਈ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣਦੀ|ਹਲਕੀ ਤਿੱਖੀ ਆਵਾਜ਼|कान नहीं सुन|लोग नहीं सुनते|कोई आवाज़ सुनाई नहीं देती|हल्की तीखी आवाज़/;
  const walk = (d) => readdirSync(new URL(d, import.meta.url), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}${e.name}/`) : /\.tsx?$/.test(e.name) ? [`${d}${e.name}`] : []));
  const files = [...walk('../'), ...walk('../../app/'), '../../desktop/affirmations/Affirmations.ps1', '../../desktop/affirmations/README.md'];
  assert.ok(files.length > 300);
  for (const f of files) assert.doesNotMatch(here(f), old, f);
});

const env = (o = {}) => {
  const log = [];
  return { log, most: 1200, room: 1500, spare: 0, oneByOne: true, there: () => true, free: (m) => log.push(`free ${m.uri}`),
    length: async (u) => { log.push(`length ${u}`); return 100; }, make: async (u) => { log.push(`make ${u}`); return { uri: `s-${u}`, levels: '', seconds: 100 }; }, ...o };
};
const why = (p) => p.then(() => 'made', whyOf);

test('made once, and kept while it is needed', async () => {
  const e = env(), t = silentTracks(e);
  t.need(['a']);
  assert.equal((await t.get('a')).uri, 's-a');
  assert.equal((await t.get('a')).uri, 's-a');
  assert.deepEqual(e.log, ['length a', 'make a']);
  t.need(['b']);
  assert.deepEqual(e.log.slice(2), ['free s-a']);
});
test('the one that plays and the next are both kept', async () => {
  const e = env(), t = silentTracks(e);
  t.need(['a']); await t.get('a', 100);
  t.need(['a', 'b']); await t.get('b', 0, 100);
  assert.ok(!e.log.some((x) => x.startsWith('free')));
});
test('too long: never fetched, also when only its head tells the length', async () => {
  const e = env({ length: async () => 1201 }), t = silentTracks(e);
  assert.equal(await why(t.get('a', 1300)), 'long');
  assert.equal(await why(t.get('b')), 'long');
  assert.equal(await why(t.get('b')), 'long');
  assert.ok(!e.log.some((x) => x.startsWith('make')));
});
test('no length is not guessed', async () => {
  for (const n of [0, NaN, Infinity]) assert.equal(await why(silentTracks(env({ length: async () => n })).get('a')), 'read');
});
test('made ahead only when there is room beside the one that plays; when its turn comes it is made', async () => {
  const e = env({ length: async () => 900 }), t = silentTracks(e);
  assert.equal(await why(t.get('b', 0, 900)), 'later');
  assert.equal(await why(t.get('b')), 'made');
});
test('what is no longer wanted is given up, and the new one does not wait for it', async () => {
  let stop;
  const e = env({ make: (u, gone) => (u === 'slow' ? new Promise((_, no) => { stop = setInterval(() => { if (gone()) { clearInterval(stop); no(new Cannot('gone')); } }, 1); }) : Promise.resolve({ uri: u, levels: '', seconds: 1 })) });
  const t = silentTracks(e);
  t.need(['slow']);
  const first = why(t.get('slow', 100));
  await new Promise((r) => setTimeout(r, 5));
  t.need(['b']);
  assert.equal((await t.get('b', 100)).uri, 'b');
  assert.equal(await first, 'gone');
});
test('a failure is not kept: the next try fetches again', async () => {
  let n = 0;
  const t = silentTracks(env({ make: async () => { if (!n++) throw new Cannot('net'); return { uri: 'x', levels: '', seconds: 1 }; } }));
  assert.equal(await why(t.get('a', 5)), 'net');
  assert.equal(await why(t.get('a', 5)), 'made');
});
test('made again when the phone has cleared its cache', async () => {
  let there = true;
  const e = env({ there: () => there }), t = silentTracks(e);
  t.need(['a']); await t.get('a', 5); there = false; await t.get('a', 5);
  assert.equal(e.log.filter((x) => x === 'make a').length, 2);
});

test('wiring: never the normal sound when Silent was asked for; the alarm and singing are always heard', () => {
  const p = here('../listen/PlayerProvider.tsx');
  assert.match(p, /if \(held\.current\) \{ if \(s\.playing\) player\.pause\(\); checkSleep\(\); return; \}/);
  assert.match(p, /held\.current = 'making';\n    try \{ player\.pause\(\); player\.volume = 0; player\.muted = true; \}/);
  assert.match(p, /canBoost && vol\.boost && !!item && !silentSound/, 'Louder would bring sound down to where it is heard');
  assert.match(p, /isSilentError\(error\) \|\| silentSound\) return;/, 'not told to the dashboard as a dead recording');
  assert.ok(!/listen\.play\(/.test(here('../../app/alarm.tsx')));
  for (const f of ['../listen/NowPlaying.tsx', '../library/ReaderAudio.tsx', '../pothi/PlayAlong.tsx', '../dailyhukamnama/parts.tsx', '../../app/sangrand.tsx', '../amritvela/LocalRecordings.tsx']) assert.match(here(f), /<SilentChoice/, f);
  assert.match(here('../listen/MiniPlayer.tsx'), /silent\.step \? ct\('\{title\}, \{state\}\. Open player', \{ title: shown, state: line \}\)/, 'the small player says it in the app language in Silent too');
  for (const f of ['../listen/SilentChoice.tsx', '../../app/rakhya/shabad.tsx', '../../app/affirmations/voice.tsx', '../../app/affirmations/settings.tsx']) assert.match(here(f), /warn\.before\(/, f);
});
