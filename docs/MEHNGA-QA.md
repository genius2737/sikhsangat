# Mehnga Singh paath: why recordings did not pass, what was fixed, what to listen to

Checked 5 and 6 December 2026. Only the timing of each word against the audio was in question: the text is BaniDB and
was not changed. **Nothing was published.** No audio was edited. The tolerances are unchanged (paath: 90% of word
starts within 150 ms, 98% within 500 ms).

"Passes" below means the automatic checks pass: two acoustic models agree. It is not proof. Nobody has listened yet.

## Result

| | Main run | After the re-run |
| --- | --- | --- |
| Pass, word level | 33 | 48 |
| Pass, line level | 33 | 56 |
| Needs review | 73 | 35 |
| Unverified | 4 | 4 |
| **Total** | **143** | **143** |

Main run: 1 s of context around each 20 s piece. Re-run: the 73 needs-review recordings only, with 5 s of context
(`TIMING_CONTEXT_S=5`) and the opening-line match (`TIMING_OPENING_MATCH=1`). All 73 finished, none failed to run. The
66 that already passed were not run again.

Tables, one row per recording: `docs/MEHNGA-QA.csv` (main run) and `docs/MEHNGA-QA-after-rerun.csv`.

## Causes

| Main cause in the main run | Tracks | Pass after the re-run | Still not passing |
| --- | --- | --- | --- |
| Words missing where a 20 s piece ends | 21 | 12 | 9 |
| Opening words timed on the wrong line (shared first Ang) | 20 | 15 | 5 |
| Words missing elsewhere | 31 | 11 | 20 |
| The two models disagree over a stretch | 1 | 0 | 1 |
| Alignment lost (unverified; not re-run) | 3 | 0 | 3 |
| File plays too fast (unverified; not re-run) | 1 | 0 | 1 |
| **Total** | **77** | **38** | **39** |

"Still not passing" counts the recording under its first cause; some now show a different cause.

The long disagreements are also the second cause of 49 recordings.

- **Chunk ends.** The first model can hear nothing in the last seconds of the audio it is given. 5 s of context keeps
  those seconds out of what is used.
- **Opening line.** A recording that shares its first Ang with the one before may start part way down it. The old
  guess could be tens of lines off. The new one matches the first 30 s letter by letter (`track.opening_line`).
- **Length against SikhNet.** One file is more than 5% short or long: `SGGS Ang-0460-0470.mp3` (54%). It is not cut
  short, it plays too fast (below).
- **First and last words.** `heard_at_start` and `heard_at_end` in the tables give the line the model heard in the
  first and last 30 s. `SGGS Ang-0695-0705.mp3` (the entry titled 0696-0705) starts at Ang 696 line 1, as its title says.
- **Pronunciation.** He reads the number after Mahalla and Ghar as a word (ਤੀਜਾ, ਪਹਿਲਾ). The rule for it
  (`TIMING_READ_HEADINGS=1`) is in the code, **off**: in the pilot it did not make one more recording pass (7 of 9
  with or without), although it raised agreement on some passing ones. It was not used in the re-run.
- **Offsets on words or matras.** Compared between the two models on 25 re-run recordings (69,904 words): no vowel sign
  stands out (median differences 0 to 40 ms, the same as all words together). A few frequent words sit about 80 to
  100 ms apart one way or the other; ਆਇ and ਆਵੈ differ by more than 150 ms about 40% of the time. No rule was made
  from this: it compares model with model, not with a person's ear.

## Pilot

10 needs-review recordings and 5 passing ones, before any re-run.

| Setting | Needs-review now passing | Passing ones made worse |
| --- | --- | --- |
| 1 s context, as run | 0 of 10 | 0 of 5 |
| 5 s context | 4 of 9 | 0 of 5 |
| 5 s context + opening-line match | 7 of 9 | 0 of 5 |
| the same + headings as read | 7 of 9 | 0 of 5 |

The tenth recording had not finished when the re-run was started; it still needs review. The condition (at least 5 of
10 pass, none of 5 worse) was met with 7.

## Still not passing (39)

- 35 need review: 1 where the models disagree over a stretch, 3 openings, 7 chunk ends, 24 words missing elsewhere.
- 3 unverified, alignment lost: `mehnga-013`, `-042`, `-071`. A separate diagnosis run with 5 s context passed
  `mehnga-013` at word level; `-071` improved to needs-review and `-042` stayed lost. These three results are not in the
  tables above, because only needs-review recordings were re-run.
- 1 unverified, plays too fast: `mehnga-047`.

## Passing, but check by ear

9 recordings pass although their first words may be timed on the wrong line (`CHECK BY EAR` in the evidence column):
`mehnga-020, 022, 036, 041, 081, 090, 102, 103, 106`.

## Ang 460-470 plays too fast (mehnga-047)

`SGGS Ang-0460-0470.mp3` is a 24 kHz recording saved as 44.1 kHz: 19:05 instead of the 35:08 SikhNet lists, 1.84 times
too fast. A corrected copy was made on 6 December, in a new folder beside the original one:

    audio-library\sehaj-paath-mehnga-singh-corrected\SGGS Ang-0460-0470.mp3

2108.1 s (35:08), 128 kbit/s constant, re-encoded once. The original is unchanged. **The app still plays the
original.** Nobody has listened to the copy.

As a check, the copy was timed on its own (nothing published): 97.0% of word starts agree within 150 ms, where the
original had 0.1%, with 1 word missing and 5 words in a row disagreeing. So it still needs review, like other near
misses, but it is the right text at the right speed.

## The listen list

`I:\Gurbani App Data\timing\review-v2\mehnga-listen.html`: 20 clips of 15 s, 15 where the computer is most likely wrong
and 5 from recordings that passed, mixed and not labelled. About 30 minutes, for someone who reads Gurmukhi.

1. Double-click the file (Chrome).
2. Press play on a clip. The word the computer thinks you hear turns yellow.
3. Yellow clearly early or late: click the word, press a or d to move it (A or D moves more), or pause where it starts
   and press s.
4. A word that is not read there: click it, press x.
5. Words read but not shown, or shown grey: write it in the box under the clip.
6. Press "Mark as checked" under each clip you judged.
7. Press "Export corrections" and move the file to `I:\Gurbani App Data\timing\corrections`.

`mehnga-listen-key.txt` beside it says why each clip was chosen. Open it only afterwards.

## To repeat

    python scripts/timing/mehnga_qa.py causes <out.csv> [--home DIR ...] [--edges DIR]
    python scripts/timing/mehnga_qa.py listen <page.html> [--home DIR ...] [--edges DIR]
    scripts/timing/run-qa.ps1 -Dir <folder> -List <ids.txt> -Context 5 -OpeningMatch      (STOP file stops; resumes)
    python scripts/timing/test_mehnga_qa.py ; python scripts/timing/test_sehaj.py

The re-run's own folders are `L:\timing-work\mehnga-qa`.

## Live state (checked 24 Dec 2026, read only)

The sentences "Nothing was published" above were true on 5 and 6 December when this page was written; they are no
longer the live state. The live data folder has **119** `wordsync/mehnga-NNN.json` files (55 tier `verified-word`, 64
`line-level`, every one with `qa.listened: false`), written on 4, 5 and 6 December. The 24 tracks of the retry job
(docs/MEHNGA-RETRY-REPORT.md) are exactly the 24 with no live file. 15 tracks that the after-rerun table lists as
needs-review (14) or unverified (`mehnga-013`) are live with a passing tier, written 6 December 16:32 to 16:38, after
the re-run: `001, 013, 028, 031, 055, 056, 066` (verified-word) and `086, 099, 108, 119, 128, 131, 133, 137`
(line-level). The tables above were not run again, so they do not show that later run. Nobody has listened to any of
them yet.

## Not done

- At the time of the run nothing was published (see Live state for today).
- Nobody has checked any of it by ear.
- The 66 recordings that passed in the main run were not re-run with the new settings (5 pilot controls were).
