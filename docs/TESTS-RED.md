# Tests red: every failure, its cause and its fix (testsred, 22-23 Dec 2026)

Branch `feature/more3-testsred`. Run: `npm run typecheck`, `cd backend && npm test`, and every `node ...` command in
the `test*` scripts of `package.json` (about 230 commands, each run once and on its own, browser suites included).

Rule followed: the code was fixed where the code was wrong. A test was changed only where its expectation no longer
matched a deliberate change, and the commit names that change. No check was deleted or loosened, and none was
added to `scripts/ci/known-failing.json`.

## Result

| Run | Result |
| --- | --- |
| `npm run typecheck` | passes |
| `cd backend && npm test` | passes (see "Left for the owner" 1 for one failure seen only while two suites ran at once) |
| Plain app tests (no browser), 200 commands | all pass |
| Browser suites | all pass: journeys-web 29/29, links-web 26/26, inapp-player-web 14/14, social-login-web 44/44, flaky-web, audioclean browser, points-web 14/14, louder-web 7/7, tv gate 39/39, smoke-web, player-web 29/29, onboarding-web 198/198, review-news-web 30/30 |

## The failures named in the task

These three were already fixed on this branch's base by 442155f ("Bring 15 out-of-date checks in line with the
current code", 19 Dec 2026). On this branch they pass and were checked again:

- **Radio count, 14 against 16** (`src/radio/logic.test.mjs`): since job 218, SGPC's three sound qualities (24,
  48 and 128 kbps) are one Listen row. There are still 16 streams, now shown as 14 rows. The test checks both
  numbers. Desi Radio and Baani.Net are hidden on purpose (`status: 'hidden'`, `twentyFourSeven: false`, with a
  note saying why), and the test checks that too.
- **Sehaj Paath** (`src/sehajpaath/logic.test.mjs`): since job 218 the licence line leaves out the source folder,
  which is shown only with `?debug=1`.
- **Paath Nitnem ids** (`src/paath/logic.test.mjs`): the check reads the `NITNEM` list only. `ARDAS` sits apart
  in the same file on purpose (job 219).

## Failures found on this branch, with cause and fix

### Code that was wrong (fixed in the code)

1. **Calendar: hook order in `ReminderSwitch`** (`src/calendar/EventDetail.tsx`, c9bb424). The component
   returned early on `feat_reminders_fix` before calling `useState`. When the server's settings arrive and the
   switch changes while a Calendar row is on screen, React sees a different number of hooks. This was found by
   journeys-web once it turned the switch off on its own server. Every hook now runs before the early return.
2. **Search: "See all in Banis" lost its words** (`app/granths/banis.tsx`, `app/granths/folder.tsx`, cb13ff2).
   With `feat_granths_regroup` on (its default), `/granths/banis` redirects to the Banis folder. The redirect
   dropped `?q=`, and the folder had only its short-list filter, so Search's Banis section led to a list that
   ignored the words. Now the redirect carries `q`, and the Banis folder and its sub-folders show the Banis search
   box (`feat_search_scopes`), searching every bani under the folder once each. A source check was added to
   `src/search/scopes.test.mjs`.

### Tests whose expectation was out of date (changed in the test, reason from the code)

3. **Windows checkout** (212d956): the gurus and debug tests matched `\n` in a CRLF checkout, and the
   affirmations test built its path from `URL.pathname`. They now read sources as git stores them (LF) and use
   real file paths. Same checks.
4. **deep-link-back** (8efb93d): `folderFor` gained an argument in a92180c, and the test still matched the old
   call.
5. **backend `test.js` and `previewstamp.test.js`** (4fddaa0, 5304a1e): the server took 10-14 s to answer on a
   busy PC, past the old 10-15 s wait. Both now wait up to 60 s, like the other server tests. A server that
   exits now fails at once with its own output. No check changed.
6. **flaky-web** (d850ff7): Home stays mounted under deep-linked screens, and its Today block (`feat_home_today`,
   on since 21 Dec) asks BaniDB for today's Hukamnama. The test counted that request as a reader request; it now
   leaves it out. In the same commit, **audioclean browser**: the A/B check waited a fixed 0.9 s; it now waits up
   to 5 s for playback to pass 0.3 s. A CSP block still fails it.
7. **player-web** (fe3d7ac): the line-timing note has been developer-only since job 218 (e1884d3), so it must now
   stay hidden without `?debug=1`. Sing Kirtan (49b47e9) reworded its pick note and heads the list "Ready to sing".
8. **smoke-web** (12daa62): `feat_desktop_menu` (on by default) hides the bottom bar from 1024 px
   (`app/(tabs)/_layout.tsx`), so at 1366 px the five tabs measured 0 px. At that width the side menu is now held
   to the same rules: all five entries present and 48 px tall, and no bottom tab showing.
9. **onboarding-web** (3dc82c9): 0d6c9a2 reworded the web reminder note (`src/calendar/remindStrings.ts`). The
   note is still true, so the test now looks for its current sentence.
10. **review-news-web** (f208820): the Sangrand screen shows the month's pauri from today's date, so the check
    began failing at the Poh Sangrand (14 Dec). The test now fixes the clock: 1 Dec must show Maghar, and 23 Dec
    must show Poh, each without the other month's pauri.
11. **journeys-web** (e0c7098), several checks:
    - Home: with `feat_design_polish` today's Hukamnama is the hero's "Today's Hukamnama" button, not
      "Read now". The splash is now waited out.
    - Nitnem: polished rows are "Japji Sahib" under a Morning heading, not "Japji Sahib, Morning".
    - Sikh History: on the website only rows with a saved copy are listed (owner, 20 Dec 2026), and they open
      the saved-page reader. The run saves one test page in `backend/savedpages.js`'s format.
    - Calendar: the day-before switch exists only with `feat_reminders_fix` off, so the check turns it off on
      the run's own server and back on after. This helper first replaced the whole settings (PUT
      `/api/admin/config` saves everything) and switched Search off for the checks after it; it now merges into
      the current settings.
    - Search chips carry the full source name since 11ba1e6, and show only when there are Gurbani results.
    - `feat_easy_mode` replaces the whole Home, so it stays off here unless `JOURNEY_EASY=1`. Easy Home has its
      own test.
12. **links-web** (a0834c3): on the website a dashboard-added row can no longer reach `/view` from a list.
    History lists only saved pages, `feat_web_hide_pages` (always on) leaves out rows the website can neither play
    nor show, and `feat_inpage_play` (always on) plays rows that have an official player on their own page. The
    test now checks that History leaves those rows out and counts them. The viewer is opened by its address (as
    a notification or a shared link opens it), with the same source line, card, YouTube embed and no-way-out
    checks. Back with nothing before it goes Home (`app/view.tsx`). The Amritvela Apple Music row plays in the
    in-page sheet.
13. **inapp-player-web** (70c0e14): for the same `feat_inpage_play` reason, the Amritvela SoundCloud row plays on
    its own page. Our player is then opened by a SoundCloud address, with all the old control checks. Back goes
    Home for the same reason as in 12.
14. **social-login-web** (52e4a6d): a162e84 turned `feat_sync_saved_simran` on by default. With it on, the account
    screen heads the offer "This phone already has progress, saved items or Simran counts" (`S.guestTitleMore`,
    `app/account.tsx`). The test now looks for that wording.

## Left for the owner

1. **`backend/ask.test.js`, per-person limit: one failure, not reproduced.** It failed once ("the fourth is
   refused", "usage counts for today") while two full test runs shared the machine. Alone it passed 6 of 6
   times, and it passed in the full runs. The backend tests draw random ports from overlapping ranges (for
   example `ask`, `onboarding`, `gurmukhisound` and `pointsapi` all start at 6000). If two runs at once ever
   share a port, one test talks to the other's server. That is a likely cause, but I could not prove it, so the
   test is unchanged. Run the suites one at a time, or give each run its own port range if parallel runs are
   wanted.
2. **`tv/tests/gate.test.mjs`** is a browser test in a plain-looking script. It failed once because Chromium did
   not start within 180 s on a loaded machine. Alone it passes (39/39).
3. **`backend/test.js` takes about 4.5 minutes** on this PC (259 s). A runner with a 3-minute limit reports it
   as failed.
4. **`scripts/ci/known-failing.json`** still lists two player-web karaoke checks ("until job 86 is merged").
   player-web passed 29/29 here, so CI may report them as STALE. Both passed again on 26 Dec 2026 and were
   deleted from the list.
5. **Dashboard-added History rows never show on the website.** Only a row with a saved copy is listed there
   (owner, 20 Dec 2026). links-web now checks exactly that. If the owner expects new History links to appear on
   the website, the page needs saving (`npm run pages:save`) first.
6. The header comment of `scripts/inapp-player-web.test.mjs` still carries a second block copied from
   links-web. It is only a comment, older than this work, and left as it was.
