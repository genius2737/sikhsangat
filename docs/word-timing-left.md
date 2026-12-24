# Word timing: what is left (T4 kirtan, T5 bani, T6 dhadi and katha, T12 heading lines)

Written 24 December 2026. The task numbers T4, T5, T6 and T12 are not defined in any file of this repo (only T7 is named,
in `TIMING-CONTEXT-CHECK.md`), so they are read here from `TIMING-V2.md`, `TIMING-FULL-RUN.md`, `KIRTAN-SYNC.md` and
`MEHNGA-RETRY-REPORT.md`: T4 word timing for kirtan, T5 word timing for recited banis, T6 dhadi and katha, T12 the
heading lines that are left untimed. If that reading is wrong, say so; the list below does not depend on the numbers.

**No timing was made or edited in this work.** No audio was read, downloaded or uploaded, and nothing in `backend/data`
or any approval status was touched.

## What was built

`scripts/timing/corrections-intake.cjs` (tested by `corrections-intake.test.cjs`, part of `npm run test:timing`).
It takes the export of the correction mode (`correct.py`, format "timing-corrections") and keeps only what a person
vouched for: items ticked as checked, words up to `checked_until`, not words marked wrong, and the person's own start
for a moved word. A word with no time is never given one, and an item whose starts go backwards is refused whole.
Output is `timing-accepted` JSON for the pipeline to merge. This is the way real word times for T4, T5 and T12 can
enter; the backend already accepts them (`checkWords` for paath, `checkKirtanLines` for kirtan with `words` and
`tier: verified-word`; see `files.test.cjs`).

## T4 kirtan (word level): not possible yet

- No method passed (`TIMING-V2.md`): best agreement 54% to 59% on real tracks against 85% needed. The line-level files
  of `KIRTAN-SYNC.md` are the most that exists.
- Missing: words checked by ear. Run the listening sheet (`TIMING_HOME\listen\listening-sheet.html`, 30 clips), have a
  listener tick items, export, then run the intake. `benchmark.py` then gives the first real figure.
- Missing: enough checked lines to fine-tune the acoustic model (`TIMING-V2.md`, "Full run": a GPU is worth renting only then).
- Missing: 34 of the first 38 tracks could not find their shabad; the reason is not established.

## T5 bani (recited banis): partly done, not finished

- Existing: word files for passing Nitnem and paath tracks. 5 s context (`TIMING_CONTEXT_S=5`) is opt-in; it kept 4 of
  4 passing Nitnem tracks passing (`TIMING-CONTEXT-CHECK.md`), but the pilot on failed tracks aligned only 2 of 10.
- Missing: a wider check (more than 4 passing tracks) before the default can change; the rerun of failed tracks, which
  hit its 2 hour limit and was never restarted.
- Missing: two Sohila recordings whose text matches neither BaniDB variant; they need a person to say which text is read.
- Missing: 18 recordings whose title names no bani; each needs a person to name the bani. None was guessed.

## T6 dhadi and katha: blocked, no text

- Dhadi and vaaran, 475 recordings (about 325 h): the app has no text for them. Needs human transcripts, each
  with the person's own word or line times. No transcript format or intake exists yet because the text source (who
  types it, from what licence) is undecided.
- Katha, 206 recordings (about 130 h): word level is not possible. Highlighting only the Gurbani quoted was suggested
  in `TIMING-V2.md` but never built or measured; it needs a quotation-finding step plus ear checks.

## T12 heading lines: not buildable from this repo

- `retry_mehnga.py` uses a `headings.py` and `repair.py` (switches `FEAT_HEADING_LINES`, `READ_HEADINGS`) that are not in
  this checkout (it says they come from the pipeline folder). Without them the method cannot be tested here.
- Open result (`MEHNGA-RETRY-REPORT.md`): in the retried Mehnga tracks, heading lines (raag and mahalla lines) are often
  not read by the reciter, so they stay untimed (mehnga-010: 4, 026: 1, 046: 3, 052: 3). The right outcome for a line
  that is not read is no time; a time can only come from a person who hears it read, through the intake above.
- Missing: the pipeline folder with `headings.py` and `repair.py`, and a listener's pass over the places the report lists.
