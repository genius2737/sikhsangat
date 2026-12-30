import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { firstLine, amritvelaOrder, gurpurabOnly, homeNextUp, hukamDue, HUKAM_AGAIN_MS, lineForHome, nextHukamLook } from './today.ts';
import { toEvents, upcoming } from '../calendar/logic.ts';
import { localDate } from '../chrome/dates.ts';

test('first line skips headings and empty lines', () => {
  assert.equal(firstLine([{ gurmukhi: 'x', heading: true }, { gurmukhi: ' ', heading: false }, { gurmukhi: ' ab ', heading: false }]), 'ab');
  assert.equal(firstLine([]), null);
});
test('Amritvela order is the morning banis in list order', () => {
  const l = [{ id: 1, when: 'Morning' }, { id: 2, when: 'Evening' }, { id: 3, when: 'Morning' }];
  assert.deepEqual(amritvelaOrder(l).map((b) => b.id), [1, 3]);
});
test('only checked Gurpurabs', () => {
  const e = [{ category: 'Gurpurab', checked: true }, { category: 'Gurpurab', checked: false }, { category: 'Sangrand', checked: true }];
  assert.equal(gurpurabOnly(e).length, 1);
});
test('Home Next Gurpurab: the next Gurpurab the jantri confirms, from the shipped seed', () => {
  const seed = toEvents(JSON.parse(readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8')));
  const next = upcoming(gurpurabOnly(seed), new Date(2026, 11, 21), 1)[0];
  assert.equal(next.event.id, 'c27-g1-prakash', 'Guru Nanak Dev Ji Prakash Purab, 14 Nov 2027 (lunar, in the jantri)');
  assert.ok(gurpurabOnly(seed).every((e) => !e.needsReview));
});
test('Home Next up formats its day in Punjabi and Hindi from the Date itself (it built an invalid date before)', () => {
  const src = readFileSync(new URL('./NextUp.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /new Date\(date \+/);
  assert.match(src, /localDate\(date, dateLocale\(lang\)/);
  for (const loc of ['pa-IN', 'hi-IN']) assert.equal(localDate(new Date(2026, 11, 23), loc, { day: 'numeric', month: 'long' }), loc === 'pa-IN' ? '23 ਦਸੰਬਰ' : '23 दिसंबर');
});
test('Home names an earlier Hukamnama day by its date, never as today\'s', async () => {
  const { readFileSync } = await import('node:fs');
  const s = readFileSync(new URL('./TodayBlock.tsx', import.meta.url), 'utf8');
  assert.match(s, /const old = !!day && isStale\(day\.date, now\);\n.*day && old \? ct\('Hukamnama of \{date\}'/);
  assert.doesNotMatch(s, /\{ct\("Today's Hukamnama"\)\}\{typeof line/, 'the row title comes from hukamTitle');
  const { chromeText } = await import('../chrome/strings.ts');
  assert.equal(chromeText('pa', 'Hukamnama of {date}', { date: 'X' }), 'X ਦਾ ਹੁਕਮਨਾਮਾ');
  assert.equal(chromeText('en', 'Hukamnama of {date}', { date: 'X' }), 'Hukamnama of X');
});
test('H10: the line is asked for again when the day in India turns over, not only at start', () => {
  const at = (s) => new Date(s);
  assert.equal(hukamDue(null, at('2026-12-24T06:00:00+05:30')), true, 'nothing shown yet, or the last ask failed');
  assert.equal(hukamDue('2026-12-24', at('2026-12-24T23:59:00+05:30')), false);
  assert.equal(hukamDue('2026-12-24', at('2026-12-25T00:01:00+05:30')), true, 'tomorrow never keeps yesterday\'s line');
  assert.equal(nextHukamLook('2026-12-24', at('2026-12-24T23:59:00+05:30')), 61_000, 'a Home left open looks again just after midnight in India');
  assert.equal(nextHukamLook('2026-12-24', at('2026-12-24T00:00:00+05:30')), 86_401_000);
  assert.equal(nextHukamLook('2026-12-23', at('2026-12-24T03:00:00+05:30')), HUKAM_AGAIN_MS, 'today\'s not here yet: every ten minutes');
  const s = readFileSync(new URL('./TodayBlock.tsx', import.meta.url), 'utf8');
  assert.match(s, /AppState\.addEventListener\('change', \(a\) => \{ if \(a === 'active'\) look\(\); \}\)/, 'and when the app returns to the front');
  assert.match(s, /setTimeout\(look, nextHukamLook\(shownDate, now\)\)/);
  assert.match(s, /if \(!hukamDue\(shownRef\.current, now\) && askedOf\.current === serverOn\) return;/, 'today\'s line on screen is not asked for again');
});
test('the first line is shown alone on Home only when it may stand alone', () => {
  const l = (gurmukhi, english = 'He is one.', heading = false) => ({ gurmukhi, english, heading });
  const plain = l('ਅਬ ਸ'), held = l('ਕ ਖ', 'I am of low caste,');
  assert.equal(lineForHome([l('ਸਿਰਲੇਖ', '', true), plain, held]), 'ਅਬ ਸ');
  assert.equal(lineForHome([held, plain]), null, 'held back: no other line takes its place');
  assert.equal(lineForHome([]), null);
  const rule = { yes: new Set(), no: new Set(['ਅਬ ਸ']) };
  assert.equal(lineForHome([plain], rule), null, 'the granthi\'s own no');
  assert.equal(lineForHome([held], { yes: new Set(['ਕ ਖ']), no: new Set() }), 'ਕ ਖ', 'the granthi\'s own yes');
  const s = readFileSync(new URL('./TodayBlock.tsx', import.meta.url), 'utf8');
  assert.match(s, /lineForHome\(day\.lines, rule\)/);
  assert.match(s, /ct\("Read today's Hukamnama"\)/);
});
test('H11: Next up shows the main days that wait for a granthi, never as confirmed', () => {
  const seed = toEvents(JSON.parse(readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8')));
  const on = (y, m, d) => { const n = homeNextUp(seed, new Date(y, m - 1, d, 9)); return [n.event.id, n.confirmed]; };
  assert.deepEqual(on(2026, 12, 24), ['c26-chhote-sahibzade', false]);
  assert.deepEqual(on(2026, 12, 27), ['c27-g10-prakash', false]);
  assert.deepEqual(on(2027, 1, 6), ['c27-masya-10', true], 'a checked day still shows, as confirmed');
  assert.deepEqual(on(2027, 1, 13), ['c27-maghi', false], 'the main day leads when a Sangrand falls on the same day');
  const row = (id, date, category, checked, review = '') => ({ id, title: id, date, category, checked, review });
  const one = (...r) => homeNextUp(toEvents(r), new Date(2026, 11, 24));
  assert.equal(one(row('masya', '2026-12-25', 'Masya', 'no'), row('x', '2026-12-30', 'Masya', 'yes')).event.id, 'x', 'a small day that is not checked is still passed over');
  assert.equal(one(row('g', '2026-12-25', 'Gurpurab', 'yes', 'needs review')).confirmed, false, 'marked for review is never confirmed');
  assert.equal(one(), undefined);
  const s = readFileSync(new URL('./NextUp.tsx', import.meta.url), 'utf8');
  assert.match(s, /const when = !confirmed \? ct\('date to be confirmed'\) :/, 'no countdown to a day that may move');
});
test('Home page sections: a hidden part is hidden, also its card near the top (30 Dec 2026)', () => {
  // "Listening and coming days" off still left Coming up, and "Nitnem for this time of day" off still left My Amritvela Nitnem.
  const home = readFileSync(new URL('../../app/(tabs)/index.tsx', import.meta.url), 'utf8'), s = readFileSync(new URL('./TodayBlock.tsx', import.meta.url), 'utf8');
  assert.match(home, /if \(routine && !display\.homeHidden\.includes\('nitnemNow'\)\) blocks\.splice\(1, 0, <RoutineCard/);
  assert.match(home, /<TodayBlock key="today" coming=\{!display\.homeHidden\.includes\('listening'\)\}/);
  assert.match(s, /\{coming \? <NextUp always \/> : null\}/);
});
test('an English page on a phone in Hindi or Punjabi writes its dates in English (Home said "बुधवार, 30 दिसंबर", and "M12 30, Wed" where the browser has no Punjabi dates)', async () => {
  const { spawnSync } = await import('node:child_process');
  const code = `import(${JSON.stringify(new URL('../chrome/dates.ts', import.meta.url).href)}).then((m) => console.log(JSON.stringify([m.localDate(new Date(2026, 11, 30), undefined, { weekday: 'long', day: 'numeric', month: 'long' }), m.dateIn({ y: 2026, m: 12, d: 30 }, undefined, { weekday: true })])))`;
  for (const own of ['hi_IN', 'pa_IN', 'en_IN']) {
    const r = spawnSync(process.execPath, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', '-e', code], { encoding: 'utf8', env: { ...process.env, LC_ALL: own + '.UTF-8' } });
    for (const s of JSON.parse(r.stdout)) assert.match(s, /^Wednesday,? 30 December$/, own);
  }
  assert.match(readFileSync(new URL('../chrome/useChrome.ts', import.meta.url), 'utf8'), /dateLocale = \(lang: string\) => pageLocale\(lang\)/, 'and the places that ask for the locale themselves');
});
