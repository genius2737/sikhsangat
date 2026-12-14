# Self-updating preview

Tooling only, no app feature, so no `feat_*` switch. The scripts live next to the apps data, outside the repo:
`I:\Gurbani App Data\update-preview.ps1`, `preview-refresher.ps1`, `preview-common.ps1`.

## update-preview.ps1 (no AI calls, no tokens)
1. Fetches origin and makes a fresh local branch `preview/combined-<date-time>` from `origin/develop` in a worktree under `I:\Gurbani App Data\preview-worktrees`.
2. Merges every open PR into develop, oldest first. A PR is kept only if it merges cleanly and `npm run typecheck` still passes; otherwise it is undone and listed with the reason.
3. Switches on every on/off `feat_*` switch in the preview's own data copy (`preview-1207\data\config.json`) except `feat_autostart`. Code defaults and live data are not changed.
4. Builds the web app first. If the build fails the old preview keeps running.
5. Stops only the preview processes recorded in `I:\Gurbani App Data\preview-pids.txt` (`pid;start time`), then starts the backend (port 4001), the static web server (port 8090) and the public tunnels.
6. Writes `PREVIEW-LINK.txt` (links and the per-run dashboard password; the password is never printed) and `PREVIEW-READY.md` (time, merged PRs, skipped PRs with reasons).
7. Keeps the last 3 preview worktrees and removes older ones, only inside `preview-worktrees`.

Options: `-LocalOnly` (no public links), `-BuildOnly` (everything except touching the running preview).

## preview-refresher.ps1
Runs `update-preview.ps1` now and then every 8 hours; log in `I:\Gurbani App Data\preview-refresh.log`. One instance at a time; safe in a minimized window.

`preview-combined-1207.ps1` writes the same `preview-pids.txt`.
