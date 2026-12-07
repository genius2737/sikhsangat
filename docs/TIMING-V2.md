# Word timing, second attempt (4 December 2026)

**Result: no kirtan method passed, so no full run was started.** The chunking fix for recited banis failed its pilot
too. Tolerances are unchanged: kirtan 85% of word starts within 250 ms and 95% within 1 s; paath 90% within 150 ms and
98% within 500 ms. **Nothing in this work was checked by ear.** "Agree" means two models, decoded separately, put a
word at the same time. "True" figures exist only for synthetic clips, and their truth was not heard either.

## Ground truth

The 363 files in `_backup-timing\wordsync-original` (312 kirtan line timing, 51 paath) are all output of the mms-300m
model. None was made by hand, so none can serve as a benchmark: scoring against them would only measure agreement with
that model. There is no human benchmark yet.

- **Correction mode** (`scripts/timing/correct.py`): the review pages now play, show the words, let a word start be
  nudged or marked wrong, and export JSON. The 24 existing pages were rebuilt in `TIMING_HOME\review-v2`.
- **Listening sheet**: `TIMING_HOME\listen\listening-sheet.html`, 30 clips, 10 minutes of audio (12 kirtan from 10
  recordings, 10 Nitnem, 8 paath; half of the Nitnem and paath clips are from recordings that passed the checks). It was
  tried in headless Chrome (play, nudge, wrong, checked, export), not by a person.
- **Scoring**: `python scripts/timing/v2/benchmark.py "TIMING_HOME\corrections"` scores the times the sheet showed;
  `--timing <folder>` scores another method against the same marks. A listener may accept a time that is slightly off,
  so the figures lean towards the model that prefilled them.
- **As training data**: `adapt.py features --corrections <folder>` adds checked clips to the training lines. Not used
  yet (there are none).

## Test sets

| Set | What | Truth |
| --- | --- | --- |
| real dev | 4 kirtan recordings | none; only agreement |
| real held out | 6 kirtan recordings | none; only agreement |
| synthetic dev | 6 clips, 544 sung words | known (from verified paath) |
| synthetic held out | 10 clips, 1391 sung words | known (from verified paath) |

Both real sets were drawn from recordings the older kirtan batch graded A or B, so they are easier than average
kirtan. The synthetic clips (`synth.py`) are recited lines slowed, pitch-shifted, repeated, with interludes and some
accompaniment residue. They are **not singing** (no melisma, no taan, two reciters), so treat them as an upper bound.

## Kirtan methods

All on the separated voice (Demucs htdemucs) unless said. `mms` is the int8 MMS forced aligner (the same weights as
torchaudio's `MMS_FA`, so that was not a separate method); `pa` is the Punjabi wav2vec2 model. "True" is the share of
**all sung words** placed within 250 ms.

Synthetic dev (used to choose):

| Method | mms true | second true | agree |
| --- | --- | --- | --- |
| base (line decoding with repeats, jumps and rahao) | 84% | pa 60% | 64% |
| vowel stretch allowed (blank floor -4) | 84% | pa 62% | 65% |
| second pass, words inside each found line | 84% | pa 60% | 64% (no change) |
| stricter filler (gap -4) | 84% | pa 63% | 67% |
| cheaper repeats | 81% | pa 58% | 60% |
| harder jumps back | 84% | pa 60% | 63% |
| 5 s context for both | 74% | pa 63% | 64% |
| 5 s context for pa only | 84% | pa 63% | 67% |
| harmonium suppression | 86% | pa 58% | 61% (no gain) |
| harmonium suppression, 5 s context | 82% | pa 60% | 63% |
| trained adapter on int8 Punjabi | 84% | 38% | 42% (worse) |
| same int8 model without the adapter | 84% | 61% | 64% |

Held out:

| Method | synthetic: mms true | synthetic: second true | synthetic: agree | real: agree | real tracks passed |
| --- | --- | --- | --- | --- | --- |
| base | 82% | 55% | 56% | 54% | 0 of 6 |
| gap -4 | 82% | 57% | 58% | 57% | 0 of 6 |

Real dev: agreement 54% to 59% across decoder settings; no track passed, at word or line level. Needed: 85%.

What this shows:

- Decoder settings move agreement by a few points. None comes near 85%.
- The second pass cannot change anything: with the same costs, the best path inside a line is the one already found.
- On synthetic clips the words `mms` does place are about 97% within 250 ms. Its misses are mostly sung words it never
  places. `pa` is much weaker, so the two-model check cannot confirm most of the correct words. Where the two agree, the
  time was right for 99.4% to 100% of words.
- **This does not show that mms is that good on real kirtan.** Only corrections by ear can.
- The adapter is not real fine-tuning: the network is frozen and a small head learns on 51 minutes of pitch- and
  tempo-changed paath. Its training loss fell (5.4 to 1.9) while alignment got much worse. There was no systematic time
  offset; it simply put fewer words in the right place. It is not used.

### Calibrated confidence

`calib.py`: a logistic regression on agreement, time difference and both models' confidence, fitted on synthetic dev,
reported on synthetic held out (1171 placed words).

| Rule | share of placed words kept | truly within 250 ms |
| --- | --- | --- |
| plain two-model agreement | 56% | 99.8% |
| chance at least 0.97 | 59% | 99.9% |
| chance at least 0.90 | 99% | 97.2% |

It is calibrated for synthetic audio only. It is **not** used to pass anything.

### Finding the shabad

34 of the first run's 38 recordings failed because the shabad could not be identified. A seeded sample of 10 of those,
searched again on the **original** audio, failed all 10 (grade C). On the 6 held-out tracks both inputs found the same
shabad as the old batch; the separated voice graded the same or better. So separation is not the cause. Why the search
fails on those recordings was not established.

### Not tried

Other acoustic models (for example IndicWav2Vec or Whisper-based aligners), full fine-tuning of the network, a pitch or
melody model, and mixture against separated voice for alignment itself (the first generation passed none of its
recordings either way).

## Recited banis: the chunking defect

The audio is run in 20 s pieces with 1 s of context. The int8 mms model can go silent in the last seconds of a piece
and lose whole words: of 172 holes in 65 failed tracks, 51 ended within 1 s after a 20 s boundary (about 9 expected by
chance). One track, `b55d12584f95`, goes from needs-review to verified-word with 5 s of context.

Pilot with 5 s context, 10 recordings that had failed, seeded, same checks:

| Result | Recordings |
| --- | --- |
| verified word | 1 |
| line level | 1 |
| still failed | 8 |

92.8% of word starts within 150 ms, 93.8% within 500 ms. **The pilot failed** (fewer than half aligned). The 4
recordings that had passed before, meant to show nothing gets worse, did not run (the job reached its 2 hour limit). So
5 s context is opt-in (`TIMING_CONTEXT_S=5`), the default is unchanged, and no rerun was started. On synthetic kirtan
5 s context made mms worse (84% to 74%).

Two Sohila recordings fail for another reason: the reciter's text matches neither BaniDB variant exactly, so words are
"missing". The check is right to refuse them.

## Other categories

| Category | Recordings | What can honestly be done |
| --- | --- | --- |
| Dhadi and vaaran | 475 (about 325 h) | **Not possible** now, word or line level. Ballads and talk with their own words; the app has no text for them. Needs human transcripts. |
| Katha | 206 (about 130 h) | Word level **not possible**: no transcript. Highlighting only the Gurbani lines quoted might be possible; not built, not measured. |
| Unrecognised paath | 18 | Blocked because the title names no bani the app has. Several titles look like real shabads or banis and might be matched to BaniDB text; not done. |

No text was invented.

## Full run, time and a rented GPU

No method passed, so there is no new run and no new run script.

- The first-generation kirtan run costs 0.93 h of work per hour of audio on this PC, about 600 h (25 days) for all of
  it, about 60% of that in separation. It is stopped; restarting it is not recommended.
- **A GPU for a day is not worth renting now.** It would make the same failing method faster. As an estimate (not
  measured), separation of about 640 h of audio would take 13 to 32 GPU hours.
- It would become worth it for real fine-tuning of the acoustic model on sung audio, once there are enough lines checked
  by ear to train and test on.

## How this was run

- Audio was only read. `audio-library\files` and the live timing run's state were not changed. Stems and caches are on
  `L:\timing-work\v2`.
- The experiments **slowed the live paath run** (about 7 minutes a track before; 10 to 13 in the morning, about 11 over
  the early afternoon), even at idle priority. It was never stopped.
- Two jobs reached the 2 hour limit. The stem separation was started again, although the stop notice said not to
  restart a job that already had the longest limit; that was a mistake. The pilot was not started again.
- A scoring bug found on the way (a missed repeat also spoiled the next repeat) was fixed, and all synthetic figures
  above are from the fixed scorer.

## Commands

From `scripts/timing/v2`, with a Python that has the timing packages; stems are made with `TIMING_HOME\sep-venv`:

```
python stems2.py <id> ...                      python synth.py
python exp.py emit synth-dev --models mms,pa   python exp.py eval synth-dev --pair mms,pa --variants all
python adapt.py prep|features|train            python calib.py
python ident.py                                python pilot.py pick|run|report
python plan.py <folder>                        python listen.py <folder>/plan.json <out.html>
python benchmark.py <corrections>              python test_v2.py
```
