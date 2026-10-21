# Handoff: BaniDB data layer (`feature/hukamnama-banidb`)

Verified against the live API (`https://api.banidb.com/v2`) on 2026-10-21. Run `node scripts/check-banidb.js` (Node 18+) at any time to re-check; it prints the first verse of each endpoint in Gurmukhi, English and Roman, re-checks every Nitnem id, and exits non-zero on any FAIL. Trimmed response samples (one verse each) are in `scripts/samples/`.

## What was wrong

| Area | Problem | Effect in the app |
| --- | --- | --- |
| Hukamnama mapper | The response is `{ date, shabadIds, shabads: [{ shabadInfo, verses: [...] }] }`. The old code mapped each **shabad** as if it were a verse. | One blank row per shabad: no Gurmukhi, English or Roman. |
| Bani responses | `/banis/:id` without `?length` returns **every recension mixed together** (Buddha Dal, Taksal, Medium and SGPC lines). | Kirtan Sohila showed 146 lines instead of 55, Rehras 530 instead of 309, Chaupai 173 instead of 104. |
| Bani verse ids | Bani items wrap the line (`{ verse: { verseId, verse: { unicode } } }`); `verseId` was never found. | Ids fell back to the array index. |
| Nitnem ids | Anand Sahib was `21` (that is Rehras). Rehras was `27` (that is Baareh Maaha Maanjh). | Wrong bani opened. Japji 2, Jaap 4, Tav-Prasad Savaiye 6, Chaupai 9, Kirtan Sohila 23 were right. |
| Hukamnama cache key | Used the UTC date, so in India the "today" key was yesterday's until 05:30. | Wrong-day cache hits. |
| Fetching | No timeout and no retry; an empty or unexpected response overwrote a good cached copy. | Spinners that never ended; cache could be poisoned. |

Angs and search already mapped correctly and still do.

## What changed

`src/api/banidb.ts` (exported names and the `Verse` type are unchanged)

- `toVerse(raw, i)`: unwraps bani items, reads `verse.unicode`, English from `translation.en.bdb` then `ssk` then `ms`, Roman from `transliteration.en` then `english`. Missing fields become `''`; lines without Gurmukhi are dropped. Some lines legitimately have no English in BaniDB (for example a few headings in Chaupai, Rehras and Sohila), so `english` can be `''`; Reader already hides empty lines.
- `fetchJson(url)` (new export): 10 s timeout via `AbortController`, one retry on network errors, timeouts and 5xx. 4xx is not retried.
- All fetchers: network first, cached copy on failure. An empty result counts as a failure and never overwrites the cache.
- `getBani(id, length = 's')`: new optional second argument. `'s'` SGPC (Sikh Rehat Maryada, default), `'m'` medium, `'t'` Taksal, `'xt'` Buddha Dal. Sent as `?length=` and also filtered client side by the `exists*` flags. Cache key includes the length.
- `getHukamnamaWithMeta({ force? })` (new): see below. `getHukamnama()` still returns `Promise<Verse[]>` and now goes through it.
- `toHukamnama(json)`, `localDate()`, `HukamnamaMeta`, `BaniLength` are exported for screens and tests.

`src/data/nitnem.ts`: ids fixed (Anand 10, Rehras 21) and each entry has BaniDB's `token` so the check script can verify it. Titles kept as the app's display names.

`app/hukamnama.tsx`: uses `getHukamnamaWithMeta`, shows "date · Ang N" above the Reader and an offline note when the copy is older than today. Reader id now uses the local date.

`scripts/check-banidb.js`, `scripts/samples/*.json`: new.

## Using `getHukamnamaWithMeta`

```ts
const m = await getHukamnamaWithMeta();          // or { force: true } for pull to refresh
m.verses     // Verse[]
m.fromCache  // true if read from the device (today's saved copy, or an older one when offline)
m.date       // 'YYYY-MM-DD' from BaniDB, or null
m.ang        // Ang of the first shabad, or null
m.shabadIds  // number[]
m.fetchedAt  // ISO time of the download
```

Caching: one copy is stored under `banidb:hukam:latest`. If its `date` is today or later (users west of Amritsar), it is returned without a network call. Otherwise the API is called; on failure the saved copy comes back with `fromCache: true`. If there is no saved copy, the promise rejects and Reader shows its error and Retry button.

To tell "offline, old copy" from "today's copy, read from cache": `m.fromCache && m.date < localDate()`.

## Requests for other branches

- **Session A (Reader / ui):** `Reader` takes `load: () => Promise<Verse[]>`, so `app/hukamnama.tsx` currently renders the date/Ang/offline line above the Reader with plain `Text`. If you would rather style it, consider an optional `header?: ReactNode` (or `meta`) prop on `Reader` and move that line into it. The Retry button calls `load()` directly; for Hukamnama a pull-to-refresh could call `getHukamnamaWithMeta({ force: true })`.
- **Nitnem screen / settings (`app/(tabs)/*`, `src/store.tsx`):** nothing is required. To let users choose a recension, add a setting and pass it as the second argument of `getBani(id, length)` in `app/bani/[id].tsx`.
- **Favourites:** a user who saved "Anand Sahib" under the old id has `bani:21` stored, which now opens Rehras Sahib. This only matters if builds with the old ids reached users; if so, a one-time migration in `src/store.tsx` should map `bani:21` to `bani:10` (and `bani:27` to `bani:21`).
- Old cache entries (`banidb:hukam:<date>`, `banidb:bani:<id>`) are no longer read. They are small and harmless; a cleanup can remove keys matching those patterns.

## Not done

- No feature switch was changed.
- The four `exists*` recension flags only appear on bani responses; angs and Hukamnama do not need them.
- Not run on a device or simulator. The module was compiled and exercised in Node with a stubbed AsyncStorage: online, offline with and without a cache, timeout (two attempts, about 20 s total), 404 (no retry) and malformed responses.
