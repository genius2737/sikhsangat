# Word timing for every recording (`scripts/timing`)

Replaces the older word-sync and kirtan-line batches for new timing files. Everything runs as local programs on the
owner's PC. Source audio is only read.

## Method

1. **Text**: the app's own text, BaniDB. A bani recording is matched by its title (`classify.py`); a kirtan track's
   shabad is identified from the audio and title with the method of `docs/KIRTAN-SYNC.md` (only grade A or B is
   used). No text, no timing: katha, dhadi and unrecognised titles are `blocked: no text`.
2. **Two acoustic models**, each with its own alphabet:
   - mms-300m forced aligner (int8 ONNX, romanized letters): gives the times;
   - Punjabi wav2vec2 XLSR-53 (`XDcobra/wav2vec2-large-xlsr-53-punjabi-ONNX`, Apache-2.0, Gurmukhi letters): the check.
3. **Line-graph CTC Viterbi** (`align.py`), run separately on each model. Lines may repeat or come back; a filler
   state takes silence, intros, music and speech. Paath: whole lines, in order. Kirtan: refrains and part lines.
   Every time is a frame where the model heard the letter. **Nothing is evenly spaced or estimated from length.**

## Tolerances (`qa.py`; the numbers were written before the first recording was run and not changed)

"Agree" means the second model, decoded on its own, starts the same word within the limit.

| Check, per recording | Paath | Kirtan |
| --- | --- | --- |
| Word starts agreeing | 90% within 150 ms | 85% within 250 ms |
| Wide limit | 98% within 500 ms | 95% within 1 s |
| Words in a row beyond the wide limit | fewer than 5 | fewer than 8 |
| Drift: each tenth of the recording | 80% agree, median within 100 ms of the whole | 70%, 150 ms |
| Second model's words also placed by the first | 95% | 90% |
| Overlapping or backwards words | none | none |
| Skipped words | every word of the text, in order (an unsaid opening invocation is allowed and counted; a part recording: one unbroken stretch) | none inside a sung line |
| Heard sound with no line, in one place | at most 20 s | at most 60 s |
| Heard sound inside timed lines | 90% | 60% |
| Confidence | median at least -1.5, at most 5% below -3 | same |
| Seeking | constant bitrate, or a Xing/VBRI table | same |

Outcome:

| Result | status / tier | In the app |
| --- | --- | --- |
| All checks pass | `aligned` / `verified-word` | words light one by one |
| Word checks fail, but 90% of line starts agree within 1 s and nothing is skipped or overlapping | `aligned` / `line-level` | the whole line lights |
| 70% of line starts agree | `needs-review` | not published |
| Less | `unverified` | not published |
| No text or no audio | `blocked` | unchanged |
| 3 failed tries | `failed` | unchanged |

Only `aligned` files are written to `DATA_DIR/wordsync`. A recording that does not pass keeps whatever it had; every
file without a tier (all older ones) is shown with "Highlighting is not verified for this recording and may drift."

**Gate before the full run** (`gate.py`): over the pilot, both groups must reach their word-start share, and at least
half of each group's recordings must come out aligned.

## What is checked and what is not

- **Automatic**: everything in the table, a model-free comparison of line starts after a quiet moment with the sound's
  own onset (reported, not a pass condition), and random seeking against the app's own highlighter (`seek-check.mjs`).
- **Listened to: nothing.** Two models agreeing is evidence, not ground truth. The review pages are for a check by ear.

## Pilot, 3 December 2026: gate FAILED, full run not started

22 recordings (13 recited paath, 9 kirtan or sung). Nothing was published to the app. No Mehnga Singh example (no audio).

| Group | Result | Aligned | Words | Word starts agreeing |
| --- | --- | --- | --- | --- |
| Paath | **PASS** | 7 of 13 (3 verified-word, 4 line-level; 5 needs-review, 1 unverified) | 18,833 | 91.7% within 150 ms (needs 90%), 93.1% within 500 ms |
| Kirtan | **FAIL** | 0 of 9 (3 shabad not identified, 6 failed the checks) | 936 | 42.2% within 250 ms (needs 85%), 44.3% within 1 s |

- Paath: where both models place a word, the median difference is 40 to 60 ms. The failures are stretches one decoding
  drops or places elsewhere, and words left unplaced.
- Kirtan: the two decodings mostly disagree about which line is being sung. Without a human check it is not known which
  of them, if either, is right.
- **Not blind:** the paath decoder costs were tuned on three of the pilot's paath recordings (`6a402bd0a10d`,
  `9fa0cf3ebab3`, `a98574cd6a57`), the rule allowing an unsaid opening invocation was added after seeing them, and the
  gate itself (`gate.py`) was written while the pilot was running. The paath pass is narrow; treat it with care.
- Workflow test: forced failure (3 tries, then `failed`), second copy refused, STOP, resume, retry of the failed track,
  detached start (with an already finished track). Seek check: 12 files, 6,000 random jumps, no wrong word.
- Review pages: `TIMING_HOMEeview\<id>.html` (19; none for the 3 unidentified shabads). Nobody has listened to them.

## Pilot, Sehaj Paath by Ang, 4 December 2026: gate PASSED, paath-only run started

Three recordings chosen before any result (`mehnga-003`, `072`, `142`), nothing published. Rule: `gate.py --mode paath`.

| Recording | Result | Word starts within 150 ms | within 500 ms |
| --- | --- | --- | --- |
| mehnga-003 (Ang 22-28) | line-level | 91.1% | 92.8% |
| mehnga-072 (Ang 719-730) | line-level | 94.9% | 97.4% |
| mehnga-142 (Ang 1421-1426) | verified-word | 96.5% | passed (needs 98%) |
| All 6,029 words | PASS | 94.2% (needs 90%) | 96.5% |

The gate asks for the 150 ms share and half the recordings aligned. Pooled, the pilot is below the 98% within 500 ms
that each recording needs for word timing, so only one of the three earned it. Nobody listened to any of them.

## Pilot, Nitnem and Guru Granth Sahib bani tracks, 6 December 2026: gate FAILED, nothing re-run

The Mehnga fix (`TIMING_CONTEXT_S=5` and `TIMING_OPENING_MATCH=1`) on 10 tracks that had not passed (needs-review or unverified), with 5 passing tracks as controls. Tolerances unchanged; nothing published. The rule was: re-run the rest only if at least 5 of the 10 pass and no control gets worse.

- Passed: **1 of 10** (`cb36e5546273`, Sukhmani Sahib part 1, line-level). 6 stayed needs-review and 3 stayed unverified.
- Controls: none worse. `8098bd34e823` rose from line-level to verified-word; the other 4 kept their tier.
- The one that passed was the only recording of a part of a bani, the only kind the opening-line match changes. For whole banis only the 5 s context applies.
- Reasons left on the 9: words of the text not found in the audio, and the two models disagreeing. 105 bani tracks had not passed before this pilot; 15 of them are exact duplicates.

## Running it (PowerShell, on the PC)

```
$t = 'I:\Gurbani App Data\timing\app\scripts\timing\run-timing.ps1'
powershell -ExecutionPolicy Bypass -File $t -Action status          # running? current track, counts, hours left
powershell -ExecutionPolicy Bypass -File $t -Action stop            # after the current track  (-Now: at once)
powershell -ExecutionPolicy Bypass -File $t -Action start           # start or resume, hidden and detached
powershell -ExecutionPolicy Bypass -File $t -Action run -Ids a,b -Review   # chosen tracks, in this window
powershell -ExecutionPolicy Bypass -File $t -Action start -PlainPaathOnly # recited banis only (142 tracks, 43 h of audio)
```

`-Action start` copies the scripts to `TIMING_HOME\app` first (start it from the repo once, or from there to resume).
The checkpoint is `state\status\<id>.json`, written after every track; a stopped or killed run goes on from there.
One copy at a time (`state\run.lock`), below-normal priority, Windows kept awake, 2 retries then `failed`
(`-RetryFailed`). Logs: `logs\progress.log`, `logs\errors.log`, `logs\track\<id>.log`. Results: `results.csv`,
`summary.txt`. The existing timing files are copied to `_backup-timing\wordsync-original` before the first publish,
and each replaced file to `_backup-timing\replaced`.

The PC must stay on, not sleeping, with the I: drive attached. Network is used only for the kirtan title search
(BaniDB); without it the shabad is found from the audio alone.

## Setting up on another PC

Python 3.12 venv in `TIMING_HOME\venv` with `numpy onnxruntime numba huggingface_hub`; ffmpeg and node on PATH.
Models in `TIMING_HOME\models`: `model_int8.onnx` (HuggingFace `Corvo007/mms-300m-1130-forced-aligner-int8`) and
`pa-xlsr\` (`onnx/model.onnx`, `vocab.json`). Then `python texts.py` once, and `-Action manifest`.
Tests: `python test_timing.py` (aligner on synthetic input, checks, text rules) and `npm run test:timing`.

## Kirtan with the vocals separated (`run-kirtan.ps1`)

The first kirtan pilot (above) passed nothing: the two models disagreed under the instruments. Kirtan tracks are now
done with the voice taken out first:

1. `separate.py`: Demucs `htdemucs` (MIT licence), a minute at a time with 4 s of context each side. Its own Python
   (`TIMING_HOME\sep-venv`), so the packages of a run in progress are never changed. CPU on this PC (the Quadro 600 is
   too old for CUDA); a CUDA GPU is used if the installed torch can see one.
2. `stems.py`: the stem goes to `L:\timing-work\<id>\vocals.wav`, is refused if its length differs from the
   recording's by more than 0.1 s, is decoded and **deleted** (also when anything fails).
3. `track.py --separate`: the shabad search, both models and the checks hear the stem. **The checks and tolerances are
   the ones in the table above, unchanged.** A track that fails them stays unverified. The timing file's `method`
   says the vocals were separated; the audio itself is never changed.

**Pilot with separation (4 Dec 2026), 5 recordings, 46 minutes of audio: none passed.** All five stayed unverified:
one shabad could not be identified, and the other four had 73%, 62%, 55% and 24% of word starts agreeing within
250 ms (85% is needed). One of them was also in the first pilot and went from 62% to 73%. Speed on this PC: 0.93 s of
work per second of audio (about 60% of it separation), so the 639 h of kirtan need about 600 h, 25 days without a
break. Five recordings are too few to say what share of the whole set will pass; it may be very small.

The two models now share one more thing (the same stem), so their agreement is a little less independent than on the
original recording. Nothing is checked by ear.

```
$k = 'I:\Gurbani App Data\timing\app-kirtan\scripts\timing\run-kirtan.ps1'
powershell -ExecutionPolicy Bypass -File $k -Action status   # running or waiting, current track, counts, time left
powershell -ExecutionPolicy Bypass -File $k -Action stop     # after the current track  (-Now: at once)
powershell -ExecutionPolicy Bypass -File $k -Action start    # start or resume, hidden and detached, publishes what passes
```

- **Waits first**: while the paath-only run holds `state\run.lock`, or any of its recordings has no checkpoint, the
  kirtan run only sleeps. It checks again before every track.
- **Resume**: `state\status\<id>.json` after every track. A kirtan result made without separation is made again (the
  old one is kept in `state\status-without-separation`).
- Its own lock (`state\kirtan.lock`), `state\STOP-kirtan`, `logs\kirtan-progress.log`, `logs\kirtan-errors.log`.
- 3 tries per track, then `failed` (`-RetryFailed`). It stops and writes why into `STATUS.md` after 5 failed tracks in a
  row, or when the stems folder or 2 GB of free space is missing.
- The set is every manifest row of category `kirtan` with audio. Sung banis ("(sung)" categories) are not in it.
- It does not restart by itself after Windows restarts: use `-Action start` again.

Setting up the separator on another PC: `python -m venv TIMING_HOME\sep-venv`, then in it
`pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu` and `pip install demucs numpy`
(here: torch 2.15.0, demucs 4.1.0). The model downloads on first use into `TIMING_HOME\models\demucs-hf`.

Tests (timing venv): `python scripts\timing\test_kirtan.py` (stitching, stem deletion, summary) and
`python scripts\timing\test_run_kirtan.py` (the real runner on a temporary folder: waiting, STOP, resume, lock, retries).

## Limits

- Giani Mehnga Singh's Sehaj Paath (143 tracks, `mehnga-001` to `mehnga-143`): text is the BaniDB lines of the
  entry's Angs. On a boundary Ang shared with the neighbouring recording, lines at that end may be unread; every word of
  the other Angs must be placed. Tolerances are the paath ones, unchanged. `python texts.py angs` fetches all 1430 Angs
  once. A pilot of these alone is judged with `gate.py <ids> --mode paath`.
- Exact duplicate files (same hash) share timing; different performances never do.
- A very fast recitation can be unreadable to both models; it ends `unverified`.
