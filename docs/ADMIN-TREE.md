# App structure editor: what it covers

The dashboard's **Structure editor** and **Parity check** (`feat_granths_regroup`) show the tree the app builds
(`backend/structure.js`). With **`feat_admin_tree_more`** (off by default) the tree also gets a fourth root,
**More sections**, for the app screens whose entries are not tree folders (`backend/structuremore.js`). The owner's
changes go in the same file as the rest of the tree (`DATA_DIR/structure.json`), so **Undo, History and Restore**
cover them too. The app reads them with the content (`src/structure/more.ts`). With the switch off, every screen shows
its own list exactly as before. A change kept while the switch was on does nothing once it is off.

Gurbani is never edited. Anything read live from BaniDB is read-only. Only the heading shown above it can be renamed
or hidden.

## Covered

| Section | Where in the app | In the tree | Rename | Hide | Reorder | Move / copy |
|---|---|---|---|---|---|---|
| Granths, Gutkas and Pothi Sahib, Recordings, Banis folders, every BaniDB bani, Amrit Keertan headings, links | Granths, Gutkas and Pothi Sahib, folders | `granths`, `pothi`, `audio` (already there) | yes | yes | yes | yes |
| Amrit Keertan: shabads under a heading | `/granths/keertan?h=` | The heading `k:<id>`. The shabads are listed read-only with **BaniDB shabads**, asked from BaniDB when the owner presses it | heading only | heading only | no | heading only |
| Dasam Bani: "Where some texts begin" (Jaap Sahib, Bachittar Natak, Zafarnama) | `/granths/source?src=D` | `s:dasam` > `p:d-<key>` | yes | yes | yes | no |
| Bhai Gurdas Ji Vaaran: opening lines and Vaar 1 to 40 | `/granths/source?src=B` | `s:vaar-b` > `p:b-0` to `p:b-40` | yes | yes | yes | no |
| Bhai Gurdas Singh Ji Vaaran: Vaar 1 to 28 | `/granths/source?src=S` | `s:vaar-s` > `p:s-1` to `p:s-28` | yes | yes | yes | no |
| Bhai Nand Lal Ji: writer group (BaniDB's writer name) | `/granths/source?src=N` | `s:nandlal` > `p:n-30000` | heading only | yes | yes | no |
| Rehitnamas: the seven writer groups | `/granths/source?src=R` | `s:rehit` > `p:r-<first shabad>` | heading only | yes | yes, among the writers | no |
| Rehitnamas: Rehat Maryada texts (list read live from BaniDB) | `/granths/source?src=R` | `p:r-maryadas` | heading only | yes | no: stays below the writers | no |
| Sakhis (the rows the app gets) | `/sakhis` | `s:sakhis` > `r:sk-<id>` | no: edit the title in the Sakhis list (Manage) | yes | yes | no |
| Gurus (the rows the app gets) | `/gurus` | `s:gurus` > `r:gu-<id>` | no: Gurus list | yes (each Guru keeps his number) | no: the order is set in the Gurus list | no |
| Learn: Alphabet and sounds | `/learn` | `s:learn-start` > `r:le-letters` | yes | no: the first lesson always shows | no | no |
| Learn: Step by step from zero | `/learn` | `s:learn-start` > `r:le-course` | yes | yes | no | no |
| Learn: practice levels 1 to 10 | `/learn` | `r:le-levels` (read-only) | no | no | no | no |
| Learn: the six games and My progress in the games | `/learn` | `s:learn-games` > `r:le-g-<id>`, `r:le-progress` | yes | yes | yes | no |

A row id that does not fit the tree's ids (capitals, underscores, more than 24 characters) gets a fixed short id,
`h` plus 8 hex digits. The phone builds the same id. The Parity check reports any clash.

Moving is refused inside More sections. Each of these screens has one fixed list, so an entry has nowhere else to go,
and a moved entry would vanish from its own screen. Rename, hide and reorder do what moving would do there.

## Parity check

`GET /api/admin/structure/parity` (the Parity check page) lists:

- Everything it listed before: banis in no folder, hidden items, empty folders, recordings outside the tree, and with
  **Compare with BaniDB now** the banis BaniDB lists or no longer lists.
- With More sections on, also:
  - any app entry missing from the tree or sitting outside its section
  - a change kept for an entry the app no longer has (a Sakhi or Guru deleted since)
  - two rows that share one tree id
  - each section whose screen is switched off in App settings
  - with **Compare with BaniDB now**, the Amrit Keertan headings BaniDB lists or no longer lists

`backend/structuremore.test.js` checks the tree's lists against the app's own lists: `DASAM_STARTS`, `PAGES` and
`SHABAD_RUNS` in `src/sources/logic.ts`; `vaarN`, `opening` and `maryadas` in `src/sources/strings.ts` in all three
languages; `GAMES` and `LEVELS` in `src/learn/logic.ts`; and the tile words in `app/learn/index.tsx`. If one of them
changes without the other, the test fails.

## Not covered

- **The text itself.** No BaniDB text is in the tree: Dasam Bani pages, Vaaran, the Nand Lal and Rehitnama shabads,
  Rehat Maryada chapters and Amrit Keertan shabads. The "Go to page" field on the Dasam Bani page is not an entry either.
- **Single shabads of Bhai Nand Lal Ji and the Rehitnamas.** The screen shows them as numbered pills ("Section 1, 2,
  ..."), more than 600 of them, read live from BaniDB. The tree has their writer group. Hiding a group renumbers the
  pills after it, because the numbers count what is shown.
- **The Rehat Maryada list** (`GET /v2/rehats`) is read live, so only its heading is in the tree.
- **Single Amrit Keertan shabads** cannot be hidden, renamed or reordered. Hide or rename their heading.
- **The Dasam Bani page's Banis links** (Chandi di Vaar and the Dasam Bani folder) are the tree's existing `bani:13`
  and `b:dasam`. They are edited there, and the Dasam Bani page still shows both links.
- **Other screens.** Hukamnama, Nitnem, Simran, Listen, Radio, Calendar, Gurdwaras, Names, Harmonium, History, the
  More tab's own list and the rest are not in the tree. Their rows are edited in their own dashboard lists.
- **Search and saved items.** A hidden Sakhi, Guru or Vaar is not listed on its screen, but the app's search, Saved
  items and links still open it.
- **Learn's first-open and letters-only screens** show Alphabet and sounds with its new name. Hiding does not apply
  there, because that tile cannot be hidden.
- **Section names** (More sections, `s:*`) are dashboard labels only. The app never shows them, so they are not
  translated and cannot be renamed.
