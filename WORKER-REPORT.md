# WORKER-REPORT: Drone and practice reference (`feat_harm_drone`)

Branch `feature/harm-drone`. Part: a tanpura-style drone, a sargam pattern trainer, a microphone check of a sung note.

## What already existed (read first, built on)
- **Learn Harmonium** (`feat_harmonium`, docs/HARMONIUM.md): keyboard, lessons H1 to H13, exercises, tunes, Practice, Play freely, Notation key, Words.
- **Sound engine** `src/harmonium/audio.ts` + `sounds.ts` + `assets/harmonium/*.wav`: 48 synthesised reed notes G2 to F#6 as steady loops (expo-audio players), two metronome clicks. No tanpura or pluck sound exists.
- **Drone that already existed**: `DroneControls` in `components.tsx` and `useInstrument` in `hooks.ts`: a held Sa and/or Pa with a 10%-step volume, saved in the shared settings (`droneSa`, `dronePa`, `droneVolume`). Also the **Sa selector** (`SaPicker`, 12 pitches G to F#), a **metronome with taal guide**, and the 15 alankars as fixed notation exercises (`src/data/seed/harmonium_*.json`).
- **Microphone pitch check that already existed**: `coach.ts` (pure-JS YIN `detectPitch`, `judgePitch`, `nearestNote`, tested) + `mic.ts`/`mic.web.ts` (expo-audio `useAudioStream`, browser `getUserMedia`) + `ListenToMe` in `coachUi.tsx` (permission explainer, meter, kind words). So the microphone check needs **no new package**: I reuse it.
- **Shabad tune guides (singpitch)**: `backend/singpitch.js` data, turned into shabad notes by `backend/shabadnotes.js` (`feat_harmonium_shabads`). They give a ragi's Sa per recording. I did not need them for this part.
- **AI tutor / guidance code**: the rule-based coach (`coach.ts`, `coachUi.tsx`, no AI service) and the Voice Tutor (`src/voice/`, scripts in English and Hindi) and `src/ask`. The coach's `ListenToMe` is what I reuse; nothing in this part calls an AI service.

## Done
- `src/harmonium/drone.ts` (pure rules) and `drone.test.mjs` (19 tests, `npm run test:harmonium-drone`, also in `backend npm test`):
  - Tanpura-style drone: four strings plucked in turn, first string Pa (usual), Ma or Ni, then Sa, Sa, low Sa; three speeds; pluck loudness curve; held style; 10% volume steps. Timing is from a fixed start so it does not drift.
  - Pattern trainer: six alankar patterns (two, three, four, five notes, every other note, step and back) going up, down or both over the shuddh scale, tempo 30 to 200 notes a minute, optional repeat.
- `src/harmonium/droneAudio.ts`: the drone's own expo-audio players (reed loops with a pluck envelope), so it never fights the settings drone of other screens.
- `src/harmonium/droneUi.tsx` and `app/harmonium/drone.tsx`: the screen "Drone and practice": Sa choice (the existing Sa selector), Start/Stop drone, sound style, first string, speed, volume; the pattern trainer under the drone with the sounding note shown; "Check my note" (pick Sa, Re ... Ni, sing; reuses `ListenToMe`, paused while the drone or pattern sounds so the phone never hears itself).
- Switch `feat_harm_drone`: default on in `src/content.tsx` and `MVP_ON`, listed in server.js, admin.html, adminpreview.js, docs/FEATURE-SWITCHES.md. Needs `feat_harmonium` on. A row "Drone and practice" appears in Learn Harmonium > Practice only when it is on; the screen shows a notice when off.
- Small edits in shared files: `hooks.ts` (`useInstrument({ ownDrone })`: no settings drone on this screen, kirtan in Listen still pauses), `app/_layout.tsx`, `app/harmonium/index.tsx` (one row), `backend/package.json` and `package.json` (test script), `src/chrome/strings.ts` (+`strings.test.mjs` file list).
- English, Punjabi and Hindi: all new words go through `useChrome` / `src/chrome/strings.ts` (Punjabi and Hindi show only when `feat_chrome_i18n` is on and the language is chosen). Note names in them use the app's own sargam spellings (course.ts, voice scripts).

## Left to do / not done
- **"Start under any practice"**: the drone can be started on its own screen, and the trainer plays over it there. It is **not** a floating drone inside every other practice screen (lessons, pieces, shabads). Those screens already have the settings Sa and Pa drone (`DroneControls`), unchanged. A shared mini-drone control on those screens would mean editing `play.tsx`, `step.tsx`, `instrument.tsx` and the shabad screens, which other workers are changing, so I left it. Say if you want it after the merges.
- The microphone check cannot be used **with the drone sounding**: the phone microphone would hear the drone and say the drone's note. The screen says so and waits. (Headphones for the drone would fix it; not detected by the app.)
- Changing tempo while a pattern plays starts the pattern again (shown in the hint).
- Settings of this screen (style, first string, speed, pattern, direction) are not saved between visits; only the Sa, volume and tempo are (they share the harmonium settings).

## Needs a phone (not run here: no phone or emulator)
1. Drone: start it in each style and speed at several Sa choices. Does the pluck sound pleasant, with no click at the loop point, no gap, steady volume for minutes? It is the reed sound pulsed in the tanpura string order, **not a real tanpura recording**; the screen says so. A real recorded tanpura loop would need an audio file with a clear licence (none exists in the repo; no new audio was added).
2. Latency and timing of the trainer notes at 40, 120 and 200 per minute, with the drone running, on a mid-range Android phone.
3. Silent switch, headphones, lock the phone and switch apps: drone and pattern must stop; kirtan in Listen must pause when the screen opens.
4. Check my note: sing Sa with the drone and pattern stopped, with a real voice and a real harmonium (35 cents counts as right; thresholds were only tested with generated tones).
5. Screen readers (VoiceOver, TalkBack): the volume and tempo are adjustable by swipe; the lit pattern and the sounding note are read.
6. Small phone (320 to 360 px) and large text.

## TEACHER TO CHECK
- The six **alankar patterns** and their names (two notes, three, four, five, every other note, step and back) and the way "coming down" is built (the same shape mirrored, from the high Sa: high Sa-Ni-Dha, Ni-Dha-Pa ...). Are these the usual practice patterns, in a good order, and is a mirrored descent the usual one? Should a rest or a repeat of the group come between groups?
- Patterns use only shuddh notes from Sa to the high Sa; no komal or tivra.
- Tuning of the first string: **Pa** (usual), **Ma** or **Ni** "for a tune that leaves out Pa". Is Ma / Ni the right choice (and the right octave: the note below middle Sa), and is the Ma / Ni wording right?
- The drone strings **Pa, Sa, Sa, low Sa** and the pluck speeds (1.5 s, 1.2 s, 0.9 s between plucks, about 6 s, 4.8 s, 3.6 s a cycle). Are the speeds sensible for kirtan practice?
- Whether a drone of this reed sound is acceptable for practice, or a recorded tanpura is needed.
- "The same note in another octave also counts" for Check my note (it does: men often sing an octave low).

## NATIVE PUNJABI / HINDI READER TO CHECK
Every new Punjabi and Hindi line in `src/chrome/strings.ts` under the comment "Learn Harmonium: Drone and practice" is a **new draft not read by a native speaker** (about 65 lines): screen name, drone and pattern words, "tanpura-style", "held", "first string", "alankar" explanation, pattern names and details, tempo words, the Check my note explanation. Check especially: ਤਾਨਪੁਰੇ ਵਰਗਾ / तानपुरे जैसा, ਮੰਦਰ ਸਾ / मंद्र सा (low Sa), ਸਪਤਕ / सप्तक (octave), ਅਲੰਕਾਰ / अलंकार, ਗਤੀ / गति (tempo), ਸ਼ੁੱਧ / शुद्ध, and whether Punjabi speakers say ਅਭਿਆਸ or ਰਿਆਜ਼ here.

## Checks run
- `npm run test:harmonium-drone` 19 pass; `test:harmonium`, `test:harmonium-kirtan`, `test:harmonium-coach`, `test:chrome-i18n` pass.
- `npm run typecheck`: passes, no errors.
- `cd backend && npm test`: passes in full (19 drone tests, chrome-i18n 303 strings ok). Note: on a busy machine `test.js` and `pothi.test.js` sometimes fail with ECONNREFUSED because their own test server is slow to start (pothi waits a fixed 1.2 s). Each passes when run again or alone. This is not caused by this part, and no test was changed.
