# Calendar and reminders audit (December 2026)

Scope: date computation, India time against the phone's time zone, month and year boundaries, calendar and daily
reminder scheduling, refused notification permission, and what happens once a reminder's time has passed. No Gurpurab or
Sangrand date was added or changed. Every date the code gives without a published source is listed for the owner in
docs/NEEDS-HUMAN-calendar.md (121 of the 184 calendar rows, the fixed rules behind them, and the historical years in the
event notes).

Files read: `src/calendar/` (logic, astro, nanakshahi, remind, remindStore, ReminderEngine, RemindersPanel, hooks,
EventDetail), `src/notifications.ts`, `src/review/sangrand.ts`, `src/home/NextUp.tsx`, `app/calendar.tsx`,
`app/sangrand.tsx`, `app/hukamnama.tsx` (Sangrand card), `backend/remindpush.js`, `scripts/calendar/rules.mjs` and
`jantri.mjs`, `src/data/seed/events.json`.

## Bugs fixed (each with a test)

| # | Bug | What went wrong | Fix | Test |
|---|---|---|---|---|
| 1 | A reminder made from a one-off calendar row lost the row's year | Every generated row is for one year (`c26-...`, `c27-...`). "Remind me" filled the editor with `MM-DD` only, and `build()` then took "the next time this day comes round". On 22 Dec 2026 a reminder for a row dated 25 Dec 2027 was saved for 2026 and fired on 24 Dec 2026, a year early. A 2026 row already past was moved to the same day of 2027, where there is no such row. The one-time move from the old switch (`migrateOld`) had the same fault. The next app start partly repaired it (`refresh`), but only after the wrong notification was scheduled. | `draftForEvent` gives `YYYY-MM-DD` for a one-off row; `migrateOld` uses it. A past row is now refused ("That time has already passed"). | `src/calendar/remind.test.mjs` (one-off in a later year; a past one-off; repeating events still yearly; 1 January a day before fires 31 December), `remindStore.test.mjs` (migration keeps the year) |
| 2 | Allowing notifications in the phone's Settings, or moving to another time zone, did nothing until a full restart | Phone reminders are scheduled for fixed moments, worked out in the zone the phone had then, and only when the app starts or a reminder changes. Someone who refused notifications, then allowed them in Settings and switched back, got no reminders until the app was killed and opened again. After a flight, reminders came at the old zone's time. | `rescheduleIfChanged` (remindStore) runs when the app comes back to the front (`ReminderEngine`, AppState `active`). It reschedules everything only when `scheduleKey` (the zone name, its winter and summer offsets, and the permission) changed. Daylight saving alone does not change the key, because the scheduled moments already allow for it. | `remind.test.mjs` (key ignores the season, follows zone and permission), `remindStore.test.mjs` (no change: nothing redone; refused: nothing scheduled; allowed again: every reminder that is on is scheduled; web: nothing) |
| 3 | Reminders saved while notifications were refused stayed unscheduled | The message said "You can allow them when you add the next reminder", but allowing them then scheduled only that new reminder. | `saveDraft` and the test reminder call `rescheduleIfChanged` first. When the permission changed they schedule the whole list, otherwise only their own. | `remindStore.test.mjs` (the earlier reminder is scheduled once allowed; the next save schedules only its own) |
| 4 | "Today" and the countdowns stayed on yesterday after a night with the phone locked | The Calendar screen and Home's Next up card read the date only when the screen came into view. A phone locked on either screen at night still said "Tomorrow" in the morning. | `useNow` (`src/calendar/hooks.ts`) also reads the date when the app becomes active; both screens use it. | `src/calendar/logic.test.mjs` (wiring; 31 Dec 23:59 "Tomorrow", 1 Jan 00:01 "Today") |
| 5 | A one-time reminder more than 12 years ahead was refused as "already passed" | The editor accepts years up to 2200, but the firing search stopped 12 years ahead, so a 2040 date had "no next time" and got the wrong message. | A one-off looks at its own year; a yearly reminder still looks 12 years ahead. The phone scheduler uses the same `nextFires`. | `remind.test.mjs` (2040 one-off fires on its day; yearly still 13 firings in 12 years) |

Also fixed: `src/calendar/remindStore.test.mjs` used a fixed June 2026 "now". `scheduleOnce` refuses times before the
real clock, so the test would have started failing on 24 December 2026, when the real clock passed its first expected
firing. Its "now" is now next year; no assertion changed. The reminder tests (`remind.test.mjs`,
`remindStore.test.mjs`) were not part of `backend npm test`; they are now.

New test, no bug found: the Nanakshahi month starts are written twice (`src/calendar/nanakshahi.ts` for the date
line, `src/calendar/astro.ts` for the generated rows). `logic.test.mjs` now checks that both give the same Nanakshahi
day for every date from 2026 to 2028, a leap year included.

## Checked and found right

**Date computation.** Days are India Standard Time dates (fixed UTC+5:30, no daylight saving); a tithi belongs to the
day of the sunrise in Amritsar. `src/calendar/astro.test.mjs` already compares the results with the 2026 jantri lists
(12 Sangrand, 13 Puranmashi, 12 Masya, 12 Panchami, nine lunar Gurpurab, Historical and Bhagat days, 31 SGPC other
dates). The generated seed is exactly what the generator makes.

**India time and the phone's time zone.** A row's date is a plain `YYYY-MM-DD` India date, and every screen shows it as
that calendar day wherever the phone is (`new Date(y, m - 1, d)` in local time). Nothing converts it to another zone,
so a Gurpurab is never shown a day early or late abroad. That is the design in docs/CALENDAR.md ("the diaspora keeps
Gurpurabs on the same date"). Countdowns use whole local days, rounded, so a daylight-saving day still counts as one.
All calendar and reminder tests (`logic`, `astro`, `remind`, `remindStore`, `home/today`, `review/logic`) pass with the
machine set to Asia/Kolkata, America/Los_Angeles, America/St_Johns (a half-hour offset), Europe/London,
Pacific/Auckland, Pacific/Kiritimati (UTC+14) and Pacific/Pago_Pago (UTC-11).

**Month and year boundaries.** Checked by the tests: the Nanakshahi year turns on 14 March (`1 Chet 559` on
14 Mar 2027; early January is still Poh of the old year); Phagun takes the leap day (`31 Phagun 559` on 13 Mar 2028);
the month span "Phagun 558 - Chet 559"; `addMonths` across December and January; month grids of four, five and six
weeks and a leap February (test added in this audit); a
yearly 29 February reminder skips non-leap years; a day-before reminder for 1 January fires on 31 December; the web
clock's window across midnight on New Year's Eve; and a 23 Poh row that falls in January of the next Gregorian year.

**Daily reminders** (Hukamnama, Amrit Vela, Nitnem; `src/notifications.ts`). On a phone they use the system's daily
trigger at the chosen hour and minute, and are made again at every start. On the web the open page checks every 30
seconds. It looks back across midnight (`[0, -1]` days) and stays quiet for a reminder more than 10 minutes late.

**Refused permission.**
- Calendar reminders are always saved. The editor says why notifications are needed. When the person refuses, saving
  says so ("You did not allow notifications ..." or, when the system will not ask again, how to turn them on in
  Settings). Nothing is scheduled. Once notifications are allowed, everything is scheduled (bugs 2 and 3).
- The old one-switch calendar reminder (only while `feat_reminders_fix` is off) turns its switch back off and shows the
  Settings help.
- Daily reminders: if permission is missing when they are applied, all three are switched off and saved off, so the
  Settings switches show the truth. See the open point below.
- Web: a browser that has blocked notifications is reported as blocked, and the page shows reminders while it is open.

**When a reminder's time passes.**
- Phone: a notification that has shown is gone from the schedule. A yearly reminder keeps its next three firings, which
  are topped up at every start and every change, so it survives up to three years without the app being opened. A
  one-off then shows "No upcoming reminder" in the list.
- New reminders: a time already passed is refused ("That time has already passed. Choose a later date or time.").
  That includes a custom date with no year whose time today has already gone; the person can pick tomorrow or tick
  "Every year".
- Web page: a reminder that came due while the page was closed (up to 7 days) shows as a "Missed" card. With Web Push
  the server sends it on time, and drops it rather than send it more than 6 hours late. The page and the server use the
  same tag, so it never shows twice.
- The old switch: "It is too late for a reminder: there is no 8 AM the day before left for this date."

## Open points for the owner (not changed)

These are decisions or need a real phone; each is also in docs/NEEDS-HUMAN-calendar.md.

1. **Sangrand "checked".** A Sangrand row is marked checked when the jantri confirms its Bikrami other date, not the
   Nanakshahi date it shows (for example 14 Dec 2026 shown, 16 Dec 2026 checked). Home's Next up can show it.
2. **Daily reminders switched off by a failed check.** `applyReminders` at app start treats a failed permission check
   (an exception) the same as "not allowed" and saves all three daily reminders off.
3. **Sangrand card on the Hukamnama screen** uses the phone's own day (as the Calendar does), while the Hukamnama is
   the India day. For a few hours around midnight abroad (for example the evening of 13 December in Canada, already
   14 December, 1 Poh, in India), the card can name the month before the Hukamnama's. This follows the rule stated in
   `src/review/sangrand.ts`, so it is left as it is. The Sangrand screen itself (`app/sangrand.tsx`) works out its month
   once when it opens. Its header comment says "the current Bikrami month", but the code uses the Nanakshahi month,
   which the rest of the screen and docs/CALENDAR.md agree with.
4. **iPhone keeps only 64 waiting notifications.** With many yearly reminders (3 firings each), the furthest are dropped
   until the next start schedules them again.
5. **Real-phone checks:** exact timing with the screen off (Android Doze), after a restart of the phone, a time zone
   change with the app in the background (whether Hermes sees the new zone without a restart), and daily triggers after
   a zone change.

## Verification

- `npm run typecheck`: passes.
- `cd backend && npm test`: every calendar, astro, seed and reminder test in it passes. On 23 December 2026 the run
  ended in FAIL because of three files outside the calendar, none changed on this branch (`git diff efae3d3`):
  `src/affirmations/edit.test.mjs` (it reads files with `new URL(...).pathname`, which breaks on a folder name with a
  space, as in this worktree), `src/debug.test.mjs` (developer wording at `src/listen/logic.ts:25`) and
  `src/gurus/logic.test.mjs` (a pattern it expects in `app/historic-gurdwaras.tsx`). They belong to other areas and
  were left alone.
- `npm run test:reminders`: 17 logic tests and 10 store tests pass.
- The time zone matrix above was run with a throwaway script, outside the repo, that sets `TZ` for each test file.
