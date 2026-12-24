# Kirtan Pothi

Find a Shabad, read it, and listen to its kirtan while reading. Behind `feat_pothi` (off by default; App settings in the dashboard). Our own design, wording and code: no other app's layout, curated collection or translations are used.

## What the person can do

- **Find a Shabad** (More > Kirtan Pothi)
  - **First letters**: tap the first letter of each word on the Gurmukhi letter keyboard (35 letters; vowel words start with ੳ, ਅ or ੲ). From the start of a line, or anywhere in a line. Without internet, the Shabads saved in the person's lists are searched instead.
  - **Words**: Gurmukhi words, roman words ("mere man"), or the English meaning.
  - **Ang**: type 1 to 1430 and see the Shabads on that Ang; previous and next Ang.
  - **Raag**: the 31 raags with their Ang ranges; browse a raag's Angs or search inside it.
- **Read** (`app/pothi/shabad.tsx`): Gurmukhi in larivaar or padched, roman, English and Punjabi translation, text size, night mode (this screen only), screen kept on while reading (switchable), copy and share as plain text, previous and next Shabad. The translator is credited under the text and in copied or shared text. The Shabad number is under **About this Shabad** (the admin needs it to attach tracks).
- **Play along**: a kirtan bar with Library tracks. Tracks attached in the dashboard come first, in the dashboard's order; after them come tracks whose titles match the Shabad's first line or Rahao line, marked "Suggested". The first one is offered; the person can pick another. While a track with word timings plays, the line being sung is highlighted and kept in view. Without timings: **Auto-scroll** with five speeds, and tapping a line moves the highlight there.
- **Saved shabads** is the app's own Saved list (`src/favourites/savedShabads.ts`): the heart, Pothi, My Gutka and Saved always show the same shabads. Until 24 Dec 2026 Pothi kept a list of its own; the app puts what was in it into Saved once, at its next start.
- **My Gutka**: Saved shabads plus the person's own lists: make, rename, delete, reorder lists and the Shabads in them, and open the next Shabad in the list.
- **Recently read** on the main screen (last 30), and a Saved shabads shortcut.
- **Shabads with kirtan** on the main screen: the Shabads that have tracks attached in the dashboard, in Ang order, 10 at a time. Pills filter them by source (for example Sri Guru Granth Sahib, Amrit Keertan, Dasam Bani), with only the sources that have Shabads. The section is hidden while nothing is attached.

## Languages

Every word of these screens is in English (`src/pothi/strings.ts`), Punjabi and Hindi (`src/pothi/translations.ts`), one line for each. The screens take the set of the app language from `usePothiWords()`: English unless `feat_chrome_i18n` is on and the app language is Punjabi or Hindi. The Punjabi and Hindi are DRAFTS of 24 Dec 2026 that no native speaker has read; they are listed in docs/NATIVE-READER-LIST.md. Raag names come from the Kirtan library's list of the 31 raags and source names from Search. A Shabad's own lines, its roman and its translations are always as BaniDB gives them; the writer's name, the translators' names, a recording's title and a list's own name are not translated. The rules are checked by `src/pothi/translations.test.mjs`.

## Sources and respect

- Gurbani, transliteration and translations come from BaniDB, the same source as the Reader (`src/pothi/api.ts`). English uses the Reader's order (BaniDB, then Dr. Sant Singh Khalsa, then Bhai Manmohan Singh); Punjabi is Prof. Sahib Singh, then Faridkot Teeka. Response shapes were checked against the live API on 2026-10-26 (notes at the top of `src/pothi/logic.ts`).
- Gurbani is only shown to be read. It is never a game item or a decoration.
- Audio: Library tracks only, streamed by the phone from each track's own link, as in the Reader. The server never downloads or stores audio; `DATA_DIR/pothi.json` holds Shabad numbers and track ids only.

## On the phone

Lists, Recently read and reading choices are in AsyncStorage (`sangat-saathi:pothi:v1`). The text of every Shabad in a list is saved in the app's private storage (`pothi-text/<id>.json` in the document folder; browser storage on web), so it opens without internet. A text is deleted when the Shabad leaves the last list it was in. Nothing is uploaded.

## Dashboard and API

- **Kirtan Pothi tracks** (dashboard): type the Shabad number and its first line in roman letters, press **Find tracks**, attach suggested tracks or search the Library, put them in order, pick the source if you know it, save. The list has three views: **Needs review**, **With tracks** and **All**. It also has a source filter, a search (Shabad number, line, track title or artist) and pages of 25.
- `GET /api/pothi/shabad/:id/tracks?lines=<roman>|<roman>` → `{ attached, suggested }` (404 while `feat_pothi` is off; empty while `feat_library` is off). Suggestions waiting for review are never sent. Tracks the owner rejected for that Shabad are not suggested by title either.
- `GET /api/pothi/shabads?source=G` → `{ sources: [{ code, label, count }], shabads: [{ id, first, roman, ang, source, sourceLabel, tracks }] }`. This is the **Shabads with kirtan** list on the app's Pothi screen: only Shabads with at least one attached track the app can play, in Ang order. Pills filter it by source, and only the sources that have Shabads are shown.
- `GET|PUT /api/admin/pothi` (PUT `{ shabadId, label, source, tracks }`), `POST /api/admin/pothi/review { shabadId, trackId, action: "accept" | "reject" }`, `GET /api/admin/pothi/suggest?lines=&q=`.

## Filling the Pothi from the Library (`npm run seed:pothi`)

Run it on the server PC (it reads `DATA_DIR`, like the server). Add `-- --dry` to only count, and `-- --kirtan <folder>` if the kirtan batch folder is not `C:\SGGS_Work\wordsync\kirtan`. Logic: `backend/pothiseed.js`; merge rules: `mergeSeed` in `backend/pothi.js`.

Where a track's Shabad comes from, most certain first:

| From | Attached (shown in the app) | Needs review |
|---|---|---|
| Kirtan line timings on the server (`DATA_DIR/wordsync`, kind kirtan) | grade A or B, deployable | grade C, or not deployable |
| The kirtan batch catalog on the PC (`catalog.csv`) | grade A or B, deployable yes | grade C |
| The track title against each Shabad's first and Rahao line (`sggs-lines.json`, our SGGS index from BaniDB) | never | best match 80% or more, on a line of 3 or more words, at most 2 Shabads tied |

Rules, so no wrong Gurbani link reaches the app without review:

- Only the kirtan sync's A and B grades are attached. These are measured on the audio (see `docs/KIRTAN-SYNC.md`). Every other match waits under **Needs review** until the owner presses **Accept**. **Reject** keeps the track out for good.
- Running it again changes nothing. A track it offered once for a Shabad is remembered (`offered`), so a track the owner removed or rejected never comes back.
- Once the owner saves, accepts or rejects anything on a Shabad, the seed only adds suggestions there. It never attaches, relabels or retags. Rows from before the seed count as the owner's. Nothing is ever deleted.
- Text only: Shabad ids, track ids, the Gurmukhi first line and its Ang (from BaniDB, via the kirtan sync's index). No audio is downloaded, stored or proxied.

Sources (BaniDB codes): G Sri Guru Granth Sahib, A Amrit Keertan, D Dasam Bani, B Bhai Gurdas Ji Vaaran, S Bhai Gurdas Singh Ji Vaaran (two different works), N Bhai Nand Lal Ji Vaaran, R Rehitnamas and Panthic writings. The kirtan sync and the index search Guru Granth Sahib only, so the seed tags its Shabads G. Any other source is set by the owner in the dashboard. Dasam Bani is always its own source and never shown as Guru Granth Sahib.

What the Library data shows (checked 2026-11-20 on the owner's `library.json`, 4,779 tracks, 4,066 shown): no track, album, artist or folder names an "Amrit Kirtan" or "Amrit Keertan" collection. The tracks that mention "Amrit" are titles such as "Amrit Naam Nidhan Hai" and "Amrit Bani Har Har Teri", or ragis "of Sri Darbar Sahib Amritsar". So no Amrit Kirtan tag is guessed. When the owner knows a Shabad is in Amrit Keertan, they can set source A on it.

First run on a copy of the owner's data (2026-11-20, dry run, nothing written to the live data): 24 timing files, 100 catalog results and 350 title matches gave 54 attached tracks and 418 suggestions to review, across 300 Shabads. A second run added nothing.
- Title matching (`backend/pothi.js`) turns each roman word into a rough sound key, so different spellings match ("mere" / "mayray", "darshan" / "dharasan"). It then scores how many of the line's first six words appear in the title, in order. At least 2 words and half the line are needed.
- `DATA_DIR/pothi.json` is not part of Export all content.

## Punjabi text

The Punjabi labels (`PA` in `src/pothi/strings.ts`) are marked `needs-review` until a Punjabi speaker has read them.

## Tests

- `npm run test:pothi`: first-letter search, BaniDB parsing, track picking, timings to lines, sharing, list ordering, storage and the Shabads with kirtan list and source filter (20 tests), then the two backend files below.
- `backend/pothi.test.js` (part of `npm test --prefix backend`): sound keys, title scores, suggestions, link rules, and the endpoints on a real server, including review, the app list and the source filter.
- `backend/pothiseed.test.js` (part of `npm test --prefix backend`): the seed's merge rules (confident or review, run twice, owner edits kept, rejected tracks never back), where proposals come from, and the script on a temp `DATA_DIR`. It uses placeholder words, not Gurbani.

## Not checked yet

- On a real phone: keep awake, sharing, saved texts without internet, and the kirtan bar next to the mini player.
- Whether the title suggestions are good enough on the full SikhLive library. The seed's title matches wait for review for this reason.
- The seed has not been run on the live data: run `npm run seed:pothi` on the server PC and review the suggestions in the dashboard.
