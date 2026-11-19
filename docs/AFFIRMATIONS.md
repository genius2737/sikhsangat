# Positive Words (Chardi Kala) (`feat_affirmations`)

Short, kind sentences shown one at a time, with optional sound. Our own design, wording and code: no other app's layout, text or audio is used.

**Off by default.** `feat_affirmations` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). Switch it on in the dashboard (App settings). While it is off, the More card is hidden and the screens say "not switched on yet".

## What it does

- **Themes**: calm, confidence, gratitude, health, focus, sleep, courage. 100 original affirmations in plain English (`src/affirmations/words.ts`), 12 to 15 per theme.
- **Player** (`app/affirmations/play.tsx`): one line at a time with a gentle fade (no fade with Reduce Motion on). Speed (slow, normal, quick; long lines get extra time), text size, five colour choices, dark mode, Punjabi under the English if wanted. The full list of words is always on screen below the player, with the current line highlighted, and again in **What's playing** (list, current line, mode, voice and its volume, background sound and its volume, sleep timer).
- **Sound, all optional and free**:
  - the phone's voice (`expo-speech`), reading the same words, with its own volume;
  - **my own voice**: record any line (`expo-audio` recorder). The file is moved into the app's private storage (`affirmations-voice/` in the document folder) and is never uploaded. Lines without a recording use the phone's voice;
  - **background sound**: a Library track (search) or a kirtan track from the dashboard, streamed from its own link on the app's player, looping. Nothing is downloaded or stored on the phone or the server.
- **Keeps playing** with the screen off or the app in the background while a sound is playing (the background player has lock-screen controls). Where we are is worked out from the time played, so late timers never put words and voice out of step. If only the phone's voice is used, some phones pause speech in the background (said plainly in the app).
- Loop or play once, in order or shuffled (a new order each round), sleep timer (10 to 60 minutes), keep the screen on, and an optional daily reminder through the existing local notifications (`setFeatureDaily` in `src/notifications.ts`; tapping it opens Positive Words).
- **My lists**: write your own lines, edit, reorder, delete, rename lists, or copy a theme into a list. Kept on the phone (AsyncStorage `sangat-saathi:affirmations:v1`).
- **Send to TV** (in one of your lists, when the app has a server): sends a plain-text copy of the list to the separate TV app, under the code the TV shows. The copy is kept on the server for 30 days and never changes the phone list. See `docs/TV.md`.

## Modes and safety

All volumes are capped at 80% of the phone's own volume (`SAFE_MAX`). Nothing in the app makes tones: every sound is ordinary speech or a normal audio track.

- **Normal**: the volumes the person chooses.
- **Whisper**: the voice sits under the background sound (40% of it), but never below `WHISPER_MIN` (15%), so it is audible to anyone who listens for it.
- **Silent (Experimental)**: hidden until the person turns on "Show the Experimental Silent mode" and confirms. The voice plays at 2% under the background sound (itself capped at 50%) while each line shows briefly on screen (at least 1.5 s, at most one new line every few seconds: nothing blinks quickly). Without a background sound it falls back to Normal. It is labelled plainly: "Experimental: you will not hear it, and its effects are not scientifically proven." The app makes no claim that it works, and saved settings never switch it back on by themselves.

At first use the app shows a short note, which must be accepted before anything plays: this is for encouragement, not a replacement for professional help, and not to be used while driving. The words and screens make no medical, therapeutic or guaranteed claims (checked by the tests).

**Gurbani is never used as looping affirmation text.** The built-in lines are everyday encouragement. Lines written by the person that contain Gurbani verse marks (॥), ੴ or the Gurmantar are refused with a gentle note (Simran is the place for Naam), and are dropped from saved lists.

## For a reviewer

- **Punjabi**: every Punjabi line is our own first version and is marked `paStatus: 'needs-review'`. Most are written to read the same for any speaker (no he/she verb endings). Please check wording and tone, then change the status to `'reviewed'`.
- Try on a real phone: background playback with the screen off (with a background sound, and with the phone's voice only), recording and playing back a line, the reminder, and the Silent mode volumes.

## Files

- `src/affirmations/logic.ts` pure logic (timing, mix, colours, saved state, lists); `words.ts` the 100 lines; `strings.ts` all text.
- `src/affirmations/storage.ts` phone storage and recordings; `player.ts` the player; `components.tsx` shared pieces, background-sound picker, recorder.
- `app/affirmations/` screens: `index`, `play`, `settings`, `lists`, `list`.
- Tests: `npm run test:affirmations` (`src/affirmations/logic.test.mjs`, also run by `npm test --prefix backend`).
