# Media folders: one folder each, its own list, switch, Check link and Play

The owner asked for the media parts of the app to be **separate folders**, each with its own dashboard list, Check link,
and Play or Open visible without scrolling. This builds on the official SikhNet Play and SikhLive.com links
(`docs/OFFICIAL-LINKS.md`): the rows, links, credits and switches made there are kept. Rows were **moved, not copied**.

## The folders (checked 2026-11-26)

| # | Folder (in More) | Dashboard list | Links | Shown | Sections | Switch |
|---|---|---|---|---|---|---|
| 1 | **Kirtan library** (Official collections) | Kirtan library: official links (`kirtan_links`) | 1250 | 1250 | Listen 23, Simran 2, Browse by artist 1225 | `feat_sources` (and `feat_kirtan_library`) |
| 2 | **Katha** | Katha: official links (`katha_links`) | 83 | 83 | Katha 5, Browse by orator 70, Kirtan with katha 8 | `feat_katha` |
| 3 | **Videos** | Videos: official links (`videos_links`) | 48 | 42 | Videos 48 (YouTube; the 6 turban videos wait for approval) | `feat_videos` |
| 4 | **Speeches** | Speeches: official links (`speeches_links`) | 19 | 19 | Speeches 19 (5 audio pages of SikhLive.com, 14 YouTube videos) | `feat_speeches` (new) |
| 5 | **Dhadi Vaar and SikhSong** | Dhadi Vaar and SikhSong: official links (`dhadi_links`) | 401 | 401 | Dhadi Vaar 351, SikhSong 50 | `feat_dhadi` (new) |
| 6 | **Paath** (Paath audio, Official paath pages) | Paath: official links (`paath_links`) | 113 | 113 | Paath 113 | `feat_sources` (and `feat_paath_audio`) |
| 7 | **Sikh History** | Sikh History: official links (`history_links`) | 123 | 123 | The 10 Guru Sahib 12, Gurus family and early Sikhs 10, Early Gursikhs 23, Chronology 37, Bhakti movement and Bhagats 6, Sikh life 12, Warriors and martyrs 23 | `feat_history` (on) |
| | **Total** | 7 lists | **2015** | **2015** | | Katha, Videos and Sikh History on by default (`MVP_ON`), the others off |

The 122 History topics are on Sikh-History.com, which answers 403 to every automated check. They are shown because the
live SikhLive.com History menu links each of them (checked 2026-11-26). See docs/SIKH-HISTORY.md for the sections and
why the owner saw only the 10 Gurus before.

## What moved

- **Videos and more** (`media_links`, one screen with four sections) was **split**: Videos 23 to `videos_links`, Speeches 22
  to `speeches_links`, Dhadi Vaar 320 and SikhSong 50 to `dhadi_links`. Same ids, same fields; 415 in, 415 out.
  On 29 December 2026 the 23 Videos rows and 17 of the 22 Speeches rows were taken out, because nothing plays on them any
  more, and YouTube videos came in their place (docs/links-still-not-opening.md, `backend/deadlinks.js`).
  `feat_videos` now switches Videos only; Speeches and Dhadi Vaar and SikhSong have their own switches.
- **Sikh history** left the Gurus screen for its own **History** folder. History is built from the existing Sikh Gurus
  history: its first card opens the Gurus timeline already in the app (no second Gurus history was made), and the Gurus
  screen links to History. The single "History" section became six sections; the twelve chronology topics about Sikh
  life (the Gurmukhi script, Amritsar, the Golden Temple, the Adi Granth, the Akal Takht, Diwali, the prohibition of
  tobacco, the Khalsa, the affirmation of Sikh values, the Nirankari, Namdhari and Singh Sabha movements) form **Sikh life
  and times**. The switch moved from `feat_sources` to `feat_history`.
- **Katha**: the 12 katha vachaks and the 10 letter pages of the katha artist index moved from Katha to **Browse by orator**.
- **Paath**: the SikhLive.com Paath page was read again: all its 113 paath pages were already listed and it has no "Sikh
  life" part (the Sikh life topics are in History, above). SikhNet Play's two paath artists (Akhand Path, Nitnem Banis) were added.

## Every ragi, jatha and orator as a browse entry (new: 1288 links)

One row per artist, linking **that artist's own page** on the official site, with credit. No album or track list was copied.

- **SikhLive.com kirtan artist index** (the 16 letter pages A to Z): **54 ragis and jathas**, in the Kirtan library under
  Browse by artist, group *SikhLive.com ragis and jathas*. The site has no single page per artist: the row opens the
  artist's first album page on SikhLive.com, as the earlier katha vachak and SikhSong artist rows do. The artists the
  index marks "Kirtan with katha" (and Harbans Singh, Jagadhari Wale, and Professor Zorawar Singh, who are listed there)
  stay in Katha, Kirtan with katha, once. "Other ... artist: Not available" blocks have no artist and are not rows.
- **SikhLive.com katha artist index** (the 10 letter pages): every orator was already a row (12 katha vachaks, 8 Kirtan
  with katha); Sant Jarnail Singh Ji Bhindranwale's only link there is the Dharam Yudh Morcha speech, already in Speeches.
  Nothing was added twice.
- **SikhNet Play Artists Directory** (`/browse/artist-directory`, 1234 artists, each `/artist/<name>`), placed by the
  words in the artist's name:
  - **Kirtan library**, Browse by artist, grouped *SikhNet Play artists: A* to *Z* (and *0-9*): **1153**.
  - **Katha**, Browse by orator, *SikhNet Play orators*: **48** (names with Giani, Gyani, Katha or Kathavachak, Sant Singh
    Maskeen, Pinderpal Singh, and Sant Jarnail Singh and Sant Baba Gurbachan Singh Bhindranwale, Baba Ranjit Singh
    Dhadrianwale and the Manji Sahib Kathavachaks).
  - **Dhadi Vaar and SikhSong**, Dhadi Vaar, *SikhNet Play dhadi jathas and kavishars*: **31** (names starting Dhadi or Kavishar).
  - **Paath**, *SikhNet Play readers*: **2** (Akhand Path, Nitnem Banis).
  The directory does not say whether an artist sings kirtan or gives katha, so the place comes from the name. A granthi
  should look through Browse by artist and move an orator to Katha (add the row in Katha: official links, then delete
  it in the Kirtan library list); the dashboard search finds any name.
- Six SikhNet names were made distinct: five ragis who also have a SikhLive.com page (Baljit Kaur Khalsa, Gurmat Gian
  Group, Hans Raj Hans, Jagjit Singh, Sarabjit Singh) are named "... (SikhNet Play)", and the artist Kirtan Fi is "Kirtan
  Fi (artist page)" beside the collection of the same name.
- Each index page was read once on 2026-11-26 to note the artist names and addresses; no artist page and no track list was
  crawled. Every new link answered one headers-only check that day (1234 HTTP 200 from SikhNet Play, 54 HTTP 206 from
  SikhLive.com), three at a time with a pause (`backend/linkcheck.js`).
- Track-level lists (an artist's albums and tracks) wait for the owner's written permission. Nothing is downloaded, stored
  or proxied; the license field says **owner to ask** on every row.

## In the app

More has one card per folder, each shown only while its switch is on: Katha, Videos, Speeches, Dhadi Vaar and SikhSong,
History (the Kirtan library and Paath audio cards were already there). Each folder screen (`src/officiallinks/LinksFolder.tsx`)
opens on its list: section tabs, a search box, then the rows, each with **Opens official site** on the row itself, so it is
on the first screen. Long groups show their first 8 rows and Show all.

## Dashboard

Seven lists in the Content menu, one per folder, each with Section and Status filters and, on every row, **Play** (the
official page in a new tab), Preview, **Check link**, Edit and Delete, kept on screen at 1365 px and on a phone
(`backend/adminplayvisible.browser.test.mjs` checks all seven). The Feature check page has a row for each folder switch.

## A server that already ran

At start the server moves what it stored before (`backend/linksmove.js`): `media_links.json` is sorted into
`videos_links.json`, `speeches_links.json` and `dhadi_links.json` with the owner's edits and hidden rows as they were,
and its seed record moves with them; the old file is kept as `media_links.moved.json`. A stored row whose section the
list no longer has (the old single "History" section) takes the starter row's new section, or the first one. Then run
`npm run seed:links` to add the new artist rows and move the untouched Katha orator rows to Browse by orator; rows the
owner edited or deleted are left as they are.

## API

`GET /api/links/:list` for `kirtan_links`, `katha_links`, `videos_links`, `speeches_links`, `dhadi_links`, `paath_links`
and `history_links`: shown rows only, 404 while the folder's switch is off. `media_links` is gone (404).

## Files

`backend/officiallinks.js` (the seven lists, MOVED, splitMoved, placeRows), `backend/linksmove.js`,
`backend/scripts/seed-links.js`, `src/data/seed/{kirtan,katha,videos,speeches,dhadi,paath,history}_links.json`,
`src/officiallinks/LinksFolder.tsx`, `app/{katha,videos,speeches,dhadi,history}.tsx`, `app/gurus.tsx`, `app/(tabs)/more.tsx`.
Tests: `npm run test:official-links`.
