# Worker report: Shabad search (`feat_search_firstletter`, off by default)

Branch `feature/anhad-search`.

## Done
- `src/search/firstletter.ts` (pure, tested): builds the BaniDB request (`/search/:q?searchtype=N&source=G&results=20&page=P`), cleans the query per mode, reads the answer (lines with Ang, shabad id, English, transliteration, total, pages), merges pages without repeats, and holds every word in English, Punjabi and Hindi.
  - First letters: searchtype 1 (the same call the SGGS reader already made). Vowel signs, spaces, digits and punctuation are dropped; Gurmukhi letters or GurbaniAkhar keys (`snkp`) both work. Hindi letters are turned into Gurmukhi when `feat_keypads` is on.
  - Word: Gurmukhi words searchtype 2, roman letters search the English meaning (searchtype 3), as `baniDbPlan` in `src/search/logic.ts` already does.
  - Ang: digits only (ascii, Gurmukhi or Devanagari), 1 to 1430, opens that Ang with no BaniDB search. Out-of-range numbers never reach BaniDB.
- `src/api/banidb.ts`: `searchShabadsPage(q, type, page)`.
- `src/sggs/ShabadSearch.tsx`: one box with three modes (First letters, Word, Ang), a scrolling row of the 35 Gurmukhi first letters to tap with a delete key, results with Ang, Show more, Try again, honest offline/refused messages. 48 px touch targets, Gurmukhi line height via `GURMUKHI_LINE`, `TextBox` (not `TextInput`).
- `app/sggs.tsx`: with the switch on, "Find a shabad" replaces the two older boxes (Go to an Ang, Search by first letters). Switch off: exactly as before.
- Switch registered in `src/content.tsx` (off), `backend/server.js` CONFIG_FIELDS (not in MVP_ON), `backend/admin.html` description, `backend/adminpreview.js` Feature check row, `docs/FEATURE-SWITCHES.md`.
- Tests: `npm run test:search-firstletter` (16 checks: query building for all modes, Ang parsing and range, answer mapping, paging, error kinds, letter row, three-language strings, switch wiring). `npm run test:search` (45) and `scripts/test-gurmukhi-line-height.mjs` still pass; `npm run typecheck` is clean.

## Left out, and why
- **Voice search: not built.** Only `expo-speech` (speech out) is installed. There is no speech-recognition package, and adding one is not allowed here. To add it later: an on-device recogniser that supports Punjabi (pa-IN) and a microphone permission, then feed its text into the same `plan()` in Word mode.
- Search from the start of a line only (BaniDB searchtype 0) is not offered; the first-letter search finds the letters anywhere in the line.

## Could not run here
- The backend tests that start the server (`structure`, `adminpreview`, `adminparity`, `kirat` and others) fail with `ECONNREFUSED` on this machine: the server takes over 45 s to come up (slow disk) and those tests wait about 10 s. The server does start (checked by hand: `/api/version` 200). So the full `cd backend && npm test` did not finish; it stops at `structure.test.js`. Run it on a faster machine. The Feature check and dashboard rows for the new switch follow the same shape as `feat_search_scopes`, but were not run through `adminpreview.test.js`/`adminparity.test.js`.

## Needs a phone or a native reader
- Native Punjabi and Hindi reader: the Punjabi and Hindi lines in `S` (`src/search/firstletter.ts`) are our own drafts.
- Phone or browser check: the letter row and the three modes on a real screen; the system keyboard with `keyboardType="number-pad"` in Ang mode; result lines in Tiro Gurmukhi.
- Live API check: searchtype 2 and 3 were taken from existing code (`baniDbPlan`) and not re-checked against the live BaniDB for this feature; searchtype 1 was verified earlier (see `src/api/banidb.ts`). The mapper reads `shabadId` on a line, which is also unverified (it only changes whether `shabadId` is filled; the Ang is what the screen uses).
