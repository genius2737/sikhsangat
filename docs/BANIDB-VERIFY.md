# BaniDB verification

The bani ids in `src/data/nitnem.ts` and the mappers in `src/api/banidb.ts` were first written from memory. This page
records how every BaniDB use in the app was checked against the live API (`https://api.banidb.com/v2`), what was
wrong, what was fixed, and what could not be checked. Checked on 2026-12-22 and again on 2026-12-23.

No Gurbani was typed for any of this. Every expected value in the scripts and tests is read from BaniDB's own answer
(live, or a saved copy of it).

## How to run the checks

| Command | What it does | Needs internet |
|---|---|---|
| `npm run verify:banidb` (`scripts/banidb/verify.mjs`) | Calls the live API through the app's own code (it imports `src/api/banidb.ts`, `src/sources`, `src/pothi`, `src/search`, `backend/*.js`), compares, prints PASS or FAIL for each item, and exits 1 if anything fails. About 700 requests, spaced 700 ms apart (BaniDB allows 100 a minute), so it takes about nine minutes. | yes |
| `npm run verify:banidb -- --save` | Does the same and also rewrites the trimmed fixtures in `scripts/banidb/fixtures/` | yes |
| `npm run test:banidb` (`src/api/retry.test.mjs`, `src/api/banidb.test.mjs`) | 22 offline tests of every mapper and id table, run on the fixtures. Also part of `cd backend && npm test`. | no |
| `node scripts/check-banidb.js` | The older quick check: field names of the first line of each endpoint, and the Nitnem ids, tokens and names | yes |
| `node scripts/search/make-banis.mjs` | Rebuilds `src/search/banis.json` (bani names and sources). Then `npm run search:admin-banis` copies it to `backend/search-banis.json`. | yes |
| `scripts/banidb/explore*.mjs`, `compare-hukam.mjs` | The read-only probes used while checking (shapes, how `baniInfo.source` depends on `?length`, Rehras' Buddha Dal lines, the raag list). Kept so each finding below can be checked again. | yes, apart from `compare-hukam.mjs` |

Fixtures (`scripts/banidb/fixtures/`): `banis.json` (the whole `/banis` list, names only), `bani-2-s.json`,
`bani-9-all.json`, `bani-21-s.json` (each with `baniInfo` and the first few lines), `hukamnama-today.json`,
`ang-1.json`, `search-snkp.json`, `search-none.json` and `shabad.json`. Each is cut to the first few items. Each one
records the date it was saved and the script that saved it.

## What was checked

Last live run: 2026-12-23, all 261 checks passed (see "Result" below).

**Bani ids, tokens and names**
- `src/data/nitnem.ts`: the seven Nitnem banis (2 Japji, 4 Jaap, 6 Tav Prasad Savaiye, 9 Chaupai, 10 Anand, 21
  Rehras, 23 Sohila) and Ardas (24). For each one, the id, BaniDB's `token` and its `gurmukhiUni` name were checked
  against `GET /banis`, letter for letter. All were correct.
- Every other copy of the Nitnem list has the same ids in the same order: `src/paath/logic.ts NITNEM_IDS`,
  `src/sources/logic.ts NITNEM_IDS`, `backend/structure.js NITNEM_IDS`, `backend/vyakhya.js NITNEM`, and the
  dashboard's own copy in `backend/adminpreview.js`.
- The other named ids: `PRAYER_IDS` (22 Aarti, 24 Ardas, 11 Laavan), `SUKHMANI` 31, `CHANDI_DI_VAAR` 13, the Dasam
  lists, and the paath audio hint in `backend/paathaudio.js`.
- The name tables (`backend/search-banis.json`, `src/search/banis.json`, `backend/banis-names.json`, `src/paath
  BANI_NAMES`) were checked to hold exactly the 104 banis BaniDB lists, with BaniDB's names. `API_BANI_COUNT` was
  checked to be 104, and `buildFolders` to place every bani.

**Each bani's source (D = Dasam Bani)**
- Every bani's `baniInfo.source.sourceId` was asked with no `?length` and with each of `s`, `m`, `t` and `xt`.
  `backend/structure.js DASAM_IDS` (4, 6, 7, 8, 9, 12, 13, 19, 25, 26, 29, 53) are exactly the banis that are D. The
  review ids (3, 5) have no single source.

**Line counts per length** (`getBani` in `src/api/banidb.ts`)
- For each Nitnem bani and Ardas, and for each length, `getBani` was checked to return exactly the lines that carry
  that version's flag (`existsSGPC`, `existsMedium`, `existsTaksal`, `existsBuddhaDal`) in the full list. The
  versions the Granths screen offers (`lengthChoices`) were checked to be only the ones whose counts differ.
- For the SGPC version (`s`): the Gurmukhi and verse ids match BaniDB's, line for line, in BaniDB's order.
  English, transliteration, Punjabi, Hindi, Ang and line number are filled wherever BaniDB has them. No line that is
  mostly Gurmukhi is kept as a Hindi transliteration.
- Line counts on 2026-12-23 (`s`): Japji 385, Jaap 808, Tav Prasad Savaiye 43, Chaupai 104, Anand 211, Rehras 309,
  Sohila 55, Ardas 29.

**Ang references**
- `backend/vyakhya.js` Ang ranges: Japji 1 to 8, Anand 917 to 922, Rehras 8 to 12, Sohila 12 to 13, compared with
  the Angs of the banis' own SGGS lines. Jaap, Savaiye and Chaupai have no SGGS place, and none is claimed.
- Dasam lines (in Rehras, for example) carry BaniDB's Dasam Granth page and a running line number (up to 140134),
  not an SGGS Ang. `sggsAng` in `src/library/wordsync.ts`, which matches word timings to lines, tells the two apart.
  Checked: no Dasam line reads as an SGGS place, and every Ang 1 and Ang 1430 line does. (The Nitnem Reader shows
  no Ang per line, so nothing on screen depends on this.)
- `fetchAngVerses`: Ang 1 and Ang 1430 return every line, all on that Ang. 1430 is the last Ang
  (`navigation.next` is null). Ang 0 is a 404. Ang 1431 quietly returns Ang 1430, so the app checks the range itself
  and refuses 0 and 1431 without asking.
- The first and last page of each other source in `src/sources PAGES` (D, B, and the rest) exist, and the last page
  is BaniDB's last.
- Raag sections in `backend/vyakhya.js`: the raag BaniDB gives on each section's first and last Ang, and that the
  Angs just outside are in other raags.

**Field names each mapper reads**
- Hukamnama (`/hukamnamas/today`, `/hukamnamas/Y/M/D`): the date from `date.gregorian`, the Ang from
  `shabads[0].shabadInfo.pageNo`, `shabadIds`, every line of every shabad, and each line's `pageNo` and `lineNo`. The
  backend's `fromBaniDB` (`backend/dailyhukamnama.js`) reads the same thing.
- Search (`/search/:q`): `resultsInfo.totalResults` and `pages.totalPages`, paging, no-match answers, GurbaniAkhar
  keys, and each line's `source.sourceId`, `pageNo`, `shabadId`, `writer.english` and `raag.english`, through
  `src/api/banidb.ts`, `src/search`, `src/pothi` (every `SEARCH_TYPE`, and with `raag=`), `src/sources` (every
  source chip) and `backend/ask.js`.
- Shabads (`/shabads/:id`): `shabadInfo` (Ang, raag, writer, source) and `navigation`, through `src/pothi
  parseShabad`, `src/sources shabadPage` and `src/library/kirtanText`.
- Amrit Keertan (`/amritkeertan`, `/amritkeertan/index/:id`), Rehat Maryada (`/rehats`, chapters) and `/raags`.

**Gurbani the app ships** (each compared letter for letter with BaniDB)
- `src/data/course.ts MOOL_MANTAR_TEXT` and the `MOOL_MANTAR` words, against Ang 1 line 1.
- The onboarding sample in `app/onboarding.tsx`, against Japji Sahib.
- `backend/keertan-headings.json`, against the `/amritkeertan` headings.

## What was wrong, and what was fixed

1. **Spaces at the ends of lines.** BaniDB sometimes leaves a space at the end of a field. On 2026-12-23, Ardas
   (bani 24) verse 3731 ends "ਜੀ ॥ ", and some Punjabi meanings end "। ". `pick()` in `src/api/banidb.ts` kept these
   spaces. The other BaniDB mappers (`src/sources`, `src/pothi`, the backend) trim them, so the same line read
   differently on different screens. Fixed: `pick()` now trims the ends, and nothing inside a line is changed.
   `scripts/check-banidb.js` was changed to match. There is a new offline test for it.
2. **Chaupai Sahib's source depends on `?length`.** `scripts/search/make-banis.mjs` asked `/banis/:id?length=s`, so
   it read `baniInfo.source` with `s`. Chaupai Sahib (9) has source D with no length and with `xt`, but null with
   `s`, `m` and `t`. So the search list had no source for 9, while `backend/structure.js` puts 9 in Dasam Bani.
   Aarti (22) and Sohila (23) go the other way: G with `s` and `m`, null with no length. Fixed: `make-banis.mjs` now
   asks every version and keeps the source BaniDB names, if it never names two. `src/search/banis.json` was rebuilt
   (9 is now D; 22 and 23 stay G).
3. **`backend/search-banis.json` was out of step.** Part way through the work it had null for 22 and 23, which
   differs from `src/search/banis.json` and from BaniDB. The live check missed this at first, because it re-asked a
   bani's versions only when the file disagreed with the no-length answer. Fixed: the file was copied again with
   `npm run search:admin-banis` (`backend/adminsearch.test.js` checks the two are the same). `verify.mjs` now asks
   every version of every bani and checks both files.
4. **The comment on `getBani` was wrong.** It said BaniDB filters every `?length` itself. `s`, `m` and `t` do come
   back filtered. `?length=xt` comes back as the full list with each item's flags: for Rehras, 530 items, 524 of them
   marked `existsBuddhaDal`. The app's own flag filter was already there, so the Buddha Dal version was right. Only
   the comment was fixed, and a test now covers that filter.
5. **`scripts/check-banidb.js` failed on the Nitnem count.** It expected 7 entries, but `src/data/nitnem.ts` also
   holds `ARDAS`, so it parses 8. Fixed: it now expects 8 and checks Ardas with the rest.
6. **Rehras' Ang range needed a note.** `backend/vyakhya.js` gives Rehras Angs 8 to 12, the start of the bani. In
   BaniDB's SGPC version, Rehras goes on after Ang 12 with lines from Angs 917, 922 and 1429, and with Dasam lines.
   Only the start is used, so the range is right; the comment now says so.
7. **Test runner.** `scripts/test-mocks/hooks.mjs` could not load an app file's import of a neighbour with no
   extension (`./retry`), so node could not run `src/api/banidb.ts` at all. Fixed in the test hooks only; Metro
   already allowed it.

Not BaniDB, but needed to make `cd backend && npm test` pass on this Windows checkout (they failed before this work
too): `src/debug.test.mjs` and `src/gurus/logic.test.mjs` failed on CRLF line endings, and
`src/affirmations/edit.test.mjs` failed on a folder name with a space. These tests now read files the same way on
every system. What each test checks is unchanged.

These were checked and found correct, with nothing to change: every Nitnem id, token and name; every other id
table; the Hukamnama, Ang, search, shabad, Amrit Keertan and Rehat field names; `ANG_COUNT` 1430; Mool Mantar; the
onboarding sample; the Amrit Keertan headings; the Ang ranges of Japji, Anand and Sohila; and every Raag section.

## What could not be verified

- **Whether BaniDB itself is right.** Everything here checks that the app shows what BaniDB sends. Whether a line,
  a translation or a transliteration is correct is BaniDB's work and was not judged. This includes which lines belong
  to which version (SGPC, Medium, Taksal, Buddha Dal) and how the versions are named in the app
  (`src/sources/strings.ts`). Both are in `docs/NEEDS-HUMAN-banidb.md`.
- **Hindi transliteration.** BaniDB sometimes fills the Hindi transliteration with the Gurmukhi itself. The app
  keeps it only when it is Devanagari. Whether the Devanagari reads correctly needs a Hindi reader
  (`docs/NEEDS-HUMAN-banidb.md`).
- **Days other than the day of the check.** On each run the Hukamnama was checked only for the day BaniDB
  served then. The dated address (`/hukamnamas/Y/M/D`) was checked for that day, not for every past day.
- **Search kinds the app does not use.** Only the search types the app sends were checked.
- **Rehras after Ang 12.** No Ang range is claimed past the start (point 6). If a screen should show where the later
  lines sit, that range has to come from BaniDB, not from this page.
- **On a phone.** The checks run the app's code in node. The screens themselves were not opened on a device here.
- **Future changes.** BaniDB can change. Run `npm run verify:banidb` again after a BaniDB update, and
  `npm run verify:banidb -- --save` to refresh the fixtures if the shapes change.

## Result

2026-12-23: `npm run verify:banidb` gave 261 passed, 0 failed. `npm run test:banidb` gave 22 tests passed.
