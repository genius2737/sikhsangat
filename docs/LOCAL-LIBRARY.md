# The owner's private local library

The owner's own kirtan and shabad recordings that sit on his PC (for example `L:\Gurmat`), listed by ragi and played
from there. **Private**: only the signed-in owner can list or play them, in the dashboard (My private library) and in
the app (Settings > Owner > My private library). There is no public address. Switch: `feat_local_library` (on).

Not the same as "Our own kirtan copies" (`feat_kirtan_local`, docs/KIRTAN-LIBRARY.md): those are sorted copies that play
in the public Kirtan library. These are never copied, never public and never listed in the Kirtan library.

## Making the list

```
node scripts/scan-gurmat.mjs <music folder> <DATA_DIR> [--doc docs/gurmat-ragi-list.md]
```

It writes `DATA_DIR/local-library.json` (and, with `--doc`, the count per ragi). The audio is only read (its tags): not
copied, moved, changed, uploaded or sent to any service. `DATA_DIR` is also read for the Kirtan library's ragi names
(`library.json`, `kirtan.json`, `ragi-names.json`, ...); nothing else in it is written. Run it again whenever files change.

What is taken: kirtan and shabad singing only. Left out: katha, vichar, vyakhya, simran, paath, the Nitnem banis,
ringtones, courses and videos, files under 300 KB, and the same recording twice (listed once). A file is taken only when
something says it is kirtan (a kirtan or shabad folder or word, Amrit Vela, a ragi of the Kirtan library). The count of
each reason is in `docs/gurmat-ragi-list.md`.

The ragi comes from the audio tags, the file name and the folders:

- A name that is exactly a ragi of the Kirtan library (the same words, with the owner's merges in `ragi-names.json`)
  goes into that ragi's list. More Harjinder Singh shabads go into the existing Harjinder Singh list.
- Any other name stays under its own exact name. Two different names are never joined, even when they look alike (a
  bare "Gurpreet Singh" is not "Gurpreet Singh (Shimla Wale)"; "Prof Darshan Singh Khalsa" is not silently "Prof. Darshan
  Singh"). The ones that may be the same person are listed in `docs/gurmat-ragi-list.md` for the owner to merge in the
  dashboard.
- When the tags, name and folders name two different people, or no name is found, the file goes under
  **Ragi not identified**.

## Nitnem and paath, by bani and reciter

The same command also lists the owner's own readings of the banis (Japji Sahib, Rehras Sahib, Sukhmani Sahib ...) that the
kirtan list leaves out, in a `paath` list of `local-library.json`: by BaniDB bani id (the title rules of
`backend/baniaudio.js`), then by reciter (tags, file name, folders, or a "... Jatha"; unsure ones go under "Reciter not
identified"). Katha, vyakhya, steek, mahatam, lectures, simran, ringtones and folders cut into "N PART" are not listed.
`GET /api/admin/local-library/paath` answers the owner only; the audio is the same route as below. The app shows it as the
second choice on Settings > Owner > My private library. What was found in `L:\Gurmat` is in [nitnem-ragis.md](nitnem-ragis.md).

## What the server does

All under the admin token (`Authorization: Bearer ...`, the dashboard sign-in):

- `GET /api/admin/local-library` lists `{ total, unknown, ragis: [{ name, count, items: [{ id, title, ragi, bytes, audio }] }] }`.
  No folder or file path is sent.
- `GET` or `HEAD /api/admin/local-library/audio/<id>` streams one listed file, with byte ranges. A player cannot send
  headers, so this route alone also takes the same token as `?t=`. The token is never logged (the request log keeps only
  the path), expires after 12 hours, and ends at "Sign out everywhere".
- Only files named in the index, only inside its folder: no `..`, no drive letter, no link out of the folder (the real
  path is checked). The answer is `private, no-store` with no CORS header.
- While the switch is off, or with no `local-library.json`, both answer 404 or an empty list.

## The app

Settings > Owner > My private library asks for the dashboard password, keeps the sign-in in memory only (it ends when the
screen closes), then lists the ragis. Tap a ragi to open its recordings, tap one to play (the rest of that ragi's list
follows). The screen words are English only for now. The player may keep the item it is playing (its address holds the
12-hour token) in the phone's own storage, as it does for every track.

Tests: `backend/locallibrary.test.js`, `scripts/scan-gurmat.test.mjs`, `src/locallibrary/logic.test.mjs` (all in `npm test`).
