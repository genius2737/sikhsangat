# Sikh History: one folder

The owner opened Sikh history in the app and saw only the 10 Gurus. The early Gursikhs, chronology, Bhakti movement,
Bhagats and Sikh life topics added by the media-folders and sikhnet-sikhlive-sources work were in the code but could not
be seen. This page says where everything lives now, why it was hidden, and what the folder holds.

## Audit: why the owner saw only the 10 Gurus

| Item | Where it lived | Why the owner did not see it |
|---|---|---|
| The 10 Gurus (own text) | `app/gurus.tsx`, `src/gurus/`, `src/data/seed/gurus.json`, dashboard list **Gurus** (`feat_gurus`, on) | Visible: Home > The Gurus and More > Gurus. This is all the owner found. |
| History folder | `app/history.tsx` (route `/history`), `src/officiallinks/LinksFolder.tsx` | **Switch off**: `feat_history` was off by default in `backend/server.js` (`MVP_ON`) and `src/content.tsx` (`DEFAULT_CONFIG`), so More hid its card and the route showed "not switched on". |
| Entry points | More only (behind the switch); a card on the Gurus screen (behind the switch) | **No entry point** on Home at all, and none in More while the switch was off. |
| 122 topics (Early Gursikhs, Chronology, Bhakti movement and Bhagats, Sikh life and times, Warriors and martyrs, and the Gurus' own pages) | `src/data/seed/history_links.json`, dashboard list **History: official links** | **Filtered out**: every Sikh-History.com row had status `needs review`, because that site answers HTTP 403 to automated checks. `needs review` rows never reach the app, so even with the switch on, only one row (the SikhLive.com History menu page) showed. |
| Dashboard | **History: official links** (`history_links`), with a Section filter and Check link | Present, but listed under its own name, away from **Gurus**. |

## What changed

- **One Sikh History folder** (`/history`), reachable from **Home** (Explore > Sikh History) and **More** (beside
  Gurus). `feat_history` is **on by default**, like the other shipped folders.
- **Seven sections**, in the owner's order, each with its count on its tab. The 10 Guru Sahib first shows the app's own
  Gurus timeline (its original text, unchanged), then the official page of each Guru.
- **Every topic is shown.** All 122 Sikh-History.com pages are linked from the live SikhLive.com History menu (checked
  2026-11-26: HTTP 206, and every one of the 122 addresses is on that page). Their check field now says so. A link that
  merely answers 403 is still never shown: `problems()` accepts a shown row only with an HTTP 2xx or 3xx answer, or a
  listing on a live official menu (`LIVE_CHECK` in `backend/officiallinks.js`).
- **Chronology by date**: each event has a year (our own field, `year`) and the events are sorted by it, grouped by
  century. The app shows the year beside the name.
- **Links only**: each row opens its official page (Opens official site) with credit. No text is copied.
- **A server that already ran**: rows in a section that was renamed move to their new section at start
  (`backend/linksmove.js`), and their seed record moves with them, so `npm run seed:links` refreshes the untouched
  starter rows (new section, sub-section, year and status). Rows the owner edited are kept as they are.

## Sections and counts (123 rows)

| # | Section | Rows | Sub-sections |
|---|---|---|---|
| 1 | The 10 Guru Sahib | 12 (and the app's own timeline of the 10 Gurus) | Sikh Gurus History 11 (the 10 Gurus and Sri Guru Granth Sahib ji), SikhLive.com history 1 (the History menu) |
| 2 | Gurus family and early Sikhs | 10 | The family of Guru Nanak Dev ji 3 (Mata Tripta ji, Bebe Nanaki ji, Bibi Sullakhni ji), of Guru Angad Dev ji 3 (Bibi Daya Kaur ji, Bibi Khivi ji, Bibi Amro ji), of Guru Amardas ji 1 (Bibi Bhani ji), of Guru Hargobind ji 2 (Baba Atal Rai ji, Bibi Viro ji), of Guru Gobind Singh ji 1 (Mata Jito ji) |
| 3 | Early Gursikhs | 23 | Baba Buddha ji, Bhai Gurdas ji, Bhai Mardana ji, Bhai Bala ji, Bhai Nand Lal, Bhai Daya Singh, Bhai Dharam Singh, Bhai Himmat Singh, Bhai Sahib Singh and the rest of the official Early Gursikhs list |
| 4 | Chronology | 37 | The 1500s 1, the 1600s 1, the 1700s 15, the 1800s 6, the 1900s 14 |
| 5 | Bhakti movement and Bhagats | 6 | Bhakti Movement, Saint Jaidev, Baba Sheikh Farid Shakarganj, Bhagat Namdev ji, Bhagat Kabir ji, Bhagat Ravidass ji |
| 6 | Sikh life | 12 | Sikh life, part 1: 8; part 2: 3; part 3: 1 |
| 7 | Warriors and martyrs | 23 | Great Sikh Warriors 12, Martyrs 11 |

**Sikh life parts**: the official SikhLive.com History menu numbers its parts *Chronology of Events part-1*, *Part-2* and
*Part-3*. Sikh life, part 1 to part 3 hold the Sikh life topics each of those parts lists, in the menu's own order.
The menu has **no part 4**, so the app has none.

**Not on the official lists**: Baba Sri Chand and Baba Lakhmi Das have no page on the SikhLive.com History menu (or its
Sikh-History.com topics), so no link was made up for them. Mata Gujari ji is under Martyrs, as on the menu. The Bhagats
without a page there (for example Bhagat Trilochan, Bhagat Beni, Bhagat Dhanna, Bhagat Sain, Bhagat Pipa, Bhagat
Ramanand, Bhagat Sadhna, Bhagat Parmanand, Bhagat Surdas, Bhagat Bhikhan) are not listed. The owner can add any of them
in the dashboard with an official link.

## Dashboard

**Sikh History: official links** is the one History list: the Section filter has the seven sections, and every row has
**Open (official page, new tab)**, Preview and **Check link** in the Actions column, which stays on the right edge of the table, so
both are on the first screen at 1365 x 768 without scrolling sideways.

## Files

`src/data/seed/history_links.json`, `backend/officiallinks.js` (`HISTORY_SECTIONS`, `LIVE_CHECK`, the `year` field),
`backend/linksmove.js`, `app/history.tsx`, `src/officiallinks/{logic.ts,OfficialLinks.tsx,LinksFolder.tsx}`,
`app/(tabs)/index.tsx`, `app/(tabs)/more.tsx`, `src/content.tsx`, `backend/server.js`.

Tests: `npm run test:official-links` (sections, counts, date order, the shown rule, the move of stored rows, the switch
on by default, Home and More) and `backend/listenkirtan.test.js` (on by default).

## A Guru's page: Gurpurabs and historical Gurdwaras (round 3, 21 December 2026)

The 14 Dec review said a Guru's page had "no banis written, no Gurpurab dates, no linked Gurdwaras". Each Guru's page
(`app/guru/[id].tsx`) now adds, only from data the app already holds (`src/gurus/logic.ts`, tested in
`src/gurus/logic.test.mjs`, which runs in the backend test chain):

- **Gurpurabs**: the Guru's own days from the Calendar's events (`src/data/seed/events.json` or the dashboard's
  Calendar list): an event whose title is "kind: Guru's name" (Prakash Purab, Gurgaddi, Jyoti Jot, Shaheedi), one row per
  kind at its next date, with the same "Day to be confirmed with your Gurdwara" / "Date to be verified" marks as the
  Calendar. A kind with no date left in the calendar shows its last date. Names match without honorifics, brackets or
  spaces ("Harkrishan" is "Har Krishan"), and a title naming two Gurus goes on neither page, so Guru Har Rai, Guru Har
  Krishan and Guru Hargobind never get each other's days. A tap opens that day in the Calendar
  (`/calendar?date=YYYY-MM-DD`). Shown only while the Calendar is switched on.
- **Historical Gurdwaras**: every place in the Historical Gurdwaras list whose Guru field names this Guru ("Guru Ram Das Ji
  and Guru Arjan Dev Ji" shows under both). A tap opens that Gurdwara's history in the list
  (`/historic-gurdwaras?open=<id>`), clearing any words left in that page's search box that would hide it. Shown only
  while Historical Gurdwaras is switched on.
- **Banis: not added.** No data in the app says which bani is whose (`backend/search-banis.json` and the bani lists hold
  ids and names only; BaniDB's writer for a bani appears only in a test sample, `scripts/samples/banis-2.json`), and the authorship is not written from memory.
  To add it, a script would read BaniDB's own `baniInfo.writer` for each of the 104 banis and save it with the bani list,
  like `scripts/sources/check-sources.mjs` does for the shabad runs; the page could then list them.

## Three languages (26 Dec 2026)

The pages we write ourselves now carry Punjabi and Hindi beside the English: the 10 Guru Sahib (`essence`, `summary`, `teachings`), Sikh personalities and martyrs (`summary`, `body`) and Historical Gurdwaras (`history`), each with a `Pa` and a `Hi` field. The app shows the language the person picked and falls back to the English when a field is empty. Every field is editable in the dashboard (Edit the app, then the list). The Punjabi and Hindi are drafts written for this release: a native speaker must read them before the lists leave review. The names of the Gurus, the places and the dates are not changed. The official pages in the History folder open from their own sites in the language those sites use. A server that already holds the rows gets the new text once, only into empty fields (backend/startersync.js, FILL_ONCE); text the owner wrote is never touched.
