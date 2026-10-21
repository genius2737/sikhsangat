# Handoff: `feature/nitnem-reader`

No feature switch changed. `npm run typecheck`, `cd backend && npm test` and `node scripts/test-reader.mjs` pass.

**The task list wasn't there.** The brief pointed to `docs/PROMPTS.md`, section "3. feature/nitnem-reader", but that file doesn't exist on this branch, on `origin/develop`, on any remote branch or in any sibling worktree. This branch therefore works from the reader features in `PROMPT.md` (font size, English and Roman toggles, larivaar, auto-scroll, resume position, favourites) and the session brief (per-bani scroll position and "read today" in `src/readerState.ts`). If `PROMPTS.md` turns up, check it against the list below.

Already done by the wiring work, so not touched here: the last-read time (`lastRead` in the store) and Home's "Continue reading" card.

## What changed

- **`src/readerState.ts`** (new, AsyncStorage key `sangat-saathi:reader:v1`) holds three things:
  - `pos`: where each reader key was left, saved as `{ verse, ratio, y, of, at, done? }`. `verse` is the verse at the top of the screen and `ratio` how far into it. At most 200 keys are kept, newest first, because Hukamnama gets a new key each day.
  - `read`: a local date (`yyyy-mm-dd`) mapped to the keys read to the end that day. Only the last 60 days are kept.
  - `speed`: the auto-scroll speed.
  - Use it through `useReaderState()`, which loads on first use. `ready` means the saved copy has loaded. Writes made before the load finishes are merged in, so they don't wipe what was saved.
- **`src/reader/position.ts`** (new) holds pure helpers (`positionAt`, `offsetFor`, `atEnd`, `fraction`, `localDay`, `pruneDays`). They are tested by `scripts/test-reader.mjs`, which runs on Node 22.6 or later.
- **`src/Reader.tsx`**:
  - **Resume:** the reader saves its position on scroll end, when auto-scroll stops, when you leave the screen and when the app goes to the background. It scrolls back once both the text and the saved state have loaded, re-aiming as the verses lay out. The old reader restored a raw offset after 50 ms, which put long banis in the wrong place.
  - **Layout changes:** changing text size or the English, Roman or Larivaar toggles keeps the same verse on screen.
  - **Reaching the end:** this marks the bani as read today, and the next visit starts from the top.
  - **Older builds:** progress saved in the store's `progress` falls back to the raw offset. The Reader no longer writes `progress`, but it still calls `markRead`, so Home's card keeps working.
  - **Auto-scroll:** a speed pill (Slow, Medium, Fast) sets the speed. Auto-scroll now stops at the end and when you drag.
  - **Copy:** long-press a verse to copy it. This copies the Gurmukhi plus whichever of Roman and English are shown, and shows a "Verse copied" toast.
- **`app/(tabs)/nitnem.tsx`** shows "Read today: n of 7". Each card shows "Read today" with a check, or "34% read" with a progress bar.
- **`package.json`:** `expo-clipboard ~57.0.2` was added with `npx expo install expo-clipboard`. It is in Expo Go; a dev client needs a rebuild.

Hukamnama (`hukamnama:<date>`) and SGGS (`ang:<n>`) also use `Reader`, so they get the same resume, speed and copy behaviour. Their screens needed no changes.

## Needs wiring (files this branch may not edit)

1. **`src/store.tsx`** (owned by session 2):
   - `todayKey()` uses `new Date().toISOString().slice(0, 10)`. That is the UTC date, so in India the Simran day flips at 05:30 local time. Suggested fix: use `localDay()` from `src/reader/position.ts`, or copy it.
   - `progress` is now read only as a fallback for older builds. It can be dropped once those builds are gone. Keep `setProgress` until then, or remove it with a note.
2. **`app/(tabs)/index.tsx` (Home)**, optional: show progress on the "Continue reading" card.
   ```tsx
   import { useReaderState } from '@/readerState';
   import { fraction } from '@/reader/position';
   const { state: rs } = useReaderState();
   const pct = bani ? fraction(rs.pos['bani:' + bani.id]) : 0;
   // under the "Continue reading" label: {pct > 0 && pct < 1 ? <ProgressBar value={pct} /> : null}
   ```
3. **`app/settings.tsx`**, optional: add a "Reset reading progress" row. This needs a `clearReaderState()` export in `src/readerState.ts`, which can be added here on request.
4. **`package.json` scripts**, optional: add `"test:reader": "node scripts/test-reader.mjs"`. This branch was only allowed to add expo-clipboard.

## Not checked on a device

There is no web target, so none of this has been run on a phone yet. The "Test on the phone" list in the PR description covers it.
