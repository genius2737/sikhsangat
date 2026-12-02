# Karaoke timing: tolerances and what has been checked

Two kinds of timing file live in `DATA_DIR/wordsync/<track id>.json`:

- **Paath, word level**: every word of the bani with a start and end, from the mms-300m CTC model (50 frames a
  second) aligned to the BaniDB text. Shown word by word in the Reader audio bar.
- **Kirtan, line level** (`kind: "kirtan"`): each sung occurrence of a Shabad line, repeats and refrains included, in
  the order this recording sings them (`docs/KIRTAN-SYNC.md`). Shown line by line. **Never word level**, and the app
  says so on the karaoke card.

Neither kind is spaced evenly or estimated from text length: every timestamp comes from the model hearing the audio.

## Tolerances

These are the limits a file must meet before its timing is called acceptable. They are the constants `T` in
`scripts/timing-audit/audit.cjs`, which checks every file from its first to its last timestamp.

| Check | Paath (word) | Kirtan (line) | Fails or flags |
| --- | --- | --- | --- |
| Order | each word starts no more than 0.05 s before the previous one ends | the same for occurrences | **fails** |
| Length | 0.02 s (one model frame) to 8 s a word | 0.8 to 45 s an occurrence (the batch's own keep rule) | words: flag; lines: **fails** |
| End of recording | no timestamp more than 1 s past the duration | the same | **fails** |
| Speed | 40 to 260 words a minute per line | at most 14 Gurmukhi letters a second | flag |
| Gaps | no gap over 25 s between words | no stretch over 120 s without a line | flag |
| Coverage | no more than 25 s untimed before the first word or after the last | (inside the gap rule above) | flag |
| Confidence | at most 25% of words below the model threshold (-1.5) | at least 25% of the recording inside kept lines | flag |
| Highlight timing in the app | a word lights at its start and stays lit 1.2 s (`HOLD_SECONDS`) | a line lights while sung and through a pause under 1.5 s | design |
| Clock | the app interpolates between player updates (500 ms) and never runs more than 1 s ahead (`MAX_EXTRAPOLATE`) | same clock | design |

Verse marks and numbers (॥, ੧੦) are kept in paath files as zero-length markers that are not spoken; the audit skips
them. A flag means "needs a listen", not wrong.

## What the audit can and cannot tell

- It **can** find broken order, overlaps, impossible lengths or speeds, timings past the end, long unaligned stretches
  and low model confidence, over the whole file.
- It **cannot** tell that a self-consistent file lights the wrong place. That needs the audio: the kirtan batch's own
  control ratio and margin (`docs/KIRTAN-SYNC.md`, grades A and B) and a check by ear.
- **No track in this job was listened to end to end.** The kirtan batch checked one sample track on screen
  (`docs/KIRTAN-SYNC.md`). Nothing here claims more.

## Results, 2026-11-28 (all 363 files)

| | Files | Passes structural check | Needs a listen (flags) | Fails |
| --- | --- | --- | --- | --- |
| Kirtan (line level; deployed files grade A 150, B 162) | 312 | 178 | 134 | 0 |
| Paath (word level) | 51 | 17 | 23 | 11 |

(The coverage check was added after the independent review; before it, paath read 23 / 17 / 11.)

- Kirtan flags: 122 tracks have a stretch over 120 s with no line (alaap, katha between Shabads, or a passage the
  model did not keep), 56 have under 25% of the recording inside kept lines, 4 have occurrences faster than singing
  (likely half a line kept; could be a wrong line). 3,434 repeated occurrences are in the files, so refrains are kept
  as sung, not collapsed.
- Paath fails (**needs correction**): 11 files with a few overlapping words, 0.14 to 0.58 s, in one or two places
  each: `0c49e8bb002a 1471e08d89c8 1969cb98719e 41de6a172cc7 590f4568412f 7d519e170b7b 8e5fb2e666ca c27bedba7cdf
  c5352ae4af28 d03edfdd98cc df55de007ca3`. The correct times cannot be set without the audio; they need the word
  sync run again on the PC. Until then the overlap only means the next word lights a fraction early.
- Paath flags: a few lines faster or slower than the pace limits in 17 files; `d7e0e768b496` has a 10.9 s word and a
  27 s gap near the start, and `aa8e756d3c38` a 40 s gap at 21 s (worth a listen).
- Paath coverage: 9 files leave more than 25 s untimed at an end. `c844b1d3168b` (Jap Ji Sahib) stops at 74%, the
  last 465 s untimed: **the end of the paath has no word timing**. The others leave 25 to 60 s at the end (often the
  closing words or ardas) or 26 s at the start (`4b07d9581327`): `0fd8dce08f07 1607e0d90f1e 3fe9474c5f02
  6a402bd0a10d 7af4490b6d56 a2064f48ea8e d03edfdd98cc`.
- Probable duplicate recordings (**I-16**, not changed): four pairs of Library tracks have the same duration and the
  same word timings while listed in two albums of the same reciter: `0fd8dce08f07 / a2064f48ea8e` (Anand Sahib),
  `1925d51d4bfe / bc926ca7f787` (Anand Sahib), `1a258f97a505 / f87f8ff35108` (Jap Ji Sahib), `41de6a172cc7 /
  7d519e170b7b` (Kirtan Sohila). Same audio published twice by the source; both kept, for the owner to decide.

## Coverage

- Kirtan: 312 of 3,208 Library kirtan tracks have line timing (grade A or B) deployed to the data folder. The PC
  batch has processed 599 (its own grades A 162, B 183, C 254; 33 of its A and B are not in the data folder; why
  was not checked in this job); 2,609 are not processed yet; at the measured speed that is several hundred hours of PC time
  (`scripts/kirtan-sync/kirtan-status.ps1`). Tracks without timing play without karaoke and show no Karaoke badge.
- Paath: 51 tracks with word timing.
- Reading scripts and meanings: all 2,344 sung lines of the 312 kirtan tracks have Roman and Devanagari
  transliteration and Punjabi, Hindi and English meanings from BaniDB, each matched to the exact line
  (`scripts/kirtan-sync/check-aids.cjs`).

## Running it

```
node scripts/timing-audit/audit.cjs                 # every file; report in <temp>\sangat-saathi-timing
node scripts/timing-audit/audit.cjs --id 39d2c6fc0d4c --json
```

It is also a step of the PowerShell workflow (`scripts/workflow/`).

## C-3: the 11 failed paath files and the flagged regions (30 Nov 2026)

Corrected copies are in `G:\Gurbani App Data\timing-fix\wordsync\` (13 files), with `fix-log.json`,
`audit-after.json` and the alignment reports. **The live data folder was not changed.** To use them, after a look,
copy the 13 files into `DATA_DIR\wordsync\` (the old ones are replaced; keep a copy first). With them in, paath reads
**22 pass / 29 need a listen / 0 fail** (was 17 / 23 / 11).

### The 11 that failed: rerunning does not help; the overlaps are words the model did not hear

- A rerun gives a **byte-identical file**: the model and the alignment are deterministic (checked on c27bedba7cdf
  from its cached model output, `D:\Claude\SGGS_Backup\SGGS_Work_wordsync`). Rerunning all 11 would change nothing.
- Every overlap (`scripts/timing-audit/pc-tools/overlaps.cjs`) is a pair where **at least one word is unheard**
  (`sung: false`, confidence -1.7 to -9.6, below the -1.5 threshold): mostly the closing lines of Sohila and the end
  of a pauri read quickly. An unheard word's time is not a measurement. The app never lights one as the word being sung (in `src/library/wordsync.ts` the
  current word is only a sung word that does not start before the last lit one ended), but it does use unheard words'
  times elsewhere: an unheard word turns to "passed" at its own start, and a line's span runs from its first word to its
  last end. So the bad times showed as colour changes and line spans a fraction off, and the fix changes what is seen
  (review).
- `scripts/timing-audit/fix-unsung-overlaps.cjs` (tests: `fix-unsung-overlaps.test.cjs`) lays each run of unheard
  words out again, in order, inside the gap between the heard words either side, keeping their own lengths (shrunk
  only to fit). **No heard word and no verse marker moves** (the script checks that, file by file). 208 unheard words
  moved in the 11 files. After it all 11 pass the order check; 4 also lose "faster than 260 words a minute" flags,
  because the squeezed unheard words had made those lines look fast. No flag was added.

### The flagged regions, heard by the model

`scripts/timing-audit/pc-tools/probe.cjs` runs the model over a stretch of a recording (streamed, kept only while it
runs) and prints, every 5 s, the level and the letters the model hears.

| Track | Flag | What the model hears | Done |
| --- | --- | --- | --- |
| `c844b1d3168b` Jap Ji Sahib (Harbans Singh) | last 465 s untimed | Jap Ji ends at about 22:10 (its closing salok heard). Then **Shabad Hazare** ("Majh mahala 5 ... mera man lochai", "Tu sultan ...") and the Ardas to 29:40 | Nothing to fix: the Jap Ji timing is complete; the rest is another bani. The track title does not say it holds Shabad Hazare (owner: rename, or add Shabad Hazare timing later) |
| `d7e0e768b496` Jap Ji Sahib (Harbans Singh, Nitnem album) | a 10.9 s word, a 27 s gap | 0 to about 27 s near-silent (-38 to -22 dB, no words); Ik Onkar at about 27 s, Mool Mantar 30 to 55 s, "Sochai soch" at about 70 s | **Wrong before**: the old file lit the Mool Mantar at 1 to 28 s, over the silence, about 30 s early. Realigned from 25 s (`pc-tools/realign.cjs`): Mool Mantar now at 34 s; confidence -0.63 to -0.54 |
| `aa8e756d3c38` Kirtan Sohila (Gaini Thakur Singh) | a 40 s gap at 21 s | 0 to about 50 s is the **end of Rehras Sahib** ("taati vao na lagai", saloks); "Sohila raag Gauri Deepaki" at about 52 s | **Wrong before**: the old file lit Sohila's first lines at 14 to 21 s, over Rehras. Realigned from 45 s: the heading at 52.6 s; confidence -0.77 to -0.58 |

Both realigned files still carry one flag, "no word timed in the first 34 s / 51 s": correct, nothing of the bani is
said there. (A first try cut the clip correctly but kept the clip's own length as the file's duration, so the audit
saw words past the end; the tool now adds the offset to the duration too, and the two files were rewritten.)

### What still needs a human listen

The audit and the model check structure and what the model hears; **nobody listened to any of these**.

- The 29 paath files that "need a listen" (pace flags, ends): `audit-after.json` and the full report list them.
- The two realigned openings above: listen to the first two minutes with the words lit.
- The 134 kirtan files with flags (long stretches without a line, low share of kept lines), and the 4 with lines
  faster than singing, which may be a wrong line.
- The 4 probable duplicate pairs (I-16) are unchanged, for the owner.
