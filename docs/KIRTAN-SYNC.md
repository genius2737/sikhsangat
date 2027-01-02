# Kirtan sync (line karaoke for Kirtan and Shabad tracks)

Paath tracks already light up word by word (DATA_DIR/wordsync, the Reader karaoke). Kirtan is different: the rahao and the first line come back many times, instruments play between lines, and later stanzas may be left out, so a recording cannot be aligned verse after verse. Kirtan sync works at the **line** level: for every sung line occurrence it finds the start and end time, and the Library player shows that line in Gurmukhi, lit in time with the audio, with the next line smaller.

It is part of the Library (`feat_library`) and adds no new switch. Only tracks with a deployed timing file show lines; every other track plays exactly as before.

## The method (`scripts/kirtan-sync/kirtan-lines.cjs`)

Input: the mms-300m CTC model's per-frame log-probabilities for the recording (50 frames a second, 31 letters), made once per track by the paath toolkit's `emis.cjs`. The text is our own SGGS line index, built once from BaniDB (`node kirtan-sync.cjs index`: all 1430 Angs, 60,403 lines, 5,542 shabads, kept on the PC in `C:\SGGS_Work\wordsync\kirtan\sggs-lines.json`).

**1. Which shabad.** Candidates come from three places:
- the title: its words' first letters through BaniDB's romanized first-letter search (`searchtype=7`), ranked by how many title words match the transliteration word by word (consonant skeleton, so "hum aise" matches "ham aaise"). A title that is only the singer's name or "Track-1" gives no clue;
- an Ang in the title ("Ang 671"): every shabad on that Ang;
- the audio: the letters the model hears over the whole track, matched against every shabad in the index by weighted letter trigrams (top 15).

Every candidate is then aligned to the audio (step 2) and scored by its kept letters, each weighted by how much better than the threshold it fits. The best wins. If the next candidates explain a clearly separate part of the recording (at least 30 s or 10% more singing, three or more confident lines), up to three shabads are combined, for live recordings with more than one shabad.

**Long compositions.** A few long texts (in the sample: shabad 182 with 72 singable lines, 3150 with 118, 1359 Bavan Akhri with 166) fit a little of almost any singing just because they have so many lines; they turned up as audio candidates on six of the ten sample tracks. So a composition with more than 30 singable lines (95% of SGGS shabads have 25 or fewer) is added as a second shabad only when the title or an Ang points to it, and when it wins only from the audio the track is graded C. A candidate too big for one pass on a long track (over 400 million letter-state frames, e.g. Bavan Akhri on a 15-minute track) is skipped and named in the report.

**2. Line graph alignment.** Every singable line of the shabad (headings such as "ਰਾਗੁ ... ਮਹਲਾ ੫" left out; "ਰਹਾਉ" and stanza numbers shown but never aligned) is one chain of CTC letter states. One Viterbi pass over the whole track may, at the end of any line, go on to the next line (free), sing the same line again (-1), go back to the rahao, the first line or the start of a stanza (-2), or jump anywhere else (-6). Between lines it may rest in a **music** state for as long as needed, which scores -3 per frame (instruments, alaap, silence, a spoken word). A line sung for real fits its letters far better than that; a wrong line fits worse, so it is not chosen. Ragis often sing half a line and repeat it, so a line may also be entered or left at a word boundary (-3).

**3. Occurrences kept.** Each occurrence on the decoded path gets a start and end (its first and last confidently heard letter frame), a confidence (the mean over its letters of each letter's mean log-prob, so a vowel held for two seconds counts once) and a cover (the share of its words whose letters were all sung). It is kept only with confidence ≥ -1.5 (the paath threshold), cover ≥ 0.5, at least 2 words fully sung and a length of 0.8 to 45 s. Everything else is dropped and never shown.

**4. Grade.** Per track:

| | avg confidence | singing explained | vs. control | margin | occurrences |
|---|---|---|---|---|---|
| A | ≥ -0.8 | ≥ 55% | ≥ 4× | ≤ 0.5 | ≥ 6 |
| B | ≥ -1.1 | ≥ 35% | ≥ 2.5× | ≤ 0.7 | ≥ 4 |
| C | anything else | | | | |

- *Singing explained*: the share of frames where the model hears letters (widened by a quarter second) that fall inside a kept occurrence.
- *Control*: the same method on two unrelated shabads (chosen from the track id); the ratio is how much better the chosen shabad fits.
- *Margin*: the fit of the best other candidate (shabads with mostly the same text are one) divided by the chosen one's fit. A margin near 1 means another shabad fits almost as well.

**deployable yes** needs grade A or B (so never a long composition found only from the audio), a found shabad, SGGS Ang numbers on every line and a file that passes the backend check. Grades come from these automatic measures, not from listening. `report.txt` lists three moments per track with the line that should show, for a check by ear.

## The timing file

`DATA_DIR/wordsync/<track id>.json`, the same folder and name as the paath word timings, marked `kind: "kirtan"` (paath files have no kind):

```json
{ "id": "39d2c6fc0d4c", "kind": "kirtan",
  "bani_or_shabad": "Shabad 2558, Ang 671: ... [BaniDB shabad 2558]", "method": "kirtan lines: ...",
  "avg_conf": -0.608, "threshold": -1.5, "duration": 582.56, "grade": "A", "deployable": "yes",
  "metrics": { "avgConf": -0.608, "cover": 0.79, "controlRatio": 8.58, "margin": 0.258, "...": "..." },
  "lines": [{ "id": 29014, "shabad": 2558, "ang": 671, "line": 9, "gur": "ਸਭੁ ਕੋ ਮੀਤੁ ..." }],
  "sequence": [{ "line_id": 29014, "ang": 671, "line": 9, "start": 12.04, "end": 18.32, "conf": -0.338 }] }
```

`lines` holds only the lines that are sung, with their BaniDB text, so the app needs no other request. `backend/kirtanlines.js` checks every file on read (the batch also checks it before writing).

## On the PC (`C:\SGGS_Work\wordsync`)

The scripts live in the repo under `scripts/kirtan-sync/` and are copied to `C:\SGGS_Work\wordsync` (with `backend/kirtanlines.js`), next to the paath toolkit (`emis.cjs`, `core.js`). The model is in `C:\SGGS_Shared` or, on this PC now, `D:\Claude\SGGS_Shared` (found automatically, or `-Assets <folder>`). Audio and everything made from it stay in `C:\SGGS_Work\wordsync\kirtan\<id>\` and are never committed or uploaded.

```
powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\start-kirtan-batch.ps1            # all tracks (resumes)
powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\start-kirtan-batch.ps1 -Sample    # only kirtan\sample.json
powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\kirtan-status.ps1                 # progress, grades, hours left
powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\stop-kirtan-batch.ps1 [-Now]      # stop after this track (or now)
powershell -ExecutionPolicy Bypass -File C:\SGGS_Work\wordsync\deploy-kirtan.ps1 [-DryRun]       # copy A/B deployable files to the app
```

- **Batch** (`run-kirtan-batch.cjs`): refreshes `kirtan\catalog.csv` from the library (every approved Kirtan and Shabads track; titles with katha, viakhya, vichar or interview are catalogued as `talk` and skipped), then per track: download, model (`emis.cjs`), find the shabad, align, grade. It runs detached and survives the window closing, keeps Windows awake, never runs two copies (`kirtan\batch.lock`), and is resumable: finished tracks and finished steps are skipped, and failed tracks are retried up to 3 times. `kirtan\batch.log` uses the same line format as the paath batch. Audio is deleted after an A or B grade except for the first 30 tracks, ids in `kirtan\keep-audio.txt` and `-KeepAll`; C tracks keep theirs.
- **Deploy** (`deploy-kirtan.cjs`): copies `kirtan\<id>\lines.json` to `DATA_DIR\wordsync\<id>.json` only when it passes the check, is graded A or B and is deployable yes. If that file already exists and is not a kirtan file (paath or word-level timings), the track is skipped: existing paath timing files are never changed or overwritten. Log: `kirtan\deploy.log`.
- **Speed** on this PC (6 cores, 4 threads): the model takes about 0.5 to 0.75 s per second of audio, the line search about 1 to 2 minutes per track. All 3,153 kirtan tracks at about 8 minutes each would take several hundred hours. `kirtan-status.ps1` gives the estimate from measured speed.

## App

- Backend: `GET /api/library/track/:id/lines` serves a kirtan file only when the Library is on, the track is approved and shown, the file passes the check, is graded A or B and deployable yes, and the dashboard switch for that track is on (the same switch as word timings). `/words` never serves a kirtan file, and the Reader audio bar and Kirtan Pothi never list one.
- Library player (`src/library/KirtanLines.tsx`, logic in `src/library/kirtansync.ts`): the line being sung large in Gurmukhi, lit in the accent colour while it is sung (and through a pause under 1.5 s), dimmed during music, with the next line smaller underneath. **Show lines** turns the text off; **A- / A+** sets the size (20 to 38 pt). Both are remembered on the phone. It reuses the Reader karaoke's playback clock (`usePlaybackTime`, `estimateTime`) so the line changes smoothly between the player's updates.
- The Gurbani is shown only to read and sing along with the recording that is playing. It is never animated, looped or used as decoration.
- Dashboard: the Word timings card lists kirtan files too, with grade and occurrences, and says when one is not shown in the app.
- Saved for offline: the lines are kept beside the audio (`library-audio/<id>.lines.json`), light up without internet, are renewed with the server's answer and go away with the recording, or when its timing is switched off. Our own recordings (16 letters) have no Save for offline, so nothing is kept for them.

## Tests

`npm run test:kirtan-sync`: the method on synthetic model output with a known sung order (repeats, a jump back to the rahao, a skipped stanza, half a line, a wrong text, music only), the title clues, grades, the file check and the deploy rule (never over a paath file); the backend route and dashboard row; the app's parsing, current/next line and saved choices. The sample data (`scripts/kirtan-sync/sample/`) uses placeholder Punjabi words in the shape of a shabad, not Gurbani.

## Sample run

Ten varied kirtan tracks from the owner's library (`kirtan\sample.json`: studio and live, male and female ragis, one with only the singer's name as title, one "Track-1", one Dasam Granth composition, one Farid shabad, one Western ragi). Grades come from the automatic measures above, not from listening; only the first track was also checked on screen (the line lit at 0:13 matches the line found at 12.0 to 18.3 s).

| Track | Title | Grade | Deployable | Shabad found (how) | Avg conf | Explained | Occurrences | Note |
|---|---|---|---|---|---|---|---|---|
| 39d2c6fc0d4c | Sabh Ko Meet | **A** | yes | 2558, Ang 671 (title + audio) | -0.608 | 79% | 30 | control 8.6×, margin 0.26 |
| a4455e33876a | Sun Na Prabhu Jio | **B** | yes | 747, Ang 243 (title + audio) | -0.928 | 73% | 22 | control 17.5×, margin 0.35 |
| e6692235b67c | Gobind Hum Aise Apradhi | **A** | yes | 3599, Ang 970 (title + audio) | -0.528 | 68% | 42 | control 43× |
| ba4006f5583b | Track-1 (live) | **A** | yes | 538, Ang 181 (audio only) | -0.727 | 71% | 22 | no title clue; margin 0.33, control 4.1× |
| a6dd26877371 | "Bhai Ravinder Singh" | C | no | 906 (audio only) | | 43% | | title gives no clue; margin 0.79, another shabad fits almost as well |
| 49c349e20ad6 | Aukhi Gharhi | C | no | 2601 (title + audio, right shabad) | | 29% | 6 | too little of the singing explained |
| 0e0fdb35ed41 | Dhan Dhan Hamaare Bhaag | C | no | 3160 (title) | -0.601 | 25% | | too little explained |
| c92cafff3c95 | Jo Tao Prem | C | no | 3150, long (audio only) – wrong | | | | long composition from audio only |
| 8e98a61384e2 | Budha Hoya Sheikh Farid | C | no | 182, long (audio only) – wrong | | | | the title's 2-line candidate lost |
| 98f9d70978c0 | Mukh Te Har Chit Te | C | no | 3150, long (audio only) – wrong | | | | Dasam Granth: not in SGGS, nothing can be right |

**Totals: A 3, B 1, C 6; 4 deployable.** All three wrong shabads are graded C and not deployable, which is what the grade is for; no deployable file was seen to be wrong.

History, honestly: on the first pass 98f9d70978c0 failed ("too long for one pass", Bavan Akhri on a long track), which led to the skip rule, and 0e0fdb35ed41 was graded **B** after joining the long shabad 182 to the right one, which led to the long-composition rule. Title search first read only one page of BaniDB results and missed some titles; it now reads up to five.

Time: with the model output cached the line search took 20 to 42 s per track (75 to 95 s on the first pass). `kirtan-status.ps1` estimates about 480 hours for the remaining 3,143 tracks at the measured speed. The deploy was run as a dry run only (`deploy-kirtan.ps1 -DryRun`: 4 would be copied, 6 left out); nothing was copied to the app's data folder.
