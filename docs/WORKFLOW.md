# The PowerShell workflow

`scripts/workflow/workflow.ps1` runs the long checks of the app one at a time and can be stopped and resumed. It is a
runner, not an AI: it runs the app's own tests and audits and records what happened. It corrects nothing by itself.
It runs only while this PC is on and its window (or hidden process) is alive.

## Commands (Windows PowerShell 5.1, in the repo folder)

```
powershell -ExecutionPolicy Bypass -File scripts\workflow\workflow.ps1                  # start or resume, in this window
powershell -ExecutionPolicy Bypass -File scripts\workflow\workflow.ps1 -Background      # start hidden, returns at once
powershell -ExecutionPolicy Bypass -File scripts\workflow\workflow.ps1 -Action Status   # how far it is
powershell -ExecutionPolicy Bypass -File scripts\workflow\workflow.ps1 -Action Stop     # stop after the current item
powershell -ExecutionPolicy Bypass -File scripts\workflow\workflow.ps1 -Action Report   # write report.md
powershell -ExecutionPolicy Bypass -File scripts\workflow\workflow.ps1 -Action Reset    # start again (old state kept)
```

Options: `-Only check:` or `-Only track:` (run one group), `-NoHeavy` (leave out the smoke and browser tests),
`-MaxRetries 2` (tries after the first), `-Limit 50` (items in this run), `-StateDir <folder>`.

## What it runs

The manifest (`scripts/workflow/manifest.cjs`, rebuilt at every start) lists, each with a stable id:

- `check:typecheck`, `check:backend` and `check:<name>` for every `test:*` script in package.json;
- `audit:timing` (docs/TIMING-TOLERANCES.md) and `audit:aids` (scripts and meanings for every karaoke line);
- `track:<library id>` for every Library track (4,779): its timing file audited, or skipped with the reason
  ("no timing file", "not approved, no timing file"). A skip is always written down, never hidden.

## How it keeps going

- **Checkpoint**: `state.json` is saved after every item (written to a temporary file and moved, so a crash never
  leaves half a file). Done, failed and skipped items are never run twice.
- **Resume**: start it again. An item left "running" by a copy that was killed is run again; the interrupted try is
  not counted, so an item killed on its last try still gets it.
- **Retries**: an item that fails is tried again after 5 s, up to `-MaxRetries` times, then marked failed with the
  last lines of its output. The run goes on to the next item.
- **Checks that fail**: a track item whose command ran but whose timing check says "fails" is a **failed** item (not
  retried: the answer would be the same), in the report and in the exit code.
- **Exit code**: 0 all done, 1 some items failed, 2 the run itself broke (bad manifest or state), 3 another copy runs.
- **Time limit**: each item has one (`timeoutSec`); past it the item's process tree is ended and counted as a failure.
- **One copy**: `workflow.lock` holds the running copy's process id. A second copy refuses to start; a lock left by a
  copy that died is taken over. Limits: two copies started in the same instant could both pass the check (it is a
  check, then a write), and if Windows has given the dead copy's process id to another program the lock looks alive
  (use `-Action Status`, then delete `workflow.lock` by hand).
- **Stop**: `-Action Stop` writes `stop.flag`; the running copy finishes its current item and stops.
- **Logs**: `workflow.log` (one line per step), `out\<item>.txt` and `.err.txt` (each item's own output).
- **Report**: `report.md` counts every state, the timing results, the skip reasons and each failure.

State lives in `C:\Users\Welcome\sangat-saathi-work\workflow-state\app-complete` (outside the repo). No passwords or
tokens are read, stored or logged. The items run at below-normal priority so the PC stays usable.

## Tested

`npm run test:workflow` (10 tests, on a made-up manifest): a run with a limit saves its checkpoint; resume goes on and
does not rerun done items; an item that fails once passes on its retry; an item that always fails stops after its
retries with its error kept; stop finishes the current item and starts no other; a run killed half way leaves a stale
lock that is taken over, and the interrupted item runs again; an item killed on its last try is still run on resume;
a check that "fails" is a failed item with exit 1; a broken manifest exits 2; a second copy is refused; the report
counts are right; nothing written holds a credential.

Real run, 2026-11-28 (after the review fixes), `-Only track:` over the whole Library: 4,779 items in about 3.5 min;
363 audited (195 pass the structural check, 157 need a listen, 11 failed, the same as `npm run timing:audit`), 4,416
skipped with their reason; exit 1 because of the 11.
