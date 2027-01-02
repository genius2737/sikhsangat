# The phone app keeps itself new

Owner, 30 December 2026: "the same APK will work after doing all the updates". Since 1.0.19 it does: the app is installed once, and new
pages, words, buttons and fixes come to it by themselves.

- **How.** Expo Updates, over its open protocol, from our own server: `GET /api/updates` (`backend/appupdates.js`). Each time the app is
  opened it opens at once with what it has, and fetches a newer copy meanwhile. That one is used the next time the app is started, or at
  once by "Use it now" (`src/updates/AppUpdate.tsx`). It never restarts by itself. An update that fails to start is dropped by the phone, and
  the one before is used; it is not offered again.
- **When the server does not answer** (the tunnel's 530) or the download breaks off, the app asks again by itself: after a minute, then 3, 10
  and 30 minutes, then each hour; within seconds when the internet is back or the app is opened again; and each hour when all went well, so an
  app that is never closed gets its updates too. Only while it is open in front, one try at a time. `src/updates/asking.ts`, tested with a clock
  of its own by `src/updates/asking.test.mjs`.
- **Making one.** `node scripts/updates/make-update.mjs <DATA_DIR>` in the project folder, with `EXPO_PUBLIC_API_URL` set. It writes
  `DATA_DIR/app-updates/<runtime>/`. On the owner's PC `start-live.ps1` runs it after the website is up, so every update of the website is
  one of the phone app too. The same code makes the same update, and then no phone fetches anything.
  Its files are on the disk for sure before phones are told of it; a broken one (the PC went off meanwhile) is written again at the next start, and
  until then the server answers 503, never "nothing new". Code that was given out before and comes back gets a new number, and its date is always
  later than the one before, or phones would not take it (`scripts/updates/keep.test.mjs`). `given.json` beside it is the book of what was
  given out. A folder without one (made before 3 January 2027) is taken as it is: the first run gives its phones the next update.
- **When a new APK is still needed.** Only when the phone's own part changes: a new native package, `modules/`, `plugins/`, a permission or
  the native settings in `app.json`. `scripts/updates/updates.test.mjs` fails then. Raise `runtimeVersion` in `app.json` (n1, n2, ...), run
  `node scripts/updates/native.mjs --write`, and give out a new APK. An older APK is never given an update made for another one.
- **What is seen.** Settings, About the app, at the top: "App version" with the version and when it was updated, and "Check for a new version",
  which says what came of it: looking, the newest (with the time), on its way, ready with its button, no internet, the server does not answer, the
  download broke off, or the newer one did not start on this phone (`src/updates/state.ts`). While a new one waits, the row "About the app" in
  Settings says so too. The dashboard's Overview, "Phone app", shows which app file and which updates are given out.
- **A new app file is told.** The app asks `GET /api/app/version` (`live-data/phone-app/version.txt`) and, when that is newer than its own, shows a
  line at the bottom ("Later" puts it off for three days) and a card in Settings, About, with a button to `/api/app`
  (`src/updates/appFile.ts`). Nothing is shown when the server cannot say, and never on the website.
- **Checked.** `node scripts/updates/updates.test.mjs`, and on emulators by `scripts/phone/players-check.mjs` (phone build, job players) and
  `scripts/phone/update-check.mjs` (job update: first 530, then a download that breaks off, no internet, then all well, and a new app file).
- **Before Google Play.** Updates come over https from our own address and each file is checked against its sum, but the manifest has no
  signature of its own. Expo's code signing (`updates.codeSigningCertificate`) can be added with the next runtime version.
