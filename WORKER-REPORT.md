# WORKER-REPORT: Status share cards (switch `feat_status_cards`)

Branch `feature/anhad-status`. Switch is **off by default** (see "Needs the owner" for why).

## Done

- Screen `app/status-cards.tsx` (More, section Gurbani and reading, tile "Status cards"; hidden while the switch is off).
- Cards offered: Today, the next checked **Gurpurab** and the next checked **Shaheedi** day of the Calendar (only when one falls inside the next 10 days, shown with its own title and "today / tomorrow / in N days"; none is made up when the Calendar has none), then **Shukrana**, **Sukh**, **Dukh Bhanjan**.
- Each card is one Gurbani line **from BaniDB** with its **Ang**, drawn as an SVG by the app (`src/statuscards/logic.ts`) and turned into a PNG with the same hidden WebView the existing share cards use (`src/sharecard/raster.tsx`). No image is copied from anywhere.
  - Today: a line of the current Hukamnama (same day resolver as the Hukamnama screens). Other cards: a line of one BaniDB bani, only lines that have an SGGS Ang (Dasam lines are never used), headings skipped, a line too long for a large size is skipped, never cut. The same line shows for the same day; **Another line** gives a different one.
  - Five flat colours (Paper, Night, Sage, Dusk, Sand; contrast checked in the test), three layouts (Centred, Side, Frame), Gurmukhi at 56 to 104 px with line height 1.95, optional meaning (Punjabi, English or Hindi) that is dropped before the Gurbani would have to shrink.
  - Name (kept on the phone) and optional photo (picked with expo-image-picker, **not kept**). The photo sits in its own circle above the Gurbani, never over or behind it (test asserts this); the name is a line under the Ang.
  - Credit line "Gurbani: BaniDB (api.banidb.com)" printed on every card and under the preview; the Ang and bani name are printed on every card.
- **Share**: phone share sheet (`expo-sharing`); the website uses the browser's share sheet when it can send a picture, else the button is not shown. **Save**: website downloads the PNG; phone asks for a folder and writes the PNG there.
- Punjabi, Hindi, English for every word on the screen and card (`TEXT` in `src/statuscards/logic.ts`, More tile in `src/chrome/strings.ts`).
- Tests: `npm run test:status-cards` (colours, which cards, line choice, name and photo cleaning, escaping, placement, no gradient or emoji, sizes). `src/more/sections.test.mjs` list gained `/status-cards` (an addition only).
- Shared files edited, additive only: `app/(tabs)/more.tsx`, `src/more/sections.ts`, `src/chrome/strings.ts`, `src/content.tsx` (one flag line), `backend/server.js` (dashboard switch row), `package.json` (one test script).

## Cannot work end to end with the installed packages

- **Save to the gallery / Photos.** That needs `expo-media-library`, which is not installed and may not be added here. What the app does instead, honestly labelled "Save to a folder": the person picks a folder (Android: choosing Pictures puts it in the gallery; iOS: Files, not Photos). Sharing to a gallery app from the share sheet also works. To get a true "Save to gallery": add `expo-media-library` (plus its config plugin and permission text) and call `MediaLibrary.saveToLibraryAsync(file.uri)` in `saveCard` (`src/statuscards/output.ts`).
- **Tiro Gurmukhi on the card.** The picture is drawn inside a WebView, which cannot load the bundled app fonts, so the Gurmukhi uses the phone's own Gurmukhi font (Noto Sans Gurmukhi, Raavi or Gurmukhi MN), the same as the existing share cards. Embedding Tiro Gurmukhi would mean reading the font file to base64 and adding it as a data-URL `@font-face` in the SVG.

## Needs the owner or a phone

- **Granthi review of the occasion-to-bani pairing** (`SOURCES` in `src/statuscards/logic.ts`): today = Hukamnama; Gurpurab = Japji Sahib (id 2); Shaheedi = Kirtan Sohila (23); Shukrana = Rehras Sahib (21); Sukh = Anand Sahib (10); Dukh Bhanjan = Japji Sahib (2). These are only bani ids already listed in `src/data/nitnem.ts`, because no other id could be checked against the live BaniDB from this machine (no network access to it). Each card prints the bani's name, so it claims no more than "a line of X". Better homes (Sukhmani Sahib, Dukh Bhanjani Sahib, chosen shabads) need their BaniDB ids verified, then only `SOURCES` changes.
- **BaniDB live check**: the bani ids and the `/banis/:id?length=s` line fields (`pageNo`, `lineNo`, `header`) are the unverified ones the project notes warn about; run once on a phone or with network and confirm a card appears for every kind and the Ang is right.
- **Phone check**: the picture preview (`react-native-svg` `SvgXml`) and the PNG made by the WebView with a photo inside (large base64 photo; picker quality is set to 0.35 and a photo over 3 MB of text is refused); folder picker and share sheet on Android and iOS; the web share sheet.
- **Native Punjabi and Hindi reader** for all `TEXT` strings and the two More strings (all are drafts), and for the Gurmukhi names of the occasions.
- Decide when to flip `feat_status_cards` on (add to `MVP_ON` in `backend/server.js` and set `'on'` in `DEFAULT_CONFIG`) once the above is checked.

## Checks run

- `npm run typecheck`: passes.
- `npm run test:status-cards`, `test:more`, `test:chrome-i18n`, `test:theme` (all 14 design-rule tests, no raw radius or hex colour, 48 px targets, no emoji): pass.
- `cd backend && npm test` (`npm test`): stopped part-way at a test that could not connect to a local server (`ECONNREFUSED 127.0.0.1:4947`) in this sandbox. Every test before it passed; the rest did not run here and should be run on a normal machine.
