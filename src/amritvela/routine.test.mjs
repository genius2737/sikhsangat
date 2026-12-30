// Tests for the Amritvela routine (src/amritvela/routine.ts and its screens). Run: npm run test:amritvela-routine
// The order of the steps, Start and Resume, today's progress, editing the list, and the wiring: the switch on by
// default, the alarm that can open it, the cards on Home and the Amritvela screen, and a draft for every word.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as R from './routine.ts';
import { NITNEM, ARDAS } from '../data/nitnem.ts';
import { ROUTINE_TEXT, routineText } from './routineStrings.ts';
import * as A from '../alarm/logic.ts';
import { ALARM_TEXT } from '../alarm/strings.ts';

const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
let n = 0; const t = (name, fn) => { try { fn(); n++; } catch (e) { console.error('FAIL:', name, '-', String(e.message).slice(0, 300)); process.exit(1); } };
const TODAY = '2026-12-21', YESTERDAY = '2026-12-20';
const bani = (id) => ({ kind: 'bani', id });

t('the default routine is the usual morning five, in order, with the app\'s own bani ids', () => {
  const ids = (title) => NITNEM.find((b) => b.title === title).id;
  assert.deepEqual(R.DEFAULT_ROUTINE.banis, [ids('Japji Sahib'), ids('Jaap Sahib'), ids('Tav-Prasad Savaiye'), ids('Chaupai Sahib'), ids('Anand Sahib')]);
  assert.deepEqual(R.DEFAULT_ROUTINE.banis, [2, 4, 6, 9, 10]);
  assert.equal(R.DEFAULT_ROUTINE.simran, 0);
  assert.deepEqual(R.routineSteps(R.DEFAULT_ROUTINE), [2, 4, 6, 9, 10].map(bani));
  assert.ok(R.isDefault(R.DEFAULT_ROUTINE));
});

t('steps keep the person\'s order; simran goes first or last only when it has minutes', () => {
  const r = { banis: [9, 2], simran: 10, simranAt: 'start' };
  assert.deepEqual(R.routineSteps(r), [{ kind: 'simran', minutes: 10 }, bani(9), bani(2)]);
  assert.deepEqual(R.routineSteps({ ...r, simranAt: 'end' }), [bani(9), bani(2), { kind: 'simran', minutes: 10 }]);
  assert.deepEqual(R.routineSteps({ ...r, simran: 0 }), [bani(9), bani(2)]);
});

t('only known banis survive storage; repeats and bad values are dropped; empty falls back to the five', () => {
  assert.deepEqual(R.cleanRoutine({ banis: [10, 2, 10, 999, 'x', 2.5, ARDAS.id], simran: 15, simranAt: 'end' }), { banis: [10, 2, ARDAS.id], simran: 15, simranAt: 'end' });
  assert.deepEqual(R.cleanRoutine({ banis: [], simran: 7 }), { banis: [2, 4, 6, 9, 10], simran: 0, simranAt: 'start' });
  assert.deepEqual(R.parseSaved('{oops').routine, R.DEFAULT_ROUTINE);
  assert.equal(R.parseSaved(null).progress, null);
  assert.equal(R.cleanProgress({ day: 'today', at: 2 }), null);
  assert.deepEqual(R.cleanProgress({ day: TODAY, at: -3, simranDone: 'yes', simranSeconds: 99999 }), { day: TODAY, at: 0, simranDone: false, simranSeconds: 3600 });
  const saved = { routine: { banis: [4, 2], simran: 5, simranAt: 'start' }, progress: { day: TODAY, at: 1, simranDone: true, simranSeconds: 300 } };
  assert.deepEqual(R.parseSaved(JSON.stringify(saved)), saved, 'kept through storage');
});

t('a bani is done when it is in today\'s Read today list (the Nitnem tab\'s store); simran by today\'s progress', () => {
  const steps = R.routineSteps({ banis: [2, 4], simran: 5, simranAt: 'end' });
  const p = { day: TODAY, at: 0, simranDone: true, simranSeconds: 300 };
  assert.deepEqual(R.doneFlags(steps, ['bani:4'], p, TODAY), [false, true, true]);
  assert.deepEqual(R.doneFlags(steps, ['bani:4'], p, '2026-12-22'), [false, true, false], 'yesterday\'s simran does not count today');
  assert.equal(R.baniKey(2), 'bani:2', 'the same key as the reader (app/bani/[id].tsx)');
  assert.equal(R.baniKey(ARDAS.id), 'src:bani:24:s', 'Ardas keeps the Gutkas reader\'s key, as the Nitnem tab opens it');
  assert.ok(R.inNitnemReader(2) && !R.inNitnemReader(ARDAS.id));
  assert.match(read('../../app/bani/[id].tsx'), /const known = Number\(id\) > 0 \? baniKey\(Number\(id\)\)/); assert.match(read('../../app/bani/[id].tsx'), /<Reader id=\{readerId \?\? known\}/);
});

t('Start opens the first step; Resume opens where the person stopped today', () => {
  assert.equal(R.resumeAt([false, false, false], null, TODAY), 0);
  assert.equal(R.startedToday([false, false, false], null, TODAY), false);
  // Read Japji, stopped on Jaap halfway: Resume opens Jaap.
  const p = R.openedStep(null, TODAY, 1);
  assert.equal(R.resumeAt([true, false, false], p, TODAY), 1);
  assert.equal(R.stoppedAt(p, TODAY, 3), 1);
  assert.equal(R.startedToday([true, false, false], p, TODAY), true);
  // Yesterday's place is not used: another day starts from the top.
  assert.equal(R.resumeAt([false, false, false], { ...p, day: YESTERDAY }, TODAY), 0);
  assert.equal(R.stoppedAt({ ...p, day: YESTERDAY }, TODAY, 3), null);
});

t('a step already read elsewhere is passed over; a skipped one is come back to; complete only when all are done', () => {
  const p = R.openedStep(null, TODAY, 1);
  assert.equal(R.resumeAt([true, false, true, false], p, TODAY), 1);
  assert.equal(R.resumeAt([true, true, true, false], p, TODAY), 3, 'Chaupai read on the Nitnem tab: Resume goes on to Anand');
  // Skipped Jaap, read to the end: Resume goes back to Jaap rather than saying complete.
  const end = R.openedStep(p, TODAY, 3);
  assert.equal(R.resumeAt([true, false, true, true], end, TODAY), 1);
  assert.equal(R.resumeAt([true, true, true, true], end, TODAY), null, 'every step done today');
  assert.equal(R.resumeAt([], end, TODAY), null);
  // A routine made shorter after the place was kept.
  assert.equal(R.resumeAt([true, false], { ...end, at: 9 }, TODAY), 1);
  assert.equal(R.stoppedAt({ ...end, at: 9 }, TODAY, 2), 1);
});

t('the walk goes one after another, to the end', () => {
  const steps = R.routineSteps({ banis: [2, 4, 6], simran: 0, simranAt: 'start' });
  assert.equal(R.nextAfter(steps, 0), 1);
  assert.equal(R.nextAfter(steps, 1), 2);
  assert.equal(R.nextAfter(steps, 2), null);
});

t('simran time is kept for the day and marks the step done; read again starts at the first step', () => {
  let p = R.openedStep(null, TODAY, 0);
  p = R.simranProgress(p, TODAY, 125.7, false);
  assert.deepEqual(p, { day: TODAY, at: 0, simranDone: false, simranSeconds: 125 });
  p = R.openedStep(p, TODAY, 2);
  assert.equal(p.simranSeconds, 125, 'opening another step keeps today\'s simran time');
  p = R.simranProgress(p, TODAY, 600, true);
  assert.equal(p.simranDone, true);
  assert.equal(R.simranProgress(p, TODAY, 10, false).simranDone, true, 'done stays done');
  assert.deepEqual(R.simranProgress(p, '2026-12-22', 30, false), { day: '2026-12-22', at: 0, simranDone: false, simranSeconds: 30 }, 'a new day starts again');
  assert.deepEqual(R.restartProgress(TODAY), { day: TODAY, at: 0, simranDone: false, simranSeconds: 0 });
  assert.equal(R.clock(605), '10:05');
  assert.equal(R.clock(-4), '0:00');
});

t('editing: add, remove (never the last one), move up and down', () => {
  let r = { ...R.DEFAULT_ROUTINE };
  r = R.toggleBani(r, 21);
  assert.deepEqual(r.banis, [2, 4, 6, 9, 10, 21]);
  r = R.toggleBani(r, 4);
  assert.deepEqual(r.banis, [2, 6, 9, 10, 21]);
  r = R.moveBani(r, 21, -1);
  assert.deepEqual(r.banis, [2, 6, 9, 21, 10]);
  assert.deepEqual(R.moveBani(r, 2, -1).banis, r.banis, 'the first cannot go up');
  assert.deepEqual(R.moveBani(r, 10, 1).banis, r.banis, 'the last cannot go down');
  assert.deepEqual(R.toggleBani(r, 999).banis, r.banis, 'an unknown id is not added');
  const one = { banis: [2], simran: 0, simranAt: 'start' };
  assert.deepEqual(R.toggleBani(one, 2), one, 'the routine is never empty');
  assert.ok(!R.isDefault(r));
  assert.deepEqual(R.routineChoices(false).map((b) => b.id), NITNEM.map((b) => b.id));
  assert.deepEqual(R.routineChoices(true).map((b) => b.id), [...NITNEM.map((b) => b.id), ARDAS.id]);
});

t('morning hours on Home: 2 AM until noon', () => {
  assert.deepEqual([1, 2, 4, 11, 12, 18].map(R.isMorning), [false, true, true, true, false, false]);
});

t('the alarm can open the routine; with no kirtan it rings only for the routine', () => {
  const track = { key: 'kirtan:1', title: 'Asa di Vaar' };
  assert.equal(A.cleanAlarm({ enabled: true, days: [2], track: null }).enabled, false, 'no kirtan, no routine: off');
  assert.equal(A.cleanAlarm({ enabled: true, days: [2], track: null, routine: true }).enabled, true);
  assert.equal(A.cleanAlarm({ enabled: true, days: [2], track: null, routine: 'yes' }).routine, false);
  assert.equal(A.DEFAULT_ALARM.routine, false, 'an older saved alarm reads as before');
  assert.deepEqual(A.alarmPlan(A.cleanAlarm({ enabled: true, days: [2], track, routine: true }), true), { kirtan: true, routine: 'button' });
  assert.deepEqual(A.alarmPlan(A.cleanAlarm({ enabled: true, days: [2], routine: true }), true), { kirtan: false, routine: 'open' });
  assert.deepEqual(A.alarmPlan(A.cleanAlarm({ enabled: true, days: [2], routine: true }), false), { kirtan: false, routine: 'off' });
  assert.deepEqual(A.alarmPlan(A.cleanAlarm({ enabled: true, days: [2], track }), true), { kirtan: true, routine: 'none' });
  assert.equal(A.alarmSummary(A.cleanAlarm({ enabled: true, days: [2], track, routine: true })), '04:00, Mon, Asa di Vaar, then your Amritvela routine');
  const screen = read('../../app/alarm.tsx');
  assert.match(screen, /alarmPlan\(alarm, on\('amritvela_routine'\)\)/);
  assert.match(screen, /router\.replace\(ROUTINE_HREF\)/, 'the alarm opens the routine');
  const settings = read('../../app/settings.tsx');
  assert.match(settings, /at\('Open my Amritvela routine'\)/, 'Settings has the switch');
  assert.match(read('../alarm/schedule.ts'), /if \(!clean\.track && !clean\.routine\) return 'no-track'/);
  for (const en of ['Open my Amritvela routine', 'then your Amritvela routine', 'Your Amritvela Nitnem. Tap to start.']) assert.ok(ALARM_TEXT[en], en);
});

t('the walk marks a bani read today in the Nitnem tab\'s store, in the same reader', () => {
  const walk = read('../../app/amritvela-routine/read.tsx');
  assert.match(walk, /markFinished\(baniKey\(step\.id\), 'Morning'\)/, 'Ardas read here is the morning\'s, also before 4');
  assert.match(walk, /<BaniView /);
  assert.equal((walk.match(/<BaniView key=[^\n]* part="Morning"/g) || []).length, 2, 'the reader inside marks the morning too, not the part of the day the clock says');
  assert.match(read('../Reader.tsx'), /markFinished\(key, part \?\? partOfDay\(/);
  assert.match(read('../../app/bani/[id].tsx'), /export function BaniView/);
  assert.match(walk, /if \(next === null\) stop\(\); else openStep\(next, true\)/, 'Next opens the following step, Finish goes back');
  // Stop and Finish go back to the routine screen below (opened from it), else take this step's place: never a second copy.
  assert.match(walk, /const stop = \(\) => router\.dismissTo\(ROUTINE_HREF\)/);
  assert.ok(!/router\.(replace|push)\(ROUTINE_HREF\)/.test(walk), 'the walk never stacks another routine screen');
});

t('a screen left open overnight turns to the new day', () => {
  const store = read('./routineStore.ts');
  assert.match(store, /export function useLocalDay\(\)/);
  assert.match(store, /AppState\.addEventListener\('change', \(a\) => \{ if \(a === 'active'\) check\(\); \}\)/, 'read again when the app comes back');
  assert.match(store, /new Date\(now\.getFullYear\(\), now\.getMonth\(\), now\.getDate\(\) \+ 1, 0, 0, 1\)/, 'and just after local midnight');
  assert.match(store, /const today = useLocalDay\(\);/);
  const home = read('../../app/(tabs)/index.tsx');
  assert.match(home, /AppState\.addEventListener\('change', \(a\) => \{ if \(a === 'active'\) setToday\(new Date\(\)\); \}\)/, 'Home turns over too');
  // Yesterday's place is not used today: the walk starts from the top, nothing counts as done.
  const steps = R.routineSteps(R.DEFAULT_ROUTINE);
  const yesterday = { day: YESTERDAY, at: 3, simranDone: true, simranSeconds: 600 };
  assert.equal(R.resumeAt(R.doneFlags(steps, [], yesterday, TODAY), yesterday, TODAY), 0);
  assert.equal(R.startedToday(R.doneFlags(steps, [], yesterday, TODAY), yesterday, TODAY), false);
});

t('on by default; on the Amritvela screen and on Home in the morning; the Today block on too', () => {
  assert.match(read('../content.tsx'), /feat_amritvela_routine: 'on'/);
  assert.match(read('../content.tsx'), /feat_home_today: 'on'/);
  const server = read('../../backend/server.js');
  assert.match(server, /MVP_ON = \[[^\]]*'feat_amritvela_routine'/s);
  assert.match(server, /MVP_ON = \[[^\]]*'feat_home_today'/s);
  assert.match(server, /key: 'feat_amritvela_routine'/);
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_amritvela_routine'/);
  assert.match(read('../../app/amritvela.tsx'), /<RoutineCard \/>/);
  const home = read('../../app/(tabs)/index.tsx');
  assert.match(home, /on\('amritvela_routine'\) && on\('nitnem'\) && isMorning\(today\.getHours\(\)\)/);
  assert.match(home, /showCalendarLine = on\('calendar'\) \|\| on\('home_today'\)/, 'the Nanakshahi date shows with the Today block');
  const today = read('../home/TodayBlock.tsx');
  assert.match(today, /<NextUp always \/>/, 'the next checked day');
  assert.match(today, /lineForHome\(day\.lines, rule\)/, 'the first line of today\'s Hukamnama');
  assert.match(read('../home/NextUp.tsx'), /onPress=\{calendar \? /, 'no Calendar link while the Calendar is off');
  assert.match(read('../calendar/logic.ts'), /export const nextUp = \(events: CalEvent\[\], now: Date\): Occurrence \| undefined => upcoming\(events\.filter\(\(e\) => e\.checked\)/, 'Next up names checked days only');
});

t('a Punjabi and Hindi draft for every word of the routine screens, used only with the switch on', () => {
  for (const [en, v] of Object.entries(ROUTINE_TEXT)) {
    assert.ok(/[\u0A00-\u0A7F]/.test(v.pa), `Punjabi has no Gurmukhi: ${en}`);
    assert.ok(/[\u0900-\u097F]/.test(v.hi), `Hindi has no Devanagari: ${en}`);
    for (const hole of en.match(/\{\w+\}/g) || []) assert.ok(v.pa.includes(hole) && v.hi.includes(hole), `hole ${hole} kept: ${en}`);
  }
  assert.equal(routineText('pa', 'Start'), 'ਸ਼ੁਰੂ ਕਰੋ');
  assert.equal(routineText('pa', 'Start', undefined, false), 'Start');
  assert.equal(routineText('hi', '{done} of {total} done today', { done: 2, total: 5 }), 'आज 5 में से 2 पूरे');
  const files = ['../../app/amritvela-routine/index.tsx', '../../app/amritvela-routine/read.tsx', './RoutineCard.tsx', './useRoutineText.ts'];
  const used = new Set();
  for (const f of files) {
    for (const m of read(f).matchAll(/\brt\(((?:[^()]|\([^()]*\))*)\)/g)) {
      const arg = m[1].split(/,\s*\{/)[0];
      for (const q of arg.matchAll(/(['"])((?:\\.|(?!\1).)+)\1/g)) if (/[A-Z{]/.test(q[2][0])) used.add(q[2].replace(/\\'/g, "'"));
    }
  }
  assert.ok(used.size > 40);
  for (const en of used) assert.ok(ROUTINE_TEXT[en], `no draft for: ${en}`);
  const sheet = read('../../docs/NATIVE-CHECK-AMRITVELA-ROUTINE.csv');
  for (const en of Object.keys(ROUTINE_TEXT)) assert.ok(sheet.includes(`"${en.replace(/"/g, '""')}"`), `in the native check sheet: ${en}`);
  // Labels only: no Gurbani is written in the routine's words; bani names come from src/data/nitnem.ts.
  assert.ok(!read('./routineStrings.ts').includes('ੴ'));
});

console.log(`amritvela routine: ${n} tests passed`);
