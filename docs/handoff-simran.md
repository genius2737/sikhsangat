# Handoff: Simran (`feature/simran`)

No feature switch changed (Simran is already on in the MVP).

## What changed
- **Day key bug fixed**: `todayKey()` in `src/store.tsx` now uses the device's local date (`dayKey()` in `src/simran/logic.ts`). Before, it used the UTC date, so in India taps before 05:30 counted for the day before. Home's Simran card uses `todayKey()` too, so it is fixed with no change to Home.
- **Store v2** (`src/store.tsx`): a `version` field and a `migrate()` step on load. v1 data (no version) loads as before; malformed values are cleaned instead of crashing. The storage key `sangat-saathi:v1` is the same. Old day keys are UTC dates and are kept as they are; only taps made between 00:00 and 05:30 IST in old builds sit on the previous day.
- New state: `simranGoals` (the goal for each day, so changing the goal doesn't rewrite past days), `settings.simranNote`, `settings.simranBreath`. New action: `resetSimranToday()`. `addSimran(n)` takes negative numbers (used by Undo), never goes below 0, and now returns nothing. Its old return value was always stale, and nothing used it.
- The store now also saves right away when the app goes to the background, so taps made just before closing are kept.
- Simran screen: big tap circle, Undo last tap, Add 10, Reset today (inline confirm), 7-day bars, streak, goal pills 11/108/324/1008 plus Custom (1 to 100,000), an optional line of text under the circle, and an optional breathing ring. The ring is off when the OS has Reduce Motion on. The screen stays awake only while the tab is focused.
- Streak: consecutive days that reached that day's goal. If today hasn't reached it yet, the streak counts up to yesterday.
- Tests: `npm run test:simran` (`scripts/test-simran.mjs`, Node 22.18+). It covers IST, NZ and LA time zones, DST, month and leap-year boundaries, history, streak and data cleaning.

## Changes needed in files this branch may not edit
1. **`app/settings.tsx` line 40**: the goal pills only know 11/108/324/1008, so after a custom goal none is highlighted. Suggested: import `GOALS` from `@/simran/logic`, and add after the pills
   `{!GOALS.includes(s.simranGoal) ? <P muted>Custom goal: {s.simranGoal} (change it on the Simran tab)</P> : null}`.
2. **`docs/CHANGELOG.md`**: add a `## Simran (feature/simran)` section summarising the list above when this merges.
3. **Stray file on develop**: `.txt  Measure-Object -Line` (with a private-use character in the name) was committed to develop at the repo root. It looks like a PowerShell command that went wrong. Someone with access to develop should delete it.

## Not checked on a device yet
Haptics, keep-awake on tab switch, the breathing ring with Reduce Motion, and the custom-goal keyboard.
