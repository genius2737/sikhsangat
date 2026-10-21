# Handoff: `feature/sggs-reader`

No feature switch changed. `npm run typecheck` passes. `backend/` was not touched.

## Live API check (2026-10-21)

- `GET /v2/angs/:n/G` returns `{ count, navigation: { previous, next }, page: [line] }`. Each line has `verse.unicode`, `translation.en.bdb`, `transliteration.en`, `pageNo` and `lineNo`, so the existing `toVerse()` maps it as it is. Ang 1 has 23 lines, Ang 700 has 32 and Ang 1430 has 57.
- **Range:** Ang 0 is a 404, but **Ang 1431 quietly returns Ang 1430**, so the app checks the range itself.
- `GET /v2/search/:q?searchtype=1&source=G&results=20&page=p` returns `{ resultsInfo: { totalResults, pages: { page, totalPages } }, verses: [line] }`, with `pageNo` on each line.
  - Gurmukhi letters (`ਸਨਕਪ`) and the GurbaniAkhar keys for them (`snkp`) give the same results: 45 lines, the first being Mool Mantar on Ang 1.
  - No match comes back as a 200 with `verses: []`.
- Checked in Node by running the real `src/api/banidb.ts` and `src/sggsState.ts` against the live API, with an in-memory AsyncStorage. This covered Angs 1, 700 and 1430, refusing 0 and 1431, the 20-Ang limit, search in both scripts, page 2, no results, and finding a search hit's line in its Ang.

No Gurbani is stored in the repo. The text is fetched at runtime, and BaniDB is credited on the index, in the respect note and under every Ang (in `Reader`).

## What changed

- **`src/api/banidb.ts`**: new exports were added at the end. The existing functions are unchanged.
  - `ANG_COUNT`.
  - `fetchAngVerses(n)`: network only, checks the range, and throws on an empty result.
  - `searchFirstLettersPage(q, page)` → `{ hits: (Verse & { ang })[], total, page, pages }`: no cache, so errors show as errors.
  - `removeAngCache()`: deletes the unbounded `banidb:ang:<n>` copies that `getAng()` used to write.
- **`src/sggsState.ts`** (new):
  - The key `sangat-saathi:sggs:v1` holds `{ lastAng, lastAt, noteSeen, cached, legacyCleared }`. `cached` lists the saved Angs, most recently used first, at most 20.
  - Each saved Ang's text is under its own key, `sangat-saathi:sggs:v1:ang:<n>`, so the index stays small.
  - Saved Angs are read first, so they open instantly and work offline. Angs that drop out of the last 20 are deleted.
  - Exports: `loadAng`, `prefetchAng`, `setLastAng`, `markNoteSeen`, `isAngSaved` and `useSggsState()`. Check `ready` before trusting the state.
- **`src/sggs/`** (new):
  - `ang.ts`: pure helpers: `parseAng` (accepts Gurmukhi digits, explains why an entry was refused), `cleanQuery`, and the LRU `touch`.
  - `AngSlider.tsx`: a PanResponder slider, since there is no slider package and `package.json` is off limits. It shows "Ang N" while dragging, opens on release, and is adjustable for screen readers.
  - `AngNavigator.tsx`: previous, the jump field with Go, next, and the slider.
  - `Search.tsx`: first-letter search. It waits 450 ms after typing stops (debounce), drops answers that come back late, and shows a state for each case: idle hint, too short, loading, offline or other error with Try again, no results, and "Show more" for the next page.
  - `RespectNote.tsx`: the one-time modal.
- **`app/sggs.tsx`**:
  - With no `ang` param the screen opens on an index: the Continue card, the jump field, search and bookmarked Angs.
  - Choosing an Ang shows the navigator and `Reader`, which is reused as it is (size, English, Roman, Larivaar, auto-scroll, resume, copy, Save).
  - Each loaded Ang sets the last Ang and prefetches the next Ang.
  - Tapping a search result saves that line as the Ang's reader position (through `savePosition`), so `Reader` opens the Ang scrolled to that line.
  - Android back goes from an Ang to the index.
  - `/sggs?ang=700` opens Ang 700 directly.

### A decision to check: bookmarks live in the main store, not in `sggsState`

`Reader`'s **Save** button already toggles `ang:<n>` in `state.favorites`, and the Saved screen already lists those keys. A second bookmark list in `sggsState` would drift out of sync with that button, so the SGGS screen reads `ang:` keys from the store's favourites. If you want bookmarks in `sggsState` anyway, `Reader` needs a way to override its Save action, and that is a change to `src/Reader.tsx`.

## Needs wiring (files this branch may not edit)

1. **`app/favorites.tsx` (Saved)**: an Ang bookmark opens `/sggs` without the Ang. Change the last branch of `open()`:
   ```tsx
   else if (kind === 'ang') router.push({ pathname: '/sggs', params: { ang: v } });
   else router.push('/sggs');
   ```
   Optional: sort Ang bookmarks numerically and use the `book` icon for them. The label `Ang <n>` is already right.
2. **`app/(tabs)/index.tsx` (Home)**: show "Continue from Ang N" when `feat_sggs` is on. Only show it if the user has read an Ang; there is no "Begin at Ang 1" on Home.
   ```tsx
   import { useSggsState } from '@/sggsState';
   const { state: ss, ready: sggsReady } = useSggsState();
   const showAng = on('sggs') && sggsReady && ss.lastAng != null;
   // card, styled like the "Continue reading" card:
   // title `Continue from Ang ${ss.lastAng}`, detail readAgo(ss.lastAt)
   // onPress: router.push({ pathname: '/sggs', params: { ang: String(ss.lastAng) } })
   ```
   If both cards show, show the more recent one first by comparing `ss.lastAt` with the bani's `lastRead`. The flag is `feat_sggs` (`on('sggs')`, the same check the More tab uses). It stays off until you turn it on.
3. **`src/api/banidb.ts`**: `getAng()` and `searchFirstLetters()` are now unused. They can be deleted in a cleanup branch. `getAng` wrote unbounded `banidb:ang:<n>` keys; `sggsState` removes them once on first load.
4. **Stray file on develop**: `.txt  Measure-Object -Line` (218 lines at the repo root) came in with the develop merge. It looks like a PowerShell redirect accident. It is not touched here; delete it on develop.

## Not checked on a device

There is no web target, so the UI has not been run on a phone. Typecheck and the Node test of the data layer pass.
