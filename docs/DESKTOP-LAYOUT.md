# Desktop layout (feat_desktop_layout)

Switch: `feat_desktop_layout`, **off by default** (`src/content.tsx` DEFAULT_CONFIG, dashboard field in
`backend/server.js`, Feature check entry in `backend/adminpreview.js`). It is not in `MVP_ON`.

## Why

A review of the website at 1280 px found:

1. the phone layout sat centred with large empty sides,
2. there was no side menu,
3. the bottom tab bar was wider than the content column,
4. on Hukamnama the Sections panel took the left third of the page and a Gurbani line wrapped onto its own line.

Part of this was already handled by `feat_desktop_menu` (on; side menu from 1024 px, bottom bar lined up with the
column below that, the Hukamnama has no Sections pane, the pane stands beside a reader's text only with room for a
full column). `feat_desktop_layout` builds on the same code and finishes the desktop part of the review.

## What the switch does

All rules are pure functions in `src/layout.ts`, tested in `src/layout.test.mjs` (`npm run test:layout`, also run by
`cd backend && npm test`).

| Rule | Function | Value |
| --- | --- | --- |
| When the desktop layout is in force | `desktopLayout({ flagOn, os, width, layout })` | switch on, `os === 'web'`, window `>= DESKTOP_MIN_WIDTH` (900 px), and the person has not chosen "Phone layout" in Settings > Display |
| Side menu | `sideNav({ ..., desktopOn })` | true whenever the desktop layout is in force, even with `feat_desktop_menu` off; otherwise the old rules unchanged |
| Reading column | `columns({ ..., desktop })` | `DESKTOP_READING` = 768 px, which is `DESKTOP_TEXT_MAX` (720 px) of text plus the reader's 24 px padding on each side; never more than the room beside the menu less 24 px per edge; a wider width chosen in Settings > Display is kept |
| Tile column | `columns` | `GRID_WIDE` = 1280 px (was 1040 until 26 Dec 2026): four tiles across at 1280 px, five at 1920 px (`tileColumns` in `src/display/logic.ts`) |
| Rows of a list | `listColumns(width, textSize)` | one across up to 860 px, two from 860 px, three from 1240 px; larger app text needs more room. `ListGroup` and `Cols` in `src/ui.tsx` ask it with the width they really have |
| Dialogs | `sheetCentred(width)`, `src/page/sheet.ts` | along the bottom edge on a phone, in the middle of the window from 700 px |
| Bottom tab bar | `app/(tabs)/_layout.tsx` | hidden (`display: 'none'`) whenever the side menu shows |
| Sections pane | `paneBeside(area)` | unchanged: beside the text only with room for 300 px pane + 640 px text; a sheet otherwise. The Hukamnama never has one (`<Reader noSections />`) |

The side menu (`src/chrome/SideNav.tsx`) holds the bottom bar's own entries, with the same icons and names, each only
while its switch is on: Home, Nitnem, Listen, Simran, More. A test reads `app/(tabs)/_layout.tsx` and checks the two
lists match.

### At common widths (website, switch on)

| Window | Menu | Content area | Reading column | Text line (reader) |
| --- | --- | --- | --- | --- |
| 899 px or less | bottom bar | as before | as before | as before |
| 900 px | side, 248 px | 652 px | 604 px | 556 px |
| 1024 px | side | 776 px | 728 px | 680 px |
| 1280 px | side | 1032 px | 768 px | 720 px |
| 1920 px | side | 1672 px | 768 px | 720 px |

### Which column a screen takes (26 Dec 2026)

A screen of tiles, cards or rows is `<Screen grid>` (or `gridColumn` on its list), and its rows go in a `ListGroup` or
`Cols`, so they stand two or three across. A screen of running words (a bani, a sakhi, an article, a form, the pages
inside Settings) keeps the reading column. A paragraph (`P`) on a wide screen is never wider than `TEXT_MAX` (760 px).
Historic Gurdwaras and Personalities stay in the reading column on purpose: their rows open into articles.

Screens made with `Screen` from `@/ui` pad 20 px, so their text lines are 728 px at most.

## What does not change

- Below 900 px on the website: the same frame, column and bottom bar as with the switch off. A test runs every
  combination of width (320 to 899 px), menu switch and Display layout and checks the result is identical.
- Phones and tablets: never take the desktop layout. A tablet held sideways keeps `feat_desktop_menu`'s rules
  (side menu from 1024 px, 820 px reading column).
- The switch off: exactly the behaviour before this change.

## Where it is wired

- `src/display/DisplayProvider.tsx`: reads `on('desktop_layout')`, works out `desktop` and `side`, and puts the
  reading and tile widths into the display context and `setColumnWidth` (`src/theme.ts`), which every screen's
  `column` / `gridColumn` style reads.
- `app/_layout.tsx` draws the side menu when `display.side` is true (unchanged code).
- `app/(tabs)/_layout.tsx` hides the bar when `side` is true and lines the header title up with the column
  (unchanged code).
- `src/listen/placement.ts` puts the mini player at the bottom edge when the bar is hidden (unchanged code).

## How to try it

1. Dashboard: set `feat_desktop_layout` to `on` (or change DEFAULT_CONFIG locally).
2. `npm run web`, open http://localhost:8082 at 1280 px wide.
3. Check the side menu, that no bottom bar shows, and open Hukamnama: one column of text, no Sections pane.
4. Narrow the window to 899 px: the centred phone-style layout with the bottom bar, as before.

What still needs a person's eye is listed in `docs/NEEDS-HUMAN-desktop.md`.
