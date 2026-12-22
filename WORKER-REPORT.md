# Worker report: Learn Harmonium home, progress and tutor (`feat_harm_home`)

Branch `feature/harm-home`. Switch `feat_harm_home`, **off** by default. Updated 22 Dec 2026.

## What already existed (read before building)

- **Learn Harmonium** (`feat_harmonium`): `app/harmonium/*` (home `index.tsx`, `step`, `play`, `instrument`, `practice`,
  `lesson`, `missed`, `key`, `glossary`, `shabads`, `shabad`), `src/harmonium/*`.
  - Course: `src/harmonium/course.ts`, chapters H1 to H10, plus H11 to H13 with `feat_harmonium_course_v2` (taal, own Sa
    and singing, daily riyaz). Each step opens after the one before. Lessons, exercises and melodies are in
    `src/data/seed/harmonium_{lessons,exercises,melodies}.json`, all written for the app. Exercise types: finger,
    octave, scale, alankar (15), notation, komal-tivra, rhythm, voice, chord. There is a "chord" type in the seed; this
    part does not touch it (no chords).
  - Progress (`useHarmonium`, `src/harmonium/hooks.ts`): steps done, practice `days`, and a streak with one forgiven
    day (`streak` in `src/learn/logic.ts`). All kept on the phone.
- **Tutor / guidance**: there is **no AI service** for the harmonium. Ask AI (`backend/ask.js`) does not cover it. The
  tutor is rules on the phone:
  - `src/harmonium/coach.ts` + `coachUi.tsx`: Listen to me (microphone pitch through expo-audio's stream, nothing
    recorded), the wrong-key hint ("the white key just left of Ga") and the missed-notes log behind "Practice what I missed".
  - `src/harmonium/tutor.tsx`: drawn keyboard and harmonium, bellows pad, Listen and the words boxes on each step.
  - `src/harmonium/landscape.ts` (`feat_harmonium_tutor_landscape`): one-line tutor on the sideways screens.
- **Sounds**: `assets/harmonium/*.wav`: 48 synthesised reed notes (G2 to F#6) and two clicks, bundled in the app
  (`src/harmonium/sounds.ts`, made by `scripts/make-harmonium-sounds.js`). They are synthesised, not recordings.
- **Shabad tune guides (singpitch)**: `backend/singpitch.js` reads `DATA_DIR/singpitch/<track>.json`. Each file is the
  ragi's pitch, measured on the owner's PC (Demucs then pYIN), with `deployable: yes|no`. `backend/shabadnotes.js`
  (`feat_harmonium_shabads`) turns the deployable ones and the line timings into sargam lessons. Each lesson is marked
  "to be checked by a teacher" until checked in the dashboard. Gurbani lines come from BaniDB. `src/harmonium/useShabads.ts`
  is the only network call in the area, and it keeps the last good list on the phone.

## Done

All of it is behind `feat_harm_home`. With the switch off, every screen reads and behaves exactly as before.

- **Home entries** (`src/harmhome/logic.ts` `ENTRIES`): 30-day course `/harmonium/days` (`feat_harm_course`), Guided
  play `/harmonium/guided` (`feat_harm_guided`), Drone and patterns `/harmonium/drone` (`feat_harm_drone`), Timing game
  `/harmonium/game` (`feat_harm_game`). Each appears **only when its own switch is exactly `on`**. A switch that does
  not exist yet counts as off. Those screens are built by the other workers. If their routes or switch names differ,
  change only the `ENTRIES` row.
- **Progress card** on the home: days of practice (Learn Harmonium's days plus days with 30 s or more on a playing
  screen), time practised (total and this week), the practice streak with the lit diya (one missed day forgiven, as
  in Learn Gurmukhi), and the best game score (shown only while `feat_harm_game` is on). Kept on the phone in
  AsyncStorage (`sangat-saathi:harmhome:v1`). Saved data of any shape is cleaned, never thrown. "Clear my progress"
  also clears it.
  - Time practised: `usePracticeClock` in `useInstrument` counts while a playing screen is open and the app is in
    front. It saves every 30 s, when the screen closes and when the app goes to the background. One save adds at most
    90 s, so a stuck clock cannot run it up, and a day counts at most 6 h.
  - Best score: **for the timing-game worker:** call `recordGameScore(score)` from `src/harmhome/store.ts` at the end
    of a round. Only a new best is kept.
- **Daily practice reminder** through the existing `setFeatureDaily` (`src/notifications.ts`). It is off by default,
  with a time picker. A tap opens `/harmonium`, which was added to the reminder routes. If notification permission is
  refused, the switch goes back off and the screen says why. On the website it says reminders need the phone app.
- **Tutor tip that fits what the learner is doing** (`tutorTip`): on the home, the note missed most (two or more
  misses), else the next step's chapter (H1 to H13), else a gentle word if there was no practice today. On the step
  screen, the chapter's tip. On the play screen, the pattern type's tip (alankar, scale, notation ...), or Waiting
  mode after 4 or more slips. `where: 'drone'` and `where: 'game'` tips are ready for those screens:
  `<TutorTip x={x} where="drone" />`.
- **Punjabi and Hindi**: the home, the card, the tip, the entries and the reminder, through `useHarmText`
  (`src/harmhome/strings.ts`, 122 strings). They are used only while `feat_chrome_i18n` and `feat_harm_home` are on;
  otherwise English.
- **Offline**: checked by test. In `app/harmonium`, `src/harmonium` and `src/harmhome` the only network call is the
  shabad list, which is cached on the phone. Sounds, lessons, exercises and melodies are bundled. The new parts use no
  network at all.
- **Switch wired** in `src/content.tsx` DEFAULT_CONFIG, `backend/server.js` CONFIG_FIELDS, `backend/admin.html`
  FEATURE_INFO, `backend/adminpreview.js` and `docs/FEATURE-SWITCHES.md`.
- **Tests**: `npm run test:harm-home` (`src/harmhome/logic.test.mjs`, 25 tests; also run by backend `test.js`).
- **Native reader list**: `docs/HARMONIUM-NATIVE-READER-LIST.md`. It holds every string, the words most in doubt, and
  what is still English only. A test keeps it in step with the code.

## Checks run (22 Dec 2026)

- `npm run typecheck`: passes.
- `npm run test:harm-home` 25/25; notifications 29/29; harmonium 26; Start here 17; design rules 14.
- Backend `npm test`: every file in the chain except `test.js` passes, and every `src/**/*.test.mjs` passes, run one
  at a time. `backend/test.js` stopped at "behind a proxy": that block starts a second server and waits a **fixed
  1.2 s**, but on this PC, with other workers running, `server.js` took **9.5 s** to start, so the fetch is refused.
  This is in that test's timing, not in this change: the only backend edits here are one `CONFIG_FIELDS` row, one
  dashboard help line and one preview row. I did not change the test, since it is a shared file and tests must not be
  loosened. Suggested fix for its owner: wait for the server to answer, as the first server in the same file already
  does. Run `cd backend && npm test` again on a quiet PC.
- Second session (22 Dec 2026): `npm run typecheck` passes again and `npm run test:harm-home` is 25/25. Backend
  `npm test` could not be started in this session (the command was not allowed). It still needs one full run.

## Left to do / not possible here

- The course content (step explanations, lessons, glossary, coach hints) and the other Learn Harmonium screens are
  **English only**. Translating them needs a harmonium teacher and a native reader, and the course is not my part.
  Listed in the native reader doc.
- The four entry screens belong to other workers. Their entries stay hidden until those switches exist and are on.
- No AI-model tutor: none exists for the harmonium, and adding one would need a service and key. The tips are rules on
  the phone, as the existing coach is.

## Needs a phone

- Reminder: switch on, allow notifications, set a time a minute ahead, close the app, check it arrives and that a tap
  opens Learn Harmonium. Check that refusing permission puts the switch back off.
- Practice clock: open Play freely for 2 minutes, go back, check the time practised. Send the app to the background
  and check that the time stops.
- Layout of the card at large text sizes (the Who is learning age setting) and in dark mode.

## Needs a native Punjabi / Hindi reader

- All 122 drafts in `docs/HARMONIUM-NATIVE-READER-LIST.md`, the doubtful words first (key, step, streak, bellows,
  drone, sargam spellings such as ਮ or ਮਾ).

## TEACHER TO CHECK

- The 13 chapter tips and 8 pattern tips in `src/harmhome/logic.ts` (`CHAPTER_TIP`, `TYPE_TIP`). Each is a short
  practice tip; please confirm each one is sound advice. In particular:
  - H3 and octave: "Sa is the white key just left of the group of two black keys". This matches the course's own step,
    but it is true only while the Sa selector is at C.
  - H5 / komal-tivra: "A komal note is the black key just before its white key. Tivra Ma is the black key just after Ma."
  - H2: bellows advice, "long and even strokes".
  - Drone tip: "listen for the beating to slow down and disappear".
  - H12: "find a Sa comfortable for your voice, then set the Sa selector to match".
- The rule that 4 slips in a piece suggest Waiting mode, and that 2 misses of one note make it the home tip.
