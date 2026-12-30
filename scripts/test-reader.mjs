// Tests for src/reader/position.ts. Run: node scripts/test-reader.mjs (Node 22.6+ strips the TypeScript types).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { BAR_TEXT, SLOW_START_MS, readerLayout, tuckAfterScroll, waitingLong } from '../src/reader/layout.ts';
import { unfinishedToday } from '../src/reader/continue.ts';
import { cleanSettings } from '../src/settings.ts';
import { startsAgain, asksAgain, lastLineSeen, onScreen, packSeen, readThrough, seenBefore, unpackSeen, atEnd, autoScrollStep, openAt, cleanPosition, cleanSaved, fraction, localDay, offsetFor, positionAt, pruneDays } from '../src/reader/position.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

const boxes = [{ y: 20, h: 100 }, { y: 144, h: 50 }, { y: 218, h: 200 }];

test('positionAt above the first verse', () => assert.deepEqual(positionAt(boxes, 0), { verse: 0, ratio: 0 }));
test('positionAt inside a verse', () => assert.deepEqual(positionAt(boxes, 169), { verse: 1, ratio: 0.5 }));
test('positionAt in the gap after a verse clamps ratio to 1', () => assert.deepEqual(positionAt(boxes, 130), { verse: 0, ratio: 1 }));
test('positionAt past the end', () => assert.equal(positionAt(boxes, 5000).verse, 2));
test('positionAt skips verses not laid out yet', () => assert.equal(positionAt([boxes[0], undefined, boxes[2]], 300).verse, 2));

test('offsetFor round-trips positionAt', () => assert.equal(offsetFor(boxes, positionAt(boxes, 268)), 268));
test('offsetFor waits for layout', () => assert.equal(offsetFor([boxes[0]], { verse: 2, ratio: 0 }), null));
test('same spot after a larger text size', () => {
  const pos = positionAt(boxes, 169);
  const bigger = boxes.map((b) => ({ y: b.y * 2, h: b.h * 2 }));
  assert.equal(offsetFor(bigger, pos), 338);
});

test('atEnd', () => {
  assert.equal(atEnd(900, 600, 1500), true);
  assert.equal(atEnd(700, 600, 1500), false);
  assert.equal(atEnd(0, 0, 0), false);
});

test('fraction', () => {
  assert.equal(fraction(undefined), 0);
  assert.equal(fraction({ verse: 5, ratio: 0, y: 0, at: 0 }), 0);
  assert.equal(fraction({ verse: 5, ratio: 0, y: 0, at: 0, of: 10 }), 0.5);
  assert.equal(fraction({ verse: 0, ratio: 0, y: 0, at: 0, of: 10, done: true }), 1);
});

test('localDay uses the local date', () => {
  const d = new Date(2026, 0, 2, 0, 30);
  assert.equal(localDay(d.getTime()), '2026-01-02');
});

test('pruneDays keeps the newest days', () => {
  assert.deepEqual(Object.keys(pruneDays({ '2026-01-03': [], '2026-01-01': [], '2026-01-02': ['a'] }, 2)), ['2026-01-02', '2026-01-03']);
});

test('cleanPosition drops damaged positions and repairs odd values', () => {
  assert.equal(cleanPosition(null), null);
  assert.equal(cleanPosition({ verse: 'x' }), null);
  assert.equal(cleanPosition({ verse: -1 }), null);
  assert.deepEqual(cleanPosition({ verse: 3.7, ratio: 5, y: -4, at: 'x', of: 0, done: 'yes' }), { verse: 3, ratio: 1, y: 0, at: 0 });
  assert.deepEqual(cleanPosition({ verse: 2, ratio: 0.5, y: 100, at: 9, of: 40, done: true }), { verse: 2, ratio: 0.5, y: 100, at: 9, of: 40, done: true });
});
test('cleanSaved keeps good entries only', () => {
  const s = cleanSaved({ pos: { 'bani:2': { verse: 1, ratio: 0, y: 0, at: 1 }, 'bani:3': 'x' }, read: { '2026-10-26': ['bani:2', 4], bad: ['x'], '2026-10-25': 'x' }, speed: 'fast' });
  assert.deepEqual(Object.keys(s.pos), ['bani:2']);
  assert.deepEqual(s.read, { '2026-10-26': ['bani:2'] });
  assert.equal('speed' in s, false, 'a speed that is not a number is dropped');
  assert.equal(cleanSaved({ speed: 1.2 }).speed, 1.2);
  assert.deepEqual(cleanSaved(null), { pos: {}, read: {} });
  assert.deepEqual(cleanSaved([1]), { pos: {}, read: {} });
});

// Reader audit (docs/READER-AUDIT.md): where a text opens, and when auto-scroll stops.
test('openAt resumes a saved place, clamped to the text', () => {
  assert.deepEqual(openAt({ verse: 4, ratio: 0.3, y: 900, at: 1 }, undefined, 10), { verse: 4, ratio: 0.3 });
  assert.deepEqual(openAt({ verse: 40, ratio: 0.3, y: 900, at: 1 }, undefined, 10), { verse: 9, ratio: 0.3 }, 'a shorter text than when saved');
});
test('openAt goes to the top for a finished or new text, not wherever the last text was left', () => {
  assert.deepEqual(openAt({ verse: 0, ratio: 0, y: 0, at: 1, done: true }, undefined, 10), { y: 0 });
  assert.deepEqual(openAt(undefined, undefined, 10), { y: 0 });
  assert.deepEqual(openAt(undefined, 0, 10), { y: 0 });
  assert.deepEqual(openAt({ verse: 0, ratio: 0, y: 0, at: 1, done: true }, 700, 10), { y: 0 }, 'a newer finished mark wins over an old offset');
});
test('openAt falls back to an older build offset', () => assert.deepEqual(openAt(undefined, 640, 10), { y: 640 }));

test('autoScrollStep moves by the speed and stops at the end', () => {
  assert.deepEqual(autoScrollStep(100, 1.2, 600, 2000, true), { to: 101.2, stop: false });
  assert.deepEqual(autoScrollStep(1399.5, 1.2, 600, 2000, true), { to: 1400, stop: true });
});
test('autoScrollStep stops when the whole text fits on the screen', () => {
  assert.deepEqual(autoScrollStep(0, 1.2, 800, 640, true), { to: 0, stop: true });
  assert.deepEqual(autoScrollStep(0, 1.2, 800, 800, true), { to: 0, stop: true });
});
test('autoScrollStep keeps going while the text is still loading', () => {
  assert.deepEqual(autoScrollStep(0, 1.2, 800, 76, false), { to: 0, stop: false });
  assert.deepEqual(autoScrollStep(0, 1.2, 0, 0, true), { to: 0, stop: false }, 'not measured yet');
});

// ---------- the reader's screen (src/reader/layout.ts) ----------
const EN = ['Auto-scroll', 'Follow along', 'Sections', 'Find', 'Text', 'Save'];
const PA = ['ਸਕ੍ਰੋਲ', 'ਨਾਲ ਪੜ੍ਹੋ', 'ਭਾਗ', 'ਲਿਖਤ', 'ਸੰਭਾਲੋ'];
const LONG = ['Auto-scroll', 'Follow along', 'Read aloud', 'Sections', 'Find', 'Text', 'Saved', 'Start'];
const roomFor = (over) => ({ window: 568, area: 488, width: 390, inset: 0, labels: EN, scale: 2, player: true, playLabel: 'Listen', strip: false, open: 'none', ...over });
// What stands under Gurbani, added up.
const under = (l) => l.bar.height + l.playerMax + l.stripMax + l.panelMax;

test('C2: at 200% text on a 390 by 568 screen Gurbani keeps at least 60% of the height, with the player and the bar', () => {
  for (const area of [488, 504, 512]) for (const labels of [EN, PA, LONG]) for (const strip of [false, true]) for (const open of ['none', 'panel', 'player']) {
    const l = readerLayout(roomFor({ area, labels, strip, open }));
    assert.ok(area - under(l) >= 0.6 * 568, `${area} ${labels.length} ${strip} ${open}: ${area - under(l)} left`);
  }
  const l = readerLayout(roomFor({}));
  assert.equal(l.player, 'line', 'the player is one line');
  assert.ok(l.bar.lines > 0 && l.bar.size <= BAR_TEXT * 1.3, 'the bar keeps its words, no larger than 1.3 times');
});

test('C2: every size of screen and text, and another recording in the mini player', () => {
  for (const [window, area] of [[568, 488], [640, 560], [667, 603], [844, 750], [932, 830], [390, 326], [900, 836]])
    for (const width of [320, 360, 390, 430, 768]) for (const scale of [1, 1.25, 1.5, 2, 3, 4]) for (const labels of [EN, PA, LONG]) for (const player of [true, false]) for (const strip of [false, true]) for (const open of ['none', 'panel', 'player']) {
      const l = readerLayout({ window, area, width, inset: 0, labels, scale, player, playLabel: 'Listen', strip, open });
      assert.ok(area - under(l) >= 0.6 * window, `${JSON.stringify({ window, width, scale, strip, open })}`);
      if (player && open === 'none') assert.notEqual(l.player, 'none', 'a recording can always be played and paused');
      if (open !== 'none' && !(open === 'player' && !player)) assert.ok(l.panelMax + l.playerMax >= 48, 'a panel has room for one row');
    }
  const floating = readerLayout(roomFor({ player: false, floating: 72 }));
  assert.ok(488 - 72 - under(floating) >= 0.6 * 568);
});

test('the bar keeps its words on every phone in the three languages, also with Read aloud on; three words break as the screen breaks them', () => {
  // The words of a bani's bar as app/bani/[id].tsx shows them (src/paath/logic.ts, src/reader/sectionStrings.ts, src/voicepaath/strings.ts).
  const bars = { en: ['Text size', 'Sections', 'Auto-scroll', 'Save', 'More'], pa: ['ਆਕਾਰ', 'ਭਾਗ', 'ਸਕ੍ਰੋਲ', 'ਸੰਭਾਲੋ', 'ਹੋਰ'], hi: ['आकार', 'भाग', 'स्क्रोल', 'सहेजें', 'और'] };
  const paath = readFileSync(new URL('../src/paath/logic.ts', import.meta.url), 'utf8');
  for (const [lang, bar] of Object.entries(bars)) for (const [key, k] of [['barSize', 0], ['barAuto', 2], ['barSave', 3]]) assert.ok(new RegExp(`${key}: \\{[^}]*${lang}: '${bar[k]}'`).test(paath), `${key} in ${lang}`);
  for (const [lang, bar] of Object.entries(bars)) for (const width of [320, 360, 390, 412]) {
    const l = readerLayout(roomFor({ window: 740, area: 676, scale: 1, width, labels: bar }));
    assert.ok(l.bar.lines > 0, `${lang} at ${width}: icons only`);
    if (lang !== 'en') assert.equal(l.bar.size, BAR_TEXT, `${lang} at ${width}: ${l.bar.size}`);
  }
  assert.ok(readerLayout(roomFor({ window: 740, area: 676, scale: 1, width: 390, labels: [...bars.pa, 'ਬੋਲ ਕੇ ਪਾਠ'] })).bar.lines > 0, 'with Read aloud');
});

test('the bar is one row: more buttons than fit at 48 px move sideways', () => {
  assert.equal(readerLayout(roomFor({ width: 390 })).bar.scroll, false);
  assert.equal(readerLayout(roomFor({ width: 320, labels: LONG })).bar.scroll, true);
});

test('with the phone keyboard up the share is of what is left', () => {
  const l = readerLayout(roomFor({ area: 250, open: 'panel' }));
  assert.equal(l.text, 150);
  assert.equal(l.panelMax, 100);
  const ang = readerLayout(roomFor({ area: 412 })); // the Ang reader: its own row stands above the text
  assert.ok(412 - under(ang) >= 0.6 * 568 && ang.player === 'button');
});

test('H5: the bars step aside on a scroll down by hand and come back on a scroll up, at the start and at the end', () => {
  const at = (y, more = {}) => ({ y, viewport: 360, content: 5000, controls: 130, byHand: true, ...more });
  let k = { hidden: false, from: 0 };
  k = tuckAfterScroll(k, at(100)); assert.equal(k.hidden, true);
  k = tuckAfterScroll(k, at(90)); assert.equal(k.hidden, true, 'a small slip back changes nothing');
  k = tuckAfterScroll(k, at(400)); k = tuckAfterScroll(k, at(360)); assert.equal(k.hidden, false, 'scrolled up');
  k = tuckAfterScroll(k, at(380)); assert.equal(k.hidden, false, 'a few px down changes nothing');
  k = tuckAfterScroll(k, at(420)); assert.equal(k.hidden, true);
  assert.equal(tuckAfterScroll(k, at(4600)).hidden, false, 'the end');
  assert.equal(tuckAfterScroll(k, at(10)).hidden, false, 'the start');
  assert.equal(tuckAfterScroll({ hidden: false, from: 0 }, at(900, { byHand: false })).hidden, false, 'following a recording is not a hand');
});
test('H5: at the end the bars do not flicker: showing them leaves the reader still at the end', () => {
  const down = tuckAfterScroll({ hidden: true, from: 4000 }, { y: 4440, viewport: 490, content: 5000, controls: 130, byHand: true });
  assert.equal(down.hidden, false);
  assert.equal(tuckAfterScroll(down, { y: 4480, viewport: 360, content: 5000, controls: 130, byHand: true }).hidden, false);
});
test('H5: the player starts as one line, whatever the feature switch says', () => {
  assert.equal(cleanSettings({}).smallPlayer, true);
  assert.equal(cleanSettings({ smallPlayer: false }).smallPlayer, false, 'a listener who keeps the whole player open keeps it');
  assert.equal(readerLayout(roomFor({ window: 844, area: 750, scale: 1 })).player, 'line');
});

test('L1: a recording that has not started after 5 seconds asks for another tap', () => {
  assert.equal(SLOW_START_MS, 5000);
  assert.equal(waitingLong(1000, 5999), false);
  assert.equal(waitingLong(1000, 6000), true);
  assert.equal(waitingLong(0, 99999), false, 'nothing is starting');
});

// ---------- H3: read today ----------
const many = Array.from({ length: 100 }, (_, i) => ({ y: 20 + i * 100, h: 90 }));
const walk = (from, to, step = 200, h = 400) => { const s = new Set(); for (let y = from; y <= to; y += step) { const r = onScreen(many, y, h); if (r) for (let i = r[0]; i <= r[1]; i++) s.add(i); } return s; };
test('H3: read when the last line is visible and most verses have been on screen', () => {
  const end = 20 + 99 * 100 + 90 - 400; // the last line stands at the bottom edge; the credit under it is not reached
  assert.equal(lastLineSeen(many, 100, end, 400), true);
  assert.equal(atEnd(end, 400, 20 + 100 * 100 + 300), false, 'the old rule: not yet, for what stands under the bani');
  assert.equal(readThrough(true, walk(0, end).size, 100), true);
  const jumped = new Set([...walk(0, 200), ...walk(end, end)]);
  assert.equal(readThrough(true, jumped.size, 100), false, 'a jump to the end is not reading');
  assert.equal(readThrough(false, 100, 100), false, 'not to the end yet');
  assert.equal(lastLineSeen(many.slice(0, 50), 100, 99999, 400), false, 'the last line is not laid out yet');
});
test('H3: the verses seen are kept in short, and shown as the share read', () => {
  assert.equal(packSeen([3, 1, 2, 9, 7, 8, 20]), '1-3,7-9,20');
  assert.deepEqual([...unpackSeen('1-3,7-9,20', 9)], [1, 2, 3, 7, 8]);
  assert.deepEqual([...unpackSeen('x,5-2,-1,1e9', 9)], []);
  assert.equal(fraction({ verse: 99, ratio: 0, y: 0, at: 1, of: 100, seen: '0-9,96-99' }), 0.14, 'jumped to the end: not 99%');
  assert.equal(fraction({ verse: 99, ratio: 0, y: 0, at: 1, of: 100, seen: '0-99' }), 0.99);
  assert.equal(cleanPosition({ verse: 1, seen: '0-4,9' }).seen, '0-4,9');
  assert.equal('seen' in cleanPosition({ verse: 1, seen: '<b>' }), false);
  assert.equal(seenBefore({ verse: 10, ratio: 0, y: 0, at: 1 }, 100).size, 10, 'a place from an older build');
  assert.equal(seenBefore({ verse: 0, ratio: 0, y: 0, at: 1, done: true, seen: '0-9' }, 100).size, 0);
});

// ---------- M7: continue ----------
const day = (d, h = 7) => new Date(2026, 11, d, h).getTime();
const half = (at, more = {}) => ({ verse: 30, ratio: 0, y: 0, of: 60, at, ...more });
test('M7: Continue offers only an unfinished bani from today, Sukhmani Sahib and the like included, the latest first', () => {
  const pos = { 'bani:2': half(day(24, 6)), 'src:bani:31:s': half(day(24, 7)), 'bani:4': half(day(23)), 'bani:9': half(day(24), { done: true }), 'bani:10': half(day(24, 8)), 'ang:12': half(day(24)), 'src:page:D:3': half(day(24)), 'bani:21': { ...half(day(24)), verse: 0 } };
  const list = unfinishedToday({ pos, read: { '2026-12-24': ['bani:10'] } }, day(24, 9));
  assert.deepEqual(list.map((x) => [x.key, x.id, x.len]), [['src:bani:31:s', 31, 's'], ['bani:2', 2, null]]);
  assert.deepEqual(unfinishedToday({ pos, read: {} }, day(25)), [], 'a new day starts fresh');
});
test('M7: a half-read bani asks on a new day; an Ang, a finished or a barely opened one does not', () => {
  assert.equal(asksAgain('bani:2', half(day(23, 22)), day(24, 5)), true);
  assert.equal(asksAgain('src:bani:31:s', half(day(20)), day(24)), true);
  assert.equal(asksAgain('bani:2', half(day(24, 5)), day(24, 9)), false, 'the same day: straight to the place');
  assert.equal(asksAgain('ang:12', half(day(23)), day(24)), false);
  assert.equal(asksAgain('bani:2', half(day(23), { done: true }), day(24)), false);
  assert.equal(asksAgain('bani:2', { ...half(day(23)), verse: 0 }, day(24)), false);
  assert.equal(asksAgain('bani:2', undefined, day(24)), false);
});

test('M7: opening a bani and looking at it does not answer the question; reading on does, and so does reaching the end of a short one', () => {
  assert.equal(startsAgain(20, 0, 1200, false), false, 'a tall screen shows more than twelve verses as it opens: the old place stays');
  assert.equal(startsAgain(20, 900, 1200, false), false);
  assert.equal(startsAgain(20, 1300, 1200, false), true, 'read on past the first screen');
  assert.equal(startsAgain(5, 1300, 600, false), false);
  assert.equal(startsAgain(8, 400, 600, true), true, 'a bani of eight verses read to its end counts as read');
  const s = readFileSync(new URL('../src/Reader.tsx', import.meta.url), 'utf8');
  assert.match(s, /startsAgain\(seen\.current\.size, y\.current, view\.current\.h, isRead\(\)\)\) return; earlierRef\.current = null;/, 'the question stays above the text: no jump');
});
test('a line opened from Search counts only what was then on screen as read', () => {
  assert.equal(seenBefore({ verse: 300, ratio: 0, y: 0, at: 1, of: 400, seen: '' }, 400).size, 0);
  for (const f of ['../app/sggs.tsx', '../app/granths/read.tsx']) assert.match(readFileSync(new URL(f, import.meta.url), 'utf8'), /savePosition\([^\n]*seen: '' \}\)/, f);
});
test('auto-scroll always has its speeds: over the bar, and under Text size where a phone on its side has no room there', () => {
  const lay = (open) => readerLayout({ window: 320, area: 256, width: 667, inset: 0, labels: ['Text size', 'Sections', 'Stop scroll', 'Save', 'More'], scale: 1, player: true, playLabel: 'Listen', strip: true, open });
  assert.ok(lay('none').stripMax < 48, 'the shortest screen has no row for them');
  assert.ok(lay('panel').panelMax >= 48);
  const r = readFileSync(new URL('../src/Reader.tsx', import.meta.url), 'utf8');
  assert.match(r, /const strip = [^;]*\|\| auto;/);
  assert.equal(r.match(/\{speeds\}|\{auto \? speeds : null\}/g).length, 2);
  assert.match(r.slice(r.indexOf('{options ? (')), /\{auto \? speeds : null\}/);
});
test('the website keeps the place once a scroll rests: a closed tab tells nobody', () => {
  const r = readFileSync(new URL('../src/Reader.tsx', import.meta.url), 'utf8');
  assert.match(r, /if \(Platform\.OS === 'web'\) \{ if \(rest\.current\) clearTimeout\(rest\.current\); rest\.current = setTimeout\(\(\) => persistRef\.current\(\), 600\); \}/);
  assert.match(r, /sub\.remove\(\); persistRef\.current\(\);[^\n]*clearTimeout\(rest\.current\)/);
});
test('no pattern in the app looks behind: Safari before 16.4 cannot read one, and then the whole website stays blank', () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(new URL(e.name + '/', dir)) : /\.(ts|tsx)$/.test(e.name) ? [new URL(e.name, dir)] : []));
  const bad = ['../src/', '../app/'].flatMap((d) => walk(new URL(d, import.meta.url))).filter((f) => /\(\?<[=!]/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(bad.map((f) => f.pathname.split('/').slice(-2).join('/')), []);
});

console.log(`${n} tests passed`);
