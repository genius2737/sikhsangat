// Points formula (backend/points.js): the worked example of docs/POINTS-FORMULA.md, Amritvela edges, time zones, caps,
// streak break and grace day, and the checks on events. Run: node points.test.js (from backend/). Part of npm test.
const P = require('./points');
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const cfg = P.cleanConfig({});
const IST = 'Asia/Kolkata', NY = 'America/New_York';
// A moment from a local day and time in India (UTC+5:30, no daylight saving).
const ist = (day, hm) => Date.parse(`${day}T${hm}:00Z`) - 330 * 60000;
let n = 0;
const ev = (type, ts, extra = {}) => ({ id: 'ev' + String(++n).padStart(6, '0'), type, ts, durationSec: 1000, tz: IST, tzOffsetMin: 330, ...(type === 'paath' ? { baniId: 2 } : {}), ...extra });
const total = (events, c = cfg, o = {}) => P.compute(events, c, { now: ist('2026-12-03', '12:00'), ...o });

// ---------- the worked example in docs/POINTS-FORMULA.md ----------
{
  const events = [
    ev('paath', ist('2026-12-01', '19:00'), { baniId: 9 }), // day 1: streak 1
    ev('paath', ist('2026-12-02', '19:00'), { baniId: 9 }), // day 2: streak 2
    ev('paath', ist('2026-12-03', '04:30'), { baniId: 2 }), // Japji at Amritvela
    ev('paath', ist('2026-12-03', '07:00'), { baniId: 9 }), // Chaupai Sahib
    ev('mala', ist('2026-12-03', '20:00')), ev('mala', ist('2026-12-03', '20:30')),
  ];
  const r = P.compute(events, cfg, { now: ist('2026-12-03', '21:00') });
  ok(r.today === 8 + 2 + 4 + 3, 'worked example: day 3 = Japji 5 x 1.5 (8) + Chaupai 2 + 2 malas x 2 (4) + streak 3 x 1 (3) = 17');
  ok(r.total === 24 && r.streak.current === 3, 'worked example: total over three days is 24, streak of 3');
}
// ---------- every bani has a weight ----------
{
  const ids = require('./search-banis.json').banis.map((b) => b.id);
  ok(ids.every((id) => P.WEIGHTS[id] > 0), `all ${ids.length} banis have a weight`);
  ok(P.WEIGHTS[2] === 5 && P.WEIGHTS[9] === 2 && P.WEIGHTS[31] === 7, 'owner examples: Japji 5, Chaupai 2, Sukhmani 7');
}
// ---------- Amritvela edges (3:00 to 6:00 local) ----------
{
  const pts = (hm) => total([ev('paath', ist('2026-12-03', hm), { baniId: 9 })]).ledger.find((x) => x.kind === 'paath').points;
  ok(pts('02:59') === 2 && pts('03:00') === 3 && pts('05:59') === 3 && pts('06:00') === 2, 'Amritvela: 2:59 and 6:00 are outside, 3:00 and 5:59 inside');
  const flat = P.cleanConfig({ amritvela: { mode: 'flat', flat: 4 } });
  ok(total([ev('paath', ist('2026-12-03', '04:00'), { baniId: 9 })], flat).ledger[0].points === 6, 'Amritvela: a flat bonus adds to the points');
  const off = P.cleanConfig({ amritvela: { on: false } });
  ok(total([ev('paath', ist('2026-12-03', '04:00'), { baniId: 9 })], off).ledger[0].points === 2, 'Amritvela: switched off gives no bonus');
  ok(P.inAmritvela({ amritvela: { on: true, startMinute: 1380, endMinute: 120 } }, 30) && !P.inAmritvela({ amritvela: { on: true, startMinute: 1380, endMinute: 120 } }, 600), 'Amritvela: a window over midnight works');
}
// ---------- time zones ----------
{
  const t = Date.parse('2026-12-03T22:00:00Z'); // 3:30 next morning in India, 5 pm in New York
  const a = total([ev('paath', t, { baniId: 9, tz: IST, tzOffsetMin: 330 })]).ledger[0];
  const b = total([ev('paath', t, { baniId: 9, tz: NY, tzOffsetMin: -300 })]).ledger[0];
  ok(a.amritvela === true && a.day === '2026-12-04' && !b.amritvela && b.day === '2026-12-03', 'time zone: the same moment is Amritvela in India and not in New York, and falls on different days');
  const c = total([ev('paath', t, { baniId: 9, tz: 'Not/AZone', tzOffsetMin: 330 })]).ledger[0];
  ok(c.amritvela === true, 'time zone: an unknown name falls back to the offset');
  // A person who flies from India to New York: each event keeps the zone it was done in, the streak follows local days.
  const trip = [ev('paath', ist('2026-12-01', '20:00'), { baniId: 9 }), ev('paath', Date.parse('2026-12-02T15:00:00Z'), { baniId: 9, tz: NY, tzOffsetMin: -300 })];
  ok(P.compute(trip, cfg, { now: Date.parse('2026-12-02T16:00:00Z') }).streak.current === 2, 'time zone: moving zone does not break the streak');
}
// ---------- daily caps ----------
{
  const five = Array.from({ length: 5 }, (_, i) => ev('paath', ist('2026-12-03', `${String(i + 6).padStart(2, '0')}:00`)));
  ok(total(five).ledger.filter((x) => x.kind === 'paath').length === 3, 'cap: only 3 Japji paaths a day earn points');
  const malas = Array.from({ length: 25 }, (_, i) => ev('mala', ist('2026-12-03', `${String(8 + Math.floor(i / 4)).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')}`)));
  ok(total(malas).ledger.filter((x) => x.kind === 'mala').length === 21, 'cap: only 21 malas a day earn points');
  ok(total(five).streak.activeDays === 1, 'cap: events over the cap still count for the day');
  ok(total(five.concat(five.map((e, i) => ({ ...e, id: 'other' + i, baniId: 9 })))).ledger.filter((x) => x.kind === 'paath').length === 6, 'cap: the cap is per bani');
}
// ---------- streak ----------
{
  const day = (d) => ev('paath', ist(`2026-11-${d}`, '10:00'), { baniId: 9 });
  const now = ist('2026-11-12', '09:00');
  ok(P.compute([day('09'), day('10'), day('11')], cfg, { now }).streak.current === 3, 'streak: three days in a row');
  ok(P.compute([day('09'), day('10'), day('11')], cfg, { now: ist('2026-11-13', '09:00') }).streak.current === 0, 'streak: breaks after a missed day');
  const gap = P.compute([day('01'), day('02'), day('03'), day('06'), day('07')], cfg, { now: ist('2026-11-07', '20:00') });
  ok(gap.streak.current === 2 && gap.streak.longest === 3, 'streak: a gap starts again at 1, the longest is kept');
  const grace = P.cleanConfig({ streak: { graceDay: true } });
  const g = P.compute([day('01'), day('02'), day('04'), day('05')], grace, { now: ist('2026-11-05', '20:00') });
  ok(g.streak.current === 4, 'grace day: one missed day in a month is forgiven');
  const g2 = P.compute([day('01'), day('02'), day('04'), day('05'), day('07')], grace, { now: ist('2026-11-07', '20:00') });
  ok(g2.streak.current === 1, 'grace day: only one a month, the second gap breaks it');
  const g3 = P.compute([day('29'), ev('paath', ist('2026-12-01', '10:00'), { baniId: 9 }), ev('paath', ist('2026-12-03', '10:00'), { baniId: 9 })], grace, { now: ist('2026-12-03', '20:00') });
  ok(g3.streak.current === 3, 'grace day: a new month has its own grace day');
  ok(P.compute([day('09'), day('10')], grace, { now: ist('2026-11-12', '09:00') }).streak.current === 2, 'grace day: yesterday missed but forgivable keeps the streak alive');
  ok(P.compute([day('09'), day('10')], cfg, { now: ist('2026-11-12', '09:00') }).streak.current === 0, 'grace day: off by default, same case is broken');
  const long = P.cleanConfig({ streak: { bonusCapDays: 2 } });
  ok(P.compute([day('09'), day('10'), day('11')], long, { now }).ledger.filter((x) => x.kind === 'streak').map((x) => x.points).join() === '1,2,2', 'streak: points are capped by the bonus cap');
}
// ---------- checks on events ----------
{
  const now = Date.now();
  const base = { id: 'abcdefgh1', type: 'paath', baniId: 2, ts: now - 60000, durationSec: 900, tz: IST, tzOffsetMin: 330 };
  ok(!P.cleanEvent(base, cfg, now).reject, 'event: a plausible Japji is accepted');
  ok(P.cleanEvent({ ...base, durationSec: 60 }, cfg, now).reject === 'too fast', 'event: a Japji in a minute is too fast');
  ok(P.cleanEvent({ ...base, baniId: 31, durationSec: 600 }, cfg, now).reject === 'too fast', 'event: Sukhmani Sahib in 10 minutes is too fast');
  ok(P.cleanEvent({ ...base, type: 'mala', durationSec: 30 }, cfg, now).reject === 'too fast', 'event: a mala in 30 seconds is too fast');
  ok(P.cleanEvent({ ...base, ts: now + 3600000 }, cfg, now).reject === 'in the future', 'event: the future is refused');
  ok(P.cleanEvent({ ...base, ts: now - 20 * 86400000 }, cfg, now).reject === 'too old', 'event: older than 14 days is refused');
  ok(P.cleanEvent({ ...base, id: 'x' }, cfg, now).reject === 'bad id' && P.cleanEvent({ ...base, type: 'x' }, cfg, now).reject === 'unknown type', 'event: bad id or type is refused');
  ok(!('points' in P.cleanEvent({ ...base, points: 99999 }, cfg, now)), 'event: a points number sent by the app is dropped');
  ok(P.cleanEvent({ ...base, tz: '../../etc' }, cfg, now).tz === '', 'event: a bad time zone name is dropped');
}
// ---------- config ----------
{
  let e = null; try { P.cleanConfig({ x: -1 }); } catch (x) { e = x; }
  ok(e && e.field === 'x', 'config: a negative x is refused');
  e = null; try { P.cleanConfig({ weights: { abc: 3 } }); } catch (x) { e = x; }
  ok(e && e.field === 'weights', 'config: a weight for a bad bani id is refused');
  ok(P.cleanConfig({ weights: { 2: 9 } }).weights[2] === 9 && P.cleanConfig({ weights: { 2: 9 } }).weights[9] === 2, 'config: one weight changed, the others kept');
}
// ---------- what the Seva screen and the dashboard calculator show ----------
{
  const now = ist('2026-12-03', '20:00');
  const r = P.compute([ev('paath', ist('2026-12-03', '04:30')), ev('mala', ist('2026-12-02', '10:00'))], cfg, { now });
  const o = P.overview(r);
  ok(o.breakdown.all.paath === 5 && o.breakdown.all.amritvela === 3 && o.breakdown.all.mala === 2 && o.breakdown.all.streak === 3, 'overview: the Amritvela part is shown on its own');
  ok(o.breakdown.all.total === r.total && o.breakdown.week.total === r.total, 'overview: the parts add up to the total');
  ok(o.today.paath === 1 && o.today.mala === 0 && o.days.join() === '2026-12-02,2026-12-03', 'overview: today and the calendar days');
  // Midnight where the person is, not in UTC: 4:30 on the 1st in India is still the month before in UTC, and 21:00 in Toronto is already the next day there.
  for (const [zone, off, at, before] of [[IST, 330, ist('2027-01-01', '04:30'), ist('2026-12-31', '20:00')], ['America/Toronto', -300, Date.parse('2027-01-01T05:30:00Z'), Date.parse('2027-01-01T02:00:00Z')]]) {
    const m = P.overview(P.compute([ev('mala', before, { tz: zone, tzOffsetMin: off })], cfg, { now: at, tz: zone, tzOffsetMin: off }));
    ok(m.day === '2027-01-01' && m.breakdown.month.total === 0 && m.breakdown.week.total === 3 && m.today.mala === 0, `overview: a new month starts at the person's own midnight (${zone})`);
  }
  const mon = P.overview(P.compute([ev('mala', ist('2026-12-06', '21:00'))], cfg, { now: ist('2026-12-07', '04:00') }));
  ok(mon.breakdown.week.total === 0 && mon.breakdown.month.total === 3, 'overview: a new week starts on Monday at the person\'s own midnight');
  const next = P.onDay(o, '2026-12-04'), later = P.onDay(o, '2026-12-08');
  ok(next.today.paath === 0 && next.today.points === 0 && next.streak.current === 2 && next.days === o.days, 'yesterday\'s figures: nothing of them is today, the streak waits');
  ok(later.streak.current === 0 && later.streak.longest === 2 && P.onDay(o, '2026-12-03') === o, 'figures of days ago: the streak has ended; the same day is left alone');
  ok(P.preview(cfg, { paaths: [{ baniId: 2, count: 5 }], malas: 2, streakDays: 3 }).total === 15 + 4 + 3, 'preview: caps, malas and streak as in the formula');
  ok(P.preview(cfg, { paaths: [{ baniId: 2, count: 1 }], amritvela: true }).amritvela === 3, 'preview: Amritvela bonus');
  ok(P.preview(P.cleanConfig({ amritvela: { startMinute: 600, endMinute: 900 } }), { malas: 1 }).amritvela === 0, 'preview: outside the window when not asked for, whatever the window is');
  ok(P.preview(cfg, {}).total === 0, 'preview: nothing done scores nothing');
}
process.exit(fail ? 1 : 0);
