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
- **My Gutka**: Favourites plus the person's own lists: make, rename, delete, reorder lists and the Shabads in them, and open the next Shabad in the list.
- **Recently read** on the main screen (last 30), and a Favourites shortcut.

## Sources and respect

- Gurbani, transliteration and translations come from BaniDB, the same source as the Reader (`src/pothi/api.ts`). English uses the Reader's order (BaniDB, then Dr. Sant Singh Khalsa, then Bhai Manmohan Singh); Punjabi is Prof. Sahib Singh, then Faridkot Teeka. Response shapes were checked against the live API on 2026-10-26 (notes at the top of `src/pothi/logic.ts`).
- Gurbani is only shown to be read. It is never a game item or a decoration.
- Audio: Library tracks only, streamed by the phone from each track's own link, as in the Reader. The server never downloads or stores audio; `DATA_DIR/pothi.json` holds Shabad numbers and track ids only.

## On the phone

Lists, Recently read and reading choices are in AsyncStorage (`sangat-saathi:pothi:v1`). The text of every Shabad in a list is saved in the app's private storage (`pothi-text/<id>.json` in the document folder; browser storage on web), so it opens without internet. A text is deleted when the Shabad leaves the last list it was in. Nothing is uploaded.

## Dashboard and API

- **Kirtan Pothi tracks** (dashboard): type the Shabad number and its first line in roman letters, press **Find tracks**, attach suggested tracks or search the Library, put them in order, save.
- `GET /api/pothi/shabad/:id/tracks?lines=<roman>|<roman>` → `{ attached, suggested }` (404 while `feat_pothi` is off; empty while `feat_library` is off).
- `GET|PUT /api/admin/pothi`, `GET /api/admin/pothi/suggest?lines=&q=`.
- Title matching (`backend/pothi.js`) turns each roman word into a rough sound key, so different spellings match ("mere" / "mayray", "darshan" / "dharasan"). It then scores how many of the line's first six words appear in the title, in order. At least 2 words and half the line are needed.
- `DATA_DIR/pothi.json` is not part of Export all content.

## Punjabi text

The Punjabi labels (`PA` in `src/pothi/strings.ts`) are marked `needs-review` until a Punjabi speaker has read them.

## Tests

- `npm run test:pothi`: first-letter search, BaniDB parsing, track picking, timings to lines, sharing, list ordering and storage (18 tests).
- `backend/pothi.test.js` (part of `npm test --prefix backend`): sound keys, title scores, suggestions, link rules, and the endpoints on a real server.

## Not checked yet

- On a real phone: keep awake, sharing, saved texts without internet, and the kirtan bar next to the mini player.
- Whether the title suggestions are good enough on the full SikhLive library.
