# Admin search in the dashboard

One search box for all of the app's data in `/admin`, behind `feat_admin_search` (a string, `on` or `off`; **off** by default). Switch it on in **App settings**. It is a dashboard tool only: the phone app never uses it.

## Where

- The **search box at the top of the menu** (shortcut <kbd>/</kbd>) searches every list at once. Results show while you type, on a **Search** page, grouped by list with a count for each.
- The box on each list is still there, smaller, as **Filter this list**: it filters only the list that is open, as before. While the switch is off, nothing changes: no top box, and <kbd>/</kbd> goes to the list's own box.

## What is searched

| Group | What is matched | A click opens |
| --- | --- | --- |
| Sakhis, Gurus, Radio stations, Kirtan library, Calendar events, Baby names, Learn: words / sentences / passages, Harmonium: lessons / exercises / melodies, Vyakhya: katha links, Vyakhya: sources, Paath audio, TV: affirmation lists, Announcements | The naming fields first (title, name, Gurmukhi, roman, English…), then every other text field at a lower weight (a story, a meaning, a link). Sargam notation is not searched. | That list, with the item open in its Edit form |
| Library tracks | Title first, then artist, listing name, album, author and heading; shown and hidden tracks | Library (SikhLive), with its Tracks and Artists cards filtered to that track |
| Kirtan Pothi | Shabad label, first letters, Shabad number, Ang | Kirtan Pothi tracks, with that Shabad open for editing |
| Feedback | The message, then screen, category, status, contact, language | The Feedback inbox, scrolled to the message |
| Accounts | Only the page ("accounts", "save my progress", "sign in"), with its counts | Accounts |
| Banis (BaniDB) | Every bani BaniDB lists: its usual name, Gurmukhi, BaniDB transliteration, Hindi, token | Preview of the bani (text read from BaniDB, as on App screens) |
| Granths and sources (BaniDB) | The seven BaniDB sources by their English, Punjabi or Hindi label or letter | Feature check |

An exact id (pasted from a log or a link) finds its row too.

**Play and Preview** sit right in the results for items that have them: Play, right before Preview, for Radio stations, Kirtan library, Vyakhya, Paath audio, Harmonium, TV: affirmation lists and Library tracks (the same player bar as on the lists, by each list's own rule: it streams from the source, nothing is copied; an official-page row says "new tab"), and Preview for every list item and Library track. **Show all N in the list** opens the list with its own filter set to the same words. <kbd>Enter</kbd> in the box opens the best hit of all; <kbd>Esc</kbd> clears it.

## How matching works

The server uses the app's own matcher from `src/search/logic.ts` (fold, phonetic, skeleton, keyOf, distance, matchScore), copied into `backend/adminsearch.js` because the server image has no `src/` folder. So:

- **Case and accents** do not matter (`Hárpreet` = `harpreet`).
- **Gurmukhi, roman and Hindi** typing meet: `ਹਰਪ੍ਰੀਤ`, `हरप्रीत` and `harpreet` find the same name; `ਚੰਡੀ ਦੀ ਵਾਰ`, `चंडी दी वार` and `chandi di var` find Chandi di Vaar.
- **Roman spelling differences** fold together (aa/a, ee/i, w/v, z/j, dh/d, bh/b, kh/k, sh/s, doubled letters).
- **Small typos** still match (one letter wrong, missing, extra or swapped; two in long words), scored lower.

`backend/adminsearch.test.js` checks that the copy gives exactly the same keys, scores and typo distances as the app, and that the bani names and source labels match. If you change the matcher in `src/search/logic.ts`, copy the change into `backend/adminsearch.js` or the test fails.

The bani list is `backend/search-banis.json`, a copy of `src/search/banis.json` (names only, never the text of a bani). After `npm run search:banis`, run `npm run search:admin-banis` to copy it.

## API

`GET /api/admin/search?q=&limit=` (dashboard sign-in needed)

- `q`: the words, cut to 100 characters. `limit`: rows per list, 1 to 25 (default 5).
- `404` with a message while `feat_admin_search` is off; `401` without the sign-in. Always `Cache-Control: no-store`.
- Answer: `{ q, limit, total, groups: [{ id, label, kind, count, items: [{ id, title, detail, field, score, row? | shabadId | baniId, gurmukhi, source }], note? }] }`. Every list is in `groups`, with its full `count` even when only `limit` rows are sent. `field` says which field matched.

## Privacy and limits

- **Nothing leaves the server.** The search runs over the data this server already has; it calls no other service. The dashboard sends the words only to this server.
- **No history** is kept, on the server or in the browser.
- **Account names, passwords and progress are never searched or shown**: the dashboard sees only the account counts, as before.
- **The Library is never loaded whole into the page.** The server searches it and sends only the best rows for each list; **Show all** opens the Library's own paged Tracks list.
- Each list's search keys are built once and kept until that list changes (its file, a new Library import, the Pothi file, a new or changed feedback message), so typing stays quick on lists of thousands.

## Files

- `backend/adminsearch.js`: the matcher copy, what each list searches, and the search itself.
- `backend/server.js`: the switch (`feat_admin_search`) and the route.
- `backend/library.js` (`everyTrack`), `backend/pothi.js` (`listedShabads`), `backend/feedback.js` (`rows`): read-only views for the search.
- `backend/admin.html`: the top box, the Search page, the smaller list filter, the Feature check test (signed in).
- `backend/adminpreview.js`: the Feature check row.
- Tests: `npm run test:admin-search` (also part of `npm test --prefix backend`).

## Before switching on

Run `npm run test:admin-search`, then open **Feature check**: the Admin search row tests `GET /api/admin/search` with your sign-in (Off while switched off). Try a name in Gurmukhi, in roman and in Hindi letters.
