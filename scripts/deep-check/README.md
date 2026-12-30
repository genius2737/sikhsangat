# Deep check: every page, every button, in a real browser

For the checks of 30 December 2026. The real app (web build), the real server on private made-up data, and a stand-in for every
outside site. Runs on GitHub's machines through `.github/workflows/deep-check.yml`.

- `routes.txt`: every page address, with its part and whether all its buttons are pressed (`press`) or it is only opened and measured (`look`)
- `look.mjs`: opens and measures (cut words, overlaps, too wide, empty space, another language left, weak contrast, small buttons, errors)
- `sweep.mjs`: presses every control, and what each press brings out, three presses deep
- `kit.mjs`: the same app for a test of your own: `const k = await kit(); const p = await k.page({ lang, w, h, dark, offline }); await p.go('/radio')`
- `driver/`: the server's stand-in and test data; `setup.sh` makes everything ready; `results.sh` prints the results into the log
- The sample Gurbani, places, news and "Test track" names come from the stand-in: odd texts there are not faults.
