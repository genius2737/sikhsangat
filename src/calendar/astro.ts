// Sun and Moon positions, sunrise, new moons and Sangrand (sun entering a sidereal sign), written for the Sikh calendar.
// Pure functions, no React and no packages, so plain Node can run and test them (src/calendar/astro.test.mjs).
//
// Method (details and limits in docs/CALENDAR.md):
//   - Sun: the low-precision solar theory from J. Meeus, "Astronomical Algorithms" (2nd ed.), ch. 25 (about 0.01 deg).
//   - Moon: the main periodic terms of Meeus ch. 47 (about 0.01 deg in longitude), enough to time a tithi to a few minutes.
//   - Sidereal zodiac: Lahiri (Chitrapaksha) ayanamsa, a linear fit good to about 0.01 deg for 1950-2100.
//   - Sunrise: the usual solar-altitude formula with -0.833 deg for refraction and the Sun's radius, to about a minute.
// Times are Julian Days (UT). Calendar days are India Standard Time (UTC+5:30) civil dates, and "the day" of a tithi
// follows the sunrise at the reference place (Amritsar), like the printed Punjabi jantris.

export const IST_OFFSET_MIN = 330; // UTC+5:30, no daylight saving
export const AMRITSAR = { lat: 31.62, lon: 74.88 }; // Sri Harmandir Sahib, degrees north and east

const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD);
const cos = (d: number) => Math.cos(d * RAD);
export const norm360 = (d: number) => ((d % 360) + 360) % 360;

// ---- days and Julian Days ----

export type Ymd = { y: number; m: number; d: number }; // a civil date, month 1-12

export const jdFromMs = (ms: number) => ms / 86400000 + 2440587.5;
export const msFromJd = (jd: number) => (jd - 2440587.5) * 86400000;
// Julian Day of 00:00 IST on a civil date.
export const jdOfIstMidnight = ({ y, m, d }: Ymd) => jdFromMs(Date.UTC(y, m - 1, d) - IST_OFFSET_MIN * 60000);
// The IST civil date a moment falls on.
export function istDateOf(jd: number): Ymd {
  const t = new Date(msFromJd(jd) + IST_OFFSET_MIN * 60000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
export const ymdKey = ({ y, m, d }: Ymd) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
export function addDays({ y, m, d }: Ymd, n: number): Ymd {
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
export const dayNumber = ({ y, m, d }: Ymd) => Math.round(Date.UTC(y, m - 1, d) / 86400000);
export function istTime(jd: number): string {
  const t = new Date(msFromJd(jd) + IST_OFFSET_MIN * 60000);
  return `${ymdKey({ y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() })} ${String(t.getUTCHours()).padStart(2, '0')}:${String(t.getUTCMinutes()).padStart(2, '0')} IST`;
}

const centuries = (jd: number) => (jd - 2451545) / 36525;

// ---- the Sun ----

// Apparent geocentric longitude of the Sun (tropical, of date), degrees.
export function sunLongitude(jd: number): number {
  const T = centuries(jd);
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
  const omega = 125.04 - 1934.136 * T;
  return norm360(L0 + C - 0.00569 - 0.00478 * sin(omega));
}

// ---- the Moon ----

// Meeus table 47.A, longitude terms: multiples of D, M, M', F and the coefficient in 1e-6 degrees.
const MOON_TERMS: [number, number, number, number, number][] = [
  [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720], [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036], [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689], [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236], [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773], [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810], [4, -1, -2, 0, 759], [0, 2, -1, 0, -713], [2, 2, -1, 0, -700], [2, 1, -2, 0, 691],
  [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537], [4, -1, 0, 0, 520], [1, 0, -2, 0, -487],
  [2, 1, 0, -2, -399], [0, 0, 2, -2, -381], [1, 1, 1, 0, 351], [3, 0, -2, 0, -340], [4, 0, -3, 0, 330],
  [2, -1, 2, 0, 327], [0, 2, 1, 0, -323], [1, 1, -1, 0, 299], [2, 0, 3, 0, 294],
];

// Apparent geocentric longitude of the Moon (tropical, of date), degrees.
export function moonLongitude(jd: number): number {
  const T = centuries(jd);
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sum = 0;
  for (const [d, m, mp, f, c] of MOON_TERMS) {
    const e = m === 0 ? 1 : Math.abs(m) === 1 ? E : E * E;
    sum += c * e * sin(d * D + m * M + mp * Mp + f * F);
  }
  const A1 = 119.75 + 131.849 * T, A2 = 53.09 + 479264.29 * T;
  sum += 3958 * sin(A1) + 1962 * sin(Lp - F) + 318 * sin(A2);
  const omega = 125.04 - 1934.136 * T;
  return norm360(Lp + sum / 1e6 - 0.00478 * sin(omega)); // same nutation term as the Sun, so the elongation is clean
}

// Moon minus Sun, 0-360. Each tithi is 12 degrees of it: 0 new moon, 180 full moon.
export const elongation = (jd: number) => norm360(moonLongitude(jd) - sunLongitude(jd));

// ---- sidereal zodiac ----

// Lahiri ayanamsa in degrees (23 deg 51' at J2000, growing with precession).
export const ayanamsa = (jd: number) => 23.8569 + 0.0139693 * ((jd - 2451545) / 365.25);
export const siderealSun = (jd: number) => norm360(sunLongitude(jd) - ayanamsa(jd));

// ---- finding the moment an angle reaches a value ----

// First moment in [a, b] where the angle f (0-360, always growing) passes `target`; f must cross it once in the range.
function crossing(f: (jd: number) => number, target: number, a: number, b: number): number {
  const off = (jd: number) => norm360(f(jd) - target + 180) - 180; // -180..180, negative before the target
  let lo = a, hi = b;
  for (let i = 0; i < 50 && hi - lo > 1e-6; i++) {
    const mid = (lo + hi) / 2;
    if (off(mid) < 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

// The moment the elongation next reaches `target` degrees on or after jd.
export function nextElongation(target: number, jd: number): number {
  const now = elongation(jd);
  const ahead = norm360(target - now); // degrees still to go; the Moon gains 11-15 deg a day
  const guess = jd + ahead / 12.19;
  return crossing(elongation, target, Math.max(jd, guess - 2), guess + 2);
}
export const nextNewMoon = (jd: number) => nextElongation(0, jd);

// The moment the sidereal Sun next reaches `target` degrees (a multiple of 30 is a sankranti) on or after jd.
export function nextSiderealSun(target: number, jd: number): number {
  const ahead = norm360(target - siderealSun(jd));
  const guess = jd + ahead / 0.9856;
  return crossing(siderealSun, target, Math.max(jd, guess - 3), guess + 3);
}

// ---- sunrise ----

// Sunrise (or sunset) at a place on an IST civil date, as a Julian Day (UT).
export const sunrise = (date: Ymd, place = AMRITSAR) => sunEvent(date, place, -1);
export const sunset = (date: Ymd, place = AMRITSAR) => sunEvent(date, place, 1);
function sunEvent(date: Ymd, place: { lat: number; lon: number }, sign: 1 | -1): number {
  let jd = jdOfIstMidnight(date) + (sign < 0 ? 0.25 : 0.75); // about 6 AM or 6 PM IST
  for (let i = 0; i < 3; i++) {
    const n = jd - 2451545;
    const L = norm360(280.46 + 0.9856474 * n), g = 357.528 + 0.9856003 * n;
    const lambda = L + 1.915 * sin(g) + 0.02 * sin(2 * g);
    const eps = 23.439 - 0.0000004 * n;
    const ra = norm360(Math.atan2(cos(eps) * sin(lambda), cos(lambda)) / RAD);
    const dec = Math.asin(sin(eps) * sin(lambda)) / RAD;
    const eqt = 4 * (norm360(L - ra + 180) - 180); // minutes
    const h0 = Math.acos((sin(-0.833) - sin(place.lat) * sin(dec)) / (cos(place.lat) * cos(dec))) / RAD;
    const noonUtcMin = 720 - 4 * place.lon - eqt;
    const riseUtcMin = noonUtcMin + sign * 4 * h0;
    // Sunrise and sunset are on the same UTC calendar day as the IST date for any place in India.
    jd = jdFromMs(Date.UTC(date.y, date.m - 1, date.d) + riseUtcMin * 60000);
  }
  return jd;
}

// ======== Bikrami and Nanakshahi day-by-day calendar ========
// Day-by-day Bikrami (lunar and solar) and Nanakshahi calendar, built from astro.ts. Pure and testable with plain Node.
//
// Rules (explained in docs/CALENDAR.md):
//   - A day is an India Standard Time civil date. Its tithi is the tithi running at sunrise in Amritsar ("udaya tithi").
//   - Lunar months are counted new moon to new moon and named by the sidereal sign the Sun is in at the starting
//     new moon (Sun in Meen -> Chet). A lunation with no sankranti inside it is an adhik (extra) month and takes the
//     same name as the month after it. Punjab names months purnimanta style: the dark half (vadi) before a full moon
//     belongs to the next month, so Hola Mohalla is Chet vadi 1 and Diwali is Katak masya.
//   - Bikrami solar month (Sangrand): the month starts on the sunrise-to-sunrise day in which the Sun enters the sign.
//   - Nanakshahi (2003 original): fixed months, Chet starts on 14 March (see NANAKSHAHI_STARTS).


export const MONTHS = ['Chet', 'Vaisakh', 'Jeth', 'Harh', 'Sawan', 'Bhadon', 'Assu', 'Katak', 'Maghar', 'Poh', 'Magh', 'Phagun'] as const;
export const MONTHS_GURMUKHI = ['ਚੇਤ', 'ਵੈਸਾਖ', 'ਜੇਠ', 'ਹਾੜ', 'ਸਾਵਣ', 'ਭਾਦੋਂ', 'ਅੱਸੂ', 'ਕੱਤਕ', 'ਮੱਘਰ', 'ਪੋਹ', 'ਮਾਘ', 'ਫੱਗਣ'] as const;
export type MonthName = (typeof MONTHS)[number];
export const monthIndex = (m: MonthName) => MONTHS.indexOf(m);

// Nanakshahi (2003) month starts as [Gregorian month, day]; Phagun gets 31 days in a leap year.
export const NANAKSHAHI_STARTS: [number, number][] = [[3, 14], [4, 14], [5, 15], [6, 15], [7, 16], [8, 16], [9, 15], [10, 15], [11, 14], [12, 14], [1, 13], [2, 12]];

// The Gregorian date of a Nanakshahi month and day, in Gregorian year `y`.
export function nanakshahiDate(month: number, day: number, y: number): Ymd {
  const [gm, gd] = NANAKSHAHI_STARTS[month];
  return addDays({ y, m: gm, d: gd }, day - 1);
}

export type Paksh = 'sudi' | 'vadi';
export type LunarDay = {
  month: number; // 0 Chet .. 11 Phagun, purnimanta naming
  adhik: boolean; // an extra month
  paksh: Paksh;
  tithi: number; // 1-15 (15 is Puranmashi in sudi, Masya in vadi)
};
export type Day = Ymd & {
  key: string; // YYYY-MM-DD
  rise: number; // sunrise, Julian Day
  tithi: number; // 1-30 at sunrise (1-15 sudi, 16-30 vadi, 30 = Masya)
  tithiAtSunset: number; // 1-30 at sunset (Diwali, and so Bandi Chhor Divas, is the evening of Masya)
  lunar: LunarDay;
  skipped: number[]; // tithis (1-30) that begin and end between this sunrise and the next (kshaya)
  solar: { month: number; day: number }; // Bikrami solar month and day (Sangrand is day 1)
  sankranti: number | null; // Julian Day of the sankranti that starts this solar month, on its Sangrand day
};

const tithiAt = (jd: number) => Math.floor(elongation(jd) / 12) + 1;

type Lunation = { start: number; end: number; month: number; adhik: boolean };

function lunations(fromJd: number, toJd: number): Lunation[] {
  const starts: number[] = [];
  let jd = nextNewMoon(fromJd - 35);
  while (jd < toJd + 70) { starts.push(jd); jd = nextNewMoon(jd + 20); } // two spare lunations for the dark half naming
  const out: Lunation[] = [];
  for (let i = 0; i + 1 < starts.length; i++) {
    const r0 = Math.floor(siderealSun(starts[i]) / 30), r1 = Math.floor(siderealSun(starts[i + 1]) / 30);
    out.push({ start: starts[i], end: starts[i + 1], month: (r0 + 1) % 12, adhik: r0 === r1 });
  }
  return out;
}

// Every day from `from` to `to` (inclusive, IST dates).
export function buildDays(from: Ymd, to: Ymd): Day[] {
  const first = dayNumber(from), last = dayNumber(to);
  const lun = lunations(jdOfIstMidnight(from), jdOfIstMidnight(to) + 1);
  const lunationOf = (jd: number) => lun.findIndex((l) => jd >= l.start && jd < l.end);

  // Sangrand days: the sunrise-to-sunrise day holding each sankranti, from two months before `from`.
  const sangrands: { day: number; month: number; jd: number }[] = [];
  let jd = jdOfIstMidnight(addDays(from, -70));
  const stop = jdOfIstMidnight(to) + 2;
  while (jd < stop) {
    const target = (Math.floor(siderealSun(jd) / 30) + 1) * 30 % 360;
    const at = nextSiderealSun(target, jd);
    const date = istDateOf(at);
    const day = at < sunrise(date) ? dayNumber(date) - 1 : dayNumber(date);
    sangrands.push({ day, month: (target / 30 + 1) % 12, jd: at }); // Sun entering Mesh (0) starts Vaisakh (1)
    jd = at + 1;
  }

  const out: Day[] = [];
  for (let n = first - 1; n <= last + 1; n++) {
    const date = addDays(from, n - first);
    const rise = sunrise(date);
    const tithi = tithiAt(rise);
    const li = lunationOf(rise);
    const l = lun[li];
    const vadi = tithi > 15;
    // Purnimanta: the dark half takes the name of the month that follows the amanta month. An adhik month sits whole
    // between the dark and bright halves of the regular month, so a dark half is adhik only inside the adhik lunation.
    const lunar: LunarDay = { month: vadi ? lun[li + 1].month : l.month, adhik: l.adhik, paksh: vadi ? 'vadi' : 'sudi', tithi: vadi ? tithi - 15 : tithi };
    let s = sangrands[0];
    for (const g of sangrands) if (g.day <= n) s = g;
    out.push({ ...date, key: ymdKey(date), rise, tithi, tithiAtSunset: tithiAt(sunset(date)), lunar, skipped: [], solar: { month: s.month, day: n - s.day + 1 }, sankranti: s.day === n ? s.jd : null });
  }
  // A tithi missing from every sunrise happened inside the day before it would have been seen.
  for (let i = 0; i + 1 < out.length; i++) {
    const a = out[i].tithi, b = out[i + 1].tithi;
    if (a === b) continue; // the same tithi at both sunrises (a long tithi)
    for (let t = a % 30 + 1; t !== b; t = t % 30 + 1) out[i].skipped.push(t);
  }
  return out.slice(1, -1);
}

// The month (purnimanta name and adhik flag) of tithi `want` (1-30) when it falls on day i: either the tithi at
// sunrise, or one skipped during the day. A skipped tithi belongs with whichever sunrise shares its half of the month.
export function lunarOfTithi(days: Day[], i: number, want: number): { month: number; adhik: boolean } {
  const d = days[i];
  const paksh: Paksh = want > 15 ? 'vadi' : 'sudi';
  const src = d.tithi === want || d.lunar.paksh === paksh || !days[i + 1] ? d : days[i + 1];
  return { month: src.lunar.month, adhik: src.lunar.adhik };
}

// The days on which tithi `tithi` (1-15) of `paksh` in a purnimanta month falls: the first sunrise with that tithi,
// or the day in which it was skipped. Adhik months are passed over: festivals stay in the regular month.
export function findLunar(days: Day[], month: number, paksh: Paksh, tithi: number): Day[] {
  const want = paksh === 'sudi' ? tithi : tithi + 15;
  const out: Day[] = [];
  for (let i = 0; i < days.length; i++) {
    const d = days[i];
    const hit = (d.tithi === want && !(i > 0 && days[i - 1].tithi === want)) || d.skipped.includes(want);
    if (!hit) continue;
    const l = lunarOfTithi(days, i, want);
    if (l.month === month && !l.adhik) out.push(d);
  }
  return out;
}

// The day a Bikrami solar month and day falls on.
export const findSolar = (days: Day[], month: number, day: number) => days.filter((d) => d.solar.month === month && d.solar.day === day);
