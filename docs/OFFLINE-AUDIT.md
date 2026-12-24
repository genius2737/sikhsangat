# Offline, loading and error states: audit

Branch `feature/more-offline`, 22 Dec 2026. Every screen was checked for three states: loading, empty, and a friendly
error with a way to try again. I also checked that content already on the phone keeps showing when the network is off
or slow. Each claim below comes from reading the code named next to it. The pure rules have node tests in
`src/offline/load.test.mjs` (`npm run test:offline-load`; it is also part of `cd backend && npm test`).

Nothing here has been tried on a real phone with the network switched off or slowed down. That check is listed in
`docs/NEEDS-HUMAN-offline.md`.

## 1. The API layer

### Admin content (`src/content.tsx`)

| What | How it works now |
| --- | --- |
| First draw | With a saved copy: at once. Without one the splash waits for the first answer, but at most 1 second (2 on Home and the pages whose rows change with the switches), then the app draws with the starter settings. A page those settings have off waits inside the app for the answer, so it never flashes "not switched on" (docs/WEB-START.md, "The first wait"). |
| 5-minute reload | `setInterval(refresh, CONTENT_REFRESH_MS)`, where `CONTENT_REFRESH_MS` is 5 min (`src/offline/load.ts`). Checked. |
| Retry after a failure | After 3 s, then 10 s, then 30 s (`retryDelay`). After that the 5-minute reload takes over. Checked. |
| Cache fallback | Every good answer is saved under `sangat-saathi:content:v1`. A failed ask keeps whatever is on screen (the saved copy, or the bundled content). `mergeContent` (`src/contentMerge.ts`) only takes known keys of the right type, so a damaged cache or a strange answer cannot crash a screen. Checked. |

**Fixed**

- **The time limit did not cover the body.** The 8 s timer was cleared as soon as the headers arrived. If the body then
  stalled (a slow or captive network), `r.json()` could wait forever. On a first start with nothing saved, the splash
  then never went away. Now `fetchJsonWithin` uses one limit for both the answer and its body. Tested with a body that
  never arrives.
- **An older answer could overwrite a newer one.** The interval, a retry and a manual refresh could all be waiting at
  once, and the slowest one won. Now `newestOnly()` drops any answer that is not from the latest ask.
- **A phone coming back to the front showed old content.** Phones pause timers in the background, so a phone left
  overnight kept yesterday's switches until the next tick. Now an `AppState` listener asks again when the app comes back
  to the front and the last ask is 5 minutes old or more (`dueForRefresh`).

### BaniDB (`src/api/banidb.ts`, `src/api/retry.ts`)

- Every request has a 10 s limit and is retried twice (`getJson`). With `feat_web_offline` on, it is one try with a
  5 s limit. Unchanged.
- **Fixed: a slow network hid the saved copy.** Nitnem banis (`getBani`) and the Hukamnama ask the network first. A
  slow network could take three tries of 10 s each (about 33 s) before falling back to the saved copy, so the reader
  sat on "Loading" even though the text was on the phone. Now `networkOrSaved` shows the saved copy after
  `SAVED_GRACE_MS` (3 s). The download carries on and saves the fresh copy for the next open. With nothing saved, the
  reader waits for the network as before.
  - Since 24 December 2026 (H4) a saved bani opens at once and is refreshed behind it, once while the app is open
    (`savedOrNetwork`); the 3 s rule is only for the Hukamnama. The Nitnem banis are saved ahead on Wi-Fi
    (`src/offline/SaveNitnem.tsx`).
  - The Hukamnama's older copy is labelled with its own date (`isStale` in `src/dailyhukamnama/logic.ts`), never as
    today's.
  - Pull to refresh (`force`) still waits for the network.
- The SGGS reader (`src/sggsState.ts`) already opens a saved Ang straight away, with no network wait. It keeps the
  last 20 Angs. Unchanged.
- Search is never cached, because it needs BaniDB. The search screen shows "offline" or "error" with a Retry pill
  (`app/search.tsx`).

### Granths, Gutkas, Amrit Keertan, Rehat Maryada (`src/sources/api.ts`)

- **Fixed: same slow-network wait.** `kept()` asked the network first and showed the saved copy only after it failed.
  It now shows the saved copy at once (`savedOrNetwork`, H4).
- The reader still says when it is showing a saved copy (`fromCache`).

### Other loaders, read and left as they are

| Loader | Saved copy | Notes |
| --- | --- | --- |
| Library (`src/library/hooks.ts`) | Session memory | `LoadState` shows "No internet connection" with Try again. Tracks saved for offline still play. |
| Paath recordings (`src/paath/components.tsx`) | Session memory | Offline and error notes both have Try again. |
| Official links (`src/officiallinks/hooks.ts`) | Saved copy, else the bundled list | Never empty: the bundled list shows when offline. |
| Listen rows, calendar events (`src/listen/hooks.ts`, `src/calendar/hooks.ts`) | Saved copy, else the bundled list | |
| News (`app/news.tsx`) | Saved first page shown first | Failed note has Retry. |
| Recordings pages (`src/pageaudio`) | Session memory | Try again, show the page, or search. |
| Today's Hukamnama from our server (`src/dailyhukamnama/api.ts`) | Saved day | Network first with a 10 s limit. Not given the 3 s rule, because a 404 there ("not issued yet") must not be covered by an older saved day, and `networkOrSaved` falls back on every failure. Off by default (`feat_daily_hukamnama`). |

## 2. Screens

✓ = present. "Fixed" = added on this branch.

| Screen | Loading | Empty | Error with retry | Shows saved content |
| --- | --- | --- | --- | --- |
| Hukamnama, Nitnem bani, SGGS Ang, Saved Hukamnama (`src/Reader.tsx`) | ✓ | ✓ "No text returned." | ✓ Retry | ✓ (after 3 s when slow, fixed) |
| Granths, Gutkas, Amrit Keertan, Rehat (`Loading` in `src/sources/components.tsx`) | ✓ | ✓ | ✓ Try again | ✓ (after 3 s when slow, fixed) |
| Today block on Home (`src/home/TodayBlock.tsx`) | ✓ "Loading" | "Open to read it" | Opens the reader, which has Retry | ✓ |
| Simran, Nitnem list, Sakhis, Gurus, Names list | Bundled data, nothing to load | ✓ | n/a | ✓ (bundled) |
| Kirtan library (More, and the Kirtan tab of Listen) | ✓ spinner (fixed: it was plain text with no spinner) | ✓ | Fixed: offline and error notes now have Try again | Fixed: the saved first page shows at once while the server is asked |
| Sing Kirtan (`app/kirtan-karaoke.tsx`) | ✓ | ✓ | Fixed: said "open this screen again", now has Try again | ✓ |
| Sing screen (`app/sing/[id].tsx`) | ✓ | ✓ | Fixed: "words could not be loaded" and "recording could not be loaded" now have Try again. The recording's Try again starts the page search over. | n/a |
| Gurdwara finder (`app/gurdwaras.tsx`) | ✓ with seconds and Cancel | ✓ with "Search within 30 km" | Fixed: a failed or cancelled search now has Try again, which repeats the same place or city and radius | ✓ last results, with their date |
| Learn Harmonium, Shabads (`app/harmonium/shabads.tsx`) and the "What comes next: shabads" card on Learn Harmonium (`app/harmonium/index.tsx`) | ✓ | ✓ | Fixed: both said "try again when you are online" with no button, both now have Try again (`retry` in `src/harmonium/useShabads.ts` asks the server again, because a failed ask is never kept) | ✓ |
| Library, artists, albums | ✓ | ✓ | ✓ | ✓ offline tracks |
| Paath audio | ✓ | ✓ | ✓ | |
| Search | ✓ | ✓ | ✓ Retry pill | Recent searches (local) |
| Daily Hukamnama, Daily quote, News, News item, News gallery, Pothi shabad, Seva board, SikhNet Play, Recordings pages | ✓ | ✓ | ✓ | ✓ where a saved copy exists |
| Radio | Player phases | n/a | "Couldn't play, tap to retry" | Station list is bundled |
| Ask, Feedback, News without a server | n/a | "Needs the server" note | n/a: nothing to retry until a server address is set | |

## 3. Long lists and slow renders

| List | Size | What it does |
| --- | --- | --- |
| Baby names | 1,018 | Pages of 50 with "Show more names". |
| Kirtan library | 1,250+ | Pages of 50 with Show more. |
| Library tracks, artists, albums | Server size | `FlatList` (virtualised). |
| Official links (Kirtan, Katha, Dhadi, Videos, History) | Up to 1,250 | First 8 rows per group with Show all. |
| Reader verses (`src/Reader.tsx`) | Up to about 2,000 lines (long banis) | `ScrollView`, not virtualised. Each `VerseRow` is `memo`ised and gets stable callbacks, so highlighting a line during Follow along redraws one row. |

**Fixed: searching the official links drew every match.** A search ignores the section tabs and lists all groups. A
one-letter search of the 1,250 kirtan links matches all 1,250 rows in 29 groups (measured with `groupsOf` on
`src/data/seed/kirtan_links.json`), and every row was drawn on each key press. Now `plan()` in
`src/officiallinks/logic.ts` limits a search to 60 rows in total, and no more than 8 per group. After that, a group
shows its heading and "Show all (n)". A group the person opens still shows every row. Tested.

**Not changed: the reader stays a `ScrollView`.** Its resume point, section jumps, Follow along and word-sync scroll
all work from the measured position of every verse (`boxes`, `offsetFor`, `positionAt`). A virtualised list does not
measure rows that are off screen, so changing it would break resume and jumps. The rows are already `memo`ised. Whether
the first open of a very long bani is slow on a low-end Android needs a measurement on a real phone (see
`docs/NEEDS-HUMAN-offline.md`).

## 4. Test run on this Windows worktree

`npm run typecheck` passes. `cd backend && npm test` runs every suite. Three app tests fail, and their files are the
same as on the base commit `efae3d3`, so this branch did not cause them:

- `src/gurus/logic.test.mjs`: a regex expects `\n`, but this checkout has CRLF line endings.
- `src/affirmations/edit.test.mjs`: it reads a path with a URL-encoded `%20` (`L:\L:\Gurbani%20App%20Data\...`), so
  the file is not found on Windows.
- `src/debug.test.mjs`: it flags `src/listen/logic.ts:25`. That file was last changed in 79cc9c2, before this branch.

The tests were left as they are. Fixing them belongs to the owners of those features.

## 5. Tests added

`src/offline/load.test.mjs` (22 checks):

- The reload is every 5 minutes, and the retry ladder is 3, 10 and 30 s.
- Coming back to the front asks again after 5 minutes.
- A body that never arrives, or an answer that never comes, is cut off by the one time limit and the request is aborted.
- A refusal keeps its status. A captive-portal page is an error, not a hang.
- Answers that arrive out of order are dropped.
- `networkOrSaved`:
  - fast network: the network's answer
  - failed network: the saved copy at once
  - slow network: the saved copy after the grace, while the download still finishes
  - nothing saved: waits for the network, or returns its error
  - a damaged saved copy counts as none
  - no unhandled rejection
- Offline and failure are told apart.
- The official-links search budget is checked against the real 1,250-row list.
- Source checks: the content provider, BaniDB, Granths, Kirtan library, Sing Kirtan, official links, the Gurdwara
  finder and Learn Harmonium's shabads all use these rules.
