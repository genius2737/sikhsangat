# TV app on Android TV and Google TV

The TV app (Subliminal Affirmation, see [TV.md](TV.md)) also runs on Android TV and Google TV: Sony, TCL, Hisense and Philips
TVs, the Chromecast with Google TV, the Google TV Streamer, the Nvidia Shield, and others.

It is the **same web app** as on LG and Samsung (`tv/app`), inside a small Android app (`tv-android/`). The Android
part only shows the page full screen and passes the remote's buttons to it. Nothing about the app's lists, settings,
speeds or safety rules is different. The one addition is the experimental **Over other apps** mode below.

**Status:** the APK and the Play bundle build on Windows, Android lint finds no errors, and `aapt` shows the TV
launcher entry, the banner and the permissions. It has **not** been run on a real TV or an emulator yet. Please
try it on a Google TV before uploading it to Play.

## What the Android app does

- Opens full screen with the web app loaded **from inside the app** (no website, works offline). It never loads code
  from the internet.
- The only network it may use is the Sangat Saathi backend address it was built with (for Send to TV lists). Every
  other address is blocked by the app. With no address, it uses its built-in lists only.
- The remote: arrows, OK, Back, the colour buttons (red, green, yellow, blue) and play / pause / stop all reach the
  page, as on LG and Samsung. Back on the home screen leaves the app. Volume and Home work as normal.
- The screen stays on during a session, and normal TV sleep rules come back when the session ends.
- The soft tone (Quiet voice only) can start without a click (there is no pointer on a TV).
- Three permissions: **INTERNET** (lists from the backend); **RECEIVE_BOOT_COMPLETED** (Start when the TV turns on, on
  by default, granted at install with no prompt; see [TV.md, Running all day](TV.md#running-all-day)); and **Display over
  other apps** (`SYSTEM_ALERT_WINDOW`), used by the experimental Over other apps mode and, on many TVs, needed to open by
  itself at power-on; only you can allow it, in the TV's settings. No ads, no analytics, no accounts, no tracking, no
  backup of its data.
- Our own icon and banner (a marigold ring on navy, with the name in the app's own open fonts).

**About the voice:** Quiet voice reads words aloud with the browser's speech (Web Speech). Android's built-in web view
usually does not have it, so on most Android TVs Quiet voice shows the words (with the soft tone, if it is on) and the
app says so on screen ("This TV cannot read the words aloud here. The words will still show."). That is the same
plain message the app shows on any TV without speech. Silent, the default, plays nothing at all.

## Experimental: over other apps

A web page cannot draw over another app, so on LG, Samsung and in a TV's browser the words show only on the app's own
screen. The Android app can try more, using Android's **Display over other apps** permission (`SYSTEM_ALERT_WINDOW`):

- **Off by default.** In **Size, visibility, speed and sound**, the **Over other apps (Experimental)** part shows what
  this TV allows:
  - "This TV allows it": **Show over other apps** starts the words; press Home and open another app (a TV channel,
    YouTube, ...), and the same small, faint words (your size, visibility and speed, the chosen list) fade in and out
    over it, in changing places.
  - "This TV first needs Display over other apps allowed": **Show over other apps** opens the TV's setting for this
    app. Allow it, come back, and press it again.
  - "This TV does not let apps show anything over other apps": the TV has no such setting (many TVs and Android Go
    devices) or refuses it. The app says so and does nothing.
- **Stop**: open Sangat Saathi TV again and press **Stop** (on the main screen or the settings screen), or the **red**
  button there. It also ends by itself at the session timer (at most 60 minutes), and at once if the permission is
  taken away. Starting a normal session stops it too.
- **Silent**: the overlay never plays sound. The overlay window never takes the remote's focus or touches, so the other
  app works as normal.
- The same safety rules, checked again in Java (`Overlay.java`): at most 3 words a second, soft fades, at most 8% of the
  screen's height, at most 90% visible, cream with a faint shadow, never a box or a flash.

**Not tested on a real device**: this was built and checked with a stand-in for the Android bridge in desktop Chromium
(`npm run test:tv-android`) and by reading the code. Whether a given Android TV or Google TV allows it, how it looks over
other apps, and whether some apps (DRM video) hide it, all still need a check on a real TV.

## One-time setup on the PC (no admin rights)

Open PowerShell in the repo folder and run:

```powershell
powershell -ExecutionPolicy Bypass -File tv-android\setup-android-tools.ps1
```

This puts everything in `D:\Claude\android` (only for your Windows user, nothing in the repo):

- a portable Java 17 (Eclipse Temurin)
- the Android command-line tools, with `adb`, the Android 16 (API 36) platform and build-tools 36.0.0
- the Android SDK licences, accepted
- Gradle is downloaded by the Gradle wrapper (`tv-android\gradlew.bat`) the first time you build

The downloads are checked against fixed checksums. To use another folder, add `-Root E:\some\folder` (and use the same
`-Root` with the build scripts), or set the `SS_ANDROID_ROOT` environment variable.

## Build the APK (for installing with adb)

```powershell
powershell -ExecutionPolicy Bypass -File tv-android\build-apk.ps1 -Api https://your-backend
```

- Leave out `-Api` to build with the built-in lists only.
- The file is `tv-android\dist\sangat-saathi-tv-1.0.0-debug.apk`.
- The script first runs `tv-android\sync-web.ps1`, which rebuilds the web app from `tv/app` and copies it into the
  Android app. Run that script alone if you build from Android Studio.
- This APK is signed with a debug key: fine for your own TV, not for Play.
- For testing only, a debug build can also use a backend on your home network over plain `http://`, and you can point
  an installed debug build at another backend without rebuilding:
  `adb shell am start -n org.sangatsaathi.tv/.MainActivity --es api http://192.168.1.20:8080`
  (release builds ignore this).

## Install it on a Google TV with adb

1. **Turn on developer options on the TV.** Settings > System > About > scroll to **Android TV OS build** and press OK
   on it **7 times**, until it says you are a developer. (On older Android TVs: Settings > Device Preferences > About >
   Build.)
2. **Turn on debugging.** Settings > System > Developer options > turn on **USB debugging** (on some TVs also
   **Network debugging** or **Wireless debugging**).
3. **Find the TV's address.** Settings > Network & Internet > your network > the IP address, for example
   `192.168.1.30`. The PC and the TV must be on the same network.
4. **Connect and install** (the build script can do both: add `-TvIp 192.168.1.30`):

   ```powershell
   D:\Claude\android\sdk\platform-tools\adb.exe connect 192.168.1.30:5555
   D:\Claude\android\sdk\platform-tools\adb.exe install -r tv-android\dist\sangat-saathi-tv-1.0.0-debug.apk
   ```

   The first time, the TV asks **Allow USB debugging?** Choose **Always allow from this computer**, then OK, and run the
   `connect` line again.
   - Newer Google TVs use **Wireless debugging** with a pairing code instead: in Developer options > Wireless debugging >
     Pair device with pairing code, then on the PC `adb pair 192.168.1.30:<pairing port>` and type the code, then
     `adb connect 192.168.1.30:<port shown on that screen>`.
5. Open **Sangat Saathi Affirmations** from the TV's Apps row (it may be at the end; hold OK on it to move it).

To remove it: `adb uninstall org.sangatsaathi.tv`, or Settings > Apps on the TV.

## Build for Google Play (the .aab)

```powershell
powershell -ExecutionPolicy Bypass -File tv-android\build-aab.ps1 -Api https://your-backend
```

- Play only accepts an **Android App Bundle** (`.aab`), signed. The file is
  `tv-android\dist\sangat-saathi-tv-1.0.0-release.aab`.
- A release build uses **https only** for the backend.
- **The first time, the script makes your upload key** in `D:\Claude\android\release-key` (outside the repo):
  the keystore `sangat-saathi-tv-upload.jks`, its strong random password in `upload-key-password.txt`, and
  `keystore.properties` for the build. Only your Windows user can open that folder.
- **Back up that folder now**: copy all three files to an encrypted USB stick that you keep offline, and keep the
  password in a password manager. Every future update must be signed with the same upload key. With Play App Signing,
  Google keeps the real app signing key, so a lost upload key can be reset through Play Console support, but that takes
  days. Never commit, email or share these files.
- **Each upload needs a higher version.** Raise `version` in `tv/tv.json` (1.0.0 to 1.0.1 gives version code 10001), or
  pass `-Version 1.0.1` and, if needed, `-VersionCode 10001`.

## Google Play Console steps for an Android TV app

1. **Developer account.** Sign up at [play.google.com/console](https://play.google.com/console) (one-time fee of
   USD 25). Choose a personal or an organisation account, verify your identity, and for an organisation give a D-U-N-S
   number. Google may also ask you to verify a phone number and access to a real Android device.
2. **Create the app.** All apps > Create app. Name "Sangat Saathi Affirmations", default language, App, Free.
3. **App content** (Policy > App content), fill in every section:
   - **Privacy policy**: a public web page. Say plainly: no accounts, no ads, no analytics; the TV code and lists stay on
     the TV; Send to TV keeps a plain-text copy of a list on our server under the TV code for 30 days after it was last sent, and
     it can be deleted from the TV's Settings. `docs/PRIVACY-TEMPLATE.md` is a starting point.
   - **Ads**: No ads.
   - **App access**: everything works without logging in.
   - **Content rating**: fill in the IARC questionnaire (no violence, no user chat; it shows text the user chooses).
   - **Target audience**: adults (18+) is simplest; choose younger ages only if you want the families rules.
   - **Data safety**: no data collected by the app itself. If you build with a backend, declare that Send to TV lists
     (text the user typed, linked to a random TV code, not to a person) are sent over https and deleted 30 days after
     the last send, or on request.
   - Government app, financial features, health: No.
4. **Store listing** (Grow > Store presence > Main store listing):
   - App icon 512 x 512: `tv-android/store/icon-512.png`.
   - Feature graphic 1024 x 500: needed for phones; make one from the same design if Play asks for it.
   - **TV banner 1280 x 720**: `tv-android/store/banner-1280x720.png`.
   - **TV screenshots: at least 1, at 1920 x 1080** (landscape). `npm run test:tv` saves 1920 x 1080 screenshots of the
     TV app in `C:\SGGS_Work\audit\after\` (`tv-*.png`); better still, take them on the real TV.
   - Short and full description: use the neutral wording below.
5. **Android TV form factor.** Test and release > Advanced settings > Form factors > **Add form factor: Android TV**,
   and opt in. Google reviews TV apps against its TV app quality rules (works with the D-pad only, has a banner, no
   touchscreen needed, Back works, nothing cut off at the screen edges). This review is separate and can take extra days;
   Play Console shows the result under Form factors.
6. **Testing first.** New personal developer accounts must run a **closed test with at least 12 testers for at least
   14 days in a row** before they can apply for production. Testing > Closed testing > Create track, add testers by
   email (each needs an Android TV / Google TV with the same Google account), upload the `.aab`, and send them the opt-in
   link. After 14 days, apply for production access in the Dashboard. (Organisation accounts may not need this; Play
   Console tells you on the Dashboard.)
7. **Release.** Upload the `.aab` to the track, write release notes, review, and **Send for review**. The first review
   can take several days.

### Store wording: keep it Experimental and neutral

Play review may object to apps that claim **"subliminal"** effects, hidden messages, mind or habit changes, or health
benefits. Keep the listing as neutral as the app itself:

- Say: "Affirmations shown one at a time on your TV, with an optional soft background sound and quiet voice."
- Say the words are small and faint, silent by default, with an optional **Quiet voice** at a low volume.
- If you mention Over other apps, call it **Experimental** and say it needs the Display over other apps permission.
- Mention the flashing warning and that Stop is always one press away.
- Do not say "subliminal", "reprogram", "manifest", "heal", "cure" or promise any result.
- Do not mention Gurbani: the app does not show Gurbani.

## Files

- `tv-android/setup-android-tools.ps1`: installs the tools (see above). `tools.ps1`: shared paths for the scripts.
- `tv-android/sync-web.ps1`: rebuilds `tv/app` and copies it into `app/src/main/assets/tv` (build output, not in git),
  adds `web/android.js` (the small bridge for Back-to-exit and keeping the screen on; the overlay calls go straight to `SSAndroid`) and the backend address.
- `tv-android/build-apk.ps1`, `tv-android/build-aab.ps1`: the builds; output in `tv-android/dist/` (not in git).
- `tv-android/app/src/main/java/org/sangatsaathi/tv/MainActivity.java`: the Android app (WebView, keys, network
  allow-list, the bridge). `Overlay.java`: the experimental Over other apps mode. `AndroidManifest.xml`: TV launcher,
  banner, the boot receiver, INTERNET, RECEIVE_BOOT_COMPLETED and SYSTEM_ALERT_WINDOW. `BootReceiver.java` and
  `AutoStart.java`: start when the TV turns on, and its status.
- `tv-android/scripts/make-art.mjs`: draws the icon, banner and store images (`node tv-android/scripts/make-art.mjs`).
- `tv-android/tests/bridge.test.mjs` (`npm run test:tv-android`): the key names the Android app sends are the ones
  the web app knows; OK, arrows, green, play/pause, Back and Back-to-exit work through them; a session keeps the screen
  on and stopping lets it sleep; the Over other apps buttons call the bridge (status, ask, start with capped values,
  stop, red to stop) and say plainly when the TV does not allow it; start when the TV turns on is on by default with no prompt,
  its status rule, `?boot=1` starting a continuous session and a reload carrying it on; the manifest has the TV launcher,
  a 320x180 banner, the boot receiver and its three permissions. It runs the page
  in desktop Chromium with a stand-in for the Android bridge, so it is not a test on a real TV.
- App id, title and version come from `tv/tv.json`, the same as the LG and Samsung builds.
