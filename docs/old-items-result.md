# Old unchecked items: checked against the code, the docs and the live data (24 Dec 2026)

Branch `feature/old-items`. Live data (`L:\Gurbani App Data\overnight\live-data`) was only read, never written. No
audio was streamed, downloaded or uploaded, no approval status or `backend/data` was touched, no Gurbani text was
typed or edited, no package was added, and no test was deleted, skipped or loosened.

No list with the J numbers was in the repo or the live data, so each item was matched to the doc that names it:
J55 = Mehnga Singh timing checks (docs/MEHNGA-QA.md), J56 = Mehnga retry (docs/MEHNGA-RETRY-REPORT.md, "job 56"),
J60 = kirtan grade A/B (docs/KIRTAN-GRADES-REPORT.md, "seed 60", `timing-60`). If the owner meant something else by a
number, say so.

## Summary

| Item | Code fault? | Done | Not done, and why |
| --- | --- | --- | --- |
| J55 Mehnga timing | No | Live state checked; docs/MEHNGA-QA.md now has a dated "Live state" section | Listening by ear (needs a Gurmukhi reader) |
| J56 Mehnga retry | No | Live state matches the report | 18 retry runs not finished; 6 passes not published (owner listens first) |
| J60 kirtan grade A/B | No | Recount on live data matches the report exactly | Voice-only re-run and listening: owner decision |
| 3 Dhadi retries | No | Live row checked | Retrying means streaming audio from SikhLive (not allowed here); hiding is the owner's call |
| 6 dead links | No | All 6 checked in live data; app behaviour checked in code | Hiding or replacing them is an owner decision (approval status) |
| MP3Gain result | No | Repo searched | No MP3Gain run or result exists; it is a plan only |
| Duet text fixes | **Yes, one** | **Fixed**: "Remind me when it arrives" | Native check of the Punjabi/Hindi drafts; "Subliminal Affirmation" rename needs the owner |
| GurmatGyan setup | Unknown | Repo, docs and live data searched | Nothing called GurmatGyan exists anywhere; owner to say what it is |

## J55: Mehnga Singh paath timing (docs/MEHNGA-QA.md)

- Code read: `backend/sehaj.js` (corrected-speed copies get scaled timings marked `unverified`, or none when the scale
  is missing), the `/api/library/track/mehnga-NNN/words` route in `backend/server.js`, tier handling in
  `src/library/wordsync.ts`. Its tests (`backend/sehaj.test.js`) run in `npm test`. No fault found.
- Doc out of date, now fixed: the page said "Nothing is published". Live has **119** `wordsync/mehnga-NNN.json`
  (55 verified-word, 64 line-level, all `listened: false`, written 4 to 6 Dec). 15 that the after-rerun table calls
  needs-review or unverified are live with a passing tier from a later run on 6 Dec 16:32 to 16:38. The new "Live state"
  section in docs/MEHNGA-QA.md lists them. The CSV tables were not changed: they record that run.
- `mehnga-047` (Ang 460-470, plays 1.84 times too fast): no live timing. The seed still lists its duration as 19:05
  (the length of the fast file). That is the file the app plays unless `feat_sehaj_speed_fix` serves the corrected
  copy, so it was left as is.
- Not done: listening by ear (`mehnga-listen.html`). The Python tests (`test_mehnga_qa.py`, `test_sehaj.py`) could not
  be run: running Python was blocked in this session. Run them on the PC.

## J56: Mehnga retry (docs/MEHNGA-RETRY-REPORT.md)

- Checked: the 24 retry tracks are exactly the 24 with no live timing file, so nothing from the retry was published
  without the owner, as the report says.
- Not done: 18 of 24 runs are "not finished", and the 6 passes (010, 017, 026, 046, 050, 052) are not published. Both
  need the timing PC and the owner's listening. `test_retry_mehnga.py` was not run (Python blocked, as above).

## J60: kirtan grade A/B (docs/KIRTAN-GRADES-REPORT.md)

- `node scripts/kirtan-sync/grade-report.cjs summary <live wordsync> <live library.json>` (read only): 312 kirtan
  timings, A 150, B 162, **0 stored grades differ from today's rule**, and the same counts of failed checks
  (conf 83, cover 104, control 34, margin 26, lines 6) as the report. The code and the report agree.
- The report's label note is out of date but harmless: "Timing not verified" is now a developer note shown only with
  `?debug=1` (`src/library/karaokeLabel.ts`).
- Not done: the voice-only re-run of all 162 B recordings (about 30 hours) and listening. The report leaves these to
  the owner and advises leaving the live timings as they are.

## 3 Dhadi retries

Read as the Dhadi recording that failed the same way on all 3 tries of the loudness and audit runs:
`b6b6c10023a0`, Kavishr Jarnail Singh Sabhrawa, "Parsang Bibi Rajni" (stream ends at 1,427 of 3,099 s). If the owner
meant something else, say so. No live Dhadi row has a recorded failure (`listen-failures.json` has none, and all 370
`dhadi_links` rows answer HTTP 206).

- Live: the row is still `approved: true`. In the app a cut-short file plays until it ends early, then moves on
  (docs/AUDIO-AUDIT.md). That is correct behaviour, not a fault.
- Not done: retrying it again would mean streaming the audio from SikhLive.com, which this job may not do. Hiding the
  row (dashboard, Library, Shown = no) or asking SikhLive.com is the owner's call.

## 6 dead links (404)

All 6 are still in live `library.json` with `approved: true`:

| Id | Title | Note found while checking |
| --- | --- | --- |
| 6a0404379e3d, c383ce1e7be6, cc69c3f8decf, dd6e47ca9e98 | Brahm Da Gyan Part-02 (Giani Thakur Singh Ji; albums Anand Sahib, Chaupai Sahib, Jaap Sahib, Rahras Sahib) | The file paths sit in a folder named "[GIANI SANT SINGH MASKIN]", so the reciter may be listed wrongly too |
| 282f8ad5ca26 | Anand Sahib Viakhya Part 11 (Giani Thakur Singh Ji) | |
| 92508a50599d | "Bhai Nirmal Singh Khalsa - GurmatChanan.com" | The title is the other site's watermark; the file name says "Baajigar Dank Bajayee" |

- Code: a tapped 404 shows "Couldn't play" with Retry, and continuous play skips it (at most 3 in a row). That is
  covered by `test:player-web`. No code fault.
- Not done: hiding these rows, or fixing their reciter and title, changes what the app shows. Those are dashboard
  decisions for the owner (approval status), not code. The links were not fetched again.

## MP3Gain result

The only mention is docs/AUDIO-HOSTING.md section 3: a plan to make normalised copies with MP3Gain or ffmpeg
`loudnorm` once permission to host copies exists. There is no MP3Gain run, output or result in the repo or the live
data. Even volume works today without copies (docs/EVEN-VOLUME.md, live `loudness.json`). Nothing to fix. Not done:
the run itself is the owner's, on the PC, and needs hosting permission first.

## Duet text fixes (notes/122, 215, 216)

**Fixed (code fault).** On the Duet "not here yet" Hukamnama state (`feat_design_polish`), the button said
**"Remind me when it arrives"** (Punjabi and Hindi the same). Pressing it only turns on the normal daily Hukamnama
reminder at the time saved in Settings (`app/daily-hukamnama.tsx`, `setHukamReminder`). Nothing watches for the
Hukamnama arriving, so the button promised something the app does not do.

- Now: "Remind me every day at 06:00" (the saved time), and after pressing it "The daily reminder is on, at 06:00."
  The Punjabi and Hindi say the same and are marked **DRAFT, native check needed** in `src/dailyhukamnama/logic.ts`.
- `reminderTime(hour, minute)` in `src/dailyhukamnama/logic.ts` gives HH:MM, with 06:00 when the saved value is
  unusable.
- Tests added in `src/dailyhukamnama/logic.test.mjs`: the time format, every language names the time, no "arrives"
  promise, and the screen passes the same time it schedules. The web journey's button name in
  `scripts/journeys-web.test.mjs` is updated to the new words; the check itself is unchanged.
- Not done (owner or native speaker):
  - The Punjabi and Hindi drafts in `src/dailyhukamnama/logic.ts` (bringing, yesterday, remind, remindOn, older,
    rough, the screen-reader labels) and the Saved and Gutkas words in notes/215 need a native check.
  - "Subliminal Affirmation" is still the feature's name (notes/122). Renaming it needs the owner's approval.
  - The fonts named in the Duet brief (Fraunces, DM Sans, Noto Sans Gurmukhi) are not bundled. The design has since
    moved to Tiro Gurmukhi and Mukta (CLAUDE.md), so this is no longer an open item.

## GurmatGyan setup

Nothing named GurmatGyan or Gurmat Gyan is in the code, the docs, the scripts or the live data. The nearest names are
the ragi group "Gurmat Gian Group" (`backend/ragidisplay.js`), GurmatVeechar.com (the Sehaj Paath source) and
GurmatChanan.com (a watermark in one dead-link title above). Not done: the owner needs to say what this setup is.

## Checks run

- `npm run test:daily-hukamnama`: all pass (backend 70+, app 11 plus the new wording checks, PC 9).
- `npm run typecheck`: pass.
- `cd backend && npm test`: everything passes except two checks. They were not run on the base commit (5e9b5dd)
  separately, but both test player code this branch does not touch, so they should fail there too (`git diff` on `src/listen`, `src/paath` and `src/library` is
  empty):
  - `scripts/test-audit83.mjs` (c): "a failed station shows the plain message and a Try again button". The source
    pattern it looks for is no longer in the player card.
  - `src/paath/audio.test.mjs`: "failing politely: a file that will not play says so and the same button tries again".

  They were left as they are (not skipped or loosened). They need their own fix: either the player lost its Try again
  wiring, or the tests trail a later rewrite. Look before changing either.
- Not run: the Python timing tests (blocked in this session) and the web journeys (they need a browser build).
