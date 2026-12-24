# Journeys: browser tests on the newest code (24 Dec 2026)

Ran `test:journeys-web` and the other scripts that need a web build, in a web build of this branch. Only test scripts were changed; no app code, no switch, no approval.

## Fixed (each fix is a change to the test, because the screen had changed and the test still looked for the old one)

- `test:journeys-web`: Sakhis ("Stories about" is now a drop-down above 6 Gurus) and Calendar ("Show events of type" is now a drop-down). New helper `choose` presses the chip when there is one, else opens the drop-down and picks the same choice.
- `test:journeys-web`: Search filter chips (390 and 1280 px). The type chips became the "Where to search" drop-down (commit 8862e9de). In drop-down form, "a second press clears it" is choosing All.
- `test:journeys-web`: Sideways rows. The listen-along bar starts folded on a phone; the test now opens "Show the whole player" first.
- `test:links-web`: Radio plays in our own sandboxed `srcdoc` player page (no `src`). The test now checks every address inside that page against the same allowlist, and still requires the sandbox.
- `test:review-web`: the dashboard opens on an Overview with no `#q` box, so the test waited for the wrong thing. It now waits for the grouped menu (`#mq`).

Result: journeys-web 31 of 31 each pass (run one by one), links-web 26 of 26, review-web 30 of 30.

## Needs care when you run them

- The machine was busy: in one full run, 9 journeys failed on slow page loads or "backend did not start" (15 s wait). Five of them passed when run alone and without changes (Home, Hukamnama, Simran, Guru Granth Sahib). If it happens, run the one journey with `JOURNEY_ONLY="<words from its name>"`.
- Use a `SMOKE_DIR` of your own (outside the repo) so workers do not overwrite one another's web build.

## Not done (failed in the full run, not looked at)

- `test:points-web`: 4 failures (paath counts at the end, sign up and move phone figures, offline, desktop dark) with a timeout.
- `test:player-web`: 10 failures, all about the ragi buttons, harmonium along, layout at 360 px and the mini player volume.
- `test:bg-voice-web` (390 px section list) and `test:affirm-everywhere-web` (settings turn-on). The affirm flag is off on purpose; the test asserts it.
- `test:social-web`: "the account screen offers Google" (1 of 44). Probably needs a Google client id in the setup: check before touching anything.
- `test:path-pane-web`: "backend did not start" (maybe the same slow start).
- `test:inpage-play-web`: 1 failure in the first 390 px light case only; the same checks pass in the other 3 cases and on a re-run (looks like a cold start).
- Passed: inapp-player-web, reminders-web, flaky-web, smoke (128 routes), louder-web, onboarding-web.

## Needs a phone or a person

- Nothing here was run on a phone; web only.
