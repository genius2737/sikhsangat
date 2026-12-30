// Tests for Today's Hukamnama in the app (src/dailyhukamnama/logic.ts) and its wiring. Run: npm run test:daily-hukamnama
// The day comes from the real server mapper (backend/dailyhukamnama.js) run on the saved BaniDB sample, so the app and
// the server are checked against the same shape. No network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { withRecord,
  LANGS, TEXT, aidsFor, archiveRows, cleanArchive, cleanDay, cleanPrefs, dayFromVerses, dayLabel, followLines, headingFrom, askedDay, indiaDate, nextDate, previousDate, recordingTitle, isHeading, isSgpcAudio, karaokeMode, lineIndex, savedFirst, scrollForLine, timingsId, titleDate,
} from './logic.ts';
import { pageLocale } from '../chrome/dates.ts';
import { kirtanAt, parseKirtanLines } from '../library/kirtansync.ts';
import { lineStarts, roughLine } from '../library/roughFollow.ts';

const require = createRequire(import.meta.url);
const H = require('../../backend/dailyhukamnama.js');
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const banidb = JSON.parse(read('../../scripts/samples/banidb-hukamnama-2026-11-25.json'));
const AUDIO = 'https://hs.sgpc.net/hukamnamaaudio/SGPCNET251126.mp3', KATHA = 'https://hs.sgpc.net/kathaaudio/katha251126.mp3';

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

// What GET /api/hukamnama/2026-11-25 answers, built by the server's own code from the saved samples.
const b = H.fromBaniDB(banidb);
const record = { date: '2026-11-25', ang: b.ang, shabadIds: b.shabadIds, lines: b.lines, audio: { hukamnama: AUDIO, katha: KATHA }, sgpc: { date: '2026-11-25', ang: 504, time: '05:30' } };
const singable = b.lines.filter((l) => !isHeading(l.gurmukhi));
const timings = { id: 'hukamnama-2026-11-25', kind: 'kirtan', bani_or_shabad: 'Hukamnama 2026-11-25', method: 'test', avg_conf: -0.5, grade: 'A', deployable: 'yes',
  lines: singable.map((l) => ({ id: l.id, shabad: l.shabad, ang: l.ang, line: l.line, gur: l.gurmukhi })),
  sequence: singable.map((l, i) => ({ line_id: l.id, start: 3 + i * 8, end: 9 + i * 8, conf: -0.4 })) };
const answer = (t = null) => JSON.parse(JSON.stringify(H.publicRecord(record, t)));

test('the server answer becomes a day: date, Ang, time, five lines, both SGPC links and the credits', () => {
  const d = cleanDay(answer());
  assert.equal(d.date, '2026-11-25'); assert.equal(d.ang, 504); assert.equal(d.time, '05:30');
  assert.equal(d.lines.length, 5);
  assert.equal(d.audio.hukamnama, AUDIO); assert.equal(d.audio.katha, KATHA);
  assert.match(d.credit.audio, /SGPC/); assert.match(d.credit.text, /BaniDB/);
  assert.equal(d.timings, null);
});

test('the heading line is marked, the shabad lines are not', () => {
  const d = cleanDay(answer());
  assert.deepEqual(d.lines.map((l) => l.heading), [true, false, false, false, false]);
  assert.equal(followLines(d.lines).length, 4);
  assert.equal(followLines(d.lines)[0].i, 1, 'Follow along starts on the first line after the heading');
});

test('only https links on sgpc.net are played', () => {
  assert.ok(isSgpcAudio(AUDIO) && isSgpcAudio('https://sgpc.net/a.mp3'));
  assert.ok(!isSgpcAudio('http://hs.sgpc.net/a.mp3') && !isSgpcAudio('https://sgpc.net.example.com/a.mp3') && !isSgpcAudio('https://example.com/a.mp3') && !isSgpcAudio(42));
  const d = cleanDay({ ...answer(), audio: { hukamnama: 'https://evil.example/a.mp3', katha: 'javascript:alert(1)' } });
  assert.equal(d.audio.hukamnama, null); assert.equal(d.audio.katha, null);
});

test('a damaged answer never breaks the screen', () => {
  assert.equal(cleanDay(null), null); assert.equal(cleanDay({}), null); assert.equal(cleanDay({ date: 'today', lines: [] }), null);
  assert.equal(cleanDay({ date: '2026-11-25', lines: [{ id: 'x', gurmukhi: '' }] }), null);
  const d = cleanDay({ date: '2026-11-25', ang: 99999, lines: [{ id: 1, gurmukhi: ' ਸਤਿ ਨਾਮੁ ' }], credit: { page: 'javascript:x' } });
  assert.equal(d.ang, null); assert.equal(d.lines[0].gurmukhi, 'ਸਤਿ ਨਾਮੁ'); assert.equal(d.credit.page, 'https://hs.sgpc.net/index.php');
});

test('Punjabi, English and Hindi: the right transliteration and meaning under each line', () => {
  const l = cleanDay(answer()).lines[1];
  const pa = aidsFor(l, 'pa'), en = aidsFor(l, 'en'), hi = aidsFor(l, 'hi');
  assert.equal(pa.translit, ''); assert.match(pa.meaning, /[਀-੿]/); assert.equal(pa.meaningLang, 'pa');
  assert.match(en.translit, /^aai jee/); assert.match(en.meaning, /^O Dear One/);
  assert.match(hi.translit, /[ऀ-ॿ]/); assert.match(hi.meaning, /[ऀ-ॿ]/); assert.equal(hi.meaningLang, 'hi');
  const noHindi = { ...l, hindi: '' };
  assert.equal(aidsFor(noHindi, 'hi').meaningLang, 'en', 'no Hindi meaning in BaniDB: the English one shows, marked as English');
  assert.deepEqual(aidsFor(cleanDay(answer()).lines[0], 'en'), { translit: '', meaning: '', meaningLang: 'en' }, 'a heading has no aids');
});

test('karaoke: grade A timings light the line being read; without them, Follow along', () => {
  const d = cleanDay(answer(timings));
  const tm = parseKirtanLines(d.timings, timingsId(d.date));
  assert.ok(tm);
  const idx = lineIndex(d.lines);
  const at = (sec) => { const v = kirtanAt(tm, sec); return v.current < 0 ? -1 : idx.get(tm.sequence[v.current].lineId); };
  assert.equal(at(1), -1, 'before the first line: nothing lit');
  assert.equal(at(4), 1, 'the first shabad line (after the heading) at 4 s');
  assert.equal(at(20), 3);
  assert.equal(karaokeMode(true, true), 'timed');
  assert.equal(karaokeMode(true, false), 'follow', 'timings, but the audio is not playing here: Follow along');
  assert.equal(karaokeMode(false, true), 'follow');
  assert.equal(cleanDay(answer({ ...timings, grade: 'C', deployable: 'no' })).timings, null, 'grade C timings never reach the app');
  assert.equal(parseKirtanLines(d.timings, timingsId('2026-11-24')), null, 'timings of another day are never used');
});

test('no timings: while the Hukamnama Audio plays, the line moves with the audio by its letters (rough follow)', () => {
  assert.equal(karaokeMode(false, true, 240), 'rough', 'audio playing here, its length known, no timings');
  assert.equal(karaokeMode(false, true, 0), 'follow', 'length not known yet (still loading): the reading-pace Follow along');
  assert.equal(karaokeMode(false, false, 240), 'follow', 'audio not playing here: Follow along at a reading pace');
  assert.equal(karaokeMode(true, true, 240), 'timed', 'timings always win');
  const d = cleanDay(answer());
  const starts = lineStarts(d.lines.map((l) => l.gurmukhi));
  const at = (sec, dur = 300) => roughLine(starts, sec, dur);
  assert.equal(at(0), 0, 'the start of the recording is the first line (the heading is read aloud too)');
  assert.equal(at(300), d.lines.length - 1, 'the end of the recording is the last line');
  let last = 0;
  for (let sec = 0; sec <= 300; sec += 5) { const i = at(sec); assert.ok(i >= last, 'never moves back while the audio plays on'); last = i; }
  assert.ok(at(150) > 0 && at(150) < d.lines.length - 1, 'half way through the audio is part way through the text');
  assert.equal(roughLine(starts, 10, 0), -1, 'no length: nothing is marked');
  const screen = read('./useDayAudio.ts');
  assert.match(screen, /karaokeMode\(!!timings, playing\('hukamnama'\) && !failed, listen\.duration\)/);
  assert.match(screen, /lineStarts\(day\.lines\.map\(\(l\) => l\.gurmukhi\)\)/);
  assert.match(screen, /mode === 'rough' && starts\) \{\s*active = roughLine\(starts, listen\.currentTime, listen\.duration\);/, 'the line comes from the audio position');
  assert.doesNotMatch(screen.slice(screen.indexOf("mode === 'rough' && starts"), screen.indexOf('const line = active')), /lit = true/, 'an estimate is never lit as being read');
  assert.match(read('../Reader.tsx'), /if \(led\) \{ setAuto\(false\); setFollowing\(false\); setHl\(-1\); if \(fa\.running\) fa\.toggle\(\); \}/, 'the reading-pace guides stop once the audio leads');
  assert.match(read('../../app/hukamnama.tsx'), /lead=\{audio\.lead\} follow=\{follow\}/);
  assert.match(read('./parts.tsx'), /'karaoke' : 'rough', lang\)/); assert.match(read('./parts.tsx'), /tr\('roughHint', lang\)/);
  assert.equal(TEXT.followHint.en, 'Reading pace, not linked to the audio', 'Follow along says honestly that it is not tied to the audio');
});

test('a heading is BaniDB\'s own mark, not a word guess (H9)', () => {
  // Every line of the banis saved in the repo with BaniDB's own line types (0 = Gurbani), as a Hukamnama line with and
  // without its meaning: no Gurbani line becomes a heading, and the short ones with ਘਰੁ or ਸਲੋਕ are among them.
  const fx = JSON.parse(read('../reader/sections.fixture.json'));
  const gurbani = Object.entries(fx).filter(([id]) => id !== '4').flatMap(([, x]) => x.rows).filter((r) => r[0] === 0 && !/ਧੁਨੀ ॥$/.test(r[3])).map((r) => r[3]);
  const words = gurbani.filter((g) => /ਘਰੁ|ਸਲੋਕ/.test(g) && g.split(' ').length <= 8);
  assert.ok(words.length >= 2, 'the lines the old rule got wrong are in the sample');
  for (const g of gurbani) { assert.equal(headingFrom({ gurmukhi: g, meant: true }), false, g); assert.equal(headingFrom({ gurmukhi: g }), false, g); }
  // BaniDB's mark wins over the words, both ways.
  assert.equal(headingFrom({ gurmukhi: words[0], header: 2 }), true); assert.equal(headingFrom({ gurmukhi: words[0], header: 0 }), false);
  // The two saved Hukamnamas: the headings are the lines Prof. Sahib Singh gives no meaning for, from server and BaniDB alike.
  for (const f of ['../../scripts/samples/banidb-hukamnama-2026-11-25.json', '../../scripts/banidb/fixtures/hukamnama-today.json']) {
    const r = H.fromBaniDB(JSON.parse(read(f)));
    const want = r.lines.map((l) => !l.meant);
    assert.ok(want.includes(true) && want.includes(false), f);
    assert.deepEqual(cleanDay({ date: '2026-12-01', ang: 1, lines: r.lines }).lines.map((l) => l.heading), want, f);
    const older = r.lines.map(({ meant: _m, ...l }) => l); // a record the server saved before it kept the mark
    assert.deepEqual(cleanDay({ date: '2026-12-01', ang: 1, lines: older }).lines.map((l) => l.heading), want, f);
    const verses = r.lines.map((l) => ({ id: String(l.id), gurmukhi: l.gurmukhi, english: l.english, translit: '', ...(l.meant ? { punjabi: l.punjabi } : {}) }));
    assert.deepEqual(dayFromVerses({ date: '2026-12-01', ang: 1, verses }).lines.map((l) => l.heading), want, f);
  }
});

test('the saved copy opens at once and the network refreshes it behind (L10)', async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const c = (date, audio = null) => ({ day: { date, audio }, fromCache: true });
  const good = (x) => x.day.date >= '2026-12-24';
  const run = async (kept, net, graceMs = 40) => {
    const fresh = [], from = Date.now();
    const got = await savedFirst(async () => kept, net, { good, graceMs, onFresh: (f) => fresh.push(f.day) }).catch((e) => e);
    const ms = Date.now() - from; await wait(130);
    return { got, ms, fresh };
  };
  const slow = (v, ms = 100) => async () => { await wait(ms); if (v instanceof Error) throw v; return v; };
  let r = await run(c('2026-12-24'), slow(c('2026-12-24', 'x')));
  assert.equal(r.got.day.audio, null); assert.ok(r.ms < 30, `today's saved copy does not wait (${r.ms} ms)`);
  assert.deepEqual(r.fresh, [{ date: '2026-12-24', audio: 'x' }], 'then the audio the server has added');
  r = await run(c('2026-12-24'), slow(c('2026-12-24')));
  assert.deepEqual(r.fresh, [], 'the same answer changes nothing');
  r = await run(c('2026-12-23'), slow(c('2026-12-24'), 5));
  assert.equal(r.got.day.date, '2026-12-24', 'a quick network: yesterday never flashes up'); assert.deepEqual(r.fresh, []);
  r = await run(c('2026-12-23'), slow(c('2026-12-24')));
  assert.equal(r.got.day.date, '2026-12-23'); assert.ok(r.ms < 90, 'a slow one: the older copy after a moment'); assert.equal(r.fresh[0].date, '2026-12-24');
  r = await run(c('2026-12-23'), slow(new Error('offline'), 5)); assert.equal(r.got.day.date, '2026-12-23'); assert.deepEqual(r.fresh, []);
  r = await run(null, slow(new Error('offline'), 5)); assert.equal(r.got.message, 'offline', 'nothing saved: the error is told');
  r = await run(null, slow(c('2026-12-24'), 5)); assert.equal(r.got.day.date, '2026-12-24');
  const cur = read('./current.ts'), s = read('../../app/hukamnama.tsx');
  assert.match(cur, /savedFirst<Current>\(/); assert.match(cur, /good: \(c\) => c\.day\.date >= indiaDate\(\)/);
  assert.match(s, /want \? await openDate\(want, serverOn, wasSaved\.current, later\) : await openToday\(serverOn, later\)/);
});

test('the page follows the sung line to the middle of the screen (H6)', () => {
  const view = { y: 0, h: 600, content: 3000 };
  const at = (line, v = view) => scrollForLine(line, v);
  assert.equal(at({ y: 1200, h: 100 }), 1200 + 50 - 300, 'a line off the screen comes to the middle');
  assert.equal(at({ y: 250, h: 100 }), null, 'a line already in the middle third does not move the page');
  assert.equal(at({ y: 20, h: 100 }), null, 'the first line cannot go above the top of the page');
  assert.equal(at({ y: 2900, h: 100 }), 2400, 'nor the last past its end');
  assert.equal(at({ y: 1000, h: 900 }), 940, 'a line taller than the screen starts near the top');
  assert.equal(at(undefined), null); assert.equal(at({ y: 1200, h: 100 }, { y: 0, h: 0, content: 0 }), null, 'nothing measured yet');
  // Played from start to end, the line being sung is on the screen at every step and in the middle away from the ends.
  let y = 0; const lines = Array.from({ length: 20 }, (_, i) => ({ y: 500 + i * 120, h: 110 }));
  for (const l of lines) {
    const to = scrollForLine(l, { y, h: 600, content: 3000 }); if (to != null) y = to;
    assert.ok(l.y >= y && l.y + l.h <= y + 600, `line at ${l.y} is on the screen (page at ${y})`);
  }
  const s = read('../Reader.tsx');
  assert.match(s, /const to = scrollForLine\(boxes\.current\[leadAt\]/);
  assert.match(s, /if \(!led \|\| auto \|\| target\.current \|\| Date\.now\(\) - userAt\.current < USER_SCROLL_PAUSE_MS\) return;/, 'a hand scroll is left alone for a moment');
});

test('Katha is offered only once its file is there (H7)', async () => {
  const { fileReady, readyFrom } = await import('./audioReady.ts');
  assert.equal(readyFrom(200, 'audio/mpeg'), 'yes'); assert.equal(readyFrom(200, null), 'yes');
  assert.equal(readyFrom(404, 'audio/mpeg'), 'no'); assert.equal(readyFrom(200, 'text/html; charset=UTF-8'), 'no', 'a "not found" page with a 200');
  for (const s of [405, 403, 503]) assert.equal(readyFrom(s, null), 'unknown', 'a server that refuses the question has not said no');
  const asked = [];
  const head = (status, type) => async (url, init) => { asked.push([url, init.method]); return { status, headers: { get: () => type } }; };
  assert.equal(await fileReady(KATHA, { fetchFn: head(404, 'text/html') }), 'no');
  assert.equal(await fileReady(KATHA, { fetchFn: head(200, 'audio/mpeg') }), 'yes');
  assert.deepEqual(asked, [[KATHA, 'HEAD'], [KATHA, 'HEAD']], 'only the headers are asked for, never the recording');
  assert.equal(await fileReady(KATHA, { fetchFn: async () => { throw new TypeError('offline'); } }), 'unknown', 'no connection says nothing about the file');
  assert.equal(await fileReady(KATHA, { fetchFn: () => new Promise(() => {}) }, 10), 'unknown', 'no answer in time');
  assert.equal(await fileReady(KATHA, { newAudio: () => ({ preload: '', src: '', removeAttribute() {}, load() {} }) }, 10), 'unknown', 'an iPhone browser loads no sound before a tap');
  // The website: the browser's audio element says it, and the file is let go of afterwards.
  const web = (event) => { const a = { preload: '', _s: '', gone: 0, set src(v) { this._s = v; queueMicrotask(() => a[event]?.()); }, get src() { return this._s; }, onloadedmetadata: null, onerror: null, removeAttribute() { this.gone++; }, load() { this.gone++; } }; return a; };
  for (const [event, want] of [['onloadedmetadata', 'yes'], ['onerror', 'no']]) {
    const a = web(event);
    assert.equal(await fileReady(KATHA, { newAudio: () => a }), want);
    assert.equal(a.preload, 'metadata'); assert.equal(a.src, KATHA); assert.equal(a.gone, 2);
  }
  assert.match(read('./useDayAudio.ts'), /katha\.ready !== 'no'/, 'hidden only when the file is known to be missing');
  const s = read('./parts.tsx');
  assert.match(s, /\{audio\.kathaReady \? <Button title=\{label\('katha'\)\}/);
  assert.match(s, /tr\(day\.date === indiaDate\(\) \? 'kathaLater' : 'kathaMissing', lang\)/);
});

test('the archive: newest first, each date once, odd rows dropped', () => {
  const a = cleanArchive({ items: [{ date: '2026-11-24', ang: 600, audio: true, katha: false, karaoke: '' }, { date: '2026-11-25', ang: 504, audio: true, katha: true, karaoke: 'A' }, { date: '2026-11-25' }, { date: 'x' }, { date: '2026-11-23', karaoke: 'C' }] });
  assert.deepEqual(a.map((x) => x.date), ['2026-11-25', '2026-11-24', '2026-11-23']);
  assert.equal(a[0].karaoke, 'A'); assert.equal(a[2].karaoke, '');
  assert.deepEqual(cleanArchive(null), []);
});

test('the archive says which days it does not have (M2)', () => {
  const items = cleanArchive({ items: ['2026-12-23', '2026-12-05', '2026-12-04', '2026-12-02'].map((date) => ({ date })) });
  const seen = archiveRows(items, '2026-12-24').map((r) => ('item' in r ? r.item.date : `${r.from}..${r.to} (${r.days})`));
  assert.deepEqual(seen, ['2026-12-23', '2026-12-06..2026-12-22 (17)', '2026-12-05', '2026-12-04', '2026-12-03..2026-12-03 (1)', '2026-12-02']);
  assert.equal('item' in archiveRows(items, '2026-12-26')[0], false, 'the days after the newest saved one, up to yesterday');
  assert.equal(archiveRows(items, '2026-12-23')[0].item.date, '2026-12-23', 'an offline list is judged on the day it was kept');
  assert.deepEqual(archiveRows([], '2026-12-24'), []);
  assert.equal(archiveRows(cleanArchive({ items: [{ date: '2027-01-01' }, { date: '2026-12-31' }] }), '2027-01-01').length, 2, 'no gap over the new year');
  const s = read('./parts.tsx');
  assert.match(s, /archiveRows\(archive\.items, archive\.asOf\)/); assert.match(s, /r\.days > 1 \? 'gapDays' : 'gapDay'/);
  assert.match(read('../../app/hukamnama.tsx'), /missing \? <StateNote/, 'a link to a day that is not saved says so, not that today\'s is late');
});

test('an earlier day opens at its top, under its own date (M3)', () => {
  const now = new Date('2026-12-24T04:00:00Z');
  assert.equal(titleDate('2026-12-05', now), '2026-12-05'); assert.equal(titleDate('2026-12-24', now), null); assert.equal(titleDate(null, now), null);
  const s = read('../../app/hukamnama.tsx');
  assert.match(s, /const title = old \? dayLabel\(old, locale, \{ year: true \}\) : tr\('title', lang\);/);
  assert.match(s, /<Reader noSections fromTop [^>]*key=\{`\$\{want \?\? 'today'\}/, 'each day is opened anew, at its top');
  assert.match(read('../Reader.tsx'), /if \(fromTop\) \{ aimAt\(\{ y: 0 \}\); return; \}/);
  assert.match(s, /const shown = now && \(want \? now\.day\.date === want : true\) \? now : null;/, 'the day before never stands under the new date');
});

test('dates: the India date, and labels that do not shift with the phone time zone', () => {
  assert.equal(indiaDate(new Date('2026-11-24T18:29:00Z')), '2026-11-24');
  assert.equal(indiaDate(new Date('2026-11-24T18:30:00Z')), '2026-11-25');
  assert.match(dayLabel('2026-11-25', 'en-GB'), /25 November 2026/);
  // M4: a Punjabi or Hindi page writes its dates in its own language, on any phone or browser.
  assert.equal(dayLabel('2026-12-24', 'pa-IN'), 'ਵੀਰਵਾਰ, 24 ਦਸੰਬਰ 2026'); assert.equal(dayLabel('2026-12-24', 'hi-IN'), 'गुरुवार, 24 दिसंबर 2026');
  assert.equal(dayLabel('2026-12-05', 'pa-IN', { year: true }), '5 ਦਸੰਬਰ 2026');
  for (let i = 0; i < 366; i++) {
    const d = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
    for (const l of ['pa-IN', 'hi-IN']) assert.doesNotMatch(dayLabel(d, l), /[A-Za-z]|undefined/, `${d} ${l}`);
  }
  assert.equal(pageLocale('pa', 'en-US'), 'pa-IN'); assert.equal(pageLocale('en', 'en-US'), undefined); assert.equal(pageLocale('en', 'pa-IN'), 'en-IN', 'an English page on a Punjabi phone');
  for (const f of ['hukamnama', 'daily-quote']) {
    const page = read(`../../app/${f}.tsx`);
    assert.doesNotMatch(page, /dayLabel\([^,()]+\)/, `${f}: every date is given the page's locale`); assert.match(page, /pageLocale\(lang\)/);
  }
});

test('the recording is named by its day in words, never "2026-12-24" (critique M23)', () => {
  const d = { date: '2026-12-24', ang: 616 };
  assert.equal(recordingTitle('hukamnama', d, 'en', 'en-GB'), 'Hukamnama, 24 December, Ang 616');
  assert.equal(recordingTitle('katha', { date: '2026-12-24', ang: null }, 'en', 'en-GB'), 'Katha, Hukamnama, 24 December');
  assert.equal(recordingTitle('hukamnama', d, 'pa', 'pa-IN'), 'ਹੁਕਮਨਾਮਾ, 24 ਦਸੰਬਰ, ਅੰਗ 616');
  assert.equal(recordingTitle('hukamnama', d, 'hi', 'hi-IN'), 'हुकमनामा, 24 दिसंबर, अंग 616');
});
test('labels exist in all three languages, and the saved language is checked', () => {
  for (const [k, v] of Object.entries(TEXT)) for (const l of LANGS) assert.ok(typeof v[l] === 'string' && v[l].trim(), `${k} has ${l}`);
  assert.equal(cleanPrefs('{"lang":"hi"}').lang, 'hi'); assert.equal(cleanPrefs('nonsense').lang, 'pa'); assert.equal(cleanPrefs({ lang: 'fr' }).lang, 'pa');
});

test('wiring: off by default in the app and on the server, a Feature check row, More and Home open the screen', () => {
  assert.match(read('../content.tsx'), /feat_daily_hukamnama: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_daily_hukamnama'/);
  assert.ok(!read('../../backend/server.js').match(/const MVP_ON = \[[^\]]*\]/)[0].includes('feat_daily_hukamnama'), 'not an MVP switch');
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_daily_hukamnama', open: 'hukamnama'/);
  assert.match(read('../../app/(tabs)/more.tsx'), /on\('daily_hukamnama'\)[^\n]*href="\/daily-hukamnama"/);
  assert.match(read('../../app/(tabs)/index.tsx'), /const openHukamnama = \(\) => router\.push\('\/hukamnama'\);/);
  const screen = read('./useDayAudio.ts') + read('./parts.tsx') + read('../../app/hukamnama.tsx');
  assert.match(screen, /useListen\(\)/, 'audio plays in the shared player, streamed from the link');
  assert.ok(!/FileSystem|downloadAsync|expo-file-system/.test(screen + read('./api.ts')), 'the app never downloads the audio');
  assert.match(screen, /audioFailed/, 'a failed play says so and leaves the text');
});

test('one page: either switch opens it, each part has its own, and the old address leads there (27 Dec 2026)', () => {
  const page = read('../../app/hukamnama.tsx');
  assert.match(page, /<FeatureGate flag="hukamnama" or="daily_hukamnama" /); assert.match(read('../page/WayOn.tsx'), /if \(on\(flag\) \|\| \(or && on\(or\)\)\) return/);
  assert.match(page, /const serverOn = on\('daily_hukamnama'\);/); assert.match(page, /\{withServer \? <DayAudioRow /); assert.match(page, /if \(withServer\) loadArchive\(\)/);
  assert.equal(page.match(/<Reader /g).length, 1, 'the shabad is there once, in the shared reader (Save, text size, Find, letters and meanings)');
  for (const part of ['<HukamAlert />', '{earlier}', '<FeedbackLink screen="hukamnama" />', 'FLAG.sangrand']) assert.ok(page.includes(part), part);
  assert.match(read('../../app/daily-hukamnama.tsx'), /<Redirect href=\{\{ pathname: '\/hukamnama', params: date \? \{ date \} : \{\} \}\} \/>/, 'on the same day');
});

test('a saved day keeps its own lines and takes only the audio, time and timings of the server record', () => {
  const rec = cleanDay(answer(timings));
  const own = { ...rec, time: null, timings: null, audio: { hukamnama: null, katha: null }, lines: rec.lines.map((l) => ({ ...l, english: 'kept' })) };
  const got = withRecord(own, rec);
  assert.deepEqual(got.audio, rec.audio); assert.ok(got.timings); assert.equal(got.time, rec.time);
  assert.ok(got.lines.every((l) => l.english === 'kept'));
  assert.equal(withRecord(own, { ...rec, lines: rec.lines.map((l) => ({ ...l, id: l.id + 100000 })) }), own, 'another shabad under the same date: its audio is not offered');
  assert.equal(withRecord(own, { ...rec, date: '2026-01-01' }), own);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { await fn(); console.log('ok  :', name); } catch (e) { failed++; console.error('FAIL:', name, '\n', e.message); }
}
if (failed) { console.error(`\n${failed} of ${tests.length} daily hukamnama app tests failed`); process.exit(1); }
console.log(`\nall ${tests.length} daily hukamnama app tests passed`);

assert.equal(previousDate('2026-03-01'), '2026-02-28');
assert.equal(previousDate('2027-01-01'), '2026-12-31');
assert.equal(nextDate('2026-12-31', '2027-01-04'), '2027-01-01');
assert.equal(nextDate('2026-02-28', '2026-12-30'), '2026-03-01');
assert.equal(nextDate('2027-01-03', '2027-01-04'), null, 'the next one is today: the way back to today is there already');
assert.equal(nextDate('2027-01-04', '2027-01-04'), null);
assert.equal(askedDay('2027-01-03', '2027-01-04'), '2027-01-03');
for (const d of ['2027-01-04', '2030-01-01', '2026-02-30', 'abc', '', undefined]) assert.equal(askedDay(d, '2027-01-04'), null, `${d}: today's`);
assert.match(read('../../app/hukamnama.tsx'), /const want = askedDay\(date\);/);
assert.match(read('../../app/hukamnama.tsx'), /onPress=\{\(\) => openDay\(after\)\}/, 'the page offers the day after');
for (const k of ['bringing', 'yesterday', 'remind', 'remindOn']) for (const l of LANGS) assert.ok(TEXT[k][l].length > 0, k + ' ' + l);
console.log('ok  : previous date and the not-yet wording');

// ---------- old-items, 24 Dec 2026: the remind button names the daily time, it does not promise "when it arrives" ----------
const { reminderTime, tr: say } = await import('./logic.ts');
assert.equal(reminderTime(6, 0), '06:00');
assert.equal(reminderTime(18, 5), '18:05');
assert.equal(reminderTime(undefined, null), '06:00', 'an unusable saved time falls back to the default');
assert.equal(reminderTime(24, 60), '06:00');
for (const k of ['remind', 'remindOn']) for (const l of LANGS) assert.ok(say(k, l, { time: '07:30' }).includes('07:30') && !say(k, l, { time: '07:30' }).includes('{time}'), `${k} ${l} names the time`);
assert.ok(!/arriv/i.test(TEXT.remind.en + TEXT.remindOn.en), 'no promise of a reminder when the Hukamnama arrives');
const notYetScreen = read('../../app/hukamnama.tsx');
assert.match(notYetScreen, /time=\{reminderTime\(appState\.settings\.reminderHour, appState\.settings\.reminderMinute\)\}/, 'the screen passes the saved time');
assert.match(notYetScreen, /setHukamReminder\(true, r\.reminderHour, r\.reminderMinute\)/, 'the button turns on the reminder at that same time');
console.log('ok  : the remind button names the daily reminder time');

// ---------- job 214: one Hukamnama for both screens ----------
const { pickCurrent, isStale } = await import('./logic.ts');
const rec = (date, extra = {}) => ({ day: { date, ang: 692, time: null, lines: [], ...extra }, fromCache: false });
assert.equal(pickCurrent(rec('2026-12-05', { time: '05:30' }), rec('2026-12-14')).day.date, '2026-12-14', 'an old server copy never beats a newer one');
assert.equal(pickCurrent(rec('2026-12-14', { time: '05:30' }), rec('2026-12-14')).day.time, '05:30', 'same day: the server record, with its time');
assert.equal(pickCurrent(null, rec('2026-12-14')).day.date, '2026-12-14');
assert.equal(pickCurrent(rec('2026-12-05'), null).day.date, '2026-12-05');
assert.equal(pickCurrent(null, null), null);
assert.equal(isStale('2026-12-05', new Date('2026-12-15T06:00:00Z')), true);
assert.equal(isStale('2026-12-15', new Date('2026-12-15T06:00:00Z')), false);
const made = dayFromVerses({ date: '2026-12-14', ang: 692, verses: [{ id: '7', gurmukhi: 'ਹਰਿ ਕੇ ਲੋਗਾ ॥', english: 'e', translit: 't', punjabi: 'p', hindi: 'h', ang: 692 }] });
assert.deepEqual([made.date, made.ang, made.time, made.lines[0].id, made.lines[0].punjabi, made.audio.hukamnama], ['2026-12-14', 692, null, 7, 'p', null]);
assert.equal(dayFromVerses({ date: null, ang: 1, verses: [] }), null);
for (const l of LANGS) assert.ok(TEXT.older[l].length > 0, 'older ' + l);
console.log('ok  : one Hukamnama, the newest wins and an old one is marked');
// The 14 December case: the server's "today" answers its latest recorded day, 5 December, and says so. The app keeps
// that date, never relabels it as today, and the newer BaniDB day wins; alone, the old day is marked as old.
{
  const { cleanDay } = await import('./logic.ts');
  const ans = { date: '2026-12-05', today: '2026-12-14', isToday: false, ang: 696, lines: [{ id: 1, gurmukhi: 'ਹਰਿ ਕੇ ਲੋਗਾ ॥', ang: 696 }], audio: {} };
  const old = { day: cleanDay(ans), fromCache: false };
  assert.equal(old.day.date, '2026-12-05', 'the record keeps its own date');
  const dec14 = new Date('2026-12-14T03:00:00Z');
  assert.equal(pickCurrent(old, { day: { ...old.day, date: '2026-12-14' }, fromCache: false }).day.date, '2026-12-14');
  const alone = pickCurrent(old, null);
  assert.equal(alone.day.date, '2026-12-05');
  assert.equal(isStale(alone.day.date, dec14), true, 'shown with its date and the older note, never as today');
  const screen = read('../../app/hukamnama.tsx');
  assert.ok(/!want && isStale\(day\.date\) \? note\(tr\(shown\?\.fromCache \? 'offline' : 'older'/.test(screen), 'Today\'s Hukamnama shows the older note for an earlier day');
  console.log('ok  : the server\'s latest earlier day keeps its date and is never shown as today');
}

