# Sangat Saathi

An original Sikh companion app (React Native + Expo) with its own backend and a desktop admin dashboard.

## Features
Every feature has a `feat_*` switch. 64 are on by default (`MVP_ON` in `backend/server.js`), the rest are off, and 7 newer sections wait for the owner's review (`backend/review.js`). The full list, with each default, is in [docs/FEATURE-SWITCHES.md](docs/FEATURE-SWITCHES.md). For a plain-English overview, see [docs/OWNER-GUIDE.md](docs/OWNER-GUIDE.md).

The main sections that are on by default:
- **Hukamnama**: today's Hukamnama from Sri Harmandir Sahib (via BaniDB), cached for offline reading.
- **Nitnem**: the daily banis with Ardas at the end, with your place and "Read today" remembered. **Amritvela routine**: your own morning banis in your own order.
- **Simran**: a tap counter with a daily goal, a gentle streak and 7-day history.
- **Sakhis**: short stories from Sikh history, written in our own words.
- **Guru Granth Sahib**: read by Ang, jump to an Ang, first-letter search, bookmarks, recent Angs offline, and Sehaj Paath (Giani Mehnga Singh).
- **Gutkas and Pothi Sahib, Granths and Banis**: every bani BaniDB lists, grouped in folders, with a sections pane in each reader.
- **The Gurus** and **Sikh History**: the ten Gurus with a timeline, life summaries, teachings and related sakhis.
- **Gurdwaras**: find Gurdwaras near you or in a city (OpenStreetMap data), with directions.
- **Baby names**: Sikh names with meanings, Gurmukhi, pronunciation, a shortlist, and a button for the first letter of today's Hukamnama.
- **Listen**: Radio (official streams and players) and Kirtan, the **Library** (SikhLive.com recordings, streamed, with permission), the **Kirtan library** by raga and ragi, Katha, Videos and Paath audio. The Library needs an import first: `node scripts/import-library.js <path to csv>` (see `docs/DEPLOY.md`). The app keeps text and links only and streams each track. A track is stored on the phone only when someone taps Save for offline.
- **Learn Gurmukhi** (letters, Painti Akhri chart, letter sounds) and **Sing Kirtan** tools in kirtan karaoke (tune guide, sing after the ragi, slower practice, music only, practice log).
- **Pangti of the day**, the **Today** block on Home, calendar **reminders**, the **Gurbani alarm**, the **Credits** page, and a side menu on wide screens.

Built but off by default (switch on from the dashboard when ready). Each one waits for a check:
- **Calendar**: Gurpurabs and events. Off until the dates are confirmed with the sangat's Gurdwara committee (`docs/AUDIT-FOLLOWUP.md`, M12).
- **Learn Harmonium** (`feat_harmonium`): a playable three-octave harmonium (multi-touch, Sa selector, Sa and Pa drone, bellows, metronome and taal clap guide), ten lessons from the first note to simple tunes, three more chapters toward kirtan, and on-phone key recording. The sounds are synthesised by `scripts/make-harmonium-sounds.js`. Off until tested on a real phone. See `docs/HARMONIUM.md`.
- **Learn Gurmukhi / Punjabi, whole section** (`feat_games`): a step by step course, ten levels from sounds to words to reading, and five bubble games for ages 4 to 60+, with spaced review and a placement check. Off until a Punjabi speaker checks the words, sentences and passages. See `docs/LEARN-GURMUKHI-PUNJABI.md`.
- **Family tree** (`feat_familytree`): build your own family tree from one person, with Punjabi relation names in Gurmukhi and English, backup files and a printable PDF. Everything stays on the phone: no server, no account. Off until a Punjabi speaker checks the relation names. See `docs/FAMILY-TREE.md`.
- Others, among them Kirtan Pothi, Gentle reminders (affirmations), Search, Accounts, Points, Feedback, Welcome tour, News, Ask Sangat Saathi (needs `ASK_AI_KEY`) and Today's Hukamnama with SGPC audio (`feat_daily_hukamnama`). See `docs/FEATURE-SWITCHES.md`.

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
ADMIN_PASSWORD=choose-a-strong-one node server.js     # PowerShell: $env:ADMIN_PASSWORD="choose-a-strong-one"; node server.js
npm test                    # in a second window: backend tests and most of the app's logic tests
```
`npm test` runs the list in `backend/package.json`. More checks are the `test:*` scripts in the root `package.json`. Without `ADMIN_PASSWORD` the server uses `change-me` and accepts dashboard sign-ins only from the same computer (localhost).
Or run it in Docker: see `docs/DEPLOY.md`. The Docker files (`backend/Dockerfile`, `docker-compose.yml`, `.env.docker.example`) have no recorded build or run, so treat them as untested.
Open http://localhost:4000/admin and sign in. From there you can add, edit and delete the content lists (sakhis, gurus, radio stations, kirtan, calendar events, baby names, announcements, Learn and Harmonium content, official links and more). Under **App settings** you can switch features on or off, rename the app, change the accent colour and show a maintenance banner. **Feature check** and **App screens (Preview)** show what the app shows (`docs/ADMIN-PREVIEW.md`).
Data is stored as JSON files in `backend/data/` (back this folder up). Set `DATA_DIR` to move it. Every environment setting the server reads is listed in `.env.example`.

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
- **MVP features** are on by default; **Extras** are off by default. Either kind can be switched on or off. Six link switches (`ALWAYS_ON` in `backend/server.js`) are always on and cannot be switched off.
- Flip a switch and press **Save settings**. Phones pick up the change the next time they refresh content (on launch, or within 5 minutes). A switched-off feature disappears from Home, More and the tab bar; nothing the user saved is deleted.
- **Save settings** writes every switch to `backend/data/config.json`. From then on the server keeps each switch as saved, even if its default in the code changes later. A server that was already running therefore keeps its old values for switches whose default has since become on (for example Listen, Radio and Library, on by default since 20 Dec 2026), so turn those on there by hand. A switch added to the code after the last save starts at its code default.
- Without a backend (`EXPO_PUBLIC_API_URL` unset) the app uses its built-in defaults (`DEFAULT_CONFIG` in `src/content.tsx`).
- Before switching on Calendar, Learn Gurmukhi / Punjabi (whole section) or Family tree, finish the content checks for them (`docs/AUDIT-FOLLOWUP.md`, `docs/LEARN-GURMUKHI-PUNJABI.md`, `docs/FAMILY-TREE.md`). Before switching on Learn Harmonium, do the real-phone checklist in `docs/HARMONIUM.md`.

## Screenshots
There are no screenshots in the repo yet. The app icon, adaptive icon and splash picture exist (`assets/icon.png`, `assets/adaptive-icon.png`, `assets/splash-icon.png`; see `docs/STORE-SETUP.md`). The store screenshots will be taken from a device build (see `docs/STORE-CHECKLIST.md`). They should show features that are on by default, such as Home, Hukamnama, Nitnem, Simran, Sakhis, Guru Granth Sahib, The Gurus, Gurdwaras and Baby names.

## 3. Deploy for real use
- Host `backend/` on any Node host (Render, Railway, Fly.io, a VPS) with a **persistent disk** for `DATA_DIR`, and put HTTPS in front of it. iOS and Android block plain http in release builds. If that proxy sets `X-Forwarded-For`, set `TRUST_PROXY=1` so the login throttle counts each client separately. In the Docker setup it defaults to 0; set it to 1 in `.env` only with the `https` profile (Caddy) and `BACKEND_BIND=127.0.0.1`.
- Set a strong `ADMIN_PASSWORD`. Login is rate-limited and tokens expire after 12 hours.
- Build the app with EAS: `npm i -g eas-cli`, then `eas build --platform android --profile preview` for a test APK (profiles in `eas.json`; steps in `docs/PHONE-TEST.md`). The bundle id in `app.json` is `com.sangatsaathi.app`; change it if you publish under another id.

## What is not verified
The backend tests, the app's logic tests and the type check run on every change. The BaniDB mappers and bani ids were checked against the live API again on 23 Dec 2026 with `node scripts/check-banidb.js`: every endpoint and all 8 Nitnem ids passed. The script's own count check still expects 7 Nitnem entries, so it reports 1 FAIL because Ardas is now the 8th. Not yet checked on a real phone: background audio, notifications and the Gurbani alarm, location permission prompts, the microphone, the harmonium and the splash screen (`docs/OWNER-GUIDE.md` has the full list). Docker has no recorded build or run. On a Windows checkout, 3 test files fail in `npm test`: two because of CRLF line endings, one because of how it builds a file path (see `docs/NEEDS-HUMAN-docs.md`). Content still waiting for review is listed in `docs/CHANGELOG.md` and `docs/AUDIT-FOLLOWUP.md`.

## Not included on purpose
No third-party audio is bundled: recordings are streamed from their source or kept on the owner's server. The only third-party pictures and fonts are ones with a clear open licence, each listed in `src/credits/records.ts` and on the app's Credits page. See CONTENT_LICENSING.md.
