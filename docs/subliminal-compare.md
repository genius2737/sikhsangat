# Positive affirmations (Android) compared with Subliminal Messages Lite

Written 24 Dec 2026 on branch `feature/affirm-allday`.

## Source note: read this first

The page we were asked to compare with (https://subliminal-messages-lite.en.softonic.com/android) could not be read. It
returned only a "Client Challenge" page to an automated fetch. A web search confirmed only that Subliminal Messages Lite
is an Android app by MegaBit with more than 100,000 installs on Google Play (AppBrain developer page). In the table, the
"Subliminal Messages Lite" column is therefore **the usual behaviour of this kind of app, not checked against its
listing**. Each row marked *(unverified)* should be checked by the owner on the Play Store before this file is quoted
anywhere. No text, images or audio were copied from that app.

## What we match, and what we deliberately do not

| Feature | Subliminal Messages Lite *(unverified)* | Sangat Saathi Positive affirmations (Android app) |
|---|---|---|
| Your own messages | Type your own messages | Yes. Your own lists (feat_affirm_edit) or the owner's lines. The helper keeps a copy on the phone (private SharedPreferences) so they survive closing the app and a restart. Gurbani is refused as an affirmation line (`looksLikeGurbani`). |
| Words over other apps | Messages flash over whatever app is open | Yes. "Display over other apps" window from the foreground service (`OverlayLayer.kt`), asked for only after a plain explanation. The window takes no taps and no keyboard focus, and taps go through to the app underneath on Android 12 and later (window alpha set at the 0.22 cap, see below). |
| After the app is closed or swiped away | Keeps running in the background | Yes. A foreground service with a notification. The helper counts the time itself, so words continue with no JavaScript running. |
| One On/Off | Start/Stop in the app | Yes. One switch, "Positive affirmations", on the Background voice screen and on the Positive affirmations screen (`OnOffSwitch.tsx`). Off ends everything. |
| On/Off in the notification | Usually a notification while running | Yes. "Positive affirmations are on" with Pause / Resume and **Turn off**. After Turn off, a plain notification you can swipe away offers **Turn on**. On Android 14+, swiping the running notification away puts it back, so Turn off is always in reach. Tapping the notification opens the app. |
| Runs all day | Runs until stopped | Yes, until Off. Optional hours (for example 21:00 to 06:00) and a battery stop (default 20%, or Never). Both are now enforced in the native helper too, so they hold after the app is closed. |
| Start after phone restart | Often a "start on boot" option | Yes, **off by default**, an opt-in switch: "Start again after the phone restarts". It works only if the words were On when the phone turned off. Off stays Off. It also covers an app update (MY_PACKAGE_REPLACED). |
| Battery optimisation | Often asks to be excluded | The reason is shown first, then the words say where in the phone's own Settings the person may choose Unrestricted (since 27 December 2026; Android's own question only in a build with `askBattery`). The app changes nothing by itself. |
| How fast / how long a message shows | Often very short flashes (milliseconds) and short intervals | **Deliberately not matched.** Safety caps that cannot be changed: at most 2 a second and at least 500 ms apart (in practice one line every 4 s or more), fades of at least 180 ms, opacity 0.22 or less, no saturated red, one short line, no millisecond flashes. |
| Text size, colour, transparency, position | Usually adjustable | Yes, inside the caps: size 16 to 40 sp, automatic / cream / navy / gold, transparency up to 22%, position band (anywhere, top, middle, low). Gurmukhi line height 1.9. |
| Photosensitivity | Not known | The notice must be accepted once before the first On. Its wording is unchanged and checked by tests. |
| Voice | Not known | Optional quiet voice (off by default), low (5 to 60%), or softer. Since 30 Dec 2026 also "Completely silent": the line moved up above hearing, only when chosen, and said plainly. No sped-up sound. |
| Claims | Apps of this kind often promise subconscious effects | **No claim** about the mind or health anywhere. Evidence for subliminal affirmations is weak. |
| Ads, Pro upgrade | Lite builds usually have ads and a paid version | No ads, no paid tier. |
| iPhone and web | Android only | They say plainly that all day and over other apps needs the Android app. Words show only inside the app while it is open. |

## End-to-end check: what would have stopped the words, and what was done

The code path was traced from the switch to the window. **None of this has been run on a real phone yet.** That remains
the first thing to do (see "Still to test").

1. **Battery stop and hours lived only in JavaScript.** Once the app was closed they no longer applied. Fixed: they are
   sent in the config (`allDay`) and enforced in `OverlayLayer.kt`. The rules match `inSchedule` and `batteryStops`.
2. **A wake lock was held all day while playing**, even with the voice off. That drains the battery, and some phones then
   stop the app. Fixed: the wake lock and audio focus are held only while the voice is on (`keepAwake`). Words alone
   need no CPU with the screen off; slots missed while asleep are skipped, as before.
3. **One refused window ended the words for the rest of the session** (`failed` was never reset). Fixed: it tries again
   after a minute.
4. **Android 12+ blocked taps under each word.** The window had full window alpha, and Android blocks touches that pass
   through another app's window stronger than 0.8. Fixed: window alpha equals the 0.22 cap, and the text fades to
   peak / cap, so what is seen is unchanged and never above 0.22.
5. **Phone restart or app update ended it for good.** Added the opt-in restart (`BootReceiver.kt`, `plugins/withAllDay.js`).
6. **Android 15 does not allow a `mediaPlayback` foreground service to start from BOOT_COMPLETED**, and words over other
   apps are not media playback. Added the `specialUse` type with its `PROPERTY_SPECIAL_USE_FGS_SUBTYPE`. `mediaPlayback`
   is added only while the voice is on and never after boot. A build without the new plugin keeps the old behaviour.
7. **A second start while it already ran (for example the app reopened after Turn on in the notification)** could
   throw. Android 12+ limits foreground starts from the background. Fixed: if it is already running, an ordinary start
   call reaches it.
8. **Notification dismissed on Android 14+** left no Turn off. Fixed by re-posting it (delete intent).

## Current Android foreground service rules followed

- Android 14 (API 34): every foreground service declares a type and its permission. Here that is
  `mediaPlayback|specialUse` with `FOREGROUND_SERVICE_MEDIA_PLAYBACK` and `FOREGROUND_SERVICE_SPECIAL_USE`. Special use
  carries a subtype property explaining the use; Google Play review asks for a written reason and may ask for a video.
- Android 14: users can dismiss foreground service notifications; it is re-posted.
- Android 15: no `mediaPlayback` start from BOOT_COMPLETED, so the restore after boot runs as `specialUse` only.
- Android 12+: no foreground start from the background except through the allowed paths. Here those are a notification
  action (Turn on, a `getForegroundService` PendingIntent), BOOT_COMPLETED / MY_PACKAGE_REPLACED, or the visible app.
- Android 13+: POST_NOTIFICATIONS is a runtime permission. The existing permissions card opens the notification
  settings. Without it the service still runs, but its notification is hidden.
- `FOREGROUND_SERVICE_IMMEDIATE` so the notification shows at once (Android 12+).
- `START_NOT_STICKY` is kept (see "Tests that limited the work").

## Tests that limited the work (not changed)

- `src/affirmations/bgvoice.test.mjs` "Android helper: no boot receiver, foreground service of media type" forbids
  `BOOT_COMPLETED` in `plugins/withBgVoice.js` and requires its service type to read exactly `'mediaPlayback'`.
  `src/affirmations/overlay.test.mjs` requires `plugins/withOverlay.js` to add only SYSTEM_ALERT_WINDOW. So the restart
  receiver and the special-use type live in a **separate** plugin, `plugins/withAllDay.js`. It is listed before
  `withBgVoice` in app.json, because Expo runs manifest changes in reverse order; a new test checks the order. The
  owner should decide whether this matches the intent of "nothing starts until the person taps Start": the restart is
  opt-in and only restores a session the person started and did not turn off.
- Both tests require `START_NOT_STICKY`. With it, if the system kills the process under memory pressure, it does not
  come back by itself until the next restart (if chosen) or the next On. `START_STICKY` would be more robust for
  "all day", but it was **not** used because the tests forbid it.
- `overlay.test.mjs` requires the explanation `O.why` to mention a "Stop button". The notification button is now called
  Turn off, so the sentence reads "a Stop button, labelled Turn off".

## Still to test (needs a real Android phone)

- A preview APK (`eas build --profile preview`). Then switch On, close the app, swipe it away, open other apps: the
  words keep showing. Check Turn off and Turn on in the notification. Swipe the notification away on Android 14 and
  check that it comes back.
- Turn on "Start again after the phone restarts" and restart while On: it comes back. Turn Off, restart: it stays Off.
- Android 15 phone: the restart runs as special use; no crash.
- Phones that are hard on background apps (Xiaomi, Oppo, Vivo, Samsung): with battery optimisation off. Some of them also
  need "Autostart" switched on in their own settings, which the app cannot open reliably.
- Google Play: the special-use declaration and the REQUEST_IGNORE_BATTERY_OPTIMIZATIONS permission both need a policy
  justification on the Play Console.

## Owner switches

`feat_affirm_everywhere` stays **off** by default (tests assert it). The whole feature, including this On/Off, appears
only after the owner switches it on in the dashboard. `feat_bg_voice` is already on.
