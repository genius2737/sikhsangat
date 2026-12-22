# Needs a human (docs job, 23 Dec 2026)

The docs job checked README.md, docs/SETUP.md, CLAUDE.md, PROMPT.md and CONTENT_LICENSING.md against the code, and
changed no code. These points need the owner, or a person with the right tools, to decide or try.

## Decisions for the owner

1. **Khanda drawing on Home and the Guru pages.** `src/home/PolishHero.tsx` (Home hero, `feat_design_polish`, on) and
   `src/gurus/GuruPortrait.tsx` draw the public-domain Khanda from `src/art/Symbols.tsx`. The project rules (CLAUDE.md,
   docs/DESIGN-RULES.md) say "never a sacred symbol as decoration". Does it stay, or should a designer replace it?
2. **Navy ink colour.** `src/theme.ts` uses `#12303F`. DESIGN.md says `#172A3D`. Which one is right? Then one of the
   two files should be changed to match.
3. **Branches.** On GitHub the default branch is `gurbani-consolidated`, and PRs #42 to #45 were merged into it. The
   remote has no `develop` or `main`. CONTRIBUTING.md (and until now CLAUDE.md) describe the `develop` / `main` plan,
   and `.github/workflows/ci.yml` runs on pushes to `main` and `develop` only (pull requests always run). Should
   `develop` and `main` come back, or should the docs and CI name `gurbani-consolidated`?
4. **Amritvela wording.** docs/AMRITVELA.md records the trust's permission as *reported* (29 Nov 2026), while the
   Amritvela recordings list says *Permission pending*. Which is true today? File the written proof next to
   CONTENT_LICENSING.md.

## Needs a programmer (code, not docs)

5. **`scripts/check-banidb.js` count check is out of date.** Line 104 expects 7 Nitnem entries; `src/data/nitnem.ts`
   now has 8 (Ardas). Run on 23 Dec 2026: every BaniDB endpoint and all 8 ids passed, and only that count check
   failed. The fix is to expect 8 (or to count from the file).
6. **`npm test` fails on this Windows checkout (3 files).** Checked on 23 Dec 2026 in this worktree:
   - `src/gurus/logic.test.mjs` and `src/debug.test.mjs` fail only because the working files have CRLF line
     endings (`git ls-files --eol` shows `i/lf w/crlf`: git stores LF, and `core.autocrlf` turned them into CRLF).
     With the files read as LF (a scratch loader that changed `\r\n` to `\n` in memory, nothing written), both pass:
     "20 tests passed" and "developer notes (source scan of 260 screens)" ok.
   - `src/affirmations/edit.test.mjs` line 172 builds a path from `new URL(import.meta.url).pathname`. On Windows that
     gives `L:\L:\Gurbani%20App%20Data\...` (ENOENT). `fileURLToPath` would fix it. This is a test bug on Windows,
     not an app bug.
   - A person on Windows can avoid the first two with `git config --global core.autocrlf false` before cloning (now
     in docs/SETUP.md, step 2). A `.gitattributes` with `* text=auto eol=lf` would fix it for everyone.
   - `npm run typecheck` passed.

## Needs a machine or a person this job did not have

7. **Docker.** `backend/Dockerfile`, `docker-compose.yml` and `.env.docker.example` have no recorded build or run. They
   are now marked UNTESTED in the files themselves, in README.md, docs/SETUP.md and docs/DEPLOY.md. Someone with Docker
   should run `docker compose up --build` once, open http://localhost:4000/admin, and record the result.
8. **The preview scripts.** docs/PREVIEW-AUTO.md says `update-preview.ps1`, `preview-refresher.ps1` and
   `preview-common.ps1` are in `I:\Gurbani App Data`, outside the repo. This job could not open them, so
   docs/OWNER-GUIDE.md, section 4, repeats what PREVIEW-AUTO.md says. The owner should check that the place and the
   options (`-LocalOnly`, `-BuildOnly`) are still right. This worktree is on `L:`, and
   `scripts/autostart/autostart.config.json` names `I:` paths.
9. **A real phone.** No device test is recorded. The list of what needs one is in docs/OWNER-GUIDE.md, section 8, and
   the checklist is docs/PHONE-TEST.md.
