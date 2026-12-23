# Calendar and reminders: what needs a person (calendar audit, December 2026)

Nothing here was guessed or changed. Every date in this file comes from the code or the seed as it is
(`src/data/seed/events.json`, `scripts/calendar/rules.mjs`, `scripts/calendar/jantri.mjs`, `src/calendar/nanakshahi.ts`).
The full audit is in docs/CALENDAR-AUDIT.md.

## 1. Who should check what

| Check | Who |
|---|---|
| Sections 2, 3 and 4: the dates and the rules that make them | The owner with a granthi, and the printed SGPC jantri for 2026 and 2027 |
| Section 5: the historical years in the event notes and the Guru pages | The owner, or someone who knows Sikh history well |
| Section 6: reminders on real phones | The owner with one Android phone (13 or later) and one iPhone |

## 2. Calendar rows with no published source (121 of 184)

The app works out every day itself (src/calendar/astro.ts, scripts/calendar/rules.mjs). A row is backed by a source only
when the published SGPC jantri days typed into `scripts/calendar/jantri.mjs` give that same day; those 63 rows are
`checked: yes`. The 121 rows below are not. The app already shows them as "Date to be verified", or as "Day to be
confirmed with your Gurdwara" for the 70 marked `needs review`. None of them is shown on Home (Home shows checked rows
only).

To confirm a row: compare its date with the printed jantri. If it is right, set `checked` to `yes` (and `review` to
`checked`) in the dashboard. If it is wrong, do not type a new date into the generator. Add the jantri day to
`scripts/calendar/jantri.mjs` and run the tests, which will show which rule gives the wrong day (docs/CALENDAR.md,
"Adding a year").

"SGPC (Bikrami) day by our code" is the other date the row's note gives. Our code also works that date out; except for
the 2026 days in `SGPC_DAYS`, no published calendar backs it.

| Date shown | Row id | Title | Rule that sets the date | Why it is not backed |
|---|---|---|---|---|
| 2026-01-05 | c26-g10-prakash | Prakash Purab: Guru Gobind Singh Ji | 23 Poh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sat, 27 Dec 2025 |
| 2026-01-13 | c26-maghi | Maghi: Chali Mukte | 1 Magh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 14 Jan 2026 |
| 2026-01-31 | c26-g7-prakash | Prakash Purab: Guru Har Rai Sahib Ji | 19 Magh of the Nanakshahi (2003) calendar | our code gives the same SGPC day; no published jantri day on file for this row |
| 2026-03-14 | c26-g7-gurgaddi | Gurgaddi: Guru Har Rai Sahib Ji | 1 Chet of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 17 Mar 2026 |
| 2026-03-19 | c26-g6-jotijot | Jyoti Jot: Guru Hargobind Sahib Ji | 6 Chet of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Mon, 23 Mar 2026 |
| 2026-03-19 | c26-masya-01 | Masya of Chet (lunar month) | Masya of Chet (lunar month) (computed, sunrise in Amritsar) | needs review: The tithi changes close to sunrise, so some calendars may show the day next to it. |
| 2026-04-14 | c26-vaisakhi | Vaisakhi: Khalsa Sajna Divas | 1 Vaisakh of the Nanakshahi (2003) calendar | our code gives the same SGPC day; no published jantri day on file for this row |
| 2026-04-16 | c26-g2-jotijot | Jyoti Jot: Guru Angad Dev Ji | 3 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 22 Mar 2026 |
| 2026-04-16 | c26-g3-gurgaddi | Gurgaddi: Guru Amar Das Ji | 3 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 19 Mar 2026 |
| 2026-04-16 | c26-g8-jotijot | Jyoti Jot: Guru Har Krishan Sahib Ji | 3 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 1 Apr 2026 |
| 2026-04-16 | c26-g9-gurgaddi | Gurgaddi: Guru Tegh Bahadur Sahib Ji | 3 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 1 Apr 2026 |
| 2026-04-18 | c26-g2-prakash | Prakash Purab: Guru Angad Dev Ji | 5 Vaisakh of the Nanakshahi (2003) calendar | our code gives the same SGPC day; no published jantri day on file for this row |
| 2026-04-18 | c26-g9-prakash | Prakash Purab: Guru Tegh Bahadur Sahib Ji | 5 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 7 Apr 2026 |
| 2026-05-02 | c26-g5-prakash | Prakash Purab: Guru Arjan Dev Ji | 19 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 9 Apr 2026 |
| 2026-05-16 | c26-masya-03 | Masya of Jeth (lunar month) | Masya of Jeth (lunar month) (computed, sunrise in Amritsar) | needs review: The tithi changes close to sunrise, so some calendars may show the day next to it. |
| 2026-05-23 | c26-g3-prakash | Prakash Purab: Guru Amar Das Ji | 9 Jeth of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 30 Apr 2026 |
| 2026-06-11 | c26-g6-gurgaddi | Gurgaddi: Guru Hargobind Sahib Ji | 28 Jeth of the Nanakshahi (2003) calendar | needs review: Published calendars for 2026 put this day both in the regular and in the extra (adhik) month of Jeth.; SGPC (Bikrami) day by our code: Sun, 10 May 2026 |
| 2026-06-16 | c26-g5-shaheedi | Shaheedi: Guru Arjan Dev Ji | 2 Harh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 18 Jun 2026 |
| 2026-06-25 | c26-banda-singh | Shaheedi: Baba Banda Singh Bahadur | 11 Harh of the Bikrami solar month (computed) | needs review: Kept on 11 Harh of the Bikrami solar month, as the SGPC observed it in 2024; we found no 2003 Nanakshahi date for it. |
| 2026-07-05 | c26-g6-prakash | Prakash Purab: Guru Hargobind Sahib Ji | 21 Harh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 30 Jun 2026 |
| 2026-07-23 | c26-g8-prakash | Prakash Purab: Guru Har Krishan Sahib Ji | 8 Sawan of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Fri, 7 Aug 2026 |
| 2026-09-01 | c26-granth-prakash | First Prakash: Guru Granth Sahib Ji | 17 Bhadon of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sat, 12 Sept 2026 |
| 2026-09-16 | c26-g3-jotijot | Jyoti Jot: Guru Amar Das Ji | 2 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sat, 26 Sept 2026 |
| 2026-09-16 | c26-g4-gurgaddi | Gurgaddi: Guru Ram Das Ji | 2 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 24 Sept 2026 |
| 2026-09-16 | c26-g4-jotijot | Jyoti Jot: Guru Ram Das Ji | 2 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Mon, 14 Sept 2026 |
| 2026-09-16 | c26-g5-gurgaddi | Gurgaddi: Guru Arjan Dev Ji | 2 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 13 Sept 2026 |
| 2026-09-18 | c26-g2-gurgaddi | Gurgaddi: Guru Angad Dev Ji | 4 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 1 Oct 2026 |
| 2026-09-22 | c26-g1-jotijot | Jyoti Jot: Guru Nanak Dev Ji | 8 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Mon, 5 Oct 2026 |
| 2026-10-09 | c26-g4-prakash | Prakash Purab: Guru Ram Das Ji | 25 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 27 Oct 2026 |
| 2026-10-20 | c26-g7-jotijot | Jyoti Jot: Guru Har Rai Sahib Ji | 6 Katak of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 3 Nov 2026 |
| 2026-10-20 | c26-g8-gurgaddi | Gurgaddi: Guru Har Krishan Sahib Ji | 6 Katak of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 3 Nov 2026 |
| 2026-10-20 | c26-granth-gurgaddi | Gurta Gaddi: Guru Granth Sahib Ji | 6 Katak of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 11 Nov 2026 |
| 2026-10-21 | c26-g10-jotijot | Jyoti Jot: Guru Gobind Singh Ji | 7 Katak of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sat, 14 Nov 2026 |
| 2026-11-13 | c26-baba-deep-singh | Shaheedi: Baba Deep Singh Ji | the historical date | needs review: This is the historical date (13 November 1757). We found no 2003 Nanakshahi date for it, and the SGPC marks it on a day that moves each year (15 November in 2026). |
| 2026-11-20 | c26-bhagat-namdev | Bhagat Namdev Ji Jayanti | Katak Sudi 11 (computed) | needs review: The moment that sets this day is close to sunrise, so some calendars may show the day next to it. |
| 2026-11-24 | c26-g10-gurgaddi | Gurgaddi: Guru Gobind Singh Ji | 11 Maghar of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sat, 12 Dec 2026 |
| 2026-11-24 | c26-g9-shaheedi | Shaheedi: Guru Tegh Bahadur Sahib Ji | 11 Maghar of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Mon, 14 Dec 2026 |
| 2026-12-21 | c26-vade-sahibzade | Shaheedi: Vade Sahibzade | 8 Poh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 23 Dec 2026 |
| 2026-12-26 | c26-chhote-sahibzade | Shaheedi: Chhote Sahibzade and Mata Gujri Ji | 13 Poh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Mon, 28 Dec 2026 |
| 2027-01-05 | c27-g10-prakash | Prakash Purab: Guru Gobind Singh Ji | 23 Poh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Fri, 15 Jan 2027 |
| 2027-01-13 | c27-maghi | Maghi: Chali Mukte | 1 Magh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 14 Jan 2027 |
| 2027-01-13 | c27-panch-10 | Panchami of Poh (lunar month) | Panchami of Poh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-01-31 | c27-g7-prakash | Prakash Purab: Guru Har Rai Sahib Ji | 19 Magh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Fri, 19 Feb 2027 |
| 2027-02-11 | c27-panch-11 | Panchami of Magh (lunar month) | Panchami of Magh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-02-20 | c27-bhagat-ravidas | Bhagat Ravidas Ji Jayanti | Puranmashi of Magh (computed) | no published jantri day on file for this row |
| 2027-03-13 | c27-panch-12 | Panchami of Phagun (lunar month) | Panchami of Phagun (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-03-14 | c27-g7-gurgaddi | Gurgaddi: Guru Har Rai Sahib Ji | 1 Chet of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 4 Apr 2027 |
| 2027-03-19 | c27-g6-jotijot | Jyoti Jot: Guru Hargobind Sahib Ji | 6 Chet of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 11 Apr 2027 |
| 2027-03-22 | c27-puran-12 | Puranmashi of Phagun (lunar month) | Puranmashi of Phagun (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-03-23 | c27-hola-mohalla | Hola Mohalla | Chet Vadi 1 (computed) | no published jantri day on file for this row |
| 2027-04-06 | c27-masya-01 | Masya of Chet (lunar month) | Masya of Chet (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-04-11 | c27-panch-01 | Panchami of Chet (lunar month) | Panchami of Chet (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-04-14 | c27-vaisakhi | Vaisakhi: Khalsa Sajna Divas | 1 Vaisakh of the Nanakshahi (2003) calendar | our code gives the same SGPC day; no published jantri day on file for this row |
| 2027-04-14 | c27-sangrand-02 | Sangrand of Vaisakh (Nanakshahi) | 1 Vaisakh of the Nanakshahi (2003) calendar | our code gives the same SGPC day; no published jantri day on file for this row |
| 2027-04-16 | c27-g2-jotijot | Jyoti Jot: Guru Angad Dev Ji | 3 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sat, 10 Apr 2027 |
| 2027-04-16 | c27-g3-gurgaddi | Gurgaddi: Guru Amar Das Ji | 3 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 7 Apr 2027 |
| 2027-04-16 | c27-g8-jotijot | Jyoti Jot: Guru Har Krishan Sahib Ji | 3 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Mon, 19 Apr 2027 |
| 2027-04-16 | c27-g9-gurgaddi | Gurgaddi: Guru Tegh Bahadur Sahib Ji | 3 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Mon, 19 Apr 2027 |
| 2027-04-18 | c27-g2-prakash | Prakash Purab: Guru Angad Dev Ji | 5 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Fri, 7 May 2027 |
| 2027-04-18 | c27-g9-prakash | Prakash Purab: Guru Tegh Bahadur Sahib Ji | 5 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 25 Apr 2027 |
| 2027-04-20 | c27-puran-01 | Puranmashi of Chet (lunar month) | Puranmashi of Chet (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-05-02 | c27-g5-prakash | Prakash Purab: Guru Arjan Dev Ji | 19 Vaisakh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 28 Apr 2027 |
| 2027-05-06 | c27-masya-02 | Masya of Vaisakh (lunar month) | Masya of Vaisakh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-05-10 | c27-bhagat-dhanna | Bhagat Dhanna Ji Jayanti | Vaisakh Sudi 5 (computed) | no published jantri day on file for this row |
| 2027-05-10 | c27-panch-02 | Panchami of Vaisakh (lunar month) | Panchami of Vaisakh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-05-15 | c27-sangrand-03 | Sangrand of Jeth (Nanakshahi) | 1 Jeth of the Nanakshahi (2003) calendar | our code gives the same SGPC day; no published jantri day on file for this row |
| 2027-05-20 | c27-puran-02 | Puranmashi of Vaisakh (lunar month) | Puranmashi of Vaisakh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-05-23 | c27-g3-prakash | Prakash Purab: Guru Amar Das Ji | 9 Jeth of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 19 May 2027 |
| 2027-06-04 | c27-masya-03 | Masya of Jeth (lunar month) | Masya of Jeth (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-06-09 | c27-panch-03 | Panchami of Jeth (lunar month) | Panchami of Jeth (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-06-11 | c27-g6-gurgaddi | Gurgaddi: Guru Hargobind Sahib Ji | 28 Jeth of the Nanakshahi (2003) calendar | needs review: Published calendars for 2026 put this day both in the regular and in the extra (adhik) month of Jeth.; SGPC (Bikrami) day by our code: Sat, 29 May 2027 |
| 2027-06-15 | c27-sangrand-04 | Sangrand of Harh (Nanakshahi) | 1 Harh of the Nanakshahi (2003) calendar | our code gives the same SGPC day; no published jantri day on file for this row |
| 2027-06-16 | c27-g5-shaheedi | Shaheedi: Guru Arjan Dev Ji | 2 Harh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 8 Jun 2027 |
| 2027-06-18 | c27-bhagat-kabir | Bhagat Kabir Ji Jayanti | Puranmashi of Jeth (computed) | no published jantri day on file for this row |
| 2027-06-18 | c27-puran-03 | Puranmashi of Jeth (lunar month) | Puranmashi of Jeth (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-06-25 | c27-banda-singh | Shaheedi: Baba Banda Singh Bahadur | 11 Harh of the Bikrami solar month (computed) | needs review: Kept on 11 Harh of the Bikrami solar month, as the SGPC observed it in 2024; we found no 2003 Nanakshahi date for it. |
| 2027-07-04 | c27-masya-04 | Masya of Harh (lunar month) | Masya of Harh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-07-05 | c27-g6-prakash | Prakash Purab: Guru Hargobind Sahib Ji | 21 Harh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 20 Jun 2027 |
| 2027-07-08 | c27-panch-04 | Panchami of Harh (lunar month) | Panchami of Harh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-07-16 | c27-sangrand-05 | Sangrand of Sawan (Nanakshahi) | 1 Sawan of the Nanakshahi (2003) calendar | SGPC (Bikrami) day by our code: Sat, 17 Jul 2027; no published jantri day on file for this row |
| 2027-07-18 | c27-puran-04 | Puranmashi of Harh (lunar month) | Puranmashi of Harh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-07-23 | c27-g8-prakash | Prakash Purab: Guru Har Krishan Sahib Ji | 8 Sawan of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 28 Jul 2027 |
| 2027-08-02 | c27-masya-05 | Masya of Sawan (lunar month) | Masya of Sawan (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-08-06 | c27-panch-05 | Panchami of Sawan (lunar month) | Panchami of Sawan (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-08-16 | c27-sangrand-06 | Sangrand of Bhadon (Nanakshahi) | 1 Bhadon of the Nanakshahi (2003) calendar | SGPC (Bikrami) day by our code: Tue, 17 Aug 2027; no published jantri day on file for this row |
| 2027-08-17 | c27-puran-05 | Puranmashi of Sawan (lunar month) | Puranmashi of Sawan (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-08-31 | c27-masya-06 | Masya of Bhadon (lunar month) | Masya of Bhadon (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-09-01 | c27-granth-prakash | First Prakash: Guru Granth Sahib Ji | 17 Bhadon of the Nanakshahi (2003) calendar | our code gives the same SGPC day; no published jantri day on file for this row |
| 2027-09-05 | c27-panch-06 | Panchami of Bhadon (lunar month) | Panchami of Bhadon (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-09-15 | c27-sangrand-07 | Sangrand of Assu (Nanakshahi) | 1 Assu of the Nanakshahi (2003) calendar | SGPC (Bikrami) day by our code: Fri, 17 Sept 2027; no published jantri day on file for this row |
| 2027-09-15 | c27-puran-06 | Puranmashi of Bhadon (lunar month) | Puranmashi of Bhadon (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-09-16 | c27-g3-jotijot | Jyoti Jot: Guru Amar Das Ji | 2 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 15 Sept 2027 |
| 2027-09-16 | c27-g4-gurgaddi | Gurgaddi: Guru Ram Das Ji | 2 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Mon, 13 Sept 2027 |
| 2027-09-16 | c27-g4-jotijot | Jyoti Jot: Guru Ram Das Ji | 2 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Fri, 3 Sept 2027 |
| 2027-09-16 | c27-g5-gurgaddi | Gurgaddi: Guru Arjan Dev Ji | 2 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 2 Sept 2027 |
| 2027-09-18 | c27-g2-gurgaddi | Gurgaddi: Guru Angad Dev Ji | 4 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 21 Sept 2027 |
| 2027-09-22 | c27-g1-jotijot | Jyoti Jot: Guru Nanak Dev Ji | 8 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sat, 25 Sept 2027 |
| 2027-09-30 | c27-masya-07 | Masya of Assu (lunar month) | Masya of Assu (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-10-04 | c27-panch-07 | Panchami of Assu (lunar month) | Panchami of Assu (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-10-09 | c27-g4-prakash | Prakash Purab: Guru Ram Das Ji | 25 Assu of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 17 Oct 2027 |
| 2027-10-15 | c27-sangrand-08 | Sangrand of Katak (Nanakshahi) | 1 Katak of the Nanakshahi (2003) calendar | SGPC (Bikrami) day by our code: Sun, 17 Oct 2027; no published jantri day on file for this row |
| 2027-10-15 | c27-puran-07 | Puranmashi of Assu (lunar month) | Puranmashi of Assu (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-10-20 | c27-g7-jotijot | Jyoti Jot: Guru Har Rai Sahib Ji | 6 Katak of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 24 Oct 2027 |
| 2027-10-20 | c27-g8-gurgaddi | Gurgaddi: Guru Har Krishan Sahib Ji | 6 Katak of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 24 Oct 2027 |
| 2027-10-20 | c27-granth-gurgaddi | Gurta Gaddi: Guru Granth Sahib Ji | 6 Katak of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Sun, 31 Oct 2027 |
| 2027-10-21 | c27-g10-jotijot | Jyoti Jot: Guru Gobind Singh Ji | 7 Katak of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 3 Nov 2027 |
| 2027-10-29 | c27-masya-08 | Masya of Katak (lunar month) | Masya of Katak (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-11-03 | c27-panch-08 | Panchami of Katak (lunar month) | Panchami of Katak (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-11-10 | c27-bhagat-namdev | Bhagat Namdev Ji Jayanti | Katak Sudi 11 (computed) | no published jantri day on file for this row |
| 2027-11-13 | c27-baba-deep-singh | Shaheedi: Baba Deep Singh Ji | the historical date | needs review: This is the historical date (13 November 1757). We found no 2003 Nanakshahi date for it, and the SGPC marks it on a day that moves each year (15 November in 2026). |
| 2027-11-14 | c27-sangrand-09 | Sangrand of Maghar (Nanakshahi) | 1 Maghar of the Nanakshahi (2003) calendar | SGPC (Bikrami) day by our code: Tue, 16 Nov 2027; no published jantri day on file for this row |
| 2027-11-14 | c27-puran-08 | Puranmashi of Katak (lunar month) | Puranmashi of Katak (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-11-24 | c27-g10-gurgaddi | Gurgaddi: Guru Gobind Singh Ji | 11 Maghar of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Wed, 1 Dec 2027 |
| 2027-11-24 | c27-g9-shaheedi | Shaheedi: Guru Tegh Bahadur Sahib Ji | 11 Maghar of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Fri, 3 Dec 2027 |
| 2027-11-28 | c27-masya-09 | Masya of Maghar (lunar month) | Masya of Maghar (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-12-03 | c27-panch-09 | Panchami of Maghar (lunar month) | Panchami of Maghar (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-12-13 | c27-puran-09 | Puranmashi of Maghar (lunar month) | Puranmashi of Maghar (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |
| 2027-12-14 | c27-sangrand-10 | Sangrand of Poh (Nanakshahi) | 1 Poh of the Nanakshahi (2003) calendar | SGPC (Bikrami) day by our code: Thu, 16 Dec 2027; no published jantri day on file for this row |
| 2027-12-21 | c27-vade-sahibzade | Shaheedi: Vade Sahibzade | 8 Poh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Thu, 23 Dec 2027 |
| 2027-12-26 | c27-chhote-sahibzade | Shaheedi: Chhote Sahibzade and Mata Gujri Ji | 13 Poh of the Nanakshahi (2003) calendar | needs review: The calendars differ on this day.; SGPC (Bikrami) day by our code: Tue, 28 Dec 2027 |
| 2027-12-27 | c27-masya-10-2 | Masya of Poh (lunar month) | Masya of Poh (lunar month) (computed, sunrise in Amritsar) | no published jantri day on file for this row |

## 3. The 63 checked rows, and what "checked" means

- `scripts/calendar/jantri.mjs` was typed from web pages (punjabdata.com and dekho-ji.com, read in November 2026), not
  from the printed SGPC jantri. Please compare its lists once with the printed 2026 jantri: `MONTHLY` (Sangrand,
  Puranmashi, Masya, Panchami), `LUNAR_DAYS` (9 days) and `SGPC_DAYS` (31 days). If a list is wrong, every row it
  "checks" is wrong too.
- **Sangrand rows (15 checked).** A Sangrand row is `checked: yes` when the jantri's *Bikrami* Sangrand matches the
  "other date" in its note. The date the row shows is the *Nanakshahi (2003)* month start, which no jantri list checks.
  Example: `c26-sangrand-10` shows 14 Dec 2026 ("Sangrand of Poh (Nanakshahi)"); the jantri's 16 Dec 2026 confirms only
  its other date. Home's Next up can show such a row. Decide if that is what "checked" should mean for Sangrand. If
  not, the change is one line in `scripts/calendar/rules.mjs` (the `checked` of the Sangrand loop), then
  `npm run calendar:generate -- 2026 2027`.
- The jantri lists cover all of 2026 but only the first two or three months of 2027 (`WHOLE_YEARS = [2026]`). From
  about March 2027 almost nothing is checked, so Home's Next up is mostly empty until the 2027 jantri days are added.

## 4. Fixed rules with no source of their own

These numbers set dates directly. docs/CALENDAR.md names Wikipedia's "Nanakshahi calendar" page as the general source
for the 2003 calendar, but no row cites a source for its own day. Please check each against the 2003 Nanakshahi
calendar as published.

**Nanakshahi (2003) month starts** (`src/calendar/nanakshahi.ts` STARTS; the same table is in `src/calendar/astro.ts`
and the tests): Chet 14 Mar, Vaisakh 14 Apr, Jeth 15 May, Harh 15 Jun, Sawan 16 Jul, Bhadon 16 Aug, Assu 15 Sep, Katak
15 Oct, Maghar 14 Nov, Poh 14 Dec, Magh 13 Jan, Phagun 12 Feb (Phagun has 30 days, 31 in a leap year).

**Fixed Nanakshahi days** (`scripts/calendar/rules.mjs`, `ns(month, day)`):

| Day | Rows |
|---|---|
| 1 Chet | Gurgaddi: Guru Har Rai Sahib Ji |
| 6 Chet | Jyoti Jot: Guru Hargobind Sahib Ji |
| 1 Vaisakh | Vaisakhi: Khalsa Sajna Divas |
| 3 Vaisakh | Jyoti Jot: Guru Angad Dev Ji; Gurgaddi: Guru Amar Das Ji; Jyoti Jot: Guru Har Krishan Sahib Ji; Gurgaddi: Guru Tegh Bahadur Sahib Ji |
| 5 Vaisakh | Prakash Purab: Guru Angad Dev Ji; Prakash Purab: Guru Tegh Bahadur Sahib Ji |
| 19 Vaisakh | Prakash Purab: Guru Arjan Dev Ji |
| 9 Jeth | Prakash Purab: Guru Amar Das Ji |
| 28 Jeth | Gurgaddi: Guru Hargobind Sahib Ji (already marked for review) |
| 2 Harh | Shaheedi: Guru Arjan Dev Ji |
| 21 Harh | Prakash Purab: Guru Hargobind Sahib Ji |
| 8 Sawan | Prakash Purab: Guru Har Krishan Sahib Ji |
| 17 Bhadon | First Prakash: Guru Granth Sahib Ji |
| 2 Assu | Jyoti Jot: Guru Amar Das Ji; Gurgaddi: Guru Ram Das Ji; Jyoti Jot: Guru Ram Das Ji; Gurgaddi: Guru Arjan Dev Ji |
| 4 Assu | Gurgaddi: Guru Angad Dev Ji |
| 8 Assu | Jyoti Jot: Guru Nanak Dev Ji |
| 25 Assu | Prakash Purab: Guru Ram Das Ji |
| 6 Katak | Jyoti Jot: Guru Har Rai Sahib Ji; Gurgaddi: Guru Har Krishan Sahib Ji; Gurta Gaddi: Guru Granth Sahib Ji |
| 7 Katak | Jyoti Jot: Guru Gobind Singh Ji |
| 11 Maghar | Gurgaddi: Guru Gobind Singh Ji; Shaheedi: Guru Tegh Bahadur Sahib Ji |
| 8 Poh | Shaheedi: Vade Sahibzade |
| 13 Poh | Shaheedi: Chhote Sahibzade and Mata Gujri Ji |
| 23 Poh | Prakash Purab: Guru Gobind Singh Ji |
| 19 Magh | Prakash Purab: Guru Har Rai Sahib Ji |
| 1 Magh | Maghi: Chali Mukte |

**Lunar and other rules** (`scripts/calendar/rules.mjs`). The 2026 jantri confirms the rules marked "2026 checked";
please confirm that the others are the right tithi:

| Rule | Row | |
|---|---|---|
| Katak Sudi 15 (Puranmashi) | Prakash Purab: Guru Nanak Dev Ji | 2026 and 2027 checked |
| Masya of Katak, evening (Diwali) | Bandi Chhor Divas | 2026 and 2027 checked |
| Chet Vadi 1 | Hola Mohalla | 2026 checked |
| Magh Sudi 15 | Bhagat Ravidas Ji Jayanti | 2026 checked |
| Vaisakh Sudi 5 | Bhagat Dhanna Ji Jayanti | 2026 checked |
| Jeth Sudi 15 | Bhagat Kabir Ji Jayanti | 2026 checked |
| Katak Sudi 11 | Bhagat Namdev Ji Jayanti | 2026 day matches the jantri, but the row is a close call and stays marked for review |
| 11 Harh, Bikrami solar | Shaheedi: Baba Banda Singh Bahadur | No source in the code. The rule text says "as the SGPC observed it in 2024" |
| 13 November (common calendar) | Shaheedi: Baba Deep Singh Ji | No source in the code for 13 November 1757, or for "the SGPC marks it ... 15 November in 2026" in the note |

**The SGPC tithi given as each Gurpurab's other date** (`alt:` in `scripts/calendar/rules.mjs`, for example Prakash
Purab of Guru Angad Dev Ji = Vaisakh Sudi 1). The 2026 jantri confirms them (31 days in `SGPC_DAYS`), except these
four, which give the same day as the Nanakshahi date in 2026 and so were never compared: Prakash Purab of Guru Angad Dev
Ji (Vaisakh Sudi 1), Prakash Purab of Guru Har Rai Sahib Ji (Magh Sudi 13), Vaisakhi (1 Vaisakh, Bikrami solar), and
the 2026 row of Prakash Purab of Guru Gobind Singh Ji (Poh Sudi 7, other date 27 Dec 2025). No 2027 other date is
checked except `c27-g10-prakash` (15 Jan 2027).

Known differences between published calendars (docs/CALENDAR.md): Gurgaddi of Guru Hargobind Sahib Ji 2026 (10 May or
8 June), Maghi 2026 (13 or 14 January), and Guru Har Rai Sahib Ji's Prakash Purab 2027 (dekho-ji gives 1 March 2027;
our rule gives 19 February 2027).

## 5. Historical years and dates written in text

None of these sets a calendar day, but no source in the code backs them.

- **Event notes** (`about:` in `scripts/calendar/rules.mjs`, shown on each event's sheet): 1469, 1504, 1479, 1534, 1563,
  1595, 1630, 1656, 1621, 1666 (births); 1539, 1552, 1574, 1581, 1644, 1661, 1664, 1708 (Jyoti Jot); 1539, 1552, 1574,
  1581, 1606, 1644, 1661, 1664, 1675, 1708 (Gurgaddi and Gurta Gaddi); 1604 (first Prakash); 1699 (Khalsa), 1701 (Hola
  Mohalla), 1705 (Chali Mukte), 1606 and 1675 (Shaheedi of the Gurus), 1704 (Sahibzade), 1757 (Baba Deep Singh Ji),
  1716 (Baba Banda Singh Bahadur); and the ages: Guru Har Krishan Sahib Ji Guru at five, Guru Hargobind Sahib Ji at
  eleven, Guru Gobind Singh Ji at nine, Sahibzade aged 17 and 13, and 9 and 7.
- **Guru pages** (`src/data/seed/gurus.json`, another area; listed here because they are dates): born 31 March 1504
  (g2), 5 May 1479 (g3), 24 September 1534 (g4), 15 April 1563 (g5), 1 April 1621 "approx." (g9); April 1469, June
  1595, 1630, July 1656 and December 1666, all "approx."; and the Gurgaddi years. These are common-era (Julian) dates
  and do not match the Nanakshahi days above. That is expected, but the page should not suggest they are the Gurpurab
  dates.

## 6. Reminders: checks on a real phone

The logic is tested in Node (`npm run test:reminders`). These need a phone:

1. **Android 13+, permission refused, then allowed in Settings.** Add a calendar reminder and refuse notifications. Open
   Settings, allow notifications for Sangat Saathi and switch back to the app without closing it. Expected: the
   reminder is scheduled (this audit added that). Check with a reminder a few minutes ahead.
2. **Time zone change with the app in the background.** Make a reminder for 08:00 tomorrow. Change the phone's time
   zone (or fly), then bring the app to the front. Expected: it arrives at 08:00 in the new zone. Please also check on
   both platforms whether the JavaScript engine (Hermes) sees the new zone without a restart. If it does not, the
   reschedule only happens at the next full start.
3. **Daily Hukamnama, Amrit Vela and Nitnem reminders after a time zone change.** These use the system's daily trigger.
   Check that 06:00 stays 06:00 local time in the new zone on Android and on iPhone.
4. **On time on Android.** `SCHEDULE_EXACT_ALARM` is in app.json. Check that a calendar reminder arrives at its minute
   with the phone idle and the screen off (Doze), and after a restart of the phone.
5. **iPhone limit of 64 waiting notifications.** Each calendar reminder schedules its next 3 times, so 50 reminders want
   150, plus the daily ones. iOS keeps the 64 soonest and drops the rest until the app schedules them again at the next
   start. Check with about 25 yearly reminders that the soonest still arrive.
6. **Permission check failing at start.** `src/notifications.ts` `applyReminders` switches the three daily reminders off
   (and saves them off) whenever permission is not granted at app start, including when the check itself fails. Decide
   if that is wanted. It is not changed here because the Settings screen relies on it.
