# Handoff: notifications (`feature/notifications`)

Local notifications only (expo-notifications 57.0.23). No push tokens, no server, no feature flag changed.

## What is in this branch
- `src/notifications.ts`
  - Daily **Hukamnama** reminder and optional **Amrit Vela** reminder (own time and custom message, max 120 characters; empty uses a default).
  - Saved prefs under AsyncStorage `sangat-saathi:reminders:v1` (`{ hukam: { enabled, hour, minute }, amrit: { enabled, hour, minute, message } }`). The first load seeds the Hukamnama values from the store (`hukamReminder`, `reminderHour`, `reminderMinute`), and Settings keeps those store keys in step.
  - Fixed identifiers (`hukam-reminder`, `amrit-vela-reminder`). Every change cancels both and schedules again, and all changes run one at a time, so there are never duplicates. `hukam-reminder` is the id the old code used, so old schedules are replaced.
  - Permission: an Android channel `reminders` is created before asking (Android 13 shows the prompt only after a channel exists; `POST_NOTIFICATIONS` is already in app.json). iOS asks for alert and sound, no badge. iOS provisional counts as allowed. If permission is missing, both reminders are switched off and saved that way, and Settings explains how to turn notifications on, with an "Open settings" button.
  - `syncRemindersOnStart()` reschedules from saved prefs and never shows a prompt.
  - `sendTestNotification()` fires one notification after 5 seconds.
  - `handleNotificationResponse(response)` opens `/hukamnama` (Amrit Vela opens `/nitnem`). It ignores other notifications and action buttons, and skips the same tap if it arrives twice on a cold start.
  - `listenForNotificationTaps()` handles the tap that launched the app and later taps. Returns an unsubscribe function.
  - Shared helpers for other branches: `scheduleOnce({ id, title, body, date, url?, ask? })` and `cancel(id)`.
- `app/settings.tsx`: only the reminder section. It has a switch, an hour and minute picker (up and down buttons, minutes in steps of 5, 44px targets, screen reader adjustable) and "Send test notification" for Hukamnama; and a switch, picker and message field for Amrit Vela. Time changes reschedule 0.6 s after the last tap, or when you leave the screen.
- `app.json`: unchanged. The `expo-notifications` plugin entry (`color: #C26A0A`) was already correct.

## Wiring needed in `app/_layout.tsx` (I may not edit it)
Three small changes:

1. Import, next to the other `@/` imports:
   ```tsx
   import { listenForNotificationTaps, syncRemindersOnStart } from '@/notifications';
   ```
   This import also registers the foreground handler, so reminders show while the app is open.

2. In `Root`, extend the existing start-up effect so reminders are rescheduled on every app start:
   ```tsx
   useEffect(() => { removeOldCache(); syncRemindersOnStart(); }, []);
   ```

3. In `Shell` (not `Root`), as the first hook after `const t = useTheme();`:
   ```tsx
   useEffect(() => listenForNotificationTaps(), []);
   ```
   It must go in `Shell` because `Shell` renders the `<Stack>`, so the navigator is mounted when the effect runs. `Root` returns `null` until fonts load, which is too early for `router.push`. If you prefer to wire it by hand instead:
   ```tsx
   useEffect(() => {
     handleNotificationResponse(Notifications.getLastNotificationResponse());
     const sub = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);
     return () => sub.remove();
   }, []);
   ```

Until this is wired, reminders still arrive, but tapping one only opens the app (Home), and a time change made on another device or after a reinstall is not rescheduled until Settings is opened and changed.

## For the Calendar branch
```ts
import { scheduleOnce, cancel } from '@/notifications';
await scheduleOnce({ id: `gurpurab:${eventId}`, title: 'Gurpurab today', body: 'Prakash Purab of Guru Nanak Dev Ji.', date: when, url: '/hukamnama' });
await cancel(`gurpurab:${eventId}`);
```
- Same id replaces the earlier one, so no duplicates. A date in the past returns `false`.
- `ask` defaults to `false` (no prompt). Pass `ask: true` only from a user action.
- `url` only allows `/hukamnama` or `/nitnem`. To open the calendar, add `'/calendar'` to `ROUTES` in `src/notifications.ts`.
- iOS keeps at most 64 pending local notifications. Schedule only the next few events.

## Notes and open items
- Test on a development build (`npx expo run:android` / `run:ios`) or an EAS build. expo-notifications has limited support in Expo Go, and the plugin's accent colour is only applied in a native build.
- No native time picker: `@react-native-community/datetimepicker` was not in the task's package list, so the picker is built from plain buttons. Swapping it in later only touches `TimePicker` in `app/settings.tsx`.
- Android 12+ exact alarms are not requested. Daily reminders may arrive a few minutes late in battery saver. That is normal and polite.
- Notification text: "Daily Hukamnama / Today's Hukamnama is ready to read.", "Amrit Vela / A gentle reminder for Amrit Vela. Take a quiet moment for Naam Simran.", test "Sangat Saathi / This is a test. Your reminders will look like this." A Punjabi speaker may want to review the Amrit Vela wording.
