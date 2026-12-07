# Preview and Feature check in the dashboard

The owner can see and hear what people get in the app, item by item, and check that every feature works, without leaving `/admin` (behind the existing login). Everything here is read-only: no content, switch or public API changes.

## Preview (side panel)

- **Every list row** has a **Preview** button: Sakhis, Gurus, Calendar events, Baby names, Learn: words, sentences and passages, Harmonium: lessons, exercises and melodies, Vyakhya: katha links and sources, Radio stations, Kirtan library, Announcements and TV: affirmation lists. **Every Library track** (Library page, Tracks card) has one too.
- **App screens (Preview)** (new nav item) covers screens with no list here: the seven Nitnem banis and today's Hukamnama (straight from BaniDB, 30 lines at a time), Simran (a counter that saves nothing), a sample Learn Gurmukhi / Punjabi game round (from Learn: words), the Gurdwara finder (one test search around Sri Harmandir Sahib; your own location is never used) and the phone app's seven Subliminal Affirmation themes.
- The panel draws the item with the app's colours, fonts and rules (`previewHtml` in `backend/adminpreview.js`): reading time, paragraphs, Guruship span, next calendar date and countdown, "needs review" and "not shown" notes.
- **Audio rows** play through the Play / Preview player bar (`docs/ADMIN-PLAY.md`): the browser streams from the source.
- **Harmonium exercises and melodies** play their notation with the app's own sound: the browser makes each note with the additive synthesis of `scripts/make-harmonium-sounds.js` (sample for sample the same as `assets/harmonium/*.wav`) and the 30 ms attack, 160 ms release and 0.6 gain of `src/harmonium/audio.ts`. The note being played is lit. No sound file is fetched. Volume at most 80%.
- **Subliminal Affirmation (phone themes and TV lists)** play with the app's timing and modes: phone Normal, Whisper, Silent (`src/affirmations/logic.ts`); TV Flash, Whisper, Silent (`tv/app/js/logic.js`). Safety, as in the apps: a warning before the first run, soft fades, never more than 3 new lines a second (the timing, plus a second limiter in the player), volumes never above the app cap (phone 80%, TV 50%), Silent mode's very quiet voice over the app's own soft noise bed, a Stop button that is always on screen, Esc to stop, and an automatic stop after 3 minutes. The voice is the browser's own speech; with Reduce Motion the phone preview does not fade (as the app).

## Feature check (new nav item)

One row per `feat_` switch (and the TV app), with:

- the switch state, and the item count behind it (dashboard lists, Library tracks, accounts, built-in lines);
- a **live test** of the public API the feature uses, called from the browser as a phone would (no sign-in sent): **OK** (with the number of items), **Empty**, **Off** (the API answers "off" on purpose while the switch is off), **Error** with the HTTP status (or no answer), or **No API** for features that work on the phone alone. BaniDB and OpenStreetMap are tested straight from those services. Four tests run at a time; **Test again** repeats them;
- an **Open in app** link (`sangatsaathi://<screen>`, for a phone or emulator with the app installed);
- a short list of what should work.

## Rules kept

- Nothing is downloaded, stored, copied or proxied through the backend; no audio passes through it. The only new endpoint, `GET /api/admin/preview/affirmations` (admin sign-in required), returns the phone app's built-in affirmation text.
- The dashboard's CSP `connect-src` now allows `https://api.banidb.com` and `https://overpass-api.de` (text only) besides itself.
- No public app code, public API or switch changed. Passwords are never shown or logged.
- Fast with large lists: lists keep their pages (200 rows, 50 Library tracks); a preview loads only when its button is pressed.

## Keeping copies in step

`backend/adminpreview.js` holds small copies of app values (Nitnem ids, sargam parser, harmonium synthesis, affirmation timing and volumes, TV timing, Gurdwara search). `npm run test:admin-preview` compares each with the app's own file and fails when one drifts. After changing the phone app's affirmations, run `npm run preview:affirmations` to rewrite `backend/preview-affirmations.json`.

Tests: `npm run test:admin-preview` (also in `npm test --prefix backend`).
