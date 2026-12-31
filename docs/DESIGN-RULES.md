# Design rules (owner request v5, part 2.9)

These rules apply to every screen of the app, the website, the TV page and the dashboard. A change that breaks one of
them is not merged. The Design canvas is still the source of truth for layouts; this page holds the rules that do not
change from screen to screen.

## Colour and type (job 69, 9 December 2026)

All values live in `src/theme.ts`; DESIGN.md explains them. Warm white paper, soft gold, deep navy ink; dark mode is
night navy with parchment ink for reading before dawn. Soft gold is for the one main action, the chosen state and
ornament, never for body text (`icon` is the deep gold for icons and small marks).

- Use the theme keys, never a new hex value in a screen.
- Tiro Gurmukhi for headings and Gurbani, Mukta Mahee / Mukta for interface text, translations and Hindi
  (`fonts` in `src/theme.ts`, files and licences in `assets/fonts`).
- **Gurmukhi line height: at least 1.9 times the font size.** Use `GURMUKHI_LINE(size)`. The vowel signs above and
  below the letters need the room, or lines touch; under `numberOfLines` they are cut off and Gurbani reads wrong
  (ਅਜੂਨੀ looks like ਅਜਨੀ). Text that may be Gurmukhi (a title, a singer, a credit) takes `typo(kind, text)`, never a
  bare `type.label` or `type.small`; a parent of fixed height around it becomes `minHeight`.
  `npm run test:gurmukhi-line` (in the backend test chain) fails a Gurmukhi style below 1.9; a line can be let off with
  a `gurmukhi-line-ok: <reason>` comment.
- Text follows the person's text size setting. Never fix a height that cuts text off.

## Touch

- **Every tap target is at least 48 x 48 px** (`MIN_TOUCH` in `src/ui.tsx`). A small icon gets padding or `hitSlop`
  up to 48.
- **The dashboard (`backend/admin.html`) keeps every control at 44 x 44 px at least** (checkboxes and short titles in a
  list get padding, not a smaller box), so it stays dense; search stays on every list. The app is 48, the dashboard 44:
  two numbers, both checked by `scripts/test-design-rules.mjs`.
- Every control has an accessible name.

## Sideways rows (job 80)

- A row that scrolls sideways (chips, pickers, filters, tabs) is a `ScrollRow` (`src/ScrollRow.tsx`), never a bare
  horizontal `ScrollView`: arrows and a stepped fade only while there is more that way, the chosen chip kept in view,
  arrow keys on the web. `npm run test:scroll-row` fails a bare one.
- Rows whose labels run long take `compact`: smaller chips (the target stays 48), one line cut after about 24
  characters, the whole label in the accessible name, the web tooltip and on long press.

## Surfaces

- **No gradients.** Separate things with space first, then a 1 px rule line (`line`), then a wash (`sunk`, `sand`).
- **Depth without shadows (job 70).** A card, list block or tile is a *raised paper card*: 16 px corners, a 1 px line
  (`line`) and a 3 px bottom edge in the stronger line colour (`edge`, `raised()` in `src/theme.ts`). The depth comes from
  that edge and the surface step (paper, card, sunk, wash), never from a shadow. List rows inside a card keep thin
  dividers, not separate boxes.
- **One calm shadow** (`shadow` in `src/theme.ts`), only for things that float above the page: sheets, dialogs, menus
  and the player bar. Never on lists, cards or tiles. The dashboard follows the same rule and the same shapes (job 70).
- **Columns**: a reading column is the `column` token (`src/theme.ts`), never a written `maxWidth: 640`.
- **Wide screens**: widths and breakpoints come from `src/layout.ts` (side menu from 1024 px, reading column about
  820 px beside it, the wider `gridColumn` for a grid of tiles via `<Screen grid>`), never a width written in a screen.
  A list of rows or cards on a wide screen stands two or three across (`ListGroup`, `Cols`), not in one thin column, and
  a dialog stands in the middle of the window, not along its bottom edge (`useSheet`, `src/page/sheet.ts`).
  The bottom bar never stands wider than the content column. Menu rows keep the 48 px touch target.
- **Dark mode**: every surface takes its colours from the theme (`useTheme`), so it follows light and dark; no screen
  reads the system colour scheme itself or uses a fixed navy or white.

## Shape (job 70, 9 December 2026)

- **No sharp corners anywhere**: no radius below 12 on a box, no radius 0 on a card, no square picture corners (a
  full-bleed picture at a screen edge, a thin divider line and a progress bar are the only exceptions).
- **Every corner is a token** from `radius` in `src/theme.ts`: `tile` 40 (the arch), `tileBase` 14, `card` 16, `control`
  14, `field` 12, `chip` 12, `sheet` 24, `mark` 8, `round` for circles. A screen never writes a number
  (`scripts/test-design-rules.mjs` fails the build if one does). The dashboard uses the same scale as CSS variables
  (`--r-card`, `--r-control` and so on).
- **Group tiles of banis** (Nitnem, Paath audio) carry no icon of their own: the Gurmukhi name leads, and one small mark
  sits by the group heading. On More, no two entries share a drawing (`src/art/glyphs.test.mjs`).
- **Entries are `ArchTile`s in an `ArchGrid`.** On a phone (under 520 px of room) each is a flat button: a small icon beside
  the name, two in a row, one in a row where the names no longer fit (`flatColumns` in `src/display/logic.ts`); owner, 31
  December 2026: the tall round ones took more space. A flat button is at least 56 px high and its name wraps, never cut. The
  detail line shows only when it is a word or two; a screen reader always hears it. On a tablet or a computer they are arch
  tiles: arch top, soft base, round icon seat in the gold wash, label under it. Gurmukhi keeps the 1.9 line height in both.
- **Buttons are soft rounded rectangles (14), not pills**; chips and tabs 12; text fields 12; bottom sheets and dialogs
  24 on the top corners; small marks and badges 8. Avatars and icon seats stay round.

## Less space, no confusion (owner, 29 December 2026)

- A choice of more than three goes in a `Dropdown` with its caption in the box; two or three such boxes stand side by side.
- A number is typed in one box, with the usual numbers in a `Dropdown` beside it, never as a row of number buttons.
- Settings (the wheel) stands at the right end of the top bar of every page (owner, 31 December 2026), but not on Settings itself, the tour and
  Welcome. A page with a bar of its own uses `PageButtons` (`src/chrome/SettingsButton.tsx`) or `SearchButton`, and `BarTitle` for its
  name: on a phone a long name gets smaller or takes two lines, never runs under the buttons (`npm run test:settings-button`).
- The language of the app stands in the top bar beside Search (`src/page/AppLanguage.tsx`); on a phone narrower than 400 px, or
  with larger text, at the top of the page. The language of one page is a `Dropdown` at its end.
- A title that already stands in the top bar is not written again on the page. A word like "Open" on a row that has an arrow is left out.
- A list of links with more than four groups shows each group as one row with its count that opens (`OfficialLinks`); Rakhiya de Shabad opens one shabad at a time.
- A page whose whole purpose is a list shows the list (two or three across on a computer), with a search box above when there are more than eight; a
  `Dropdown` is for a choice on a page that shows something else (`app/library/artists.tsx`).
- `Modal` comes from `@/page/Modal`, never from React Native: only then does a list in it scroll on the website (`npm run test:modal`, `test:dropdown-web`).
- Space is never saved by hiding what a control does: touch targets stay 48 px and Gurmukhi keeps its 1.9 line height.

## Language (job 74)

- **One interface language per screen.** The app language (welcome tour, or Settings, App language; until
  chosen, the phone's own language where there is a tour to change it in, else English) drives every label: `useAppLang()` in `src/onboarding/store.tsx`. A screen with its own language chips (Seva,
  Paath audio, Granths, Daily Hukamnama, search, kirtan library) starts in the app language and keeps a tapped chip for
  that screen only; Home and the readers always follow the app language.
- Which meanings are shown under Gurbani is a separate setting. With two or more on, each meaning carries a small label with its
  language; a single one is named once above the text (M8, 24 December 2026).
  The first is at full strength and the others softer; Latin lines at least 1.6, Gurmukhi and Devanagari at least 1.9.
- The closing mark never stands alone: every Text that shows Gurbani goes through `src/reader/closing.ts`.

## Splash (job 74, website)

`public/index.html` draws before any script: warm white (night navy only when the device asks, and only here), the app
name in the heading face, the arch crown of `src/art` as inline SVG and a thin calm line, still under reduced motion.
It preloads the first screen's three fonts. The app waits at most 2 seconds for fonts, then draws and swaps them in.

## Content

- **No emoji**, anywhere: in the app, notifications, the dashboard, the store listing or the docs.
- **Never use a sacred symbol as decoration**: no Khanda, no Ik Onkar (ੴ) and no Gurmukhi Gurbani as a logo, icon,
  watermark, bullet, background or loading sign. Gurbani appears only as Gurbani, to be read, with respect.
- No figurative images of the Gurus or of any Sikh historical figure, with one exception: the ten old public-domain paintings of the Gurus in `src/data/seed/pictures.json` (pic-g1 to pic-g10) may show on the Gurus pages and the Pictures page, by the owner's word of 29 December 2026, each only after he approves it in the Review queue. Illustrations of architecture, objects and the
  sangat (faceless, heads covered, shown with respect) are allowed, only from `src/art` in its one style. Guru Granth
  Sahib Ji is never drawn as a decorative object.
- **Streaks, gently (owner, 9 December 2026).** Gentle streaks and points are allowed on the Seva and streak screens, Simran and Learn. A streak is shown as a lit diya,
  never as a score, never with red or shaming wording, and a missed day is never punished. No badges.
  Elsewhere progress is shown plainly (for example "12 of 40 pauris read").
- Our own words only. Nothing copied from another app or website. No photos, audio or articles without permission.
- Nothing autoplays, and nothing opens outside the app (docs/OPEN-INSIDE-APP.md).

## Known departures (2 December 2026): need the owner

These were in the app before the rules were written down. They are listed here rather than changed silently.

| Where | What | Suggested change |
|---|---|---|
| `app/(tabs)/simran.tsx` (lines 69 and 119), `src/simran/logic.ts` `streak` | Simran shows "N day streak" and "Reach your goal today to start a streak" | Show "Goal reached on N of the last 7 days", or nothing |
| `app/harmonium/index.tsx`, `src/harmonium/hooks.ts` `practiceStreak` | Learn Harmonium practice streak and "Two in a row end the streak" | Show practice days this week, with no streak |
| `backend/admin.html` | (closed in job 71) The dashboard follows the shapes of job 70; a shadow is only on floating things (dialogs, menus, the player) | None |

Fixed on 2 December 2026:

- The dashboard's brand mark was ੴ. It is now a plain "S".
- The mini player's shadow was removed.
- `MIN_TOUCH` went from 44 to 48.
- Gurmukhi line height is 1.9 in Nitnem and in the Affirmations list.

Fixed on 9 December 2026 (job 71): no emoji left in Learn words or the dashboard's word form; the admin shadow row above.

Long lists of choices (24 Dec 2026): more than 6 choices (ragis, reciters, cities, raags, sources, categories) are one compact `Dropdown` from `src/dropdown/Dropdown.tsx`, never a long column or a row of chips. It opens a list under the box, has a search box above 8 choices, marks the current choice, has 44 px rows and closes on a tap outside, Escape or Back. Use `needsDropdown(count)` to choose it; a shorter list stays as chips. Test: `npm run test:dropdown`.
