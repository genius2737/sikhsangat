# Handoff: calendar (`feature/calendar`)

Sikh occasions calendar managed from the admin dashboard. `feat_calendar` is still **off**; no feature switch changed.

## What is in this branch
- `backend/server.js`, events entry of `SCHEMA`:
  - `date` label explains MM-DD (every year) vs YYYY-MM-DD (that year only), and that lunar dates (most Gurpurabs) move, so they are added each year as YYYY-MM-DD. A `hint` with examples is included (see admin.html below).
  - `date.check(v)` validates both formats and real calendar dates, with per-field errors such as "Date must be MM-DD (every year, e.g. 04-14) or YYYY-MM-DD (one year, e.g. 2027-01-15)", "Month must be 01 to 12 (got 13)", "Day must be 01 to 28 for month 02 in 2027 (got 29)". Yearly `02-29` is allowed and only shows in leap years. Years 1900 to 2100.
  - New `category` select (Gurpurab, Historical, Other) and `checked` select (yes, no). `note` is now a textarea.
  - **One line outside the events entry**: `clean()` calls `f.check(v)` when a field has one (`if (f.check && v) { ... }`). Without it the server cannot validate dates. It is generic and does nothing for other collections. Functions are dropped from the `schema` JSON, so the dashboard never sees `check`.
- `backend/test.js`: 13 new assertions (schema, seed marked unverified, good and bad dates, category, update path, visible to app). All 74 pass.
- `src/data/seed/events.json`: each starter event has a category, `"checked": "no"` and a note starting "STARTER DATE: VERIFY BEFORE PUBLISHING." The app shows "Date to be verified" on every unchecked event.
- `src/calendar/logic.ts` (pure, tested by `src/calendar/logic.test.mjs`, run with `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/calendar/logic.test.mjs`): parsing and cleaning admin rows, next occurrence, countdown ("Today", "Tomorrow", "in 12 days"), month grid, category colours, reminder time.
- `src/calendar/hooks.ts`:
  - `useEvents()` cleaned events from content.
  - Reminder switches saved under AsyncStorage `sangat-saathi:calendar:reminders:v1` (a list of event ids). Uses `scheduleOnce` / `cancel` from `src/notifications.ts` with ids `calendar:<eventId>`, at 8 AM the day before. If that time has passed, a yearly event gets next year's reminder; a one-off gets none and the switch explains why.
  - `useEventReminderSync()` cancels and reschedules every switched-on reminder whenever content changes (skipped when nothing relevant changed). Deleted events are cancelled and forgotten. With `feat_calendar` off, reminders are cancelled but the switches are remembered.
- `src/calendar/EventDetail.tsx`: detail sheet (category, date, countdown, every year / one year, note, reminder switch), `CategoryDot`, `VerifyNote`, `ReminderSwitch`.
- `app/calendar.tsx`: month grid with coloured dots (up to 3 per day) and a legend, previous / next month buttons and a Today pill, tap a day with events to list them, Upcoming list (next 12) with a reminder switch per row, tap a row for the detail sheet, and a note that lunar dates change each year.
- `src/home/NextUp.tsx`: Home card with the next event and countdown, opens the calendar. Hidden when `feat_calendar` is off or nothing is upcoming. It also runs the reminder sync, because Home is always mounted.

## Wiring needed (files I may not edit)

1. **Home** `app/(tabs)/index.tsx`: show the card, for example right after the Hukamnama card:
   ```tsx
   import NextUp from '@/home/NextUp';
   ...
   <NextUp />
   ```
   Until this is done, reminders are only resynced when the Calendar screen is opened.

2. **Notification taps** `src/notifications.ts`: add `'/calendar'` to `ROUTES`:
   ```ts
   const ROUTES = ['/hukamnama', '/nitnem', '/calendar'] as const;
   ```
   then in `src/calendar/hooks.ts` pass `url: '/calendar'` to both `scheduleOnce` calls. Until then, tapping an event reminder opens Hukamnama (the helper's default).

3. **Admin field hints** `backend/admin.html`: fields can carry `hint`, but the dashboard doesn't show it yet (this also affects the existing radio/kirtan license hint). In the edit dialog, after each field, add something like:
   ```js
   ${x.hint ? `<p class="hint" id="f${n}-hint">${esc(x.hint)}</p>` : ''}
   ```
   and include `f${n}-hint` in that field's `aria-describedby`. Optional: the date column header uses the long label; a `short` label key in the schema would fix that. The server's field errors already show next to the field.

## Notes and open items
- **Starter dates are not authoritative.** A committee member should replace them, especially Gurpurabs on the lunar calendar, and set "Date checked" to yes.
- Category colours: Gurpurab `#F2B134`, Historical `#B4533C`, Other `#4F8A7B`, defined in `src/calendar/logic.ts` (not `src/ui.tsx`). Dots always appear with a text label.
- iOS allows 64 pending local notifications. This schedules one per switched-on event, and only its next occurrence.
- Notification text: "Tomorrow: <title>" / "<title> is tomorrow." (Historical and Other add "Take a moment to remember."). A Punjabi speaker may want to review it.
- Test notifications on a development or EAS build; Expo Go has limited support.
- develop contains a stray file `.txt  Measure-Object -Line` at the repo root (a PowerShell command saved as a file). Not touched here.
