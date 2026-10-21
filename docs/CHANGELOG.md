# Changelog

## Integration wiring (`feature/integration-wiring`)

Finishes the cross-branch items from the four handoff notes below, which were deleted after this merge. No feature switch changed.

- **Nitnem titles**: `src/data/nitnem.ts` has a `gurmukhi` title per bani, copied from BaniDB's `gurmukhiUni`. The Nitnem screen uses it, and its local `GURMUKHI_TITLE` map is gone. `scripts/check-banidb.js` now checks these titles against the live API too.
- **One design system for Learn Gurmukhi**: `GURMUKHI_FONT` is `fonts.gurmukhi` (Noto Sans Gurmukhi). The screens use `GText`, `ProgressBar`, `type` and `radius` from `src/ui.tsx`, with no `fontWeight` on custom fonts. Practice answers were both marigold in dark mode. Right and wrong now also differ by tint and icon.
- **Hukamnama**: `Reader` takes an optional `header`. The Hukamnama date · Ang line and the offline note are shown there, using the shared type styles.
- **Reader Retry** used to leave the error message on screen after a successful retry. It now reloads properly.
- **Last read**: the store has `lastRead: { [readerKey]: ms }`, set when text loads and when scroll progress is saved. Home's "Continue reading" card opens the bani you read most recently and shows when ("Read 5 min ago"). Older saved progress without a time still works.
- **Cache cleanup**: `removeOldCache()` runs at start and deletes the unused `banidb:hukam:<date>` and `banidb:bani:<id>` keys.

### Still open
- Favourites saved under the old Anand Sahib id (`bani:21` now opens Rehras Sahib). This only needs a migration if builds with the old ids reached users.
- The admin's `accent` setting is saved but the app doesn't use it. The palette lives in `src/ui.tsx`.
- A Punjabi speaker should review the Learn Gurmukhi letter names and example words (list below).
- Not yet checked on a native device: splash-to-fonts, switch colours, tab bar height with a home indicator, and one Gurmukhi practice round.

## Earlier branches (summarised from their handoff notes)

### Design system (`feature/design-system`)
- Restyled the whole app to the approved design: cream / navy / marigold; Fraunces, DM Sans and Noto Sans Gurmukhi, loaded in `app/_layout.tsx` with the splash held until fonts are ready (or fail). The splash config needs a native rebuild.
- `src/ui.tsx` kept every old export and added palette keys (`reader`, `icon`, `onAccent`, `mint`, `sand`, `navy`, `onNavy`, `onNavySub`, `track`), `fonts`, `type`, `typo()`, and the components `IconChip`, `SectionTitle`, `GText`, `ListGroup`, `ListItem`, `ProgressBar`. Rules: `primary` always pairs with `onPrimary`; never put white text on `accent`; `icon` is only for icons; no `fontWeight` with custom families; touch targets are at least 44px.
- Behaviour the design needed: Nitnem time-of-day filter, Simran goal pills, Home "Continue reading" card, Reader bottom bar (Auto-scroll, Save), Sakhi reading time.
- Found that the app didn't bundle from a clean install because `babel-preset-expo` was missing at the top level. Since fixed on develop (`babel-preset-expo` in devDependencies).

### BaniDB data layer (`feature/hukamnama-banidb`)
- Checked against the live API on 2026-10-21. `node scripts/check-banidb.js` re-checks it, with samples in `scripts/samples/`.
- Fixed: the Hukamnama mapper (it showed blank rows), bani responses that mixed every recension (`getBani(id, length = 's')`, default SGPC), bani verse ids, the Nitnem ids (Anand Sahib 10, Rehras Sahib 21), the Hukamnama cache key (local date, not UTC), and fetching (10 s timeout, one retry, empty results never overwrite the cache).
- Added `getHukamnamaWithMeta({ force? })` → `{ verses, fromCache, date, ang, shabadIds, fetchedAt }`, with one cached copy under `banidb:hukam:latest`.
- Ideas for later: a recension setting passed to `getBani`, and pull-to-refresh on Hukamnama using `{ force: true }`.

### Admin dashboard (`feature/admin-dashboard`)
- New admin endpoints: `stats`, `:collection/order` (gurus, radio, kirtan), `export`, `import` (validated in full before anything is written), and `logout-all` (rotates the signing secret). `schema` also returns `mvpOn`, `orderable` and `collectionFeature`.
- `server.js`: `ORDERABLE` and `COLLECTION_FEATURE` maps, `cleanConfig()` split from `saveConfig()`, and `fieldError()` for per-field 400s. JSON parse errors no longer echo the input. The admin page is served with a per-request CSP nonce and security headers.
- `admin.html`: `FEATURE_INFO` holds the flag descriptions (add one for each new `feat_*`), MVP/Extras grouping comes from `MVP_ON`, and there are no inline `on*=` handlers (the CSP blocks them).
- The app needed no changes. A reorder or import bumps `version`.

### Learn Gurmukhi (`feature/gurmukhi`)
- Checked and typed the 35 letters and 9 vowel signs (`src/data/gurmukhi.ts`). Fixed several names (oorha, airha, eerhi, nganga, njanja, naana, vava). Letter pairs with the same name are told apart by Roman reading and sound.
- New: progress saved under `sangat-saathi:gurmukhi:v1`, a letter grid, a letter detail view, and a 10-question practice quiz. `feat_gurmukhi` is still off.
- Needs review by a Punjabi speaker: name spellings, the missing example words for ਙ and ਞ, the example spellings (ਖਿੜਕੀ, ਤਿੱਤਲੀ, ਟਾਹਣੀ, ਠੋਡੀ, ਕੱਪੜਾ, ਭਾਂਡਾ, ਮੀਂਹ, ਏਥੇ, ਵੇਲਾ, ਮੇਜ਼), and the simplified tonal sounds. No audio yet; any future audio must be licensed.
