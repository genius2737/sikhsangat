# WORKER REPORT: 30-day course (`feat_harm_course`)

Branch `feature/harm-course`. Only my own files plus small additive edits to shared files (listed at the end).

## What already exists (read before building)
- **Learn Harmonium** (`feat_harmonium`, docs/HARMONIUM.md): screens in `app/harmonium/` (home, `step`, `lesson`, `play`, `instrument`, `practice`, `shabads`, `shabad`, `missed`, `glossary`, `key`); rules in `src/harmonium/logic.ts` (tested); saved progress in `sangat-saathi:harmonium:v1` (`pieces[id].passed`, `steps`, `days`).
- **Start here tutor**: 27 steps H1 to H10 (+ H11 to H13 behind `feat_harmonium_course_v2`) in `src/harmonium/course.ts`. Each step opens only after the one before it. Course steps are English only (Punjabi words marked "needs review").
- **Exercises and melodies** (`src/data/seed/harmonium_*.json`): 47 exercises (alankars `al-01`..`al-15`, scales, komal/tivra, taals, holds) and 12 app-written melodies. `play?id=<piece id>` plays any of them (Listen / Waiting / Slow, pass = notes in order). The brief says songs are shabads only, so the course uses **no** app-written melody.
- **Shabad tune guides**: `backend/shabadnotes.js` works out sargam for about five shabads from Library recordings that have a tune guide (`backend/singpitch.js`, `feat_sing_guide`). Served at `/api/harmonium/shabads`, cached on the phone by `src/harmonium/useShabads.ts` (so they open offline once fetched). `app/harmonium/shabad.tsx` plays the ragi line, then the line on the keys. A line is a piece `shabad:<id>:<line number>`; the whole shabad is `shabad:<id>:all`. They stay marked "to be checked by a teacher" until checked in the dashboard.
- **Coach / "AI tutor"**: no AI service. `src/harmonium/coach.ts` is pure rules (hints on a wrong key, "Show me", Listen to me with a YIN pitch detector, Practice what I missed). Nothing to change; the course reuses it by sending learners to `step` and `play`.
- **Sounds**: 48 synthesised reed notes G2 to F#6 plus `tick`/`tock` in `assets/harmonium/*.wav` (made by `scripts/make-harmonium-sounds.js`, no recordings). Drone, bellows (drag bar = volume, pump mode), metronome and taal guide are in `src/harmonium/components.tsx`, used on `instrument`.
- **Language**: app language is `useAppLang()` ('en' | 'pa' | 'hi'). The pattern for Punjabi and Hindi text is a `strings.ts` with English as the key, switched by `feat_chrome_i18n` (e.g. `src/alarm/strings.ts`).
- Other workers' exercise screens (drone, game, ...) were not in this folder when I started (no new files under `app/harmonium/` in any worker folder).

## Design of the 30-day course
- Data `src/harmcourse/days.ts` (30 days, text in en/pa/hi), rules `src/harmcourse/logic.ts` (unlock, today, status, route fallback), saved progress `src/harmcourse/store.ts` (`sangat-saathi:harmcourse:v1`, phone only, works offline), screens `app/harmonium/days.tsx` (days done / today / locked) and `app/harmonium/day.tsx`.
- Order: sargam and names (days 1-6), checkpoint 1; hand position and rhythm (8-13), checkpoint 2; komal/tivra, bellows, loud and soft (15-20), checkpoint 3; alankars (22-25); shabads with tune guides (26-29); final checkpoint 30. Single notes, then sargam patterns, then shabad lines.
- Day n opens only when day n-1 is finished. A day with a practice piece finishes only once that piece is passed on the `play` screen; a day without one (reading, bellows, loud and soft) finishes with the learner's own "I practised this" button. Checkpoints need all their pieces passed.

## Done
1. Read what exists and wrote it above (commit 2138987).
2. 30 days in en/pa/hi, unlock rules, route fallback, tests (`npm run test:harm-course`, 27 tests) (b6e0a7d).
3. Screens `app/harmonium/days.tsx` (done with date / today / locked, in four parts, progress bar, start again with a confirm step) and `app/harmonium/day.tsx` (what to do, tip, practice pieces linked to `play`, shabad page link, Start here link, Finish); a 30-day course button on the Learn Harmonium home; screen words in `src/harmcourse/strings.ts` (f2fa90c).
4. Switch `feat_harm_course` flipped on: `MVP_ON` in backend/server.js, DEFAULT_CONFIG in src/content.tsx, docs/FEATURE-SWITCHES.md, dashboard preview entry in backend/adminpreview.js, plus a test that keeps all of these in step. It still shows nothing while `feat_harmonium` is off.

Checks run on 2026-12-22: `npm run test:harm-course` 27 passed, `npm run test:harmonium` 26 passed, `cd backend && npm test` passed, `npm run typecheck` clean. (One backend run failed once with ECONNREFUSED in test.js's second-server login test, which waits a fixed 1.2 s for a server to start. It passed on the next two runs, so it is timing on a busy machine with other workers, not this change.)

## Exercise screens from other workers (link by route, with fallback)
`TOOL_ROUTES` in `src/harmcourse/logic.ts` names `/harmonium/bellows`, `/harmonium/dynamics`, `/harmonium/rhythm` and `/harmonium/drone`. None exist in this folder, so every tool button opens `/harmonium/instrument` (keys, bellows, drone, metronome), which does all of those today. **When merging:** once a worker's screen lands, add its route to `AVAILABLE_ROUTES` (the test checks every listed route has a file in `app/`), and the course switches to it.

## Left to do / notes for merging
- `src/harmcourse/logic.test.mjs` runs as `npm run test:harm-course` (root package.json). It is not in the long `backend` `npm test` line, so I don't add a conflict on that one shared line. Whoever merges can add `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON ../src/harmcourse/logic.test.mjs` to it.
- Days 26 to 30 need shabads with tune guides on the phone (`/api/harmonium/shabads`, fetched once, then offline). Until then each of those days uses an alankar, and the day says so.

## Needs a phone
- Walk days 1 to 30 on a real phone: the lock, Finish after pieces are passed on `play`, back navigation, the saved date, and Start again.
- Turn off the network after the shabads are fetched once, and check days 26 to 30 still open their shabad lines.
- Screen reader: the day rows say day, name, status, and "Opens when day n is finished".

## Needs a native Punjabi / Hindi reader
- Every day's title, how-to and tip in `src/harmcourse/days.ts` (pa, hi) and every screen word in `src/harmcourse/strings.ts` are my drafts. They show only while `feat_chrome_i18n` is on, as other translated screens do.

## TEACHER TO CHECK
- Order of the course: names (1-6), sitting and fingers, beat and holds (8-13), komal Re/Ga, tivra Ma, scales Kafi, Bhairav, Yaman (15-17), bellows and loud/soft (18-20), alankars 1, 2, 3, 5, 7, 11, 14 (22-25), shabads (26-29).
- The wording of every how-to and tip: the sargam names in Gurmukhi and Devanagari (ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ / सा रे ग म प ध नि), the octave words (ਸਪਤਕ), komal/tivra, which finger plays which note, bellows advice, and the word for checkpoint (ਪੜਾਅ / पड़ाव).
- Whether the checkpoints test the right things (7: octaves, up, down, up and down; 14: five-note walk, holds, rests, mixed rhythm; 21: Kafi, all komal notes, mixed rhythm; 30: alankar 12 plus the second line of each of the two shabads).
- The shabad notes themselves are already marked "to be checked by a teacher" in the app until checked in the dashboard (Harmonium shabads). The course adds no Gurbani text: lines and Ang come from the shabad data, which comes from BaniDB.
