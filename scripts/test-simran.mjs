// Tests for the Simran day-key, history and streak logic.
// Run: npm run test:simran   (Node 22.18+ / 24 runs the .ts import directly)
// Each case sets process.env.TZ so the same checks run in zones ahead of, at, and behind UTC.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { addDays, cleanDays, cleanGoals, cleanNote, clampGoal, cleanTimer, timerClock, timerSeconds, timerWithGoal, dayKey, history, parseDayKey, streak, skyWidth, SKY_MIN, SKY_RATIO, SIMRAN_FIXED, totals } from '../src/simran/logic.ts';
import { readFileSync } from 'node:fs';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`FAIL ${name}\n`, e);
    process.exitCode = 1;
  }
}
function inZone(tz, fn) {
  const old = process.env.TZ;
  process.env.TZ = tz;
  try { fn(); } finally { if (old === undefined) delete process.env.TZ; else process.env.TZ = old; }
}

// --- Day key: local date, not UTC ---
inZone('Asia/Kolkata', () => {
  test('TZ is applied (IST is UTC+5:30)', () => {
    assert.equal(new Date('2026-10-21T00:00:00Z').getTimezoneOffset(), -330);
  });
  test('IST 04:00 on 21 Oct is 20 Oct in UTC but counts as 21 Oct', () => {
    const d = new Date('2026-10-20T22:30:00Z'); // 04:00 IST on the 21st
    assert.equal(d.toISOString().slice(0, 10), '2026-10-20'); // the old, wrong key
    assert.equal(dayKey(d), '2026-10-21');
  });
  test('IST 05:29 and 05:31 are the same local day', () => {
    assert.equal(dayKey(new Date('2026-10-20T23:59:00Z')), '2026-10-21');
    assert.equal(dayKey(new Date('2026-10-21T00:01:00Z')), '2026-10-21');
  });
  test('IST 23:59 stays on that day; 00:00 is the next', () => {
    assert.equal(dayKey(new Date('2026-10-21T18:29:00Z')), '2026-10-21');
    assert.equal(dayKey(new Date('2026-10-21T18:30:00Z')), '2026-10-22');
  });
});
inZone('Pacific/Auckland', () => {
  test('NZ (UTC+13 in summer) uses the local date', () => {
    assert.equal(dayKey(new Date('2026-12-31T12:00:00Z')), '2027-01-01');
  });
});
inZone('America/Los_Angeles', () => {
  test('LA (behind UTC) uses the local date', () => {
    assert.equal(dayKey(new Date('2026-10-22T03:00:00Z')), '2026-10-21');
  });
  test('addDays across the DST change (1 Nov 2026) moves one calendar day', () => {
    assert.equal(addDays('2026-10-31', 1), '2026-11-01');
    assert.equal(addDays('2026-11-01', 1), '2026-11-02');
    assert.equal(addDays('2026-03-08', -1), '2026-03-07');
  });
});

// --- Calendar helpers ---
test('parseDayKey rejects bad keys', () => {
  assert.equal(parseDayKey('2026-02-30'), null);
  assert.equal(parseDayKey('2026-1-5'), null);
  assert.equal(parseDayKey('hello'), null);
  assert.ok(parseDayKey('2028-02-29'));
});
test('addDays crosses months, years and leap days', () => {
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addDays('2028-03-01', -1), '2028-02-29');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-10-21', -6), '2026-10-15');
});

// --- History and streak, in IST ---
inZone('Asia/Kolkata', () => {
  const today = '2026-10-21';
  const days = {
    '2026-10-14': 108, // outside the 7-day window
    '2026-10-15': 108,
    '2026-10-16': 50,
    '2026-10-17': 108,
    '2026-10-18': 120,
    '2026-10-19': 108,
    '2026-10-20': 11, // met only because its goal that day was 11
  };
  const goals = { '2026-10-20': 11 };

  test('history has 7 days, oldest first, ending today', () => {
    const h = history(days, goals, 108, today);
    assert.deepEqual(h.map((d) => d.day), ['2026-10-15', '2026-10-16', '2026-10-17', '2026-10-18', '2026-10-19', '2026-10-20', '2026-10-21']);
    assert.deepEqual(h.map((d) => d.count), [108, 50, 108, 120, 108, 11, 0]);
    assert.deepEqual(h.map((d) => d.met), [true, false, true, true, true, true, false]);
    assert.equal(h[5].goal, 11);
  });
  test('streak counts back from yesterday while today is unfinished', () => {
    assert.equal(streak(days, goals, 108, today), 4); // 17, 18, 19, 20
  });
  test('streak includes today once today reaches the goal', () => {
    assert.equal(streak({ ...days, [today]: 108 }, goals, 108, today), 5);
  });
  test('streak is 0 after a missed day', () => {
    assert.equal(streak({ ...days, '2026-10-20': 0 }, {}, 108, today), 0);
  });
  test('a day without a saved goal uses the current goal', () => {
    assert.equal(streak(days, {}, 108, today), 0); // 20 Oct: 11 < 108
    assert.equal(streak(days, {}, 11, today), 7); // 14..20 all >= 11
  });
  test('streak crosses a month boundary', () => {
    assert.equal(streak({ '2026-09-30': 11, '2026-10-01': 11 }, {}, 11, '2026-10-01'), 2);
  });
  test('taps at IST 04:00 count for today, so the streak holds', () => {
    const d = {};
    const tap = new Date('2026-10-20T22:30:00Z'); // 04:00 IST, 21 Oct
    d[dayKey(tap)] = 11;
    d['2026-10-20'] = 11;
    assert.equal(streak(d, {}, 11, dayKey(new Date('2026-10-21T10:00:00Z'))), 2);
  });
});

// --- Cleaning saved data (migration from the v1 store) ---
test('cleanDays keeps valid entries and drops junk', () => {
  assert.deepEqual(
    cleanDays({ '2026-10-20': 108, '2026-10-21': '12', bad: 5, '2026-02-31': 3, '2026-10-19': -4, '2026-10-18': 'x', '2026-10-17': 7.6 }),
    { '2026-10-20': 108, '2026-10-21': 12, '2026-10-17': 8 },
  );
  assert.deepEqual(cleanDays(null), {});
  assert.deepEqual(cleanDays([1, 2]), {});
});
test('cleanGoals drops goals out of range', () => {
  assert.deepEqual(cleanGoals({ '2026-10-20': 108, '2026-10-21': 0, '2026-10-19': 999999 }), { '2026-10-20': 108 });
});
test('clampGoal', () => {
  assert.equal(clampGoal('  250 '), 250);
  assert.equal(clampGoal(0), null);
  assert.equal(clampGoal(''), null);
  assert.equal(clampGoal('abc'), null);
  assert.equal(clampGoal(100001), null);
});
test('cleanNote trims and limits length', () => {
  assert.equal(cleanNote('  Waheguru \n  ji  '), 'Waheguru ji');
  assert.equal(cleanNote(5), '');
  assert.equal(cleanNote('x'.repeat(200)).length, 80);
});

test('timed Simran (feat_simran_timer): a new day starts at nothing and keeps the goal', () => {
  assert.deepEqual(cleanTimer(null, '2026-12-14'), { date: '2026-12-14', seconds: 0, goalMin: 5 });
  assert.deepEqual(cleanTimer({ date: '2026-12-14', seconds: 130.9, goalMin: 15 }, '2026-12-14'), { date: '2026-12-14', seconds: 130, goalMin: 15 });
  assert.deepEqual(cleanTimer({ date: '2026-12-13', seconds: 130, goalMin: 15 }, '2026-12-14'), { date: '2026-12-14', seconds: 0, goalMin: 15 });
  assert.equal(cleanTimer({ date: '2026-12-14', seconds: -4, goalMin: 7 }, '2026-12-14').goalMin, 5);
  assert.equal(timerClock(130), '2:10');
  assert.equal(timerClock(0), '0:00');
});

test('M13: changing the minutes while the timer runs keeps the time already counted, once', () => {
  const t0 = 1000000;
  const base = { date: '2026-12-24', seconds: 0, goalMin: 5 };
  assert.equal(timerSeconds(base, t0, t0 + 7000), 7);
  const changed = timerWithGoal(base, 15, timerSeconds(base, t0, t0 + 7000));
  assert.equal(changed.shown.goalMin, 15);
  assert.equal(timerSeconds(changed.shown, t0, t0 + 7000), 7, '0:07 stays 0:07, not 0:14');
  assert.equal(timerSeconds(changed.shown, t0, t0 + 8000), 8, 'and it runs on');
  assert.deepEqual(changed.saved, { date: '2026-12-24', seconds: 7, goalMin: 15 }, 'the phone keeps the whole time, in case the app is closed');
  const paused = timerWithGoal({ ...base, seconds: 7 }, 10, 7);
  assert.equal(timerSeconds(paused.shown, null, t0), 7);
  assert.match(fs.readFileSync(new URL('../src/simran/Timer.tsx', import.meta.url), 'utf8'), /timerWithGoal\(data, m, seconds\)/);
});

test('the counter fits above the mini player (review, 14 Dec 2026)', () => {
  const MINI = 64 + 8 * 2; // MINI_PLAYER_HEIGHT + gaps (src/listen/placement.ts)
  for (const [w, view] of [[375, 636], [360, 560], [414, 700], [390, 600]]) {
    const free = skyWidth(w, view), playing = skyWidth(w, view - MINI);
    assert.ok(playing <= free, `${w}x${view}: no bigger with the player`);
    assert.ok(playing * SKY_RATIO + SIMRAN_FIXED <= view - MINI || playing === SKY_MIN, `${w}x${view}: number and buttons above the player`);
    assert.ok(playing <= w - 40);
  }
  assert.equal(skyWidth(375, 2000), 335, 'a tall screen: as wide as the screen allows');
  assert.equal(skyWidth(1200, 2000), 360, 'never wider than 360');
  assert.equal(skyWidth(375, 300), SKY_MIN, 'a tiny screen keeps a lamp and scrolls');
  assert.ok(skyWidth(375, 700, 1.5) < skyWidth(375, 700, 1), 'larger text leaves less room for the lamp');
  assert.equal(skyWidth(375, 700, NaN), skyWidth(375, 700, 1));
  const screen = readFileSync(new URL('../app/(tabs)/simran.tsx', import.meta.url), 'utf8');
  assert.match(screen, /useMiniPlayerSpace\(\)/, 'the screen takes the mini player into account');
  assert.match(screen, /skyWidth\(width, viewH - player, fontScale\)/);
});

test('totals: this month, and all days', () => {
  assert.deepEqual(totals({ '2026-11-30': 5, '2026-12-01': 7, '2026-12-29': 10 }, '2026-12-29'), { month: 17, all: 22 });
  assert.deepEqual(totals({}, '2026-12-29'), { month: 0, all: 0 });
});

console.log(`${passed} passed${process.exitCode ? ', some FAILED' : ''}`);
