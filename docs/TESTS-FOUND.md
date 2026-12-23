# Bugs found by the new tests (feature/more-tests)

## 1. Reader: a scroll speed chosen before the saved copy finished loading was lost

- Where: `src/readerState.ts`, `loadReaderState`.
- Found by: `src/readerState.test.mjs`, "speed: a speed chosen before the saved copy finished loading is kept".
- What happened: the store says that anything written before the saved copy finishes loading wins over what was on
  disk. Positions and "read today" marks worked that way, but the auto-scroll speed did not: the load put back the
  saved speed (`saved.speed ?? state.speed`). So a speed picked in the first moments after the app opened went back
  to the old one once storage answered, and the old speed was then written back to disk.
- Fix: the store notes when `setSpeed` has been called in this session (`speedChosen`). The load keeps that speed and
  uses the saved one only when no speed was chosen yet.
- Impact: small. Storage usually answers within milliseconds, so this needed a very quick tap. It is fixed because it
  broke the store's own rule.

## 2. Three existing tests failed on a Windows checkout (test portability, no check changed)

The full suite failed on this Windows worktree before any change from this branch reached those files:

- `src/debug.test.mjs` reported `src/listen/logic.ts:25` as developer wording. The file is checked out with CRLF line
  endings, and the scan's comment stripper (`//.*$`) cannot reach past the `\r`. So the comment ("app owner",
  "artist's") counted as code.
- `src/gurus/logic.test.mjs` matched a two-line pattern with `\n` against a CRLF copy of `app/historic-gurdwaras.tsx`.
- `src/affirmations/edit.test.mjs` built a path from `new URL(...).pathname`. On Windows that gives
  `/L:/Gurbani%20App%20Data/...`, which becomes `L:\L:\Gurbani%20App%20Data\...` and is not found.

Fix: the first two read source files with CRLF turned into LF, which is how the repo stores them. The third uses
`fileURLToPath`. Every pattern and assertion is unchanged, and on Linux the tests do exactly what they did before.

## What the new tests cover

- `src/readerState.test.mjs` (reading progress and resume; it was untested because it imports React and
  AsyncStorage): loading a saved copy with damaged entries in it, early saves winning over the copy on disk without
  wiping it, the speed rule above, reaching the end (read today once, verse count kept, the next visit starts at the
  top), the 60-day limit on "read" marks, the 200-position limit (least recently used go first), Clear, a copy that
  is not JSON, failing storage, and a new snapshot on every change.
  - To run it, `scripts/test-mocks/hooks.mjs` now resolves extensionless relative imports (`./reader/position`) to
    `.ts` or `.tsx`, as Metro does. The fake React also exports `useSyncExternalStore`. Both changes are test-only.
- `backend/routes.test.js` (server routes nothing else reached):
  - Review queue (`GET/POST /api/admin/review-queue`): sign-in, counts per section, switching a section, approve,
    hide, wait and Approve all, ids outside the queue, refused actions changing no row, older English sakhis staying
    out of the queue, videos needing a permission note, and what the public server and a review server
    (`REVIEW_BUILD=1`) each send.
  - Content reload: every change (add, edit, delete, reorder, settings, import) bumps `/api/version`, and the version
    only grows. Reads and refused changes do not bump it.
  - Cached lists: `/api/events` answers 304 until the calendar changes, then sends the new copy.
  - App settings: sign-in, always-on switches, unknown keys, trimming, and the rule that a PUT replaces the whole
    copy (the dashboard always sends every key).
  - List edges: CORS preflight, unknown addresses, missing rows, a new row always getting its own id, an edit never
    moving a row onto another row's id, and the 413 for a body that is too big.
- `src/settings.test.mjs` (content merge): each refresh merges over the bundled copy, so a structure or a setting the
  server stops sending goes away, an empty list is taken as empty, the bundle itself is never changed, and a version
  that is not finite is ignored.

Already covered before this branch, so not repeated: progress merge and sync (`backend/accounts.test.js`,
`src/accounts/mirror.test.mjs`), reader position maths (`scripts/test-reader.mjs`), search keys
(`src/search/*.test.mjs`, `src/reader/find.test.mjs`), calendar (`backend/calendar.test.js`, `src/calendar/*`),
saved items (`src/favourites/*`, `backend/savedpages.test.js`) and row hiding (`backend/adminparity.test.js`).
