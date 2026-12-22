# Worker report: Falling notes timing game (feat_harm_game)

Branch `feature/harm-game`. Learn Harmonium part: notes fall toward the keyboard and the learner taps the right key
as each one reaches it.

## What already existed in Learn Harmonium (read first, built on)

- `src/harmonium/logic.ts`: keys (key 0 low Sa, key 12 middle Sa, `KEY_COUNT`), the Sa selector (`shift`), sargam
  notation parser (`parseSargam`), `schedule()` (notes in time from a bpm), keyboard layout and `keyAt()`, key labels.
- `src/data/seed/harmonium_exercises.json`: 15 alankar exercises (app-written practice patterns) plus practice melodies.
- `src/harmonium/shabads.ts`, `useShabads.ts`, `backend/shabadnotes.js` (feat_harmonium_shabads): shabad lessons the
  server works out from Library recordings that have a deployable tune guide (singpitch files). Each line carries its
  BaniDB Gurmukhi (`gur`) and a sargam notation. Every lesson says "to be checked by a teacher" until checked in the
  dashboard. `shabadPiece()` turns a line, or the whole shabad, into a playable piece.
- Guidance: `src/harmonium/coach.ts` (microphone pitch with YIN, kind wrong-key help, Practice what I missed),
  `src/harmonium/tutor.tsx` (landscape tutor line, feat_harmonium_tutor_landscape), `course.ts` (H1 to H13 steps).
  There is no AI model in Learn Harmonium: the "tutor" is rule-based and runs on the phone.
- Sound: `assets/harmonium/*.wav` (one looping WAV per pitch), played by `src/harmonium/audio.ts` through
  `sounds.ts`; `useKeySound()` in `screens.tsx` plays a key with the learner's Sa.
- Screens: `app/harmonium/*` (home, instrument, practice, play, shabads, shabad, ...). Landscape helpers in
  `landscape.ts` / `orientation.ts`. Saved data via `makeStore()` in `hooks.ts` (AsyncStorage, phone only).

## Done

- `src/harmonium/game.ts` (pure logic, no React): six speeds 0.25x to 1.5x; a song built from a piece with `schedule()`
  and a lead-in; tap windows (perfect 100 ms, good 250 ms, ok 450 ms, never wider than half the gap to the next
  note, so one tap can only belong to one note); misses, stray taps, score with a combo multiplier up to double;
  summary (accuracy = hits / (notes + stray taps), early/late leaning); kind result words; next speed suggestion;
  the board plan (one octave, wider when the keys stay touchable, or folded into one octave on the same swara);
  best-score record per piece and speed, read back safely from any saved text, capped at 300 entries.
- Sources: alankar exercises with single notes only, and the shabad lines (and whole shabads) that already have
  notes from the tune guides. Pieces with a chord are never offered. No new tune or text was written.
- `src/harmonium/gameStore.ts`: best scores in AsyncStorage on the phone. Nothing is sent anywhere; the game works
  offline (alankars are bundled; shabads use the copy `useShabads` keeps on the phone).
- `app/harmonium/game.tsx` (list: speed, alankars, shabads grouped, best per row), `app/harmonium/game-play.tsx`
  (ready, play, result: score, accuracy, perfect/good/early-or-late/missed/stray, longest run, new best),
  `src/harmonium/GameBoard.tsx` (falling board and keys from the same plan; multi-touch like Keyboard.tsx; with a
  screen reader each key is a button). Stops on leaving the app or turning the phone. Asks for sideways like the
  other playing screens, with "Play upright anyway".
- Learn Harmonium home: a "Falling notes" row, only when the switch is on.
- Ang reference: each shabad line now carries its `ang` (1 to 1430) from the kirtan line data (BaniDB), small additive
  changes in `backend/shabadnotes.js` (`angOf`, set in `transcribe`, refreshed for kept lessons, passed by `publicOf`)
  and `src/harmonium/shabads.ts` (`ShabadLine.ang`, parsed safely). The game list shows "On Ang N" (or "On Ang N to M")
  under each shabad title, and the ready screen under the Gurmukhi lines. Lessons saved before this get their Ang the
  next time the server works the lessons out (kept lessons are refreshed from the kirtan files in `makeLessons`).
  Tests in `backend/shabadnotes.test.js` and `src/harmonium/game.test.mjs`.
- Switch `feat_harm_game`: `src/content.tsx` DEFAULT_CONFIG, `backend/server.js` CONFIG_FIELDS and MVP_ON (finished, so on),
  `backend/admin.html` FEATURE_INFO, `backend/adminpreview.js`, `docs/FEATURE-SWITCHES.md`.
- Strings: English, Punjabi, Hindi in `src/harmonium/gameStrings.ts`, joined into `src/chrome/strings.ts`; the game
  screens are added to `src/chrome/strings.test.mjs` so every shown sentence must have all three.
- Tests: `src/harmonium/game.test.mjs` (23 tests: timing windows, hits, misses, stray taps, nearest note, score and
  combo, accuracy, leaning, board plan and folding, best record, parsing bad saved data, every seed alankar at every
  speed, shabad sources). `npm run test:harmonium-game`.

## Checks run

- `npm run test:harmonium-game`: 25 ok. `src/harmonium/shabads.test.mjs`: ok. `backend/shabadnotes.test.js`: ok.
  `src/chrome/strings.test.mjs`: ok. `src/a11y.test.mjs`: 18 ok. `npm run typecheck`: ok. `cd backend && npm test`:
  every file passed (2026-12-22).

## Left to do / known gaps

- The Shabads screens of the Shabads part (`app/harmonium/shabads.tsx`, `shabad.tsx`) could now show the same Ang
  (the data is there); not done here because those screens belong to another part.
- Merge note: `backend/shabadnotes.js` and `src/harmonium/shabads.ts` got small additive edits (an optional `ang`
  per line). If the Shabads worker changed the same lines, keep both.
- Zero shabads appear until Library recordings have deployable tune guides (same as feat_harmonium_shabads).

## Needs a phone

- Tap latency: the windows assume touches arrive within about 30 ms. Try 1x and 1.5x on a low-end Android; if good
  taps grade "late", a small calibration offset would be the next step (not built: needs a measurement first).
- Smooth falling at 60 fps (one requestAnimationFrame loop with React state) on an older phone.
- Multi-touch on the game keys, sound on each tap, and the sideways prompt on iPhone and Android.
- Screen reader (TalkBack / VoiceOver): each key is a button; timing play with a screen reader is hard by nature.

## TEACHER TO CHECK

- Using alankars and shabad lines as a timing game at all: is tapping each note on the beat good practice, and are
  the shabad notes (still marked "to be checked by a teacher") suitable to practise at 1.25x and 1.5x?
- Folding: a tune wider than the screen is shown in one octave on the same swara. Is that acceptable for practice?
- "1x is the pace of the piece itself": the bpm comes from the exercise or from the tune guide.
- The Ang shown for each shabad comes from the kirtan line data; a native reader should confirm it on one or two
  shabads against BaniDB once lessons exist.
- Words: "ਸੁਰ / सुर" for a note, "ਚਾਬੀਆਂ / कुंजियाँ" for harmonium keys, "ਅਲੰਕਾਰ / अलंकार", "ਲਗਾਤਾਰ / लगातार" for combo.

## Needs a native Punjabi and Hindi reader

- Every entry in `src/harmonium/gameStrings.ts` (about 77 sentences) is new and unchecked, including "ਅੰਗ {n} / अंग {n}"
  and "ਅੰਗ {from} ਤੋਂ {to} / अंग {from} से {to}".
- The screen-reader labels inside `src/harmonium/GameBoard.tsx` are English only, as in the existing `Keyboard.tsx`.
