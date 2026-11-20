# Sikh calendar

The Calendar (switch `feat_calendar`, still off by default) shows Gurpurabs, Shaheedi days, Bhagat jayantis, Khalsa
and other historical days, every Sangrand, Puranmashi, Masya and Panchami for **2026 and 2027**: 184 days in all.
Every date is worked out by our own code. Published calendars were only used to check the results; no list or wording
was copied, and every description is written in our own simple words, with a Gurmukhi and a roman title.

## What the app shows

- **Month view** with a coloured dot per type, a **Next 10** list with countdowns, and a **type filter** (All, Gurpurab,
  Shaheedi, Historical, Bhagat, Sangrand, Puranmashi, Masya, Panchami) that applies to both.
- Each event opens a sheet with its Gurmukhi title, what the day is, the rule that sets its date and, where calendars
  differ, the other date.
- The existing **reminder switch** (8 AM local time the day before, through `src/notifications.ts`) works on every
  event. Nothing is on unless the person turns it on.
- Rows the owner has not confirmed show "Date to be verified"; rows marked for review (calendars differ, or a close call) show "Day to be
  confirmed with your Gurdwara". Home's Next up card still shows only dates the owner has checked (audit H3).

## Which calendar: one named rule, the other date in the note

Sikh calendars disagree. The original **Nanakshahi calendar (2003)** fixes most Gurpurabs to solar dates; the
**SGPC jantri** (the Nanakshahi calendar as amended in 2010) puts most of them back on Bikrami lunar dates. We keep one
clearly named rule:

| Kind of day | Rule we use (`PRIMARY`) | Other date shown in the note (`ALT`) |
|---|---|---|
| Prakash Purab, Jyoti Jot and Gurgaddi of the Gurus (except Guru Nanak Dev Ji's Prakash), Gurta Gaddi and first Prakash of Guru Granth Sahib Ji, Shaheedi of Guru Arjan Dev Ji and Guru Tegh Bahadur Sahib Ji, Sahibzade, Vaisakhi, Maghi | Fixed **Nanakshahi (2003)** date | The SGPC day: its Bikrami lunar tithi, or for Sahibzade, Vaisakhi and Maghi its Bikrami solar date |
| Sangrand | 1st of the Nanakshahi (2003) month (Chet starts 14 March) | The Bikrami solar Sangrand (Sun entering the sign) |
| Guru Nanak Dev Ji's Prakash Purab, Bandi Chhor Divas, Hola Mohalla | Lunar, computed (the 2003 calendar kept these lunar too) | none |
| Bhagat jayantis (Ravidas, Dhanna, Kabir, Namdev) | Lunar tithi, computed | none |
| Puranmashi, Masya, Panchami | Computed from the Moon | none |
| Baba Banda Singh Bahadur | Bikrami solar 11 Harh (as the SGPC observed it in 2024) | none; always marked for review |
| Baba Deep Singh Ji | Historical date, 13 November | none; always marked for review |

When the two rules give different days the row says so (`Other date: ...`), its `review` field is `needs review`, and
the app asks people to confirm with their Gurdwara. 85 of the 184 rows are marked: most Gurpurabs and Sangrands
(because the two calendars really differ), Gurgaddi of Guru Hargobind Sahib Ji (published 2026 calendars put it in
different Jeth months), Baba Deep Singh Ji and Baba Banda Singh Bahadur (no 2003 date found), and any lunar day whose
tithi changes within about 30 minutes of sunrise. A granthi should confirm each marked day; then set `review` to
`checked` and `checked` to `yes` in the dashboard.

To follow the SGPC jantri instead, swap `primary` and `alt` for the affected rows in `scripts/calendar/rules.mjs` and
regenerate. Every rule is in that one file.

## How the dates are computed (`src/calendar/astro.ts`)

All original code, no packages:

1. **Sun**: apparent longitude from the low-precision solar theory in J. Meeus, *Astronomical Algorithms* (2nd ed.),
   chapter 25 (about 0.01 degree).
2. **Moon**: apparent longitude from the 59 largest periodic terms of Meeus chapter 47, plus the three additive terms
   (about 0.01 degree). New and full moons come out within 2 minutes of the published times (tested).
3. **Sidereal zodiac**: Lahiri (Chitrapaksha) ayanamsa, 23.857 degrees at J2000 growing by 50.29" a year.
4. **Sunrise and sunset** at Sri Harmandir Sahib, Amritsar (31.62 N, 74.88 E) with the usual -0.833 degree altitude.
5. **Days are India Standard Time (UTC+5:30) dates.** A day's tithi is the tithi at sunrise in Amritsar (*udaya
   tithi*). A tithi that starts and ends between two sunrises (*kshaya*) is given to the day in which it falls.
6. **Lunar months** run new moon to new moon and are named by the sidereal sign the Sun is in at the starting new moon
   (Sun in Meen gives Chet). A lunation with no sankranti in it is an extra (*adhik*) month with the same name as the
   next one; festivals are never put in an adhik month. Punjab names months *purnimanta*: the dark half (vadi) before
   a full moon belongs to the following month, so Hola Mohalla is Chet vadi 1 and Diwali is Katak masya. The adhik
   month sits whole between the dark and bright halves of the regular month.
7. **Bikrami solar months (Sangrand)**: the month starts on the sunrise-to-sunrise day in which the Sun enters the
   sign. (This rule reproduces all twelve 2026 SGPC Sangrands, including 12 Feb and 14 Mar, when the Sun enters the
   sign before sunrise of the next day.)
8. **Bandi Chhor Divas** is the evening of Diwali: the first day of Katak whose sunset falls in Masya.
9. **Nanakshahi (2003)** months are fixed: Chet 14 Mar, Vaisakh 14 Apr, Jeth 15 May, Harh 15 Jun, Sawan 16 Jul,
   Bhadon 16 Aug, Assu 15 Sep, Katak 15 Oct, Maghar 14 Nov, Poh 14 Dec, Magh 13 Jan, Phagun 12 Feb.

The dates are stored as plain `YYYY-MM-DD` India dates, and the app shows them as that calendar day wherever the phone
is (the diaspora keeps Gurpurabs on the same date). Reminders use the phone's own time zone.

Limits: the formulas are good for roughly 1950 to 2100. Results near a boundary (a tithi or sankranti within half an
hour of sunrise) can differ from calendars made for another place or with other software; those rows are marked
`needs review`.

## Adding a year

```
npm run calendar:generate -- 2028     # adds or refreshes the 2028 rows in src/data/seed/events.json
npm run seed:calendar                 # adds them to a running server's dashboard list (DATA_DIR/events.json)
```

Both are safe to run again. The generator only replaces rows with that year's ids (`c28-...`). The seed script
(`backend/calendar.js`) remembers a fingerprint of each row it wrote in `DATA_DIR/events-seed.json`, so:

- a row the owner **edited** is never overwritten, and one the owner **deleted** is never added back;
- a row nobody touched is refreshed when the seed file has a newer version;
- a day the owner already added by hand (same date and title) is not added twice;
- the three placeholder rows of the first release (`e1` to `e3`) are removed only if they are exactly as shipped.

Then run `npm run test:calendar` and update the 2026 checks in `src/calendar/astro.test.mjs` if you want to add the
new year's published dates as checks. Before a year is shown to people, have a granthi look at its `needs review` rows.

## How it reaches the app

There are now too many rows for `/api/content` (it has a 150 KB budget), so like Baby names the calendar has its own
endpoint: `GET /api/events` (gzip and ETag). The app asks for it again whenever the content version changes, keeps a
copy for offline use, and shows the bundled seed until the first answer. The dashboard reads `/api/admin/events`.

## Checked against (November 2026)

Used only to test our computation; nothing was copied:

- SGPC Nanakshahi jantri 2026 as published by punjabdata.com (daily calendar and Gurpurab list) and dekho-ji.com
  (Gurpurab, Sangrand, Puranmashi, Masya and Panchami pages).
- gurdwaras.com Gurpurab 2026 list (SGPC basis, with the 2003 alternative for Guru Ram Das Ji).
- Wikipedia, "Nanakshahi calendar", for the 2003 month starts and fixed days.
- Tribune India reports of SGPC observances (Baba Banda Singh Bahadur, Baba Deep Singh Ji).

Results: our code reproduces every 2026 SGPC Sangrand (12), Puranmashi (13), Masya (12) and Panchami (12), the
published early-2027 Sangrand, Puranmashi and Masya days, and all 31 SGPC Gurpurab dates we show as "other date"
(tests in `src/calendar/astro.test.mjs`). Known disagreements between the sources: Guru Hargobind Sahib Ji's Gurgaddi
2026 (10 May or 8 June), Maghi 2026 (13 or 14 January), and dekho-ji's 1 March 2027 for Guru Har Rai Sahib Ji's
Prakash Purab, where our lunar rule gives 19 February 2027.

## Still to do (owner)

- A granthi to confirm the `needs review` rows, and the Gurmukhi titles to be read by a Punjabi speaker.
- Bhagat jayantis of other Bhagats in Guru Granth Sahib (Ramanand, Pipa, Sain, Trilochan, Beni, Sheikh Farid and
  others): left out until a reliable date rule is confirmed.
- Switch `feat_calendar` on once the owner is happy with the dates.
