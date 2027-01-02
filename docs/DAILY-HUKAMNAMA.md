# Today's Hukamnama (daily Hukamnama of Sri Harmandir Sahib)

Behind `feat_daily_hukamnama`, **off by default**. It has a Feature check row in the dashboard. Since
27 December 2026 the app has one Hukamnama page (`/hukamnama`, `app/hukamnama.tsx`) for this and for the BaniDB
Hukamnama (`feat_hukamnama`): either switch opens it, and each part shows with its own switch. `/daily-hukamnama`, the
address the second page had, leads to it on the same day.

With this switch on the page shows the day's Hukamnama of Sachkhand Sri Harmandir Sahib with:

- its date and Ang;
- **Play**, which streams the Hukamnama Audio from SGPC's own link;
- **Katha**, which streams the Katha Audio;
- the text, in Gurmukhi with Punjabi, English or Hindi;
- karaoke, where it exists;
- the archive of earlier days.

**The Hukamnama alert** (`feat_hukamnama_alert`, on since 26 Dec 2026; `backend/alerts.js`): a person can ask to be told once a
day, when the day's text is on the server. While somebody has asked, the text is fetched from BaniDB at the same times with
`feat_daily_hukamnama` off too; the SGPC page is then not asked. See docs/NEWS.md, Alerts.

## Where everything comes from

| What | From | How |
|---|---|---|
| Date, Ang, the **Hukamnama Audio** and **Katha Audio** links | The SGPC page, <https://hs.sgpc.net/index.php> | The server makes one request at 05:45 IST and parses these four facts only. |
| Gurmukhi, transliteration (English letters and Devanagari), English, Punjabi and Hindi meanings | BaniDB, `GET https://api.banidb.com/v2/hukamnamas/YYYY/MM/DD` | The same date. The SGPC page's own Punjabi and English text is **never** read or copied. |
| The audio itself | SGPC's server | The app streams the link in its player, with SGPC named. The audio is **never** downloaded, stored or proxied by our server or the app. |
| Line timings (karaoke) | The owner's PC | A Windows task of its own, every 15 minutes (below). Only the timings file is kept. |

**Never guess file names.** On 2026-11-25 the page named its files `SGPCNET251126.mp3` and `katha251126.mp3`. That is
day-month-year, so a name built from the date would point at the wrong file. The links are always read from the
`<audio>` (or `<source>`, or a link to an audio file) right under the label **Hukamnama Audio** or **Katha Audio**.

A link is used only if all of these hold:

- it is `https` on `sgpc.net` or a subdomain of it;
- the two labels give different links;
- the page's date is the day being saved (before SGPC updates the page, it still shows yesterday's).

`HUKAMNAMA_AUDIO_HOSTS` can allow one more host if SGPC moves its audio. Check that with SGPC first.

**Permission.** Asking SGPC for permission to link their audio is the owner's job. The app credits SGPC on the card
(“Audio: SGPC, Sri Harmandir Sahib”), links to the SGPC page, and names SGPC on the lock screen while it plays.

## The server (`backend/dailyhukamnama.js`)

- **Schedule:** 05:45 IST (since 3 January 2027; the app's own reminder rings at 06:00), then retries at 06:00, 06:30,
  07:00 and 08:00. A retry runs only while the day is not complete, meaning it lacks the BaniDB text or the Hukamnama
  Audio link (Katha is optional). Nothing is fetched while the switch is off.
- **Still yesterday there:** a page of SGPC, or an answer of BaniDB, with another date than today is not used for anything.
  With nothing of today no record is written; with BaniDB's text only, the text is saved and the next try asks for the audio.
- **Catch-up:** if the server starts after 05:45 IST and today is missing, it tries once, at most once an hour.
- **Turning the timer off:** `HUKAMNAMA_SCHEDULER=off` stops the timer; the dashboard's Refetch still works.
- **Requests:** each run makes one request to the SGPC page and one to BaniDB. So SGPC is asked once on a day whose
  Hukamnama is there at 05:45, and at most five times on any day. The User-Agent is `SangatSaathi-daily-hukamnama/1.0` and
  says this, with no personal details; the timeout is 20 s.
- **Storage:** `DATA_DIR/hukamnama/<date>.json` holds one record per date, and these files are the archive. A failed
  attempt never replaces good values already saved. The attempt log is `DATA_DIR/hukamnama/log.json` (last 200).
- **Ang check:** the SGPC Ang is compared with the BaniDB Ang, and a difference shows in the dashboard.

| Endpoint | Answer |
|---|---|
| `GET /api/hukamnama/today` | Today's record (IST), else the latest recorded earlier day, so its audio and Katha still play. The answer says which: `date` is the record's own day, `today` the server's day (IST), `isToday` false for an earlier day (cached 60 s instead of 300). The app never shows an earlier day as today's: `loadCurrent` keeps the newer of this and BaniDB's today, and an older one is shown with its date and a note (`pickCurrent`, `isStale`). 404 while off or before the first save. |
| `GET /api/hukamnama/YYYY-MM-DD` | One day: `{ date, today, isToday, ang, time, shabadIds, lines: [{ id, shabad, ang, line, gurmukhi, translit, translitHi, english, punjabi, hindi }], audio: { hukamnama?, katha? }, credit, timings }`. `timings` is null unless graded A or B and deployable. |
| `GET /api/hukamnama/archive?offset=&limit=` | Newest first: `{ total, items: [{ date, ang, lines, audio, katha, karaoke }] }`. |
| `GET /api/admin/hukamnama` | Signed in. Switch, times, next run, every saved day with its problems and timings grade, last attempts. |
| `GET /api/admin/hukamnama/YYYY-MM-DD` | Signed in. One full record (SGPC facts and errors too) and its timings state. |
| `POST /api/admin/hukamnama/refetch` `{ date }` | Signed in. Fetches that day again now. SGPC is asked only for today's date, and at most once a minute. |

**Dashboard.** **Daily Hukamnama** in the menu has a dot for the switch. It shows every saved day: the Ang (with the
SGPC check), the text state, both links with a small player that streams from SGPC directly, the karaoke grade, and
the errors. It also has a **Refetch** for any date and the attempt log. The switch is in App settings.

## Karaoke on the owner's PC

**Since 2 January 2027** the Windows task **Sangat Saathi Hukamnama timing** does this: `hukam.py` in
`L:\Gurbani App Data\timing-hukamnama` looks every 15 minutes for a saved day that has a recording and no timing (notes
repo, `handover/hukamnama-timing`). It uses the same `scripts\daily-hukamnama\hukamnama-sync.cjs`, with the sound model of the
kirtan timing, and writes into `L:\Gurbani App Data\overnight\live-data`.

`scripts\daily-hukamnama.ps1` is the older way, by hand or with a task of its own, and nothing uses it now. Do not
register it beside the new task: the day would be timed twice, so `-Register` refuses while the new task is there. What it does:

`scripts\daily-hukamnama.ps1` runs `scripts\daily-hukamnama\hukamnama-sync.cjs`. For the date (default: today in India)
it does the following:

1. **Gets the day's record.** It looks in this order:
   - `<DataDir>\hukamnama\<date>.json`, from the server's morning run;
   - `GET <Api>/api/hukamnama/<date>`, with `-Api`;
   - for today only, one request to the SGPC page plus BaniDB.
2. **Downloads the Hukamnama Audio** to `L:\Gurbani App Data\hukamnama\<date>\audio.mp3`. Only `https` links on `sgpc.net` are
   downloaded, at most 200 MB.
3. **Runs the model** with `emis.cjs` from the wordsync tools in `L:\Gurbani App Data\SGGS_Work\wordsync` (or `-Tools`). The
   model is in `L:\Gurbani App Data\SGGS_Shared` (or `-Assets`).
4. **Aligns the BaniDB lines** with the kirtan line aligner (`kirtan-lines.cjs`: a line graph in reading order, where
   the rahao may be read again) and grades the result:
   - **A:** average confidence ≥ -0.8, ≥ 85% of lines found, ≥ 80% in order, ≥ 40% of the voiced audio covered;
   - **B:** ≥ -1.1, ≥ 60%, ≥ 60%, ≥ 25%;
   - **C:** anything else.

   These are first values. Check the first days by ear: the log lists three moments to listen at on the SGPC player.
5. **Writes only the line timings file** `<DataDir>\hukamnama\timings\<date>.json`. It uses the same format as the
   kirtan timings (`backend/kirtanlines.js`, `kind: "kirtan"`) with the id `hukamnama-<date>`. The server checks the
   file again on every read.
6. **Deletes** the audio and the model output (also when a step fails) and logs to
   `L:\Gurbani App Data\hukamnama\daily-hukamnama.log`.

A date that already has a timings file is skipped (`-Force` redoes it). If the backend runs on another machine, copy
`<DataDir>\hukamnama\timings\` there, as with the kirtan timings.

**In the app:** with grade A or B timings, the lines light in time while the day's Hukamnama Audio plays in the app.
Without timings, while the Hukamnama Audio plays in the app, the line moves with the audio: it is estimated from how
far the recording has played, each line taking its share by its number of letters (`src/library/roughFollow.ts`, the
same estimate as for untimed bani recordings). It is shown as an estimate (a wash, never the gold "being read" edge),
with a note that it can be a line or two out. While the audio is not playing, **Follow along** lights one line at a
time at a reading pace (adjustable, words a minute), labelled as not linked to the audio.

### Task Scheduler steps of the older way (06:15)

Run these from the main checkout, not a temporary worktree, because the task keeps the script's path:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\daily-hukamnama.ps1 -Register
```

This registers **Sangat Saathi daily Hukamnama karaoke**: daily at **06:15**, repeated every 30 minutes until 08:15,
so a late SGPC page is still caught. It runs as you while you are signed in (no password is stored), starts later if
the PC was off, and stops after an hour. To do the same by hand in `taskschd.msc`:

1. Click **Create Task…**. Name it *Sangat Saathi daily Hukamnama karaoke* and choose **Run only when user is logged on**.
2. Under **Triggers**, add a new trigger: **Daily**, at **06:15**. Tick **Repeat task every 30 minutes** for a duration of **2 hours**.
3. Under **Actions**, add a new action:
   - Program: `powershell.exe`
   - Arguments: `-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "<checkout>\scripts\daily-hukamnama.ps1"`
   - Start in: `<checkout>\scripts`
4. Under **Settings**, tick **Run task as soon as possible after a scheduled start is missed**, set **Stop the task if
   it runs longer than 1 hour**, and choose **Do not start a new instance** if the task is already running.

06:15 is PC time. If the PC is not on India time, use the local time that matches 06:15 IST. To check the setup, run
the script once by hand. Add `-Date 2026-11-25 -Force` to redo a day whose record has an audio link. Remove the task
with `-Unregister`.

The script needs `node` (18 or later) and `ffmpeg` on PATH, `emis.cjs` in `-Tools`, and the model in `-Assets`. It
stops with a message if any of them is missing.

## App screen (`app/hukamnama.tsx`)

One page, in this order:

1. The date, the Nanakshahi day, the place, the Ang and the time of issue. An earlier day is titled by its date.
2. With `feat_daily_hukamnama`: **Play** and **Katha**, what the audio is doing, and the SGPC credit with a link to the
   SGPC page (`src/dailyhukamnama/parts.tsx`, `useDayAudio.ts`). On the day of a Sangrand, its row (`feat_sangrand`).
3. **Meaning language** (ਪੰਜਾਬੀ, हिंदी, English, and Letters above them), then the shabad in the shared reader (`src/Reader.tsx`), always opened at its top. Its bar has
   Save, text size, Larivaar, Find, auto-scroll and Follow along at a reading pace; a long press copies a line or makes a picture.
4. After the shabad: the Hukamnama alert (`feat_hukamnama_alert`), the Sangrand on other days, the earlier days
   (`feat_daily_hukamnama`) and Send feedback.

- Opens from Home, More, Easy Home, Search, the player, Continue listening, Saved, the reminder and the alert.
- With `feat_daily_hukamnama` off (or no server), the text comes from BaniDB and the recordings and the earlier days
  are not there. With `feat_hukamnama` off, the page still opens from its own More tile, Today's Hukamnama.
- **Katha** shows only once its file answers (`src/dailyhukamnama/audioReady.ts`): SGPC's page names the file hours before
  the katha is there. Until then the page says "Today’s katha usually comes later" and asks again every five minutes.
- While the Hukamnama Audio plays, its line is lit (with timings) or washed as an estimate, and kept in the middle of the
  screen (`lead` of the reader, `scrollForLine`); a hand scroll pauses that for 5 s. Follow along and auto-scroll rest meanwhile.
- The saved copy opens at once and the server's answer takes its place (`savedFirst`).
- Both recordings play in the app's shared player (lock-screen controls, mini player). If the audio fails, a line says
  so, and the text stays.
- **Headings** are shown smaller and centred. A heading is BaniDB's own mark (`headingFrom`): the line it gives no meaning
  by Prof. Sahib Singh for, which the server keeps as `meant: false`.
- Dates follow the page's language (`src/chrome/dates.ts`).
- **Save** keeps `hukamnama:<date>` and that day's lines on the phone (`src/favourites/savedHukam.ts`), so Saved opens that
  shabad later, not today's. A saved day gets its audio from the server's record when it is the same shabad (`withRecord`).
  Unsaving also removes that day's kept lines (`dropSaved`); Saved clears any others it finds.
- **One day everywhere:** this page, Home and Pangti of the day all take today's Hukamnama from
  `loadCurrent` (`src/dailyhukamnama/current.ts`). Where that day is an earlier one, Home names it by its date
  ("Hukamnama of …"), never "Today's Hukamnama".
- **Earlier days** (60 at most): buttons for a few, one drop-down with search for more than six (`/hukamnama?date=YYYY-MM-DD`).
  The last copies are kept on the phone for offline. Days between two saved ones are listed as "not saved"; the owner can
  fetch the text of such a day with Refetch on the dashboard's Daily Hukamnama page (SGPC's audio of a past day cannot be).
  A link to a day the server does not have asks BaniDB for that date.
- **Needs review:** the Punjabi and Hindi screen words in `src/dailyhukamnama/logic.ts` (`TEXT`) need a Punjabi
  speaker and a Hindi speaker to check them before the switch goes on.

## Tests

`npm run test:daily-hukamnama` runs these, all without the network:

- **`backend/dailyhukamnama.test.js`** (also in `npm test --prefix backend`):
  - the parser, on the saved sample page `scripts/samples/sgpc-hukamnama-page.html`. The sample keeps the page's
    structure with placeholder text, not SGPC's text. Variants cover a missing data block, Gurmukhi Ang only,
    `<source>`, links on other sites, two dates, and a label with no link;
  - the BaniDB mapper, on `scripts/samples/banidb-hukamnama-2026-11-25.json`;
  - the schedule, records and retries, with a fake network;
  - the endpoints, with the server pointed at a local stub (`HUKAMNAMA_SGPC_URL`, `HUKAMNAMA_BANIDB_URL`).
- **`src/dailyhukamnama/logic.test.mjs`:** the app's reading of the server answer, languages, karaoke and the wiring.
- **`scripts/daily-hukamnama/hukamnama-sync.test.cjs`:** the aligner and grades, on synthetic model output from a
  placeholder shabad (not Gurbani), and the whole PC run with stubs. It checks that only the timings file is written
  and that the audio is deleted.
