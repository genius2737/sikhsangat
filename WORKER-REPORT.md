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
