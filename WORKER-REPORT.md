# Worker report: Gurdwara follow and visited (feat_gurdwara_follow)

Branch: feature/anhad-gurdwara

## Done
- Switch `feat_gurdwara_follow`, on by default: `DEFAULT_CONFIG` in src/content.tsx, the dashboard setting and the on-by-default list in backend/server.js.
- Storage logic, pure and tested: `src/gurdwaras/mine.ts` (follow, unfollow, mark visited with a day, unmark, sorted lists, tolerant reading of saved text, cap of 500). Test: `npm run test:gurdwara-follow` (13 tests, passing; it also runs inside backend `npm test`).
- Phone-only storage: `src/gurdwaras/mineHooks.ts` keeps one shared copy in memory and saves it in AsyncStorage (`sangat-saathi:gurdwaras:mine:v1`). No account, nothing is sent to a server. Each saved place keeps its own name, address and coordinates, so the list opens offline.
- Gurdwara cards (`PlaceCard.tsx`): Follow / Unfollow and Mark visited / Unmark visited buttons, and a "Visited on <date>" line.
- My Gurdwaras screen (`app/my-gurdwaras.tsx`): Following and Visited sections with the visit date, Map, Share, Unfollow and Unmark visited. Linked from the top of the Gurdwara finder when the switch is on.
- Punjabi and Hindi words added to `src/chrome/strings.ts` (the existing `ct()` pattern); the strings test now also covers app/my-gurdwaras.tsx and app/gurdwaras.tsx. `npm run test:chrome-i18n` passes.

## Left to do / needs a person
- Native Punjabi and Hindi reader: all new strings in the block "My Gurdwaras" in src/chrome/strings.ts are unread drafts (like the rest of that file). Add them to docs/NATIVE-READER-PACK.html when that pack is next built.
- Phone check: tap Follow and Mark visited on a card, close the app, open My Gurdwaras in flight mode; confirm Unfollow and Unmark on both screens. Map needs a connection (OpenStreetMap), the rest does not.
- Mark visited records today's date only; there is no date picker for an earlier visit (nothing half done: it is simply not offered).

## Checks
- `npm run test:gurdwara-follow`, `test:gurdwaras`, `test:chrome-i18n`: pass.
- Backend `npm test`: `backend/test.js` could not complete here. Its server did not answer within the test's 15 s wait (ECONNREFUSED); server.js passes `node --check`, and starting the server on this disk takes over 30 s. Tests that ran before it (adminprobe, structure) and appconfig passed. Re-run on a faster disk.
- Root `npm run typecheck`: passes (no errors, exit 0).

---

# Worker report: Shabad search (`feat_search_firstletter`, off by default)

Branch `feature/anhad-search`.

## Done
- `src/search/firstletter.ts` (pure, tested): builds the BaniDB request (`/search/:q?searchtype=N&source=G&results=20&page=P`), cleans the query per mode, reads the answer (lines with Ang, shabad id, English, transliteration, total, pages), merges pages without repeats, and holds every word in English, Punjabi and Hindi.
  - First letters: searchtype 1 (the same call the SGGS reader already made). Vowel signs, spaces, digits and punctuation are dropped; Gurmukhi letters or GurbaniAkhar keys (`snkp`) both work. Hindi letters are turned into Gurmukhi when `feat_keypads` is on.
  - Word: Gurmukhi words searchtype 2, roman letters search the English meaning (searchtype 3), as `baniDbPlan` in `src/search/logic.ts` already does.
  - Ang: digits only (ascii, Gurmukhi or Devanagari), 1 to 1430, opens that Ang with no BaniDB search. Out-of-range numbers never reach BaniDB.
- `src/api/banidb.ts`: `searchShabadsPage(q, type, page)`.
- `src/sggs/ShabadSearch.tsx`: one box with three modes (First letters, Word, Ang), a scrolling row of the 35 Gurmukhi first letters to tap with a delete key, results with Ang, Show more, Try again, honest offline/refused messages. 48 px touch targets, Gurmukhi line height via `GURMUKHI_LINE`, `TextBox` (not `TextInput`).
- `app/sggs.tsx`: with the switch on, "Find a shabad" replaces the two older boxes (Go to an Ang, Search by first letters). Switch off: exactly as before.
- Switch registered in `src/content.tsx` (off), `backend/server.js` CONFIG_FIELDS (not in MVP_ON), `backend/admin.html` description, `backend/adminpreview.js` Feature check row, `docs/FEATURE-SWITCHES.md`.
- Tests: `npm run test:search-firstletter` (16 checks: query building for all modes, Ang parsing and range, answer mapping, paging, error kinds, letter row, three-language strings, switch wiring). `npm run test:search` (45) and `scripts/test-gurmukhi-line-height.mjs` still pass; `npm run typecheck` is clean.

## Left out, and why
- **Voice search: not built.** Only `expo-speech` (speech out) is installed. There is no speech-recognition package, and adding one is not allowed here. To add it later: an on-device recogniser that supports Punjabi (pa-IN) and a microphone permission, then feed its text into the same `plan()` in Word mode.
- Search from the start of a line only (BaniDB searchtype 0) is not offered; the first-letter search finds the letters anywhere in the line.

## Could not run here
- The backend tests that start the server (`structure`, `adminpreview`, `adminparity`, `kirat` and others) fail with `ECONNREFUSED` on this machine: the server takes over 45 s to come up (slow disk) and those tests wait about 10 s. The server does start (checked by hand: `/api/version` 200). So the full `cd backend && npm test` did not finish; it stops at `structure.test.js`. Run it on a faster machine. The Feature check and dashboard rows for the new switch follow the same shape as `feat_search_scopes`, but were not run through `adminpreview.test.js`/`adminparity.test.js`.

## Needs a phone or a native reader
- Native Punjabi and Hindi reader: the Punjabi and Hindi lines in `S` (`src/search/firstletter.ts`) are our own drafts.
- Phone or browser check: the letter row and the three modes on a real screen; the system keyboard with `keyboardType="number-pad"` in Ang mode; result lines in Tiro Gurmukhi.
- Live API check: searchtype 2 and 3 were taken from existing code (`baniDbPlan`) and not re-checked against the live BaniDB for this feature; searchtype 1 was verified earlier (see `src/api/banidb.ts`). The mapper reads `shabadId` on a line, which is also unverified (it only changes whether `shabadId` is filled; the Ang is what the screen uses).

---

# Worker report: Voice Paath (switch `feat_voice_paath`)

Branch `feature/anhad-voice`. Part: reader mode where the person reads aloud and each word of the current line lights as it is matched, with resume and restart.

## What exists in the app (read before building)

- **Background voice** (`feat_bg_voice`, `src/affirmations/bgvoice*.ts`, `modules/sangat-bgvoice`, `plugins/withBgVoice.js`): the phone SPEAKS the person's affirmation lines quietly (text to speech through `expo-speech`, or their own recording), kept alive by an Android foreground service with a media notification, audio focus and a wake lock. It never listens. Pure rules (`bgvoice.ts`) are testable in Node; native parts are in `bgvoiceNative.ts` (null on web, iPhone, Expo Go).
- **Voice Tutor** (`feat_voice`, `src/voice/`, `app/voice.tsx`): lessons read aloud in Hindi, and recordings of the person's own voice (`expo-audio`). Playback and recording of sound only; no speech to text.
- **The reader** (`src/Reader.tsx`, used by `app/bani/[id].tsx`, Hukamnama, SGGS, Granths): verses come from BaniDB (`src/api/banidb.ts`). It already lights one word at a time while a Library recording plays (`audio.word`, `src/library/wordsync.ts`, `verseWords` splits a line into words), lights a whole line for Follow along (`fa.line`, `src/paath/hooks.ts`), saves the reading position per reader id (`src/readerState.ts`, `src/reader/position.ts`) and keeps the lit line in view (hand scroll pauses it 5 s).
- **Installed packages that touch sound**: `expo-audio` (play and record), `expo-speech` (text to speech only). **No package turns speech into text.** Nothing for speech recognition is in `package.json`, `node_modules`, `modules/` or `plugins/`.

## Done

1. `src/voicepaath/match.ts` (pure, no React): splits a BaniDB line into spoken words (verse marks such as ॥੧॥ are not spoken but keep the reader's own word index), folds Gurmukhi for comparing (nukta, bindi, tippi, addak, long and short vowel signs, vowel carriers), scores a heard word against the expected ones, and tracks the person through the text: looks a few words ahead, marks missed words as passed over, closes a line when its last word was not caught but the next line begins, ignores noise, says "lost" after 8 unmatched words in a row, finishes at the last line. Growing partial results are handled (the last word of a partial is not trusted until it is confirmed; a final result starts afresh). Resume (`resumeAt`), restart (`startAt(lines, 0)`), this line again (`restartLine`), saved place cleaning (`cleanSaved`).
2. `src/voicepaath/hooks.ts` (`useVoicePaath`): one session for the open text: Start, Pause, Resume, Start again, This line again. Saves the line reached on the phone only (`store.ts`, key `sangat-saathi:voicepaath:<reader id>`), comes back to it next time, forgets it on Start again or when the last line is done.
3. `src/voicepaath/components.tsx` (`VoiceBar`) and edits to `src/Reader.tsx` (small, additive): a "Read aloud" button on the bottom bar, the strip under the text, every heard word of the current line lit with the existing accent fill, the current line marked like Follow along's line, kept in view.
4. Words in English, Punjabi and Hindi: `src/voicepaath/strings.ts`.
5. Switch: `feat_voice_paath`, off by default, in `DEFAULT_CONFIG` (`src/content.tsx`), the dashboard list (`backend/server.js`, not in `MVP_ON`) and the Feature check (`backend/adminpreview.js`).
6. Tests: `npm run test:voice-paath` (`match.test.mjs`, `wiring.test.mjs`). Also picked up by `backend npm test`.

## NOT possible yet: the speech recogniser (exactly what is missing)

`src/voicepaath/recognizer.ts` returns `null` from `getRecognizer()`. So on this build **the Read aloud button never shows** (`vp.available` is false); no listening is faked, and a test checks that. To make it work end to end, someone must:

1. Add an on-device Punjabi (pa-IN) speech-to-text package or native module that gives partial and final text in Gurmukhi (for example an Expo config-plugin module over Android `SpeechRecognizer` with `EXTRA_PREFER_OFFLINE`, iOS `SFSpeechRecognizer` with `requiresOnDeviceRecognition`, or an offline model such as Vosk/Whisper). That is a new package plus a **native (EAS) build**, so it was not added here (rule: no new packages).
2. Add `RECORD_AUDIO` and iOS speech-recognition usage text to the app config (today `app.json` has only the `expo-audio` microphone text).
3. Return an object with `start({ onResult, onError, onEnd })` and `stop()` (shape in `recognizer.ts`) from `getRecognizer()`.
4. Check that the Punjabi model on the phone really returns **Gurmukhi** text. If it returns Roman or Devanagari, a transliteration step is needed before `match.ts` (it compares Gurmukhi only).
5. Whether on-device Punjabi works at all on the person's phone (Android language pack downloaded; iOS Punjabi on-device support) is unknown and must be tried.

## Needs a phone or a native Punjabi/Hindi reader

- A phone build with a recogniser (above), then: real reading of a bani aloud, the thresholds in `match.ts` (`MATCH_AT` 0.7, `LOOKAHEAD` 3, `LOST_AFTER` 8) tuned on **real recorded transcripts**. The test transcripts are SIMULATED (built from BaniDB's Japji Sahib lines the way a recogniser errs); none is a recording of a person. The Gurbani lines in tests come from `src/reader/sections.fixture.json` (BaniDB), nothing typed from memory.
- Native Punjabi and Hindi reader: every pa and hi line in `src/voicepaath/strings.ts` is new and unchecked.
- A person to look at the lit words on a phone (contrast of the accent fill is the one the reader already uses for the audio word; larivaar and Roman-only views were not looked at).

## Checks run

- `npm run test:voice-paath`: passes.
- `backend npm test`: everything passes except `src/display/logic.test.mjs`, which fails here only because `@babel/core` is not installed in this worktree (unrelated to this part).
- `npm run typecheck`: could NOT run in this worktree (`typescript` and `expo/tsconfig.base` are not installed here; no packages may be added). `match.ts` runs under Node's type stripping in the tests. The `.tsx` edits were reviewed by hand only: run `npm run typecheck` where dependencies are installed.

---

# Worker report: offline audit and fixes (feature/harm-audit, 22 Dec 2026)

Part: (1) dead ends and links to routes that do not exist, (2) every feat_ switch registered, defaulting the same on
server and app, and hiding and showing its feature consistently, (3) docs/NATIVE-READER-LIST.md.
No Learn Harmonium file was changed (src/harmonium, app/harmonium*). No switch was turned off or had its default changed.

## Done

- **Audit scripts** in `scripts/audit/` (Node, no packages), each runnable on its own and printing its findings:
  - `routes.mjs`: every `href`, `router.push/replace/navigate`, `pathname` and `<Redirect>` route in app/ and src/ is
    matched against the expo-router files in app/ (groups and index files dropped, `[id]` parts match anything).
    Result: 0 routes not found.
  - `switches.mjs`: every `feat_*` the code reads (app `on('x')`, server `config.feat_x`) is registered in
    backend/server.js CONFIG_FIELDS or backend/review.js FLAGS; server default (MVP_ON, ALWAYS_ON, explicit default)
    and the app fallback DEFAULT_CONFIG (src/content.tsx) agree. Result: 133 server switches, 130 in the app list
    (the 3 not in the app list default on, which is what the app assumes), 114 read in code, 0 issues.
    MVP four (hukamnama, nitnem, simran, sakhis) are on on both sides; feat_calendar stays off on both.
  - `gates.mjs`: a tile or link shown only while a switch is on must open a screen that checks the same switch.
    Result after the fixes below: 0 ungated links.
  - `deadends.mjs`: a "not switched on", "no server" or bad-link card must offer a way on (a button). Result: 0.
  - `translations.mjs` + `native-list.mjs`: write docs/NATIVE-READER-LIST.md.
  - `audit.test.mjs`: 8 checks over all of the above; run by `npm run test:audit` and at the end of `cd backend && npm test`.
- **Dead ends fixed**: new `src/page/WayOn.tsx` (`HomeButton`, `FeatureGate`) and `src/page/wayOnText.ts` (words in
  en/pa/hi). Every switched-off, no-server or bad-link card (about 45 screens and shared gates: ask, feedback, kirat x3,
  news x3, radio, granths x7, gutkas, paath x3, seva x2, sikhnet-play, sing, voice, credits, alarm, amritvela x2,
  learn barakhadi/record, kirtan library/karaoke, LibraryOff, LinksFolder, ReviewGate, FamilyGate, GamesGate, AffOff,
  PothiOff) now has a "Go to Home" button. Home uses `router.dismissTo('/')`.
- **Switch consistency fixed**: these screens had tiles behind a switch but opened from an address, saved item or old
  reminder while it was off; each is now wrapped in `FeatureGate`: calendar, sggs, hukamnama, sakhis, sakhi/[id],
  gurus, guru/[id], gurdwaras, names, and the tabs listen, simran, nitnem. All of these default on except calendar
  (already off), so nothing new is hidden.
- **Search label**: src/search/logic.ts "Gentle reminders" Punjabi and Hindi were English; now the words already used
  in src/chrome/strings.ts.
- **docs/NATIVE-READER-LIST.md**: 110 `{ en, pa, hi }` entries with a missing or English line, and 978 English strings
  written straight into screens, grouped by area. Learn Harmonium rows are listed only (another worker's part).

## Checks run

- `cd backend && npm test`: passes (ends `audit: 8 checks ok`).
- `npm run typecheck`: passes.

## Left to do / not possible here

- The 978 hard-coded English strings in part B of docs/NATIVE-READER-LIST.md are not translated: they need wiring into
  the i18n tables screen by screen and a native reader for every new line. Not done in this part, to keep shared files
  untouched by other workers' merges.
- Family tree Hindi (75 relation names) is missing; it needs a native Hindi reader to write, not a draft.

## NEEDS A PHONE

- "Go to Home" from a screen opened on its own (deep link, notification, saved item): check it lands on Home and Back
  does not return to the switched-off screen (iOS and Android).
- Tabs listen/simran/nitnem behind FeatureGate: with a switch turned off from the dashboard, open the address
  directly and confirm the card shows, then turn it back on and confirm the screen comes back after refresh.

## NATIVE PUNJABI / HINDI READER

- New drafts (top table of docs/NATIVE-READER-LIST.md): "Go to Home", "This part of the app is not switched on.",
  and the search label "Gentle reminders" (reused from src/chrome/strings.ts:138, marked there "not checked by a native reader").
- Everything else in docs/NATIVE-READER-LIST.md.

## TEACHER TO CHECK

- Nothing musical or Gurbani-related was added or changed in this part.

---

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

---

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

---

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

# WORKER-REPORT: Guided keyboard and play-along (`feat_harm_guided`)

Branch `feature/harm-keys`. Part: Learn Mode, Demo Mode, slow-down speed, sargam + Western names, fit-all or scroll, multi-touch, landscape free play, offline.

## What already exists (read before building)

**Learn Harmonium** (`feat_harmonium`, docs/HARMONIUM.md)
- Screens: `app/harmonium/*` (home, lesson, step, play, instrument = free play, practice, missed, shabads, shabad, key, glossary).
- Pure rules: `src/harmonium/logic.ts` (notation parser, `schedule`, `press` matcher, `feel`, labels, key layout, saved state). Tests: `npm run test:harmonium` and the other `test:harmonium-*` scripts.
- Keyboard: `src/harmonium/Keyboard.tsx` — 37 keys, ONE responder view that follows every finger (multi-touch, chords, sliding), lit "next key", Low/Middle/High buttons, strip, screen-reader mode. Labels: `sargam | western | none` (one at a time).
- Playing screen: `src/harmonium/screens.tsx` (`PlayingScreen`): upright layout and the landscape layout (`landscape.ts`: fits all 22 white keys when each stays at least 63 points, else scrolls with the strip). Opens sideways for play, free play and Practice; lesson steps follow the phone.
- Piece player: `app/harmonium/play.tsx`, three modes: **Listen** (app plays, keys light), **Waiting** (light waits for the right key, no clock), **Slow** (count-in, then beat at a FIXED 75% of the tempo). Passing rules in `logic.ts` `press` / `matchPassed`.
- Sound: `assets/harmonium/*.wav` (48 synthesised reed notes G2 to F#6 plus `tick.wav`/`tock.wav`), generated by `scripts/make-harmonium-sounds.js`, list in `src/harmonium/sounds.ts`, engine `audio.ts` (expo-audio). Bundled in the app, so playing works offline.
- Coach / "Listen to me" (`coach.ts`, `coachUi.tsx`, `mic.ts`): rule-based hints and a pure-JS pitch detector. No AI service and no network. (This is the only "tutor" code; there is no AI tutor behind a paid API. `docs/VOICE-TUTOR.md` is the earlier design note.)
- Alankar drills: 15 exercises with `"type": "alankar"` in `src/data/seed/harmonium_exercises.json` (chapter H7). No finger numbers are stored anywhere; the course only teaches "thumb 1 ... little finger 5" in the step `fingers` (`course.ts`).

**Shabad tune guides**
- `backend/singpitch.js` (pitch tracks of a ragi's singing, tested by `backend/singpitch.test.js`) feeds `backend/shabadnotes.js`, which writes harmonium lessons per shabad (`sh-<id>`), served at `/api/harmonium/shabads` when `feat_harmonium_shabads` is on (on by default).
- App side: `src/harmonium/shabads.ts` (`toShabads`, `shabadPiece` with ids `shabad:<lesson>:<line or all>`), `useShabads.ts` (fetch and keep the last good answer on the phone, so the lessons open offline), `app/harmonium/shabad.tsx`.
- Only "deployable" tune guides are used (`pitch.deployable === 'yes'`). Each lesson says "to be checked by a teacher" until a teacher marks it checked in the dashboard.
- Gurbani lines come from the kirtan timing files, which were built from BaniDB. The line's Ang was in the backend data but was NOT sent to the app (gap, see below).

**Feature switches**: `feat_harmonium`, `feat_harmonium_shabads`, `feat_harmonium_course_v2`, `feat_harmonium_tutor_landscape` (list in `src/content.tsx` DEFAULT_CONFIG, `backend/server.js` CONFIG_FIELDS, `backend/admin.html` help text, `backend/adminpreview.js`, `docs/FEATURE-SWITCHES.md`).
**Words in Punjabi / Hindi**: the Learn Harmonium screens are English only today. The pattern used elsewhere is an English-keyed table plus a hook (`src/alarm/strings.ts` + `useAlarmText.ts`, shown only when `feat_chrome_i18n` is on) and a `docs/NATIVE-CHECK-*.csv` for a native reader. This part follows that pattern.

## Done
All behind `feat_harm_guided` (registered in `src/content.tsx`, `backend/server.js` CONFIG_FIELDS and MVP_ON, `backend/admin.html`, `backend/adminpreview.js`, `docs/FEATURE-SWITCHES.md`). Needs `feat_harmonium`. While the switch is off, every screen is exactly as before (the old Listen / Waiting / Slow at a fixed 75%); a test checks this.
- **Rules, no React** (`src/harmonium/guided.ts`, tests `npm run test:harmonium-guided`): speed 0.25x to 1x (`clampSpeed`, `heardBpm`), the demo plan (`demoPlan`: every note's start and length stretched by the speed, then the hand-over to the learner), sargam with the Western name (`bothNames`, follows the chosen Sa), fit all keys (`fitAll`, `keyWidth`), finger numbers for alankar drills only (`alankarFingers`, `handPlan`), saved choices (`parseGuided`).
- **Play screen** (`app/harmonium/play.tsx`), on every piece (exercises, melodies, shabad lines and whole shabads):
  - **Demo**: the app plays the whole piece at the chosen speed with the keys lit, then says "Your turn" and goes to Learn (or to Play along, if that was the last mode chosen).
  - **Learn**: the glowing key is the next note, and the light waits (the existing `press` matcher, no clock).
  - **Play along**: count-in, then the beat at the piece's tempo times the speed. The on-time window is widened by the same speed (`logic.ts` `press`, `timingWindow`).
  - **Speed**: 0.25x, 0.5x, 0.75x and 1x pills, showing the beats a minute you will hear. Changing it restarts the demo or play-along at the new speed.
  - The Ang of a shabad line shows under the Gurmukhi ("Ang 600" / "Angs 600 to 601"), from BaniDB through the kirtan files (`shabads.ts` `angRange`).
- **Keys** (`src/harmonium/Keyboard.tsx`, `screens.tsx`, `landscape.ts`): "Sargam and Western" puts the Western note under each sargam name. "Fit all keys" shows all 22 white keys when each can be at least 36 points wide. This works on a tablet or a big phone held sideways; otherwise the option is hidden and the keys scroll with the strip as before. A finger number shows on the lit key (one key only, never on a chord) and is also given to screen readers.
- **Free play** (`app/harmonium/instrument.tsx`): the same key options. Free play already opens sideways (landscape) and the keyboard already follows every finger (multi-touch, chords, sliding). Both were checked in the code and reused, not rebuilt.
- **Offline**: no network call in any guided file (a test checks this). Sounds are the bundled `assets/harmonium/*.wav`. Choices are kept on the phone (`guidedStore.ts`, key `sangat-saathi:harmonium:guided:v1`).
- **Words** in English, Punjabi and Hindi (`guidedStrings.ts` + `useGuidedText`, the same pattern as `src/alarm/strings.ts`, shown in the app language when `feat_chrome_i18n` is on). A test checks that every sentence on the screens is in the table and every draft keeps its `{placeholders}`.
- Checks run: all `test:harmonium*` suites, `npm run typecheck`, `cd backend && npm test` (all pass; one earlier run of `backend/test.js` failed with ECONNREFUSED while starting its second test server, then passed alone and in the full run: a timing flake from a busy disk, not this part).

## Left to do
Nothing in code for this part. What is left needs people (below).

## Needs a phone or a native reader
- **Phone**: try Demo, Learn and Play along on a real phone and on a tablet sideways. Check that the sound and light line up at 0.25x, that "Fit all keys" appears only where all 22 keys fit and stay easy to hit, that the Western names stay readable on the black keys, and that two or three fingers at once still sound in free play.
- **Native Punjabi and Hindi reader**: every Punjabi and Hindi entry in `src/harmonium/guidedStrings.ts` is a NEW DRAFT (`NEEDS_REVIEW = true`). The sheet is `docs/NATIVE-CHECK-GUIDED.csv` (English, draft, where it shows, an empty Correction column). Note especially: "Demo" is drafted as "ਸੁਣੋ ਅਤੇ ਵੇਖੋ / सुनें और देखें" (listen and watch), and "Speed" as "ਰਫ਼ਤਾਰ / गति" (a teacher may prefer "ਲੈਅ / लय").

## TEACHER TO CHECK
- **Finger numbers on the alankar drills (not checked by any teacher).** The rule: right hand, thumb 1 to little finger 5, one hand position covers five neighbouring notes. When the tune leaves the hand, the hand lifts and moves once to cover as many of the coming notes as it can: going up, the thumb goes to the lowest of them; going down, finger 5 goes to the highest. This is the beginner "five-finger position" way. It does NOT use thumb-under or finger-over crossings, which a teacher may prefer (for example 1 2 3 1 2 3 4 5 for a scale). Drills with a komal or tivra note, a chord, or leaps wider than one hand (al-11, al-12) get no numbers. The numbers each drill shows today, step by step:

| Drill | Notes | Fingers shown |
|---|---|---|
| al-01 | `S R G \| R G M \| G M P \| M P D \| P D N \| D N S' \|\| S' N D \| N D P \| D P M \| P M G \| M G R \| G R S` | 1 2 3 2 3 4 3 4 5 4 5 3 2 3 4 3 4 5 5 4 3 4 3 2 3 2 1 2 1 4 5 4 3 4 3 2 |
| al-02 | `S R \| R G \| G M \| M P \| P D \| D N \| N S' \|\| S' N \| N D \| D P \| P M \| M G \| G R \| R S` | 1 2 2 3 3 4 4 5 5 3 3 4 4 5 5 4 4 3 3 2 2 1 1 5 5 4 4 3 |
| al-03 | `S R G M \| R G M P \| G M P D \| M P D N \| P D N S' \|\| S' N D P \| N D P M \| D P M G \| P M G R \| M G R S` | 1 2 3 4 2 3 4 5 3 4 5 3 1 2 3 4 2 3 4 5 5 4 3 2 4 3 2 1 3 2 1 3 5 4 3 2 4 3 2 1 |
| al-04 | `S G \| R M \| G P \| M D \| P N \| D S' \|\| S' D \| N P \| D M \| P G \| M R \| G S` | 1 3 2 4 3 5 4 3 2 4 3 5 5 3 4 2 3 1 2 4 5 3 4 2 |
| al-05 | `S R S \| R G R \| G M G \| M P M \| P D P \| D N D \| N S' N \| S':3` | 1 2 1 2 3 2 3 4 3 4 5 4 5 2 1 2 3 2 3 4 3 4 |
| al-06 | `S S R R \| G G M M \| P P D D \| N N S' S' \|\| S' S' N N \| D D P P \| M M G G \| R R S S` | 1 1 2 2 3 3 4 4 5 5 3 3 4 4 5 5 5 5 4 4 3 3 2 2 1 1 5 5 4 4 3 3 |
| al-07 | `S R G S \| R G M R \| G M P G \| M P D M \| P D N P \| D N S' D \| S':4` | 1 2 3 1 2 3 4 2 3 4 5 3 4 5 3 1 2 3 4 2 3 4 5 3 5 |
| al-08 | `S G R G \| R M G M \| G P M P \| M D P D \| P N D N \| D S' N S'` | 1 3 2 3 2 4 3 4 3 5 4 5 4 2 1 2 1 3 2 3 2 4 3 4 |
| al-09 | `S R G R S \| R G M G R \| G M P M G \| M P D P M \| P D N D P \| D N S' N D \| S':5` | 1 2 3 2 1 2 3 4 3 2 3 4 5 4 3 4 5 3 2 1 2 3 4 3 2 3 4 5 4 3 5 |
| al-10 | `S' D N P D M P G M R G S:2` | 5 3 4 2 3 1 2 4 5 3 4 2 |
| al-11 | `S R S G S M S P S D S N S S':2` | no numbers |
| al-12 | `S' N S' D S' P S' M S' G S' R S' S:2` | no numbers |
| al-13 | `S' N D N \| D P D P \| M P M G \| M G R G \| R S:3` | 5 4 3 4 3 2 3 2 1 2 1 4 5 4 3 4 3 2 |
| al-14 | `S R G M P \| R G M P D \| G M P D N \| M P D N S' \| S':5` | 1 2 3 4 5 2 3 4 5 4 1 2 3 4 5 2 3 4 5 1 1 |
| al-15 | `S M \| R P \| G D \| M N \| P S' \| S':2` | 1 4 2 5 3 3 1 4 2 5 5 |

  The screen says "A suggestion only: a harmonium teacher may fit your hand differently." The learner can switch the numbers off. If a teacher gives a fingering, the simplest change is to store it with each drill in `harmonium_exercises.json` and show that in place of the rule.
- **Slow play-along**: at 0.25x the beat is a quarter of the piece's tempo (for example 20 beats a minute for an 80 beats a minute shabad), and half a beat early or late counts as on time. A teacher should say whether such a slow beat helps, or whether 0.5x should be the slowest for shabads.
- **Western names**: each sargam key also shows its Western note for the Sa the learner chose with its octave number (for example middle Sa = C#4 shows "C#4" under Sa). Check that the spelling (sharps only, never flats, so komal Re on C is "C#" not "Db") is what students expect.
- **Shabad notes**: the shabad lines still carry their existing "worked out from a recording, to be checked by a teacher" note. This part only plays them; it does not change any note.

---

# Worker report: security review of public input

Part: review every public-input route and the admin sign-in; fix real problems; test; write docs/SECURITY-REVIEW.md.
(Not a Learn Harmonium part. No Harmonium files touched.)

## Done
- Reviewed Kirat (posts, reports, admin), Feedback, accounts, Listen failures, Ask, News and reminder push, recorder, file
  paths, admin sign-in and token, dashboard escaping. Details: docs/SECURITY-REVIEW.md.
- Fixed: IPv6 addresses bypassed every per-address limit (now counted as /64, backend/clientip.js); Listen failure daily map
  grew without end (backend/listenfail.js `pruneDaily`).
- Added backend/security.test.js (in `npm test`): limit key, prune, admin routes without token, forged tokens, odd bodies on
  13 public POSTs, private fields, path climbing, dashboard headers, sign-in lock.
- Checks run and passing: full `cd backend && npm test` (security.test.js included) and `npm run typecheck`.
- Confirmed every caller of `clientIp` (accounts, points, TV sync, feedback, Kirat, Gurmukhi sound, Listen failures, Ask,
  news, reminders, page-audio, admin sign-in) uses it only as a limit key, so the /64 change affects nothing else.

## Left to do
- Nothing in code for this part.
- Owner items listed under "What remains" in docs/SECURITY-REVIEW.md (TRUST_PROXY on the live server, Pending queue size).

## Needs a phone or a native reader
- Nothing. No app screens or translated strings were changed.

## TEACHER TO CHECK
- Nothing. No Gurbani or music content touched.

---

# Worker report: accessibility pass

## What I found
The shared components in `src/ui.tsx` (Card, ArchTile, MenuRow, Button, Pill, ListItem, Switch, Progress, Loading, section headings) already carry roles, labels and state, and `src/a11y.ts` already holds the helpers. Contrast of every text and surface pair is already tested in `src/theme.test.mjs` (4.5:1 in all palettes). System font size is already honoured by `src/display/Text.tsx`. I found no touch target under 44px: every small width/height in `app/` and `src/` is a number, divider or icon, not a control.

## What I did
- Wrote `scripts/scan-a11y.cjs`: lists every `Pressable`, `TouchableOpacity`, `Image` and text box in `app/` and `src/` with no role or label.
- Result: all screens already pass except one photo, the family-tree `Avatar` (`src/familytree/components.tsx`). It now reads the person's name.
- Added a test in `src/a11y.test.mjs` that fails if a new unlabelled button, image or text box is added. `npm run test:a11y`: 19 passed.

## Second round (continued from the commit above)
- Checked again that buttons are not read only as "button". Of 249 `Pressable`/touchable elements in `app/` and `src/`, 223 carry a label; the rest all hold visible text (`T`, `Text`, ...), which TalkBack reads. The family-tree rows (`app/familytree/edit.tsx:132`, `person.tsx:67`, `tree.tsx:135`) read the name from their text.
- Added `scanIconOnly` to `scripts/scan-a11y.cjs` and a test in `src/a11y.test.mjs`: it fails if a button is added with no label and no text inside (an icon-only button). `npm run test:a11y`: 20 passed.
- Touch targets checked again: no `Pressable` has a size under 44 in its own style without `hitSlop`. Small circles (calendar day 34px, ScrollRow arrow 36x40, checkboxes 24-28px, switch thumb) are drawings inside a 48px pressable (`MIN_TOUCH`), not the target itself.
- System font size: only the harmonium key letters and the tutor's key word (`src/harmonium/Keyboard.tsx:176-178`, `src/harmonium/tutor.tsx:92-93`) switch off font scaling, because they sit inside fixed-width keys. I left them as they are; a phone test at the largest font should confirm the rest of the harmonium screen still scales.
- No code in screens changed in this round, so layout and behaviour are untouched.
- Checks: `npm run typecheck` passes, and `npm run test:a11y` passes (20). The full `cd backend && npm test` failed twice with `ECONNREFUSED` while other workers were loading this PC: once in `singpitch.test.js` (it waits only about 6 s for its server) and once in `test.js` (the second server, for the `TRUST_PROXY` check). Run alone, both pass, and so do all 84 tests after them, so it is a slow server start, not a broken test. I did not change those tests. Worth giving them a longer start-up wait in a later change.

## Left as it was, on purpose
- `feat_a11y_pass` is still **off by default**. It also switches the darker icon-text colour, hides decorative icons and adds Punjabi language tags, which changes behaviour. Turning it on is the owner's decision after the phone test below.
- No layout, behaviour, package or flag change.

## Needs a real TalkBack test on a phone (with `feat_a11y_pass` on)
1. Reading order on Home, Hukamnama, Nitnem reader, Simran, Sakhis, Settings: swipe right through each screen; the order should follow the visual order and nothing should be read twice.
2. Reader verse rows: a tappable row says "button", the Gurmukhi is read in a Punjabi voice (needs a Punjabi TTS voice installed; if TalkBack reads it as Hindi or silence, the voice is missing, not the app).
3. Icon-only buttons (play, back, share, save, reminders): each says a sensible name. Fallback names are made from icon names ("play circle"), so a teacher or native reader should confirm the wording, in Punjabi/Hindi too if the app speaks those.
4. Switches, chips and tabs say "selected", "checked" or "on/off" correctly.
5. Modals with a text box (keyboard): focus goes into the dialog and the in-app Gurmukhi keyboard keys are reachable and read sensibly.
6. Harmonium keys and the Voice Tutor: left out of the web aria checks on purpose; need a real hands-on TalkBack check.
7. Family tree: each person card reads name and photo label; check long names.
8. System font size at the largest setting and display size at largest: check nothing is cut off in the reader, Pill labels and tab bar.
9. Dark mode contrast by eye on a phone in daylight and at night.
10. Buttons that are read from their text (family-tree rows, list rows): check TalkBack reads one short sentence per row, not every line, and that the name comes first.
11. Harmonium at the largest font size: key letters stay fixed on purpose; check the labels around the keys still grow and nothing overlaps.

---

# Worker report: making the risky switches safe

Part: `feat_sikh_news`, `feat_titles_i18n` and `feat_chrome_i18n` were marked not safe to switch on. For each one, this
report gives why, what changed, the tests that cover it, and what still needs a phone or a native reader. No switch was
turned off and no default was changed: `feat_chrome_i18n` is still on, the other two are still off and can now be
switched on in App settings.

## feat_sikh_news (Sikh news only)

Why it was not safe:
- Words were matched inside other words ("sikh" inside a longer word, an allow word inside another word), so unrelated
  stories passed. Finding repeats split Punjabi words in the middle, so two papers' Punjabi versions of the same story
  were not seen as the same story.
- Words that other faiths and everyday news also use (kirtan, langar, turban, Vaisakhi, shaheedi, panth) let in Hindu
  bhajan-kirtan and bhandara stories. "Gutka" on its own (chewing tobacco) counted as a Sikh word.
- Sikh place names that are also towns, districts or election seats (Nankana, Kartarpur, Anandpur Sahib, Fatehgarh
  Sahib, Chamkaur, Patna Sahib) let in police and election news ("BJP retains Patna Sahib").
- The owner's own item could be dropped as a repeat of a paper's headline.
- Filter settings were read again for every headline.
- A topic picked on the phone before the switch changed had no tab any more, so the list was empty and no tab was lit.
- Hindi and Punjabi headlines had too little line height.

What changed (commits bff1570, e43dacf, f910ae0): `backend/sikhnews.js` (whole-word matching, Punjabi-aware repeat
finding, a "shared word" rule that needs a Gurmukhi headline or a Punjab place and no other faith's words, a pilgrimage or
sangat word for town names, own items never dropped), `backend/news.js` (settings read once per list), `src/news/logic.ts`
(`shownTopic`: a stale topic falls back to All), `app/news.tsx` (headline line height for its script), `docs/NEWS.md`.
Tests: `backend/sikhnews.test.js`, `src/news/logic.test.mjs` (`npm run test:news`, all pass).

Still needs checking:
- **Native reader**: the Punjabi and Hindi word lists in `backend/sikhnews.js` (Sikh words, shared words, other faiths'
  words, pilgrimage words) were written without a native reader.
- **Owner, on live feeds**: run the dashboard's News page for a few days with the switch on and read the "passes the
  filter and why" column. A word list cannot be proved complete by tests; real headlines will show words that are missing.
- **Phone**: a Punjabi and a Hindi headline in the list, to see that no vowel sign is cut.

## feat_titles_i18n (track, album and ragi titles in the chosen language)

Why it was not safe:
- The public app showed machine-made Punjabi and Hindi spellings (from a Roman-to-Gurmukhi/Devanagari guess) as if
  they were real titles. Machine spellings of names are often wrong, and a wrong spelling of a ragi's name or a shabad's
  title is a real harm.
- A machine-made title was not marked on screen, and a title list that failed to load was kept failed for the session.
- The dashboard offered kinds (folder, raag, category) that no screen shows, so the owner could type titles nobody would see.
- The ragi page and the album page (`app/library/artist.tsx`, `app/library/album.tsx`) showed the English names only,
  while the ragi list and the track rows used the typed titles, so the same ragi had two names a tap apart. Their headers
  used a fixed English style, so a typed Gurmukhi title would have had too little line height.

What changed:
- Commits 8753710 and e4d8bf9: the public server sends only the titles the owner typed (`titles.publicMap`); machine
  spellings are sent, and shown with the "machine suggestion" line, only on the preview server (`REVIEW_BUILD=1`).
  The app shows a machine title only when the answer says `machine: true` (`showsMachine`, `shownTitle`). A failed
  load is tried again.
- This round (commit "Titles in your language: ..." below): `titles.SHOWN_KINDS` = track, album, ragi. The dashboard is
  sent only those kinds, and `titles.ownerChange` refuses a new title of another kind (an old one can still be cleared).
  The ragi page shows the ragi's and each album's typed title; the album page shows the album's and the ragi's typed
  title; each in `typo()` so Gurmukhi gets its 1.9 line height and Hindi its face. Screen-reader labels use the same
  names. The dashboard's Id field now says what to type for each kind (a ragi's id is the one in its page address).
- Tests: `backend/titles.test.js`, `src/titles/logic.test.mjs` (`npm run test:titles`).

Still needs checking:
- **Native reader**: every Punjabi and Hindi title the owner types. The app shows them exactly as typed.
- **Phone**: Settings > App language > Punjabi, then Listen > Library > a ragi > an album, with a few typed titles:
  the names on the list, the ragi page, the album page, the player and the mini player should match, and no vowel
  sign should be cut on the large page titles.

## feat_chrome_i18n (Punjabi and Hindi words on the main screens)

Why it was not safe:
- Many `<Text>` lines showed translated words in a fixed English style (`type.small` is 1.4 line height), so Gurmukhi
  vowel signs were cut (DESIGN-RULES needs at least 1.9) and Hindi was set in a face with no Devanagari letters.
- Words passed through helpers or conditions were not checked, so a screen could show half Punjabi and half English.
- This round: the tab bar's labels (Mukta Mahee) and every screen's header title (Tiro Gurmukhi) used a fixed face for
  every language. Neither face has Devanagari letters, so with Hindi chosen the phone drew those words in its own
  system font, unlike the rest of the screen.

What changed:
- Commit 2df0086: every `<Text>` that shows `ct()` words uses `typo()`, which picks the Gurmukhi or Devanagari face and
  line height. Tests in `src/chrome/strings.test.mjs` scan every screen that uses `useChrome` for a translated line in a
  fixed style, and for a `ct()` with a condition whose words are not all written.
- This round: `chromeFace(lang, face, hindiFace)` in `src/chrome/strings.ts`. The tab bar labels and header titles
  (`app/(tabs)/_layout.tsx`, and the stack header in `app/_layout.tsx`) take Mukta and Tiro Devanagari Hindi when the
  language is Hindi (both also draw Latin, for a word still waiting for its Hindi). Punjabi keeps Mukta Mahee and Tiro
  Gurmukhi, which draw Gurmukhi. Test added in `src/chrome/strings.test.mjs` (`npm run test:chrome-i18n`).

Still needs checking:
- **Native reader**: all 236 Punjabi and Hindi strings in `src/chrome/strings.ts`, and the 87 waiting in
  `PENDING_NATIVE` (drafts in `docs/NATIVE-CHECK-217.csv` and `docs/NATIVE-CHECK-SCREEN-NAMES.csv`).
- **Phone (Android and iPhone), Punjabi and Hindi**: the bottom tab bar. Its height is fixed (64 + safe area) and the
  label has no line height of its own; Gurmukhi labels (ਘਰ, ਨਿਤਨੇਮ, ਸਿਮਰਨ) use the font's own line height. Check that
  no vowel sign (sihari, bihari, hora, kanaura, aunkar under the letter) is cut at the top or bottom of the label, also
  at larger app text. I did not give the label a 1.9 line height because 12 x 1.9 = 23 px would not fit under the
  32 px icon in the bar's height without making the bar taller; that is a design choice for the owner after a phone look.
- **Phone**: the header title of Nitnem, Simran, Hukamnama and the Learn screens in Hindi, now in Tiro Devanagari Hindi.

## Checks run

- `npm run typecheck`: passes.
- `npm run test:titles`, `npm run test:chrome-i18n`, `npm run test:news`: pass.
- `cd backend && npm test`: passes (exit 0). On a first run, two Kirat tests ("POST /api/kirat/posts is rate limited per
  address", "reports are rate limited per address") failed under the load of the full suite. They pass alone
  (`node backend/kirat.test.js`) and passed on the second full run. They depend on timing, and this part did not touch
  Kirat. The Kirat owner should look at them.
- Not run: nothing on a real phone or in a device simulator. The phone checks above are still open.

# WORKER-REPORT: Kirat extra tabs

Branch `feature/anhad-kiratextra`. Feature page: `docs/KIRAT.md` (section "Extra tabs"). Kirat itself was already in this
branch (`KIRAT-REPORT.md`), so this part extends it. Same switch `feat_kirat`; nothing new to flip on.

## Done

- **Backend** (`backend/kirat.js`): kinds `seva-offer`, `seva-request`, `satsang`, `ardas-request`; tabs Seva, Satsang, Ardas;
  seva categories; per-kind validation, plain-text cleaning, duplicate check, public shape (an ardas request shows a first name
  or none, never a contact or place), approval-only visibility, 45-day end for seva and ardas, satsang ends after its date,
  satsang list soonest first, approve refused for a satsang whose date has gone, admin edit drops fields a kind does not have.
  Reports, rate limits, pruning and the 404 while off are the existing ones (shared).
- **Dashboard** (`backend/admin.html`): the Kirat page shows the new kinds (date and venue for a satsang, "shown as" for an
  ardas request, no contact line for it); the edit dialog shows only the fields of the chosen kind; rules text and the switch
  description updated. `backend/server.js`: only the switch's label text.
- **App**: `src/kirat/logic.ts` (kinds, tabs, seva categories, per-kind draft check and payload, date helpers, whoText/whenText),
  `app/kirat/index.tsx` (six tabs, category row per tab, notes), `app/kirat/[id].tsx` (no contact block for ardas), `app/kirat/post.tsx`
  (fields per kind: first name and anonymous box; venue, date, time; seva category).
- **Tests**: new `backend/kirat-extra.test.js` (in `npm test` and `npm run test:kirat`); `src/kirat/logic.test.mjs` extended
  (app and server refuse the same drafts, same fields; no donation, payment, booking or family directory words).
- Existing assertions were **updated, not loosened**, only where the lists grew: tabs 3 to 6 and types 5 to 9 in `backend/kirat.test.js`
  and `src/kirat/logic.test.mjs`. Every other existing assertion is unchanged and passes (public keys for the old kinds are identical).
  I also lengthened the test servers' start-up wait in `backend/kirat.test.js` (5 s to 60 s) because the server took about 23 s to start on this machine.

## Left to do

- **Phone/browser**: not run. Please try the three new forms with the in-app keyboard (`TextBox`), the six scrolling tabs, the
  date and time boxes (typed as 2027-01-15 and 18:30; there is no date picker package installed, so a picker would need a new
  package), dark mode, large text, and the dashboard edit dialog switching between kinds.
- **Policy**: who reads ardas requests and how fast; the form's "usually within a few days" (`TEXT.formIntro`) must be true.
  Satsang end time uses UTC date plus 36 hours (shown the whole day anywhere); owner may prefer another rule.
- `scripts/smoke-web.mjs` and the Playwright journeys were not run here.

## Needs a native Punjabi or Hindi reader

The new tabs and forms are English only, like the rest of the Kirat screens (the app has no way yet to show an untranslated
screen with a notice, and strings for Kirat live in `src/kirat/logic.ts`, not the i18n files). Words that need translating and
checking by a native reader: Seva, Satsang, Ardas, Ardas request, Seva offered, Seva needed, the seva categories, "Post without my
name (anonymous)", "Your first name", the notes `sevaNote`, `satsangNote`, `ardasNote`, and the form hints in `TEXT`. No Punjabi or
Hindi draft was typed, to avoid unverified religious wording.

## Checks run

- `node backend/kirat.test.js`, `node backend/kirat-extra.test.js`, `node src/kirat/logic.test.mjs`: pass.
- `npm run typecheck`: passes (it takes about 15 minutes on this machine).
- `cd backend && npm test` did NOT run to the end here: a test before the Kirat ones (the search test, port 4733) and
  `structure.test.js` fail with `ECONNREFUSED` because their servers need about 23 s to start on this machine and those tests wait
  only 5 s. I did not touch them (not my part). `adminprobe.test.js` passes. Please run the full suite on a faster machine.

# WORKER-REPORT: Status share cards (switch `feat_status_cards`)

Branch `feature/anhad-status`. Switch is **off by default** (see "Needs the owner" for why).

## Done

- Screen `app/status-cards.tsx` (More, section Gurbani and reading, tile "Status cards"; hidden while the switch is off).
- Cards offered: Today, the next checked **Gurpurab** and the next checked **Shaheedi** day of the Calendar (only when one falls inside the next 10 days, shown with its own title and "today / tomorrow / in N days"; none is made up when the Calendar has none), then **Shukrana**, **Sukh**, **Dukh Bhanjan**.
- Each card is one Gurbani line **from BaniDB** with its **Ang**, drawn as an SVG by the app (`src/statuscards/logic.ts`) and turned into a PNG with the same hidden WebView the existing share cards use (`src/sharecard/raster.tsx`). No image is copied from anywhere.
  - Today: a line of the current Hukamnama (same day resolver as the Hukamnama screens). Other cards: a line of one BaniDB bani, only lines that have an SGGS Ang (Dasam lines are never used), headings skipped, a line too long for a large size is skipped, never cut. The same line shows for the same day; **Another line** gives a different one.
  - Five flat colours (Paper, Night, Sage, Dusk, Sand; contrast checked in the test), three layouts (Centred, Side, Frame), Gurmukhi at 56 to 104 px with line height 1.95, optional meaning (Punjabi, English or Hindi) that is dropped before the Gurbani would have to shrink.
  - Name (kept on the phone) and optional photo (picked with expo-image-picker, **not kept**). The photo sits in its own circle above the Gurbani, never over or behind it (test asserts this); the name is a line under the Ang.
  - Credit line "Gurbani: BaniDB (api.banidb.com)" printed on every card and under the preview; the Ang and bani name are printed on every card.
- **Share**: phone share sheet (`expo-sharing`); the website uses the browser's share sheet when it can send a picture, else the button is not shown. **Save**: website downloads the PNG; phone asks for a folder and writes the PNG there.
- Punjabi, Hindi, English for every word on the screen and card (`TEXT` in `src/statuscards/logic.ts`, More tile in `src/chrome/strings.ts`).
- Tests: `npm run test:status-cards` (colours, which cards, line choice, name and photo cleaning, escaping, placement, no gradient or emoji, sizes). `src/more/sections.test.mjs` list gained `/status-cards` (an addition only).
- Shared files edited, additive only: `app/(tabs)/more.tsx`, `src/more/sections.ts`, `src/chrome/strings.ts`, `src/content.tsx` (one flag line), `backend/server.js` (dashboard switch row), `package.json` (one test script).

## Cannot work end to end with the installed packages

- **Save to the gallery / Photos.** That needs `expo-media-library`, which is not installed and may not be added here. What the app does instead, honestly labelled "Save to a folder": the person picks a folder (Android: choosing Pictures puts it in the gallery; iOS: Files, not Photos). Sharing to a gallery app from the share sheet also works. To get a true "Save to gallery": add `expo-media-library` (plus its config plugin and permission text) and call `MediaLibrary.saveToLibraryAsync(file.uri)` in `saveCard` (`src/statuscards/output.ts`).
- **Tiro Gurmukhi on the card.** The picture is drawn inside a WebView, which cannot load the bundled app fonts, so the Gurmukhi uses the phone's own Gurmukhi font (Noto Sans Gurmukhi, Raavi or Gurmukhi MN), the same as the existing share cards. Embedding Tiro Gurmukhi would mean reading the font file to base64 and adding it as a data-URL `@font-face` in the SVG.

## Needs the owner or a phone

- **Granthi review of the occasion-to-bani pairing** (`SOURCES` in `src/statuscards/logic.ts`): today = Hukamnama; Gurpurab = Japji Sahib (id 2); Shaheedi = Kirtan Sohila (23); Shukrana = Rehras Sahib (21); Sukh = Anand Sahib (10); Dukh Bhanjan = Japji Sahib (2). These are only bani ids already listed in `src/data/nitnem.ts`, because no other id could be checked against the live BaniDB from this machine (no network access to it). Each card prints the bani's name, so it claims no more than "a line of X". Better homes (Sukhmani Sahib, Dukh Bhanjani Sahib, chosen shabads) need their BaniDB ids verified, then only `SOURCES` changes.
- **BaniDB live check**: the bani ids and the `/banis/:id?length=s` line fields (`pageNo`, `lineNo`, `header`) are the unverified ones the project notes warn about; run once on a phone or with network and confirm a card appears for every kind and the Ang is right.
- **Phone check**: the picture preview (`react-native-svg` `SvgXml`) and the PNG made by the WebView with a photo inside (large base64 photo; picker quality is set to 0.35 and a photo over 3 MB of text is refused); folder picker and share sheet on Android and iOS; the web share sheet.
- **Native Punjabi and Hindi reader** for all `TEXT` strings and the two More strings (all are drafts), and for the Gurmukhi names of the occasions.
- Decide when to flip `feat_status_cards` on (add to `MVP_ON` in `backend/server.js` and set `'on'` in `DEFAULT_CONFIG`) once the above is checked.

## Checks run
- `npm run typecheck`: passes.
- `npm run test:status-cards`, `test:more`, `test:chrome-i18n`, `test:theme` (all 14 design-rule tests, no raw radius or hex colour, 48 px targets, no emoji): pass.
- `cd backend && npm test` (`npm test`): stopped part-way at a test that could not connect to a local server (`ECONNREFUSED 127.0.0.1:4947`) in this sandbox. Every test before it passed; the rest did not run here and should be run on a normal machine.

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

---

# Worker report: failing checks (branch feature/harm-checks)

Part: run `npm run typecheck`, `npm test` and every offline `npm run test:*` script; fix each real failure at its cause
with the smallest change. Learn Harmonium files are not touched.

How the checks were run: `node ci-out/wchecks/run.cjs [names] [summary] [timeout ms]` runs each script one after
another and writes `ci-out/wchecks/<name>.out` and a summary (ci-out is git-ignored). Web checks build the website
(`expo export`) and drive it in headless Chromium, so each takes 1 to 5 minutes; they cannot run side by side (they
share one export folder).

## Done

1. **Server start waits** (`npm test`, `test:saved-pages`, `test:review-web`). On this PC the first `node server.js`
   after a while takes about 12.6 s to answer (cold disk), then 0.3 s (`ci-out/wchecks/startup.cjs`). Tests that waited
   a fixed 1.2 s (`backend/test.js` second and third servers, `backend/pothi.test.js`) or at most 8 s
   (`backend/savedpages.test.js`, `scripts/review-news-web.test.mjs`) failed with `fetch failed` / `ECONNREFUSED`.
   They now poll until the server answers, up to 15 s. No check was removed or relaxed. `npm test` passes (178 s).
2. **player-web** (`scripts/player-web.test.mjs`): three checks still expected the screens as they were before two
   deliberate changes:
   - e1884d3 (15 Dec, "developer notes only with ?debug=1"): the line-timing note is a developer note. The karaoke
     check now asserts the note is NOT shown without `?debug=1`; the Library album check opens its tab with
     `&debug=1` and still asserts the note IS shown there.
   - 9de443c (20 Dec, owner request): Sing Kirtan says "Pick a recording below to sing it" and, with the tune guide
     on (the default), heads the list "Ready to sing". The check matches that wording.

3. **journeys-web** (`scripts/journeys-web.test.mjs`): 10 of 32 journeys failed. It switches every `feat_` on, and
   several switches turned on since it was last updated (17 Dec) change what it meets:
   - `feat_easy_mode` (efa88da) is not a screen but a different, short Home. With it on, Home had no Explore tiles
     and no diya, so Home, Sikh History and App language failed. It now stays off in this test (Easy Home has
     test:easy).
   - App fix, `src/nitnem/PolishRows.tsx` + `app/(tabs)/nitnem.tsx`: the polished Nitnem row (feat_design_polish, on
     since d1a2372) spoke only "Japji Sahib"; the tile before it spoke "Japji Sahib, Morning". The time of day is
     back in the row's spoken label, in the app language.
   - App fix, `src/Reader.tsx`: the Sections column opens by itself on a wide screen; when the window then became
     narrow it stayed open as a sheet over the text and the recording chips. It now closes when the screen turns
     narrow. (The test widens to 1280 px for screenshots whenever SHOT_DIR is set, which CI always sets.)
   - `feat_reminders_fix` replaced the day-before switch with My reminders, which works on the web while the page is
     open. The Calendar check now asserts that honest web note and still asserts no phone settings steps.
   - `feat_granths_regroup`: Banis is now a tree of folders, with a search box on long lists (more than 12). The
     check opens the old address `/granths/banis?folder=other` (Other banis, 27) and uses its "Search this list".
   - 11ba1e6 (21 Dec): "Gurbani from" chips show only when Gurbani is in the results; "amritvela" finds only Radio.
     The chip check now searches "kirtan" (Radio rows and the bani Kirtan Sohila).

   - Also in this test: Home's Hukamnama button is "Today's Hukamnama" in the polished hero (3bc14f8); Sikh History on
     the website keeps only rows with a saved copy (163b0da), so with none saved the check follows the Gurus row and the
     plain note that the rest open in the phone app.
4. **player-web**, one more: the Sing Kirtan list check waited for `getByText('Track One').first()`, which matched a
   hidden copy of the title before the visible row. It now waits for the row itself (button "Sing Track One, ...").
5. **Shared build folder (not a repo bug, but the cause of most "random" web failures here).** Every web check builds
   into `<temp>/sangat-saathi-smoke/web-player` unless `SMOKE_DIR` is set. The other workers running at the same time
   use that same folder, so one worker's build replaced another's in the middle of a run: the app hung on its splash
   screen (More, Settings) or served code without this branch's fixes (the Sections sheet). The final runs here used
   their own `SMOKE_DIR` (`ci-out/wchecks/private.cjs`, linked to the shared Playwright tools and browsers). When
   several checkouts run web checks on one PC, give each its own `SMOKE_DIR`.

## Final results (23 Dec 2026, this PC, Windows)

- `npm run typecheck`: PASS. `npm test` (backend): PASS (178 s).
- Every offline `npm run test:*`: PASS. The ones that failed or timed out in the first sweep pass when run alone, each
  in its own build folder: journeys-web (29/29), player-web (29/29), path-pane-web, points-web, inapp-player-web,
  links-web, review-web, saved-pages. ci-web (all 10 web suites, about 19 min): PASS, "No failures outside the skip list".
- The first sweep's "timeouts" for points-web, ci-web, inapp-player-web, links-web and journeys-web were the sweep's own
  5-minute limit per script, not failures of the checks.
- ci-web reports two **STALE** entries in `scripts/ci/known-failing.json` (player-web "Library album: Sing karaoke..." and
  "Play harmonium along"): both passed in all three player-web runs here. Left in place: the file says they are to be
  confirmed against a real GitHub run (until job 86 is merged), and a stale entry does not turn CI red. Delete them
  once GitHub CI passes them too.

## Left to do

Nothing in this part.

## Needs the internet or a phone (not run / not judged here)

- Run, and needed the internet: the Hukamnama journey (journeys-web) and the BaniDB parts of smoke-web read live BaniDB.
- Not run (not checks, and they reach live sites): `npm run check:listen-links`, `pages:save`, the `seed:*` scripts.
- Phone only, not testable here: the polished Nitnem row's spoken label ("Japji Sahib, Morning", in Punjabi and Hindi
  too) with TalkBack / VoiceOver, and the Sections sheet closing when a tablet or foldable turns narrow (rotation or
  split screen). The Punjabi and Hindi words for Morning / Evening / Night are the app's existing ones.
- `npm run android` / `ios` builds, and `test:tv-android` on a real TV (the script's offline part passed).
