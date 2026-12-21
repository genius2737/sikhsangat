// Days printed in the published SGPC Nanakshahi jantri, as checked in November 2026 (punjabdata.com daily calendar and
// Gurpurab list, dekho-ji.com Sangrand, Puranmashi, Masya and Panchami pages; see docs/CALENDAR.md). Dates only: no
// wording was copied.
//
// These lists never set a date. Every date in the app is worked out by src/calendar/astro.ts and
// scripts/calendar/rules.mjs. The lists are used twice:
//   - src/calendar/astro.test.mjs checks that our computed days are exactly these days;
//   - the generator marks a row `checked: yes` only when the jantri gives that same day for it (and nothing else
//     about the row needs review), so the app can say the day is confirmed.
// A kind or year not listed here stays `checked: no` ("Date to be verified") until the owner confirms it.

// The years for which the whole year of each monthly list was read. Other years are partial (only the first days).
export const WHOLE_YEARS = [2026];

// Monthly days, India dates. Sangrand is the Bikrami solar Sangrand (the Sun entering the sign), which our Sangrand
// rows give as the "other date" beside the Nanakshahi (2003) month start.
export const MONTHLY = {
  Sangrand: [
    '2026-01-14', '2026-02-12', '2026-03-14', '2026-04-14', '2026-05-15', '2026-06-15', '2026-07-16', '2026-08-17', '2026-09-17', '2026-10-17', '2026-11-16', '2026-12-16',
    '2027-01-14', '2027-02-13', '2027-03-15',
  ],
  Puranmashi: [
    '2026-01-03', '2026-02-01', '2026-03-03', '2026-04-02', '2026-05-01', '2026-05-31', '2026-06-29', '2026-07-29', '2026-08-28', '2026-09-26', '2026-10-26', '2026-11-24', '2026-12-23',
    '2027-01-22', '2027-02-20',
  ],
  Masya: [
    '2026-01-18', '2026-02-17', '2026-03-19', '2026-04-17', '2026-05-16', '2026-06-15', '2026-07-14', '2026-08-12', '2026-09-11', '2026-10-10', '2026-11-09', '2026-12-08',
    '2027-01-07', '2027-02-06', '2027-03-08',
  ],
  Panchami: [
    '2026-01-23', '2026-02-22', '2026-03-23', '2026-04-21', '2026-05-21', '2026-06-19', '2026-07-18', '2026-08-17', '2026-09-16', '2026-10-15', '2026-11-14', '2026-12-14',
  ],
};

// Days the app keeps by a lunar rule (its main date), by row id.
export const LUNAR_DAYS = {
  'c26-g1-prakash': '2026-11-24', 'c27-g1-prakash': '2027-11-14',
  'c26-bandi-chhor': '2026-11-08', 'c27-bandi-chhor': '2027-10-29',
  'c26-hola-mohalla': '2026-03-04',
  'c26-bhagat-ravidas': '2026-02-01', 'c26-bhagat-dhanna': '2026-04-21', 'c26-bhagat-kabir': '2026-06-29', 'c26-bhagat-namdev': '2026-11-20',
};

// The SGPC day of the days whose main date is Nanakshahi (2003), by row id. Our rows name it as the "other date".
export const SGPC_DAYS = {
  'c26-g7-gurgaddi': '2026-03-17', 'c26-g3-gurgaddi': '2026-03-19', 'c26-g2-jotijot': '2026-03-22', 'c26-g6-jotijot': '2026-03-23',
  'c26-g8-jotijot': '2026-04-01', 'c26-g9-gurgaddi': '2026-04-01', 'c26-g9-prakash': '2026-04-07', 'c26-g5-prakash': '2026-04-09',
  'c26-g3-prakash': '2026-04-30', 'c26-g6-gurgaddi': '2026-05-10', 'c26-g5-shaheedi': '2026-06-18', 'c26-g6-prakash': '2026-06-30',
  'c26-g8-prakash': '2026-08-07', 'c26-granth-prakash': '2026-09-12', 'c26-g5-gurgaddi': '2026-09-13', 'c26-g4-jotijot': '2026-09-14',
  'c26-g4-gurgaddi': '2026-09-24', 'c26-g3-jotijot': '2026-09-26', 'c26-g2-gurgaddi': '2026-10-01', 'c26-g1-jotijot': '2026-10-05',
  'c26-g4-prakash': '2026-10-27', 'c26-g7-jotijot': '2026-11-03', 'c26-g8-gurgaddi': '2026-11-03', 'c26-granth-gurgaddi': '2026-11-11',
  'c26-g10-jotijot': '2026-11-14', 'c26-g10-gurgaddi': '2026-12-12', 'c26-g9-shaheedi': '2026-12-14', 'c26-vade-sahibzade': '2026-12-23',
  'c26-chhote-sahibzade': '2026-12-28', 'c26-maghi': '2026-01-14', 'c27-g10-prakash': '2027-01-15',
};
