# Nitnem by named ragi and reciter: what was found and what was not

Made 24 December 2026. Two parts: official recordings online (added as pending Paath audio rows), and the owner's own
recordings under `L:\Gurmat` (private, listed per bani and reciter). No audio was downloaded, uploaded, copied or moved, and
no Gurbani text was typed or changed. No approval status was changed: every new online row is `pending`.

The Nitnem list of the app (`src/data/nitnem.ts`) has the seven banis Japji Sahib (2), Jaap Sahib (4), Tav-Prasad Savaiye
(6), Chaupai Sahib (9), Anand Sahib (10), Rehras Sahib (21) and Kirtan Sohila (23), and Ardas (24) as the eighth.

## 1. Online: official SikhNet Play recordings, by named reciter

How it was done. SikhNet Play's own catalogue (`src/data/seed/sikhnet_play_links.json`, read 13 Dec 2026) was searched for
whole readings of each bani (numbered parts, pauri-by-pauri series, katha and lessons left out). The reciters were chosen
for being well known and for having a whole recording of most of the Nitnem: Bhai Harbans Singh (Jagadhari), Bhai Jarnail
Singh (Damdami Taksal), Bhai Davinder Singh Sodhi (Ludhiana), Bhai Ram Singh Dhupia (Hazur Sahib), Bhai Gurbaj Singh,
Bhai Dalbir Singh (Hazoori Ragi), Bhai Harjinder Singh (Srinagar) and Chardikala Jatha. Then **every track page was
opened** (its HTML only, `scripts/nitnem-ragis-add.mjs`) and a row was made only when the page's own track record gave the
expected title and the expected reciter. 49 of 49 pages opened (HTTP 200) and matched. The audio file itself was never
requested.

Each row is the same shape as the earlier Paath audio rows: `baniId`, the title and reciter as the page names them,
language `pa`, the track page as `url`, credit "SikhNet Play", `permission: pending`, and a `permissionNote` saying the
page was opened on 2026-12-24 and not listened to. They are in `src/data/seed/bani_audio.json` (ids `pa-nitnem-...`).
They do not show in the app until the owner has the permission and presses Approve in the dashboard (Paath audio). The
app shows each approved row with the reciter's name and "SikhNet Play", and opens it in its viewer, as for every Paath
audio row. Rows carry no `stream` address: the page lists the player addresses of several tracks, so the one that belongs
to this track could not be told apart without guessing; the dashboard's Play opens the official page.

Added (43 rows, all pending). "Whole" below means one track that is the whole bani; nobody has listened to check.

| Bani | Reciters added (length on the page) |
|---|---|
| Japji Sahib (2) | Bhai Harbans Singh Jagadhari 23:56; Bhai Jarnail Singh (Damdami Taksal) 16:26; Bhai Davinder Singh Sodhi 25:54; Bhai Ram Singh Dhupia 16:32; Bhai Gurbaj Singh 22:50; Bhai Dalbir Singh (Hazoori Ragi) 24:01; Bhai Harjinder Singh (Srinagar) 25:18. Chardikala Jatha was already in the list. |
| Jaap Sahib (4) | Bhai Harbans Singh 22:33; Bhai Jarnail Singh 16:30; Bhai Davinder Singh Sodhi 29:25; Bhai Ram Singh Dhupia 17:13; Bhai Gurbaj Singh 25:06; Bhai Dalbir Singh 20:44; Chardikala Jatha 18:31. |
| Chaupai Sahib (9) | Bhai Jarnail Singh 5:17; Bhai Davinder Singh Sodhi 6:38; Bhai Ram Singh Dhupia 9:04; Bhai Gurbaj Singh 5:56; Bhai Dalbir Singh 5:25; Bhai Harjinder Singh (Srinagar, "Benti Chaupai") 9:57; Chardikala Jatha ("Benti Chaupai") 7:18. |
| Anand Sahib (10) | Bhai Harbans Singh 14:01; Bhai Jarnail Singh 13:11; Bhai Davinder Singh Sodhi 21:19; Bhai Ram Singh Dhupia 13:56; Bhai Gurbaj Singh 25:21; Bhai Dalbir Singh 15:25; Chardikala Jatha 14:03. |
| Rehras Sahib (21) | Bhai Harbans Singh 29:37; Bhai Jarnail Singh 24:05; Bhai Davinder Singh Sodhi 26:44; Bhai Ram Singh Dhupia 28:23; Bhai Gurbaj Singh 24:54; Bhai Dalbir Singh 18:55; Bhai Harjinder Singh (Srinagar) 21:36. Bibi Jaskiran Kaur was already in the list. |
| Kirtan Sohila (23) | Bhai Jarnail Singh 5:23; Bhai Davinder Singh Sodhi 5:40 ("Sohila"); Bhai Gurbaj Singh 6:34 ("Sohila Sahib"); Bhai Dalbir Singh 5:12 ("Sohila"). Bibi Jaskiran Kaur was already in the list. |
| Ardas (24) | Bhai Surinder Singh Jodhpuri 3:09; Bhai Ranjeet Singh Chandan 6:00; Bhai Dharam Singh Zakhmi 4:35; Bhai Sadhu Singh (Dehradun) 6:17. Bhai Ram Singh Dhupia was already in the list. The pages do not say which words of the Ardas each one reads: listen once before approving. |

Each row's exact page address is in the seed (`url`), for example `play.sikhnet.com/track/japji-sahib-7`.

### Found, but not added: Tav-Prasad Savaiye (6)

`src/paath/audio.test.mjs` says "Tav-Prasad Savaiye has no seeded recording, so none is borrowed from another bani". That
test was left exactly as it is, so no row for bani 6 is in the seed (`scripts/nitnem-ragis-add.mjs` checks these pages but
never writes them). Six official track pages were opened and matched on 24 Dec 2026, ready to add in the dashboard once
the owner decides the test may change or adds them by hand:

| Reciter | Page | Length |
|---|---|---|
| Bhai Harbans Singh (Jagadhari) | play.sikhnet.com/track/tav-prasad-savaiye-4 | 3:47 |
| Bhai Davinder Singh Sodhi (Ludhiana) | play.sikhnet.com/track/tav-prasad-sawaiye-6 | 6:04 |
| Bhai Ram Singh Dhupia (Hazur Sahib) | play.sikhnet.com/track/tav-prasad-sawaiye-2 | 3:29 |
| Bhai Gurbaj Singh | play.sikhnet.com/track/tav-prasad-savayie-full-path | 6:06 |
| Bhai Dalbir Singh (Hazoori Ragi) | play.sikhnet.com/track/tav-prasad-sawaiye-5 | 4:49 |
| Chardikala Jatha | play.sikhnet.com/track/tav-prasad-savaiye | 4:03 |

Two more, opened 26 Dec 2026: Bhai Manpreet Singh Kanpuri, play.sikhnet.com/track/tav-parasad-savaiye (3:37); Bhai Surinder Singh
Jodhpuri, play.sikhnet.com/track/tav-prasaad-sawaye (3:22). In the catalogue only, page not opened: Parminder Singh (Australia),
play.sikhnet.com/track/tva-prasad-savaiye-1 (3:58).

### Added 26 Dec 2026 (10 rows, all pending)

Each page was opened and its title, reciter and length read. Nobody has listened.

| Reciter | Added | Still missing from his set |
|---|---|---|
| Bhai Manpreet Singh Kanpuri | Japji 19:12, Jaap 16:41, Chaupai 4:33, Anand 15:03 | Tav-Prasad (found, see above); no Rehras or Sohila found |
| Bhai Surinder Singh Jodhpuri | Benti Chaupai 3:50, Anand 14:27, Rehiraas 29:22 | Japji stands with Shabad Hazare in one track (jap-ji-sahib-shabad-hazarey, 31:56), so it fits no single bani; Tav-Prasad (found, above); no Jaap or Sohila found |
| Bhai Harbans Singh (Jagadhari) | Chaupai Pathshahi 3:38, a second Rehras 18:26 | **Kirtan Sohila: nothing official found** (SikhNet, SikhLive, search) |
| Bhai Ram Singh Dhupia (Hazur Sahib) | Kirtan Sohela 6:37 (the earlier pass missed this spelling) | |

**Looked for and not found on an official page** (SikhNet Play's catalogue and pages, SikhLive.com's Paath page, web search in English and Punjabi):

- Bhai Ravinder Singh: Jaap Sahib and Tav-Prasad Savaiye. His "Jaap" is a simran (docs/RAGI-VARIANTS.md).
- Bhai Nirmal Singh: a full Nitnem. SikhNet has only a 3-minute Anand Sahib, a Sodar and Sukhmani Sahib in two parts.
- Bhai Harjinder Singh (Srinagar): Jaap, Tav-Prasad, a whole Anand Sahib (SikhNet's is 3:26) and Sohila. Japji, Benti Chaupai and Rehras are in the list.
- Bhai Joginder Singh Riar: SikhNet has 59 tracks of his and no Nitnem. **He has his own YouTube channel**
  (youtube.com/channel/UCfeMbb-7jAZnuriKyja6LOw, opened: "This Channel Owner - Bhai Joginder Singh Riar"), whose description names a Jap Sahib
  and a Rehras Sahib path. The search also gave his label's videos (Jap Mann Record), for example Rehras Sahib watch?v=AGNiAMZyUbA and Japji Sahib
  watch?v=CQGpFyxUwhg. YouTube turned our reader away, so no video's title, length or channel could be checked and none is in the
  seed. Also, the seed test wants the bani's name in the link, which a YouTube link never has: add these in the dashboard after a look.

### Not found, or not added

- **Other reciters on SikhNet** with a whole Nitnem set that were not added to keep the list short: Bhai Gagandeep Singh
  (Sri Ganganagar), Bhai Ranjeet Singh Chandan (Japji to Sohila; only his Ardas was added), Bhai Sarabjeet Singh Nirmale,
  Bhai Manpreet Singh Kanpuri, Bhai Sadhu Singh (Dehradun; only his Ardas was added), Giani Thakur Singh, Damdami Taksal (as a body), Dashmesh Kirtani Jatha, Bhai
  Rajinderpal Singh Raju, Bhai Sukhwinder Singh Dadehar. They are in the catalogue and can be added the same way.
- **Not "best known ragis" in the sense of kirtan**: the Nitnem is read, not sung, so these are paathis and reciters.
  Sung Nitnem (for example Bhai Harjinder Singh Srinagar's Rehras Sahib) is in the list only where the page names it a
  plain reading. Anand Sahib sung by ragis in raag Ramkali (Bhai Avtar Singh and Gurcharan Singh, Bhai Gurmeet Singh Shant
  and others) exists on SikhNet; it was left out because one row should be one reading.
- **No Kirtan Sohila or Ardas** by Bhai Harbans Singh Jagadhari, and no Kirtan Sohila by Chardikala Jatha, was found in the catalogue.
- **The Ardas rows** are the whole-prayer pages found by title ("Ardaas"); SikhNet does not say on the page which version
  of the prayer is recited.
- **Other official sites** (Amritvela Trust, SGPC, Hazur Sahib, Akal Takht, a reciter's own channel) were not searched
  page by page in this pass. The Paath links list already holds SikhNet collections and SikhLive.com paath pages.
- **Licensing**: every row is a link to the official page, credited. SikhNet's permission to link and play has not been
  asked; that is the owner's step before pressing Approve.

## 2. The owner's own recordings under `L:\Gurmat`: per bani and reciter, private

Built into the existing private local library (`docs/LOCAL-LIBRARY.md`, switch `feat_local_library`, on), using
`scripts/scan-gurmat.mjs`. Nothing is copied or moved: the files are read where they are (their tags only), and played from
there by the owner's server to the signed-in owner only.

What changed:

- `scripts/scan-gurmat.mjs` now also writes a `paath` list into `local-library.json`: the files the kirtan list leaves out
  that name a bani (`backend/baniaudio.js`, the same title rules the Paath audio screen uses) and are not katha, vichar,
  vyakhya, steek, mahatam, lectures, simran, ringtones, courses, or a folder cut into "N PART" (a bani explained pauri by
  pauri). The reciter comes from the tags, the file name, the folders, a name inside a longer folder name, or a
  "... Jatha". Two different names, or none, give "Reciter not identified". Two different spellings are never joined.
- `backend/locallibrary.js` reads that list and `GET /api/admin/local-library/paath` answers the owner (admin token only,
  `no-store`, no folder or disk path) with `{ total, unknown, banis: [{ baniId, name, count, reciters: [{ name, count,
  items }] }] }`: the Nitnem banis in their daily order first, then the others; reciters by name, the unsure ones last.
  The audio route is the existing one (byte ranges, only inside the folder). Off with the switch.
- App: Settings > Owner > My private library has two choices, "Kirtan by ragi" and "Nitnem and paath by bani". Under the
  second, tap a bani, then a reciter, then a recording to play it (the reciter's others follow).

Run it again whenever files change (it only reads `L:\Gurmat`; DATA_DIR gets `local-library.json`):

```
node scripts/scan-gurmat.mjs L:\Gurmat <DATA_DIR> --doc docs/gurmat-ragi-list.md
```

This pass ran the scan read-only (no file written) against `L:\Gurmat` (2,188 audio files found) with the live Kirtan
library's ragi names read from `live-data`, to count what is there. **`local-library.json` was not written to any data
folder** (backend/data and live-data were not touched), so the owner must run the command above once for the app to
show the Nitnem tab.

### What the scan found: 62 files, 18 banis

| Bani | Files | Reciters (files) |
|---|---:|---|
| Japji Sahib | 7 | Bhai Guriqbal Singh Ji 1; Bhai Harbans Singh 1; Bhai Niranjan Singh Jee Jawaddi Kalan Valeh 1; Giani Thakur Singh Ji 1; Sant Niranjan Singh 1; not identified 2 |
| Jaap Sahib | 3 | Bhai Harbans Singh 1; Giani Thakur Singh Ji 1; not identified 1 |
| Tav-Prasad Savaiye | 3 | Bhai Harbans Singh 1; Bhai Harbans Singh Ji Jagadri 1; Giani Thakur Singh Ji 1 |
| Chaupai Sahib | 6 | Giani Thakur Singh Ji 2; Bha Harbans Singh 1; Bhai Jasvinder Singh 1; not identified 2 |
| Anand Sahib | 4 | Bhai Guriqbal Singh Ji 1; Bhai Harbans Singh 1; Giani Thakur Singh Ji 1; not identified 1 |
| Rehras Sahib | 3 | Bhai Niranjan Singh Jee Jawaddi Kalan Valeh 1; Giani Thakur Singh Ji 1; Sant Niranjan Singh 1 |
| Kirtan Sohila | 2 | Giani Thakur Singh Ji 2 |
| Ardas | 5 | Bhai Tarlochan Singh Ragi 1; not identified 4 |
| Sukhmani Sahib | 6 | Bhai Jarnail Singh 2; Bhai Guriqbal Singh Ji 1; Bhai Niranjan Singh Jee Jawaddi Kalan Valeh 1; not identified 2 |
| Asa di Vaar | 11 | Bhai Nirmal Singh 3; Bhai Niranjan Singh Jee Jawaddi Kalan Valeh 2; Bhai Jarnail Singh 1; Bhai Ravinder Singh 1; Bhai Satnam Singh 1; Surinder Singh JodhPuri 1; not identified 2 |
| Others (one to three files each) | 12 | Shabad Hazare Patshahi 10 (2), Savaiye Deenan ki (2), Phunhe (1), Chaubole (2), Akal Ustat (1), Salok Mahalla 9 (3), Salok Sheikh Farid (1); mostly Giani Thakur Singh Ji and Bhai Jarnail Singh |

Not found in the folder: no recording named for Bhai Davinder Singh Sodhi, Bhai Ram Singh Dhupia, Bhai Gurbaj Singh, Bhai
Dalbir Singh or Chardikala Jatha (the reciters of part 1), and no reciter name at all for 16 of the 62 files.

Things the owner should check:

- **Left out as probably katha**: folders cut into parts (for example the 81-part Japji Sahib, the 24-part Jaap Sahib, the
  33-part Asa di Vaar and the 12-part Anand Sahib under `Sisganj Audio\B GGGGGG`), and files named "Mahatam", "Vyakhya"
  or by Giani Thakur Singh's katha sets. If any of those is really a reading, tell the scan (the rule is
  `SERIES_FOLDER` / `NOT_PAATH_NAME` in `scripts/scan-gurmat.mjs`).
- **Names that may be the same person**, kept apart on purpose: Bhai Harbans Singh / Bha Harbans Singh / Bhai Harbans
  Singh Ji Jagadri; Sant Niranjan Singh / Bhai Niranjan Singh Jee Jawaddi Kalan Valeh; Bhai Jarnail Singh. Merge them
  in the dashboard (Merge ragi names), then run the scan again.
- **"Giani Thakur Singh Ji" files** are named "16minutes Z600" and similar. They are listed as readings, but they came
  from the same set as his katha, so listen to confirm.
- **Not identified** files have no name in the tags, the file name or the folders (for example `Jap Ji Sahib.mp3`, a
  title tag cut to "JAPUJI SAHIB (BH.JARNAIL SING"). They are listed under "Reciter not identified" last in each bani.

## Tests

`backend/locallibrary.test.js` (the Nitnem list, its order, no disk path, the owner-only route, the audio, the switch),
`scripts/scan-gurmat.test.mjs` (which files, the bani, katha and series left out, the reciter, written beside the kirtan
list, the server accepts every row, audio unchanged), `src/locallibrary/logic.test.mjs` (the app checks the list) and
`src/paath/audio.test.mjs` (every seed row's title and link name its bani; bani 6 stays empty). No test was changed,
skipped, deleted or loosened; new cases were added.
