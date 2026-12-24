# Points, streak and leaderboard: the formula

Switch: `feat_points` (off by default). Code: `backend/points.js` (formula), `backend/pointsapi.js` (server), `src/points/queue.ts` (phone).
Every number below is **PROPOSED** for the owner to approve. All of them live in one config the dashboard edits
(`GET|PUT /api/admin/points/config`); none is written into code outside the defaults in `backend/points.js`.

## In plain words

A person earns points for three things, plus a bonus:

1. **Paath.** Each finished paath earns `x` times the **weight of that bani**. A long bani weighs more than a short one.
2. **Naam simran.** Each finished mala (108) earns `z` points.
3. **Streak.** On every day with at least one paath or one mala, the person earns `y` times the length of their streak
   (counted up to a cap, so very long streaks do not run away).
4. **Amritvela bonus.** A paath or mala finished between 3:00 and 6:00 **in the person's own local time** earns extra:
   either a multiplier (proposed: 1.5 times) or a flat bonus (switchable, proposed 2 points). The bonus is on the paath or mala
   points, not on the streak points.

Rules that keep it fair:

- **Daily caps** (per local day): at most 3 paaths of the same bani, and 21 malas, earn points. Extra ones still count for the streak.
- **Minimum time.** A paath cannot be finished faster than a believable time for that bani (for example Japji Sahib 7 minutes,
  Sukhmani Sahib 45 minutes); a mala not faster than 2 minutes. Faster events are refused. These times are PROPOSED and not
  verified by ear.
- **One thing at a time.** An event cannot start before the person's earlier event finished.
- **Duplicates** (same event id) are ignored. Events older than 14 days or in the future are refused. Rate limits apply.
- **Streak.** A day counts if there is one paath or one mala. The streak breaks after a missed day. Optional **grace day**
  (switch `streak.graceDay`, default off): one missed day a calendar month is forgiven.
- **Time zones.** Each event carries the time zone it was done in. Its day and its Amritvela test use that zone, so travelling
  does not break a streak or give a false bonus.
- The server always works the points out itself from the events. A points number sent by the app is ignored.

## Proposed numbers

| Setting | Proposed |
|---|---|
| x (paath) | 1 |
| y (streak) | 1 |
| z (mala) | 2 |
| Streak bonus cap | 10 days (at most 10 streak points a day) |
| Amritvela | 3:00 to 6:00 local, multiplier 1.5 (or flat +2) |
| Daily cap | 3 paaths per bani, 21 malas |
| Grace day | off |
| Default weight (a bani with none) | 2 |

### Weight of each bani (PROPOSED; all 104 banis in the app have one)

| Weight | Banis (BaniDB id) |
|---|---|
| 1 | Gur Mantar 1, Shabad Hazare Dheenan 7, Kuchji 14, Suchji 15, Gunvanti 16, Chaubole 18, Aarti 22, Ardas 24, Ghorrian 40, Karhalai 41, Birharre 42, Patti Likhi 43, Patti M3 44, Rutee 45, Thitee Kabir 47, Vaar Kabir 50, Vaar Sat 51, Vanjara 52, Ogardanti 53, Savaiye M1 to M5 (81 to 85) |
| 2 | **Chaupai Sahib 9**, Akaal Ustat Chaupai 8, Laavan 11, Funhe 17, **Sohila 23**, Bhagauti 25 and 26, Barah Maha Savaiya 28, Raag Mala 38, Sadd 46, Thitee M1 48, Thitee M5 49, Sri Mukhbaak Savaiye 79 and 80, and the shorter vaars |
| 3 | Shabad Hazare 3 and 5, Tav-Prasad Savaiye 6, Barah Maha 27, Salok M9 30, Dukh Bhanjani 36, Baavan Akhri Kabir 39, and the mid-length vaars |
| 4 | **Anand Sahib 10**, **Rehras Sahib 21**, Baavan Akhri 33, Oankar 35, Salok Fareed 78, and the longer vaars (86, 87, 90, 105) |
| 5 | **Japji Sahib 2**, Chandi Di Vaar 13, Sukhmana 32, Sidh Gosht 34 |
| 6 | **Jaap Sahib 4**, Shastar Naam Mala 19, Salok Kabir 77 |
| 7 | **Sukhmani Sahib 31** |
| 8 | Chandi Charitar 12, Akaal Ustat 29 |
| 10 | the raag sections 55 to 76 |

The full table is `WEIGHT_TABLE` in `backend/points.js`; a test checks that every bani in `backend/search-banis.json` has a weight.

## Worked example

Asha has done Chaupai Sahib on 1 and 2 December. On 3 December she does:

- 4:30 am, Japji Sahib: 5 (weight) x 1 (x) = 5, in Amritvela, x 1.5 = **8** (7.5 rounds up)
- 7:00 am, Chaupai Sahib: 2 x 1 = **2** (outside Amritvela)
- 8:00 pm, two malas: 2 x 2 = **4**
- Streak: this is day 3, so 3 x 1 = **3**

Day 3 = 8 + 2 + 4 + 3 = **17 points**. Days 1 and 2 earned 3 (Chaupai 2 + streak 1) and 4 (2 + streak 2), so her total is **24**.
This example is a test (`backend/points.test.js`).

## Leaderboard and privacy

- A person is on the leaderboard **only if they opt in**, with a **nickname** (3 to 20 letters, numbers, spaces, dots, dashes; never an
  email or web address; unique). Real name, account name and email are never shown.
- They can leave at any time: their entries disappear from the board at once, and their points stay theirs.
- Boards: week (Monday 00:00 UTC), month, season (since the last reset by the owner) and all-time; optional per country (two letter code).
  Equal points share a rank.
- Included in **Download my data** (events, profile, totals) and removed by **Delete account**.
- The dashboard sees nicknames and ids only, can hide or remove a person from the board, reset a season (the season board starts again;
  nothing is deleted, all-time points stay) and export CSV. The formula, the season, Hide and Remove can be taken back under
  Changes (Hide and Remove for 24 hours). A person who changes their own profile, or deletes the account, is never put back.

## Guests

Without an account the phone keeps its own list of events (`src/points/queue.ts`, key `sangat-saathi:points:v1`) and shows guest points
using the same formula. After signing in, the app can offer to **move** them: it sends the saved events (same endpoint, same checks;
events older than 14 days are refused). Events done offline are queued and sent when the phone is online; a sent id is never sent twice.

## Screens

In the app: `/seva` (Home, More and Account lead there) and `/seva/board`. A paath is counted by the bani reader when it is read
to the end after its shortest time; a mala by the Simran counter at every 108. In the dashboard: Seva points (formula,
calculator, leaderboard). The app sends no reminders about the streak.

## Design note

Gentle streaks and points are allowed on the Seva and streak screens, Simran and Learn. A streak is shown as a lit diya,
never as a score, never with red or shaming wording, and a missed day is never punished.
(Owner, 9 December 2026; docs/DESIGN-RULES.md.)
