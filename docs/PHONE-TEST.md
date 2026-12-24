# Phone test (owner request v5, part 2.6)

For the redesign preview in a phone browser (no build needed, about 45 minutes), use [PHONE-TEST-redesign.md](PHONE-TEST-redesign.md).

What the automated tests cannot check: these need a real Android phone. Build the app once, install it, and go through
the checklist below. Write the phone model, Android version and date at the top of your notes. Mark each line pass or
fail, and for a failure note what you saw.

## 1. Build an Android app (APK)

Done on the owner's PC. Keep everything on I: (owner rule 1).

1. One-time setup: install Node 22 or newer, then `npm install -g eas-cli`, then `eas login` with the Expo account.
   Type the password into eas itself; never paste it into a chat or a file.
2. In `I:\Gurbani App Data\jobs\ss-complete`: run `npm install`.
3. Point the build at the server. For a test this can be the preview tunnel address (docs/HOSTING.md); for anything kept
   longer, use a fixed address:
   `eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://<server address>`
4. Build: `eas build --platform android --profile preview`. This makes an **APK** in Expo's cloud and needs no Android
   Studio. The SGPC certificate fix (`plugins/withRadioNetwork.js`) is applied during this build. **Expo Go does not
   apply it**, so test Radio only in this APK.
5. When the build finishes, open its link on the phone, download the APK and install it. Android asks once to allow
   installing from the browser.
6. For a local build instead (needs Android Studio and the Android SDK, on I:): `npx expo prebuild --platform android`,
   then `cd android` and `gradlew assembleRelease`. Set `TEMP`, `TMP` and `GRADLE_USER_HOME` to folders on I: first.

## 2. Checklist

Before you start: Wi-Fi on, volume at about half, and do not use headphones for the first pass.

### Test volume (the Volume panel in the player)
- [ ] Play any kirtan recording. Open Volume. Quieter and Louder change the sound in steps, and the percentage changes.
- [ ] Mute silences it; pressing it again brings it back at the same level.
- [ ] The phone's own volume buttons still work alongside it.
- [ ] Close and reopen the app: the level is kept.

### Even volume
- [ ] With Even volume on, play two recordings known to differ (one loud, one quiet). The loud one is turned down; the
      quiet one is not made louder.
- [ ] The line under the player says whether this recording was adjusted.
- [ ] Turn Even volume off: the loud one is loud again.

### Links stay inside the app
- [ ] Sikh History: tap three topics. Each opens inside the app, under our header with Back. No browser opens.
- [ ] Inside such a page, tap a link: it stays inside the viewer. A phone number or email link shows a note and opens
      nothing.
- [ ] Kirtan library, Katha, Videos: a row that says **Plays here** plays in the player bar or the official player; a row
      that says **Read the page here** opens inside the app.
- [ ] A YouTube video: plays in the player inside the app. Tap the YouTube logo or title in the player: **nothing
      opens** (no YouTube app, no browser).
- [ ] SoundCloud on the Amritvela screen: plays inside. Tap the SoundCloud logo: nothing opens.
- [ ] Press the phone's Back button from a viewer: you return to the list.

### Next buttons
- [ ] In a kirtan list, play one, then press Next and Previous in the player: the next and previous recordings play.
- [ ] Let one finish: the next one starts, according to the end setting (play next, repeat, stop).
- [ ] Sakhis and Gurus: Next and Previous move between stories.

### Karaoke
- [ ] Kirtan karaoke: pick a track with lines. The Gurmukhi line lights up in time with the singing.
- [ ] Seek forward and back: the lit line follows.
- [ ] The text is not cut off at the top or bottom (Gurmukhi vowel signs fully visible).

### Radio (all stations)
- [ ] Open Radio. Every listed station plays within about 10 seconds: the 9 SikhNet channels, Dukh Nivaran Sahib, Harman
      Radio, Gurbani Kirtan 24/7.
- [ ] **SGPC Live Kirtan 24, 48 and 128 kbps: each plays.** This is the check for the certificate fix. If they fail, write
      down the Android version (docs/RADIO.md, "SGPC streams on Android").
- [ ] SGPC (YouTube): the live player shows (it plays only while SGPC is live).
- [ ] Desi Radio and Baani.Net are **not** listed (they cannot play inside; see the dashboard's Cannot play inside page).
- [ ] Turn Wi-Fi off while a station plays: after a few seconds the player says "This station is not playing right now.
      Trying again…", then the full message with Try again. Turn Wi-Fi on and press Try again: it plays.
- [ ] Lock the phone while a station plays: the sound continues, and the lock screen shows pause and play.

### Next and Previous on the lock screen and headsets
Needs a new build (Android, and one for iPhone). The full list to tick is in [LOCK-SCREEN.md](LOCK-SCREEN.md); the short one:
- [ ] Play the first of a kirtan list and lock the phone: Play / Pause and Next. Press Next: the title changes, and
      Previous is there too. On the last track there is no Next.
- [ ] Next and Previous on a Bluetooth headset and in the car move one track, not two.
- [ ] Two presses on a one-button wired headset: Next. (Three presses for Previous only on iPhone.)
- [ ] The screen off for 10 minutes, then Next on the headset: the next one plays with sound.
- [ ] A phone call in between: afterwards Play and Next on the lock screen work.
- [ ] The same with a paath from the Nitnem folder.
- [ ] One recording on its own: Back 10 s and Forward 10 s. Radio: only Play / Pause.

### Amritvela
- [ ] The Amritvela screen opens. The live player shows (or says the channel is not live). More from the trust lists
      channels and albums; each plays inside.
- [ ] No button on the screen opens YouTube, SoundCloud or an app store.

### Sikh History
- [ ] Sikh History opens with its sections (the 10 Guru Sahib and the others). The Gurus timeline shows at the top of
      the first section.
- [ ] Topics open inside the app (see "Links stay inside the app").
- [ ] Sections waiting for review (personalities, martyrs, Sikh terms and the others) are **not** visible in a public
      build, and are visible in the preview build.

### News
- [ ] News lists headlines with each paper's name. Tapping one opens it inside the app.
- [ ] If alerts are switched on: allow notifications; an alert arrives at most twice a day, and tapping it opens the
      story inside the app.
- [ ] Photo Gallery: shows "No photos yet." until the owner adds a photo with its credit.

### General
- [ ] Turn on large text in Android settings: no text is cut off, and Gurmukhi lines do not touch.
- [ ] Dark mode: everything is readable.
- [ ] Every button is easy to hit with a thumb (48 px targets).

## 3. What is not checked anywhere yet

These are the items no automated test covers. The phone test above is the check for each.

- The SGPC certificate fix on Android (needs the built APK).
- Taps inside the YouTube and SoundCloud players on a phone (logo, share, "Watch on YouTube").
- Background play and the lock screen controls, with Next and Previous there and on headsets (LOCK-SCREEN.md).
- Automatic retry on a real mobile network that drops.
- Even volume by ear, and karaoke timing by ear.
- The TV page on a real TV browser (docs/TV.md).
- iPhone: none of the above has been tried on iOS.
