# Sangat Saathi

An original Sikh companion app (React Native + Expo) with its own backend and a desktop admin dashboard.

## Features
On by default:
- **Hukamnama**: today's Hukamnama from Sri Harmandir Sahib (via BaniDB), cached for offline reading.
- **Nitnem**: the daily banis, with your place and "Read today" remembered.
- **Simran**: a tap counter with a daily goal, streak and 7-day history.
- **Sakhis**: short stories from Sikh history, written in our own words.
- **Guru Granth Sahib**: read by Ang, jump to an Ang, first-letter search, bookmarks, recent Angs offline.
- **The Gurus**: the ten Gurus with a timeline, life summaries, teachings and related sakhis.
- **Gurdwaras**: find Gurdwaras near you or in a city (OpenStreetMap data), with directions.
- **Baby names**: Sikh names with meanings, Gurmukhi, pronunciation and a shortlist.

Built but off by default (switch on from the dashboard when ready):
- **Listen**: radio and kirtan player. Off until licensed audio URLs are added.
- **Calendar**: Gurpurabs and reminders. Off until the starter dates are verified.
- **Learn Harmonium**: a playable three-octave harmonium (multi-touch, Sa selector, Sa and Pa drone, bellows, metronome and taal clap guide) and ten lessons from the first note to simple tunes, with on-phone key recording. The sounds are synthesised by `scripts/make-harmonium-sounds.js`. Off until tested on a real phone. See `docs/HARMONIUM.md`.
- **Learn Gurmukhi / Punjabi**: one section. Alphabet and sounds (the 35 letters, vowel signs and letter practice), a step by step course, ten levels from sounds to words to reading, and five bubble games for ages 4 to 60+, with spaced review and a placement check. Off until a Punjabi speaker checks the letters, words, sentences and passages. See `docs/LEARN-GURMUKHI-PUNJABI.md`.
- **Library**: browse and stream about 4,800 kirtan, katha, dhadi and path recordings from SikhLive.com (with permission). The app keeps text and links only and streams each track; a track is stored on the phone only when someone taps Save for offline. Needs the backend and an import: `node scripts/import-library.js <path to csv>` (see `docs/DEPLOY.md`), then switch on **Library** in App settings.
- **Family tree**: build your own family tree from one person (for example a grandfather): sons, daughters, parents, husband or wife, brothers and sisters, a contact history of dated notes, Punjabi relation names (dada, nani, chacha, bua, mama, masi, in-laws, cousins) in Gurmukhi and English, backup files and a printable PDF. Everything stays on the phone: no server, no account. Off until a Punjabi speaker checks the relation names. See `docs/FAMILY-TREE.md`.

```
sangat-saathi/
  app/            screens (expo-router)
  src/            store, theme, content loader, BaniDB client, reader
  src/data/seed/  starter content, shared by the app (offline fallback) and the backend (first run)
  backend/        server.js (no dependencies) + admin.html (the desktop dashboard)
```

## 1. Run the backend + admin dashboard (desktop)
Needs Node 18+ to run the server (Node 22.18+ to run all the tests). No install step.
```
cd backend
ADMIN_PASSWORD=choose-a-strong-one node server.js
npm test                    # backend tests + every app test file
```
Or run it in Docker: see `docs/DEPLOY.md`.
Open http://localhost:4000/admin and sign in. From there you can add, edit and delete sakhis, gurus, radio stations, kirtan, calendar events, baby names, announcements and the Learn Gurmukhi / Punjabi words, sentences and passages, the harmonium lessons, exercises and melodies, and under **App settings** switch features on or off, rename the app, change the accent colour and show a maintenance banner.
Data is stored as JSON files in `backend/data/` (back this folder up). Set `DATA_DIR` to move it.

## 2. Run the mobile app
```
npm install
npx expo install --fix      # aligns package versions with your Expo SDK
cp .env.example .env        # set EXPO_PUBLIC_API_URL to your server
npx expo start
npm run typecheck           # before committing
npm run test:smoke          # web build, opens every screen in headless Chromium
```
On a real phone use your computer's LAN address, not `localhost`. Without `EXPO_PUBLIC_API_URL` the app runs on the bundled content.

`npm run test:smoke` installs Playwright and headless Chromium once into a folder outside the repo (your temp folder, or `SMOKE_DIR`), builds the web app there, and fails if any route crashes, logs a console error or shows nothing. Requests to other hosts are blocked, so it checks the offline paths. `SMOKE_SKIP_BUILD=1` reuses the last build.
The app refreshes content on launch and every 5 minutes, caches it, and works offline.

A separate TV app for LG and Samsung TVs (Subliminal Affirmation, remote control only) is in `tv/`: see `docs/TV.md`. Tests: `npm run test:tv`.

## Switching features on
Each feature has a switch in the dashboard under **App settings**:
- **MVP features** are on by default; **Extras** are off by default. Either kind can be switched on or off.
- Flip a switch and press **Save settings**. Phones pick up the change the next time they refresh content (on launch, or within 5 minutes). A switched-off feature disappears from Home, More and the tab bar; nothing the user saved is deleted.
- The defaults only apply until settings are saved for the first time. After that the server keeps every switch as saved in `backend/data/config.json`, so a server that was already running keeps its old switches: turn the newly default features (Guru Granth Sahib, The Gurus, Gurdwaras, Baby names) on there by hand.
- Without a backend (`EXPO_PUBLIC_API_URL` unset) the app uses its built-in defaults.
- Before switching on Listen, Calendar, Learn Gurmukhi / Punjabi or Family tree, finish the content checks listed for them in `docs/CHANGELOG.md` (Learn Gurmukhi / Punjabi: `docs/LEARN-GURMUKHI-PUNJABI.md`; Family tree: `docs/FAMILY-TREE.md`). Before switching on Learn Harmonium, do the real-phone checklist in `docs/HARMONIUM.md`.

## Screenshots
There are no screenshots in the repo yet: no original app icon or artwork exists, and the store screenshots will be taken from a device build (see `docs/STORE-CHECKLIST.md`). When they are added, they should show the features that are on by default: Home, Hukamnama, Nitnem, Simran, Sakhis, Guru Granth Sahib, The Gurus, Gurdwaras and Baby names.

## 3. Deploy for real use
- Host `backend/` on any Node host (Render, Railway, Fly.io, a VPS) with a **persistent disk** for `DATA_DIR`, and put HTTPS in front of it. iOS and Android block plain http in release builds. If that proxy sets `X-Forwarded-For`, set `TRUST_PROXY=1` so the login throttle counts each client separately (the Docker setup already does).
- Set a strong `ADMIN_PASSWORD`. Login is rate-limited and tokens expire after 12 hours.
- Build the app with EAS: `npm i -g eas-cli && eas build`. Replace the bundle ids in `app.json` and add your own icon and splash.

## What is not verified
The backend tests, the app's logic tests and the type check run on every change, and the BaniDB mappers and bani ids were checked against the live API (`node scripts/check-banidb.js`). Not yet checked on a real phone: background audio, notifications, location permission prompts and the splash screen. Docker has not been built. Content still waiting for review is listed in `docs/CHANGELOG.md`.

## Not included on purpose
No third-party audio, images or text is bundled. See CONTENT_LICENSING.md.
