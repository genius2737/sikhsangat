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
