# Sangat Saathi audit report

Audit date: 2026-11-01. Branch audited: `develop` at 62d8bc9 (Voice Tutor, #43).
Scope: QA, UX, accessibility, security, content safety and privacy, for the whole app, the admin dashboard, the backend and the repository. This job reports problems only. No app code was changed.

## Summary

- **How it was tested.** The Expo web build ran at `http://localhost:8083`. The backend ran at `:4000` with every `feat_*` switched on. Playwright drove headless Chromium from a temp folder outside the repo. I opened all 64 routes in `app/` (including bad ids and a missing route) at 390x844, 320x640 and 1366x900. Every screen was screenshotted, and console errors, failed requests, overflow, tap sizes, text sizes, labels and contrast were recorded automatically. On top of that I ran these flows by script:
  - first run
  - Library, and Reader karaoke on a track with word timings
  - Learn Punjabi: course step, quick check with wrong answers, games
  - Learn Harmonium: Start here, keys, free play, recording, microphone prompt
  - Family Tree: English-only names, relatives, bad dates, photo, search, print, backup, bad import
  - Kirtan Pothi: first letters, words, Ang, a Shabad, play-along, Favourites, My Gutka
  - Subliminal Affirmation: every mode, background sound, What's playing, own lists
  - Voice Tutor screens and scripts
  - accounts: sign up, recovery code, save, download, sign out, wrong password, lock-out, recovery, delete
  - admin dashboard: login, every collection, switches off and on, export, import, bad import

  Screenshots and raw logs (`crawl.json`, `flow-*.json`) are in `C:\SGGS_Work\audit\`.
- **Overall.** The app is stable. There were no crashes, no red screens and no page errors on any route at any size, and no route scrolls sideways. Requests only failed for deliberately bad ids. `npm test` (backend), all 24 `test:*` scripts and `npm run typecheck` pass. Karaoke highlighting follows the audio. Admin import is all-or-nothing. Admin HTML is escaped and has a CSP. Account passwords use scrypt and tokens are stored hashed. No secrets were found in any of the 81 commits.
- **Main risks before switching the extra features on:**
  1. Subliminal Affirmation can play affirmations, including the "Whisper" and "Silent" modes, over Gurbani kirtan and paath used as background sound.
  2. A mistyped password on "Delete my account" signs the person out.
  3. Placeholder and admin-only text is shown to users.
  4. Large amounts of Punjabi, Hindi and calendar content are still marked "needs review".
- **Count:** Blocker 0, High 4, Medium 12, Low 16. Total 32.

Adaptive level-up question: the "move up a level?" question in Learn Punjabi games (`src/learn/adapt.ts`) was **not reached** in the browser. It needs many correct answers over several rounds. Its logic is covered by `npm run test:adapt`, which passes. Check it by hand on a phone.

## Status after the fixes (branch `feature/audit-fixes`)

Fixed 16, deferred 14, needs the owner 2. Total 32. Each flaw below has a **Status** line. Open questions and deferred work are in `docs/AUDIT-FOLLOWUP.md`. The fixed screens were re-checked with Playwright and headless Chromium. Screenshots and `recheck.json` are in `C:\SGGS_Work\audit\after\`.

---

## Blocker

None found.

## High

### H1. Subliminal Affirmation can loop affirmations over Gurbani kirtan and paath
- **Status:** fixed. Kirtan, Paath, Katha and Dhadi headings, the kirtan list and Bani titles are never a background sound, and an old saved choice is dropped (`bgAllowed` in `src/affirmations/logic.ts`). Whether to ship Silent mode, and a licensed non-Gurbani sound collection, are in AUDIT-FOLLOWUP.md (needs-owner).
- **Where:** `src/affirmations/components.tsx` `BgPicker` (searches the whole Library), `app/affirmations/settings.tsx` (Mode: Whisper / Silent).
- **Reproduce:**
  1. More > Subliminal Affirmation > Sound and look.
  2. Turn on "Show the Experimental Silent mode" and pick Silent.
  3. Choose a sound, search "japji", and pick "Dhan Japji Dhan Japji" (or any "Japji Sahib · Path Sahib").
  4. Start: Sleep.

  What's playing then shows Japji Sahib as the background, with the sleep affirmations laid quietly under it, looped, with a sleep timer.
- **Screenshots:** `affirmations-11-bg-picker-japji.png`, `affirmations-12-bg-chosen.png`, `affirmations-14-whats-playing-silent.png`
- **Why it matters:** Gurbani is used as a sleep or "subliminal" bed for self-help sentences. This is what the audit brief calls Gurbani shown disrespectfully. It also contradicts the dashboard text "No Gurbani is looped" and the app's own rule in `S.noGurbani`. It may also go beyond what SikhLive.com agreed to (streaming in the Library, not as a backing track).
- **Suggested fix:** Limit background sounds to a separate, licensed, non-Gurbani collection (nature sounds, plain drone). Or at least exclude Library headings "Kirtan and Shabads", "Nitnem and Paths", "Katha and Vichar" and "Dhadi and Vaaran", and exclude the kirtan collection. Reconsider shipping the "Silent (subliminal)" mode at all.

### H2. Typing a wrong password on "Delete my account" signs the person out
- **Status:** fixed. A wrong password on Delete answers 403 with `field: password`, and the app ends the sign-in only for a bad or expired token (`endsSession`).
- **Where:** `backend/accounts.js` (DELETE answers 401 for a wrong password), `src/accounts/sync.ts:58` (any 401 clears the session).
- **Reproduce:** Sign in. Tap Delete my account, type a wrong password, then tap Delete everything.
- **Screenshot:** `accounts2-04-delete-wrong.png`. The screen switches to "Sign in · Your sign-in has run out. Please sign in again."
- **Why it matters:** The session is still valid on the server, but the phone throws it away and shows a false, alarming message. An elder who mistypes once is pushed out of their account and may think it is broken.
- **Suggested fix:** Answer a wrong password with 403 and `field: 'password'`, keeping 401 for a missing or expired token. Or have the client clear the session only when `expired: true` or `field === 'token'`. Show "That password is not right" next to the field.

### H3. Placeholder and admin-only text shown to app users
- **Status:** fixed. Seed announcement rewritten, Listen shows a user-facing empty state, owner-only "verify" wording removed from notes, and Home "Next up" shows only checked dates.
- **Where:**
  - Home: the seed announcement "Waheguru Ji Ka Khalsa. You can edit this message from the admin dashboard." (`src/data/seed/announcements.json`)
  - Listen tab: "Stations appear here once the app owner adds them in the admin dashboard, under Radio stations… The License field records…"
  - Calendar seed notes: "STARTER DATE: VERIFY BEFORE PUBLISHING", shown when an event is opened, plus "Date to be verified" on Home.
- **Screenshots:** `phone-home.png`, `phone-listen.png`, `phone-calendar.png`
- **Why it matters:** First-time users and elders see instructions meant for the owner. It looks unfinished and raises trust questions.
- **Suggested fix:** Ship the announcement with `active: "no"` or with real text. Show a friendly user-facing empty state on Listen ("No stations yet") and keep the admin hint in the dashboard. Keep "verify" notes admin-only, or hide unchecked events from Home "Next up".

### H4. Large amounts of learning and voice content are still unreviewed
- **Status:** needs-owner. A native-speaker review is required. The dashboard now warns next to Learn Punjabi how many rows are unchecked (`GET /api/admin/review`). See AUDIT-FOLLOWUP.md.
- **Where:**
  - all 182 `learn_words`, 72 `learn_sentences` and 8 `learn_passages` rows have `review: "needs review"`
  - `src/voice/scripts.ts` is marked "NEEDS REVIEW BY A NATIVE HINDI SPEAKER"
  - Family Tree relation names show "being checked by a Punjabi speaker"
  - Subliminal Affirmation Punjabi lines show "being checked"
- **Reproduce:** Admin > Learn: words. Every row says needs review. In the app, Family tree > any person shows the review note.
- **Screenshots:** `familytree-19-tree-view.png`, `phone-voice.png`, `admin-03-home.png`
- **Why it matters:** These features teach language and family terms to children and elders. Wrong spellings or meanings get learned and are hard to un-learn. The admin switch descriptions already say "switch on after a Punjabi speaker has checked them".
- **Suggested fix:** Do not switch `feat_games`, `feat_familytree`, `feat_affirmations` or `feat_voice` on in production until the review is done. Optionally, have the admin dashboard warn when a feature is switched on while its rows are unchecked.

## Medium

### M1. Five wrong passwords also lock the recovery code, and anyone can lock out any username
- **Status:** fixed. Passwords and recovery codes have separate counters, and a correct recovery code works while password tries are locked.
- **Where:** `backend/accounts.js` `checkSecret` (one `nameFails` counter for passwords and recovery codes).
- **Reproduce:** Sign in with the right username and a wrong password 5 times. Then use "I forgot my password" with the correct recovery code. The answer is 429, "Too many wrong tries. Please wait 15 minutes."
- **Screenshot:** `accounts-14-recovered.png`
- **Why it matters:** The person locks themselves out exactly when they need the recovery code. Anyone who knows or guesses a username can keep that person locked out by sending 5 bad passwords every 15 minutes. The IP limit does not stop this.
- **Suggested fix:** Use separate counters for password and recovery code. Let a correct recovery code through even when password tries are locked; it already has 80 bits. Consider slowing tries down (growing delay) rather than a hard lock per name.

### M2. With Docker and port 4000 exposed, every per-IP limit can be bypassed with X-Forwarded-For
- **Status:** fixed. X-Forwarded-For is believed only from loopback or private proxy addresses, and `TRUST_PROXY` defaults to 0 in `docker-compose.yml` (set 1 with the `https` profile; see DEPLOY.md).
- **Where:** `docker-compose.yml` always sets `TRUST_PROXY: "1"`. `BACKEND_BIND=0.0.0.0` (documented for phone testing) exposes 4000 directly. `server.js` `clientIp` trusts the last X-Forwarded-For entry.
- **Reproduce:** This is a code review finding; it does not apply to the local preview, where `TRUST_PROXY` is unset. With the Docker setup and `BACKEND_BIND=0.0.0.0`, send `X-Forwarded-For: <random>` on each `/api/admin/login` or `/api/account/signin`. Each request counts as a new address.
- **Why it matters:** The limits are 10 admin logins and 30 account tries per address per 15 minutes, and 10 sign-ups per hour. All can be bypassed, which allows password guessing and mass sign-ups.
- **Suggested fix:** Set `TRUST_PROXY` only in the `https` (Caddy) profile. Or only honour X-Forwarded-For when `req.socket.remoteAddress` is the proxy's address. Never publish 4000 when `TRUST_PROXY=1`.

### M3. npm audit: 6 high, 11 moderate, 2 low (app); backend has no dependencies
- **Status:** deferred. `npm audit fix` updated node-forge (1.4.2). The rest, including `decode-uri-component`, needs the Expo SDK 58 upgrade on its own branch. See AUDIT-FOLLOWUP.md.
- **Where:** `package-lock.json`.
- **High:** `expo-router` → `query-string` → `decode-uri-component` (DoS through malformed percent-encoding; this is runtime code that parses deep links), `node-forge`, `zod`, `@expo/cli`. The rest are Expo build tools (`glob`, `minimatch`, `deepmerge`).
- **Reproduce:** `npm audit`
- **Why it matters:** Most are build-time only. The expo-router one is shipped and is reachable through crafted links.
- **Suggested fix:** Plan the Expo SDK 58 upgrade (`expo@58`, `expo-router@58`). After it, run `npm audit` again. Run `npm audit fix` for `node-forge`.

### M4. Subliminal Affirmation Gurbani filter: Roman letters bypass it, and it over-blocks the Fateh greeting
- **Status:** fixed. The Roman-letter Mool Mantar is caught. Whether the Fateh greeting and the Ardas line may be used is in AUDIT-FOLLOWUP.md (needs-owner).
- **Where:** the line check in `src/affirmations/logic.ts` (`noGurbani`).
- **Reproduce:** My lists > New list > open it, then add each line below.

  | Line typed | Result |
  |---|---|
  | `ik oankaar sat naam karta purakh` | accepted |
  | `Nanak naam chardi kala tere bhane sarbat da bhala` | accepted |
  | `ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ` | blocked |
  | `ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ` (a greeting, not Gurbani) | blocked |
- **Screenshot:** `affirmations2-01-lines.png`
- **Why it matters:** The respect rule can be bypassed by typing in English letters, while ordinary Punjabi gets blocked.
- **Suggested fix:** Also match common Roman transliterations of the Mool Mantar and well-known lines. Treat any Gurmukhi as "please check" rather than "Gurbani", or allow Punjabi with a gentle note.

### M5. Identical recording names in the Reader, and Library "artists" that are shabad titles
- **Status:** fixed. "Path Sahib" recordings now show the reciter from the link, applied on load (no re-import), and Reader chips show the reciter first. Shabad-title "artists" need a person to map them (AUDIT-FOLLOWUP.md).
- **Where:** Reader audio bar (`/bani/2`) and Library > Kirtan and Shabads.
- **Reproduce:** Open Japji Sahib. There are 13 recording buttons, mostly "Recording: Jap Ji Sahib by Path Sahib", which cannot be told apart. The reciter's name (for example Giani Thakur Singh) is only in the URL. In Library > Kirtan and Shabads, the "artists" include "Aaisi Marni Jo Mare", "Aisi Preet Karo" and "AMRIT NAAM NI…", which are shabad titles.
- **Screenshots:** `reader-01-reader.png`, `reader-03-karaoke.png`, `reader-07-artists.png`, `reader-08-artist.png`
- **Why it matters:** Users cannot pick the reciter they want. Screen-reader users hear the same label 13 times. Browsing by artist is misleading.
- **Suggested fix:** In `scripts/import-library.js`, take the reciter from the folder path when the artist is a category ("Path Sahib"). Map shabad-title folders to an album or to "Various". Show the reciter, and the duration if known, on each chip.

### M6. Kirtan Pothi word search finds nothing for "waheguru"
- **Status:** fixed. "waheguru" (and usual spellings) is searched as ਵਾਹਿਗੁਰੂ, checked against the live BaniDB API, and a leading "w" is read as "v". The hint shows an example that works.
- **Where:** Pothi > Words tab.
- **Reproduce:** Type `waheguru` and press Enter. The result is "Nothing found. Check the letters or try fewer."
- **Screenshot:** `pothi-07-words-search.png`
- **Why it matters:** The hint says to type "in English letters (like "mere man")". The most common word a user would try returns nothing, and a first-time user gives up.
- **Suggested fix:** Normalise common spellings (waheguru → vaahiguroo, w→v, ee/oo) before calling BaniDB. Or fall back to first-letter search of the Roman input. Show an example search that works.

### M7. Clipped controls at 320 px width
- **Status:** fixed. Name and Create rows wrap, the letter-search pills wrap, and the first tab reads "Letters". Nothing is cut at 320 px.
- **Where:**
  - Pothi > My Gutka and Subliminal Affirmation > My lists: the "Create" button is cut off at the right edge.
  - Pothi search tabs: "First lett…" is truncated.
  - "Anywhere in a line" is cut.
- **Screenshots:** `small-pothi-gutka.png`, `small-affirmations-lists.png`, `small-pothi.png`
- **Why it matters:** Small and cheap Android phones, and large-text users, cannot see or reach the main button.
- **Suggested fix:** Wrap the input and button rows (`flexWrap`, or stack below 360 px). Let the tabs shrink or scroll, and use shorter labels ("Letters").

### M8. Learn Punjabi quick check gives no message for a wrong answer
- **Status:** fixed. A hint now says the pale answers are not it, and tapping a pale or tried answer says "Not this one. Try another." in a live region.
- **Where:** `src/learn/games.tsx` pick question.
- **Reproduce:** Learn Punjabi > Step 1 > Start the quick check, then tap "26". The option just fades ("hidden by a hint"). There is no "Not quite, try again" text, and no sound in the web build. The Hint button disappears.
- **Screenshot:** `learn4-02-ans0.png`
- **Why it matters:** Elders and young children may not understand that the answer was wrong, or what to do next.
- **Suggested fix:** Show a short line under the question ("Not this one, try another") and keep it visible until the next tap. Announce it with `accessibilityLiveRegion`.

### M9. Text smaller than 12 px on learning screens
- **Status:** fixed. The letter names, the bellows label and the beat counts are 13 px. A test fails on any font size under 12 px.
- **Where:**
  - Learn Gurmukhi letter grid: the Roman names ("kakka", "khakha"…) are 11 px.
  - Harmonium: the "BELLOWS (VOLUME)" label is 11 px.
  - Harmonium: the beat numbers in the key and play screens are 11 px.
- **Screenshots:** `phone-gurmukhi.png`, `phone-harmonium-instrument.png`, `phone-harmonium-play-id-ex-h1-sa.png`
- **Why it matters:** Seniors are a target group, and "Seniors" mode promises the largest text.
- **Suggested fix:** Set a 13 to 14 px minimum through `type.small`, and scale with the Text size setting.

### M10. Switches are small and their labels cannot be tapped
- **Status:** fixed. One shared `SwitchRow` in `src/ui.tsx`: the whole row (at least 56 px) is one named switch with `aria-checked`, used in Settings, Voice Tutor, Simran, Subliminal Affirmation and the calendar reminder.
- **Where:**
  - `app/settings.tsx` `Toggle`
  - `app/voice.tsx`
  - Simran "Breathing ring"
  - Calendar "Remind me the day before…"
  - `app/affirmations/settings.tsx`, where one switch has no label at all (`input[role=switch]` unnamed)
- **Reproduce:** Settings. Each switch measures 40x20 on web (about 51x31 on iOS), and tapping the label text does nothing.
- **Screenshots:** `phone-settings.png`, `phone-voice.png`, `phone-affirmations-settings.png`
- **Why it matters:** The design rule is 44 px minimum. Elders with less precise taps miss the switch. Screen readers announce an unnamed switch in Subliminal Affirmation settings.
- **Suggested fix:** Make the whole row a `Pressable` with `accessibilityRole="switch"` and `accessibilityState={{ checked }}`. Add `accessibilityLabel` to the unlabelled switch.

### M11. Gurdwara finder privacy text does not mention the third-party fallback server
- **Status:** fixed. The notice names overpass-api.de and the overpass.private.coffee mirror (`LOCATION_NOTICE`), and a test checks every server is named.
- **Where:** `src/gurdwaras/logic.ts:13` (`overpass.private.coffee` fallback), `app/gurdwaras.tsx:103`.
- **Reproduce:** Read the notice "your location (about 100 m) is sent to OpenStreetMap's servers". If overpass-api.de fails, the rounded location goes to `overpass.private.coffee`, a community mirror that is not OpenStreetMap's.
- **Screenshot:** `phone-gurdwaras.png`
- **Why it matters:** The privacy notice must be accurate. Where location data goes is the most sensitive thing that leaves the phone.
- **Suggested fix:** Name both services in the notice, or drop the mirror and show "try again later".

### M12. Calendar starter data is thin and unverified; Guru Nanak Dev Ji's Gurpurab is missing
- **Status:** needs-owner. The dates must come from the Gurdwara committee. Fixed in code: unchecked dates no longer reach Home. See AUDIT-FOLLOWUP.md.
- **Where:** `src/data/seed/events.json` has 3 events, all `checked: "no"`.
- **Reproduce:** Home > Next up shows "Shaheedi of the Chhote Sahibzade · Date to be verified · in 55 days" on 1 November. Guru Nanak Dev Ji's Gurpurab, which usually falls in November, is not listed.
- **Screenshots:** `phone-home.png`, `phone-calendar.png`
- **Why it matters:** The most important Gurpurab of the season is absent, and the one shown is flagged as unverified.
- **Suggested fix:** Before turning on `feat_calendar`, enter the 2026–2027 dates (YYYY-MM-DD) agreed with the Gurdwara committee and mark them checked. Hide unchecked events from Home.

## Low

### L1. Family tree printout and backup filename use the UTC date
- **Status:** fixed. Backup name, printout and account dates use the local date.
- **Where:** `src/familytree/logic.ts:685` and `:715` (`toISOString().slice(0, 10)`). The same pattern is in `src/accounts/logic.ts:84`.
- **Reproduce:** In India after midnight (02:30 IST on 1 Nov), Print or Save backup. The page and file name say 2026-10-31.
- **Screenshot:** `ftprint-popup.png` (file `familytree-backup.json`)
- **Fix:** Use the local date helper already used in `src/simran` and `harmonium` (`dayKey()`).

### L2. Family tree: a future year gives the wrong message
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Reproduce:** Edit details > Born `3000`. The message is "Please write the date as a year (1950)…", not the existing `futureDate` message "This date has not come yet".
- **Screenshot:** `familytree-14-future-date.png`
- **Fix:** Accept any 4-digit year in the format check and let the future-date rule answer.

### L3. An empty harmonium recording is thrown away silently
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Where:** `app/harmonium/instrument.tsx` `stopRecording`.
- **Reproduce:** Start recording, press no keys, then Stop and save. Nothing appears and nothing is said.
- **Screenshot:** `harmonium2-03-after-stop.png`
- **Fix:** Show "Nothing was recorded. Press some keys while recording."

### L4. Subliminal Affirmation "Start: Calm" opens the player paused
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Reproduce:** Tap Start: Calm. The screen shows "Line 1 of 15 · Paused" and you must press Play again.
- **Screenshot:** `affirmations-03-play-calm.png`
- **Fix:** Either start playing, or label the card "Open" rather than "Start".

### L5. Dead ends when a screen is opened directly or with a bad id
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Where:**
  - `/harmonium/step?id=nope`: "This step is not available." with no button.
  - `/does-not-exist`: Expo's developer "Unmatched Route" page with a "Sitemap" link.
  - Learn step page 1: "Back" does nothing without history (console: `GO_BACK was not handled`).
- **Screenshots:** `phone-harmonium-step-id-nope.png`, `phone-does-not-exist.png`, `learn-07-q6.png`
- **Fix:** Add a "Go to Learn Harmonium" button to the not-available cards. Add `app/+not-found.tsx` with a friendly message and a Home button. Use `router.canGoBack() ? back() : replace(parent)`.

### L6. Bad ids show "Check your connection"
- **Status:** fixed for the bani reader (23 Dec 2026). `/bani/999999` and `/bani/abc` now say "This text was not found" and offer Go back (Home when there is no history) instead of a Retry that could never work. An id that cannot be a bani is not sent to BaniDB at all. Test: `src/reader/notfound.test.mjs`. `/pothi/shabad?id=abc` is still open (AUDIT-FOLLOWUP.md).
- **Reproduce:** `/bani/999999` shows "Could not load. Check your connection". `/pothi/shabad?id=abc` requests `api.banidb.com/v2/shabads/NaN` (400) and shows "Check your internet connection".
- **Screenshots:** `phone-bani-999999.png`, `phone-pothi-shabad-id-abc.png`
- **Fix:** Validate the id before fetching. Tell a 404 apart from offline ("This Bani/Shabad was not found").

### L7. Missing Pothi list shows a raw route title and the wrong message
- **Status:** fixed. The screen is titled "My Gutka" and says "This list is not on this phone any more".
- **Reproduce:** `/pothi/list?id=nope`. The header reads "pothi/list" and the body says "No Shabads in this list yet".
- **Screenshot:** `phone-pothi-list-id-nope.png`
- **Fix:** Set a title, and show "This list is not on this phone any more" (the string already exists in Subliminal Affirmation).

### L8. Backend error handling details
- **Status:** deferred in part. Fixed: a `null` body gets a plain 400, and `GET /api/announcements` leaves out drafts. Left: 413 before closing, and HMAC comparison in `safeEq` (AUDIT-FOLLOWUP.md).
- **Where:** `backend/server.js`
- **Problems:**
  - A body of `null` leaks a JS error ("Cannot read properties of null (reading 'username')").
  - Oversized bodies reset the connection instead of answering 413.
  - `GET /api/announcements` returns inactive (draft) announcements, while `/api/content` filters them.
  - `safeEq` returns early on length, so it reveals the admin password length through timing.
- **Reproduce:**
  - `curl -X POST :4000/api/account/signin -d null`
  - a 2 MB body to any POST
- **Fix:**
  - Reject non-object bodies in `body()`.
  - Send 413 before destroying the request.
  - Filter `active: "no"` in the generic GET.
  - Compare HMACs of both strings.

### L9. Voice language button reads "English (India) (Indian English)"
- **Status:** fixed. The button reads "English (India)".
- **Screenshot:** `phone-voice.png`
- **Fix:** Use "English (India)" only.

### L10. Hukamnama is slow on first load (6.1 s)
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Screenshot:** `phone-hukamnama.png`
- **Fix:** Show the cached Hukamnama, or a skeleton, at once and refresh in the background. Measure on a cheap Android phone.

### L11. Admin dashboard tap targets are below 44 px
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Where:** Edit and Delete buttons are 52x36 and 69x36. Nav items are 40 px high. Sort headers are 26 px.
- **Screenshot:** `admin-phone-03-home.png`
- **Fix:** Raise the minimum height to 44 px on narrow screens.

### L12. The same icon means different features
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Where:** "book" is used for both the Nitnem tab and Kirtan Pothi. "sunny" is used for both Hukamnama and Subliminal Affirmation. "musical-notes" is used for both the Listen tab and Learn Harmonium.
- **Screenshot:** `phone-more.png`
- **Fix:** Give each feature its own icon.

### L13. Scrolling chip rows give no hint that they scroll
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Where:** Reader toolbar ("Larivaar", "Speed" cut at the right) and Nitnem filters ("Night" cut at 320 px).
- **Screenshots:** `small-nitnem.png`, `small-bani-2-title-Japji-20Sahib.png`
- **Fix:** Add an edge fade or arrow, or wrap the chips.

### L14. Harmonium keys are hidden from screen readers in the web build
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Where:** `src/harmonium/Keyboard.tsx:124`. The keyboard is one `accessible` group unless a screen reader is detected, and that detection is always false on web.
- **Fix:** On web, expose the keys as buttons (they already have labels).

### L15. Separate account check messages are sometimes repeated in the header
- **Status:** deferred (AUDIT-FOLLOWUP.md).
- **Where:** `app/account.tsx`. The intro block "Save my progress online … ਮੇਰੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲੋ" repeats above every form, under a header with a different name ("My progress online").
- **Screenshot:** `accounts-02-signup-form.png`
- **Fix:** Use one name for the screen. Show the intro only on the first view.

### L16. Dependency licences (informational)
- **Status:** deferred. No change needed (AUDIT-FOLLOWUP.md).
- **Finding:** All dependencies are permissive (MIT, ISC, BSD, Apache-2.0, 0BSD, BlueOak, CC0, Unlicense, CC-BY-4.0 for data, and OFL-1.1 fonts with an MIT wrapper). Two are not:
  - `lightningcss` is MPL-2.0. It is a build tool only, so nothing is shipped.
  - `node-forge` is BSD-3-Clause OR GPL-2.0, so use it under BSD.
- **Fix:** No change needed. Keep the OFL font notices in the app's About or Credits screen.

---

## Security, repository and privacy review (what was checked)

### Security tests

| Check | Result |
|---|---|
| Bad JSON | 400 "Invalid JSON", no echo of input |
| `null` body | leaks a JS error message (L8) |
| Admin API without a token, or with a forged one | 401 |
| Path traversal (`/api/..%2f..%2fpackage`, `/api/library/track/..%2f.secret/words`, `/api/pothi/shabad/..%2f1/tracks`) | 404 or 400. Ids are checked by regex before any file path is built. |
| Rate limits | Admin login: 10 failures per 15 min per address. Accounts: 5 per username, 30 per address, 10 sign-ups per hour. See M1 and M2. |
| Huge bodies | Capped at 1 MB (20 MB for import), but the connection is reset (L8) |
| Admin dashboard | Strict CSP with a nonce, `frame-ancestors 'none'`, every inserted value escaped, token kept in `sessionStorage` |
| Default password | Only accepted from loopback |

### Repository

| Check | Result |
|---|---|
| Secrets and passwords | `git grep` over all 81 commits found none. Only placeholders (`choose-a-long-password`, `change-me`) and `.env.example` files exist. |
| `backend/data/`, CSV, MP3 | Never committed |
| `npm audit` | M3 |
| Licences | L16 |

### Copied content

- **Sakhi and Guru texts:** written as retellings ("your own words").
- **Harmonium sounds:** synthesised by `scripts/make-harmonium-sounds.js`.
- **Gurbani:** fetched from BaniDB at runtime. The Mool Mantar in `course.ts` was checked against BaniDB.
- **Library:** text and links only, from SikhLive.com, with permission per `CONTENT_LICENSING.md`. The permission itself should be filed. H1 is a possible use beyond it.

I could not prove originality of the prose. Have a person spot-check the 10 sakhis and 10 guru summaries with a plagiarism search before release.

### What leaves the phone

| Destination | What is sent |
|---|---|
| BaniDB | Bani, Ang and Shabad ids and search text |
| Your backend | content, Library and Pothi requests (the first lines of the Shabad being read, in Roman letters) |
| SikhLive.com | audio streams, which reveal the user's IP address |
| Overpass and Nominatim | location rounded to about 100 m, or a typed city name (M11) |
| Accounts, only if the user opts in | username (may be an email, stored in plain text), scrypt hashes, learning progress only. Family Tree, recordings and settings are never sent. This matches the notice. |

Two more notes:
- Family Tree data, photos and recordings stay on the device. The backup file deliberately leaves photos out.
- Text-to-speech in desktop browsers may use cloud voices (Chrome's Google voices), but on phones it uses the device engine.

---

## Only a real phone can check this

- **Sound delay:**
  - how long from pressing a harmonium key to hearing it
  - drone and metronome timing
  - how the karaoke highlight lines up with SikhLive streams on mobile data
- **Microphone:**
  - the "Listen to me" pitch detection (`src/harmonium/mic.ts`)
  - the permission prompt and "denied" path on Android and iOS
  - recording your own voice in Subliminal Affirmation (the web shows "works in the phone app")
- **Text-to-speech voices:**
  - whether a Hindi voice is installed, and the fallback to Indian English
  - how Gurmukhi letter names sound
  - the Voice Tutor's sentence highlighting staying in sync
  - speed "Slow"
- **Background play:**
  - Library and Pothi audio, Subliminal Affirmation with the screen off or the app in the background
  - the sleep timer
  - stopping when a phone call comes in
  - the lock-screen controls
- **Notifications:**
  - daily Nitnem and Amrit Vela reminders and calendar reminders firing at the right local time, including after a reboot and when the time zone changes
  - tapping a reminder opening the right screen
  - Android 13+ permission flow
- **Battery:** an hour of drone or metronome, auto-scroll with "Screen on", and Subliminal Affirmation loops with keep-awake.
- **Cheap Android speed:**
  - first launch and Hukamnama load on a 2–3 GB RAM phone
  - scrolling the 3,208-track Library and long Banis
  - Family tree with hundreds of people
  - harmonium keyboard response with several keys at once
- **Also:** the adaptive level-up question in Learn Punjabi games (not reached in the browser), landscape on harmonium screens, system font scaling at 200%, TalkBack and VoiceOver reading order, and "Save for offline" in the Library.
