# Going live: plain words

Nothing has been run. `GO-LIVE.ps1` was written and checked only for typing mistakes (it parses). It has not been tried.

## How the live app runs today

- Live folder: `I:\Gurbani App Data\sangat-saathi-work`. Data: `data\backend`. Backend: port 4000 (`node backend\server.js`). Website: the built files in `web-dist`, served on port 8083 by `serve.js`. Both reach the internet through Cloudflare quick links (addresses in `SHARE-LINK.txt`).
- Timing files for word-by-word lighting are in `data\backend\wordsync`, one file per recording. The server re-reads a file when it changes.
- Sehaj Paath audio is only read, from `audio-library\sehaj-paath-mehnga-singh`, through the setting `SEHAJ_AUDIO_DIR`.
- When this was checked the live backend was **not running** (nothing on port 4000). The old start scripts still point at `C:\Users\Welcome\...` and must not be used.

## What the script does (in order, stops on the first error)

0. Checks: `ADMIN_PASSWORD` is set in your window (never printed or saved), folders exist, develop has Sehaj Paath.
1. Backs up the live data folder to `data\backend-backup-<date>`.
2. Gets `develop` into a fresh folder `releases\develop-<date>`.
3. Installs, type-checks and builds the website. The live app is still untouched.
4. Backs up `wordsync`, then copies the Mehnga timing files from `preview\data\wordsync`.
5. Stops the old backend (only whatever listens on port 4000), swaps in the new website, starts the new backend.
6. Checks that the app, dashboard, a Mehnga timing file, the Sehaj audio and the website answer.
7. Prints how to roll back (and saves it in `ROLLBACK-<date>.txt`).

Run it only after the owner has merged the PRs into `develop`. `-SkipWordsync` skips step 4.
It does not publish anything to stores and does not change any switch.

## Before you run it

1. **Phone test first** (see below).
2. Merge in this order: #90, #91, #92, #93, #94, #95, #96, #98, #99 (read the warning: it brings in #97), #100, #101. The script stops if Sehaj Paath is not in `develop`.
3. Close the `share-watch.ps1` window if it is open (it would start the old backend again).
4. Choose a **new long password** (12+ characters). In the window: `$env:ADMIN_PASSWORD = '...'` typed by you. Do not put it in a file or a chat.
5. Run: `powershell -NoProfile -ExecutionPolicy Bypass -File "I:\Gurbani App Data\GO-LIVE.ps1"`

## What changes for users

- **Sehaj Paath** (Mehnga Singh recordings) can be played, with the Gurbani text under the player. 119 of 143 recordings light the word being read (55 word by word, 64 line by line, with the note "Line timing only"). 24 have no timing and say the timing is not verified. Nobody has listened to these by ear; they passed automatic checks only.
- Three damaged audios are removed from the library.
- More Amritvela links; Android overlay and soft audio over other apps; a **Louder** option in the Volume panel (website only); small fixes (empty artist page, wide screens).
- Gurbani text is unchanged from BaniDB.

## What stays off until the owner switches it on in the dashboard

Defaults are unchanged: 13 sections are on, the rest are off (full list: `docs\FEATURE-SWITCHES.md` in the repo).

- Every new feature has its own `feat_*` switch, **off by default**. Switch on one at a time: Radio, Calendar, Pothi, Search, Vyakhya, Paath audio, Keyboard and the others.
- **Review queue sections** show to nobody on the live app until you approve the items and switch the section on: Historical Gurdwaras (26), Sikh personalities and martyrs (14), Sikh terms (49), About Sikhism (5), new Sakhis and Punjabi/Hindi text, Sangrand Hukamnama, Gatka and turban videos. Also Baby names (948 to review), Calendar dates (85, see `CALENDAR-DATES-TO-CHECK.md`), and 17 Amritvela links.
- Approvals made on the preview stay on the preview. Approve again on the live dashboard.
- Before approving Amritvela links, open each and check it is really Bhai Gurpreet Singh Ji, and settle the "permission pending" wording.

## Phone test that must be done first

Use `docs\PHONE-TEST.md`. In short:

1. `npm install -g eas-cli`, then `eas login` (type the password only into eas).
2. `eas build --platform android --profile preview` with `EXPO_PUBLIC_API_URL` set to the live address.
3. Install it on an Android phone and tick every item. Test Radio in this build, not in Expo Go.
4. Also try the Android overlay and soft audio over other apps.
5. Louder: open the website in Chrome on the phone, switch it on, listen, turn the screen off, check the sound carries on.
6. A Gurmukhi reader should listen to a few Mehnga recordings (about 30 minutes, `timing\review-v2\mehnga-listen.html`) before the timing is shown to the public.

Not tested anywhere: a real phone, a TV, or listening by ear.

## If something goes wrong

The script prints the steps when it stops or finishes. In short: stop the new backend, put the saved `data\backend-backup-<date>` folder back (or only `wordsync-backup-<date>`), put `web-dist-old-<date>` back as `web-dist`, and start the old backend from `sangat-saathi-work\sangat-saathi\backend`. The new release folder can stay.
