# Granths and Banis (`feat_sources`)

One place, behind the switch `feat_sources` (off by default, `on` or `off` like the others), for every text the public
BaniDB API (`https://api.banidb.com/v2`) serves, each under its own labelled entry. Labels are neutral: BaniDB's own
source names, and a short note that the texts come from BaniDB. No opinion on the status or authorship of any text.

Screens: `app/granths/` (index, banis, source, keertan, read, rehat). Logic: `src/sources/logic.ts` (pure, tested),
requests and offline copies: `src/sources/api.ts`, labels: `src/sources/strings.ts`. More shows a Granths and Banis card
while the switch is on. Tests: `npm run test:sources`; the dashboard copy is checked in `backend/adminpreview.test.js`.

## What each source covers (checked against the live API on 2026-11-20)

Run `node scripts/sources/check-sources.mjs out.json` to check again (ids and counts only, throttled under the limit).

| Entry | BaniDB | How it is browsed | What BaniDB serves |
|---|---|---|---|
| Sri Guru Granth Sahib Ji | source G | the existing Guru Granth Sahib reader (`/sggs`); search hits open in the same Reader | Angs 1 to 1430 |
| Dasam Bani | source D | page field, starting points, and its banis | pages 1 to 1428. Jaap Sahib starts on page 1, Bachittar Natak on page 39 (heading "ਅਥ ਬਚਿਤ੍ਰ ਨਾਟਕ ਗ੍ਰੰਥ ਲਿਖ੍ਯਤੇ"), Zafarnama on page 1389 (heading "ਜ਼ਫ਼ਰਨਾਮਹ"). Bachittar Natak and Zafarnama are not in `/banis`: they are offered only as pages of D. Banis with source D: 4, 6, 7, 8, 9, 12, 13, 19, 25, 26, 29, 53 (checked 2026-12-22 on `/banis/:id` with no `?length`, as the app asks; with `?length=s` BaniDB gives Chaupai Sahib, 9, no source, see docs/BANIDB-VERIFY.md) |
| Chandi di Vaar | bani 13 (source D) | its own entry; also in the Dasam Bani folder with Chandi Charitar (12), Bhagauti Astotar (25, 26), Jaap Sahib (4), Akal Ustat (8, 29), Shabad Hazare Patshahi 10 (5) | 6 sections |
| Banis | `/banis` | folders (below) | 104 banis |
| Bhai Gurdas Ji Vaaran | source B | Vaaran 1 to 40; pauris as sections. Not shown: BaniDB's page 0, two single lines of two Kabits. A Kabit Savaiye of his (source B, no page) opens from a search | 40 pages |
| Bhai Gurdas Singh Ji Vaaran | source S | one Vaar, pauris 1 to 28 (BaniDB gives each its own page) | 28 pages |
| Bhai Nand Lal Ji Vaaran | source N | shabad by shabad in BaniDB's order (no page numbers) | 591 shabads |
| Amrit Keertan | `/amritkeertan` | 113 headings in BaniDB order, then their shabads | 2675 index entries; each shabad names its own source. BaniDB search has no A lines |
| Rehitnamas and other Panthic writings | source R, `/rehats` | shabads by writer; the Rehat Maryada texts by chapter | 37 shabads in two runs (31020 to 31092, 43000 to 43004) by six writers BaniDB names; 4 Rehat Maryada texts (13, 10, 13 and 2 chapters) |

Sarbloh Granth is not served by BaniDB and is not offered. No text is copied into our server data or the app bundle:
only ids, page ranges and folder names live in the code.

R shabads were found by following BaniDB's previous / next links from the shabads that R page 0 lists; a run that
nothing links to could be missed. The check script reports the counts, so a new run shows up as a changed count.

## Reading aids per source (only what BaniDB returns)

| Source | Punjabi meaning | English meaning | Hindi meaning | Hindi transliteration | English transliteration |
|---|---|---|---|---|---|
| G | yes | yes | yes | yes | yes |
| D | yes | yes | no | yes | yes |
| B | most lines | yes | no | yes | yes |
| S | some lines | yes | no | yes | yes |
| N | most lines | most lines | no | yes | yes |
| R | no | yes | no | yes | yes |
| A | as its source | as its source | as its source | as its source | as its source |

The reader shows a switch only for aids the loaded text has. Hindi transliteration that BaniDB fills with Gurmukhi is
not shown. No machine translation and no meaning of our own. Larivaar, text size, auto-scroll, Save and the place in
each text work as in the Guru Granth Sahib reader (the same `Reader` component, with optional extras).

## Folders of banis

BaniDB gives the banis in its own id order and no groups, so the folders keep that order and never re-sort:

1. **Nitnem**: Japji, Jaap, Tav Prasad Savaiye, Chaupai, Anand (morning), Rehras (evening), Kirtan Sohila (night), the
   same ids and order as `src/data/nitnem.ts`. The Nitnem screen itself is unchanged.
2. **Sukhmani Sahib** (31): its saloks and ashtpadis in order as sections (the 49 lines BaniDB marks with header 2).
3. **Dasam Bani**: the banis whose BaniDB source is D, plus Shabad Hazare 3 and 5.
4. **Vaaran** (50, 51, 86 to 107), **Baarah Maha** (27, 28), then **Other banis**, **Saloks**, **Banis by raag** and
   **Savaiye** in the order their first bani appears in BaniDB.

Placements BaniDB does not give are marked "needs review" (in the app as "Folder to be confirmed", and listed on the
dashboard Feature check page for a granthi to confirm): every bani in Vaaran, Baarah Maha, Other banis, Saloks, Banis by
raag and Savaiye, and Shabad Hazare 3 and 5 (BaniDB gives them no single source). A bani BaniDB adds later goes to
Other banis, marked the same way. Each bani entry carries the BaniDB credit and link.

**Versions**: a bani offers the SGPC, Medium, Taksal and Buddha Dal versions only where they differ. On 2026-11-20 that
was Chaupai (9), Rehras (21), Aarti (22) and Sohila (23).

## Search

One first-letter search box (BaniDB searchtype 1) with a source filter: All, G, A, B, S, D, N, R. Every result shows its
source label; results are never mixed without one. A hit in G, D, B or S opens that page at the line; N and R open the
shabad. Choosing A says that BaniDB search has no separate Amrit Keertan lines.

## Languages

All labels in Punjabi, English and Hindi (`src/sources/strings.ts`, picker on each list screen). The Punjabi and Hindi
labels are marked needs-review until a Punjabi and a Hindi speaker have read them.

## Audio sync and Follow along

- **Real audio sync** (word by word): only where a Library track with word timings exists for that bani. The bani
  reader passes the BaniDB bani id to the Reader, so the existing karaoke highlight works with no change. No timings are
  bundled: which banis have it depends on the Library tracks on the server (none by default). Timing files are never
  written or changed by this feature.
- **Kirtan line timings**: for Amrit Keertan shabads from G, a link opens the shabad in Kirtan Pothi (when `feat_pothi`
  is on), which plays along with attached tracks.
- **Follow along** on every text: a line highlight that moves at a chosen reading pace (slow, steady, quick: 40, 60 or
  90 words a minute) or by tapping a line, labelled "Reading pace, not audio sync". Long press the button to clear it.
- **With Paath audio** (`feat_paath_audio`, from `feature/paath-audio`): on a bani where Paath audio's own Follow along
  is on, the Reader shows that one and this reading-pace Follow along steps aside, so only one line is ever lit. Texts
  with no bani id (Vaaran, Bhai Nand Lal Ji, Amrit Keertan, Rehitnamas, Dasam Bani pages) keep this Follow along.

## Offline, errors and limits

What the person reads is kept on the phone (`AsyncStorage`, the 60 most recently read texts, the oldest dropped) and
opens without internet, marked "Saved copy on this phone". BaniDB allows 100 requests a minute: the app sends at most one
every 400 ms, and after a 429 waits a minute and says "BaniDB is busy" instead of retrying in a loop. Missing texts and
no connection each get their own polite message with Try again. Searches are never kept.

## Dashboard

The Feature check row for `feat_sources` tests `GET /v2/banis` from the browser, compares BaniDB's count with what the
app shows (an Error lists any bani missing from the folders), lists the placements to confirm, and states the source D
coverage and the reading aids per source.

## Official SikhNet Play and SikhLive.com links

The same switch (`feat_sources`) shows the official links of SikhNet Play and SikhLive.com in two existing places: the
Kirtan library (Official collections) and Paath audio (Official paath pages). Each opens the source's own page, with
credit. Katha, Videos, Speeches, Dhadi Vaar and SikhSong, and History are their own folders with their own switches
(`feat_katha`, `feat_videos`, `feat_speeches`, `feat_dhadi`, `feat_history`). See docs/MEDIA-FOLDERS.md.
