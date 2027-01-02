# Kirtan library by raga and by ragi

The Kirtan library is the recorded kirtan collection, browsable by **raga** (the 31 ragas of Sri Guru Granth Sahib, in SGGS order, with their Ang ranges) and by **ragi or jatha**, with search and labels in Punjabi, English and Hindi.

- Switch: `feat_kirtan_library`, value `on` or `off` (a string), **on by default** (in `MVP_ON` and the app's `DEFAULT_CONFIG`). A server whose saved App settings already say `off` keeps that: switch it on in App settings. Without a server (no `EXPO_PUBLIC_API_URL`, or a web build made from a Metro cache without it: export with `--clear`) Listen → Kirtan falls back to the old portal links.
- App, two places, one view (`src/kirtanlibrary/KirtanLibraryView.tsx`) and one data source (`GET /api/kirtan-library`). Both need a server (`EXPO_PUBLIC_API_URL`).
  - **Listen → Kirtan** (`app/(tabs)/listen.tsx`, the view with `embedded`): the first ten recorded tracks with Play straight away (All recordings, with the total), then By raga, By ragi, By source, search and the Karaoke filter, and the 10 **Portals** as a short section at the bottom. The old list of portal links is not shown a second time. A *More to listen* section links Katha and Videos.
  - More → **Kirtan library** (`app/kirtan-library.tsx`): the same view with its intro card and the Portals at the top.
  - Pages of 50 with Show more: never one long list. Play plays in our own player bar; Karaoke opens the karaoke screen.
- Dashboard: one sidebar item, **Kirtan library** (it replaced both the list item and *Kirtan library by raga*), with the entry count. It is the page with every entry: the recorded tracks with Play, Preview, Check link and the Karaoke badge, grouped by raga, 50 a page with Previous and Next; the filters side by side so the first tracks are on the first screen at 1365 x 768; the Portals in their own section below the tracks (first page, no filter; *Portals (10) below* jumps there) and their own filter (*From: Portals only* or *Recorded tracks only*); the counts per raga and ragi; the counter *playable in the bar · open official player · no link*. **Edit the Portals** opens the list itself (add, edit, hide, reorder), which links back to the library.

## What is in it (2026-11-26, the current data)

| | Count |
| --- | --- |
| Entries | 3,218: 3,208 Library kirtan tracks (*Kirtan and Shabads*, SikhLive.com) and the 10 Portals |
| Playable in our own player bar | 3,208 (every Library kirtan track: a direct https audio address) |
| Opens official player only | 10 (the Portals: SGPC and SikhNet pages and playlists) |
| No link | 0 (a list row with no link is counted in the dashboard, never sent to the app) |
| Karaoke (grade A or B line timings) | 230, and it grows by itself as the kirtan batch deploys more files |
| Raga known | 120 (57 by the Pothi Shabad's Ang, 63 by the title); 3,098 under Raga not known yet |
| Ragis | 75 |
- Code: `backend/kirtanlibrary.js` (ragas, linking, live-feed rule, filters), `backend/listenseed.js` (the list's fields and seed), `src/kirtanlibrary/` (the app).

## Broken and missing recordings

The dashboard's Overview and its Library (SikhLive) page count them (`backend/libraryhealth.js`), with **See the list** behind each number.

- **Broken**: listed, but it does not play. Found by the link check (HTTP 404 or 410, or a web page instead of the recording), or by listeners (3 failures or more, their own bad connection not counted, and no later check found it working). Any other trouble is shown as "no clear answer" and never counted as broken.
- **Missing**: listed as a file of ours, but the file is not in its folder: our own kirtan copies, and the private library (told to the owner only). Library links stream from SikhLive.com, so none of them can be missing.
- The server asks one link every 20 seconds, headers only (about 4,300 a day, so the whole Library takes a day or two), reported ones first. After that a working link is asked again after a month and a broken one after a day. If SikhLive.com gives no answer three times in a row, the check rests for an hour. **Check again** asks one link at once.
- What is not known yet says "not checked yet", never 0, and the page says how many links have been checked.
- Nothing is hidden or changed by it. The state is in `DATA_DIR/library-check.json`. `LIBRARY_CHECK=off` stops the timer. Tests: `npm run test:library-health`.

## Live feeds belong in Radio stations only

SGPC live kirtan, Golden Temple live, and any other live stream are **Radio stations**, never Kirtan library rows. The Kirtan library is for recordings and archives.

- The SGPC YouTube channel row (`sgpc-youtube-live`) moved from the Kirtan library starter list to Radio stations. Its kind is Official Gurbani radio, so it shows in the SGPC group of the Radio screen, and the note says it opens on YouTube.
- `npm run seed:kirtan` takes the old row out of a server's Kirtan library, but only if the seed wrote it and nobody edited it since. `npm run seed:radio` adds it to Radio stations once. The same link or name is never added twice.
- A live row the owner edited is kept. The seed prints a warning, the dashboard view shows a notice, and the app never gets the row from the Kirtan library.
- The dashboard refuses to save a live feed in the Kirtan library ("belongs in Radio stations"). The starter-list check refuses one too. The Kirtan kinds no longer include "Official live kirtan".
- `isLiveFeed` decides what counts as live: a live kind; a title such as "live kirtan", "live stream", "live from" or ਸਿੱਧਾ ਪ੍ਰਸਾਰਣ; or a link to an SGPC live-kirtan page, the SGPC YouTube channel, a SikhNet radio channel, a YouTube `live_stream` link, or an `.m3u`/`.pls` stream. A *recording* of a live darbar is not a feed.

## Sources checked (2026-11-20)

| Source | What it gave | Notes |
| --- | --- | --- |
| BaniDB API `GET /v2/raags` | The 31 ragas with Gurmukhi names and Ang ranges (raag ids 5 to 35) | Two of its own numbers disagree with its labels: Maaroo's Start is 889 (Ang 889 is Raamkalee; the label and the Angs say 989), and Jaijaavantee's End is 1429. `GET /v2/angs/1353/G` and `/1359/G` show Jaijavanti ends on Ang 1353, where Salok Sehskritee begins. The table follows the Angs. Bhairo is written ਰਾਗੁ ਭੈਰਉ (BaniDB has ੳ and a double space). |
| Shabad OS database (`collections/sections`) | The same 31 raag sections plus Raagmala | Names cross-checked only. Its descriptions are not copied. |
| Library (`backend/library.js`, DATA_DIR/library.json) | 4,779 tracks, 3,208 under *Kirtan and Shabads*; `artist` (with the dashboard's artist credits), `album`, `title` | The Library has no raga or tag field, so the raga comes from the Pothi or the title (see below). |
| Kirtan Pothi (DATA_DIR/pothi.json) | Shabad → attached Library tracks, with the Shabad's Ang (source G) | Only *attached* tracks count. Suggestions waiting for review are never used. |
| kirtan.sgpc.net (SGPC) | Kirtan portal, Ragi Wise Recordings (`cards.php`), Date Wise Recordings (`date_wise.php`), Puratan Kirtan (`puratan.php`) | No raga-wise page. |
| play.sikhnet.com (SikhNet) | Artist directory (`/browse/artist-directory`), artist pages, the "Dhur ki Bani in Raag Keertan" and "Yesteryear classics" playlists | No raga browse page. Only three artist pages were read in full, so only those three were added. |
| gurbani.org | A text site about understanding Gurbani | No kirtan audio, so nothing was added. |

Pages were opened for link checking only. No text, image or audio was copied from them. Every starter link answered HTTP 200 on 2026-11-20 (`npm run check:listen-links` re-checks them).

## How an entry gets its raga

Most certain first:

1. **Set in the list** (`via: owner`): the row's **Raga** field (one of the 31).
2. **From the Ang** (`via: ang`): a list row's **Ang**, or, for a Library track, the Ang of the Sri Guru Granth Sahib Shabad it is attached to in the Kirtan Pothi. The raga is the one whose Ang range holds that Ang. Angs 1–13 (Nitnem banis) and 1354 onwards (Salok Sehskritee and the closing banis) are in no raga.
3. **From the recording's own title** (`via: title`), and only when the title names exactly one of the 31 ragas: "(Raag Bilaval, Teen Taal)", "(Raag Maajh Mahalla 2)", "Sri Raag", "(Gori Mohalla 5 Ang 201)", "SGGS Page 603". Common spellings are known, as are the SGGS forms of a raga (Gauri Bairagan, Asa Kafi, Basant Hindol, …). The album is used only when the title names no raag.

The title is **not** used when it names a raag outside the 31 ("Raag Maaru Bihag", "Sarang Shudh", "Basant Purvi Ang", "Anand Vardhans"), two different ragas ("Raga Jaitsri … Raga Kalyan"), or a raga name and an Ang that disagree ("Vadhans Mohalla 5 Ang 978"). Nothing is guessed. Everything else is listed under **Raga not known yet**.

On the current Library this links 120 kirtan tracks: 57 through the Pothi's Angs and 63 through their titles, with no disagreement between the two. Attaching more tracks to Shabads in **Kirtan Pothi tracks** (or `npm run seed:pothi`) fills the ragas further.

## Fields of a Kirtan library row

| Field | What it holds |
| --- | --- |
| `title` | Shabad or title (required) |
| `title_gurmukhi` | Gurmukhi title, where one exists |
| `kind` | Official kirtan archive, Ragi or jatha page, Playlist, Recording, Other (no live kind) |
| `raga` | One of the 31 ragas (roman name), or blank for an archive of many ragas |
| `artist` | Ragi or jatha |
| `ang` | One Ang (847) or a range (847-848), 1–1430 |
| `shabad_id` | BaniDB Shabad number (optional) |
| `source` | Who publishes it (SGPC, SikhNet, …) |
| `url` | Official page, or an audio link the owner has written permission for |
| `credit` | Shown in the app |
| `opens`, `status`, `license`, `checked`, `checkedOn` | As for every Listen list (`docs/LISTEN-SOURCES.md`) |

## Starter rows (10), `npm run seed:kirtan`

| Row | Kind | Ragi or jatha | Source | Link |
| --- | --- | --- | --- | --- |
| SGPC Kirtan portal | Official kirtan archive | Hazoori ragis, Sri Harmandir Sahib | SGPC | https://kirtan.sgpc.net/ |
| SGPC kirtan recordings by ragi | Official kirtan archive | Hazoori ragis, Sri Harmandir Sahib | SGPC | https://kirtan.sgpc.net/cards.php |
| SGPC kirtan recordings by date | Official kirtan archive | Hazoori ragis, Sri Harmandir Sahib | SGPC | https://kirtan.sgpc.net/date_wise.php |
| SGPC Puratan Kirtan | Official kirtan archive | Many ragis | SGPC | https://kirtan.sgpc.net/puratan.php |
| SikhNet Play: ragis and jathas | Official kirtan archive | Many ragis | SikhNet | https://play.sikhnet.com/browse/artist-directory |
| Dhur ki Bani in Raag Keertan | Playlist | Many ragis | SikhNet | https://play.sikhnet.com/playlist/dhur-ki-bani-raag-keertan |
| Yesteryear classics | Playlist | Many ragis | SikhNet | https://play.sikhnet.com/playlist/yesteryear-classics-honor-guru-nanak-dev-ji |
| Bhai Bakhshish Singh (Hazoori Ragi) | Ragi or jatha page | Bhai Bakhshish Singh (Hazoori Ragi) | SikhNet | https://play.sikhnet.com/artist/bhai-bakhshish-singh-hazoori-ragi |
| Bhai Balbir Singh | Ragi or jatha page | Bhai Balbir Singh | SikhNet | https://play.sikhnet.com/artist/bhai-balbir-singh |
| Bhai Arvinderjit Singh | Ragi or jatha page | Bhai Arvinderjit Singh | SikhNet | https://play.sikhnet.com/artist/bhai-arvinderjit-singh |

None of these is one raga, so their raga is blank. The raga groups fill from the Library and from rows the owner adds with a raga or an Ang. Every row opens the source's own page, and its permission note says **owner to ask**.

The seed is idempotent and never overwrites owner edits (`mergeSeed`). Rows the owner edited, hid, reordered or deleted are never changed or brought back. A starter row whose link or name is already in the list is skipped. Untouched starter rows are refreshed when the starter list changes, and taken out when they leave it (only if untouched).

## Audio: link or official player only

No audio is downloaded, stored or proxied by our server or the app.

Every entry has `play`, decided on the server (`playOfRow` in `backend/kirtanlibrary.js`) and checked again by the app (`cleanPage`):

- `bar`: **Play** in our own player bar, the same player as Radio (`useListen`). The phone streams straight from the official direct https audio address. Library tracks: their own sikhlive.com link (the owner holds SikhLive.com's permission). A list row: its official `stream` address, or a direct audio file (`.mp3`, `.m4a`, `.aac`, `.ogg`, `.opus`, `.wav`) on a row set to `in-app player`, for a stream the owner has **written permission** to play.
- `official`: the button says **Opens official player** and opens the source's own page (`opens: official page`, or a link that is not a direct audio file). The app never claims in-app play for it.
- `none`: no https link. Counted in the dashboard only; the app never gets it.

Library tracks are in the Kirtan library whether or not the Library screen (`feat_library`) is on.
- Credit is on every row. Permissions are the owner's job: the `license` note says "owner to ask" until permission is in writing.
- Nothing autoplays or loops. Gurbani is not used as decoration, as game items or as looping affirmations.

## Karaoke

Our own recordings (ids of 16 letters) have the same badge and filter when `wordsync\<id>.json` is there: see KIRTAN-TIMING-ROUNDS.md, Karaoke for our own recordings.

A Library track whose kirtan line timings are graded **A or B** (and `deployable: yes`) shows a **Karaoke** badge. A **Karaoke only** filter (with its count) sits next to By raga and By ragi.

- The timings are the same files `scripts/kirtan-sync/deploy-kirtan.cjs` copies to `DATA_DIR/wordsync/<id>.json`. The server lists exactly the tracks `GET /api/library/track/:id/lines` serves: graded A or B, deployable, and not hidden in the dashboard. A badge never promises lines the app cannot show. Grade C files and list rows never get the badge.
- Tapping the badge plays the track (unless it is already playing) and opens the karaoke screen (`app/kirtan-karaoke.tsx`): the player card with the existing karaoke view (`src/library/KirtanLines.tsx`), which lights each line as it is sung. Play beside it still just plays or pauses.
- It works while the Library screen is off: `GET /api/library/track/:id/lines` is served while either `feat_library` or `feat_kirtan_library` is on (every other Library address still needs `feat_library`).
- Labels: Karaoke / ਕਰਾਓਕੇ / कराओके, in `LABELS` with the rest.
- Dashboard: **Kirtan library by raga** has the same badge (with the grade) and a Karaoke filter. Play shows the kirtan lines under the player bar.

## Play and Preview in the dashboard

The pages **Library (SikhLive)**, **Kirtan Pothi tracks**, **Kirtan library by raga** and **Amritvela (YouTube)** have a Play button and a Preview on every track row. They share the Radio page's player bar.

- Play opens the official player or link. Library tracks stream in the browser from their own link, and Amritvela uses YouTube's official embed. Nothing is downloaded, stored or proxied by our server.
- Preview shows the track as the app shows it, including the Karaoke note on tracks with grade A or B lines.
- On Kirtan Pothi tracks, Play and Preview are on attached tracks, suggestions waiting for review, title suggestions and search results.
- Green dot in the sidebar: Library (`feat_library`), Kirtan Pothi tracks (`feat_pothi`), Kirtan library by raga (`feat_kirtan_library`) and Amritvela (`feat_amritvela`).
- The Feature check rows for these switches list Play and Preview and the Karaoke badge among what should work.

## API

- `GET /api/kirtan-library?raga=&ragi=&source=&play=&q=&from=&karaoke=&offset=&limit=` returns 404 while the switch is off. Otherwise it returns `{ ragas: [31 × { id, n, en, pa, hi, start, end, count }], unknownRaga, karaoke, play: { bar, official, none }, sources: [{ name, count }], ragis: [{ name, gurmukhi, count, ragas }], total, offset, limit, portals, items }`, at most 100 entries a page. `portals` (the list rows, in the owner's order) comes with the first page (`offset` 0) only. Every entry has `play` (`bar` or `official`). `raga` is a raga id (`sri`, `majh`, … `jaijavanti`) or `unknown`. `source` is a source name exactly as in `sources`. `play` is `bar`, `official` or `none`. `from` is `list` or `library`. `karaoke=1` keeps only tracks with karaoke, and each such entry has `karaoke: 'A' | 'B'`. `q` matches every word against the title, ragi, album, source, Ang and the raga in any script or spelling.
- `GET /api/admin/kirtan-library` (signed in) returns the same counts and filters while the switch is off, entries with no link included (`play.none`), and every page carries `portals` with their rows. It adds each entry's row for Play and Preview, the live feeds left in the list, and how many ragas came from where.
- `GET /api/kirtan` returns the shown list rows (never a live feed). The Kirtan library list is **no longer in `/api/content`**, because it grows with the collection. `/api/content` must stay under 150 KB (`backend/test.js`). The Listen tab fetches `/api/kirtan` on each content version and keeps a copy on the phone, as the calendar does with `/api/events`.

## Still to check

- The Punjabi and Hindi words (`LABELS` in `backend/kirtanlibrary.js`) and the Hindi raga names: a native speaker should check them before the switch goes on.
- Owner permission from SGPC and SikhNet for each linked page (the permission note says "owner to ask").
- More SikhNet ragi pages: only the three read in full were added.

## Tests

`npm run test:kirtan-library` (`backend/kirtanlibrary.test.js`, `src/kirtanlibrary/logic.test.mjs`). It also checks how each entry plays (bar, official player, no link, never a false claim of in-app play), the Portals, the source filter, that Library tracks are in the app while the Library screen is off, and that their karaoke lines load then. It checks: the raga table against the Ang ranges; title matching, including what it refuses; the live-feed rule; entries and counts; filters; the switch; both endpoints; that the labels and raga table match the app's copy; and that nothing is downloaded or looped. It also checks the Karaoke badge, filter and count (grade A or B only, from the wordsync files, the same lines the app loads). `npm run test:admin-preview` and `npm run test:pothi` cover Play and Preview on the dashboard pages and the sidebar dots. `npm run test:listen-lists` covers the move of the live feed and the seed.

## Raag list (feat_kirtan_raag_list, off by default)

Most Library tracks have no attached Shabad and no raga in their title, so they sit under *Raga not known yet*. The raag list works out more of them, always from the Shabad's place in Sri Guru Granth Sahib (the Ang of its first line), never from the tune or the ragi.

- Run on the PC where the data is: `npm run raag:list -- --data <backend data folder> --kirtan <folder with sggs-lines.json and catalog.csv> --apply`. Code: `backend/kirtanraags.js`, `backend/scripts/raag-list.js`, tests `backend/kirtanraags.test.js`.
- Ways, most certain first: kirtan timings (grade A or B: high; C: medium), the Kirtan Pothi (high), a raga named in the title (high), the title holding a Shabad's whole first or Rahao line (high; part of it: medium), the title holding another whole line of 5 or more words (medium). Ties count only when every matching Shabad is in the same raga.
- Left out, never guessed: two ways that disagree (often a Shabad sung in another raag than its SGGS raag, "Raag Kalyan" on a Gauri Shabad), Shabads outside the 31 raag sections (Angs 1-13, 1353 on), lines too common to tell.
- The list `raag-list-<date>.csv` (track ids written as `t-<id>` so Excel keeps them) has a **Use** column: yes for high, no for medium. `--apply` writes `kirtan-raags.json` from the Use = yes rows; after editing the CSV, `--reviewed <file.csv>` writes it from your Use column (rows it cannot read are counted).
- The server reads `kirtan-raags.json` only while **feat_kirtan_raag_list** is on, and only for tracks the library cannot place itself (via `list`; the owner's raga, the Pothi Ang and the title stay first). The existing *By raga* view and *Raga not known yet* show the result: no new screen.
- Checked on 38,837 SikhNet kirtan titles against the Shabad OS SGGS text (cloud test only; the PC run uses BaniDB's text): where a title named a raga and its line also matched, 77 agreed and 4 differed, all 4 being Shabads sung in another raag. The Ang ranges give every Shabad its own raag section except Ang 1353, which is left out.

## Our own copies (feat_kirtan_local, on by default)

The owner downloaded kirtan MP3s of many ragis onto his PC (owner request, 20 Dec 2026: sort them by the library's ragis;
where we hold our own copy of a Shabad by a ragi, its outside link goes; every other link stays). With no
`kirtan-local.json` nothing changes.

- **Sort** on the PC where the data is. Dry run first (reads only, writes the plan):
  `npm run kirtan:sort -- --data <backend data folder> --scan L:\ --dest "L:\Gurbani App Data\audio-library\kirtan-by-ragi" --out <plan folder>`.
  Then, after the owner has looked at the plan: `npm run kirtan:sort -- --data <data> --dest <same folder> --apply <plan folder>\plan.csv`.
  Code: `backend/scripts/kirtan-sort.js`, `backend/kirtanlocal.js`; tests `backend/kirtanlocal.test.js`.
- **What it finds**: every `.mp3` and `.m4a` of 300 KB or more under `--scan`, except the app's work folders
  (`node_modules`, `.git`, `sing-kit`, `sing`, `raag-list`, `kirtan-sort`, `cleaned`, `amritvela`, `sehaj-paath…`, `tmp`,
  `cache`, the Recycle Bin), the kirtan batch's working copies (`kirtan\<track id>\audio.mp3`) and the output folder.
- **The ragi** is one of the Kirtan library's ragi names as the app shows them (dashboard names and merges included),
  never a new one, found in this order: the file is named by a Library track id (`audio-library\files\<id>.mp3`); the
  artist tag; the album artist tag; the three nearest folders; the file name; the title tag. Names meet as the dashboard's
  ragi names do (`nameKey`: Bhai, Sahib, Ji and Wale do not count; Singh/Sing, ee/i and the like are one). **Sure**: the
  whole name matches. **Likely**: the name without its bracket ("Bhai Balbir Singh" for "Balbir Singh (Hazoori Ragi …)"),
  only when one ragi has that short name: sorted, but it never takes a link away. A tag and a folder naming two different
  ragis, or no ragi at all, go to `review.csv` (with a *maybe* name where one library ragi is inside the text). Nothing is
  guessed.
- **The same Shabad by the same ragi** (sure ragi only): a file named by its Library track id, or with the same file name
  as a Library link, is the **same recording**: that entry plays our copy and keeps its raga, Ang and karaoke (swap).
  Otherwise one library entry of that ragi with the same title words (`titleKey`: the ragi's name, track numbers,
  "SikhLive.com" and words like Bhai, Ji, Kirtan, Shabad, Live do not count; two words at least) **leaves the list**, and
  our copy takes its place with its title, raga and Ang (replaces). Two or more entries with those words (two recordings):
  no link is taken away. A link goes to one copy only.
- **Duplicates**: files of the same size are compared by SHA-1; a second copy of the same file is skipped.
- **The plan** (`--out`): `plan.csv` (every file: Action sort, review, duplicate; Ragi, Level, How, Target, Swap,
  Replaces, LinkTitle), `review.csv`, `review-folders.csv` (review files by folder), `links.csv` (each link our copies take
  the place of) and `summary.txt` (counts, space needed and free).
- **Apply** copies the rows with Action = sort (a review row the owner gives a Ragi and sets to sort is copied too) into
  `<dest>\<ragi>\<file name>` (a second file of that name gets " (2)"), checks each copy's size, and writes
  `DATA_DIR/kirtan-local.json` (`{ format, root, items: [{ id, file, ragi, title, swap, replaces, bytes }] }`, the old one
  kept as `.bak`). Originals are never moved, changed or deleted. It stops before copying when the drive has too little
  space. A second run copies only what is new.
- **All the owner's recordings in one go** (28 Dec 2026, owner request): `npm run own:recordings -- --root L:\ --data <backend data folder>`
  says what it would do; with `--write` it writes `kirtan-local.json` (the old one kept as `.bak`). It copies nothing: the recordings play from where
  they are. What each folder and paath file is, name by name, is in `backend/scripts/own-recordings-rules.js`; add a line there for a new folder. It
  leaves out a ragi the owner deleted whole, a Shabad he deleted of another, second copies, downloads under 300 KB, talks and songs. It replaces a file
  made by `kirtan:sort`. Code `backend/scripts/own-recordings.js`, tests `backend/own-recordings.test.js`.
- **Paath and its parts** (`paath: [{ id, file, baniId, title, reciter }]` in the same file): they play on the bani's own page and in Paath audio, by
  reciter ("Part 1", "Part 2" fold together), never as a Shabad. No one has listened or timed them, so the text does not move along. Needs `feat_bani_audio_fix`.
- **Deleting**: Delete, Restore, Delete forever and Move to ragi in the dashboard work on our copies too (ids `local:<id>`), and a copy of a link he deleted is
  not shown. The app plays our copies from its own fixed address, whatever address the PC had when it answered (`steadyAddress`, `src/library/logic.ts`).
- **Server**: while the switch is on, `GET /api/kirtan-library` (and the dashboard's list) applies the file: swapped
  entries and our new entries play from `GET /api/kirtan-local/<id>` (only listed files inside `root`, byte ranges for
  seeking; 404 while off), with source **Our library**. Our new entries have ids `local:<id>`, sit under their ragi in By
  ragi, and take their raga from the entry they replace or from their own title.
- **App**: our copies come as a path on our own server (`/api/kirtan-local/<id>`); the app plays them from its own
  server address (`cleanPage(raw, API_URL)`), on a home network (http) or through the tunnel (https). Any other path is
  left out. Asked over https (the tunnel), the server sends the full https address instead, so an app built before this
  change still plays them.
- Both switches: the copies are read and served only while `feat_kirtan_library` and `feat_kirtan_local` are on. A copy
  whose Library track is no longer listed shows as a new entry. A Ragi changed by hand in the plan takes no link away.
- Off: `kirtan-local.json` is not read, the copies are not served, every link is back as it was.

## Our own katha, paath and simran in the dashboard

Kirtan library > **Our own katha, paath and simran** lists every recording of `kirtan-local.json` that is not kirtan (`more` and `paath`), by kind and
by person, with search, Play, Change names and Delete. Names are kept in `DATA_DIR/own-names.json` by recording id (`backend/ownnames.js`), so they
stay when the list is made again; the person and the series change on the whole series. Deleted ones go to Removed and can be restored there.
Tests: `backend/ownnames.test.js`.
