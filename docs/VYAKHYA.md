# Vyakhya (`feat_vyakhya`)

Vyakhya is explanation by katha. On every Nitnem bani and in the Guru Granth Sahib reader the person can choose **Path only** or **Path with vyakhya**: hear the bani, then its katha, back to back, with one tap. Audio katha is the main focus. A Vyakhya screen in More lists every bani and Ang range.

**Off by default.** `feat_vyakhya` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). While it is off the readers are exactly as before, the More card is hidden and `/vyakhya` says "not switched on". Switch it on in the dashboard (App settings) only after a granthi has checked the links and the sources have agreed (see `docs/AUDIT-FOLLOWUP.md`).

## The rules

We are a mediator. Every item is a link, and every item names its **speaker** and its **source**.

- **Audio with a direct address** (an `.mp3` and the like on the source's own server: Gurmat Veechar, SikhLive.com) streams from that address in the app's one shared player. It is never downloaded, stored or proxied by us.
- **Audio on a page** (a SikhNet Play album or playlist) opens in the source's own player, in the browser.
- **Written vyakhya** is only a small link to the source's own page for that Ang (Sri Guru Granth Darpan, Prof. Sahib Singh). Its text is never copied or shown in the app.
- We write no meanings of our own and copy no book text. No Gurbani is used as decoration or looped. Nothing autoplays: playing always starts from a press. Calm design, tap targets of 44 px or more (the main button is 64 px), and a screen-reader label on every control.

## In the app

- **Readers** (`app/bani/[id].tsx` for the seven Nitnem banis, `app/sggs.tsx` for each Ang): above the text, two big choices, Path only and Path with vyakhya. The choice is remembered on the phone (it starts on Path only). With vyakhya:
  - **Listen to vyakhya**, the biggest button. On a bani that has a Library recording with word timings (the same one the reader's audio bar offers), it says *Listen: path, then vyakhya* and plays the path first, then the katha, in one queue. Otherwise the katha plays on its own, and a line says so.
  - **Speaker picker** (one pill per speaker and source), **Play next** (every recording of that speaker, in the source's own numbering; tap any one to start there), **resume** (each recording goes back to where it was left; the series starts from the one left most recently) and a **sleep timer** (Off, 15, 30, 60 min, the player's own timer).
  - Recordings on a source page, each opening that source's player.
  - **Read the written vyakhya**, a small link to the Darpan page for this Ang (or the bani's first Ang).
  - The credit line. "Not yet checked by a granthi" shows on rows still under review only with ?debug=1 (a developer note, src/debug.ts); users see the credit line alone.
  - When nothing is listed, a plain note: *No vyakhya is listed for this yet.*
- **Vyakhya screen** (`app/vyakhya/index.tsx`, a card in More): the full player when katha is loaded, language and speaker filters, the seven Nitnem banis and the 35 Ang ranges (the opening banis, the 31 raags, then the closing saloks and savaiye), each with how much is listed or *None listed yet*. A row opens `app/vyakhya/topic.tsx?key=bani:2` or `?key=ang:14-93`, which shows the same panel and a button to read the path.
- **Player:** the shared player (`src/listen/PlayerProvider.tsx`) has a new kind, `vyakhya`, that plays like a recording (seek, next and previous, lock screen with the speaker and source). The mini player opens the Vyakhya screen. `useVyakhyaResume` (in `app/_layout.tsx`) saves and restores the spot of katha recordings only.

## In the dashboard

Two new collections, editable, importable and exportable like the others:

- **Vyakhya: katha links** (`vyakhya`): what it explains (`scope` bani or ang), `baniId` (one of the Nitnem ids) or `angFrom` and `angTo` (1 to 1430), `title`, `speaker`, `language` (pa, hi, en), `kind` (audio or text), `url` (https link only; a written row for Angs may use `{ang4}` or `{ang}`, e.g. `https://gurugranthdarpan.net/{ang4}.html`), `source` (its name in sources) and `status` (needs review by default, checked, or hidden).
- **Vyakhya: sources** (`sources`): `name` (each once), `kind`, official address, what we use it for, permission (not asked, asked, approved) with date and note, and a hide switch that takes all of a source's rows out of the app at once. Permission notes stay in the dashboard: the public API sends a source's name, kind and address only.
- Above the links list, **Still without audio katha**: the banis and Ang ranges with no audio, and those whose audio is only a link to a source page. It also warns how many rows still need a granthi and which rows name an unknown source. App settings warns too, next to the switch.

## API

- `GET /api/vyakhya`: `{ items, sources }`. Items leave out hidden rows and rows of hidden sources; each carries `sourceUrl` and `checked`. `GET /api/content` carries the same as `vyakhya` and `sources`; `GET /api/sources` gives public fields only.
- `GET /api/admin/vyakhya/coverage` (signed in): what still lacks audio katha. `GET /api/admin/:collection` (signed in) lists every row of a collection; the dashboard uses it for the two Vyakhya lists.

## The starter rows

`npm run seed:vyakhya` (`backend/scripts/seed-vyakhya.js`) writes `src/data/seed/vyakhya.json` and `sources.json`. It reads, for titles and addresses only:

1. The Library index in our backend (`DATA_DIR/library.json`, or `--library <file>`): katha tracks whose album and title both name a Nitnem bani.
2. **SikhNet Play** (https://play.sikhnet.com): katha albums and playlists, including *Katha: Japji Sahib* and *Jaap Sahib Katha* by Giani Sant Singh Maskeen, his *Asa Di Vaar Katha* (Ang 462 to 475) and *Katha Sri Guru Granth Sahib* by Giani Thakur Singh. Their page title gives the album and speaker.
3. **Gurmat Veechar** (https://www.gurmatveechar.com, the katha archive at `audio.php?q=f&f=/Katha`): the archive's own search for each bani, Giani Sant Singh Maskeen's folders first (Japji, Jaap, Kirtan Sohila), then the first files of a few more speakers; the series numbered by Ang (Baba Hari Singh, Randhawe wale) and single-Ang katha (Sant Gurbachan Singh, Bhindran wale), up to three per raag.
4. **Sri Guru Granth Darpan** (https://gurugranthdarpan.net, Prof. Sahib Singh): one written row for every Ang (`/{ang4}.html`, checked to be the page for that Ang) and the first Ang of Japji, Rehras, Kirtan Sohila and Anand Sahib.

Audio comes first for every Nitnem bani (each has katha that plays in the app), then Guru Granth Sahib by Ang range and raag. Each source is written as "not asked" (SikhLive.com as approved, with the Library's permission, to be confirmed for katha), and every row as "needs review". The raag boundaries in `SECTIONS` were checked against BaniDB (the raag of the verses on each Ang either side of every boundary).

## Files

- `backend/vyakhya.js`: fields and checks, the Nitnem banis and Ang ranges, `publicView`, `coverage`.
- `backend/scripts/seed-vyakhya.js`: the starter rows.
- `src/vyakhya/logic.ts`: cleaning, which items belong where, filters, series, the player queue, resume. No React Native.
- `src/vyakhya/store.ts`: the mode, speaker and resume spots on the phone; `useVyakhyaResume`.
- `src/vyakhya/Panel.tsx`: the panel; `app/vyakhya/index.tsx` and `app/vyakhya/topic.tsx`: the screens.
- Wiring: `backend/server.js` (collections, switch, routes), `backend/admin.html` (description, coverage card), `src/content.tsx` (default, bundled seed), `app/(tabs)/more.tsx` (card), `app/_layout.tsx` (titles, resume), `app/bani/[id].tsx` and `app/sggs.tsx` (panel), `src/listen/*` (the `vyakhya` kind).

## Tests

`npm run test:vyakhya` runs `backend/vyakhya.test.js` (with the server on a temporary folder; also part of `npm test --prefix backend`) and `src/vyakhya/logic.test.mjs`. They check the Ang ranges and banis (and that the app's copy matches the backend's), the field checks, that hidden rows and sources leave the app and permission notes never do, the coverage report, export and import, the dashboard script, the seed (every row needs review, names a listed source and sits on that source's own address, every Nitnem bani has in-app audio, Maskeen's Japji and Jaap, Darpan for every Ang, no Gurbani text in titles), and in the app: cleaning, items per bani and Ang, the Darpan link per Ang, filters, series order, the path-then-katha queue, resume, the switch off by default, and that nothing autoplays, downloads, fetches or copies text.
