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

(Status sections below are updated as steps are finished.)
