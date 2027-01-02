# Kirtan line timing in two rounds, the listening test, and the way into the app (3 January 2027)

Line by line only. The owner decided: only grade A goes into the app, and only after he has listened. Nothing here changes how
grades are given (`scripts/kirtan-sync/kirtan-lines.cjs` GRADE), and no Gurbani text is changed: lines come from BaniDB through
`lines.json`, letter for letter.

## The files (all in scripts/timing, used from `L:\Gurbani App Data\overnight\everything-inderjeet` after an update)

| File | What it does |
| --- | --- |
| `kirtan_remaining.py` | The loop and the worker, the same file as on the PC (`timing-kirtan-remaining\app\scripts\timing`). |
| `keep_going.py` | Round 1, then round 2, by itself. Lives in `timing-kirtan-remaining`. |
| `round2.ps1` | Puts `keep_going.py` in place, makes the second Windows task, shows the progress, opens the listening page. |
| `listening_test.py`, `listen.html` | The page with 10 finished grade A kirtans, `timing-kirtan-remaining\listening-test\listen.html`. |
| `deploy-a.ps1`, `deploy-a.cjs` | Grade A into `live-data\wordsync`. Needs his answers. Never part of an update. |
| `test_keep_going.py`, `deploy-a.test.cjs`, `testdata\keep_going-1jan.py` | Tests, and the program that runs on the PC since 1 January. |

## The running process is not touched

The process of 1 January has its program in memory. When round 1 ends it lets its lock go, deletes its own Windows task
("Sangat Saathi kirtan timing") and ends. So `round2.ps1`

1. replaces `keep_going.py` in one step (a start reads the old or the new file, never half of one), the old one stays as
   `keep_going-before-<time>.py`;
2. makes a second task, "Sangat Saathi kirtan timing 2", which starts the same file every 30 minutes, also after a restart. The old
   process does not know it, so it stays.

A start while a timing is at work leaves at once and touches nothing. Two locks see to that: the old lock file (`run.lock`, process
number and start time; a stale one after a power cut counts for nothing), and a lock Windows itself holds for the process
(`one-at-a-time.lock`), which two starts in the same second, as after switching the PC on, can never both get.

## Round 2

Every B and C of round 1 is heard again from the voice alone (Demucs, `sep-venv`, the model is on the PC). B first, then C by how
much was found.

- The result goes to `_voice\<id>`. Only a better grade takes the place of the first result, which is first copied to `_first\<id>`.
  The same grade keeps the first result.
- When 8 recordings of one ragi in a row are C with under half lit, the other recordings by that ragi go last, in both rounds.
- It waits with under 2 GB of free memory or 3 GB on the drive, without internet, or while another timing holds its lock. It works at
  low priority with two threads. The separated voice (about 5 MB a minute) is deleted after use, also one a power cut left behind.
- A recording that fails three times gets three more tries at the end of its round (round 1 too, also those the process of 1 January gave up).
  After a failure the internet is looked at before the next recording starts. When 15 in a row fail, the tool is at fault: nothing is marked,
  it rests a day and `status` says why.
- At about 2 minutes of work a minute of sound it takes some weeks. It makes the PC work all that time; the PC went off by itself
  six times on 2 January, and if heat was the cause, this matters.

- A list of the app (`library.json`, `kirtan-local.json`) that cannot be read stops that start, it is never taken for "nothing left to do".
- When both rounds are done both tasks take themselves away, and `round2.ps1` says so and makes none again.

Progress: run `round2.ps1` again, or `python keep_going.py status`. Stop: a file named `STOP` in `timing-kirtan-remaining\_state`.

## The listening test

`round2.ps1` makes the page and opens it. It is one file, opened from the disk; the sound plays from L:. Ten kirtans, spread over the
ragis, up to half of them his own recordings. The answers stay in that browser until he copies them. Made again, the page has the same
ten until the answers were used; `-NewPage` gives ten others.

He sends the text. Its last line (`CODE K1 <id>=R ...`) goes into the deploy block:

```
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "L:\Gurbani App Data\overnight\everything-inderjeet\scripts\timing\deploy-a.ps1" -Answers "CODE K1 ..."
```

- R (right) and O (a little off: the right line, a bit early or late) go in. W (wrong) stays out for good, and comes out again if it
  was in. N did not play and counts for nothing; at least 6 must have been heard.
- Three or more W, or more than half not R: nothing at all goes in.
- Left out too: B and C, what he deleted, what is not in the app's lists, a file the server's own check refuses. Paath timings and
  earlier grade A timings in that folder are left as they are.
- First a whole copy of `wordsync` in `L:\Gurbani App Data\backups\wordsync-before-<time>`. `-Undo` takes the last change back. `-Look`
  only says what would happen.

**Later A results.** They wait until the owner runs the same block again, without `-Answers`: his yes is kept, and only what is new is added.
What became A from the voice alone was timed another way, so it waits for a listening test of its own; `round2.ps1` makes that page when
ten of them are there.

The app shows a new file within a minute, no update is needed. One that is out of step can be switched off in the dashboard, Library >
Word timings.

## Karaoke for our own recordings

An own recording has an id of 16 letters (`kirtan-local.json`) and its timing is `wordsync\<id>.json`, served by the same address as a Library
track's (`/api/library/track/<id>/lines`), with the same mark, filter, screens and dashboard switch.

- A copy that took a Library track's place (`replaces`) is another sound: it has its own timing or none, never the old track's.
- A track that plays our exact copy of the same recording (`swap`) keeps its own timing; has it none, the one made from the copy is used.
- Tune guide, music only and word times exist for Library tracks only, so those tools are not offered on own recordings.

## Not tried

On the owner's own PC. `.github/workflows/timing-ps.yml` tries the scripts, the locks and the tasks on a Windows of GitHub (see its last run): the program of 1 January at
work as a Windows task while `round2.ps1` runs, both rounds to their end, a hard stop in the middle, the list open in Excel;
the separator and the sound model ran as stand-ins everywhere; round 2's worker is the PC's own code from jobs 60 and 228.
