# Official links: SikhNet Play and SikhLive.com

The owner asked that two official sites be covered: **SikhNet Play** (https://play.sikhnet.com/browse) and
**SikhLive.com** (https://sikhlive.com/Kirtan1.html and every main menu section). Each is covered as **deep links to the
source's own pages**, with credit, placed where a listener looks for it. Nothing else is taken from either site.

## The rule: link, credit, never host

- Every row opens the source's own page. The app's button says **Opens official site**; the dashboard's Play says
  *Play (official player, new tab)*.
- No track list, audio, video, text or picture is copied, downloaded, stored or proxied. Videos are links to the
  official page only.
- A row may carry an official **https stream address** (`stream`) that the source's own page publishes (with
  `streamFrom`: where and when). Such a row plays in the app's player bar. **None of the starter rows has one**: neither
  site publishes a direct stream for these pages.
- Every row shows its credit (SikhNet (play.sikhnet.com), SikhLive.com, or Sikh-History.com, linked from the SikhLive.com
  History menu), and each list ends with a credit line: "We are not affiliated with them."
- The `license` field says **owner to ask** on every row until the owner has written permission.
- robots.txt: play.sikhnet.com allows everything (`Disallow:` empty); sikhlive.com has none (its address answers with the
  site's not-found page). Each section page was read once on 2026-11-26 to note the names and addresses of its sub-pages;
  no sub-page and no track list was crawled.

## Where each part goes (final placement)

**Since the media folders job, each part is its own folder with its own list and switch: see `docs/MEDIA-FOLDERS.md`.**
Videos and more (`media_links`) was split into Videos (`videos_links`), Speeches (`speeches_links`) and Dhadi Vaar and
SikhSong (`dhadi_links`); Sikh history moved from the Gurus screen to its own History folder (`feat_history`); every
ragi, jatha and orator of the official artist indexes became a browse entry.

| Dashboard list | Rows | Where in the app | Switch |
|---|---|---|---|
| Kirtan library: official links (`kirtan_links`) | 1250 | Kirtan library, under **Official collections** (sections Listen, Simran, Browse by artist) | `feat_sources` (and the Kirtan library's own `feat_kirtan_library`) |
| Katha: official links (`katha_links`) | 84 (1 in needs review) | **Katha** in More (sections Katha, Browse by orator, Kirtan with katha) | `feat_katha` (off) |
| Videos: official links (`videos_links`) | 23 | **Videos** in More | `feat_videos` (off) |
| Speeches: official links (`speeches_links`) | 22 | **Speeches** in More | `feat_speeches` (off) |
| Dhadi Vaar and SikhSong: official links (`dhadi_links`) | 401 | **Dhadi Vaar and SikhSong** in More (two sections) | `feat_dhadi` (off) |
| Paath: official links (`paath_links`) | 113 | The existing Paath audio screen, under **Official paath pages** | `feat_sources` (and `feat_paath_audio`) |
| Sikh History: official links (`history_links`) | 123 | **Sikh History** on Home and in More, built on the existing Gurus history (seven sections, docs/SIKH-HISTORY.md) | `feat_history` (on) |

The Kirtan library list holds kirtan only. Katha, its orators and kirtan with katha are in Katha; paath in the existing
Paath folder; History opens the existing Gurus timeline for the Gurus. No second Paath, Gurus or history folder was made.
The tables below describe the first 727 links as found on 2026-11-26.

**Amritvela Trust recordings** (`amritvela_links`, added 2 Dec 2026) is an eighth list with its own rules (single recordings, its own licence note and sites), shown on the Amritvela Trust screen. See docs/AMRITVELA.md.

**Meditative Gurbani** (`meditative_links`, 119 rows, 29 Dec 2026; `feat_meditative`, on): `app/meditative.tsx`. The Sub-section of a row is its folder. The starter rows are of the YouTube channel
Meditative Mind and play in YouTube's own player inside the app, always in sight; its sound alone is never taken. 49 rows are the owner's own recordings,
chosen by name (folders ending in "sound only"): address and stream are `https://<this app>/api/kirtan-local/<id>`. The server sends such a row only while `kirtan-local.json` names it and he has not deleted it.

## What was found, and how many links (checked 2026-11-26)

**SikhNet Play** (32 links): all 31 collections on the Browse page and the **Artists Directory**
(`/browse/artist-directory`).

| Group | Collections | List |
|---|---|---|
| Listen | Kirtan Fi, Your 2025 Replay, Gurbani Jukebox, Live Recordings, Surprise Me - Gurbani Keertan Collection, Harmandir Sahib, Shabad Gurbani Keertan Studio Recordings, Top Gurbani Charts, Khalsa Sajna Diwas (Vaisakhi), 400 Prakash Purab - Guru Teg Bahadur Ji, O Guru, Save us!, Morning / Wakeup, Sleep, Classical / Raag, Western / Non-Traditional, Yesteryear Classics, Mainstream, In honor of, Energetic/Up Beat, Devotional, Relaxation, Instrumental (22) | Kirtan library |
| Simran | Simran, Sadhana Chants (2) | Kirtan library |
| Katha | Katha, English Katha, Podcasts, Audio Books (4) | Katha |
| Paath | Gurbani Paath, Banis, Artist Nitnem (3) | Paath |
| Artists | Artists Directory (1) | Kirtan library, Browse by artist |

The Browse page has no single "Kirtan and shabad" or "Nitnem and banis" collection; the nearest are *Shabad Gurbani
Keertan Studio Recordings* and *Banis* / *Artist Nitnem*, listed above.

**SikhLive.com** (573 links, plus 122 topic links of its History menu). Main menu: Home, Katha, Kirtan, Videos, Speeches,
Dhadi Vaara, SikhSong, Paath, History, Contact. Each section's own page is a row, and its sub-sections are listed by name:

| Section | Links | What is listed |
|---|---|---|
| Kirtan | 18 | The Kirtan page, the artist index A to Z (the 16 letters with a page: A B C D G H I J K L M N P R S T; the other letters lead to an empty page), Single Tracks & All Albums |
| Katha | 27 | The Katha page, the katha artist index A to Z (10 letters with a page: B C D G H J K L P S), 12 katha vachaks (each linking an album page) and SikhNet's 4 katha collections |
| Kirtan with katha | 8 | The artists the Katha page marks "Kirtan with katha": Baba Baljit Singh Khalsa, Baba Hardev Singh Ji (Lulo Wale), Chamanjit Singh Lal, Davinder Singh Sodhi, Bhai Guriqbal Singh Ji, Harbans Singh (Jagadhari Wale), Jasbir Singh Khalsa (Khanne Wale), Professor Zorawar Singh Jee |
| Videos | 23 | The Videos page, The Golden Temple (short, full), Watch Katha Videos, katha video series of Sant Singh Ji Maskeen (14) and Bhai Pinderpal Singh Ji (3), Sikh song videos (2) |
| Speeches | 22 | The Speeches page, audio speeches (Dharam Yudh Morcha vol 1 to 5), video speeches (Sant Jarnail Singh Ji, Shaheed Jaswant Singh Khalra, other speakers) and human rights interviews |
| Dhadi Vaar | 320 | The Dhadi Vaaran page and every vaar page, grouped by its 26 dhadi jathas and kavishars |
| SikhSong | 50 | The SikhSong page, Single Tracks, Remix Albums, and the 47 names of its artist list A to Z (each linking that artist's page) |
| Paath | 108 | The Paath page and every paath page, grouped by its 23 readers. The page has no "Sikh life" part |
| History | 1 + 122 | The History menu page, and the topics it links: Sikh Gurus History (11), the Bhakti movement and the Bhagats (Bhakti Movement, Saint Jaidev, Baba Sheikh Farid, Bhagat Namdev, Bhagat Kabir, Bhagat Ravidass: 6), chronology of events parts 1 to 3 (49), Great Sikh Warriors (12), Early Gursikhs (33), Martyrs (11) |
| Live Audio Channels | 0 new | See below |

Totals: **727 links**, 605 shown in the app (with the switches on), 122 waiting in needs review.

## Live channels and Radio

SikhLive.com's home page has a Radio box: "1 - Live Audio Channels" goes to SikhNet radio (http://www.sikhnet.com/radio)
and "3-Golden Temple Live" to SGPC's 16 kbps live kirtan page (http://sgpc.net/live-kirtan-sri-harmandir-sahib-16-kbps/,
which now answers 404). SikhLive.com has no stream of its own. Both are already Radio stations: the SikhNet channels and
the SGPC Sri Harmandir Sahib live kirtan rows (24, 48 and 128 kbps), which play in the app from SGPC's own published
stream with Radio on (`docs/RADIO.md`). No station was added, so nothing is listed twice.

## Link check

Every link was checked once on 2026-11-26 with `backend/linkcheck.js` (one request per link, headers only, three at a time
with a pause). SikhNet Play and SikhLive.com: all 605 answered (HTTP 200 or 206). **Sikh-History.com refuses automated
requests** (HTTP 403 from its Cloudflare check, for curl and for WebFetch alike), so its 122 topic links could not be
confirmed: they are in the list with status **needs review** and `checked` saying why. Open a few in a browser, then set them
to shown (filter Status: needs review in History: official links). A row whose link fails later is set to needs review,
never deleted.

## Dashboard

Five lists in the Content menu, each with its own Section and Status filters, search, and on every row **Play** (the
official page in a new tab, or the stream in the player bar), Preview, **Check link**, Edit and Delete. The actions stay on
the first screen at 1365 px and on a phone (`backend/adminplayvisible.browser.test.mjs`). The Feature check page has rows
for `feat_katha` and `feat_videos`.

`npm run seed:links` adds the starter rows to a server that already ran (a new server copies them on first start). It never
changes a row the owner edited and never brings back one the owner deleted.

## API

`GET /api/links/:list` (`kirtan_links`, `katha_links`, `videos_links`, `speeches_links`, `dhadi_links`, `paath_links`,
`history_links`) answers
`{ version, list, sections, items }` with the shown rows only (no status, licence or check fields), and 404 while the
list's switch is off. The lists are not in `/api/content`. The app keeps the last answer on the phone and, before the first
one, uses the bundled starter list (shown rows only).

## Files

`backend/officiallinks.js` (fields, rules, public view), `backend/scripts/seed-links.js`, `src/data/seed/*_links.json`,
`src/officiallinks/` (logic, hooks, the `OfficialLinks` list), `app/katha.tsx`, `app/videos.tsx`; small additions in
`app/kirtan-library.tsx`, `app/paath/index.tsx`, `app/gurus.tsx` and `app/(tabs)/more.tsx`.
Tests: `npm run test:official-links`.
