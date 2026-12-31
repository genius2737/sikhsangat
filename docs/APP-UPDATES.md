# The phone app keeps itself new

Owner, 30 December 2026: "the same APK will work after doing all the updates". Since 1.0.19 it does: the app is installed once, and new
pages, words, buttons and fixes come to it by themselves.

- **How.** Expo Updates, over its open protocol, from our own server: `GET /api/updates` (`backend/appupdates.js`). Each time the app is
  opened it opens at once with what it has, and fetches a newer copy meanwhile. That one is used the next time the app is started, or at
  once by "Use it now" (`src/updates/AppUpdate.tsx`). It never restarts by itself. An update that fails to start is dropped by the phone, and
  the one before is used.
- **Making one.** `node scripts/updates/make-update.mjs <DATA_DIR>` in the project folder, with `EXPO_PUBLIC_API_URL` set. It writes
  `DATA_DIR/app-updates/<runtime>/`. On the owner's PC `start-live.ps1` runs it after the website is up, so every update of the website is
  one of the phone app too. The same code makes the same update, and then no phone fetches anything.
- **When a new APK is still needed.** Only when the phone's own part changes: a new native package, `modules/`, `plugins/`, a permission or
  the native settings in `app.json`, or which packages are compiled from source (`expo.autolinking` in `package.json`). `scripts/updates/updates.test.mjs` fails then. Raise `runtimeVersion` in `app.json` (n1, n2, ...), run
  `node scripts/updates/native.mjs --write`, and give out a new APK. An older APK is never given an update made for another one.
  n1: 1.0.19. n2: 1.0.20 (Silent for recordings over 20 minutes); a phone with 1.0.19 gets no more updates until 1.0.20 is installed.
- **What is seen.** Settings, About the app, at the top: "App version" with the version and when it was updated, and "Check for a new version" (`src/updates/VersionRows.tsx`).
- **Checked.** `node scripts/updates/updates.test.mjs`, and on emulators by `scripts/phone/players-check.mjs` (phone build, job players).
- **Before Google Play.** Updates come over https from our own address and each file is checked against its sum, but the manifest has no
  signature of its own. Expo's code signing (`updates.codeSigningCertificate`) can be added with the next runtime version.
