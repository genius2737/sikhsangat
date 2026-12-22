# Worker report: offline audit and fixes (feature/harm-audit, 22 Dec 2026)

Part: (1) dead ends and links to routes that do not exist, (2) every feat_ switch registered, defaulting the same on
server and app, and hiding and showing its feature consistently, (3) docs/NATIVE-READER-LIST.md.
No Learn Harmonium file was changed (src/harmonium, app/harmonium*). No switch was turned off or had its default changed.

## Done

- **Audit scripts** in `scripts/audit/` (Node, no packages), each runnable on its own and printing its findings:
  - `routes.mjs`: every `href`, `router.push/replace/navigate`, `pathname` and `<Redirect>` route in app/ and src/ is
    matched against the expo-router files in app/ (groups and index files dropped, `[id]` parts match anything).
    Result: 0 routes not found.
  - `switches.mjs`: every `feat_*` the code reads (app `on('x')`, server `config.feat_x`) is registered in
    backend/server.js CONFIG_FIELDS or backend/review.js FLAGS; server default (MVP_ON, ALWAYS_ON, explicit default)
    and the app fallback DEFAULT_CONFIG (src/content.tsx) agree. Result: 133 server switches, 130 in the app list
    (the 3 not in the app list default on, which is what the app assumes), 114 read in code, 0 issues.
    MVP four (hukamnama, nitnem, simran, sakhis) are on on both sides; feat_calendar stays off on both.
  - `gates.mjs`: a tile or link shown only while a switch is on must open a screen that checks the same switch.
    Result after the fixes below: 0 ungated links.
  - `deadends.mjs`: a "not switched on", "no server" or bad-link card must offer a way on (a button). Result: 0.
  - `translations.mjs` + `native-list.mjs`: write docs/NATIVE-READER-LIST.md.
  - `audit.test.mjs`: 8 checks over all of the above; run by `npm run test:audit` and at the end of `cd backend && npm test`.
- **Dead ends fixed**: new `src/page/WayOn.tsx` (`HomeButton`, `FeatureGate`) and `src/page/wayOnText.ts` (words in
  en/pa/hi). Every switched-off, no-server or bad-link card (about 45 screens and shared gates: ask, feedback, kirat x3,
  news x3, radio, granths x7, gutkas, paath x3, seva x2, sikhnet-play, sing, voice, credits, alarm, amritvela x2,
  learn barakhadi/record, kirtan library/karaoke, LibraryOff, LinksFolder, ReviewGate, FamilyGate, GamesGate, AffOff,
  PothiOff) now has a "Go to Home" button. Home uses `router.dismissTo('/')`.
- **Switch consistency fixed**: these screens had tiles behind a switch but opened from an address, saved item or old
  reminder while it was off; each is now wrapped in `FeatureGate`: calendar, sggs, hukamnama, sakhis, sakhi/[id],
  gurus, guru/[id], gurdwaras, names, and the tabs listen, simran, nitnem. All of these default on except calendar
  (already off), so nothing new is hidden.
- **Search label**: src/search/logic.ts "Gentle reminders" Punjabi and Hindi were English; now the words already used
  in src/chrome/strings.ts.
- **docs/NATIVE-READER-LIST.md**: 110 `{ en, pa, hi }` entries with a missing or English line, and 978 English strings
  written straight into screens, grouped by area. Learn Harmonium rows are listed only (another worker's part).

## Checks run

- `cd backend && npm test`: passes (ends `audit: 8 checks ok`).
- `npm run typecheck`: passes.

## Left to do / not possible here

- The 978 hard-coded English strings in part B of docs/NATIVE-READER-LIST.md are not translated: they need wiring into
  the i18n tables screen by screen and a native reader for every new line. Not done in this part, to keep shared files
  untouched by other workers' merges.
- Family tree Hindi (75 relation names) is missing; it needs a native Hindi reader to write, not a draft.

## NEEDS A PHONE

- "Go to Home" from a screen opened on its own (deep link, notification, saved item): check it lands on Home and Back
  does not return to the switched-off screen (iOS and Android).
- Tabs listen/simran/nitnem behind FeatureGate: with a switch turned off from the dashboard, open the address
  directly and confirm the card shows, then turn it back on and confirm the screen comes back after refresh.

## NATIVE PUNJABI / HINDI READER

- New drafts (top table of docs/NATIVE-READER-LIST.md): "Go to Home", "This part of the app is not switched on.",
  and the search label "Gentle reminders" (reused from src/chrome/strings.ts:138, marked there "not checked by a native reader").
- Everything else in docs/NATIVE-READER-LIST.md.

## TEACHER TO CHECK

- Nothing musical or Gurbani-related was added or changed in this part.
